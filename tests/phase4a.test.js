import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, mutate, fundSummary, accountSummary, validateState } from '../src/domain/ledger.js';
import { goalSummary, debtSummary, ensureOccurrences } from '../src/domain/plans.js';
import { reportSummary } from '../src/domain/reports.js';
import { makeBackup, parseBackup, makeCsv } from '../src/data/backup.js';
import { migrateState } from '../src/data/migrations.js';

const date = '2026-11-29';
function setup() {
  let state = newState('phase4a');
  const accountId = crypto.randomUUID(), fundId = crypto.randomUUID();
  state = mutate(state, { action: 'account.create', id: accountId, name: 'Banco', type: 'bank', currency: 'CRC', initialMinor: 100000 });
  state = mutate(state, { action: 'fund.create', id: fundId, name: 'Viaje', currency: 'CRC', initialMinor: 50000 });
  return { state, accountId, fundId };
}

test('meta vinculada sigue el disponible sin duplicarlo; meta independiente lleva aportes virtuales', () => {
  let { state, accountId, fundId } = setup();
  state = mutate(state, { action: 'goal.create', name: 'Vacaciones', currency: 'CRC', targetMinor: 100000, fundId });
  const linked = state.goals[0];
  assert.equal(goalSummary(state, linked, fundSummary(state, fundId).availableMinor).savedMinor, 50000);
  assert.equal(accountSummary(state, accountId).balanceMinor, 100000);
  assert.throws(() => mutate(state, { action: 'goal.event', goalId: linked.id, type: 'contribution', amountMinor: 100, date }));
  state = mutate(state, { action: 'transaction.create', type: 'expense', currency: 'CRC', amountMinor: 10000, fundId, accountId, concept: 'Hotel', date });
  assert.equal(goalSummary(state, linked, fundSummary(state, fundId).availableMinor).savedMinor, 40000);
  state = mutate(state, { action: 'goal.create', name: 'Otra meta', currency: 'CRC', targetMinor: 20000 });
  const independent = state.goals[1];
  state = mutate(state, { action: 'goal.event', goalId: independent.id, type: 'contribution', amountMinor: 7000, date });
  assert.equal(goalSummary(state, independent).savedMinor, 7000);
  assert.equal(accountSummary(state, accountId).balanceMinor, 90000);
  assert.throws(() => mutate(state, { action: 'goal.event', goalId: independent.id, type: 'withdrawal', amountMinor: 7001, date }));
  state = mutate(state, { action: 'goal.event', goalId: independent.id, type: 'withdrawal', amountMinor: 2000, date });
  assert.equal(goalSummary(state, independent).savedMinor, 5000);
});

test('deuda parcial altera cuenta vinculada y no se incluye en gasto de consumo', () => {
  let { state, accountId } = setup();
  state = mutate(state, { action: 'debt.create', counterparty: 'Ana', direction: 'owe', currency: 'CRC', principalMinor: 30000 });
  const debt = state.debts[0];
  state = mutate(state, { action: 'debt.payment', debtId: debt.id, amountMinor: 10000, date, accountId });
  assert.equal(debtSummary(state, debt).remainingMinor, 20000);
  assert.equal(accountSummary(state, accountId).balanceMinor, 90000);
  assert.equal(reportSummary(state, { currency: 'CRC', start: '2026-11-01', endExclusive: '2026-12-01' }).netMinor, 0);
  assert.match(makeCsv(state), /debt_payment/);
  assert.throws(() => mutate(state, { action: 'debt.payment', debtId: debt.id, amountMinor: 20001, date, accountId }));
  assert.throws(() => mutate(state, { action: 'debt.update', id: debt.id, counterparty: 'Ana', direction: 'owed', currency: 'CRC', principalMinor: 30000 }));
  state = mutate(state, { action: 'debt.payment.delete', id: state.debtEvents[0].id });
  assert.equal(accountSummary(state, accountId).balanceMinor, 100000);
  state = mutate(state, { action: 'debt.create', counterparty: 'Luis', direction: 'owed', currency: 'CRC', principalMinor: 10000 });
  state = mutate(state, { action: 'debt.payment', debtId: state.debts[1].id, amountMinor: 2000, date, accountId });
  assert.equal(accountSummary(state, accountId).balanceMinor, 102000);
});

test('recurrencia mensual anclada en 31 no carga saldo antes de confirmación y es idempotente', () => {
  let { state, accountId, fundId } = setup();
  state = mutate(state, { action: 'recurring.create', name: 'Seguro', type: 'expense', currency: 'CRC', amountMinor: 12000, frequency: 'monthly', startDate: '2026-01-31', accountId, fundId });
  const january = state.occurrences.find(item => item.scheduledDate === '2026-01-31');
  const february = state.occurrences.find(item => item.scheduledDate === '2026-02-28');
  assert.ok(january && february);
  assert.equal(accountSummary(state, accountId).balanceMinor, 100000);
  const count = state.occurrences.length;
  state = mutate(state, { action: 'recurring.ensure', throughDate: '2026-12-29' });
  assert.equal(state.occurrences.length, count);
  state = mutate(state, { action: 'occurrence.edit', id: january.id, amountMinor: 10000, dueDate: '2026-02-01' });
  state = mutate(state, { action: 'occurrence.confirm', id: january.id });
  assert.equal(accountSummary(state, accountId).balanceMinor, 90000);
  assert.equal(fundSummary(state, fundId).availableMinor, 40000);
  assert.equal(state.transactions[0].date, '2026-02-01');
  assert.throws(() => mutate(state, { action: 'occurrence.confirm', id: january.id }));
  assert.throws(() => mutate(state, { action: 'entry.delete', id: state.transactions[0].id }));
  assert.throws(() => mutate(state, { action: 'transaction.update', id: state.transactions[0].id, type: 'expense', currency: 'CRC', amountMinor: 1, date, concept: 'No', fundId, accountId }));
  state = mutate(state, { action: 'occurrence.skip', id: february.id });
  assert.equal(state.transactions.length, 1);
  assert.equal(state.occurrences.find(item => item.id === february.id).status, 'skipped');
});

test('editar recurrencia afecta pendientes futuros y conserva confirmados; ingreso requiere cuenta', () => {
  let { state, accountId, fundId } = setup();
  assert.throws(() => mutate(state, { action: 'recurring.create', name: 'Nómina', type: 'income', currency: 'CRC', amountMinor: 30000, frequency: 'monthly', startDate: date }));
  state = mutate(state, { action: 'recurring.create', name: 'Nómina', type: 'income', currency: 'CRC', amountMinor: 30000, frequency: 'monthly', startDate: date, accountId });
  const template = state.recurringTemplates[0], first = state.occurrences[0];
  state = mutate(state, { action: 'occurrence.confirm', id: first.id });
  const paidId = state.transactions[0].id;
  state = mutate(state, { action: 'recurring.update', id: template.id, name: 'Nómina nueva', type: 'income', currency: 'CRC', amountMinor: 32000, frequency: 'monthly', startDate: date, accountId });
  assert.equal(state.transactions[0].id, paidId);
  assert.equal(state.transactions[0].totalMinor, 30000);
  assert.equal(state.occurrences.filter(item => item.status === 'paid').length, 1);
  assert.equal(state.occurrences.find(item => item.status === 'pending').amountMinor, 32000);
  assert.throws(() => mutate(state, { action: 'recurring.update', id: template.id, name: 'Otro', type: 'expense', currency: 'CRC', amountMinor: 100, frequency: 'monthly', startDate: date, fundId }));
  assert.deepEqual(parseBackup(makeBackup(state)).snapshot, state);
  assert.doesNotThrow(() => validateState(state));
});

test('migración v4→v5 preserva datos, es pura y rechaza duplicados de vencimiento', () => {
  const { state } = setup();
  const old = structuredClone(state);
  old.schemaVersion = 4;
  for (const key of ['goals', 'goalEvents', 'debts', 'debtEvents', 'recurringTemplates', 'occurrences']) delete old[key];
  const migrated = migrateState(old);
  assert.equal(migrated.schemaVersion, 6);
  assert.equal(old.schemaVersion, 4);
  assert.equal(migrated.accounts.length, 1);
  assert.deepEqual(migrated.goals, []);
  let recurring = mutate(migrated, { action: 'recurring.create', name: 'Prueba', type: 'income', currency: 'CRC', amountMinor: 100, frequency: 'monthly', startDate: date, accountId: migrated.accounts[0].id });
  const duplicate = { ...recurring.occurrences[0], id: `${recurring.recurringTemplates[0].id}:99:${date}`, version: 99 };
  recurring.occurrences.push(duplicate);
  assert.throws(() => validateState(recurring));
  assert.equal(ensureOccurrences(structuredClone(migrated), date), 0);
});
