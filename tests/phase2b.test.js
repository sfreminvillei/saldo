import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, mutate, validateState } from '../src/domain/ledger.js';
import { boundary, periodSummary, needsPeriodAdvance } from '../src/domain/budgets.js';
import { migrateState } from '../src/data/migrations.js';
import { monthRange, reportSummary, linearProjection, dailyAvailable, distributionTenths } from '../src/domain/reports.js';

test('disponible diario cuenta hoy, respeta céntimos y no ofrece gasto cuando hay déficit', () => {
  assert.deepEqual(dailyAvailable(10001, '2026-02-27', '2026-03-01'), { days: 2, minor: 5000 });
  assert.deepEqual(dailyAvailable(10001, '2026-02-28', '2026-03-01'), { days: 1, minor: 10001 });
  assert.deepEqual(dailyAvailable(-1, '2026-02-28', '2026-03-01'), { days: 1, minor: 0 });
  assert.equal(dailyAvailable(100, '2026-03-01', '2026-03-01'), null);
  assert.throws(() => dailyAvailable(Number.MAX_SAFE_INTEGER + 1, '2026-02-28', '2026-03-01'));
});

const id = () => crypto.randomUUID();
const run = (state, command, throughDate = '2026-01-31') => mutate(state, { ...command, throughDate });
const limit = (state, overrides = {}, throughDate) => run(state, { action: 'limit.create', id: id(), name: 'Comida', currency: 'CRC', startDate: '2026-01-31', frequency: 'monthly', defaultMinor: 10000, rollover: 'surplus', categoryIds: [], accountIds: [], ...overrides }, throughDate);
const expense = (state, amountMinor, date, extras = {}) => run(state, { action: 'transaction.create', type: 'expense', currency: 'CRC', concept: 'Compra', amountMinor, date, ...extras }, date);

test('ancla 31, año bisiesto y fin exclusivo', () => {
  assert.equal(boundary('2026-01-31', 'monthly', 1), '2026-02-28');
  assert.equal(boundary('2026-01-31', 'monthly', 2), '2026-03-31');
  assert.equal(boundary('2024-01-31', 'monthly', 1), '2024-02-29');
  assert.equal(boundary('2024-02-29', 'yearly', 1), '2025-02-28');
  assert.equal(boundary('2024-02-29', 'yearly', 4), '2028-02-29');
  let state = limit(newState('dates'));
  const limitId = state.limits[0].id;
  state = expense(state, 1000, '2026-02-28');
  assert.equal(periodSummary(state, state.periods[0]).netMinor, 0);
  assert.equal(periodSummary(state, state.periods[1]).netMinor, 1000);
  assert.equal(state.periods[0].endExclusive, '2026-02-28');
  assert.equal(state.periods[1].limitId, limitId);
});

test('rollover y corrección histórica recalculan sin reescribir base futura', () => {
  let state = limit(newState('rollover'));
  const limitId = state.limits[0].id;
  state = expense(state, 4000, '2026-02-01');
  state = run(state, { action: 'period.ensure' }, '2026-03-01');
  assert.equal(state.periods.length, 2);
  assert.equal(state.periods[1].carryMinor, 6000);
  assert.equal(periodSummary(state, state.periods[1]).effectiveMinor, 16000);
  const firstId = state.periods[0].id;
  state = run(state, { action: 'limit.correctPeriod', id: limitId, periodId: firstId, baseMinor: 5000 }, '2026-03-01');
  assert.equal(state.periods[0].baseMinor, 5000);
  assert.equal(state.periods[1].baseMinor, 10000);
  assert.equal(state.periods[1].carryMinor, 1000);
  assert.equal(state.audit.at(-1).action, 'limit.correctPeriod');
  state = run(state, { action: 'limit.updateFuture', id: limitId, name: 'Comida y hogar', defaultMinor: 20000, rollover: 'none', categoryIds: [], accountIds: [] }, '2026-03-01');
  assert.equal(state.periods[1].baseMinor, 10000);
  state = run(state, { action: 'period.ensure' }, '2026-04-01');
  assert.equal(state.periods[2].baseMinor, 20000);
  assert.equal(state.periods[2].carryMinor, 0);
  assert.equal(state.periods[2].ruleVersion, 2);
  assert.equal(run(state, { action: 'period.ensure' }, '2026-04-01').periods.length, 3);
});

test('rollover incluye déficit y edición de gasto histórico propaga impacto', () => {
  let state = limit(newState('deficit'), { rollover: 'all' });
  state = expense(state, 15000, '2026-02-01');
  state = run(state, { action: 'period.ensure' }, '2026-03-01');
  assert.equal(state.periods[1].carryMinor, -5000);
  assert.equal(periodSummary(state, state.periods[1]).effectiveMinor, 5000);
  const purchase = state.transactions[0];
  state = run(state, { action: 'transaction.update', id: purchase.id, type: 'expense', currency: 'CRC', amountMinor: 8000, date: purchase.date, concept: purchase.concept }, '2026-03-01');
  assert.equal(state.periods[1].carryMinor, 2000);
  assert.equal(periodSummary(state, state.periods[1]).effectiveMinor, 12000);
});

test('categorías anidadas, filtros congelados y límites solapados sin agregar efectivo', () => {
  let state = newState('filters');
  const root = id(), child = id(), account = id();
  state = run(state, { action: 'category.create', id: root, name: 'Alimentos', color: '#dddddd' });
  state = run(state, { action: 'category.create', id: child, name: 'Frutas', parentId: root, color: '#eeeeee' });
  state = run(state, { action: 'account.create', id: account, name: 'Banco', type: 'bank', currency: 'CRC', initialMinor: 50000 });
  state = limit(state, { categoryIds: [root], accountIds: [account] });
  state = limit(state, { name: 'Todo', categoryIds: [], accountIds: [] });
  state = expense(state, 3000, '2026-02-01', { accountId: account, categoryId: child });
  assert.equal(periodSummary(state, state.periods[0]).netMinor, 3000);
  assert.equal(periodSummary(state, state.periods[1]).netMinor, 3000);
  assert.equal(state.transactions.length, 1);
  const newer = id();
  state = run(state, { action: 'category.create', id: newer, name: 'Verduras', parentId: root, color: '#ffffff' }, '2026-02-01');
  assert.ok(!state.periods[0].categoryIds.includes(newer));
  state = run(state, { action: 'period.ensure' }, '2026-03-01');
  assert.ok(state.periods.find(item => item.limitId === state.limits[0].id && item.start === '2026-02-28').categoryIds.includes(newer));
  assert.throws(() => run(state, { action: 'category.update', id: root, name: 'Alimentos', parentId: child, color: '#dddddd' }, '2026-03-01'));
  assert.doesNotThrow(() => validateState(state));
});

test('devolución se cuenta por fecha efectiva y versión 3 migra sin perder compras', () => {
  let state = limit(newState('refund'));
  state = expense(state, 5000, '2026-02-01');
  const lineId = state.transactions[0].lines[0].id;
  state = run(state, { action: 'transaction.create', type: 'refund', currency: 'CRC', amountMinor: 2000, concept: 'Devolución', refundOfLineId: lineId, date: '2026-03-01' }, '2026-03-01');
  assert.equal(periodSummary(state, state.periods[0]).netMinor, 5000);
  assert.equal(periodSummary(state, state.periods[1]).netMinor, -2000);
  const old = structuredClone(state);
  old.schemaVersion = 3; delete old.limits; delete old.periods; delete old.preferences.viewMode;
  for (const category of old.categories) delete category.parentId;
  const migrated = migrateState(old);
  assert.equal(migrated.schemaVersion, 6);
  assert.equal(migrated.transactions.length, old.transactions.length);
  assert.deepEqual(migrated.limits, []);
  assert.equal(migrated.preferences.viewMode, 'simple');
  assert.equal(needsPeriodAdvance(state, '2026-03-01'), false);
});

test('inicio futuro admite cambiar regla antes de congelar el primer período', () => {
  let state = limit(newState('future'), { startDate: '2027-01-31' }, '2026-11-29');
  assert.equal(state.periods.length, 0);
  state = run(state, { action: 'limit.updateFuture', id: state.limits[0].id, name: 'Comida nueva', defaultMinor: 20000, rollover: 'none', categoryIds: [], accountIds: [] }, '2026-11-29');
  assert.equal(state.limits[0].pendingRule, null);
  assert.equal(state.limits[0].ruleVersion, 2);
  state = run(state, { action: 'period.ensure' }, '2027-01-31');
  assert.equal(state.periods[0].baseMinor, 20000);
  assert.equal(state.periods[0].ruleVersion, 2);
});

test('reportes cuentan compras una vez, reembolsos por fecha y porcentajes suman 100 %', () => {
  let state = newState('reports');
  const a = id(), b = id();
  state = run(state, { action: 'category.create', id: a, name: 'A', color: '#eeeeee' });
  state = run(state, { action: 'category.create', id: b, name: 'B', color: '#dddddd' });
  state = expense(state, 10000, '2026-11-02', { lines: [{ concept: 'A', amountMinor: 5000, categoryId: a }, { concept: 'B', amountMinor: 5000, categoryId: b }] });
  const original = state.transactions[0].lines[0].id;
  state = run(state, { action: 'transaction.create', type: 'refund', currency: 'CRC', amountMinor: 2000, concept: 'Reintegro', refundOfLineId: original, date: '2026-12-02' }, '2026-12-02');
  const november = reportSummary(state, { currency: 'CRC', ...monthRange('2026-11') });
  const december = reportSummary(state, { currency: 'CRC', ...monthRange('2026-12') });
  assert.equal(november.grossMinor, 10000);
  assert.equal(november.netMinor, 10000);
  assert.equal(december.refundsMinor, 2000);
  assert.equal(december.byCategory.get(a), -2000);
  assert.equal(reportSummary(state, { currency: 'CRC', ...monthRange('2026-11'), categoryId: a }).grossMinor, 5000);
  assert.equal(linearProjection(november, '2026-11-10'), null);
  const shares = distributionTenths(new Map([['a', 1], ['b', 1], ['c', 1]]));
  assert.equal([...shares.values()].reduce((sum, value) => sum + value, 0), 1000);
});
