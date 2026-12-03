import { validateState } from '../domain/ledger.js?v=14';
import { migrateState } from './migrations.js?v=14';
import { minorToInput } from '../domain/money.js';

export const MAX_BACKUP_BYTES = 10 * 1024 * 1024;
export const BACKUP_FORMAT = 'saldo-backup';

export function makeBackup(state, kind = 'committed', exportedAt = new Date().toISOString()) {
  validateState(state);
  if (!['committed', 'draft'].includes(kind)) throw new TypeError('Tipo de respaldo inválido');
  return JSON.stringify({ format: BACKUP_FORMAT, version: 1, kind, exportedAt, snapshot: state }, null, 2);
}

export function parseBackup(text) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) throw new TypeError('Archivo demasiado grande o inválido');
  let backup;
  try { backup = JSON.parse(text); } catch { throw new TypeError('JSON inválido; no se modificó nada'); }
  if (!backup || backup.format !== BACKUP_FORMAT || backup.version !== 1 || !['committed', 'draft'].includes(backup.kind)) throw new TypeError('Formato de respaldo desconocido');
  const snapshot = migrateState(backup.snapshot);
  return { kind: backup.kind, exportedAt: backup.exportedAt, snapshot };
}

const safeCell = value => {
  let text = String(value ?? '');
  if (/^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
};

export function makeCsv(state) {
  validateState(state);
  const rows = [['tipo', 'fecha', 'cuenta', 'fondo', 'categoria', 'moneda', 'importe', 'concepto', 'concepto_linea', 'id', 'linea_id', 'gasto_original', 'origen', 'destino']];
  const accounts = new Map(state.accounts.map(item => [item.id, item]));
  const funds = new Map(state.funds.map(item => [item.id, item]));
  const categories = new Map(state.categories.map(item => [item.id, item]));
  for (const item of state.transactions) {
    const lines = item.lines.length ? item.lines : [null];
    for (const line of lines) rows.push([item.type, item.date, accounts.get(item.accountId)?.name || '', funds.get(line?.fundId)?.name || '', categories.get(line?.categoryId)?.name || '', item.currency, minorToInput(line?.amountMinor ?? item.totalMinor, item.currency), item.concept, line?.concept || '', item.id, line?.id || '', line?.refundOfLineId || '', '', '']);
  }
  for (const item of state.allocationEvents) {
    const fund = funds.get(item.fundId);
    rows.push([item.type, item.date, '', fund?.name, '', fund.currency, minorToInput(item.amountMinor, fund.currency), item.concept, '', item.id, '', '', '', '']);
  }
  for (const item of state.transfers) {
    const entities = item.kind === 'fund' ? funds : accounts;
    rows.push([`transfer_${item.kind}`, item.date, '', '', '', item.currency, minorToInput(item.amountMinor, item.currency), item.concept, '', item.id, '', '', entities.get(item.fromId)?.name || '', entities.get(item.toId)?.name || '']);
  }
  for (const item of state.debtEvents) {
    const debt = state.debts.find(entry => entry.id === item.debtId);
    rows.push(['debt_payment', item.date, accounts.get(item.accountId)?.name || '', '', '', debt.currency, minorToInput(item.amountMinor, debt.currency), `${debt.direction === 'owe' ? 'Pago a' : 'Cobro de'} ${debt.counterparty}`, '', item.id, '', '', '', '']);
  }
  return `\ufeff${rows.map(row => row.map(safeCell).join(',')).join('\r\n')}\r\n`;
}
