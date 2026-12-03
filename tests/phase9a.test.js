import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, mutate } from '../src/domain/ledger.js';
import { makeBackup, parseBackup } from '../src/data/backup.js';

test('eliminar entidades sin uso conserva el resto y admite respaldo íntegro', () => {
  const source = newState('delete-test');
  const withFund = mutate(source, { action: 'fund.create', id: 'fund', name: 'Prueba', currency: 'CRC', initialMinor: 0 });
  const withGoal = mutate(withFund, { action: 'goal.create', id: 'goal', name: 'Meta', currency: 'CRC', targetMinor: 10000, fundId: null });
  const removed = mutate(mutate(withGoal, { action: 'entity.delete', kind: 'fund', id: 'fund' }), { action: 'entity.delete', kind: 'goal', id: 'goal' });
  assert.equal(source.funds.length, 0);
  assert.equal(withGoal.funds.length, 1);
  assert.equal(removed.funds.length, 0);
  assert.equal(removed.goals.length, 0);
  assert.deepEqual(parseBackup(makeBackup(removed)).snapshot.funds, []);
  assert.deepEqual(parseBackup(makeBackup(withGoal)).snapshot.goals.map(item => item.name), ['Meta']);
});

test('eliminar rechaza saldos y relaciones; el estado previo permanece recuperable', () => {
  const base = newState('protected-test');
  const funded = mutate(base, { action: 'fund.create', id: 'fund', name: 'Vinculado', currency: 'CRC', initialMinor: 0 });
  const linked = mutate(funded, { action: 'goal.create', id: 'goal', name: 'Vinculada', currency: 'CRC', targetMinor: 10000, fundId: 'fund' });
  assert.throws(() => mutate(linked, { action: 'entity.delete', kind: 'fund', id: 'fund' }));
  assert.equal(linked.funds.length, 1);
  const positive = mutate(base, { action: 'account.create', id: 'account', name: 'Con saldo', type: 'bank', currency: 'CRC', initialMinor: 100 });
  assert.throws(() => mutate(positive, { action: 'entity.delete', kind: 'account', id: 'account' }), /saldo inicial/);
  assert.equal(positive.accounts.length, 1);
  const corrupt = JSON.parse(makeBackup(linked)); corrupt.snapshot.goals[0].fundId = 'missing';
  assert.throws(() => parseBackup(JSON.stringify(corrupt)));
  assert.equal(parseBackup(makeBackup(linked)).snapshot.funds[0].id, 'fund');
});

test('BORRAR fondo con saldo e historial retira sus registros vinculados sin tocar otros ingresos', () => {
  let state = newState('cascade-fund');
  state = mutate(state, { action: 'fund.create', id: 'fund', name: 'Fondo', currency: 'CRC', initialMinor: 5000 });
  state = mutate(state, { action: 'goal.create', id: 'goal', name: 'Meta vinculada', currency: 'CRC', targetMinor: 10000, fundId: 'fund' });
  state = mutate(state, { action: 'account.create', id: 'account', name: 'Cuenta', type: 'bank', currency: 'CRC', initialMinor: 0 });
  state = mutate(state, { action: 'transaction.create', id: 'income', type: 'income', accountId: 'account', currency: 'CRC', amountMinor: 10000, date: '2026-12-03', concept: 'Salario' });
  state = mutate(state, { action: 'distribution.apply', incomeId: 'income', shares: [{ kind: 'fund', targetId: 'fund', basisPoints: 10000 }] });
  state = mutate(state, { action: 'transaction.create', id: 'expense', type: 'expense', accountId: 'account', currency: 'CRC', amountMinor: 2000, fundId: 'fund', date: '2026-12-03', concept: 'Compra' });
  const lineId = state.transactions.find(item => item.id === 'expense').lines[0].id;
  state = mutate(state, { action: 'transaction.create', id: 'refund', type: 'refund', accountId: 'account', currency: 'CRC', amountMinor: 500, fundId: 'fund', refundOfLineId: lineId, date: '2026-12-03', concept: 'Devolución' });
  const previous = parseBackup(makeBackup(state)).snapshot;
  const result = mutate(state, { action: 'entity.delete', kind: 'fund', id: 'fund', cascade: true });
  assert.equal(result.funds.length, 0);
  assert.equal(result.goals.length, 0);
  assert.equal(result.distributions.length, 0);
  assert.equal(result.allocationEvents.length, 0);
  assert.deepEqual(result.transactions.map(item => item.id), ['income']);
  assert.equal(result.accounts.length, 1);
  assert.equal(previous.funds[0].initialMinor, 5000);
  assert.equal(parseBackup(makeBackup(result)).snapshot.transactions.length, 1);
});

test('BORRAR ingreso distribuido o presupuesto elimina dependencias completas', () => {
  let state = newState('cascade-income');
  state = mutate(state, { action: 'fund.create', id: 'fund', name: 'Fondo', currency: 'CRC', initialMinor: 0 });
  state = mutate(state, { action: 'account.create', id: 'account', name: 'Cuenta', type: 'bank', currency: 'CRC', initialMinor: 0 });
  state = mutate(state, { action: 'transaction.create', id: 'income', type: 'income', accountId: 'account', currency: 'CRC', amountMinor: 10001, date: '2026-12-03', concept: 'Ingreso' });
  state = mutate(state, { action: 'distribution.apply', incomeId: 'income', shares: [{ kind: 'fund', targetId: 'fund', basisPoints: 10000 }] });
  const removed = mutate(state, { action: 'entry.delete', id: 'income', cascade: true });
  assert.equal(removed.transactions.length, 0);
  assert.equal(removed.distributions.length, 0);
  assert.equal(removed.allocationEvents.length, 0);
  assert.equal(removed.funds.length, 1);
  const withLimit = mutate(removed, { action: 'limit.create', id: 'limit', name: 'Límite', currency: 'CRC', startDate: '2099-01-01', frequency: 'monthly', defaultMinor: 10000, rollover: 'none', throughDate: '2099-01-02' });
  assert.equal(withLimit.periods.length, 1);
  const withoutLimit = mutate(withLimit, { action: 'entity.delete', kind: 'limit', id: 'limit', cascade: true });
  assert.equal(withoutLimit.limits.length, 0);
  assert.equal(withoutLimit.periods.length, 0);
});

test('BORRAR cuenta y categoría elimina operaciones y límites relacionados en una sola mutación', () => {
  let state = newState('cascade-related');
  state = mutate(state, { action: 'account.create', id: 'account', name: 'Cuenta', type: 'bank', currency: 'CRC', initialMinor: 1000 });
  state = mutate(state, { action: 'category.create', id: 'category', name: 'Comida' });
  state = mutate(state, { action: 'transaction.create', id: 'expense', type: 'expense', accountId: 'account', currency: 'CRC', amountMinor: 200, categoryId: 'category', date: '2026-12-03', concept: 'Compra' });
  state = mutate(state, { action: 'limit.create', id: 'limit', name: 'Límite', currency: 'CRC', startDate: '2099-01-01', frequency: 'monthly', defaultMinor: 1000, rollover: 'none', categoryIds: ['category'], accountIds: ['account'], throughDate: '2099-01-02' });
  const previous = parseBackup(makeBackup(state)).snapshot;
  const afterAccount = mutate(state, { action: 'entity.delete', kind: 'account', id: 'account', cascade: true });
  assert.equal(afterAccount.accounts.length, 0);
  assert.equal(afterAccount.transactions.length, 0);
  assert.equal(afterAccount.limits.length, 0);
  assert.equal(afterAccount.periods.length, 0);
  assert.equal(afterAccount.categories.length, 1);
  const afterCategory = mutate(state, { action: 'entity.delete', kind: 'category', id: 'category', cascade: true });
  assert.equal(afterCategory.categories.length, 0);
  assert.equal(afterCategory.transactions.length, 0);
  assert.equal(afterCategory.accounts.length, 1);
  assert.equal(previous.transactions.length, 1);
});
