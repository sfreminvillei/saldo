import { CURRENCIES, currencyDigits } from './money.js?v=1';

// Escenarios educativos de Brújula 1.0. Nunca se aplican al libro de SALDO.
export const COMPASS_CATEGORIES = Object.freeze({
  needs: 'Necesidades', fun: 'Disfrute', debt: 'Deuda adicional', save: 'Ahorro / reserva',
  invest: 'Inversión patrimonial', education: 'Educación', give: 'Donaciones',
  mixed: 'Ahorro y deudas', business: 'Capital productivo'
});

export const COMPASS_METHODS = Object.freeze({
  viola: { name: '55/5/10/15/15 · Joey Viola', a: { needs: 55, fun: 5, debt: 10, save: 15, invest: 15 }, desc: 'Necesidades, disfrute sin culpa, pagos adicionales de deuda, ahorro líquido e inversión. Si no hay deuda, reasigná el extra a reserva y luego a inversión.' },
  warren: { name: '50/30/20 · Warren', a: { needs: 50, fun: 30, mixed: 20 }, desc: 'Un marco sencillo: 50% necesidades, 30% deseos y 20% ahorro y pagos de deuda. La última categoría es mixta: no presupone inversión explícita.' },
  jars: { name: 'Seis frascos · T. Harv Eker', a: { needs: 55, save: 10, fun: 10, education: 10, invest: 10, give: 5 }, desc: '55% necesidades; 10% para cada uno de ahorro de largo plazo para gastar, disfrute, educación y libertad financiera; 5% donaciones.' },
  ramit: { name: 'Conscious Spending · Ramit Sethi', a: { needs: 55, invest: 10, save: 10, fun: 25 }, desc: 'Ejemplo dentro de rangos flexibles: gastos fijos 50–60%, inversión alrededor de 10%, ahorro 5–10% y disfrute 20–35%. Ajustá para que totalice 100%.' },
  zero: { name: 'Base cero · ejemplo editable', a: { needs: 50, fun: 10, debt: 10, save: 15, invest: 10, business: 5 }, desc: 'No tiene porcentajes oficiales. Este punto de partida es ilustrativo; asigná cada unidad de dinero a una tarea y adaptalo a tus prioridades.' },
  fire: { name: 'FIRE · ejemplo 50/50', a: { needs: 50, invest: 50 }, desc: 'Ejemplo agresivo, no regla oficial. Busca elevar la tasa de inversión y reducir el gasto futuro; incluye todo el costo de vida en necesidades.' },
  autonomy: { name: 'Modelo de autonomía · híbrido', a: { needs: 50, fun: 5, debt: 10, save: 15, invest: 10, business: 10 }, desc: 'Propuesta propia: combina reserva para transición laboral, inversión patrimonial y capital para proyectos o formación. No es una metodología validada.' }
});

export const COMPASS_FIELDS = Object.freeze(['income', 'actual', 'essentials', 'reserve', 'reserveAdd', 'reserveMonths', 'expenses', 'passive', 'withdraw', 'capital', 'investAdd', 'returnRate', 'years']);
const BOUNDS = { reserveMonths: [1, 120], withdraw: [0.1, 20], returnRate: [-99, 100], years: [1, 80] };
export const COMPASS_TABS = Object.freeze(['inicio', 'simulador', 'libertad', 'datos']);

export function compassDefaults(currency = 'CRC') {
  currencyDigits(currency);
  return { version: 1, tab: 'inicio', currency, income: 1000000, actual: 500000,
    method: 'viola', alloc: { ...COMPASS_METHODS.viola.a }, nodebt: false, fundDone: false,
    essentials: 500000, reserve: 0, reserveAdd: 150000, reserveMonths: 6,
    expenses: 500000, passive: 0, withdraw: 3.3, capital: 0, investAdd: 150000,
    returnRate: 5, years: 20 };
}

export function validateCompass(input) {
  if (!input || typeof input !== 'object' || input.version !== 1 || !Object.hasOwn(COMPASS_METHODS, input.method) || !Object.hasOwn(CURRENCIES, input.currency)) throw new TypeError('Formato o versión de Brújula no compatible');
  const next = compassDefaults();
  for (const key of COMPASS_FIELDS) {
    const [min, max] = BOUNDS[key] || [0, 1e15]; const value = input[key];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max || (['reserveMonths', 'years'].includes(key) && !Number.isInteger(value))) throw new TypeError(`Valor inválido: ${key}`);
    next[key] = value;
  }
  if (!input.alloc || typeof input.alloc !== 'object' || Array.isArray(input.alloc) || !Object.keys(input.alloc).length) throw new TypeError('Distribución inválida');
  next.alloc = {};
  for (const [key, value] of Object.entries(input.alloc)) {
    if (!Object.hasOwn(COMPASS_CATEGORIES, key) || typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 100 || Math.abs(value * 100 - Math.round(value * 100)) > 1e-7) throw new TypeError(`Porcentaje inválido: ${key}`);
    next.alloc[key] = value;
  }
  for (const key of ['nodebt', 'fundDone']) {
    if (typeof input[key] !== 'boolean') throw new TypeError(`Valor inválido: ${key}`);
    next[key] = input[key];
  }
  next.currency = input.currency; next.method = input.method;
  next.tab = input.tab === 'biblioteca' ? 'inicio' : COMPASS_TABS.includes(input.tab) ? input.tab : 'inicio';
  return next;
}

export function allocationTotal(alloc) {
  return Object.values(alloc).reduce((sum, value) => sum + Math.round(value * 100), 0);
}

export function simulateCompass(state) {
  const totalBps = allocationTotal(state.alloc);
  const rows = Object.entries(state.alloc).map(([key, percent]) => ({ key, percent, amount: state.income * percent / 100 }));
  const needs = state.income * (state.alloc.needs || 0) / 100;
  return { totalBps, balanced: totalBps === 10000, rows, allocated: state.income * totalBps / 10000,
    remaining: state.income * (10000 - totalBps) / 10000, needs, fit: needs - state.actual };
}

export function redirectDebt(state) {
  if (!state.nodebt) throw new TypeError('Marcá que no tenés deudas para reasignar pagos adicionales');
  if (!state.alloc.debt) throw new TypeError('Este escenario no tiene pagos extra de deuda');
  const alloc = { ...state.alloc };
  const destination = state.fundDone ? 'invest' : 'save';
  alloc[destination] = Math.round(((alloc[destination] || 0) + alloc.debt) * 100) / 100;
  alloc.debt = 0;
  if (alloc[destination] > 100) throw new RangeError('La reasignación supera 100%');
  return alloc;
}

export function futureValue(capital, monthly, rate, months) {
  if (months <= 0) return capital;
  if (Math.abs(rate) < 1e-12) return capital + monthly * months;
  const growth = Math.expm1(months * Math.log1p(rate));
  return capital * (1 + growth) + monthly * growth / rate;
}

export function calculateFreedom(state) {
  const essentials = state.essentials;
  const runway = essentials > 0 ? state.reserve / essentials : null;
  const reserveGoal = essentials * state.reserveMonths;
  const reserveShort = Math.max(0, reserveGoal - state.reserve);
  const reserveTime = reserveShort === 0 ? 0 : state.reserveAdd > 0 ? Math.ceil(reserveShort / state.reserveAdd) : null;
  const gap = Math.max(0, state.expenses - state.passive);
  const target = gap * 12 / (state.withdraw / 100);
  const monthlyRate = Math.expm1(Math.log1p(state.returnRate / 100) / 12);
  const months = state.years * 12;
  const future = futureValue(state.capital, state.investAdd, monthlyRate, months);
  let reached = state.capital >= target ? 0 : null;
  if (reached === null) for (let month = 1; month <= 1200; month++) {
    if (futureValue(state.capital, state.investAdd, monthlyRate, month) >= target) { reached = month; break; }
  }
  return { runway, reserveGoal, reserveShort, reserveTime, gap, target, monthlyRate, months,
    future, reached, contributions: state.investAdd * months, short: Math.max(0, target - state.capital) };
}
