import { assertMinor, sumMinor, percentOf, currencyDigits } from './money.js?v=1';
import { assertDate } from './dates.js';
import { ensurePeriods, validateBudgets } from './budgets.js?v=9';
import { validatePlans, mutatePlans, ensureOccurrences } from './plans.js?v=3';
import { validateDistributions, mutateDistribution } from './distribution.js?v=2';

export const SCHEMA_VERSION = 6;
export const FUND_ICONS = Object.freeze(['wallet', 'home', 'travel', 'heart']);
export const ACCOUNT_TYPES = Object.freeze(['cash', 'bank', 'savings', 'credit']);
export const ACCENTS = Object.freeze(['#176b52', '#284f9c', '#7a3f83', '#9a4d29']);
export const DEFAULT_PREFERENCES = Object.freeze({ theme: 'system', accent: '#176b52', viewMode: 'simple', defaultCurrency: 'CRC' });
export function newState(id = crypto.randomUUID()) {
  return { schemaVersion: SCHEMA_VERSION, datasetId: id, revision: 0, snapshotId: crypto.randomUUID(), parentSnapshotId: null, updatedAt: new Date().toISOString(),
    accounts: [], funds: [], limits: [], periods: [], categories: [], transactions: [], allocationEvents: [], transfers: [], goals: [], goalEvents: [], debts: [], debtEvents: [], recurringTemplates: [], occurrences: [], distributions: [], audit: [], preferences: { ...DEFAULT_PREFERENCES, theme: 'ec' } };
}

const text = (value, field, max = 100) => {
  const normalized = String(value ?? '').trim();
  if (!normalized || normalized.length > max) throw new TypeError(`${field} debe tener entre 1 y ${max} caracteres`);
  return normalized;
};
const unique = (items, label) => {
  const ids = items.map(item => item.id);
  if (ids.some(id => typeof id !== 'string' || !id)) throw new TypeError(`ID inválido en ${label}`);
  if (new Set(ids).size !== ids.length) throw new TypeError(`ID duplicado en ${label}`);
};
const hasRef = (state, kind, id) => kind === 'account'
  ? state.transactions.some(item => item.accountId === id) || state.transfers.some(item => item.kind === kind && (item.fromId === id || item.toId === id)) || state.debtEvents.some(item => item.accountId === id) || state.recurringTemplates.some(item => item.accountId === id)
  : state.transactions.some(item => item.lines.some(line => line.fundId === id)) || state.allocationEvents.some(item => item.fundId === id) || state.transfers.some(item => item.kind === kind && (item.fromId === id || item.toId === id)) || state.goals.some(item => item.fundId === id) || state.recurringTemplates.some(item => item.fundId === id);

export function validateState(state) {
  if (!state || state.schemaVersion !== SCHEMA_VERSION) throw new TypeError('Versión de datos desconocida');
  if (typeof state.datasetId !== 'string' || !state.datasetId || !Number.isSafeInteger(state.revision) || state.revision < 0 || typeof state.snapshotId !== 'string' || !state.snapshotId || (state.parentSnapshotId != null && typeof state.parentSnapshotId !== 'string')) throw new TypeError('Metadatos inválidos');
  if (!state.preferences || !['system', 'light', 'dark', 'ec', 'hc', 'ed', 'hd'].includes(state.preferences.theme) || !ACCENTS.includes(state.preferences.accent) || !['simple', 'advanced'].includes(state.preferences.viewMode)) throw new TypeError('Preferencias inválidas');
  if (Object.hasOwn(state.preferences, 'defaultCurrency')) currencyDigits(state.preferences.defaultCurrency);
  if (!Array.isArray(state.audit) || state.audit.length > 100) throw new TypeError('Auditoría inválida');
  for (const entry of state.audit) if (!entry || typeof entry.action !== 'string' || typeof entry.at !== 'string') throw new TypeError('Auditoría inválida');
  const collections = ['accounts', 'funds', 'limits', 'periods', 'categories', 'transactions', 'allocationEvents', 'transfers', 'goals', 'goalEvents', 'debts', 'debtEvents', 'recurringTemplates', 'occurrences', 'distributions'];
  for (const key of collections) {
    if (!Array.isArray(state[key]) || state[key].length > 100000) throw new TypeError(`Colección inválida: ${key}`);
    unique(state[key], key);
  }
  const entityIds = collections.flatMap(key => state[key].map(item => item.id));
  const entityIdSet = new Set(entityIds);
  if (entityIdSet.size !== entityIds.length) throw new TypeError('ID duplicado entre entidades');
  const accounts = new Map(state.accounts.map(item => [item.id, item]));
  const funds = new Map(state.funds.map(item => [item.id, item]));
  const categories = new Set(state.categories.map(item => item.id));
  const categoryMap = new Map(state.categories.map(item => [item.id, item]));
  for (const account of state.accounts) {
    text(account.name, 'Nombre'); currencyDigits(account.currency); assertMinor(account.initialMinor);
    if (!ACCOUNT_TYPES.includes(account.type)) throw new TypeError('Tipo de cuenta inválido');
    if (account.archivedAt != null && typeof account.archivedAt !== 'string') throw new TypeError('Archivo de cuenta inválido');
  }
  for (const fund of state.funds) {
    text(fund.name, 'Nombre'); currencyDigits(fund.currency); assertMinor(fund.initialMinor);
    if (!FUND_ICONS.includes(fund.icon)) throw new TypeError('Icono de fondo inválido');
    if (!/^#[0-9a-fA-F]{6}$/.test(fund.color)) throw new TypeError('Color de fondo inválido');
    if (fund.initialMinor < 0) throw new TypeError('El monto inicial no puede ser negativo');
    if (fund.startDate) assertDate(fund.startDate);
    if (fund.endDate) assertDate(fund.endDate);
    if (fund.startDate && fund.endDate && fund.endDate < fund.startDate) throw new TypeError('Fechas del fondo inválidas');
  }
  for (const category of state.categories) {
    text(category.name, 'Categoría');
    if (!/^#[0-9a-fA-F]{6}$/.test(category.color)) throw new TypeError('Color de categoría inválido');
    if (category.parentId != null && !categories.has(category.parentId)) throw new TypeError('Categoría padre inexistente');
    const seen = new Set([category.id]); let parent = category.parentId;
    while (parent) { if (seen.has(parent)) throw new TypeError('Ciclo de categorías'); seen.add(parent); parent = categoryMap.get(parent)?.parentId; }
  }
  const expenses = new Map();
  const lineIds = new Set();
  for (const transaction of state.transactions) {
    if (!['expense', 'refund', 'income', 'adjustment'].includes(transaction.type)) throw new TypeError('Tipo de movimiento inválido');
    text(transaction.concept, 'Concepto', 160); assertDate(transaction.date); currencyDigits(transaction.currency);
    if (transaction.accountId != null && (!accounts.has(transaction.accountId) || accounts.get(transaction.accountId).currency !== transaction.currency)) throw new TypeError('Cuenta inexistente o moneda distinta');
    if (['income', 'adjustment'].includes(transaction.type) && transaction.accountId == null) throw new TypeError('El movimiento requiere una cuenta');
    if (!Array.isArray(transaction.lines)) throw new TypeError('Líneas inválidas');
    assertMinor(transaction.totalMinor);
    if (transaction.type === 'income' || transaction.type === 'adjustment') {
      if (transaction.lines.length || (transaction.type === 'income' && transaction.totalMinor <= 0) || (transaction.type === 'adjustment' && transaction.totalMinor === 0)) throw new TypeError('Ingreso o ajuste inválido');
      continue;
    }
    if (transaction.lines.length < 1 || (transaction.type === 'refund' && transaction.lines.length !== 1)) throw new TypeError('Líneas de compra inválidas');
    const amounts = [];
    for (const line of transaction.lines) {
      if (typeof line.id !== 'string' || !line.id || lineIds.has(line.id) || entityIdSet.has(line.id)) throw new TypeError('Línea duplicada o inválida');
      lineIds.add(line.id);
      if (line.concept != null && line.concept !== '') text(line.concept, 'Concepto de línea', 160);
      if (transaction.lines.length > 1 && !line.concept) throw new TypeError('Cada línea necesita concepto');
      if (line.fundId != null && (!funds.has(line.fundId) || funds.get(line.fundId).currency !== transaction.currency)) throw new TypeError('Fondo inexistente o moneda distinta');
      if (line.categoryId != null && !categories.has(line.categoryId)) throw new TypeError('Categoría inexistente');
      assertMinor(line.amountMinor);
      if (line.amountMinor <= 0) throw new TypeError('Importe de línea inválido');
      amounts.push(line.amountMinor);
      if (transaction.type === 'expense') {
        if (line.refundOfLineId) throw new TypeError('Gasto con vínculo de devolución');
        expenses.set(line.id, { transaction, line });
      }
    }
    if (transaction.totalMinor <= 0 || sumMinor(amounts) !== transaction.totalMinor) throw new TypeError('La suma de líneas debe coincidir con la compra');
  }
  const refunded = new Map();
  for (const transaction of state.transactions.filter(item => item.type === 'refund')) {
    const line = transaction.lines[0];
    const original = expenses.get(line.refundOfLineId);
    if (!original || original.line.fundId !== line.fundId || original.transaction.currency !== transaction.currency || transaction.date < original.transaction.date) throw new TypeError('Devolución sin línea de gasto válida');
    const next = sumMinor([refunded.get(line.refundOfLineId) || 0, line.amountMinor]);
    if (next > original.line.amountMinor) throw new TypeError('Devolución superior al gasto');
    refunded.set(line.refundOfLineId, next);
  }
  for (const event of state.allocationEvents) {
    if (!['topUp', 'withdrawal'].includes(event.type) || !funds.has(event.fundId)) throw new TypeError('Aporte o retiro inválido');
    text(event.concept, 'Concepto', 160); assertDate(event.date); assertMinor(event.amountMinor);
    if (event.amountMinor <= 0) throw new TypeError('Importe inválido');
  }
  for (const transfer of state.transfers) {
    if (!['account', 'fund'].includes(transfer.kind) || transfer.fromId === transfer.toId) throw new TypeError('Transferencia inválida');
    const entities = transfer.kind === 'account' ? accounts : funds;
    const from = entities.get(transfer.fromId), to = entities.get(transfer.toId);
    if (!from || !to || from.currency !== to.currency || from.currency !== transfer.currency) throw new TypeError('Transferencia entre monedas distintas');
    assertMinor(transfer.amountMinor); assertDate(transfer.date); text(transfer.concept, 'Concepto', 160);
    if (transfer.amountMinor <= 0) throw new TypeError('Importe de transferencia inválido');
  }
  for (const fund of state.funds) if (fundSummary(state, fund.id).assignedMinor < 0) throw new TypeError('La asignación no puede ser negativa');
  for (const account of state.accounts) accountSummary(state, account.id);
  validateBudgets(state);
  validatePlans(state);
  validateDistributions(state);
  return state;
}

export function fundSummary(state, fundId) {
  const fund = state.funds.find(item => item.id === fundId);
  if (!fund) throw new TypeError('Fondo inexistente');
  const events = state.allocationEvents.filter(item => item.fundId === fundId);
  const transfers = state.transfers.filter(item => item.kind === 'fund' && (item.fromId === fundId || item.toId === fundId));
  const lines = state.transactions.flatMap(item => item.type === 'expense' || item.type === 'refund'
    ? item.lines.filter(line => line.fundId === fundId).map(line => ({ type: item.type, amountMinor: line.amountMinor })) : []);
  const assignedMinor = sumMinor([fund.initialMinor, ...events.map(item => item.type === 'topUp' ? item.amountMinor : -item.amountMinor), ...transfers.map(item => item.toId === fundId ? item.amountMinor : -item.amountMinor)]);
  const grossMinor = sumMinor(lines.filter(item => item.type === 'expense').map(item => item.amountMinor));
  const refundsMinor = sumMinor(lines.filter(item => item.type === 'refund').map(item => item.amountMinor));
  const netMinor = sumMinor([grossMinor, -refundsMinor]);
  const availableMinor = sumMinor([assignedMinor, -netMinor]);
  return { fund, assignedMinor, grossMinor, refundsMinor, netMinor, availableMinor, percent: percentOf(netMinor, assignedMinor) };
}

export function accountSummary(state, accountId) {
  const account = state.accounts.find(item => item.id === accountId);
  if (!account) throw new TypeError('Cuenta inexistente');
  const transactions = state.transactions.filter(item => item.accountId === accountId);
  const transfers = state.transfers.filter(item => item.kind === 'account' && (item.fromId === accountId || item.toId === accountId));
  const balanceMinor = sumMinor([account.initialMinor,
    ...transactions.map(item => item.type === 'expense' ? -item.totalMinor : item.totalMinor),
    ...transfers.map(item => item.toId === accountId ? item.amountMinor : -item.amountMinor),
    ...state.debtEvents.filter(item => item.accountId === accountId).map(item => state.debts.find(debt => debt.id === item.debtId)?.direction === 'owe' ? -item.amountMinor : item.amountMinor)]);
  return { account, balanceMinor };
}

const makeLines = (command, previous = []) => (command.lines || [{
  id: previous[0]?.id, amountMinor: command.amountMinor, fundId: command.fundId ?? null,
  categoryId: command.categoryId ?? null, refundOfLineId: command.refundOfLineId ?? null
}]).map((line, index) => ({
  id: line.id || (!command.lines && previous[index]?.id) || crypto.randomUUID(),
  amountMinor: line.amountMinor,
  concept: line.concept || null,
  fundId: line.fundId || null,
  categoryId: line.categoryId || null,
  refundOfLineId: line.refundOfLineId || null
}));

function cascadeDelete(state, kind, id) {
  const names = { fund: 'funds', goal: 'goals', account: 'accounts', category: 'categories', limit: 'limits', debt: 'debts', recurring: 'recurringTemplates', entry: 'transactions' };
  const collection = kind === 'entry' ? ['transactions', 'allocationEvents', 'transfers'].find(name => state[name].some(item => item.id === id)) : names[kind];
  if (!collection || !state[collection].some(item => item.id === id)) throw new TypeError('Elemento inexistente');
  const removed = Object.fromEntries(['funds', 'goals', 'accounts', 'categories', 'limits', 'periods', 'debts', 'recurringTemplates', 'occurrences', 'transactions', 'distributions', 'allocationEvents', 'goalEvents', 'debtEvents', 'transfers'].map(name => [name, new Set()]));
  removed[collection].add(id);
  const add = (name, item, condition) => { if (condition && !removed[name].has(item.id)) { removed[name].add(item.id); return true; } return false; };
  let changed;
  do {
    changed = false;
    const removedLines = new Set(state.transactions.filter(item => removed.transactions.has(item.id)).flatMap(item => item.lines.map(line => line.id)));
    const removedDistributionEvents = new Set([...state.allocationEvents.filter(item => removed.allocationEvents.has(item.id)), ...state.goalEvents.filter(item => removed.goalEvents.has(item.id))].map(item => item.distributionId));
    for (const item of state.goals) changed = add('goals', item, item.fundId && removed.funds.has(item.fundId)) || changed;
    for (const item of state.categories) changed = add('categories', item, item.parentId && removed.categories.has(item.parentId)) || changed;
    for (const item of state.limits) changed = add('limits', item, [...item.accountIds, ...(item.pendingRule?.accountIds || [])].some(key => removed.accounts.has(key)) || [...item.categoryIds, ...(item.pendingRule?.categoryIds || [])].some(key => removed.categories.has(key))) || changed;
    for (const item of state.periods) changed = add('periods', item, removed.limits.has(item.limitId)) || changed;
    for (const item of state.recurringTemplates) changed = add('recurringTemplates', item, removed.accounts.has(item.accountId) || removed.funds.has(item.fundId) || removed.categories.has(item.categoryId)) || changed;
    for (const item of state.occurrences) changed = add('occurrences', item, removed.recurringTemplates.has(item.templateId) || removed.transactions.has(item.transactionId)) || changed;
    for (const item of state.transactions) changed = add('transactions', item, removed.accounts.has(item.accountId) || removed.occurrences.has(item.occurrenceId) || item.lines.some(line => removed.funds.has(line.fundId) || removed.categories.has(line.categoryId) || removedLines.has(line.refundOfLineId))) || changed;
    for (const item of state.transactions.filter(entry => removed.transactions.has(entry.id) && entry.occurrenceId)) {
      const occurrence = state.occurrences.find(entry => entry.id === item.occurrenceId);
      if (occurrence) changed = add('recurringTemplates', state.recurringTemplates.find(entry => entry.id === occurrence.templateId), true) || changed;
    }
    for (const item of state.distributions) changed = add('distributions', item, removed.transactions.has(item.incomeId) || removedDistributionEvents.has(item.id) || item.shares.some(share => share.kind === 'fund' ? removed.funds.has(share.targetId) : removed.goals.has(share.targetId))) || changed;
    for (const item of state.allocationEvents) changed = add('allocationEvents', item, removed.funds.has(item.fundId) || removed.distributions.has(item.distributionId)) || changed;
    for (const item of state.goalEvents) changed = add('goalEvents', item, removed.goals.has(item.goalId) || removed.distributions.has(item.distributionId)) || changed;
    for (const item of state.debtEvents) changed = add('debtEvents', item, removed.debts.has(item.debtId) || removed.accounts.has(item.accountId)) || changed;
    for (const item of state.transfers) changed = add('transfers', item, item.kind === 'fund' ? removed.funds.has(item.fromId) || removed.funds.has(item.toId) : removed.accounts.has(item.fromId) || removed.accounts.has(item.toId)) || changed;
  } while (changed);
  for (const [name, ids] of Object.entries(removed)) if (ids.size) state[name] = state[name].filter(item => !ids.has(item.id));
}

export function mutate(state, command) {
  const next = structuredClone(state);
  const now = new Date().toISOString();
  const id = command.id || crypto.randomUUID();
  const common = { id, createdAt: now, updatedAt: now };
  switch (command.action) {
    case 'fund.create': next.funds.push({ ...common, name: command.name, currency: command.currency, initialMinor: command.initialMinor, icon: command.icon || 'wallet', color: command.color || '#CDEBDD', startDate: command.startDate || null, endDate: command.endDate || null, archivedAt: null }); break;
    case 'fund.update': {
      const fund = next.funds.find(item => item.id === command.id);
      if (!fund) throw new TypeError('Fondo inexistente');
      if (fund.currency !== command.currency && hasRef(next, 'fund', fund.id)) throw new TypeError('No se puede cambiar moneda con movimientos');
      Object.assign(fund, { name: command.name, currency: command.currency, initialMinor: command.initialMinor, color: command.color, icon: command.icon || fund.icon, updatedAt: now }); break;
    }
    case 'fund.archive': {
      const fund = next.funds.find(item => item.id === command.id);
      if (!fund) throw new TypeError('Fondo inexistente');
      fund.archivedAt = command.archive ? now : null; fund.updatedAt = now; break;
    }
    case 'account.create': next.accounts.push({ ...common, name: command.name, type: command.type, currency: command.currency, initialMinor: command.initialMinor, archivedAt: null }); break;
    case 'account.update': {
      const account = next.accounts.find(item => item.id === command.id);
      if (!account) throw new TypeError('Cuenta inexistente');
      if (account.currency !== command.currency && (hasRef(next, 'account', account.id) || next.limits.some(item => item.accountIds.includes(account.id) || item.pendingRule?.accountIds.includes(account.id)) || next.periods.some(item => item.accountIds.includes(account.id)))) throw new TypeError('No se puede cambiar moneda con movimientos o límites');
      Object.assign(account, { name: command.name, type: command.type, currency: command.currency, initialMinor: command.initialMinor, updatedAt: now }); break;
    }
    case 'account.archive': {
      const account = next.accounts.find(item => item.id === command.id);
      if (!account) throw new TypeError('Cuenta inexistente');
      account.archivedAt = command.archive ? now : null; account.updatedAt = now; break;
    }
    case 'category.create': next.categories.push({ ...common, name: command.name, parentId: command.parentId || null, color: command.color || '#E5DFF6', archivedAt: null }); break;
    case 'category.update': {
      const category = next.categories.find(item => item.id === command.id);
      if (!category) throw new TypeError('Categoría inexistente');
      Object.assign(category, { name: command.name, parentId: command.parentId || null, color: command.color, updatedAt: now }); break;
    }
    case 'category.archive': {
      const category = next.categories.find(item => item.id === command.id);
      if (!category) throw new TypeError('Categoría inexistente');
      category.archivedAt = command.archive ? now : null; category.updatedAt = now; break;
    }
    case 'limit.create': next.limits.push({ ...common, name: command.name, currency: command.currency, startDate: command.startDate, frequency: command.frequency, defaultMinor: command.defaultMinor, rollover: command.rollover, categoryIds: command.categoryIds || [], accountIds: command.accountIds || [], ruleVersion: 1, pendingRule: null, archivedAt: null }); break;
    case 'limit.updateFuture': {
      const limit = next.limits.find(item => item.id === command.id);
      if (!limit) throw new TypeError('Límite inexistente');
      limit.name = command.name;
      if (!next.periods.some(item => item.limitId === limit.id)) {
        Object.assign(limit, { defaultMinor: command.defaultMinor, rollover: command.rollover, categoryIds: command.categoryIds || [], accountIds: command.accountIds || [], ruleVersion: limit.ruleVersion + 1, pendingRule: null });
      } else limit.pendingRule = { defaultMinor: command.defaultMinor, rollover: command.rollover, categoryIds: command.categoryIds || [], accountIds: command.accountIds || [], ruleVersion: limit.ruleVersion + 1 };
      limit.updatedAt = now; break;
    }
    case 'limit.archive': {
      const limit = next.limits.find(item => item.id === command.id);
      if (!limit) throw new TypeError('Límite inexistente');
      limit.archivedAt = command.archive ? now : null; limit.updatedAt = now; break;
    }
    case 'limit.correctPeriod': {
      const period = next.periods.find(item => item.id === command.periodId && item.limitId === command.id);
      if (!period) throw new TypeError('Período inexistente');
      period.baseMinor = command.baseMinor; period.correctedAt = now; break;
    }
    case 'period.ensure': break;
    case 'csv.import': {
      if (!Array.isArray(command.records) || !command.records.length || command.records.length > 1000) throw new TypeError('CSV sin movimientos válidos o demasiado grande');
      for (const record of command.records) {
        if (!['expense', 'income'].includes(record.type) || !Number.isSafeInteger(record.amountMinor) || record.amountMinor <= 0) throw new TypeError('Movimiento CSV inválido');
        const entry = { id: crypto.randomUUID(), createdAt: now, updatedAt: now, type: record.type, accountId: record.accountId, currency: record.currency, totalMinor: record.amountMinor, date: record.date, concept: record.concept,
          lines: record.type === 'expense' ? [{ id: crypto.randomUUID(), amountMinor: record.amountMinor, concept: null, fundId: record.fundId || null, categoryId: null, refundOfLineId: null }] : [] };
        next.transactions.push(entry);
      }
      break;
    }
    case 'transaction.create': next.transactions.push({ ...common, type: command.type, accountId: command.accountId || null, currency: command.currency, totalMinor: command.amountMinor, date: command.date, concept: command.concept,
      lines: ['expense', 'refund'].includes(command.type) ? makeLines(command) : [] }); break;
    case 'transaction.update': {
      const item = next.transactions.find(entry => entry.id === command.id);
      if (!item || item.type !== command.type) throw new TypeError('Movimiento inexistente o tipo distinto');
      if (item.occurrenceId) throw new TypeError('El movimiento confirmado de una recurrencia no se puede editar');
      if (next.distributions.some(entry => entry.incomeId === item.id && !entry.reversedAt)) throw new TypeError('Revertí la distribución antes de editar este ingreso');
      Object.assign(item, { accountId: command.accountId === undefined ? item.accountId : command.accountId || null, totalMinor: command.amountMinor, date: command.date, concept: command.concept, currency: command.currency, updatedAt: now });
      if (['expense', 'refund'].includes(item.type)) item.lines = makeLines(command, item.lines);
      break;
    }
    case 'allocation.create': next.allocationEvents.push({ ...common, fundId: command.fundId, type: command.type, amountMinor: command.amountMinor, concept: command.concept, date: command.date }); break;
    case 'allocation.update': {
      const item = next.allocationEvents.find(entry => entry.id === command.id);
      if (!item) throw new TypeError('Asignación inexistente');
      if (item.distributionId) throw new TypeError('Revertí la distribución para modificar este aporte');
      Object.assign(item, { fundId: command.fundId, type: command.type, amountMinor: command.amountMinor, concept: command.concept, date: command.date, updatedAt: now }); break;
    }
    case 'transfer.create': next.transfers.push({ ...common, kind: command.kind, fromId: command.fromId, toId: command.toId, currency: command.currency, amountMinor: command.amountMinor, date: command.date, concept: command.concept }); break;
    case 'transfer.update': {
      const item = next.transfers.find(entry => entry.id === command.id);
      if (!item || item.kind !== command.kind) throw new TypeError('Transferencia inexistente');
      Object.assign(item, { fromId: command.fromId, toId: command.toId, currency: command.currency, amountMinor: command.amountMinor, date: command.date, concept: command.concept, updatedAt: now }); break;
    }
    case 'entry.delete': {
      if (command.cascade) { cascadeDelete(next, 'entry', command.id); break; }
      if (next.transactions.some(item => item.id === command.id && item.occurrenceId)) throw new TypeError('Este pago recurrente está vinculado. Usá Deshacer último cambio si corresponde.');
      if (next.transactions.some(item => item.id === command.id && next.distributions.some(entry => entry.incomeId === item.id && !entry.reversedAt))) throw new TypeError('Revertí la distribución antes de eliminar este ingreso');
      if (next.allocationEvents.some(item => item.id === command.id && item.distributionId)) throw new TypeError('Revertí la distribución antes de eliminar este aporte');
      const before = next.transactions.length + next.allocationEvents.length + next.transfers.length;
      next.transactions = next.transactions.filter(item => item.id !== command.id);
      next.allocationEvents = next.allocationEvents.filter(item => item.id !== command.id);
      next.transfers = next.transfers.filter(item => item.id !== command.id);
      if (before === next.transactions.length + next.allocationEvents.length + next.transfers.length) throw new TypeError('Movimiento inexistente');
      break;
    }
    case 'entity.delete': {
      if (command.cascade) { cascadeDelete(next, command.kind, command.id); break; }
      const collections = { fund: 'funds', goal: 'goals', account: 'accounts', category: 'categories', limit: 'limits', debt: 'debts', recurring: 'recurringTemplates' };
      const collection = collections[command.kind];
      if (!collection || !command.id) throw new TypeError('Tipo de elemento inválido');
      const entity = next[collection].find(item => item.id === command.id);
      if (!entity) throw new TypeError('Elemento inexistente');
      if (['fund', 'account'].includes(command.kind) && entity.initialMinor !== 0) throw new TypeError('Eliminá primero el saldo inicial o conservá el historial mediante Archivo');
      if (next.distributions.some(item => item.shares.some(share => share.kind === command.kind && share.targetId === command.id))) throw new TypeError('Este destino figura en una distribución; conservá su historial mediante Archivo');
      next[collection] = next[collection].filter(item => item.id !== command.id);
      break;
    }
    case 'preferences.update': next.preferences = { ...next.preferences, theme: command.theme ?? next.preferences.theme, accent: command.accent ?? next.preferences.accent, viewMode: command.viewMode ?? next.preferences.viewMode, defaultCurrency: command.defaultCurrency ?? next.preferences.defaultCurrency ?? 'CRC' }; break;
    default: if (!mutatePlans(next, command, id, now) && !mutateDistribution(next, command, id, now)) throw new TypeError('Acción desconocida');
  }
  next.parentSnapshotId = state.snapshotId;
  next.snapshotId = crypto.randomUUID();
  ensurePeriods(next, command.throughDate);
  ensureOccurrences(next, command.action === 'recurring.ensure' ? command.throughDate : undefined);
  next.audit = [...next.audit, { action: command.action, at: now, ...(command.action === 'limit.correctPeriod' ? { limitId: command.id, periodId: command.periodId, previousBaseMinor: state.periods.find(item => item.id === command.periodId)?.baseMinor, baseMinor: command.baseMinor } : {}) }].slice(-100);
  next.updatedAt = now;
  return validateState(next);
}

const byDate = (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
export function fundEntries(state, fundId) {
  return [
    ...state.transactions.filter(item => item.lines.some(line => line.fundId === fundId)).map(item => ({
      ...item, kind: item.type, amountMinor: sumMinor(item.lines.filter(line => line.fundId === fundId).map(line => line.amountMinor)), fundId,
      categoryId: item.lines.length === 1 ? item.lines[0].categoryId : null
    })),
    ...state.allocationEvents.filter(item => item.fundId === fundId).map(item => ({ ...item, kind: item.type })),
    ...state.transfers.filter(item => item.kind === 'fund' && (item.fromId === fundId || item.toId === fundId)).map(item => ({
      ...item, transferKind: item.kind, kind: item.fromId === fundId ? 'transferOut' : 'transferIn', fundId
    }))
  ].sort(byDate);
}

export function accountEntries(state, accountId) {
  return [
    ...state.transactions.filter(item => item.accountId === accountId).map(item => ({ ...item, kind: item.type, amountMinor: item.totalMinor })),
    ...state.debtEvents.filter(item => item.accountId === accountId).map(item => { const debt = state.debts.find(entry => entry.id === item.debtId); return { ...item, kind: 'debtPayment', amountMinor: item.amountMinor, currency: debt.currency, concept: debt.direction === 'owe' ? `Pago a ${debt.counterparty}` : `Cobro de ${debt.counterparty}`, outgoing: debt.direction === 'owe' }; }),
    ...state.transfers.filter(item => item.kind === 'account' && (item.fromId === accountId || item.toId === accountId)).map(item => ({
      ...item, transferKind: item.kind, kind: item.fromId === accountId ? 'transferOut' : 'transferIn', accountId
    }))
  ].sort(byDate);
}
