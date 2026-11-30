const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');

export function searchAll(state, query, limit = 80) {
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const matches = (title, detail) => words.every(word => normalize(`${title} ${detail}`).includes(word));
  const results = [];
  const add = (kind, title, detail, route) => { if (matches(title, detail)) results.push({ kind, title, detail, route }); };
  for (const item of state.accounts) add('Cuenta', item.name, `${item.type} ${item.currency}`, `#cuenta/${item.id}`);
  for (const item of state.funds) add('Fondo', item.name, item.currency, `#fondo/${item.id}`);
  for (const item of state.goals) add('Meta', item.name, item.currency, `#meta/${item.id}`);
  for (const item of state.debts) add('Deuda', item.counterparty, `${item.direction} ${item.currency}`, `#deuda/${item.id}`);
  for (const item of state.limits) add('Límite', item.name, item.currency, `#limite/${item.id}`);
  for (const item of state.categories) add('Categoría', item.name, '', '#mas');
  for (const item of state.recurringTemplates) add('Recurrencia', item.name, `${item.frequency} ${item.currency}`, '#planes');
  for (const item of state.transactions) add('Movimiento', item.concept, `${item.date} ${item.currency} ${{expense:'Gasto',refund:'Devolución',income:'Ingreso',adjustment:'Ajuste'}[item.type] || item.type} ${item.lines.map(line => line.concept || '').join(' ')}`, '#movimientos');
  for (const item of state.allocationEvents) add('Aporte o retiro', item.concept, item.date, `#fondo/${item.fundId}`);
  for (const item of state.transfers) add('Transferencia', item.concept, `${item.date} ${item.currency}`, '#movimientos');
  return results.slice(0, limit);
}
