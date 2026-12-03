import { COMPASS_CATEGORIES, COMPASS_METHODS, COMPASS_TABS, compassDefaults, validateCompass, simulateCompass, redirectDebt, calculateFreedom, futureValue } from '../domain/compass.js?v=1';
import { CURRENCY_CHOICES, currencyDigits } from '../domain/money.js?v=1';

const KEY = 'saldo-brujula-v1';
export function prepareCompassTemplate(method, currency) {
  if (!Object.hasOwn(COMPASS_METHODS, method)) throw new TypeError('Elegí un perfil válido');
  const previous = scenario || loadScenario(currency);
  if (storageBlocked) throw new Error('La simulación guardada necesita revisión antes de elegir un perfil');
  scenario = validateCompass({ ...previous, currency, method, alloc: { ...COMPASS_METHODS[method].a }, tab: 'simulador' });
  if (!save()) throw new Error('No se pudo guardar el perfil de Brújula');
}
const names = { inicio: 'Inicio y aprender', simulador: 'Distribución', libertad: 'Autonomía', datos: 'Datos' };
const colors = { needs: 'var(--saldo-mid)', fun: 'var(--saldo-accent)', debt: 'var(--saldo-alert)', save: 'var(--saldo-track)', invest: 'var(--saldo-positive)', education: 'var(--saldo-warning)', give: 'color-mix(in srgb,var(--saldo-accent) 65%,var(--saldo-mid))', mixed: 'color-mix(in srgb,var(--saldo-track) 60%,var(--saldo-mid))', business: 'var(--saldo-ink)' };
const stages = [
  ['Estabilización', 'Conocé gastos, cubrí obligaciones y creá una reserva inicial.'],
  ['Protección', 'Reducí deuda de alto interés y apuntá a 3–6 meses de gastos esenciales según tu situación.'],
  ['Autonomía laboral', 'Considerá una reserva de 6–12 meses si vas a trabajar por cuenta propia; es una meta prudencial, no una norma.'],
  ['Multiplicación', 'Validá fuentes de ingresos propias, recurrentes y diversificadas sin arriesgar la reserva.'],
  ['Acumulación', 'Aumentá la inversión diversificada de largo plazo según capacidad y tolerancia al riesgo.'],
  ['Independencia', 'Contrastá gastos, patrimonio, ingresos sostenibles y riesgos; revisá el plan regularmente.']
];
const concepts = [
  ['Ahorro vs. inversión vs. capital productivo', 'El ahorro líquido protege necesidades a corto plazo. La inversión patrimonial busca crecimiento de largo plazo y puede perder valor. El capital productivo financia educación, herramientas o negocios; puede generar ingresos, pero es incierto y no sustituye un fondo de emergencia.'],
  ['Deuda: cuotas mínimas y amortización adicional', 'Presupuestá las cuotas mínimas como obligaciones. Usá los pagos extra para reducir deuda, especialmente la de mayor tasa de interés; no dupliqués las cuotas en el presupuesto.'],
  ['Regla del 4% y horizonte temporal', 'El trabajo de William Bengen (1994) estudió retiros históricos en carteras estadounidenses. La regla del 4% se refiere al retiro inicial anual, posteriormente ajustado por inflación, no al rendimiento garantizado. Horizontes más largos, moneda, costos y mercados distintos requieren cautela.'],
  ['FIRE y tasa de ahorro', 'Financial Independence, Retire Early propone elevar la proporción de recursos destinados a acumular patrimonio. Reducir el costo de vida libera aportes y reduce el capital objetivo. Una asignación de 50/50 es solo un ejemplo.'],
  ['Base cero e ingresos variables', 'Asigná todos los recursos disponibles a necesidades, objetivos y reservas. Si tus ingresos fluctúan, priorizá obligaciones y reserva, presupuestá con dinero realmente recibido y revisá cada mes. No existe una distribución fija oficial.']
];

const node = (tag, className = '', content) => { const element = document.createElement(tag); if (className) element.className = className; if (content != null) element.textContent = content; return element; };
const action = (label, callback, style = 'outline-button') => { const element = node('button', style, label); element.type = 'button'; element.addEventListener('click', callback); return element; };
const card = (title) => { const element = node('section', 'card compass-card'); element.append(node('h2', '', title)); return element; };
const detail = (title, content, open = false) => { const element = node('details'); element.open = open; element.append(node('summary', '', title), node('p', 'muted', content)); return element; };
const numeric = (label, value, change, { min = 0, max = 1e15, step = 'any' } = {}) => {
  const wrap = node('label', 'compass-field'); wrap.append(node('span', '', label));
  const input = node('input'); input.type = 'number'; input.inputMode = 'decimal'; input.min = String(min); input.max = String(max); input.step = String(step); input.value = String(value);
  input.addEventListener('change', () => change(input)); wrap.append(input); return wrap;
};
const select = (label, value, options, change) => {
  const wrap = node('label', 'compass-field'); wrap.append(node('span', '', label)); const input = node('select');
  for (const [key, text] of options) { const option = node('option', '', text); option.value = key; input.append(option); }
  input.value = value; input.addEventListener('change', () => change(input.value)); wrap.append(input); return wrap;
};
const grid = () => node('div', 'compass-grid');

function load(defaultCurrency) {
  try { const value = localStorage.getItem(KEY); return value ? validateCompass(JSON.parse(value)) : compassDefaults(defaultCurrency); }
  catch { storageBlocked = true; return compassDefaults(defaultCurrency); }
}
let storageBlocked = false;
let scenario;
let message = '';
let scenarioSaved = false;
function loadScenario(defaultCurrency) {
  try { scenarioSaved = !!localStorage.getItem(KEY); }
  catch { scenarioSaved = true; }
  return load(defaultCurrency);
}
function save() {
  if (storageBlocked) { message = 'La copia local inválida se conserva. Importá un respaldo o restablecé los ejemplos para reemplazarla.'; return false; }
  try { localStorage.setItem(KEY, JSON.stringify(scenario)); scenarioSaved = true; return true; }
  catch { message = 'El navegador no permitió guardar la simulación. Exportá un JSON antes de cerrar.'; return false; }
}
function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type })); const link = node('a'); link.href = url; link.download = name;
  document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function mountCompass(root, { privacyHidden = false, createDestinations, defaultCurrency = 'CRC' } = {}) {
  if (!scenario) {
    scenario = loadScenario(defaultCurrency);
    if (storageBlocked) message = 'Los datos locales de Brújula no son válidos. Importá una copia o restablecé los ejemplos antes de guardar; la copia existente se conserva.';
  } else if (!scenarioSaved && !storageBlocked) scenario.currency = defaultCurrency;
  const host = node('div', 'compass-page'); root.append(host);
  const number = value => Number.isFinite(value) ? new Intl.NumberFormat('es-CR', { maximumFractionDigits: 1 }).format(value) : '—';
  const percent = value => `${number(value)} %`;
  const money = value => privacyHidden ? '••••' : Number.isFinite(value) ? new Intl.NumberFormat('es-CR', { style: 'currency', currency: scenario.currency, currencyDisplay: 'code', maximumFractionDigits: currencyDigits(scenario.currency) }).format(value) : 'Fuera de rango';
  const set = (key, raw) => {
    try { scenario = validateCompass({ ...scenario, [key]: raw }); message = ''; save(); draw(); }
    catch (error) { message = error.message; draw(); }
  };
  const field = (key, label, bounds) => numeric(label, scenario[key], input => {
    if (!input.value || !input.checkValidity()) { message = `Revisá ${label.toLowerCase()}`; draw(); return; }
    set(key, Number(input.value));
  }, bounds);
  const pageTitle = (title, text) => { host.append(node('h1', 'compass-title', title), node('p', 'muted', text)); };
  const go = tab => { scenario.tab = tab; message = ''; save(); draw(); };
  const conversion = (title, explanation, label, makePlan) => {
    if (!createDestinations) return;
    const box = card(title); box.append(node('p', 'muted', explanation));
    const preview = node('div', 'compass-conversion-preview');
    box.append(action(label, () => {
      preview.replaceChildren();
      try {
        const plan = makePlan();
        const list = node('ul', 'compass-breakdown');
        for (const entry of plan.entries) list.append(node('li', '', `${entry.name} · ${plan.type === 'funds' ? `${number(entry.basisPoints / 100)} % · ${money(scenario.income * entry.basisPoints / 10000)}` : money(entry.target)}`));
        const confirmButton = action(`Crear ${plan.entries.length} ${plan.type === 'funds' ? 'fondos' : 'metas'}`, async () => {
          confirmButton.disabled = true;
          try { if (!await createDestinations(plan)) confirmButton.disabled = false; }
          catch (error) { preview.append(node('p', 'compass-warning', error.message)); confirmButton.disabled = false; }
        }, 'primary-button');
        preview.append(node('p', 'muted', 'Vista previa: los destinos nuevos empiezan sin saldo ni aportes. Confirmar no registra ingresos ni mueve dinero.'), list, confirmButton, action('Cancelar', () => preview.replaceChildren()));
      } catch (error) { preview.append(node('p', 'compass-warning', error.message)); }
    }), preview);
    host.append(box);
  };

  function intro() {
    pageTitle('Brújula financiera', 'Aprendé a organizar ingresos y explorar tu autonomía con escenarios hipotéticos. Ningún cálculo mueve dinero de SALDO.');
    const hero = node('section', 'card compass-card compass-intro-hero');
    const copy = node('div'); copy.append(node('h2', '', 'Tu dinero, con propósito'), node('p', '', 'Primero conocé los métodos y sus límites. Después elegí si querés probar una distribución de ingresos o medir el tiempo y patrimonio que podría darte autonomía.'));
    const artwork = node('figure', 'saldo-illustration compass-hero-art'); const image = node('img');
    image.src = 'assets/saldo/ilustraciones/brujula-financiera.webp?v=1'; image.srcset = 'assets/saldo/ilustraciones/brujula-financiera-480.webp?v=1 480w, assets/saldo/ilustraciones/brujula-financiera.webp?v=1 829w';
    image.sizes = '(max-width: 700px) calc(100vw - 48px), 420px'; image.alt = 'Brújula sobre un mapa, con montañas al fondo.'; image.loading = 'lazy'; image.decoding = 'async'; artwork.append(image);
    hero.append(copy, artwork); host.append(hero);
    const items = grid();
    for (const [title, text] of [['Estabilidad · cubrir lo esencial', 'Conocer tu costo de vida, pagar obligaciones y evitar deudas de alto interés.'], ['Autonomía · comprar tiempo', 'Una reserva líquida y fuentes de ingreso propias te permiten elegir sin depender inmediatamente de un salario.'], ['Independencia · construir patrimonio', 'Activos e ingresos sostenibles capaces de cubrir tus gastos sin exigir trabajo activo.']]) {
      const item = card(title); item.append(node('p', 'muted', text)); items.append(item);
    }
    host.append(items);
    learningContent();
    const how = card('Cómo utilizar Brújula'); how.append(node('p', '', 'Primero conocé tus ingresos netos y gastos esenciales. En Distribución compará métodos y ajustá porcentajes hasta sumar 100%. En Autonomía probá una reserva y una proyección. Son escenarios, no garantías.'));
    const choices = node('div', 'compass-choices'); choices.append(action('Distribución de ingresos', () => go('simulador'), 'primary-button'), action('Calcular autonomía', () => go('libertad'))); how.append(choices); host.append(how);
  }

  function distribution() {
    pageTitle('Distribución de ingresos', 'Asigná una función a cada unidad del ingreso neto hipotético, después de impuestos y deducciones.');
    const columns = grid(); const config = card('Configurá tu escenario');
    config.append(field('income', 'Ingreso mensual neto'), select('Moneda (sin conversión)', scenario.currency, CURRENCY_CHOICES, value => set('currency', value)));
    config.append(select('Metodología', scenario.method, Object.entries(COMPASS_METHODS).map(([key, model]) => [key, model.name]), value => { scenario.method = value; scenario.alloc = { ...COMPASS_METHODS[value].a }; message = ''; save(); draw(); }));
    config.append(node('p', 'muted', COMPASS_METHODS[scenario.method].desc), field('actual', 'Gasto esencial mensual real'));
    for (const [key, label] of [['nodebt', 'No tengo deudas que amortizar'], ['fundDone', 'Mi fondo de emergencia está completo']]) {
      const wrap = node('label', 'compass-check'); const input = node('input'); input.type = 'checkbox'; input.checked = scenario[key]; input.addEventListener('change', () => set(key, input.checked)); wrap.append(input, node('span', '', label)); config.append(wrap);
    }
    config.append(action('Reasignar pagos extra de deuda', () => { try { scenario.alloc = redirectDebt(scenario); message = 'Pagos adicionales reasignados.'; save(); draw(); } catch (error) { message = error.message; draw(); } }));
    const result = simulateCompass(scenario);
    config.append(node('p', result.fit < 0 ? 'compass-warning' : 'muted', `Necesidades asignadas: ${money(result.needs)}. ${result.fit >= 0 ? 'Margen' : 'Déficit'} frente a gastos esenciales: ${money(Math.abs(result.fit))}. ${result.fit < 0 ? 'Ajustá antes de invertir.' : ''}`));
    const map = card('Tu mapa de dinero'); const ring = node('div', 'compass-ring');
    let position = 0; const denominator = Math.max(10000, result.totalBps);
    const stops = result.rows.filter(row => row.percent > 0).map(row => {
      const start = position; position += Math.round(row.percent * 100);
      return `${colors[row.key]} ${start / denominator * 100}% ${position / denominator * 100}%`;
    });
    if (position < denominator) stops.push(`var(--line) ${position / denominator * 100}% 100%`);
    ring.style.background = `conic-gradient(${stops.join(',')})`;
    ring.setAttribute('role', 'img'); ring.setAttribute('aria-label', `Distribución hipotética: ${result.rows.map(row => `${COMPASS_CATEGORIES[row.key]} ${percent(row.percent)}`).join(', ')}. Total ${percent(result.totalBps / 100)}.`);
    ring.append(node('strong', '', percent(result.totalBps / 100))); map.append(ring);
    const breakdown = node('ul', 'compass-breakdown');
    for (const row of result.rows) { const item = node('li'); const swatch = node('span', 'compass-swatch'); swatch.style.background = colors[row.key]; swatch.setAttribute('aria-hidden', 'true'); item.append(swatch, node('span', '', `${COMPASS_CATEGORIES[row.key]} · ${percent(row.percent)} · ${money(row.amount)}`)); breakdown.append(item); }
    map.append(breakdown, node('p', '', `Total mensual: ${money(result.allocated)}`), node('p', '', `Por asignar: ${money(result.remaining)}`), node('p', result.balanced ? 'compass-ok' : 'compass-warning', result.balanced ? 'Presupuesto equilibrado: 100% asignado.' : `Ajustá ${percent(Math.abs(100 - result.totalBps / 100))}: ${result.totalBps > 10000 ? 'estás por encima del ingreso' : 'todavía queda por asignar'}.`));
    columns.append(config, map); host.append(columns);
    const allocations = card('Asignaciones editables'); const rows = node('div', 'compass-allocations');
    for (const row of result.rows) {
      const item = node('div', 'compass-allocation'); item.append(node('span', '', COMPASS_CATEGORIES[row.key]));
      const input = node('input'); input.type = 'number'; input.min = '0'; input.max = '100'; input.step = '0.01'; input.inputMode = 'decimal'; input.value = String(row.percent); input.setAttribute('aria-label', `Porcentaje de ${COMPASS_CATEGORIES[row.key]}`);
      input.addEventListener('change', () => { const value = Number(input.value); if (!input.value || !input.checkValidity() || !Number.isFinite(value)) { message = 'Porcentaje inválido'; draw(); return; } try { scenario = validateCompass({ ...scenario, alloc: { ...scenario.alloc, [row.key]: value } }); message = ''; save(); draw(); } catch (error) { message = error.message; draw(); } });
      item.append(input, node('strong', '', money(row.amount))); rows.append(item);
    }
    allocations.append(rows, action('Restaurar método', () => { scenario.alloc = { ...COMPASS_METHODS[scenario.method].a }; message = ''; save(); draw(); }), node('p', 'muted', 'Podés adaptar cualquier método. El presupuesto solo está equilibrado si suma exactamente 100%. Las cuotas mínimas de deuda deben incluirse en gastos esenciales cuando hay pagos adicionales.'));
    host.append(allocations);
    const compare = card('Comparar modelos'); compare.append(node('p', 'muted', 'Mismo ingreso, porcentajes originales. Las categorías mixtas no equivalen necesariamente a inversión patrimonial.'));
    const tableWrap = node('div', 'compass-table'); const table = node('table'); const head = node('tr'); for (const title of ['Modelo', 'Necesidades', 'Inversión explícita', 'Ahorro / reserva explícita', '']) head.append(node('th', '', title)); table.append(head);
    for (const [key, model] of Object.entries(COMPASS_METHODS)) { const tr = node('tr'); tr.append(node('td', '', model.name)); for (const cat of ['needs', 'invest', 'save']) tr.append(node('td', '', Object.hasOwn(model.a, cat) ? `${money(scenario.income * model.a[cat] / 100)} · ${model.a[cat]} %` : '—')); const cell = node('td'); cell.append(action('Usar', () => { scenario.method = key; scenario.alloc = { ...model.a }; save(); draw(); })); tr.append(cell); table.append(tr); }
    tableWrap.append(table); compare.append(tableWrap); host.append(compare);
    conversion('Convertir distribución en fondos', 'Revisá el método y sus porcentajes. Los fondos nuevos tendrán saldo inicial cero; el importe mostrado es solo una referencia mensual. Podrás aplicar estos porcentajes después a un ingreso real confirmado.', 'Vista previa de fondos', () => {
      if (result.totalBps !== 10000) throw new TypeError('Ajustá la distribución hasta sumar exactamente 100 %.');
      return { type: 'funds', currency: scenario.currency, entries: result.rows.filter(row => row.percent > 0).map(row => ({ name: `Brújula · ${COMPASS_CATEGORIES[row.key]}`, basisPoints: Math.round(row.percent * 100) })) };
    });
  }

  function projectionSvg(calc) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 640 245'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Proyección hipotética de patrimonio y meta');
    if (privacyHidden) return node('p', 'muted', 'Gráfico oculto por privacidad visual.');
    const points = Array.from({ length: calc.months + 1 }, (_, index) => futureValue(scenario.capital, scenario.investAdd, calc.monthlyRate, index));
    const maximum = Math.max(1, calc.target, ...points); const x = index => 80 + 540 * index / calc.months; const y = value => 205 - 172 * value / maximum;
    const line = (from, to, color, dashed = false) => { const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', `M${from[0]} ${from[1]} L${to[0]} ${to[1]}`); path.setAttribute('stroke', color); path.setAttribute('fill', 'none'); if (dashed) path.setAttribute('stroke-dasharray', '6 5'); svg.append(path); };
    for (const fraction of [0, .25, .5, .75, 1]) line([80, y(fraction * maximum)], [620, y(fraction * maximum)], 'var(--line)');
    for (const fraction of [0, .5, 1]) {
      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text'); label.setAttribute('x', '76'); label.setAttribute('y', String(y(fraction * maximum) + 4)); label.setAttribute('text-anchor', 'end'); label.setAttribute('fill', 'var(--saldo-muted)'); label.setAttribute('font-size', '12'); label.textContent = new Intl.NumberFormat('es-CR', { notation: 'compact', maximumFractionDigits: 1 }).format(fraction * maximum); svg.append(label);
    }
    for (const [position, label] of [[80, 'Hoy'], [350, `${number(scenario.years / 2)} años`], [620, `${scenario.years} años`]]) {
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text'); text.setAttribute('x', String(position)); text.setAttribute('y', '228'); text.setAttribute('text-anchor', position === 80 ? 'start' : position === 620 ? 'end' : 'middle'); text.setAttribute('fill', 'var(--saldo-muted)'); text.setAttribute('font-size', '12'); text.textContent = label; svg.append(text);
    }
    line([80, y(calc.target)], [620, y(calc.target)], 'var(--saldo-accent)', true);
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', points.map((value, index) => `${index ? 'L' : 'M'}${x(index).toFixed(2)} ${y(value).toFixed(2)}`).join(' ')); path.setAttribute('fill', 'none'); path.setAttribute('stroke', 'var(--saldo-mid)'); path.setAttribute('stroke-width', '3'); svg.append(path); return svg;
  }

  function freedom() {
    pageTitle('Medí tu autonomía', 'Separá la reserva que te da tiempo del patrimonio que puede financiar tu vida a largo plazo.');
    const calc = calculateFreedom(scenario); const columns = grid();
    const reserve = card('01 · Fondo de autonomía');
    reserve.append(field('essentials', 'Gastos esenciales por mes'), field('reserve', 'Reserva líquida actual'), field('reserveAdd', 'Aporte mensual a la reserva'), field('reserveMonths', 'Meta (meses de gastos)', { min: 1, max: 120, step: 1 }));
    reserve.append(action('Usar gastos y ahorro del simulador', () => { scenario.essentials = scenario.actual; scenario.reserveAdd = scenario.income * (scenario.alloc.save || 0) / 100; save(); draw(); }));
    const reserveProgress = node('div', 'compass-progress'); const reserveFill = node('span'); reserveFill.style.width = `${calc.reserveGoal > 0 ? Math.min(100, scenario.reserve / calc.reserveGoal * 100) : 0}%`; reserveProgress.append(reserveFill);
    reserve.append(node('h3', '', 'Tiempo de autonomía actual'), node('p', 'compass-metric', calc.runway === null ? 'Sin gasto definido' : `${number(calc.runway)} meses`), reserveProgress, node('p', 'muted', scenario.essentials === 0 ? 'Ingresá un gasto esencial positivo.' : `Meta: ${money(calc.reserveGoal)} · Faltan: ${money(calc.reserveShort)} · ${calc.reserveTime === 0 ? 'Meta cubierta' : calc.reserveTime === null ? 'Sin aportes previstos' : `${calc.reserveTime} meses para completarla`}`));
    const target = card('02 · Patrimonio objetivo');
    target.append(field('expenses', 'Gasto mensual total'), field('passive', 'Otros ingresos netos sostenibles al mes'), field('withdraw', 'Tasa de retiro inicial (%)', { min: .1, max: 20, step: .1 }), field('capital', 'Patrimonio invertido actual'));
    const capitalProgress = node('div', 'compass-progress'); const capitalFill = node('span'); capitalFill.style.width = `${calc.target > 0 ? Math.min(100, scenario.capital / calc.target * 100) : 100}%`; capitalProgress.append(capitalFill);
    target.append(node('h3', '', 'Patrimonio objetivo'), node('p', 'compass-metric', money(calc.target)), capitalProgress, node('p', 'muted', `Gasto mensual no cubierto: ${money(calc.gap)} · Capital faltante: ${money(calc.short)}`), node('p', 'muted', 'Gasto anual no cubierto ÷ tasa de retiro. 4% equivale a 25 veces el gasto anual; 3,3% equivale a unas 30,3 veces. No es garantía de sostenibilidad.'));
    columns.append(reserve, target); host.append(columns);
    const projection = card('03 · Proyección de acumulación');
    projection.append(field('investAdd', 'Aporte mensual a inversión'), field('returnRate', 'Rendimiento real anual hipotético (%)', { min: -99, max: 100, step: .1 }), field('years', 'Horizonte (años)', { min: 1, max: 80, step: 1 }));
    projection.append(action('Usar inversión del simulador', () => { scenario.investAdd = scenario.income * (scenario.alloc.invest || 0) / 100; save(); draw(); }));
    const metrics = grid(); for (const [label, value] of [['Capital al final del horizonte', money(calc.future)], ['Tiempo estimado hasta la meta', calc.reached === null ? 'Más de 100 años / no alcanzada' : calc.reached === 0 ? 'Meta cubierta' : `${number(calc.reached / 12)} años`], ['Aportes realizados', money(calc.contributions)]]) { const item = node('div'); item.append(node('h3', '', label), node('p', 'compass-metric', value)); metrics.append(item); }
    projection.append(metrics, projectionSvg(calc), node('p', 'muted', 'Simulación mensual con aportes al final del mes, rendimiento real constante y valores en poder adquisitivo actual. No incorpora volatilidad, impuestos adicionales ni comisiones; usá una tasa real neta razonable como hipótesis, no como pronóstico.')); host.append(projection);
    conversion('Convertir autonomía en metas', 'Creá metas independientes para la reserva líquida y el patrimonio objetivo. Los objetivos son hipotéticos; no se registran aportes ni se afectan tus cuentas o fondos.', 'Vista previa de metas', () => {
      const entries = [['Brújula · Reserva de autonomía', calc.reserveGoal], ['Brújula · Patrimonio objetivo', calc.target]].filter(([, target]) => Number.isFinite(target) && target > 0).map(([name, target]) => ({ name, target }));
      if (!entries.length) throw new TypeError('Definí gastos positivos para calcular al menos una meta.');
      return { type: 'goals', currency: scenario.currency, entries };
    });
  }

  function learningContent() {
    host.append(node('h2', 'compass-section-title', 'Aprendé antes de elegir'));
    host.append(node('p', 'muted', 'Los métodos de presupuesto son marcos de decisión. Ninguno garantiza la independencia financiera.'));
    const models = grid(); for (const [key, model] of Object.entries(COMPASS_METHODS)) { const item = card(model.name); item.append(node('p', '', Object.entries(model.a).map(([cat, value]) => `${value}% ${COMPASS_CATEGORIES[cat]}`).join(' · ')), node('p', 'muted', model.desc), action('Probar este método', () => { scenario.method = key; scenario.alloc = { ...model.a }; scenario.tab = 'simulador'; save(); draw(); })); models.append(item); } host.append(models);
    const route = card('Ruta de seis etapas'); for (const [index, [title, text]] of stages.entries()) route.append(node('h3', '', `${index + 1}. ${title}`), node('p', 'muted', text)); host.append(route);
    const basics = card('Conceptos esenciales'); for (const [index, [title, text]] of concepts.entries()) basics.append(detail(title, text, index === 0)); host.append(basics);
    const sources = card('Lecturas y referencias'); sources.append(node('p', 'muted', 'Los enlaces son opcionales y requieren internet. Los libros de divulgación no equivalen a evidencia experimental de eficacia de un presupuesto.'));
    sources.append(detail('Metodologías y finanzas personales', 'Elizabeth Warren y Amelia Warren Tyagi — All Your Worth (2005). T. Harv Eker — Secrets of the Millionaire Mind (2005). Ramit Sethi — I Will Teach You to Be Rich (2009). Joey Viola — regla 55/5/10/15/15 según el reel aportado y la conversación. YNAB — presupuesto de base cero. Vicki Robin y Joe Dominguez — Your Money or Your Life.', true));
    sources.append(detail('Patrimonio, psicología e inversión', 'William P. Bengen — Determining Withdrawal Rates Using Historical Data, Journal of Financial Planning (1994). Morgan Housel — The Psychology of Money. J. L. Collins — The Simple Path to Wealth. John C. Bogle — The Little Book of Common Sense Investing. Thomas J. Stanley y William D. Danko — The Millionaire Next Door.')); host.append(sources);
    const links = node('p', 'muted'); links.append('Referencias en línea: ');
    for (const [label, url] of [['CFPB', 'https://www.consumerfinance.gov/consumer-tools/educator-tools/youth-financial-education/'], ['YNAB', 'https://www.ynab.com/'], ['Investor.gov', 'https://www.investor.gov/']]) {
      const link = node('a', '', label); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; links.append(link, ' · ');
    }
    sources.append(links);
  }

  function data() {
    pageTitle('Privacidad y respaldo de Brújula', 'Este escenario educativo se guarda separado de los datos financieros de SALDO.');
    const box = card('Un archivo. Sin conexión.'); box.append(node('p', '', 'Los cambios se guardan localmente si el navegador lo permite. Exportá un JSON para llevar este escenario a otro dispositivo. El respaldo JSON de SALDO es distinto y no se mezcla con Brújula. Los archivos exportados no están cifrados; la privacidad visual solo oculta cantidades en pantalla.'));
    const actions = node('div', 'compass-actions');
    actions.append(action('Exportar respaldo JSON', () => { download('brujula-respaldo.json', JSON.stringify(scenario, null, 2), 'application/json'); message = 'Respaldo de Brújula preparado.'; draw(); }, 'primary-button'));
    const upload = node('input'); upload.type = 'file'; upload.accept = '.json,application/json'; upload.hidden = true;
    upload.addEventListener('change', async () => { const file = upload.files[0]; if (!file) return; try { if (file.size > 100000) throw new RangeError('Archivo demasiado grande'); const next = validateCompass(JSON.parse(await file.text())); if (confirm('¿Reemplazar solo el escenario de Brújula con este respaldo?')) { scenario = next; scenario.tab = 'datos'; storageBlocked = false; message = 'Respaldo de Brújula importado.'; save(); draw(); } } catch (error) { message = `No se importó: ${error.message}`; draw(); } finally { upload.value = ''; } });
    actions.append(action('Importar respaldo JSON', () => upload.click()), upload);
    actions.append(action('Exportar distribución CSV', () => { const lines = ['Categoría;Porcentaje;Monto mensual;Moneda', ...Object.entries(scenario.alloc).map(([key, value]) => `${COMPASS_CATEGORIES[key]};${value};${(scenario.income * value / 100).toFixed(2)};${scenario.currency}`)]; download('brujula-distribucion.csv', '\ufeff' + lines.join('\r\n'), 'text/csv;charset=utf-8'); message = 'CSV preparado.'; draw(); }));
    actions.append(action('Restablecer valores de ejemplo', () => { if (!confirm('¿Restablecer solo los datos de Brújula a los valores de ejemplo?')) return; scenario = compassDefaults(defaultCurrency); scenario.tab = 'datos'; storageBlocked = false; message = 'Valores de ejemplo restablecidos.'; save(); draw(); }));
    box.append(actions, node('p', 'muted', 'Los datos iniciales son ejemplos editables, no tus datos financieros reales. Las monedas son etiquetas de formato; no hay conversión.')); host.append(box);
  }

  function draw() {
    host.replaceChildren();
    const header = node('div', 'compass-header'); const back = node('a', 'back-link', '← Más'); back.href = '#mas'; header.append(back);
    const privacy = node('button', 'privacy-toggle'); privacy.type = 'button'; privacy.dataset.action = 'toggle-privacy';
    privacy.setAttribute('aria-label', privacyHidden ? 'Mostrar cantidades' : 'Ocultar cantidades'); privacy.title = privacy.getAttribute('aria-label'); privacy.setAttribute('aria-pressed', String(privacyHidden));
    const eye = node('span', 'privacy-eye'); eye.setAttribute('aria-hidden', 'true'); privacy.append(eye); header.append(privacy); host.append(header);
    const nav = node('nav', 'compass-tabs'); nav.setAttribute('aria-label', 'Secciones de Brújula');
    for (const tab of COMPASS_TABS) { const item = action(names[tab], () => go(tab), scenario.tab === tab ? 'compass-tab active' : 'compass-tab'); item.setAttribute('aria-current', scenario.tab === tab ? 'page' : 'false'); nav.append(item); }
    host.append(nav);
    if (message) { const note = node('p', 'compass-message', message); note.setAttribute('role', 'status'); host.append(note); }
    if (privacyHidden) host.append(node('p', 'muted', 'Privacidad visual activa: los importes de Brújula están ocultos.'));
    ({ inicio: intro, simulador: distribution, libertad: freedom, datos: data })[scenario.tab]();
    host.append(node('p', 'muted compass-disclaimer', 'BRÚJULA / 1.0 · Educación financiera y escenarios hipotéticos; no asesoría financiera individual. Ninguna simulación modifica SALDO.'));
  }
  draw();
}
