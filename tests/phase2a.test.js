import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, mutate, fundSummary, accountSummary, validateState } from '../src/domain/ledger.js';
import { makeCsv, makeBackup, parseBackup } from '../src/data/backup.js';

const date = '2026-11-29';
const id = () => crypto.randomUUID();
function setup() {
  let state = newState('phase2a');
  const account = id(), secondAccount = id(), fund = id(), secondFund = id();
  for (const [key, name, initialMinor] of [[account, 'Banco', 10000000], [secondAccount, 'Efectivo', 500000], [fund, 'Comida', 1000000], [secondFund, 'Casa', 2000000]]) {
    state = mutate(state, key === account || key === secondAccount
      ? { action: 'account.create', id: key, name, type: 'bank', currency: 'CRC', initialMinor }
      : { action: 'fund.create', id: key, name, currency: 'CRC', initialMinor });
  }
  return { state, account, secondAccount, fund, secondFund };
}
const entry = (state, type, props) => mutate(state, { action: 'transaction.create', type, currency: 'CRC', concept: type, date, ...props });

test('cuentas reales y fondos virtuales se calculan por separado', () => {
  let { state, account, fund } = setup();
  state = entry(state, 'income', { accountId: account, amountMinor: 200000 });
  assert.equal(accountSummary(state, account).balanceMinor, 10200000);
  assert.equal(fundSummary(state, fund).assignedMinor, 1000000);
  state = mutate(state, { action: 'allocation.create', type: 'topUp', fundId: fund, amountMinor: 300000, concept: 'Aporte', date });
  assert.equal(accountSummary(state, account).balanceMinor, 10200000);
  assert.equal(fundSummary(state, fund).assignedMinor, 1300000);
  state = entry(state, 'adjustment', { accountId: account, amountMinor: -50000 });
  assert.equal(accountSummary(state, account).balanceMinor, 10150000);
});

test('transferencias conservan total, son atómicas y respetan moneda y asignación', () => {
  let { state, account, secondAccount, fund, secondFund } = setup();
  state = mutate(state, { action: 'transfer.create', kind: 'account', fromId: account, toId: secondAccount, currency: 'CRC', amountMinor: 250000, concept: 'Retiro', date });
  assert.equal(accountSummary(state, account).balanceMinor, 9750000);
  assert.equal(accountSummary(state, secondAccount).balanceMinor, 750000);
  const total = accountSummary(state, account).balanceMinor + accountSummary(state, secondAccount).balanceMinor;
  assert.equal(total, 10500000);
  const transferId = state.transfers[0].id;
  state = mutate(state, { action: 'transfer.update', id: transferId, kind: 'account', fromId: account, toId: secondAccount, currency: 'CRC', amountMinor: 100000, concept: 'Corregido', date });
  assert.equal(accountSummary(state, account).balanceMinor, 9900000);
  state = mutate(state, { action: 'entry.delete', id: transferId });
  assert.equal(accountSummary(state, account).balanceMinor, 10000000);
  state = mutate(state, { action: 'transfer.create', kind: 'fund', fromId: fund, toId: secondFund, currency: 'CRC', amountMinor: 700000, concept: 'Mover asignación', date });
  assert.equal(fundSummary(state, fund).assignedMinor, 300000);
  assert.equal(fundSummary(state, secondFund).assignedMinor, 2700000);
  assert.throws(() => mutate(state, { action: 'transfer.create', kind: 'fund', fromId: fund, toId: secondFund, currency: 'CRC', amountMinor: 300001, concept: 'Demasiado', date }));
  const usd = id();
  state = mutate(state, { action: 'account.create', id: usd, name: 'USD', type: 'cash', currency: 'USD', initialMinor: 0 });
  assert.throws(() => mutate(state, { action: 'transfer.create', kind: 'account', fromId: account, toId: usd, currency: 'CRC', amountMinor: 1, concept: 'Moneda', date }));
});

test('compra dividida Walmart se carga una vez en cuenta y por línea en fondos', () => {
  let { state, account, fund, secondFund } = setup();
  const lines = [
    { concept: 'Alimentos', amountMinor: 2500000, fundId: fund },
    { concept: 'Limpieza', amountMinor: 357000, fundId: secondFund },
    { concept: 'Higiene', amountMinor: 108000, fundId: secondFund },
    { concept: 'Regalo', amountMinor: 800000, fundId: null }
  ];
  state = entry(state, 'expense', { accountId: account, amountMinor: 3765000, concept: 'Walmart', lines });
  assert.equal(state.transactions[0].totalMinor, 3765000);
  assert.equal(accountSummary(state, account).balanceMinor, 6235000);
  assert.equal(fundSummary(state, fund).grossMinor, 2500000);
  assert.equal(fundSummary(state, secondFund).grossMinor, 465000);
  assert.throws(() => entry(state, 'expense', { accountId: account, amountMinor: 3764999, concept: 'Mal', lines }));
  const lineId = state.transactions[0].lines[0].id;
  state = entry(state, 'refund', { accountId: account, fundId: fund, amountMinor: 400000, refundOfLineId: lineId });
  assert.equal(accountSummary(state, account).balanceMinor, 6635000);
  assert.equal(fundSummary(state, fund).netMinor, 2100000);
  assert.throws(() => entry(state, 'refund', { accountId: account, fundId: fund, amountMinor: 2100001, refundOfLineId: lineId }));
  assert.throws(() => mutate(state, { action: 'entry.delete', id: state.transactions[0].id }));
  const csv = makeCsv(state);
  assert.equal(csv.split('\r\n').filter(row => row.includes('"expense"')).length, 4);
  assert.match(csv, /"Walmart"/);
  assert.deepEqual(parseBackup(makeBackup(state)).snapshot, state);
  assert.doesNotThrow(() => validateState(state));
});
