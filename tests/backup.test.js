import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, mutate } from '../src/domain/ledger.js';
import { makeBackup, parseBackup, makeCsv } from '../src/data/backup.js';
import { migrateState } from '../src/data/migrations.js';

test('un JSON válido de más de 10 MB conserva el conjunto sin límite fijo', () => {
  const state = newState('large-backup');
  const json = makeBackup(state) + ' '.repeat(10 * 1024 * 1024);
  assert.deepEqual(parseBackup(json).snapshot, state);
});

function fixture() {
  let state = newState('backup-fixture');
  const fundId = crypto.randomUUID();
  state = mutate(state, { action: 'fund.create', id: fundId, name: '=Peligro', currency: 'CRC', initialMinor: 10000 });
  state = mutate(state, { action: 'transaction.create', type: 'expense', currency: 'CRC', fundId, amountMinor: 1050, concept: '+Fórmula', date: '2026-11-29' });
  return state;
}

test('JSON conserva el estado y el tipo de respaldo', () => {
  const state = fixture();
  assert.deepEqual(parseBackup(makeBackup(state)).snapshot, state);
  assert.equal(parseBackup(makeBackup(state, 'draft')).kind, 'draft');
});

test('JSON corrupto, versión desconocida y relaciones rotas se rechazan', () => {
  const state = fixture();
  assert.throws(() => parseBackup('{'));
  const envelope = JSON.parse(makeBackup(state));
  envelope.version = 99;
  assert.throws(() => parseBackup(JSON.stringify(envelope)));
  envelope.version = 1; envelope.snapshot.schemaVersion = 99;
  assert.throws(() => parseBackup(JSON.stringify(envelope)));
  envelope.snapshot = structuredClone(state);
  envelope.snapshot.transactions[0].lines[0].fundId = 'faltante';
  assert.throws(() => parseBackup(JSON.stringify(envelope)));
});

test('migración pura de datos 1A', () => {
  const state = fixture();
  const old = structuredClone(state);
  old.schemaVersion = 1; delete old.snapshotId; delete old.parentSnapshotId; delete old.audit; delete old.preferences; delete old.accounts; delete old.transfers;
  const before = structuredClone(old);
  const migrated = migrateState(old);
  assert.deepEqual(old, before);
  assert.equal(migrated.schemaVersion, 6);
  assert.equal(migrated.datasetId, old.datasetId);
  assert.equal(migrated.transactions.length, old.transactions.length);
  assert.equal(migrated.preferences.theme, 'system');
  assert.deepEqual(migrated.accounts, []);
  assert.deepEqual(migrated.transfers, []);
  assert.deepEqual(migrated.limits, []);
  assert.deepEqual(migrated.periods, []);
});

test('migración de 1B preserva movimientos y agrega cuentas', () => {
  const old = structuredClone(fixture());
  old.schemaVersion = 2; delete old.accounts; delete old.transfers;
  const migrated = migrateState(old);
  assert.equal(migrated.schemaVersion, 6);
  assert.deepEqual(migrated.transactions, old.transactions);
  assert.deepEqual(migrated.accounts, []);
});

test('CSV neutraliza fórmulas y no se presenta como respaldo', () => {
  const csv = makeCsv(fixture());
  assert.match(csv, /"'=Peligro"/);
  assert.match(csv, /"'\+Fórmula"/);
  assert.match(csv, /"10\.50"/);
  assert.ok(csv.startsWith('\ufeff'));
});
