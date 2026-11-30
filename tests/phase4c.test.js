import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, mutate, accountSummary, fundSummary } from '../src/domain/ledger.js';
import { parseCsv, suggestCsvColumns, prepareCsvImport } from '../src/data/csv-import.js';
import { searchAll } from '../src/domain/search.js';

function fixture() {
  let state = newState('csv-test');
  state = mutate(state, { action: 'account.create', name: 'Banco Azul', type: 'bank', currency: 'CRC', initialMinor: 100000 });
  state = mutate(state, { action: 'fund.create', name: 'Casa', currency: 'CRC', initialMinor: 20000 });
  return state;
}

test('parser CSV reconoce BOM, punto y coma, comillas, saltos y límites', () => {
  const parsed = parseCsv('\ufefffecha;concepto;cantidad;tipo\r\n29/11/2026;"Compra; casa";-125,50;gasto\r\n30/11/2026;"Sueldo ""extra""";250;ingreso\r\n');
  assert.equal(parsed.delimiter, ';');
  assert.deepEqual(parsed.rows[0], ['29/11/2026', 'Compra; casa', '-125,50', 'gasto']);
  assert.equal(parsed.rows[1][1], 'Sueldo "extra"');
  assert.throws(() => parseCsv('fecha,concepto\n2026-11-29,"sin cerrar'));
  assert.throws(() => parseCsv('fecha,concepto\n2026-11-29'), /longitud/);
});

test('vista previa importa ingresos y gastos en un solo cambio, omitiendo duplicados', () => {
  let state = fixture();
  const accountId = state.accounts[0].id, fundId = state.funds[0].id;
  state = mutate(state, { action: 'transaction.create', type: 'expense', accountId, currency: 'CRC', amountMinor: 12550, concept: 'Compra; casa', date: '2026-11-29', fundId });
  const actual = parseCsv('fecha;concepto;cantidad;tipo;moneda\n29/11/2026;"Compra; casa";-125,50;gasto;CRC\n30/11/2026;Sueldo;250;ingreso;CRC\n30/11/2026;Sueldo;250;ingreso;CRC\n');
  const mapping = suggestCsvColumns(actual.headers);
  assert.deepEqual(mapping, { date: 0, concept: 1, amount: 2, type: 3, currency: 4 });
  const preview = prepareCsvImport(actual, state, mapping, accountId, fundId);
  assert.equal(preview.total, 3);
  assert.equal(preview.duplicates, 2);
  assert.equal(preview.records.length, 1);
  state = mutate(state, { action: 'csv.import', records: preview.records });
  assert.equal(accountSummary(state, accountId).balanceMinor, 112450);
  assert.equal(fundSummary(state, fundId).netMinor, 12550);
  assert.equal(state.audit.at(-1).action, 'csv.import');
  assert.equal(prepareCsvImport(actual, state, mapping, accountId, fundId).records.length, 0);
});

test('fila inválida o moneda distinta rechaza lote entero sin alterar estado', () => {
  const state = fixture(), accountId = state.accounts[0].id;
  const parsed = parseCsv('fecha,concepto,cantidad,moneda\n2026-11-29,Sueldo,200,CRC\n2026-11-30,Gasto,no-numero,CRC\n');
  assert.throws(() => prepareCsvImport(parsed, state, suggestCsvColumns(parsed.headers), accountId), /Fila 3/);
  assert.equal(state.transactions.length, 0);
  const wrong = parseCsv('fecha,concepto,cantidad,moneda\n2026-11-29,Sueldo,200,USD\n');
  assert.throws(() => prepareCsvImport(wrong, state, suggestCsvColumns(wrong.headers), accountId), /Moneda distinta/);
  assert.equal(state.transactions.length, 0);
});

test('búsqueda universal encuentra entidades y movimientos sin alterar datos', () => {
  let state = fixture();
  state = mutate(state, { action: 'transaction.create', type: 'income', accountId: state.accounts[0].id, currency: 'CRC', amountMinor: 5000, concept: 'Nómina de prueba', date: '2026-11-29' });
  assert.equal(searchAll(state, 'banco azul')[0].route, `#cuenta/${state.accounts[0].id}`);
  assert.equal(searchAll(state, 'casa')[0].kind, 'Fondo');
  assert.equal(searchAll(state, 'nomina')[0].kind, 'Movimiento');
  assert.deepEqual(searchAll(state, 'inexistente'), []);
});
