import { assertMinor, sumMinor, percentOf, currencyDigits } from './money.js?v=1';
import { assertDate, todayLocal } from './dates.js';

export const FREQUENCIES = Object.freeze(['weekly', 'monthly', 'yearly']);
export const ROLLOVERS = Object.freeze(['none', 'surplus', 'all']);

const parts = value => assertDate(value).split('-').map(Number);
const civil = (year, month, day) => `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
const daysInMonth = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();
export function addDays(date, count) {
  const [year, month, day] = parts(date);
  const value = new Date(Date.UTC(year, month - 1, day + count));
  return civil(value.getUTCFullYear(), value.getUTCMonth() + 1, value.getUTCDate());
}
export function boundary(startDate, frequency, index) {
  if (!FREQUENCIES.includes(frequency) || !Number.isSafeInteger(index) || index < 0) throw new TypeError('Período inválido');
  const [year, month, day] = parts(startDate);
  if (frequency === 'weekly') return addDays(startDate, index * 7);
  if (frequency === 'yearly') return civil(year + index, month, Math.min(day, daysInMonth(year + index, month)));
  const absolute = year * 12 + month - 1 + index;
  const nextYear = Math.floor(absolute / 12), nextMonth = absolute % 12 + 1;
  return civil(nextYear, nextMonth, Math.min(day, daysInMonth(nextYear, nextMonth)));
}

const categorySet = (state, selected) => {
  if (!selected?.length) return [];
  const result = new Set(selected);
  let changed = true;
  while (changed) {
    changed = false;
    for (const category of state.categories) if (category.parentId && result.has(category.parentId) && !result.has(category.id)) { result.add(category.id); changed = true; }
  }
  return [...result].sort();
};
const ruleForPeriod = (state, limit, rule = limit) => ({
  baseMinor: rule.defaultMinor, rollover: rule.rollover,
  categoryIds: categorySet(state, rule.categoryIds), accountIds: [...rule.accountIds].sort(),
  ruleVersion: rule.ruleVersion ?? limit.ruleVersion
});

export function periodSummary(state, period) {
  const limit = state.limits.find(item => item.id === period.limitId);
  if (!limit) throw new TypeError('Límite inexistente');
  const categories = new Set(period.categoryIds), accounts = new Set(period.accountIds);
  const originalLines = new Map(state.transactions.filter(item => item.type === 'expense').flatMap(item => item.lines.map(line => [line.id, line])));
  const gross = [], refunds = [], grossByCategory = new Map(), netByCategory = new Map();
  for (const transaction of state.transactions) {
    if (!['expense', 'refund'].includes(transaction.type) || transaction.currency !== limit.currency || transaction.date < period.start || transaction.date >= period.endExclusive) continue;
    if (accounts.size && !accounts.has(transaction.accountId)) continue;
    for (const line of transaction.lines) {
      const categoryId = transaction.type === 'refund' ? originalLines.get(line.refundOfLineId)?.categoryId ?? line.categoryId : line.categoryId;
      if (categories.size && !categories.has(categoryId)) continue;
      (transaction.type === 'expense' ? gross : refunds).push(line.amountMinor);
      const key = categoryId || '';
      const sign = transaction.type === 'expense' ? 1 : -1;
      netByCategory.set(key, sumMinor([netByCategory.get(key) || 0, sign * line.amountMinor]));
      if (sign === 1) grossByCategory.set(key, sumMinor([grossByCategory.get(key) || 0, line.amountMinor]));
    }
  }
  const grossMinor = sumMinor(gross), refundsMinor = sumMinor(refunds);
  const netMinor = sumMinor([grossMinor, -refundsMinor]);
  const effectiveMinor = sumMinor([period.baseMinor, period.carryMinor]);
  const availableMinor = sumMinor([effectiveMinor, -netMinor]);
  return { limit, period, grossMinor, refundsMinor, netMinor, effectiveMinor, availableMinor, percent: percentOf(netMinor, effectiveMinor), grossByCategory, netByCategory };
}

export function recalculatePeriods(state, limitId = null) {
  for (const limit of state.limits.filter(item => !limitId || item.id === limitId)) {
    const periods = state.periods.filter(item => item.limitId === limit.id).sort((a, b) => a.start.localeCompare(b.start));
    let previous = null;
    for (const period of periods) {
      if (!previous || period.rollover === 'none') period.carryMinor = 0;
      else {
        const remaining = periodSummary(state, previous).availableMinor;
        period.carryMinor = period.rollover === 'surplus' ? Math.max(0, remaining) : remaining;
      }
      previous = period;
    }
  }
}

export function ensurePeriods(state, throughDate = todayLocal()) {
  assertDate(throughDate);
  let added = 0;
  for (const limit of state.limits.filter(item => !item.archivedAt)) {
    let periods = state.periods.filter(item => item.limitId === limit.id).sort((a, b) => a.start.localeCompare(b.start));
    let index = periods.length;
    while (limit.startDate <= throughDate && (index === 0 || periods.at(-1).endExclusive <= throughDate) && index < 600) {
      const start = boundary(limit.startDate, limit.frequency, index);
      if (index > 0 && start > throughDate) break;
      if (limit.pendingRule && index > 0) {
        Object.assign(limit, { defaultMinor: limit.pendingRule.defaultMinor, rollover: limit.pendingRule.rollover, categoryIds: limit.pendingRule.categoryIds, accountIds: limit.pendingRule.accountIds, ruleVersion: limit.pendingRule.ruleVersion, pendingRule: null });
      }
      const period = { id: crypto.randomUUID(), limitId: limit.id, start, endExclusive: boundary(limit.startDate, limit.frequency, index + 1),
        ...ruleForPeriod(state, limit), carryMinor: 0, createdAt: new Date().toISOString() };
      state.periods.push(period); periods.push(period); index++; added++;
    }
    if (index >= 600 && periods.at(-1).endExclusive <= throughDate) throw new TypeError('Demasiados períodos; elegí una fecha de inicio más reciente');
  }
  recalculatePeriods(state);
  return added;
}

export function needsPeriodAdvance(state, date = todayLocal()) {
  return state.limits.some(limit => !limit.archivedAt && !state.periods.some(period => period.limitId === limit.id && period.start <= date && date < period.endExclusive) && limit.startDate <= date);
}

const validSelection = (ids, known, label) => {
  if (!Array.isArray(ids) || new Set(ids).size !== ids.length || ids.some(id => !known.has(id))) throw new TypeError(`${label} inválidas`);
};
export function validateBudgets(state) {
  if (!Array.isArray(state.limits) || !Array.isArray(state.periods) || state.limits.length > 10000 || state.periods.length > 100000) throw new TypeError('Límites o períodos inválidos');
  const ids = [...state.limits, ...state.periods].map(item => item.id);
  if (ids.some(id => typeof id !== 'string' || !id) || new Set(ids).size !== ids.length) throw new TypeError('ID de límite o período inválido');
  const categories = new Set(state.categories.map(item => item.id)), accounts = new Set(state.accounts.map(item => item.id));
  const limits = new Map(state.limits.map(item => [item.id, item]));
  for (const limit of state.limits) {
    if (typeof limit.name !== 'string' || !limit.name.trim() || limit.name.length > 100) throw new TypeError('Nombre de límite inválido');
    currencyDigits(limit.currency); assertDate(limit.startDate); assertMinor(limit.defaultMinor);
    if (limit.defaultMinor < 0 || !FREQUENCIES.includes(limit.frequency) || !ROLLOVERS.includes(limit.rollover) || !Number.isSafeInteger(limit.ruleVersion) || limit.ruleVersion < 1) throw new TypeError('Regla de límite inválida');
    validSelection(limit.categoryIds, categories, 'Categorías'); validSelection(limit.accountIds, accounts, 'Cuentas');
    if (limit.accountIds.some(id => state.accounts.find(item => item.id === id).currency !== limit.currency)) throw new TypeError('Cuenta con moneda distinta al límite');
    if (limit.pendingRule) {
      const rule = limit.pendingRule;
      assertMinor(rule.defaultMinor);
      if (rule.defaultMinor < 0 || !ROLLOVERS.includes(rule.rollover) || rule.ruleVersion !== limit.ruleVersion + 1) throw new TypeError('Regla futura inválida');
      validSelection(rule.categoryIds, categories, 'Categorías'); validSelection(rule.accountIds, accounts, 'Cuentas');
      if (rule.accountIds.some(id => state.accounts.find(item => item.id === id).currency !== limit.currency)) throw new TypeError('Cuenta futura con moneda distinta');
    }
  }
  for (const limit of state.limits) {
    const periods = state.periods.filter(item => item.limitId === limit.id).sort((a, b) => a.start.localeCompare(b.start));
    let previous = null;
    for (let index = 0; index < periods.length; index++) {
      const period = periods[index];
      assertDate(period.start); assertDate(period.endExclusive); assertMinor(period.baseMinor); assertMinor(period.carryMinor);
      if (period.baseMinor < 0 || period.start !== boundary(limit.startDate, limit.frequency, index) || period.endExclusive !== boundary(limit.startDate, limit.frequency, index + 1) || !ROLLOVERS.includes(period.rollover) || !Number.isSafeInteger(period.ruleVersion) || period.ruleVersion < 1 || period.ruleVersion > limit.ruleVersion) throw new TypeError('Período histórico inválido');
      validSelection(period.categoryIds, categories, 'Categorías históricas'); validSelection(period.accountIds, accounts, 'Cuentas históricas');
      const expectedCarry = !previous || period.rollover === 'none' ? 0 : period.rollover === 'surplus' ? Math.max(0, periodSummary(state, previous).availableMinor) : periodSummary(state, previous).availableMinor;
      if (period.carryMinor !== expectedCarry) throw new TypeError('Rollover histórico inconsistente');
      periodSummary(state, period);
      previous = period;
    }
  }
  for (const period of state.periods) if (!limits.has(period.limitId)) throw new TypeError('Período sin límite');
}
