import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, mutate, accountSummary, fundSummary, validateState } from '../src/domain/ledger.js';
import { parseBasisPoints, splitDistribution } from '../src/domain/distribution.js';
import { goalSummary } from '../src/domain/plans.js';
import { makeBackup, parseBackup } from '../src/data/backup.js';
import { migrateState } from '../src/data/migrations.js';

const date = '2026-11-29';
function setup(amountMinor = 10001) {
  let state = newState('phase4b');
  state = mutate(state, { action: 'account.create', name: 'Banco', type: 'bank', currency: 'CRC', initialMinor: 0 });
  state = mutate(state, { action: 'fund.create', name: 'Casa', currency: 'CRC', initialMinor: 0 });
  state = mutate(state, { action: 'fund.create', name: 'Viaje', currency: 'CRC', initialMinor: 0 });
  state = mutate(state, { action: 'goal.create', name: 'Meta', currency: 'CRC', targetMinor: 50000 });
  state = mutate(state, { action: 'transaction.create', type: 'income', currency: 'CRC', accountId: state.accounts[0].id, amountMinor, concept: 'Sueldo', date });
  return state;
}

test('porcentajes exactos y mayores restos reparten cada unidad menor una sola vez', () => {
  assert.equal(parseBasisPoints('55'), 5500);
  assert.equal(parseBasisPoints('12,5'), 1250);
  assert.throws(() => parseBasisPoints('0'));
  assert.throws(() => parseBasisPoints('1.234'));
  const shares = [{ kind: 'fund', targetId: 'b', basisPoints: 3333 }, { kind: 'fund', targetId: 'a', basisPoints: 3333 }, { kind: 'goal', targetId: 'c', basisPoints: 3334 }];
  const result = splitDistribution(10001, shares);
  assert.deepEqual(result.map(item => item.amountMinor), [3333, 3333, 3335]);
  assert.equal(result.reduce((sum, item) => sum + item.amountMinor, 0), 10001);
  assert.deepEqual(splitDistribution(101, [{ kind: 'fund', targetId: 'b', basisPoints: 5000 }, { kind: 'fund', targetId: 'a', basisPoints: 5000 }]).map(item => item.amountMinor), [50, 51]);
  assert.throws(() => splitDistribution(10001, [{ kind: 'fund', targetId: 'a', basisPoints: 9999 }]));
  assert.throws(() => splitDistribution(1, [{ kind: 'fund', targetId: 'a', basisPoints: 5000 }, { kind: 'fund', targetId: 'b', basisPoints: 5000 }]));
});

test('distribución asigna fondos y meta sin duplicar ingreso real, y se revierte ligada', () => {
  let state = setup();
  const income = state.transactions[0], accountId = state.accounts[0].id, fundId = state.funds[0].id, goal = state.goals[0];
  const shares = [{ kind: 'fund', targetId: fundId, basisPoints: 5500 }, { kind: 'goal', targetId: goal.id, basisPoints: 4500 }];
  state = mutate(state, { action: 'distribution.apply', incomeId: income.id, shares });
  const distribution = state.distributions[0];
  assert.equal(accountSummary(state, accountId).balanceMinor, 10001);
  assert.equal(fundSummary(state, fundId).assignedMinor + goalSummary(state, goal).savedMinor, 10001);
  assert.equal(state.allocationEvents.length, 1);
  assert.equal(state.goalEvents.length, 1);
  assert.throws(() => mutate(state, { action: 'distribution.apply', incomeId: income.id, shares }));
  assert.throws(() => mutate(state, { action: 'transaction.update', id: income.id, type: 'income', currency: 'CRC', accountId, amountMinor: 8000, concept: 'Nuevo', date }));
  assert.throws(() => mutate(state, { action: 'entry.delete', id: income.id }));
  assert.throws(() => mutate(state, { action: 'entry.delete', id: state.allocationEvents[0].id }));
  assert.throws(() => mutate(state, { action: 'goal.event.delete', id: state.goalEvents[0].id }));
  assert.deepEqual(parseBackup(makeBackup(state)).snapshot, state);
  state = mutate(state, { action: 'distribution.revert', id: distribution.id });
  assert.equal(fundSummary(state, fundId).assignedMinor, 0);
  assert.equal(goalSummary(state, goal).savedMinor, 0);
  assert.equal(accountSummary(state, accountId).balanceMinor, 10001);
  assert.ok(state.distributions[0].reversedAt);
  assert.doesNotThrow(() => validateState(state));
  state = mutate(state, { action: 'distribution.apply', incomeId: income.id, shares });
  assert.equal(state.distributions.filter(item => !item.reversedAt).length, 1);
});

test('reversión se rechaza si dejaría asignación negativa', () => {
  let state = setup(10000);
  const fundId = state.funds[0].id;
  state = mutate(state, { action: 'distribution.apply', incomeId: state.transactions[0].id, shares: [{ kind: 'fund', targetId: fundId, basisPoints: 10000 }] });
  const id = state.distributions[0].id;
  state = mutate(state, { action: 'allocation.create', type: 'withdrawal', fundId, amountMinor: 5000, concept: 'Retiro', date });
  assert.throws(() => mutate(state, { action: 'distribution.revert', id }));
  assert.equal(state.distributions[0].reversedAt, null);
  assert.equal(fundSummary(state, fundId).assignedMinor, 5000);
});

test('monedas y destinos incompatibles se rechazan sin mutar el estado', () => {
  let state = setup();
  state = mutate(state, { action: 'goal.create', name: 'USD', currency: 'USD', targetMinor: 1000 });
  const before = structuredClone(state);
  assert.throws(() => mutate(state, { action: 'distribution.apply', incomeId: state.transactions[0].id, shares: [{ kind: 'goal', targetId: state.goals[1].id, basisPoints: 10000 }] }));
  assert.throws(() => mutate(state, { action: 'distribution.apply', incomeId: state.transactions[0].id, shares: [{ kind: 'fund', targetId: state.funds[0].id, basisPoints: 5000 }, { kind: 'fund', targetId: state.funds[0].id, basisPoints: 5000 }] }));
  assert.deepEqual(state, before);
});

test('migración v5→v6 conserva ingresos y agrega distribuciones de forma pura', () => {
  const state = setup();
  const old = structuredClone(state); old.schemaVersion = 5; delete old.distributions;
  const next = migrateState(old);
  assert.equal(old.schemaVersion, 5);
  assert.equal(next.schemaVersion, 6);
  assert.equal(next.transactions.length, 1);
  assert.deepEqual(next.distributions, []);
});
