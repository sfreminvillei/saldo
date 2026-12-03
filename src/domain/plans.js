import { assertMinor, sumMinor, currencyDigits, percentOf } from './money.js?v=1';
import { assertDate, todayLocal } from './dates.js';
import { addDays, boundary, FREQUENCIES } from './budgets.js?v=9';

const label = (value, name, max = 120) => {
  const result = String(value ?? '').trim();
  if (!result || result.length > max) throw new TypeError(`${name} debe tener entre 1 y ${max} caracteres`);
  return result;
};
const dateOrNull = value => { if (value != null) assertDate(value); };
const positive = value => { assertMinor(value); if (value <= 0) throw new TypeError('El importe debe ser mayor que cero'); };

export function goalSummary(state, goal, linkedAvailableMinor = null) {
  const savedMinor = goal.fundId ? linkedAvailableMinor : sumMinor(state.goalEvents.filter(item => item.goalId === goal.id).map(item => item.type === 'contribution' ? item.amountMinor : -item.amountMinor));
  if (savedMinor == null) throw new TypeError('Falta el saldo del fondo enlazado');
  return { savedMinor, remainingMinor: Math.max(0, sumMinor([goal.targetMinor, -savedMinor])), percent: percentOf(savedMinor, goal.targetMinor) };
}

export function debtSummary(state, debt) {
  const paidMinor = sumMinor(state.debtEvents.filter(item => item.debtId === debt.id).map(item => item.amountMinor));
  return { paidMinor, remainingMinor: sumMinor([debt.principalMinor, -paidMinor]), settled: paidMinor === debt.principalMinor };
}

export function ensureOccurrences(state, throughDate = addDays(todayLocal(), 30)) {
  assertDate(throughDate);
  let added = 0;
  const existing = new Set(state.occurrences.map(item => `${item.templateId}:${item.scheduledDate}`));
  for (const template of state.recurringTemplates.filter(item => !item.archivedAt)) {
    for (let index = 0; index < 10000; index++) {
      const scheduledDate = boundary(template.startDate, template.frequency, index);
      if (scheduledDate > throughDate) break;
      const key = `${template.id}:${scheduledDate}`;
      if (existing.has(key)) continue;
      state.occurrences.push({ id: `${template.id}:${template.version}:${scheduledDate}`, templateId: template.id, version: template.version,
        scheduledDate, dueDate: scheduledDate, amountMinor: template.amountMinor, status: 'pending', transactionId: null });
      existing.add(key);
      added++;
    }
  }
  return added;
}

export function needsOccurrenceAdvance(state, throughDate = addDays(todayLocal(), 30)) {
  const copy = { ...state, occurrences: [...state.occurrences] };
  return ensureOccurrences(copy, throughDate) > 0;
}

export function validatePlans(state) {
  const funds = new Map(state.funds.map(item => [item.id, item]));
  const accounts = new Map(state.accounts.map(item => [item.id, item]));
  const categories = new Set(state.categories.map(item => item.id));
  const goals = new Map(state.goals.map(item => [item.id, item]));
  const debts = new Map(state.debts.map(item => [item.id, item]));
  const templates = new Map(state.recurringTemplates.map(item => [item.id, item]));
  const occurrences = new Map(state.occurrences.map(item => [item.id, item]));
  for (const goal of state.goals) {
    label(goal.name, 'Meta'); currencyDigits(goal.currency); positive(goal.targetMinor); dateOrNull(goal.dueDate);
    if (goal.fundId != null && (!funds.has(goal.fundId) || funds.get(goal.fundId).currency !== goal.currency)) throw new TypeError('Fondo de meta inexistente o moneda distinta');
    if (goal.archivedAt != null && typeof goal.archivedAt !== 'string') throw new TypeError('Archivo de meta inválido');
  }
  for (const event of state.goalEvents) {
    if (!['contribution', 'withdrawal'].includes(event.type) || !goals.has(event.goalId) || goals.get(event.goalId).fundId) throw new TypeError('Movimiento de meta inválido');
    positive(event.amountMinor); assertDate(event.date);
  }
  for (const goal of state.goals.filter(item => !item.fundId)) if (goalSummary(state, goal).savedMinor < 0) throw new TypeError('Una meta no puede quedar negativa');
  for (const debt of state.debts) {
    label(debt.counterparty, 'Contraparte'); currencyDigits(debt.currency); positive(debt.principalMinor); dateOrNull(debt.dueDate);
    if (!['owe', 'owed'].includes(debt.direction)) throw new TypeError('Dirección de deuda inválida');
    if (debt.archivedAt != null && typeof debt.archivedAt !== 'string') throw new TypeError('Archivo de deuda inválido');
  }
  for (const event of state.debtEvents) {
    const debt = debts.get(event.debtId);
    if (!debt) throw new TypeError('Pago de deuda sin deuda');
    positive(event.amountMinor); assertDate(event.date);
    if (event.accountId != null && (!accounts.has(event.accountId) || accounts.get(event.accountId).currency !== debt.currency)) throw new TypeError('Cuenta de pago inexistente o moneda distinta');
  }
  for (const debt of state.debts) if (debtSummary(state, debt).remainingMinor < 0) throw new TypeError('Los pagos superan el principal');
  for (const template of state.recurringTemplates) {
    label(template.name, 'Recurrencia', 160); currencyDigits(template.currency); positive(template.amountMinor); assertDate(template.startDate);
    if (!['expense', 'income'].includes(template.type) || !FREQUENCIES.includes(template.frequency) || !Number.isSafeInteger(template.version) || template.version < 1) throw new TypeError('Plantilla recurrente inválida');
    if (template.accountId != null && (!accounts.has(template.accountId) || accounts.get(template.accountId).currency !== template.currency)) throw new TypeError('Cuenta recurrente inexistente o moneda distinta');
    if (template.fundId != null && (template.type !== 'expense' || !funds.has(template.fundId) || funds.get(template.fundId).currency !== template.currency)) throw new TypeError('Fondo recurrente inexistente o moneda distinta');
    if (template.categoryId != null && (template.type !== 'expense' || !categories.has(template.categoryId))) throw new TypeError('Categoría recurrente inexistente');
    if (template.type === 'income' && (!template.accountId || template.fundId || template.categoryId)) throw new TypeError('El ingreso recurrente requiere una cuenta');
    if (template.type === 'expense' && !template.accountId && !template.fundId) throw new TypeError('El gasto recurrente requiere una cuenta o un fondo');
  }
  const linked = new Set();
  const scheduled = new Set();
  for (const occurrence of state.occurrences) {
    if (!templates.has(occurrence.templateId) || !Number.isSafeInteger(occurrence.version) || occurrence.version < 1 || !['pending', 'paid', 'skipped'].includes(occurrence.status)) throw new TypeError('Ocurrencia inválida');
    assertDate(occurrence.scheduledDate); assertDate(occurrence.dueDate); positive(occurrence.amountMinor);
    const expectedId = `${occurrence.templateId}:${occurrence.version}:${occurrence.scheduledDate}`;
    if (occurrence.id !== expectedId) throw new TypeError('ID de ocurrencia inválido');
    const scheduleKey = `${occurrence.templateId}:${occurrence.scheduledDate}`;
    if (scheduled.has(scheduleKey)) throw new TypeError('Vencimiento duplicado');
    scheduled.add(scheduleKey);
    if (occurrence.status === 'paid') {
      const transaction = state.transactions.find(item => item.id === occurrence.transactionId);
      if (!transaction || transaction.occurrenceId !== occurrence.id || linked.has(transaction.id)) throw new TypeError('Pago recurrente sin movimiento único');
      linked.add(transaction.id);
    } else if (occurrence.transactionId != null) throw new TypeError('Pendiente o salto con movimiento');
  }
  for (const transaction of state.transactions) if (transaction.occurrenceId != null && (!occurrences.has(transaction.occurrenceId) || occurrences.get(transaction.occurrenceId).transactionId !== transaction.id)) throw new TypeError('Movimiento recurrente huérfano');
}

export function mutatePlans(state, command, id, now) {
  const common = { id, createdAt: now, updatedAt: now };
  switch (command.action) {
    case 'goal.create': state.goals.push({ ...common, name: command.name, currency: command.currency, targetMinor: command.targetMinor, dueDate: command.dueDate || null, fundId: command.fundId || null, archivedAt: null }); return true;
    case 'goal.update': {
      const goal = state.goals.find(item => item.id === command.id); if (!goal) throw new TypeError('Meta inexistente');
      if (goal.currency !== command.currency || (goal.fundId !== (command.fundId || null) && state.goalEvents.some(item => item.goalId === goal.id))) throw new TypeError('La moneda o vínculo no puede cambiar después de registrar aportes');
      Object.assign(goal, { name: command.name, targetMinor: command.targetMinor, dueDate: command.dueDate || null, fundId: command.fundId || null, updatedAt: now }); return true;
    }
    case 'goal.archive': {
      const goal = state.goals.find(item => item.id === command.id); if (!goal) throw new TypeError('Meta inexistente');
      goal.archivedAt = command.archive ? now : null; goal.updatedAt = now; return true;
    }
    case 'goal.event': {
      if (state.goals.find(item => item.id === command.goalId)?.archivedAt) throw new TypeError('La meta está archivada');
      state.goalEvents.push({ ...common, goalId: command.goalId, type: command.type, amountMinor: command.amountMinor, date: command.date }); return true;
    }
    case 'goal.event.delete': {
      if (state.goalEvents.some(item => item.id === command.id && item.distributionId)) throw new TypeError('Revertí la distribución antes de eliminar este aporte');
      const length = state.goalEvents.length; state.goalEvents = state.goalEvents.filter(item => item.id !== command.id);
      if (length === state.goalEvents.length) throw new TypeError('Movimiento de meta inexistente'); return true;
    }
    case 'debt.create': state.debts.push({ ...common, counterparty: command.counterparty, direction: command.direction, currency: command.currency, principalMinor: command.principalMinor, dueDate: command.dueDate || null, archivedAt: null }); return true;
    case 'debt.update': {
      const debt = state.debts.find(item => item.id === command.id); if (!debt) throw new TypeError('Deuda inexistente');
      if (state.debtEvents.some(item => item.debtId === debt.id) && (debt.currency !== command.currency || debt.direction !== command.direction)) throw new TypeError('No se puede cambiar moneda o dirección después de pagos');
      Object.assign(debt, { counterparty: command.counterparty, direction: command.direction, currency: command.currency, principalMinor: command.principalMinor, dueDate: command.dueDate || null, updatedAt: now }); return true;
    }
    case 'debt.archive': {
      const debt = state.debts.find(item => item.id === command.id); if (!debt) throw new TypeError('Deuda inexistente');
      debt.archivedAt = command.archive ? now : null; debt.updatedAt = now; return true;
    }
    case 'debt.payment': {
      if (state.debts.find(item => item.id === command.debtId)?.archivedAt) throw new TypeError('La deuda está archivada');
      state.debtEvents.push({ ...common, debtId: command.debtId, amountMinor: command.amountMinor, date: command.date, accountId: command.accountId || null }); return true;
    }
    case 'debt.payment.delete': {
      const length = state.debtEvents.length; state.debtEvents = state.debtEvents.filter(item => item.id !== command.id);
      if (length === state.debtEvents.length) throw new TypeError('Pago de deuda inexistente'); return true;
    }
    case 'recurring.create': state.recurringTemplates.push({ ...common, name: command.name, type: command.type, currency: command.currency, amountMinor: command.amountMinor, frequency: command.frequency,
      startDate: command.startDate, accountId: command.accountId || null, fundId: command.fundId || null, categoryId: command.categoryId || null, version: 1, archivedAt: null }); return true;
    case 'recurring.update': {
      const template = state.recurringTemplates.find(item => item.id === command.id); if (!template) throw new TypeError('Recurrencia inexistente');
      if (state.occurrences.some(item => item.templateId === template.id && item.status === 'paid') && (template.currency !== command.currency || template.type !== command.type)) throw new TypeError('No se puede cambiar tipo o moneda después de pagos');
      Object.assign(template, { name: command.name, type: command.type, currency: command.currency, amountMinor: command.amountMinor, frequency: command.frequency,
        startDate: command.startDate, accountId: command.accountId || null, fundId: command.fundId || null, categoryId: command.categoryId || null, version: template.version + 1, updatedAt: now });
      state.occurrences = state.occurrences.filter(item => item.templateId !== template.id || item.status !== 'pending'); return true;
    }
    case 'recurring.archive': {
      const template = state.recurringTemplates.find(item => item.id === command.id); if (!template) throw new TypeError('Recurrencia inexistente');
      template.archivedAt = command.archive ? now : null; template.updatedAt = now;
      if (command.archive) state.occurrences = state.occurrences.filter(item => item.templateId !== template.id || item.status !== 'pending'); return true;
    }
    case 'recurring.ensure': return true;
    case 'occurrence.edit': {
      const occurrence = state.occurrences.find(item => item.id === command.id); if (!occurrence || occurrence.status !== 'pending') throw new TypeError('Vencimiento pendiente inexistente');
      occurrence.dueDate = command.dueDate; occurrence.amountMinor = command.amountMinor; return true;
    }
    case 'occurrence.skip': {
      const occurrence = state.occurrences.find(item => item.id === command.id); if (!occurrence || occurrence.status !== 'pending') throw new TypeError('Vencimiento pendiente inexistente');
      occurrence.status = 'skipped'; return true;
    }
    case 'occurrence.confirm': {
      const occurrence = state.occurrences.find(item => item.id === command.id); if (!occurrence || occurrence.status !== 'pending') throw new TypeError('Este vencimiento ya fue resuelto');
      const template = state.recurringTemplates.find(item => item.id === occurrence.templateId);
      if (!template) throw new TypeError('Plantilla inexistente');
      const transactionId = crypto.randomUUID();
      state.transactions.push({ id: transactionId, createdAt: now, updatedAt: now, type: template.type, accountId: template.accountId, currency: template.currency,
        totalMinor: occurrence.amountMinor, date: command.date || occurrence.dueDate, concept: template.name, occurrenceId: occurrence.id,
        lines: template.type === 'expense' ? [{ id: crypto.randomUUID(), amountMinor: occurrence.amountMinor, concept: null, fundId: template.fundId, categoryId: template.categoryId, refundOfLineId: null }] : [] });
      occurrence.status = 'paid'; occurrence.transactionId = transactionId; occurrence.paidAt = now; return true;
    }
    default: return false;
  }
}
