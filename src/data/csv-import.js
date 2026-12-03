import { parseMoney } from '../domain/money.js?v=1';
import { assertDate } from '../domain/dates.js';

export const MAX_CSV_BYTES = 2 * 1024 * 1024;
const MAX_ROWS = 1000;
const MAX_COLUMNS = 32;

export function parseCsv(text) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).length > MAX_CSV_BYTES) throw new TypeError('CSV vacío o demasiado grande (máximo 2 MB)');
  const source = text.replace(/^\ufeff/, '');
  const firstLine = source.split(/\r?\n/, 1)[0];
  const delimiter = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ',';
  const rows = [];
  let row = [], cell = '', quoted = false, closed = false;
  const pushCell = () => { if (cell.length > 500) throw new TypeError('Una celda CSV supera 500 caracteres'); row.push(cell); cell = ''; closed = false; if (row.length > MAX_COLUMNS) throw new TypeError('CSV con demasiadas columnas'); };
  const pushRow = () => { pushCell(); if (row.some(value => value.trim())) rows.push(row); row = []; if (rows.length > MAX_ROWS + 1) throw new TypeError('CSV con más de 1000 filas'); };
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') { cell += '"'; i++; }
      else if (char === '"') { quoted = false; closed = true; }
      else cell += char;
    } else if (char === delimiter) pushCell();
    else if (char === '\n' || char === '\r') { if (char === '\r' && source[i + 1] === '\n') i++; pushRow(); }
    else if (char === '"' && !cell && !closed) quoted = true;
    else if (closed && char !== ' ') throw new TypeError('Comillas CSV inválidas');
    else if (!closed) cell += char;
  }
  if (quoted) throw new TypeError('CSV con comillas sin cerrar');
  if (cell || row.length) pushRow();
  if (rows.length < 2 || rows[0].some(value => !value.trim())) throw new TypeError('CSV sin encabezado o movimientos');
  const headers = rows.shift().map(value => value.trim());
  if (rows.some(item => item.length !== headers.length)) throw new TypeError('CSV con filas de distinta longitud');
  return { headers, rows, delimiter };
}

const normalize = value => String(value ?? '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
export function suggestCsvColumns(headers) {
  const names = headers.map(normalize);
  const find = aliases => names.findIndex(name => aliases.includes(name));
  return {
    date: find(['fecha', 'date', 'fecha transaccion', 'transaction date']),
    concept: find(['concepto', 'descripcion', 'description', 'detalle', 'memo']),
    amount: find(['importe', 'cantidad', 'monto', 'amount', 'valor']),
    type: find(['tipo', 'type', 'transaction type']),
    currency: find(['moneda', 'currency', 'divisa'])
  };
}

function dateFromCsv(raw) {
  const value = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return assertDate(value);
  const match = /^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/.exec(value);
  if (!match) throw new TypeError('Fecha no reconocida; usá AAAA-MM-DD o DD/MM/AAAA');
  return assertDate(`${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`);
}

export function csvFingerprint(item) {
  const signed = item.type === 'expense' ? -item.amountMinor : item.amountMinor;
  return `${item.accountId}|${item.date}|${normalize(item.concept)}|${signed}`;
}

export function prepareCsvImport(parsed, state, mapping, accountId, fundId = null, omitDuplicates = true) {
  const account = state.accounts.find(item => item.id === accountId && !item.archivedAt);
  if (!account) throw new TypeError('Elegí una cuenta activa para los movimientos');
  const fund = fundId ? state.funds.find(item => item.id === fundId && !item.archivedAt) : null;
  if (fundId && (!fund || fund.currency !== account.currency)) throw new TypeError('El fondo debe estar activo y usar la moneda de la cuenta');
  const required = ['date', 'concept', 'amount'];
  if (required.some(key => !Number.isInteger(mapping[key]) || mapping[key] < 0 || mapping[key] >= parsed.headers.length)) throw new TypeError('Asigná las columnas de fecha, concepto y cantidad');
  if (new Set(required.map(key => mapping[key])).size !== required.length) throw new TypeError('Cada dato obligatorio requiere una columna distinta');
  const existing = new Set(state.transactions.filter(item => ['expense', 'income'].includes(item.type) && item.accountId).map(item => csvFingerprint({ ...item, amountMinor: item.totalMinor })));
  const seen = new Set();
  const records = [];
  let duplicates = 0;
  parsed.rows.forEach((cells, index) => {
    try {
      const date = dateFromCsv(cells[mapping.date]);
      const concept = cells[mapping.concept].trim();
      if (!concept || concept.length > 160) throw new TypeError('Concepto vacío o demasiado largo');
      if (mapping.currency >= 0 && normalize(cells[mapping.currency]) !== normalize(account.currency)) throw new TypeError(`Moneda distinta de ${account.currency}`);
      const rawAmount = cells[mapping.amount].trim();
      const negative = rawAmount.startsWith('-') || /^\(.+\)$/.test(rawAmount);
      const unsigned = rawAmount.replace(/^-/, '').replace(/^\((.*)\)$/, '$1');
      const amountMinor = parseMoney(unsigned, account.currency);
      if (amountMinor <= 0) throw new TypeError('Cantidad debe ser mayor que cero');
      const rawType = mapping.type >= 0 ? normalize(cells[mapping.type]) : '';
      const type = rawType ? ({ expense: 'expense', gasto: 'expense', debit: 'expense', debito: 'expense', income: 'income', ingreso: 'income', credit: 'income', credito: 'income' })[rawType] : negative ? 'expense' : 'income';
      if (!type || (negative && type === 'income')) throw new TypeError('Tipo no admitido o signo contradictorio');
      const record = { type, accountId, currency: account.currency, amountMinor, concept, date, fundId: type === 'expense' ? fundId : null, sourceRow: index + 2 };
      const key = csvFingerprint(record);
      record.duplicate = existing.has(key) || seen.has(key);
      if (record.duplicate) duplicates++;
      seen.add(key);
      records.push(record);
    } catch (error) { throw new TypeError(`Fila ${index + 2}: ${error.message}`); }
  });
  return { records: omitDuplicates ? records.filter(item => !item.duplicate) : records, duplicates, total: records.length, currency: account.currency };
}
