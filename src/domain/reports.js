import { assertDate } from './dates.js';
import { sumMinor, currencyDigits } from './money.js?v=1';
import { boundary } from './budgets.js?v=9';

export function monthRange(month) {
  if (!/^\d{4}-\d{2}$/.test(month)) throw new TypeError('Mes inválido');
  const start = assertDate(`${month}-01`);
  return { start, endExclusive: boundary(start, 'monthly', 1) };
}

export function reportSummary(state, { currency, start, endExclusive, accountId = 'all', categoryId = 'all' }) {
  currencyDigits(currency); assertDate(start); assertDate(endExclusive);
  if (endExclusive <= start) throw new TypeError('Rango inválido');
  const selected = new Set();
  if (categoryId !== 'all') {
    if (!state.categories.some(item => item.id === categoryId)) throw new TypeError('Categoría inexistente');
    selected.add(categoryId);
    let changed = true;
    while (changed) {
      changed = false;
      for (const category of state.categories) if (category.parentId && selected.has(category.parentId) && !selected.has(category.id)) { selected.add(category.id); changed = true; }
    }
  }
  if (accountId !== 'all' && accountId !== 'none' && !state.accounts.some(item => item.id === accountId && item.currency === currency)) throw new TypeError('Cuenta inexistente o moneda distinta');
  const originals = new Map(state.transactions.filter(item => item.type === 'expense').flatMap(item => item.lines.map(line => [line.id, line])));
  const gross = [], refunds = [], byCategory = new Map(), grossByCategory = new Map(), expenseDays = new Set();
  for (const transaction of state.transactions) {
    if (!['expense', 'refund'].includes(transaction.type) || transaction.currency !== currency || transaction.date < start || transaction.date >= endExclusive) continue;
    if (accountId !== 'all' && transaction.accountId !== (accountId === 'none' ? null : accountId)) continue;
    for (const line of transaction.lines) {
      const category = transaction.type === 'refund' ? originals.get(line.refundOfLineId)?.categoryId ?? line.categoryId : line.categoryId;
      if (selected.size && !selected.has(category)) continue;
      const sign = transaction.type === 'expense' ? 1 : -1;
      (sign === 1 ? gross : refunds).push(line.amountMinor);
      byCategory.set(category || '', sumMinor([byCategory.get(category || '') || 0, sign * line.amountMinor]));
      if (sign === 1) grossByCategory.set(category || '', sumMinor([grossByCategory.get(category || '') || 0, line.amountMinor]));
      if (sign === 1) expenseDays.add(transaction.date);
    }
  }
  const grossMinor = sumMinor(gross), refundsMinor = sumMinor(refunds);
  return { currency, start, endExclusive, grossMinor, refundsMinor, netMinor: sumMinor([grossMinor, -refundsMinor]), byCategory, grossByCategory, expenseDayCount: expenseDays.size };
}

export function linearProjection(report, today) {
  assertDate(today);
  if (today < report.start || today >= report.endExclusive || report.expenseDayCount < 2) return null;
  const elapsed = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${report.start}T00:00:00Z`)) / 86400000) + 1;
  const total = Math.round((Date.parse(`${report.endExclusive}T00:00:00Z`) - Date.parse(`${report.start}T00:00:00Z`)) / 86400000);
  if (elapsed < 7 || elapsed >= total) return null;
  const projected = BigInt(report.netMinor) * BigInt(total) / BigInt(elapsed);
  if (projected > BigInt(Number.MAX_SAFE_INTEGER) || projected < -BigInt(Number.MAX_SAFE_INTEGER)) return null;
  return Number(projected);
}

export function dailyAvailable(availableMinor, today, endExclusive) {
  if (!Number.isSafeInteger(availableMinor)) throw new TypeError('Cantidad fuera de rango');
  assertDate(today); assertDate(endExclusive);
  const days = Math.round((Date.parse(`${endExclusive}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000);
  if (days <= 0) return null;
  return { days, minor: availableMinor > 0 ? Number(BigInt(availableMinor) / BigInt(days)) : 0 };
}

export function distributionTenths(grossByCategory) {
  const entries = [...grossByCategory.entries()];
  const total = entries.reduce((sum, [, amount]) => sum + BigInt(amount), 0n);
  if (total <= 0n) return new Map(entries.map(([id]) => [id, 0]));
  const shares = entries.map(([id, amount]) => { const numerator = BigInt(amount) * 1000n; return { id, tenths: Number(numerator / total), remainder: numerator % total }; });
  let missing = 1000 - shares.reduce((sum, item) => sum + item.tenths, 0);
  for (const item of [...shares].sort((a, b) => a.remainder === b.remainder ? a.id.localeCompare(b.id) : a.remainder > b.remainder ? -1 : 1)) { if (!missing) break; item.tenths++; missing--; }
  return new Map(shares.map(item => [item.id, item.tenths]));
}
