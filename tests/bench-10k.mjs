import { performance } from 'node:perf_hooks';
import { newState, validateState, fundSummary, accountSummary } from '../src/domain/ledger.js';
import { reportSummary } from '../src/domain/reports.js';

const state = newState('bench-synthetic');
state.funds.push({ id: 'fund-1', name: 'Prueba', currency: 'CRC', initialMinor: 1_000_000, icon: 'wallet', color: '#cdebdc', startDate: null, endDate: null, archivedAt: null });
state.accounts.push({ id: 'account-1', name: 'Prueba', type: 'cash', currency: 'CRC', initialMinor: 1_000_000, archivedAt: null });
for (let i = 0; i < 10_000; i++) state.transactions.push({
  id: `transaction-${i}`, type: 'expense', accountId: 'account-1', currency: 'CRC', totalMinor: 100,
  date: '2026-11-29', concept: `Gasto ${i}`, lines: [{ id: `line-${i}`, amountMinor: 100, concept: null, fundId: 'fund-1', categoryId: null, refundOfLineId: null }]
});
const start = performance.now(); validateState(state); const validatedMs = performance.now() - start;
const second = performance.now();
const fund = fundSummary(state, 'fund-1'); const account = accountSummary(state, 'account-1');
const report = reportSummary(state, { currency: 'CRC', start: '2026-11-01', endExclusive: '2026-12-01' });
const summaryMs = performance.now() - second;
if (fund.availableMinor !== 0 || account.balanceMinor !== 0 || report.netMinor !== 1_000_000) throw new Error('Benchmark inconsistente');
console.log(JSON.stringify({ transactions: state.transactions.length, validatedMs: Math.round(validatedMs), summaryMs: Math.round(summaryMs), heapUsedBytes: process.memoryUsage().heapUsed }));
