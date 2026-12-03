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
