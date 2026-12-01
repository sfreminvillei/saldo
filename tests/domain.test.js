import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMoney, sumMinor, formatMoney, percentOf, minorToInput } from '../src/domain/money.js';
import { todayLocal, assertDate } from '../src/domain/dates.js';
import { newState, mutate, fundSummary, validateState } from '../src/domain/ledger.js';

const id = () => crypto.randomUUID();
function fixture() {
  let state = newState('fixture-1a');
  const fundId = id();
  state = mutate(state, { action: 'fund.create', id: fundId, name: 'Casa', currency: 'CRC', initialMinor: parseMoney('100000'), color: '#cdebdc' });
  return { state, fundId };
}
function add(state, fundId, type, amount, extras = {}) {
  return mutate(state, { action: ['expense', 'refund'].includes(type) ? 'transaction.create' : 'allocation.create', id: id(), type, amountMinor: parseMoney(amount), fundId, currency: 'CRC', date: '2026-11-29', concept: type, ...extras });
}

test('parseo decimal local, formato, cero y rango seguro', () => {
  assert.equal(parseMoney('1.234,56'), 123456);
  assert.equal(parseMoney('1,234.56'), 123456);
  assert.equal(parseMoney('100.000'), 10000000);
  assert.equal(parseMoney('0'), 0);
  assert.equal(parseMoney('0,01'), 1);
  assert.match(formatMoney(10000, 'CRC'), /100/);
  assert.match(formatMoney(10000, 'CRC'), /^CRC\s/);
  assert.equal(minorToInput(Number.MAX_SAFE_INTEGER), '90071992547409.91');
  assert.match(formatMoney(Number.MAX_SAFE_INTEGER), /409,91|409\.91|409 91/);
  assert.throws(() => parseMoney('-1'));
  assert.throws(() => parseMoney('1,2345'));
  assert.throws(() => parseMoney('90071992547410'));
  assert.throws(() => sumMinor([Number.MAX_SAFE_INTEGER, 1]));
});

test('fecha civil local y bisiesto', () => {
  assert.equal(todayLocal(new Date(2024, 1, 29, 23, 59)), '2024-02-29');
  assert.equal(assertDate('2024-02-29'), '2024-02-29');
  assert.throws(() => assertDate('2025-02-29'));
});

test('ejemplo maestro: asignación, gasto neto, devolución y déficit', () => {
  let { state, fundId } = fixture();
  state = add(state, fundId, 'expense', '30000');
  const expenseLine = state.transactions[0].lines[0].id;
  state = add(state, fundId, 'topUp', '20000');
  state = add(state, fundId, 'refund', '5000', { refundOfLineId: expenseLine });
  state = add(state, fundId, 'withdrawal', '10000');
  const summary = fundSummary(state, fundId);
  assert.equal(summary.assignedMinor, parseMoney('110000'));
  assert.equal(summary.grossMinor, parseMoney('30000'));
  assert.equal(summary.refundsMinor, parseMoney('5000'));
  assert.equal(summary.netMinor, parseMoney('25000'));
  assert.equal(summary.availableMinor, parseMoney('85000'));
  assert.equal(summary.percent, 22.73);
  state = add(state, fundId, 'expense', '100000');
  assert.equal(fundSummary(state, fundId).availableMinor, -parseMoney('15000'));
  assert.equal(fundSummary(state, fundId).percent, 113.64);
});

test('devolución parcial no puede superar el gasto ni quedar huérfana', () => {
  let { state, fundId } = fixture();
  state = add(state, fundId, 'expense', '100');
  const line = state.transactions[0].lines[0].id;
  state = add(state, fundId, 'refund', '60', { refundOfLineId: line });
  assert.throws(() => add(state, fundId, 'refund', '41', { refundOfLineId: line }));
  assert.throws(() => mutate(state, { action: 'entry.delete', id: state.transactions[0].id }));
  assert.throws(() => mutate(state, { action: 'transaction.update', id: state.transactions[0].id, type: 'expense', currency: 'CRC', fundId, amountMinor: parseMoney('50'), concept: 'edit', date: '2026-11-29' }));
});

test('edición y eliminación recalculan; asignación negativa no se permite', () => {
  let { state, fundId } = fixture();
  state = add(state, fundId, 'expense', '30');
  const expense = state.transactions[0];
  state = mutate(state, { action: 'transaction.update', id: expense.id, type: 'expense', currency: 'CRC', fundId, amountMinor: parseMoney('40'), concept: 'editado', date: '2026-11-29' });
  assert.equal(fundSummary(state, fundId).netMinor, parseMoney('40'));
  state = mutate(state, { action: 'entry.delete', id: expense.id });
  assert.equal(fundSummary(state, fundId).netMinor, 0);
  assert.throws(() => add(state, fundId, 'withdrawal', '100001'));
});

test('cero y monedas separadas', () => {
  let state = newState('multi');
  const crc = id(), usd = id();
  state = mutate(state, { action: 'fund.create', id: crc, name: 'CRC', currency: 'CRC', initialMinor: 0 });
  state = mutate(state, { action: 'fund.create', id: usd, name: 'USD', currency: 'USD', initialMinor: parseMoney('25', 'USD') });
  assert.equal(fundSummary(state, crc).percent, null);
  assert.equal(fundSummary(state, usd).availableMinor, 2500);
  assert.throws(() => mutate(state, { action: 'transaction.create', type: 'expense', currency: 'USD', fundId: crc, amountMinor: 100, concept: 'mal', date: '2026-11-29' }));
  assert.equal(percentOf(100, 0), null);
  assert.doesNotThrow(() => validateState(state));
});

test('rechaza IDs repetidos y color inválido antes de persistir', () => {
  const { state, fundId } = fixture();
  const repeated = structuredClone(state);
  repeated.categories.push({ id: fundId, name: 'Duplicada', color: '#ffffff' });
  assert.throws(() => validateState(repeated));
  assert.throws(() => mutate(state, { action: 'fund.update', id: fundId, name: 'Casa', currency: 'CRC', initialMinor: 0, color: 'url(javascript:bad)' }));
});
