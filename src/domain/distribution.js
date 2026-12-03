import { assertMinor, sumMinor } from './money.js?v=1';

export function parseBasisPoints(value) {
  const raw = String(value ?? '').trim().replace(',', '.');
  if (!/^(?:0|[1-9]\d{0,2})(?:\.\d{1,2})?$/.test(raw)) throw new TypeError('Porcentaje inválido; usá hasta dos decimales');
  const [whole, fraction = ''] = raw.split('.');
  const points = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (points <= 0 || points > 10000) throw new TypeError('Cada porcentaje debe ser mayor que 0 y como máximo 100');
  return points;
}

export function splitDistribution(amountMinor, shares) {
  assertMinor(amountMinor);
  if (amountMinor <= 0 || !Array.isArray(shares) || !shares.length || shares.length > 20) throw new TypeError('Distribución inválida');
  const total = shares.reduce((sum, share) => {
    if (!Number.isSafeInteger(share.basisPoints) || share.basisPoints <= 0 || share.basisPoints > 10000) throw new TypeError('Porcentaje inválido');
    return sum + share.basisPoints;
  }, 0);
  if (total !== 10000) throw new TypeError('Los porcentajes deben sumar exactamente 100 %');
  const amount = BigInt(amountMinor);
  const rows = shares.map((share, index) => {
    const product = amount * BigInt(share.basisPoints);
    return { ...share, amountMinor: Number(product / 10000n), remainder: product % 10000n, index };
  });
  const allocated = rows.reduce((sum, row) => sum + BigInt(row.amountMinor), 0n);
  let rest = Number(amount - allocated);
  const order = [...rows].sort((a, b) => {
    if (a.remainder !== b.remainder) return a.remainder > b.remainder ? -1 : 1;
    const first = `${a.kind}:${a.targetId}`, second = `${b.kind}:${b.targetId}`;
    return first < second ? -1 : first > second ? 1 : 0;
  });
  for (const row of order) { if (rest <= 0) break; row.amountMinor++; rest--; }
  if (rows.some(row => row.amountMinor <= 0)) throw new TypeError('El ingreso es demasiado pequeño para repartirlo entre tantos destinos');
  return rows.sort((a, b) => a.index - b.index).map(({ remainder, index, ...row }) => row);
}

export function validateDistributions(state) {
  const incomes = new Map(state.transactions.filter(item => item.type === 'income').map(item => [item.id, item]));
  const funds = new Map(state.funds.map(item => [item.id, item]));
  const goals = new Map(state.goals.map(item => [item.id, item]));
  const activeIncomes = new Set();
  const linkedEvents = new Set();
  for (const distribution of state.distributions) {
    const income = incomes.get(distribution.incomeId);
    if ((!income && !distribution.reversedAt) || !Array.isArray(distribution.shares) || !distribution.shares.length || (income && (distribution.currency !== income.currency || (!distribution.reversedAt && distribution.amountMinor !== income.totalMinor)))) throw new TypeError('Distribución sin ingreso válido');
    if (distribution.reversedAt != null && typeof distribution.reversedAt !== 'string') throw new TypeError('Reversión inválida');
    if (!distribution.reversedAt) {
      if (activeIncomes.has(income.id)) throw new TypeError('Ingreso distribuido más de una vez');
      activeIncomes.add(income.id);
    }
    const keys = new Set();
    const calculated = splitDistribution(distribution.amountMinor, distribution.shares);
    for (let index = 0; index < calculated.length; index++) {
      const share = distribution.shares[index];
      if (!['fund', 'goal'].includes(share.kind) || typeof share.targetId !== 'string' || !share.targetId || share.amountMinor !== calculated[index].amountMinor) throw new TypeError('Destino o importe de distribución inválido');
      const key = `${share.kind}:${share.targetId}`;
      if (keys.has(key)) throw new TypeError('Destino repetido en distribución');
      keys.add(key);
      const target = share.kind === 'fund' ? funds.get(share.targetId) : goals.get(share.targetId);
      if (!target || target.currency !== distribution.currency || (share.kind === 'goal' && target.fundId)) throw new TypeError('Destino de distribución inexistente o vinculado');
      const events = share.kind === 'fund' ? state.allocationEvents : state.goalEvents;
      const event = events.find(item => item.distributionId === distribution.id && (share.kind === 'fund' ? item.fundId : item.goalId) === share.targetId);
      if (!distribution.reversedAt) {
        if (!event || event.amountMinor !== share.amountMinor || event.type !== (share.kind === 'fund' ? 'topUp' : 'contribution') || linkedEvents.has(event.id)) throw new TypeError('Aporte de distribución faltante');
        linkedEvents.add(event.id);
      } else if (event) throw new TypeError('Distribución revertida conserva aportes');
    }
  }
  for (const event of [...state.allocationEvents, ...state.goalEvents]) if (event.distributionId && !linkedEvents.has(event.id)) throw new TypeError('Aporte de distribución huérfano');
}

export function mutateDistribution(state, command, id, now) {
  if (command.action === 'distribution.apply') {
    const income = state.transactions.find(item => item.id === command.incomeId && item.type === 'income');
    if (!income) throw new TypeError('Ingreso inexistente');
    if (state.distributions.some(item => item.incomeId === income.id && !item.reversedAt)) throw new TypeError('Este ingreso ya fue distribuido');
    const shares = splitDistribution(income.totalMinor, command.shares);
    const keys = new Set();
    for (const share of shares) {
      const key = `${share.kind}:${share.targetId}`;
      if (keys.has(key)) throw new TypeError('No repitas el mismo destino');
      keys.add(key);
      const target = share.kind === 'fund' ? state.funds.find(item => item.id === share.targetId) : state.goals.find(item => item.id === share.targetId);
      if (!target || target.archivedAt || target.currency !== income.currency || (share.kind === 'goal' && target.fundId)) throw new TypeError('Destino incompatible o archivado');
    }
    state.distributions.push({ id, incomeId: income.id, currency: income.currency, amountMinor: income.totalMinor, shares, createdAt: now, reversedAt: null });
    for (const share of shares) {
      if (share.kind === 'fund') state.allocationEvents.push({ id: crypto.randomUUID(), createdAt: now, updatedAt: now, fundId: share.targetId, type: 'topUp', amountMinor: share.amountMinor, concept: `Distribución de ${income.concept}`, date: income.date, distributionId: id });
      else state.goalEvents.push({ id: crypto.randomUUID(), createdAt: now, updatedAt: now, goalId: share.targetId, type: 'contribution', amountMinor: share.amountMinor, date: income.date, distributionId: id });
    }
    return true;
  }
  if (command.action === 'distribution.revert') {
    const item = state.distributions.find(entry => entry.id === command.id);
    if (!item || item.reversedAt) throw new TypeError('Distribución activa inexistente');
    state.allocationEvents = state.allocationEvents.filter(event => event.distributionId !== item.id);
    state.goalEvents = state.goalEvents.filter(event => event.distributionId !== item.id);
    item.reversedAt = now;
    return true;
  }
  return false;
}
