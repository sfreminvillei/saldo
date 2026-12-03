import { parseMoney, formatMoney, minorToInput, sumMinor, currencyDigits, CURRENCIES, CURRENCY_CHOICES } from './domain/money.js?v=1';
import { todayLocal, formatDate } from './domain/dates.js';
import { mutate, fundSummary, fundEntries, accountSummary, accountEntries } from './domain/ledger.js?v=16';
import { periodSummary, needsPeriodAdvance, addDays } from './domain/budgets.js?v=9';
import { goalSummary, debtSummary, needsOccurrenceAdvance } from './domain/plans.js?v=3';
import { parseBasisPoints, splitDistribution } from './domain/distribution.js?v=2';
import { searchAll } from './domain/search.js?v=2';
import { monthRange, reportSummary, linearProjection, dailyAvailable, distributionTenths } from './domain/reports.js?v=10';
import { openDatabase, loadWorkspace, saveCommitted, saveDraft, discardDraft, setMode, replaceWithImport, resetLocalWorkspace, undoLast, readRecovery, loadDriveSettings, configureDrive, confirmDriveSnapshot } from './data/repository.js?v=19';
import { makeBackup, parseBackup, makeCsv } from './data/backup.js?v=18';
import { parseCsv, suggestCsvColumns, prepareCsvImport, MAX_CSV_BYTES } from './data/csv-import.js?v=2';
import { migrateState } from './data/migrations.js?v=16';
import { downloadBlob, loadFileHandle, storeFileHandle, clearFileHandle, writeToHandle, pickAndWrite } from './data/file-backup.js?v=1';
import { createDriveApi, driveBackup, sha256, classifyRemote, validClientId } from './data/drive.js?v=20';
import { prepareDriveAuth, connectDrive, activeDriveToken, disconnectDrive } from './data/drive-auth.js?v=20';
import { resolveAppearance, appearanceForPicker } from './ui/appearance.js?v=1';
import { mountAldo } from './ui/aldo.js?v=1';
import { mountCompass } from './ui/compass.js?v=6';
import { onboardingSeen, shouldShowOnboarding, showOnboarding } from './ui/onboarding.js?v=2';

const main = document.querySelector('#main');
const COMPASS_PLAN_KEY = 'saldo-brujula-plan-v1';
const status = document.querySelector('#save-status');
const dialog = document.querySelector('#editor-dialog');
const form = document.querySelector('#editor-form');
let db;
let state;
let committed;
let draft = null;
let mode = 'automatic';
let recoveryChoice = false;
let conflict = false;
let undoAvailable = false;
let fileHandle = null;
let fileStatus = 'Sin archivo vinculado';
let pendingImport = null;
let pendingDelete = null;
let previousImportAvailable = false;
let pendingCsv = null;
let universalQuery = '';
let migrationRecovery = false;
let pendingUpdate = null;
let channel = null;
let fileQueue = Promise.resolve();
let busy = false;
let privacyHidden = false;
let compassLearningRequested = false;
let aldo = null;
let aldoFeedback = null;
function playAldo(name) { aldoFeedback = { name, until: Date.now() + 1380 }; aldo?.play(name); }
let driveSettings = { clientId: '', enabled: false, confirmed: null, queue: [] };
let driveFiles = [];
let driveReady = false;
let driveBusy = false;
let driveIssue = '';
let driveDivergence = null;
let allowDivergentUpload = false;
let driveTimer = null;
let lastFocus;
let filter = { query: '', type: 'all', fund: 'all', account: 'all' };
let reportFilter = { month: todayLocal().slice(0, 7), currency: 'CRC', account: 'all', category: 'all' };

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
};
const button = (label, className, action, id) => {
  const node = el('button', className, label);
  node.type = 'button'; node.dataset.action = action;
  if (id) node.dataset.id = id;
  return node;
};
const option = (value, label) => { const node = el('option', '', label); node.value = value; return node; };
function illustration(name, alt) {
  const figure = el('figure', 'saldo-illustration');
  const image = el('img'); image.src = `assets/saldo/ilustraciones/${name}.webp?v=1`;
  image.srcset = `assets/saldo/ilustraciones/${name}-480.webp?v=1 480w, assets/saldo/ilustraciones/${name}.webp?v=1 829w`;
  image.sizes = '(max-width: 700px) 100vw, 360px'; image.alt = alt; image.loading = 'lazy'; image.decoding = 'async';
  figure.append(image); return figure;
}
function editorialIllustration(name, alt) {
  const figure = el('figure', 'saldo-illustration settings-illustration');
  const image = el('img');
  const path = `assets/saldo/ilustraciones/expansion/${name}`;
  image.src = `${path}.webp?v=1`;
  image.srcset = `${path}-480.webp?v=1 480w, ${path}-960.webp?v=1 960w, ${path}.webp?v=1 1672w`;
  image.sizes = '(max-width: 700px) calc(100vw - 48px), 480px';
  image.width = 1672; image.height = 941; image.alt = alt;
  image.loading = 'lazy'; image.decoding = 'async';
  figure.append(image); return figure;
}
function editorialFacts(...items) {
  const list = el('ul', 'settings-facts');
  items.forEach(item => list.append(el('li', '', item)));
  return list;
}
function kitIcon(name) {
  const wrap = el('span', 'kit-icon'); wrap.setAttribute('aria-hidden', 'true');
  for (const theme of ['ec', 'hc', 'ed', 'hd']) {
    const image = el('img', `kit-${theme}`); image.src = `assets/saldo/iconos/${theme}/${name}.svg?v=1`;
    image.alt = ''; image.width = 100; image.height = 100; wrap.append(image);
  }
  return wrap;
}
function mountNavIcons() {
  for (const link of document.querySelectorAll('[data-nav]')) {
    const name = link.dataset.nav === 'planes' ? 'planes' : link.dataset.nav === 'mas' ? 'mas' : link.dataset.nav;
    link.querySelector('span')?.replaceWith(kitIcon(name));
  }
}
const money = (amount, currency) => privacyHidden ? '••••' : formatMoney(amount, currency);
const defaultCurrency = () => state.preferences.defaultCurrency || 'CRC';
const amountElement = (tag, className, amount, currency) => {
  const node = el(tag, className);
  const formatted = money(amount, currency);
  const value = el('span', 'saldo-amount');
  const decimal = privacyHidden ? null : formatted.match(/,[0-9]{2}$/);
  if (decimal) {
    value.setAttribute('aria-label', formatted);
    value.append(el('span', '', formatted.slice(0, -decimal[0].length)), el('small', '', decimal[0]));
    for (const part of value.children) part.setAttribute('aria-hidden', 'true');
  } else value.textContent = formatted;
  node.append(value);
  return node;
};
const route = () => location.hash.slice(1) || 'inicio';
const setStatus = (message, kind = '') => {
  status.textContent = message;
  status.className = `save-status ${kind}`;
  status.hidden = kind === 'saved' && message === 'Guardado en este dispositivo';
};
const updateTheme = (choice = state.preferences.theme) => {
  const appearance = resolveAppearance(choice, state.preferences.accent, matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.saldoTheme = appearance;
  document.documentElement.dataset.resolvedTheme = appearance.endsWith('d') ? 'dark' : 'light';
  document.documentElement.dataset.theme = choice;
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--saldo-bg').trim();
};
const typeLabel = { expense: 'Gasto', refund: 'Devolución', topUp: 'Añadir fondos', withdrawal: 'Retiro', income: 'Ingreso', adjustment: 'Ajuste', transfer: 'Transferencia', transferOut: 'Transferencia enviada', transferIn: 'Transferencia recibida', debtPayment: 'Pago de deuda' };
const accountTypeLabel = { cash: 'Efectivo', bank: 'Banco', savings: 'Ahorro', credit: 'Crédito' };
const iconPaths = {
  wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M4 10h17M16 15h2"/>',
  home: '<path d="m3 11 9-7 9 7v9H3zM9 20v-6h6v6"/>',
  travel: '<rect x="5" y="7" width="14" height="14" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M5 14h14"/>',
  heart: '<path d="M12 20s-8-5.1-8-10a4.2 4.2 0 0 1 8-1.7A4.2 4.2 0 0 1 20 10c0 4.9-8 10-8 10Z"/>'
};
function fundIcon(name) {
  if (name === 'wallet' || name === 'home' || name === 'travel') return kitIcon({ wallet: 'fondos', home: 'hogar', travel: 'viajes' }[name]);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('fill', 'none'); svg.setAttribute('stroke', 'currentColor'); svg.setAttribute('stroke-width', '1.8'); svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = iconPaths[name] || iconPaths.wallet;
  return svg;
}

function pageHeader(title, subtitle, action) {
  const header = el('header', 'page-header');
  const copy = el('div'); copy.append(el('p', 'eyebrow', 'SALDO / FINANZAS PERSONALES'));
  const titleRow = el('div', 'page-title-row'); titleRow.append(el('h1', '', title));
  const host = el('span', 'aldo-host'); host.setAttribute('role', 'img'); host.setAttribute('aria-label', 'Aldo'); titleRow.append(host); copy.append(titleRow);
  if (subtitle) copy.append(el('p', 'subtitle', subtitle));
  header.append(copy);
  if (action) header.append(action);
  return header;
}

function empty(title, message, action) {
  const box = el('section', 'empty card');
  box.append(el('div', 'empty-symbol', '✳'), el('h2', '', title), el('p', '', message));
  if (action) box.append(action);
  return box;
}

function summaryCard(summary) {
  const { fund } = summary;
  const card = el('article', 'fund-card card');
  const top = el('div', 'fund-card-top');
  const dot = el('span', 'fund-dot'); dot.style.background = fund.color; dot.append(fundIcon(fund.icon));
  top.append(dot, el('span', 'fund-name', fund.name), el('span', 'currency-tag', fund.currency));
  card.append(top, amountElement('p', 'fund-amount', summary.availableMinor, fund.currency), el('p', 'muted', 'Disponible'));
  const track = el('div', 'progress-track');
  const fill = el('div', 'progress-fill'); fill.style.width = `${Math.min(100, Math.max(0, summary.percent ?? 0))}%`;
  track.append(fill); card.append(track);
  const foot = el('div', 'fund-foot');
  foot.append(el('span', '', `${summary.percent == null ? 'N/D' : `${summary.percent.toFixed(2)} %`} usado`), el('span', '', `${money(summary.netMinor, fund.currency)} de ${money(summary.assignedMinor, fund.currency)}`));
  card.append(foot);
  if (summary.availableMinor < 0) card.append(el('p', 'deficit', 'Déficit: el gasto supera lo asignado'));
  const actions = el('div', 'card-actions');
  actions.append(button('Ver detalle', 'text-button', 'open-fund', fund.id), button('Registrar gasto', 'text-button strong', 'new-expense', fund.id));
  card.append(actions);
  return card;
}

function renderHomeCharts(currency) {
  const charts = el('section', 'home-charts');
  if (privacyHidden) {
    const hidden = el('article', 'card home-chart-card');
    hidden.append(el('h2', '', 'Gráficos ocultos'), el('p', 'muted', 'Mostrá las cantidades para ver la distribución y la evolución de gastos.'));
    charts.append(hidden); main.append(charts); return;
  }
  const range = monthRange(todayLocal().slice(0, 7));
  const report = reportSummary(state, { currency, ...range });
  const ring = el('article', 'card home-chart-card');
  ring.append(el('h2', '', `Gastos del mes · ${currency}`));
  if (report.grossMinor > 0 && report.grossByCategory.size) {
    const categories = [...report.grossByCategory.entries()].sort((a, b) => b[1] - a[1]);
    const assigned = state.funds.filter(item => !item.archivedAt && item.currency === currency).reduce((sum, fund) => sum + BigInt(fundSummary(state, fund.id).assignedMinor), 0n);
    const share = assigned > 0n ? Number(BigInt(report.grossMinor) * 10000n / assigned) / 100 : null;
    const circle = el('div', 'home-ring'); circle.style.setProperty('--share', `${Math.min(100, share ?? 0)}%`);
    circle.setAttribute('role', 'img'); circle.setAttribute('aria-label', `Gasto bruto del mes: ${money(report.grossMinor, currency)}. ${share == null ? 'Sin fondos asignados como referencia' : `${share.toFixed(1)} % de lo asignado en fondos`}`);
    const total = el('span', 'home-ring-total');
    total.append(el('small', '', currency), el('strong', '', money(report.grossMinor, currency).replace(/^\S+\s*/, '')));
    circle.append(total);
    const reference = assigned > 0n && assigned <= BigInt(Number.MAX_SAFE_INTEGER) ? ` de ${money(Number(assigned), currency)} asignados en fondos (${share.toFixed(1)} %).` : ' Sin fondos asignados como referencia.';
    ring.append(circle, el('p', 'muted', `Gasto bruto del mes${reference} Incluye gastos sin categoría. Las devoluciones se reflejan en el reporte neto.`));
    const breakdown = el('ul', 'home-category-breakdown');
    for (const [id, gross] of categories) {
      const percent = Number(BigInt(gross) * 1000n / BigInt(report.grossMinor)) / 10;
      const item = el('li');
      item.append(el('span', '', categoryName(id)), el('strong', '', `${money(gross, currency)} · ${percent.toFixed(1)} %`));
      breakdown.append(item);
    }
    ring.append(breakdown);
  } else ring.append(el('p', 'muted', `Aún no hay gastos en ${currency} este mes.`));
  charts.append(ring);

  const trend = el('article', 'card home-chart-card');
  trend.append(el('h2', '', `Gasto diario · ${currency}`));
  const today = todayLocal();
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index - 6));
  const values = days.map(date => reportSummary(state, { currency, start: date, endExclusive: addDays(date, 1) }).grossMinor);
  const maximum = Math.max(...values);
  if (maximum > 0) {
    const axisValues = [maximum, Math.round(maximum / 2), 0];
    const axisLabels = axisValues.map(value => formatMoney(value, currency).replace(currency, '').trim());
    const plotLeft = Math.max(64, Math.min(190, Math.max(...axisLabels.map(label => label.length)) * 7.5 + 16));
    const plotRight = 390;
    const pointX = index => plotLeft + index * (plotRight - plotLeft) / 6;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 420 180'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `Gasto bruto diario de los últimos siete días en ${currency}. Eje vertical de ${money(0, currency)} a ${money(maximum, currency)}; fechas y cifras exactas en la lista siguiente.`);
    for (const [index, y] of [20, 80, 140].entries()) {
      const grid = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      grid.setAttribute('x1', String(plotLeft)); grid.setAttribute('x2', String(plotRight)); grid.setAttribute('y1', String(y)); grid.setAttribute('y2', String(y));
      grid.setAttribute('stroke', 'var(--line)'); grid.setAttribute('stroke-width', '1'); svg.append(grid);
      if (index === 1 && maximum < 2) continue;
      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('x', String(plotLeft - 8)); label.setAttribute('y', String(y + 4)); label.setAttribute('text-anchor', 'end');
      label.setAttribute('fill', 'var(--saldo-muted)'); label.setAttribute('font-size', '14');
      label.textContent = `${index === 1 && maximum % 2 ? '≈' : ''}${axisLabels[index]}`; svg.append(label);
    }
    days.forEach((date, index) => {
      const x = pointX(index);
      const grid = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      grid.setAttribute('x1', String(x)); grid.setAttribute('x2', String(x)); grid.setAttribute('y1', '20'); grid.setAttribute('y2', '140');
      grid.setAttribute('stroke', 'var(--line)'); grid.setAttribute('stroke-width', '1'); svg.append(grid);
      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('x', String(x)); label.setAttribute('y', '163'); label.setAttribute('text-anchor', 'middle');
      label.setAttribute('fill', 'var(--saldo-muted)'); label.setAttribute('font-size', '14');
      label.textContent = `${date.slice(8)}/${date.slice(5, 7)}`; svg.append(label);
    });
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    line.setAttribute('points', values.map((value, index) => `${pointX(index)},${140 - value / maximum * 120}`).join(' '));
    line.setAttribute('fill', 'none'); line.setAttribute('stroke', 'var(--saldo-mid)'); line.setAttribute('stroke-width', '4'); line.setAttribute('stroke-linecap', 'round'); line.setAttribute('stroke-linejoin', 'round');
    svg.append(line);
    values.forEach((value, index) => {
      const point = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      point.setAttribute('cx', String(pointX(index))); point.setAttribute('cy', String(140 - value / maximum * 120));
      point.setAttribute('r', '4'); point.setAttribute('fill', 'var(--saldo-mid)'); svg.append(point);
    });
    trend.append(svg, el('p', 'home-trend-peak', `Pico: ${formatDate(days[values.indexOf(maximum)])} · ${money(maximum, currency)}`));
    const details = el('ul', 'home-trend-values');
    days.forEach((date, index) => details.append(el('li', '', `${formatDate(date)}: ${money(values[index], currency)}`)));
    trend.append(details);
  } else trend.append(el('p', 'muted', `Sin gastos en ${currency} durante los últimos siete días.`));
  charts.append(trend);
  main.append(charts);
}

function renderHome() {
  const active = state.funds.filter(fund => !fund.archivedAt);
  main.append(pageHeader('Tus números, en calma', 'Cada fondo muestra cuánto queda disponible.', button('+ Nuevo fondo', 'primary-button', 'new-fund')));
  if (!active.length) {
    main.append(empty('Empezá con un fondo', 'Separá una cantidad para algo importante. Podés registrar gastos sin conectar una cuenta bancaria.', button('Crear mi primer fondo', 'primary-button', 'new-fund')));
  } else {
  const groups = new Map();
  for (const fund of active) {
    const list = groups.get(fund.currency) || []; list.push(fundSummary(state, fund.id)); groups.set(fund.currency, list);
  }
  const hero = el('section', 'hero card');
  hero.append(el('p', 'hero-label', 'DISPONIBLE EN TUS FONDOS'));
  for (const [currency, summaries] of groups) {
    const total = summaries.reduce((sum, item) => sum + BigInt(item.availableMinor), 0n);
    if (total > BigInt(Number.MAX_SAFE_INTEGER) || total < -BigInt(Number.MAX_SAFE_INTEGER)) {
      hero.append(el('p', 'hero-value', `${currency}: total fuera de rango`));
    } else hero.append(amountElement('p', 'hero-value', Number(total), currency));
  }
  hero.append(el('p', 'hero-note', 'Asignaciones virtuales · no representa el saldo de cuentas bancarias'));
  main.append(hero);
  main.append(el('div', 'section-heading', 'Tus fondos'));
  const grid = el('section', 'fund-grid'); active.forEach(fund => grid.append(summaryCard(fundSummary(state, fund.id)))); main.append(grid);
  }
  const month = todayLocal().slice(0, 7);
  const chartCurrencies = [...new Set([...active.map(item => item.currency), ...state.transactions.filter(item => item.type === 'expense' && item.date.startsWith(month)).map(item => item.currency)])];
  for (const currency of chartCurrencies.length ? chartCurrencies : [defaultCurrency()]) renderHomeCharts(currency);
  const activeAccounts = state.accounts.filter(account => !account.archivedAt);
  if (activeAccounts.length) {
    const heading = el('div', 'section-heading'); heading.append(el('span', '', 'Tus cuentas'), button('Ver cuentas →', 'text-button', 'open-accounts')); main.append(heading);
    const accountGrid = el('section', 'fund-grid'); activeAccounts.forEach(account => accountGrid.append(accountCard(accountSummary(state, account.id)))); main.append(accountGrid);
  }
  const recent = allEntries().slice(0, 5);
  if (recent.length) { main.append(el('div', 'section-heading', 'Actividad reciente')); const list = el('section', 'card list-card'); recent.forEach(item => list.append(entryRow(item))); main.append(list); }
  const upcoming = state.occurrences.filter(item => item.status === 'pending' && item.dueDate <= addDays(todayLocal(), 7)).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  if (upcoming.length) {
    const heading = el('div', 'section-heading'); heading.append(el('span', '', 'Próximos vencimientos'), button('Ver planificación →', 'text-button', 'open-plans')); main.append(heading);
    const list = el('section', 'card period-list');
    upcoming.slice(0, 4).forEach(item => { const template = state.recurringTemplates.find(entry => entry.id === item.templateId); const row = el('div', 'period-row'); row.append(el('strong', '', template?.name || 'Recurrencia'), el('span', 'muted', `${formatDate(item.dueDate)} · ${money(item.amountMinor, template.currency)}`)); list.append(row); }); main.append(list);
  }
}

function renderRegister() {
  main.append(pageHeader('Registrar', 'Elegí una acción para tus datos reales o fondos virtuales.'));
  const choices = el('section', 'register-grid');
  const expense = el('article', 'card register-card');
  expense.append(el('h2', '', 'Gasto'), el('p', 'muted', 'Podés asociarlo a un fondo, una cuenta o ambos.'), button('Registrar gasto', 'primary-button', 'new-expense'));
  choices.append(expense);
  const funds = el('article', 'card register-card');
  funds.append(el('h2', '', 'Fondo'), el('p', 'muted', 'Separá una cantidad para un propósito.'), button('Crear fondo', 'outline-button', 'new-fund'));
  choices.append(funds);
  const accounts = state.accounts.filter(account => !account.archivedAt);
  const income = el('article', 'card register-card');
  income.append(el('h2', '', 'Ingreso'), el('p', 'muted', accounts.length ? 'Elegí la cuenta donde recibiste el dinero.' : 'Primero creá una cuenta real para registrar un ingreso.'));
  if (accounts.length) accounts.forEach(account => income.append(button(`Ingreso en ${account.name} (${account.currency})`, 'outline-button', 'new-income', account.id)));
  else income.append(button('Abrir cuentas', 'outline-button', 'open-accounts'));
  choices.append(income);
  main.append(choices);
}

function renderPlans() {
  const hero = el('div', 'plan-hero');
  hero.append(pageHeader('Planificación', 'Metas, deudas y pagos recurrentes en un mismo lugar.'), illustration('metas-planes', 'Escalones de piedra conducen a una bandera dorada.'));
  main.append(hero);
  const goalHeading = el('div', 'section-heading'); goalHeading.append(el('span', '', 'Metas'), button('+ Nueva meta', 'text-button strong', 'new-goal')); main.append(goalHeading);
  const goals = state.goals.filter(item => !item.archivedAt);
  if (!goals.length) main.append(empty('Definí una meta', 'Podés seguir el progreso de un fondo existente o llevar aportes separados.', button('Crear meta', 'outline-button', 'new-goal')));
  else { const grid = el('section', 'fund-grid'); goals.forEach(goal => {
    const summary = goalSummary(state, goal, goal.fundId ? fundSummary(state, goal.fundId).availableMinor : null);
    const card = el('article', 'card plan-card'); card.append(el('p', 'eyebrow', goal.fundId ? 'META VINCULADA A FONDO' : 'META INDEPENDIENTE'), el('h3', '', goal.name), amountElement('p', 'plan-amount', summary.savedMinor, goal.currency), el('p', 'muted', `de ${money(goal.targetMinor, goal.currency)} · ${summary.percent?.toFixed(1) || '0.0'} %`));
    const track = el('div', 'progress-track'); const fill = el('div', 'progress-fill'); fill.style.width = `${Math.max(0, Math.min(100, summary.percent || 0))}%`; track.append(fill); card.append(track);
    if (goal.dueDate) card.append(el('p', 'muted', `Fecha objetivo: ${formatDate(goal.dueDate)}`));
    card.append(button('Ver meta', 'text-button strong', 'open-goal', goal.id)); grid.append(card);
  }); main.append(grid); }
  const debtHeading = el('div', 'section-heading'); debtHeading.append(el('span', '', 'Deudas'), button('+ Nueva deuda', 'text-button strong', 'new-debt')); main.append(debtHeading);
  const debts = state.debts.filter(item => !item.archivedAt);
  if (!debts.length) main.append(empty('Sin deudas registradas', 'Llevá el principal y los pagos parciales sin mezclarlos con gastos de consumo.', button('Registrar deuda', 'outline-button', 'new-debt')));
  else { const grid = el('section', 'fund-grid'); debts.forEach(debt => { const summary = debtSummary(state, debt); const card = el('article', 'card plan-card'); card.append(el('p', 'eyebrow', debt.direction === 'owe' ? 'DEBO' : 'ME DEBEN'), el('h3', '', debt.counterparty), amountElement('p', 'plan-amount', summary.remainingMinor, debt.currency), el('p', 'muted', summary.settled ? 'Liquidada' : `Pendiente de ${money(debt.principalMinor, debt.currency)}`)); if (debt.dueDate) card.append(el('p', 'muted', `Vence: ${formatDate(debt.dueDate)}`)); card.append(button('Ver deuda', 'text-button strong', 'open-debt', debt.id)); grid.append(card); }); main.append(grid); }
  const recurringHeading = el('div', 'section-heading'); recurringHeading.append(el('span', '', 'Recurrencias'), button('+ Nueva recurrencia', 'text-button strong', 'new-recurring')); main.append(recurringHeading);
  const templates = state.recurringTemplates.filter(item => !item.archivedAt);
  if (!templates.length) main.append(empty('Sin pagos recurrentes', 'Prepará una suscripción o ingreso periódico. Cada vencimiento requiere confirmación.', button('Crear recurrencia', 'outline-button', 'new-recurring')));
  else {
    const list = el('section', 'card period-list');
    templates.forEach(template => { const row = el('article', 'period-row'); const info = el('div'); info.append(el('strong', '', template.name), el('small', '', `${template.type === 'expense' ? 'Gasto' : 'Ingreso'} · ${frequencyName[template.frequency]} · ${money(template.amountMinor, template.currency)}`)); const actions = el('div', 'plan-actions'); actions.append(button('Editar futuros', 'text-button', 'edit-recurring', template.id), button('Archivar', 'text-button', 'archive-recurring', template.id), button('Eliminar', 'text-button danger-button', 'delete-entity-recurring', template.id)); row.append(info, actions); list.append(row); }); main.append(list);
  }
  const pending = state.occurrences.filter(item => item.status === 'pending').sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  if (pending.length) {
    main.append(el('h2', 'section-heading', `Pendientes de confirmar · ${pending.length}`));
    const list = el('section', 'card period-list'); pending.slice(0, 50).forEach(item => { const template = state.recurringTemplates.find(entry => entry.id === item.templateId); const row = el('article', 'period-row'); const info = el('div'); info.append(el('strong', '', template.name), el('small', '', `${formatDate(item.dueDate)} · ${money(item.amountMinor, template.currency)} · aún no afecta saldos`)); const actions = el('div', 'plan-actions'); actions.append(button('Confirmar', 'text-button strong', 'confirm-occurrence', item.id), button('Editar', 'text-button', 'edit-occurrence', item.id), button('Saltar', 'text-button', 'skip-occurrence', item.id)); row.append(info, actions); list.append(row); }); main.append(list);
    if (pending.length > 50) main.append(el('p', 'muted', 'Se muestran los primeros 50 vencimientos. Confirmá o saltá los anteriores para ver los siguientes.'));
  }
}

function renderGoal(id) {
  const goal = state.goals.find(item => item.id === id); if (!goal) { location.hash = '#planes'; return; }
  const summary = goalSummary(state, goal, goal.fundId ? fundSummary(state, goal.fundId).availableMinor : null);
  main.append(pageHeader(goal.name, goal.fundId ? `Vinculada a ${state.funds.find(item => item.id === goal.fundId)?.name}` : 'Meta independiente', button('Editar meta', 'outline-button', 'edit-goal', id)));
  const back = el('a', 'back-link', '← Planificación'); back.href = '#planes'; main.append(back);
  const hero = el('section', 'detail-hero card'); hero.append(el('p', 'hero-label', 'PROGRESO'), amountElement('p', 'hero-value', summary.savedMinor, goal.currency), el('p', 'hero-note', `${summary.percent?.toFixed(1) || '0.0'} % de ${money(goal.targetMinor, goal.currency)} · faltan ${money(summary.remainingMinor, goal.currency)}`)); main.append(hero);
  const actions = el('div', 'action-bar');
  if (goal.fundId) actions.append(button('Abrir fondo vinculado', 'outline-button', 'open-fund', goal.fundId));
  else if (!goal.archivedAt) actions.append(button('Añadir aporte', 'primary-button', 'goal-contribution', id), button('Retirar', 'outline-button', 'goal-withdrawal', id));
  actions.append(button(goal.archivedAt ? 'Reactivar meta' : 'Archivar meta', 'text-button', 'archive-goal', id), button('Eliminar meta', 'text-button danger-button', 'delete-entity-goal', id)); main.append(actions);
  if (!goal.fundId) {
    main.append(el('h2', 'section-heading', 'Aportes y retiros'));
    const events = state.goalEvents.filter(item => item.goalId === id).sort((a, b) => b.date.localeCompare(a.date));
    if (!events.length) main.append(empty('Todavía sin aportes', 'Los movimientos de esta meta son virtuales y no modifican tus cuentas bancarias.'));
    else { const list = el('section', 'card period-list'); events.forEach(item => { const row = el('article', 'period-row'); const info = el('div'); info.append(el('strong', '', item.type === 'contribution' ? 'Aporte' : 'Retiro'), el('small', '', `${formatDate(item.date)}${item.distributionId ? ' · distribución de ingreso' : ''}`)); row.append(info, el('strong', '', `${item.type === 'contribution' ? '+' : '−'}${money(item.amountMinor, goal.currency)}`)); if (!item.distributionId) row.append(button('Eliminar', 'text-button danger-button', 'delete-goal-event', item.id)); list.append(row); }); main.append(list); }
  }
}

function renderDebt(id) {
  const debt = state.debts.find(item => item.id === id); if (!debt) { location.hash = '#planes'; return; }
  const summary = debtSummary(state, debt);
  main.append(pageHeader(debt.counterparty, debt.direction === 'owe' ? 'Dinero que debo' : 'Dinero que me deben', button('Editar deuda', 'outline-button', 'edit-debt', id)));
  const back = el('a', 'back-link', '← Planificación'); back.href = '#planes'; main.append(back);
  const hero = el('section', 'detail-hero card'); hero.append(el('p', 'hero-label', 'RESTANTE'), amountElement('p', 'hero-value', summary.remainingMinor, debt.currency), el('p', 'hero-note', `Principal ${money(debt.principalMinor, debt.currency)} · pagado ${money(summary.paidMinor, debt.currency)}${debt.dueDate ? ` · vence ${formatDate(debt.dueDate)}` : ''}`)); main.append(hero);
  const actions = el('div', 'action-bar'); if (!summary.settled && !debt.archivedAt) actions.append(button(debt.direction === 'owe' ? 'Registrar pago' : 'Registrar cobro', 'primary-button', 'new-debt-payment', id)); actions.append(button(debt.archivedAt ? 'Reactivar deuda' : 'Archivar deuda', 'text-button', 'archive-debt', id), button('Eliminar deuda', 'text-button danger-button', 'delete-entity-debt', id)); main.append(actions);
  main.append(el('p', 'muted account-note', 'El principal no se cuenta como gasto o ingreso de consumo. Un pago vinculado a cuenta cambia su saldo real.'));
  main.append(el('h2', 'section-heading', 'Pagos registrados'));
  const events = state.debtEvents.filter(item => item.debtId === id).sort((a, b) => b.date.localeCompare(a.date));
  if (!events.length) main.append(empty('Sin pagos todavía', 'Podés registrar pagos parciales, con o sin cuenta vinculada.'));
  else { const list = el('section', 'card period-list'); events.forEach(item => { const row = el('article', 'period-row'); const info = el('div'); info.append(el('strong', '', money(item.amountMinor, debt.currency)), el('small', '', `${formatDate(item.date)}${item.accountId ? ` · ${state.accounts.find(account => account.id === item.accountId)?.name}` : ' · sin cuenta'}`)); row.append(info, button('Eliminar', 'text-button danger-button', 'delete-debt-payment', item.id)); list.append(row); }); main.append(list); }
}

const percentText = points => `${Math.floor(points / 100)}${points % 100 ? `,${String(points % 100).padStart(2, '0').replace(/0$/, '')}` : ''} %`;

function renderDistribution() {
  main.append(pageHeader('Distribuir ingresos', 'Asigná un ingreso real a fondos o metas independientes, una sola vez.'));
  const back = el('a', 'back-link', '← Más'); back.href = '#mas'; main.append(back);
  const explain = el('section', 'card explanation-card'); explain.append(el('h2', '', '¿Qué hace esta función?'), el('p', '', 'Primero registrás el ingreso en una cuenta real. Después elegís qué porcentaje querés reservar en cada fondo o meta. Por ejemplo, de un ingreso de ₡100 000 podés reservar 60 % para Casa y 40 % para Viaje: la cuenta sigue mostrando ₡100 000 y los fondos muestran ₡60 000 y ₡40 000 asignados. Es una organización del mismo dinero, no otro ingreso.')); main.append(explain);
  main.append(el('p', 'muted account-note', 'Cada ingreso se distribuye una vez. Podés revertir sus aportes si aún no se retiró una parte que impida hacerlo.'));
  const incomes = state.transactions.filter(item => item.type === 'income').sort((a, b) => b.date.localeCompare(a.date));
  if (!incomes.length) { main.append(empty('Todavía no hay ingresos', 'Registrá un ingreso en una cuenta real y después podrás distribuirlo.', button('Abrir cuentas', 'outline-button', 'open-accounts'))); return; }
  const list = el('section', 'card period-list');
  for (const income of incomes) {
    const active = state.distributions.find(item => item.incomeId === income.id && !item.reversedAt);
    const row = el('article', 'period-row'); const info = el('div');
    info.append(el('strong', '', income.concept), el('small', '', `${formatDate(income.date)} · ${money(income.totalMinor, income.currency)} · ${state.accounts.find(item => item.id === income.accountId)?.name || 'Cuenta'}`));
    if (active) {
      const detail = active.shares.map(share => { const target = share.kind === 'fund' ? state.funds.find(item => item.id === share.targetId) : state.goals.find(item => item.id === share.targetId); return `${target?.name || 'Destino'} ${percentText(share.basisPoints)}: ${money(share.amountMinor, income.currency)}`; });
      info.append(el('small', '', detail.join(' · ')));
    }
    row.append(info, active ? button('Revertir', 'text-button danger-button', 'revert-distribution', active.id) : button('Distribuir', 'text-button strong', 'new-distribution', income.id)); list.append(row);
  }
  main.append(list);
}

function renderFunds() {
  main.append(pageHeader('Presupuestos', 'Fondos que reservás para tus prioridades.', button('+ Nuevo fondo', 'primary-button', 'new-fund')));
  const funds = state.funds.filter(item => !item.archivedAt);
  if (!funds.length) main.append(empty('Todavía no hay fondos', 'Creá un fondo para comenzar a organizar tus gastos.', button('Crear fondo', 'primary-button', 'new-fund')));
  else { const grid = el('section', 'fund-grid'); funds.forEach(fund => grid.append(summaryCard(fundSummary(state, fund.id)))); main.append(grid); }
  if (state.preferences.viewMode === 'advanced') {
    const heading = el('div', 'section-heading'); heading.append(el('span', '', 'Límites de gasto'), button('+ Nuevo límite', 'text-button strong', 'new-limit')); main.append(heading);
    const limits = state.limits.filter(item => !item.archivedAt);
    if (!limits.length) main.append(empty('Controlá gastos por período', 'Un límite observa los movimientos de una o varias categorías o cuentas sin mover dinero entre fondos.', button('Crear límite', 'outline-button', 'new-limit')));
    else { const grid = el('section', 'fund-grid'); limits.forEach(limit => grid.append(limitCard(limit))); main.append(grid); }
    const archived = state.limits.filter(item => item.archivedAt);
    if (archived.length) { main.append(el('h2', 'section-heading', 'Límites archivados')); const list = el('section', 'card period-list'); archived.forEach(limit => { const row = el('article', 'period-row'); row.append(el('strong', '', limit.name), button('Ver historial y reactivar', 'text-button', 'open-limit', limit.id)); list.append(row); }); main.append(list); }
  }
}

const frequencyName = { weekly: 'Semanal', monthly: 'Mensual', yearly: 'Anual' };
const rolloverName = { none: 'Sin arrastre', surplus: 'Solo sobrante', all: 'Sobrante y déficit' };
function currentPeriod(limit) {
  const today = todayLocal();
  return state.periods.find(item => item.limitId === limit.id && item.start <= today && today < item.endExclusive) || null;
}
function limitCard(limit) {
  const period = currentPeriod(limit);
  const card = el('article', 'fund-card card');
  const top = el('div', 'fund-card-top'); top.append(el('span', 'account-symbol', '◎'), el('span', 'fund-name', limit.name), el('span', 'currency-tag', limit.currency)); card.append(top);
  if (!period) card.append(amountElement('p', 'fund-amount', limit.defaultMinor, limit.currency), el('p', 'muted', `Comienza ${formatDate(limit.startDate)}`));
  else {
    const summary = periodSummary(state, period);
    card.append(amountElement('p', 'fund-amount', summary.availableMinor, limit.currency), el('p', 'muted', `Disponible · ${formatDate(period.start)} al ${formatDate(addDays(period.endExclusive, -1))}`));
    const track = el('div', 'progress-track'); const fill = el('div', 'progress-fill'); fill.style.width = `${Math.min(100, Math.max(0, summary.percent ?? 0))}%`; track.append(fill); card.append(track);
    const foot = el('div', 'fund-foot'); foot.append(el('span', '', `${summary.percent == null ? 'N/D' : `${summary.percent.toFixed(2)} %`} usado`), el('span', '', `${money(summary.netMinor, limit.currency)} de ${money(summary.effectiveMinor, limit.currency)}`)); card.append(foot);
    if (summary.availableMinor < 0) card.append(el('p', 'deficit', 'Límite excedido'));
  }
  card.append(button('Ver períodos', 'text-button strong', 'open-limit', limit.id)); return card;
}

function categoryChoices(includeArchived = false) {
  const result = [], seen = new Set();
  function visit(parentId, depth) {
    for (const category of state.categories.filter(item => item.parentId === parentId)) {
      if (seen.has(category.id)) continue;
      seen.add(category.id);
      if (includeArchived || !category.archivedAt) result.push([category.id, `${'↳ '.repeat(depth)}${category.name}${category.archivedAt ? ' (archivada)' : ''}`, depth]);
      visit(category.id, depth + 1);
    }
  }
  visit(null, 0); return result;
}

function renderLimit(id) {
  const limit = state.limits.find(item => item.id === id); if (!limit) { location.hash = '#fondos'; return; }
  main.append(pageHeader(limit.name, `${frequencyName[limit.frequency]} · ${limit.currency}`, button('Editar próximos períodos', 'outline-button', 'edit-limit', id)));
  const back = el('a', 'back-link', '← Presupuestos'); back.href = '#fondos'; main.append(back);
  const period = currentPeriod(limit);
  if (period) {
    const summary = periodSummary(state, period);
    const hero = el('section', 'detail-hero card'); hero.append(el('p', 'hero-label', 'DISPONIBLE EN ESTE PERÍODO'), amountElement('p', 'hero-value', summary.availableMinor, limit.currency), el('p', 'hero-note', `${formatDate(period.start)} al ${formatDate(addDays(period.endExclusive, -1))} · ${rolloverName[period.rollover]}`));
    const stats = el('div', 'stat-grid');
    for (const [label, amount] of [['Base', period.baseMinor], ['Arrastre', period.carryMinor], ['Gasto bruto', summary.grossMinor], ['Devoluciones', summary.refundsMinor], ['Gasto neto', summary.netMinor], ['Asignación efectiva', summary.effectiveMinor]]) { const stat = el('div', 'stat'); stat.append(el('span', '', label), el('strong', '', money(amount, limit.currency))); stats.append(stat); }
    hero.append(stats); if (summary.availableMinor < 0) hero.append(el('p', 'deficit light', 'Este límite está excedido. Podés seguir registrando gastos reales.')); main.append(hero);
    const daily = dailyAvailable(summary.availableMinor, todayLocal(), period.endExclusive);
    if (daily) {
      const dailyCard = el('section', 'card daily-card');
      dailyCard.append(el('span', 'eyebrow', 'REFERENCIA DIARIA'), el('strong', '', money(daily.minor, limit.currency)));
      dailyCard.append(el('p', 'muted', summary.availableMinor > 0
        ? `Podrías gastar hasta esta cantidad cada día, contando hoy, durante ${daily.days} ${daily.days === 1 ? 'día' : 'días'} si querés terminar dentro de este límite. Es una referencia, no dinero adicional.`
        : `Quedan ${daily.days} ${daily.days === 1 ? 'día' : 'días'} contando hoy. Este límite ya no tiene cantidad disponible; revisá el gasto neto antes de planificar más compras.`));
      main.append(dailyCard);
    }
    if (summary.grossByCategory.size) { main.append(el('h2', 'section-heading', 'Gasto por categoría')); main.append(categoryBars(summary.grossByCategory, summary.netByCategory, limit.currency)); }
  } else main.append(empty('Aún no comienza', `El primer período inicia ${formatDate(limit.startDate)}.`));
  if (limit.pendingRule) main.append(el('p', 'notice card limit-notice', 'Hay cambios programados para el siguiente período. Los períodos anteriores conservan su regla.'));
  const actions = el('div', 'action-bar'); actions.append(button('Duplicar límite', 'outline-button', 'duplicate-limit', id), button(limit.archivedAt ? 'Reactivar límite' : 'Archivar límite', 'text-button', 'archive-limit', id), button('Eliminar límite', 'text-button danger-button', 'delete-entity-limit', id)); main.append(actions);
  main.append(el('h2', 'section-heading', 'Historial de períodos'));
  const list = el('section', 'card period-list');
  for (const item of state.periods.filter(entry => entry.limitId === id).reverse()) {
    const summary = periodSummary(state, item); const row = el('article', 'period-row'); const copy = el('div');
    copy.append(el('strong', '', `${formatDate(item.start)} – ${formatDate(addDays(item.endExclusive, -1))}`), el('small', '', `Base ${money(item.baseMinor, limit.currency)} · Arrastre ${money(item.carryMinor, limit.currency)} · Bruto ${money(summary.grossMinor, limit.currency)} · Devoluciones ${money(summary.refundsMinor, limit.currency)} · Neto ${money(summary.netMinor, limit.currency)}`));
    row.append(copy, el('strong', summary.availableMinor < 0 ? 'deficit' : '', money(summary.availableMinor, limit.currency)), button('Corregir base', 'text-button', 'correct-period', item.id)); list.append(row);
  }
  main.append(list);
}

function accountCard(summary) {
  const { account } = summary;
  const card = el('article', 'fund-card card');
  const top = el('div', 'fund-card-top'); const symbol = el('span', 'account-symbol'); symbol.append(kitIcon(account.type === 'savings' ? 'ahorro' : 'fondos')); top.append(symbol, el('span', 'fund-name', account.name), el('span', 'currency-tag', account.currency));
  card.append(top, amountElement('p', 'fund-amount', summary.balanceMinor, account.currency), el('p', 'muted', summary.balanceMinor < 0 ? 'Saldo negativo' : accountTypeLabel[account.type]));
  card.append(button('Ver movimientos', 'text-button strong', 'open-account', account.id));
  if (account.archivedAt) card.append(el('p', 'muted', 'Archivada'));
  return card;
}

function renderAccounts() {
  main.append(pageHeader('Cuentas', 'Saldos reales, separados de tus fondos virtuales.', button('+ Nueva cuenta', 'primary-button', 'new-account')));
  const guide = el('section', 'card explanation-card'); guide.append(el('h2', '', 'Cómo se relacionan cuentas y fondos'), el('p', '', 'La cuenta refleja dónde está el dinero: efectivo, banco o ahorro. Un ingreso aumenta su saldo y un gasto vinculado lo reduce. Un fondo indica para qué reservás una parte; añadir dinero a un fondo o distribuir un ingreso no mueve dinero del banco. Si registrás un gasto con cuenta y fondo, la cuenta baja por el pago y el fondo baja por el consumo, sin contar el gasto dos veces.')); main.append(guide);
  if (!state.accounts.length) { main.append(empty('Todavía no hay cuentas', 'Podés seguir usando fondos sin cuenta. Si querés reflejar tu dinero real, creá una cuenta.', button('Crear cuenta', 'primary-button', 'new-account'))); return; }
  const grid = el('section', 'fund-grid'); state.accounts.forEach(account => grid.append(accountCard(accountSummary(state, account.id)))); main.append(grid);
  main.append(el('p', 'muted account-note', 'Las asignaciones a fondos no cambian el saldo de una cuenta.'));
}

function renderAccount(id) {
  const account = state.accounts.find(item => item.id === id);
  if (!account) { location.hash = '#cuentas'; return; }
  const summary = accountSummary(state, id);
  main.append(pageHeader(account.name, `${accountTypeLabel[account.type]} · ${account.currency}`, button('Editar cuenta', 'outline-button', 'edit-account', id)));
  const back = el('a', 'back-link', '← Todas las cuentas'); back.href = '#cuentas'; main.append(back);
  const hero = el('section', 'detail-hero card'); hero.append(el('p', 'hero-label', 'SALDO REAL'), amountElement('p', 'hero-value', summary.balanceMinor, account.currency), el('p', 'hero-note', summary.balanceMinor < 0 ? 'Saldo negativo: revisá tus movimientos.' : 'No incluye asignaciones virtuales a fondos.')); main.append(hero);
  const actions = el('div', 'action-bar');
  if (!account.archivedAt) actions.append(button('+ Gasto', 'primary-button', 'account-expense', id), button('+ Ingreso', 'outline-button', 'new-income', id), button('Devolución', 'outline-button', 'account-refund', id), button('Ajustar saldo', 'outline-button', 'new-adjustment', id), button('Transferir', 'outline-button', 'account-transfer', id));
  actions.append(button(account.archivedAt ? 'Reactivar cuenta' : 'Archivar cuenta', 'text-button', 'archive-account', id), button('Eliminar cuenta', 'text-button danger-button', 'delete-entity-account', id)); main.append(actions);
  main.append(el('div', 'section-heading', 'Movimientos de la cuenta'));
  const entries = accountEntries(state, id);
  if (!entries.length) main.append(empty('Sin movimientos', 'Los ingresos, gastos y transferencias de esta cuenta aparecerán aquí.'));
  else { const list = el('section', 'card list-card'); entries.forEach(item => list.append(entryRow(item))); main.append(list); }
}

function renderFund(id) {
  const fund = state.funds.find(item => item.id === id);
  if (!fund) { location.hash = '#fondos'; return; }
  const summary = fundSummary(state, id);
  main.append(pageHeader(fund.name, `Fondo en ${fund.currency}`, button('Editar fondo', 'outline-button', 'edit-fund', id)));
  const back = el('a', 'back-link', '← Todos los fondos'); back.href = '#fondos'; main.append(back);
  const hero = el('section', 'detail-hero card');
  hero.append(el('p', 'hero-label', 'DISPONIBLE'), amountElement('p', 'hero-value', summary.availableMinor, fund.currency));
  if (summary.availableMinor < 0) hero.append(el('p', 'deficit light', 'Déficit: revisá tus próximos gastos'));
  const stats = el('div', 'stat-grid');
  for (const [label, amount] of [['Asignado', summary.assignedMinor], ['Gasto bruto', summary.grossMinor], ['Devoluciones', summary.refundsMinor], ['Gasto neto', summary.netMinor]]) {
    const stat = el('div', 'stat'); stat.append(el('span', '', label), el('strong', '', money(amount, fund.currency))); stats.append(stat);
  }
  hero.append(stats); main.append(hero);
  const actions = el('div', 'action-bar');
  actions.append(button('+ Gasto', 'primary-button', 'new-expense', id), button('Añadir fondos', 'outline-button', 'new-topup', id), button('Retirar', 'outline-button', 'new-withdrawal', id), button('Devolución', 'outline-button', 'new-refund', id), button('Transferir', 'outline-button', 'fund-transfer', id), button(fund.archivedAt ? 'Reactivar fondo' : 'Archivar fondo', 'text-button', 'archive-fund', id), button('Eliminar fondo', 'text-button danger-button', 'delete-entity-fund', id));
  main.append(actions, el('div', 'section-heading', `Movimientos · ${summary.percent == null ? 'N/D' : `${summary.percent.toFixed(2)} %`} usado`));
  const entries = fundEntries(state, id);
  if (!entries.length) main.append(empty('Sin movimientos', 'Registrá un gasto o añadí fondos para empezar.'));
  else { const list = el('section', 'card list-card'); entries.forEach(item => list.append(entryRow(item))); main.append(list); }
}

function allEntries() {
  const items = [
    ...state.transactions.map(item => ({ ...item, kind: item.type, amountMinor: item.totalMinor, fundId: item.lines.length === 1 ? item.lines[0].fundId : null, categoryId: item.lines.length === 1 ? item.lines[0].categoryId : null })),
    ...state.allocationEvents.map(item => ({ ...item, kind: item.type })),
    ...state.transfers.map(item => ({ ...item, transferKind: item.kind, kind: 'transfer' })),
    ...state.debtEvents.map(item => { const debt = state.debts.find(entry => entry.id === item.debtId); return { ...item, kind: 'debtPayment', concept: debt.direction === 'owe' ? `Pago a ${debt.counterparty}` : `Cobro de ${debt.counterparty}`, currency: debt.currency, outgoing: debt.direction === 'owe' }; })
  ];
  return items.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}

function entryRow(item) {
  const fund = state.funds.find(entry => entry.id === item.fundId);
  const account = state.accounts.find(entry => entry.id === item.accountId);
  const category = state.categories.find(entry => entry.id === item.categoryId);
  const row = el('article', 'entry-row');
  const outgoing = ['expense', 'withdrawal', 'transferOut'].includes(item.kind) || item.outgoing || (item.kind === 'adjustment' && item.amountMinor < 0);
  const iconName = { expense: 'gasto', refund: 'gasto', income: 'ingreso', topUp: 'fondos', withdrawal: 'fondos', transfer: 'movimientos', transferOut: 'movimientos', transferIn: 'movimientos', debtPayment: 'planes' }[item.kind] || 'movimientos';
  const icon = el('span', `entry-icon ${item.kind}`); icon.append(kitIcon(iconName), el('span', 'entry-sign', item.kind.startsWith('transfer') ? '↔' : outgoing ? '−' : '+'));
  const middle = el('div', 'entry-main');
  let place = [fund?.name, account?.name, category?.name].filter(Boolean).join(' · ');
  if (item.kind.startsWith('transfer')) {
    const collection = item.transferKind === 'fund' ? state.funds : state.accounts;
    place = `${collection.find(entry => entry.id === item.fromId)?.name || 'Origen'} → ${collection.find(entry => entry.id === item.toId)?.name || 'Destino'}`;
  }
  const split = item.type === 'expense' && item.lines?.length > 1 ? ` · ${item.lines.length} líneas` : '';
  middle.append(el('strong', '', item.concept), el('small', '', `${typeLabel[item.kind]} · ${place}${split} · ${formatDate(item.date)}`));
  const prefix = item.kind === 'transfer' ? '' : outgoing ? '−' : '+';
  const amount = item.kind === 'adjustment' ? Math.abs(item.amountMinor) : item.amountMinor;
  row.append(icon, middle, el('span', `entry-amount ${outgoing ? 'outflow' : ''}`, `${prefix}${money(amount, item.currency || fund?.currency || account?.currency || defaultCurrency())}`));
  const actions = el('div', 'entry-actions');
  const lockedIncome = item.kind === 'income' && state.distributions.some(entry => entry.incomeId === item.id && !entry.reversedAt);
  if (lockedIncome) actions.append(button('Ver distribución', 'text-button', 'open-distribution'));
  if (item.kind !== 'debtPayment' && !item.occurrenceId && !item.distributionId && !lockedIncome) actions.append(button('Editar', 'icon-button', 'edit-entry', item.id));
  actions.append(button('Eliminar', 'icon-button danger-button', item.kind === 'debtPayment' ? 'delete-debt-payment' : 'delete-entry', item.id));
  row.append(actions); return row;
}

function renderTransactions() {
  main.append(pageHeader('Movimientos', 'Compras, ingresos y movimientos de tus fondos y cuentas.', button('Buscar en todo SALDO', 'outline-button', 'open-search')));
  const controls = el('section', 'filters card');
  const search = el('input'); search.type = 'search'; search.placeholder = 'Buscar concepto…'; search.setAttribute('aria-label', 'Buscar movimientos'); search.value = filter.query; search.id = 'search';
  const type = el('select'); type.id = 'type-filter'; type.setAttribute('aria-label', 'Filtrar por tipo');
  [['all', 'Todos los tipos'], ['expense', 'Gastos'], ['refund', 'Devoluciones'], ['income', 'Ingresos'], ['adjustment', 'Ajustes'], ['transfer', 'Transferencias'], ['topUp', 'Aportes'], ['withdrawal', 'Retiros'], ['debtPayment', 'Pagos de deuda']].forEach(([value, label]) => type.append(option(value, label))); type.value = filter.type;
  const fundSelect = el('select'); fundSelect.id = 'fund-filter'; fundSelect.setAttribute('aria-label', 'Filtrar por fondo'); fundSelect.append(option('all', 'Todos los fondos')); state.funds.forEach(fund => fundSelect.append(option(fund.id, fund.name))); fundSelect.value = filter.fund;
  const accountSelect = el('select'); accountSelect.id = 'account-filter'; accountSelect.setAttribute('aria-label', 'Filtrar por cuenta'); accountSelect.append(option('all', 'Todas las cuentas')); state.accounts.forEach(account => accountSelect.append(option(account.id, account.name))); accountSelect.value = filter.account;
  controls.append(search, type, fundSelect, accountSelect); main.append(controls);
  const list = el('section', 'card list-card'); list.id = 'transaction-list'; main.append(list); refreshTransactions();
}

function renderSearch() {
  main.append(pageHeader('Buscar en SALDO', 'Encontrá cuentas, fondos, metas, deudas, categorías y movimientos.'));
  const search = input('universalSearch', 'search'); search.id = 'universal-search'; search.placeholder = 'Escribí un nombre o concepto…'; search.value = universalQuery; search.setAttribute('aria-label', 'Búsqueda universal');
  const box = el('section', 'card search-box'); box.append(field('Buscar', search)); main.append(box);
  const list = el('section', 'card search-results'); list.id = 'universal-results'; main.append(list);
  refreshSearch();
}

function refreshSearch() {
  const list = document.querySelector('#universal-results'); if (!list) return;
  list.replaceChildren();
  if (!universalQuery.trim()) { list.append(el('p', 'muted', 'Escribí al menos una palabra para comenzar.')); return; }
  const results = searchAll(state, universalQuery);
  if (!results.length) { list.append(el('p', 'muted', 'No encontramos coincidencias. Probá otro nombre o concepto.')); return; }
  for (const item of results) {
    const link = el('a', 'search-result'); link.href = item.route;
    if (item.kind === 'Movimiento') link.addEventListener('click', () => { filter.query = item.title; });
    link.append(el('span', 'search-result-kind', item.kind), el('strong', '', item.title), el('small', '', item.detail)); list.append(link);
  }
  if (results.length === 80) list.append(el('p', 'muted', 'Se muestran las primeras 80 coincidencias. Afiná la búsqueda para ver otras.'));
}

function refreshTransactions() {
  const list = document.querySelector('#transaction-list'); if (!list) return;
  list.replaceChildren();
  const entries = allEntries().filter(item => {
    const fundMatch = item.kind === 'transfer' && item.transferKind === 'fund' ? [item.fromId, item.toId].includes(filter.fund) : item.lines?.some(line => line.fundId === filter.fund) || item.fundId === filter.fund;
    const accountMatch = item.kind === 'transfer' && item.transferKind === 'account' ? [item.fromId, item.toId].includes(filter.account) : item.accountId === filter.account;
    return (filter.type === 'all' || item.kind === filter.type) && (filter.fund === 'all' || fundMatch) && (filter.account === 'all' || accountMatch) && item.concept.toLocaleLowerCase('es').includes(filter.query.toLocaleLowerCase('es'));
  });
  if (!entries.length) list.append(el('p', 'no-results', 'No hay movimientos con estos filtros.'));
  else entries.forEach(item => list.append(entryRow(item)));
}

function categoryName(id) { return state.categories.find(item => item.id === id)?.name || 'Sin categoría'; }
function categoryBars(grossByCategory, netByCategory, currency) {
  const total = [...grossByCategory.values()].reduce((sum, value) => sum + BigInt(value), 0n);
  const box = el('section', 'card chart-card');
  const rows = [...grossByCategory.entries()].sort((a, b) => b[1] - a[1]);
  for (const [id, amount] of rows) {
    const row = el('div', 'category-bar-row');
    const label = el('div', 'bar-label'); label.append(el('strong', '', categoryName(id)), el('span', '', `${money(amount, currency)} bruto · ${money(netByCategory.get(id) || 0, currency)} neto`)); row.append(label);
    const track = el('div', 'progress-track'); const fill = el('div', 'progress-fill'); fill.style.width = `${total > 0n ? Number(BigInt(amount) * 10000n / total) / 100 : 0}%`; track.append(fill); row.append(track); box.append(row);
  }
  return box;
}

function renderReports() {
  main.append(pageHeader('Estadísticas', 'Gastos reales, sin sumar fondos ni límites entre sí.'));
  const currencies = [...new Set([defaultCurrency(), ...state.accounts.map(item => item.currency), ...state.funds.map(item => item.currency), ...state.transactions.map(item => item.currency)])];
  if (!currencies.includes(reportFilter.currency)) reportFilter.currency = currencies[0];
  const controls = el('section', 'filters card report-filters');
  const month = input('report-month', 'month'); month.id = 'report-month'; month.value = reportFilter.month; month.setAttribute('aria-label', 'Mes del reporte');
  const currency = select('report-currency', currencies.map(item => [item, item])); currency.id = 'report-currency'; currency.value = reportFilter.currency; currency.setAttribute('aria-label', 'Moneda del reporte');
  const account = select('report-account', [['all', 'Todas las cuentas'], ['none', 'Sin cuenta'], ...state.accounts.filter(item => item.currency === reportFilter.currency).map(item => [item.id, item.name])]); account.id = 'report-account'; if (![...account.options].some(item => item.value === reportFilter.account)) reportFilter.account = 'all'; account.value = reportFilter.account; account.setAttribute('aria-label', 'Cuenta del reporte');
  const category = select('report-category', [['all', 'Todas las categorías'], ...categoryChoices(true)]); category.id = 'report-category'; category.value = reportFilter.category; category.setAttribute('aria-label', 'Categoría del reporte');
  controls.append(month, currency, account, category); main.append(controls);
  let range;
  try { range = monthRange(reportFilter.month); } catch { reportFilter.month = todayLocal().slice(0, 7); range = monthRange(reportFilter.month); }
  const report = reportSummary(state, { currency: reportFilter.currency, ...range, accountId: reportFilter.account, categoryId: reportFilter.category });
  const cards = el('section', 'report-summary-grid');
  for (const [label, amount] of [['Gasto bruto', report.grossMinor], ['Devoluciones', report.refundsMinor], ['Gasto neto', report.netMinor]]) { const card = el('article', 'card report-stat'); card.append(el('span', '', label), amountElement('strong', '', amount, reportFilter.currency)); cards.append(card); }
  main.append(cards);
  const projected = linearProjection(report, todayLocal());
  main.append(el('p', 'muted report-note', projected == null ? 'Proyección no disponible: requiere al menos 7 días transcurridos y gastos en 2 días distintos del período actual.' : `Proyección lineal orientativa del gasto neto al cierre: ${money(projected, reportFilter.currency)}. No es un gasto registrado.`));
  const heading = el('div', 'section-heading', 'Distribución por categoría'); main.append(heading);
  if (!report.grossByCategory.size) main.append(empty('Sin gastos en este rango', 'Probá otro mes, cuenta o categoría.'));
  else {
    const total = BigInt(report.grossMinor), circumference = 2 * Math.PI * 72;
    const chart = el('section', 'card distribution');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 200 200'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Distribución del gasto bruto por categoría; valores detallados en la lista siguiente');
    const base = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); base.setAttribute('cx', '100'); base.setAttribute('cy', '100'); base.setAttribute('r', '72'); base.setAttribute('fill', 'none'); base.setAttribute('stroke', 'var(--ring-base)'); base.setAttribute('stroke-width', '24'); svg.append(base);
    let offset = 0; const palette = ['#2d8c68', '#d89a45', '#6f77bb', '#bb6f88', '#76aab0', '#a58c5a']; const percentages = distributionTenths(report.grossByCategory);
    const list = el('div', 'distribution-list');
    [...report.grossByCategory.entries()].sort((a, b) => b[1] - a[1]).forEach(([id, amount], index) => {
      const fraction = total ? Number(BigInt(amount) * 1000000n / total) / 1000000 : 0;
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      for (const [key, value] of Object.entries({ cx: '100', cy: '100', r: '72', fill: 'none', stroke: palette[index % palette.length], 'stroke-width': '24', 'stroke-dasharray': `${fraction * circumference} ${circumference}`, 'stroke-dashoffset': `${-offset * circumference}`, transform: 'rotate(-90 100 100)' })) circle.setAttribute(key, value);
      svg.append(circle); offset += fraction;
      const row = el('div', 'distribution-row'); const dot = el('span', 'legend-dot'); dot.style.background = palette[index % palette.length]; row.append(dot, el('span', '', categoryName(id)), el('strong', '', `${(percentages.get(id) / 10).toFixed(1)} %`), el('span', 'muted', `${money(amount, reportFilter.currency)} bruto · ${money(report.byCategory.get(id) || 0, reportFilter.currency)} neto`)); list.append(row);
    });
    chart.append(svg, list); main.append(chart);
  }
  main.append(el('h2', 'section-heading', 'Tendencia de seis meses'));
  const trend = el('section', 'card trend-card'); const rows = [];
  for (let offset = 5; offset >= 0; offset--) {
    const [year, mon] = reportFilter.month.split('-').map(Number); const date = new Date(Date.UTC(year, mon - 1 - offset, 1)); const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
    const item = reportSummary(state, { currency: reportFilter.currency, ...monthRange(key), accountId: reportFilter.account, categoryId: reportFilter.category }); rows.push([key, item.netMinor]);
  }
  const max = Math.max(1, ...rows.map(item => Math.max(0, item[1])));
  for (const [key, value] of rows) { const row = el('div', 'trend-row'); row.append(el('span', '', key), el('div', 'trend-track')); const bar = el('div', 'trend-fill'); bar.style.width = `${Math.max(0, value) / max * 100}%`; row.lastChild.append(bar); row.append(el('strong', '', money(value, reportFilter.currency))); trend.append(row); }
  trend.append(el('p', 'muted', 'Cada fila indica el gasto neto del mes. Los reembolsos se atribuyen a su fecha efectiva.')); main.append(trend);
}

const GUIDE_STEPS = [
  ['1', 'Creá una cuenta si querés ver el saldo real', 'Una cuenta representa efectivo o dinero en el banco. Ingresos y gastos vinculados cambian ese saldo. Podés usar SALDO sin crearla.', '#cuentas', 'Abrir cuentas'],
  ['2', 'Reservá una cantidad en un fondo', 'Un fondo organiza el propósito del dinero: comida, vivienda o viaje. Añadirle fondos no crea un ingreso bancario ni mueve dinero entre cuentas.', '#fondos', 'Abrir presupuestos'],
  ['3', 'Registrá un gasto una sola vez', 'Elegí un fondo y, si corresponde, una cuenta. El pago reduce el saldo real de la cuenta y el disponible virtual del fondo. Es el mismo gasto visto desde dos lugares.', '#movimientos', 'Ver movimientos'],
  ['4', 'Distribuí un ingreso después de cobrarlo', 'Primero registrá el ingreso en la cuenta. Luego asigná porcentajes a fondos o metas independientes de la misma moneda. La cuenta conserva su saldo; SALDO solo organiza la cantidad.', '#distribucion', 'Ver distribución'],
  ['5', 'Seguí metas y vencimientos', 'Una meta puede mostrar el progreso de un fondo existente o tener aportes virtuales propios. Una recurrencia no se cuenta como gasto hasta que confirmés el vencimiento.', '#planes', 'Abrir planificación'],
  ['6', 'Guardá un respaldo fuera del navegador', 'Descargá un JSON desde Más y conserválo en un lugar privado. Para cambiar de navegador u origen, importá ese JSON y revisá los saldos. El archivo no está cifrado.', '#mas', 'Ir a respaldos']
];

function renderGuide() {
  main.append(pageHeader('Empezar con SALDO', 'Un recorrido breve para entender dónde está tu dinero y cómo organizarlo.'));
  main.append(illustration('ahorro-fondos', 'Frasco con monedas y una planta.'));
  const back = el('a', 'back-link', '← Más'); back.href = '#mas'; main.append(back);
  const list = el('div', 'guide-grid');
  for (const [number, title, description, href, linkText] of GUIDE_STEPS) {
    const card = el('section', 'card guide-card');
    card.append(el('span', 'guide-number', number), el('h2', '', title), el('p', 'muted', description));
    const link = el('a', 'text-button strong', `${linkText} →`); link.href = href; card.append(link); list.append(card);
  }
  list.children[0]?.prepend(editorialIllustration('cuentas-reales', 'Billetera, tarjeta, efectivo y libro contable.'));
  list.children[1]?.prepend(editorialIllustration('primeros-pasos', 'Escalones con billetera, ahorro, lista de tareas y bandera.'));
  list.children[2]?.prepend(illustration('gastos-control', 'Cuaderno financiero, calculadora y pluma.'));
  list.children[3]?.prepend(editorialIllustration('distribucion-ingresos', 'Monedas que se distribuyen por varios canales hacia recipientes.'));
  list.children[4]?.prepend(illustration('metas-planes', 'Escalones de piedra conducen a una bandera dorada.'));
  list.children[5]?.prepend(editorialIllustration('respaldo-recuperacion', 'Archivador con documentos y flechas de copia y recuperación.'));
  main.append(list);
  const ending = el('div', 'guide-ending');
  ending.append(el('p', 'muted account-note', 'Podés recorrer la guía cuando quieras. No altera tus datos ni requiere completar pasos.'));
  const compassLink = el('a', 'outline-button guide-compass-link', 'Abrir Brújula financiera'); compassLink.href = '#brujula'; ending.append(compassLink); main.append(ending);
}

function renderMore() {
  main.append(pageHeader('Más', 'Personalizá la experiencia y cuidá tus datos.'));
  const guide = el('section', 'card settings-card'); const guideTitle = el('h2', 'kit-heading'); guideTitle.append(kitIcon('brujula'), 'Primeros pasos'); guide.append(guideTitle, el('p', 'muted', 'Entendé cuentas, fondos, gastos, distribución y respaldos con ejemplos breves.'), illustration('ahorro-fondos', 'Frasco con monedas y una planta.'), button('Abrir guía de SALDO', 'outline-button', 'open-guide'));
  const compassLink = el('a', 'text-button strong guide-compass-link', 'Explorar Brújula financiera →'); compassLink.href = '#brujula'; guide.append(compassLink); main.append(guide);
  const privacy = el('section', 'card settings-card');
  privacy.append(el('h2', '', 'Privacidad visual'), editorialIllustration('privacidad-visual', 'Tarjetas con cantidades ocultas y un símbolo de ojo tachado.'), el('p', 'muted', 'Ocultá las cantidades en resúmenes, movimientos y reportes cuando alguien pueda ver tu pantalla. Los campos de edición muestran sus valores al abrirlos. Se restablece al volver a abrir SALDO. Este modo no cifra ni protege los datos guardados o exportados.'), editorialFacts('Oculta importes solo en pantalla.', 'No cifra los datos guardados ni exportados.'));
  privacy.classList.add('privacy-card');
  const privacyAction = button('', 'privacy-toggle', 'toggle-privacy');
  privacyAction.setAttribute('aria-label', privacyHidden ? 'Mostrar cantidades' : 'Ocultar cantidades');
  privacyAction.setAttribute('title', privacyAction.getAttribute('aria-label'));
  privacyAction.setAttribute('aria-pressed', String(privacyHidden));
  privacyAction.append(el('span', 'privacy-eye'));
  privacyAction.querySelector('.privacy-eye').setAttribute('aria-hidden', 'true');
  privacy.append(privacyAction);
  main.append(privacy);
  const view = el('section', 'card settings-card'); view.append(el('h2', '', 'Modo de uso'), el('p', 'muted', state.preferences.viewMode === 'advanced' ? 'Modo avanzado: límites recurrentes, estadísticas y categorías anidadas.' : 'Modo simple: fondos y movimientos claros. Podés activar las herramientas avanzadas cuando las necesités.'));
  view.append(illustration('brujula-financiera', 'Brújula sobre un mapa, con montañas al fondo.'), editorialFacts('Modo simple: fondos y movimientos.', 'Modo avanzado: límites, estadísticas y categorías anidadas.'), button(state.preferences.viewMode === 'advanced' ? 'Usar modo simple' : 'Activar modo avanzado', 'outline-button', 'toggle-view'));
  if (state.preferences.viewMode === 'advanced') { const links = el('div', 'settings-actions'); links.append(button('Ver estadísticas', 'text-button strong', 'open-reports'), button('Ver límites', 'text-button strong', 'open-limits')); view.append(links); }
  main.append(view);
  const accounts = el('section', 'card settings-card'); accounts.append(el('h2', '', 'Cuentas reales'), editorialIllustration('cuentas-reales', 'Billetera, tarjeta, efectivo y libro contable.'), el('p', 'muted', 'La cuenta muestra dónde está tu dinero (banco o efectivo). Los fondos muestran cuánto reservaste para cada propósito. Un gasto puede afectar ambos, sin duplicarse.'), editorialFacts('La cuenta representa dinero real.', 'Un gasto vinculado puede afectar cuenta y fondo una sola vez.'), button('Abrir cuentas', 'outline-button', 'open-accounts')); main.append(accounts);
  const planning = el('section', 'card settings-card'); planning.append(el('h2', '', 'Planificación'), editorialIllustration('planificacion', 'Escalera hacia una meta y mapa de etapas.'), el('p', 'muted', 'Seguí metas, deudas y vencimientos sin confundirlos con dinero ya gastado.'), editorialFacts('Reuní metas, deudas y vencimientos.', 'Un vencimiento pendiente no cuenta como gasto.'), button('Abrir planificación', 'outline-button', 'open-plans')); main.append(planning);
  const distribution = el('section', 'card settings-card'); distribution.append(el('h2', '', 'Distribución de ingresos'), editorialIllustration('distribucion-ingresos', 'Monedas que se distribuyen por varios canales hacia recipientes.'), el('p', 'muted', 'Después de registrar un ingreso en una cuenta, elegí qué parte querés reservar en cada fondo o meta. El saldo de la cuenta no cambia al organizarlo.'), editorialFacts('Primero registrá el ingreso.', 'Distribuirlo no cambia el saldo de la cuenta.'), button('Abrir distribución', 'outline-button', 'open-distribution')); main.append(distribution);
  const card = el('section', 'card settings-card');
  card.append(el('h2', '', 'Categorías'), editorialIllustration('categorias', 'Objetos cotidianos agrupados por vivienda, alimentación, transporte, salud y ocio.'));
  const description = el('p', 'muted', 'Clasificá tus gastos y encontralos más fácilmente.'); card.append(description, editorialFacts('Organizá gastos por categoría.', 'Editá o archivá categorías existentes.'));
  const list = el('div', 'category-list');
  categoryChoices(true).forEach(([id, label, depth]) => { const category = state.categories.find(item => item.id === id); const item = el('div', 'category-item'); item.style.paddingLeft = `${Math.min(depth, 4) * 18}px`; const dot = el('span', 'fund-dot'); dot.style.background = category.color; item.append(dot, el('span', '', label), button('Editar', 'text-button', 'edit-category', id), button(category.archivedAt ? 'Reactivar' : 'Archivar', 'text-button', 'archive-category', id), button('Eliminar', 'text-button danger-button', 'delete-entity-category', id)); list.append(item); });
  card.append(list, button('+ Nueva categoría', 'outline-button', 'new-category'));
  main.append(card);
  const save = el('section', 'card settings-card');
  save.append(el('h2', '', 'Guardado'), el('p', 'local-save-state', conflict ? 'Revisá el conflicto de guardado' : draft ? 'Borrador pendiente de confirmar' : 'Guardado en este dispositivo'), editorialIllustration('guardado-local', 'Teléfono con carpeta confirmada y documentos almacenados.'));
  const modeSelect = select('mode', [['automatic', 'Automático'], ['manual', 'Manual']]); modeSelect.id = 'mode-select'; modeSelect.value = mode;
  save.append(field('Modo de guardado', modeSelect), el('p', 'muted', mode === 'manual' ? 'Cada cambio queda como borrador recuperable en este navegador hasta que elijas Guardar ahora.' : 'Cada operación confirmada se guarda de inmediato en este navegador.'));
  save.append(editorialFacts('Automático guarda operaciones confirmadas.', 'Manual conserva un borrador hasta que elijas guardar.'));
  if (draft && !recoveryChoice && !conflict) { const row = el('div', 'settings-actions'); row.append(button('Guardar ahora', 'primary-button', 'save-now'), button('Descartar borrador', 'outline-button', 'discard-draft')); save.append(row); }
  main.append(save);
  const appearance = el('section', 'card settings-card'); appearance.append(el('h2', '', 'Apariencia'), editorialIllustration('apariencia', 'Muestras de color y escenas de día y noche.'));
  const theme = select('theme', [['ec', 'Editorial claro'], ['hc', 'Horizonte claro'], ['ed', 'Editorial oscuro'], ['hd', 'Horizonte oscuro'], ['system', 'Seguir sistema (familia anterior)']]); theme.id = 'theme-select'; theme.value = appearanceForPicker(state.preferences.theme, state.preferences.accent, matchMedia('(prefers-color-scheme: dark)').matches);
  appearance.append(field('Apariencia', theme), el('p', 'muted', 'Al elegir una apariencia verás sus colores de inmediato. Aplicar guarda la elección en este navegador.'), button('Aplicar apariencia', 'outline-button', 'apply-theme'));
  appearance.append(editorialFacts('Elegí entre cuatro apariencias oficiales.', 'Aplicar guarda la elección en este navegador.'));
  if (['light', 'dark', 'system'].includes(state.preferences.theme)) appearance.append(el('p', 'muted', 'La preferencia anterior y su acento permanecen en tus datos hasta que elijas guardar una apariencia oficial.'));
  main.append(appearance);
  const currencyCard = el('section', 'card settings-card'); currencyCard.append(el('h2', '', 'Moneda predeterminada'));
  const currencySelect = select('defaultCurrency', CURRENCY_CHOICES); currencySelect.id = 'default-currency-select'; currencySelect.value = defaultCurrency();
  currencyCard.append(field('Moneda para nuevos registros', currencySelect), el('p', 'muted', 'Se preselecciona en formularios nuevos y en Brújula si aún no guardaste un escenario. No convierte ni cambia fondos, cuentas o movimientos existentes.'), button('Aplicar moneda', 'outline-button', 'apply-default-currency'));
  main.append(currencyCard);
  const backup = el('section', 'card settings-card backup-card'); const backupTitle = el('h2', 'kit-heading'); backupTitle.append(kitIcon('respaldo'), 'Respaldo y recuperación'); backup.append(backupTitle, editorialIllustration('respaldo-recuperacion', 'Archivador con documentos y flechas de copia y recuperación.'), el('p', 'muted', 'El JSON conserva todos los datos. El CSV permite consultar o importar ingresos y gastos simples; no restaura todo SALDO. Los archivos no están cifrados.'), editorialFacts('JSON conserva el conjunto completo.', 'CSV cubre movimientos simples y no restaura todo SALDO.'));
  const statusList = el('ul', 'backup-status-list');
  for (const text of [`Local confirmado: versión ${committed.revision}, guardada en este dispositivo.`, draft ? 'Borrador pendiente: exportalo o confirmalo antes de restaurar.' : 'Borrador: ninguno pendiente.', `Archivo vinculado: ${fileHandle ? fileStatus : 'no vinculado; descargar JSON no crea un vínculo.'}`, `${driveSettings.queue.length} ${driveSettings.queue.length === 1 ? 'copia pendiente' : 'copias pendientes'} de Drive; ${driveSettings.confirmed ? 'hay una versión remota confirmada' : 'sin versión remota confirmada en este dispositivo'}.`]) statusList.append(el('li', '', text));
  backup.append(el('h3', '', 'Estado de tus copias'), statusList);
  const actions = el('div', 'settings-actions');
  actions.append(button('Descargar JSON', 'outline-button', 'export-json'), button('Descargar CSV', 'outline-button', 'export-csv'), button('Guardar en archivo', 'outline-button', 'save-file'), button('Importar JSON', 'outline-button', 'import-json'), button('Importar CSV', 'outline-button', 'import-csv'));
  if (previousImportAvailable) actions.append(button('Restaurar copia previa', 'text-button', 'restore-before-import'));
  if (migrationRecovery) actions.append(button(migrationRecovery === 'before-v6' ? 'Revisar copia anterior a 4B' : migrationRecovery === 'before-v5' ? 'Revisar copia anterior a 4A' : 'Revisar copia anterior a 2B', 'text-button', 'restore-migration'));
  if (draft) actions.append(button('Exportar borrador', 'outline-button', 'export-draft'));
  if (undoAvailable && !draft) actions.append(button('Deshacer último cambio', 'text-button', 'undo'));
  backup.append(actions, el('p', 'file-state', `Archivo local: ${fileStatus}`));
  if (fileHandle) backup.append(button('Desvincular archivo', 'text-button', 'unlink-file'));
  const persist = button('Solicitar almacenamiento persistente', 'text-button', 'persist-storage');
  backup.append(persist, el('p', 'muted', 'Borrar los datos de este sitio o cambiar de navegador puede quitar acceso a la copia local. Conservá un respaldo JSON.'));
  main.append(backup);
  const drive = el('section', 'drive-subsection'); drive.append(el('h3', '', 'Respaldo opcional en Google Drive'));
  drive.append(el('p', 'muted', 'Se envían solo versiones confirmadas. Los archivos contienen tus finanzas sin cifrar. SALDO no guarda la sesión de Google y nunca elimina copias remotas.'));
  drive.append(editorialFacts('Solo se envían versiones confirmadas.', 'Los archivos remotos no están cifrados.'));
  const client = input('driveClientId', 'text', false); client.id = 'drive-client-id'; client.value = driveSettings.clientId; client.placeholder = 'ID de cliente OAuth web'; client.autocomplete = 'off'; client.spellcheck = false;
  drive.append(field('ID de cliente OAuth', client));
  const controls = el('div', 'settings-actions');
  controls.append(button(driveSettings.enabled ? 'Actualizar configuración' : 'Activar respaldo', 'outline-button', 'drive-configure'));
  if (driveSettings.enabled) {
    controls.append(button('Pausar respaldo', 'text-button', 'drive-pause'));
    if (!activeDriveToken()) {
      controls.append(button(driveReady ? 'Conectar Google' : 'Preparar conexión', 'primary-button', driveReady ? 'drive-connect' : 'drive-prepare'));
    } else controls.append(button('Revisar Drive', 'outline-button', 'drive-refresh'), button('Cerrar conexión', 'text-button', 'drive-disconnect'));
  }
  drive.append(controls);
  const local = driveSettings.queue.length;
  const confirmed = driveSettings.confirmed;
  drive.append(el('p', `drive-state ${local ? 'pending' : ''}`, local ? `${local} ${local === 1 ? 'versión pendiente' : 'versiones pendientes'} de Drive. La copia local está guardada.` : confirmed ? 'Todas las versiones pendientes fueron confirmadas.' : 'Drive aún no tiene una copia confirmada desde este dispositivo.'));
  if (confirmed) drive.append(el('p', 'muted', `Última confirmación remota: ${new Date(confirmed.at).toLocaleString('es-CR')} · versión ${confirmed.snapshotId.slice(0, 8)}.`));
  if (!activeDriveToken() && driveSettings.enabled) drive.append(el('p', 'muted', 'La conexión requiere un gesto por sesión. Abrí SALDO desde localhost o HTTPS y reconectá para enviar pendientes.'));
  if (driveIssue) drive.append(el('p', 'drive-issue', driveIssue));
  if (driveDivergence) {
    const warning = el('div', 'drive-conflict'); warning.append(el('strong', '', 'Versiones distintas detectadas'), el('p', '', `La versión local y la de Drive no comparten una relación directa (${driveDivergence.relation}). Revisá una copia remota o conservá la versión local como otra copia independiente.`));
    warning.append(button('Subir mi versión también', 'outline-button', 'drive-keep-local'));
    drive.append(warning);
  }
  if (driveFiles.length && activeDriveToken()) {
    drive.append(el('h3', 'drive-list-title', 'Copias disponibles en Drive'));
    const list = el('div', 'drive-list');
    for (const file of driveFiles) {
      const item = el('article', 'drive-item'); const info = el('div');
      info.append(el('strong', '', `Versión ${file.appProperties.snapshotId.slice(0, 8)}`), el('small', '', `${new Date(file.createdTime).toLocaleString('es-CR')} · conjunto ${file.appProperties.datasetId.slice(0, 8)} · ${classifyRemote(committed, driveFileSnapshot(file))}`));
      const actions = el('div', 'settings-actions'); actions.append(button('Revisar', 'text-button', 'drive-preview', file.id), button('Descargar', 'text-button', 'drive-download', file.id));
      item.append(info, actions); list.append(item);
    }
    drive.append(list);
  }
  backup.append(drive);
  const reset = el('section', 'card settings-card danger-zone'); reset.append(el('h2', '', 'Borrar datos de este dispositivo'), el('p', 'muted', 'Elimina los datos, borradores, configuraciones y copias pendientes guardadas en este navegador. No borra los JSON descargados, archivos vinculados ni copias ya subidas a Drive.')); reset.append(button('Borrar datos locales…', 'outline-button danger-button', 'open-reset')); main.append(reset);
  const info = el('section', 'card info-card'); info.append(el('h2', '', 'Tus datos'), editorialIllustration('guardado-local', 'Teléfono con carpeta confirmada y documentos almacenados.'), el('p', '', 'El guardado local funciona sin conexión. Conservá un respaldo JSON si querés recuperar todos tus datos en otro navegador.'), editorialFacts('Los datos locales funcionan sin conexión.', 'Conservá un JSON para recuperar todo en otro navegador.')); main.append(info);
  const brand = el('section', 'more-brand');
  const artwork = el('div', 'more-brand-art'); artwork.setAttribute('role', 'img'); artwork.setAttribute('aria-label', 'saldo.');
  for (const theme of ['ec', 'hc', 'ed', 'hd']) {
    const image = el('img', `brand-logo-${theme}`); image.src = `assets/saldo/marca/logo-vertical-${theme}.svg?v=3`;
    image.alt = ''; image.width = 300; image.height = 290; artwork.append(image);
  }
  const lockup = el('div', 'more-brand-lockup');
  lockup.append(artwork, el('p', '', 'Tu dinero, con claridad.'), el('p', 'more-credit', 'Created by Ramiro Cruz Arcia'));
  brand.append(lockup);
  main.append(brand);
}

function renderNotices() {
  if (recoveryChoice && draft) {
    const notice = el('section', 'notice card'); notice.append(el('strong', '', 'Borrador recuperable'), el('p', '', 'Hay cambios sin confirmar guardados en este navegador. Elegí recuperarlos o descartarlos antes de editar.'));
    const actions = el('div', 'settings-actions'); actions.append(button('Recuperar borrador', 'primary-button', 'recover-draft'), button('Descartar borrador', 'outline-button', 'discard-draft'), button('Exportar borrador', 'text-button', 'export-draft')); notice.append(actions); main.append(notice);
  } else if (draft && !conflict) {
    const notice = el('section', 'notice card'); notice.append(el('strong', '', 'Cambios pendientes de confirmar'), el('p', '', 'El borrador ya está guardado en este navegador. El respaldo del estado confirmado no incluye estos cambios.'));
    const actions = el('div', 'settings-actions'); actions.append(button('Guardar ahora', 'primary-button', 'save-now'), button('Descartar', 'outline-button', 'discard-draft')); notice.append(actions); main.append(notice);
  }
  if (conflict) {
    const notice = el('section', 'notice danger-notice card'); notice.append(el('strong', '', 'Otra pestaña cambió los datos'), el('p', '', 'Para proteger ambas versiones, SALDO detuvo el guardado de esta pestaña. Exportá el borrador si lo necesitás y recargá.'));
    const actions = el('div', 'settings-actions'); if (draft) actions.append(button('Exportar borrador', 'outline-button', 'export-draft')); actions.append(button('Recargar', 'primary-button', 'reload')); notice.append(actions); main.append(notice);
  }
  if (pendingUpdate) {
    const notice = el('section', 'notice card'); notice.append(el('strong', '', 'Actualización disponible'), el('p', '', draft ? 'Guardá o descartá el borrador antes de actualizar la app.' : 'Podés aplicar la versión nueva cuando te convenga.'));
    const action = button('Actualizar app', 'outline-button', 'activate-update'); action.disabled = !!draft || recoveryChoice; notice.append(action); main.append(notice);
  }
}

function render() {
  if (!state) return;
  updateTheme();
  aldo?.destroy(); aldo = null;
  const privacyToggle = document.querySelector('.sidebar .privacy-toggle');
  const privacyLabel = privacyHidden ? 'Mostrar cantidades' : 'Ocultar cantidades';
  privacyToggle.setAttribute('aria-label', privacyLabel);
  privacyToggle.setAttribute('title', privacyLabel);
  privacyToggle.setAttribute('aria-pressed', String(privacyHidden));
  main.replaceChildren();
  renderNotices();
  const current = route();
  main.dataset.route = current;
  document.querySelectorAll('[data-nav]').forEach(link => { let active = (current.startsWith('fondo/') || current.startsWith('limite/')) ? 'fondos' : (current.startsWith('meta/') || current.startsWith('deuda/') || current === 'planes') ? 'planes' : (current === 'buscar' ? 'movimientos' : (current.startsWith('cuenta/') || ['cuentas', 'estadisticas', 'distribucion', 'guia', 'brujula'].includes(current)) ? 'mas' : current); if (active === 'planes' && link.closest('.bottom-nav')) active = 'mas'; link.classList.toggle('active', link.dataset.nav === active); if (link.dataset.nav === active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current'); });
  if (current === 'inicio') renderHome();
  else if (current === 'registrar') renderRegister();
  else if (current === 'fondos') renderFunds();
  else if (current.startsWith('fondo/')) renderFund(current.slice(6));
  else if (current.startsWith('limite/')) renderLimit(current.slice(7));
  else if (current === 'cuentas') renderAccounts();
  else if (current.startsWith('cuenta/')) renderAccount(current.slice(7));
  else if (current === 'movimientos') renderTransactions();
  else if (current === 'buscar') renderSearch();
  else if (current === 'estadisticas') renderReports();
  else if (current === 'planes') renderPlans();
  else if (current === 'distribucion') renderDistribution();
  else if (current === 'guia') renderGuide();
  else if (current === 'brujula') {
    mountCompass(main, { privacyHidden, createDestinations: createCompassDestinations, defaultCurrency: defaultCurrency(), startAtIntro: compassLearningRequested });
    compassLearningRequested = false;
  }
  else if (current.startsWith('meta/')) renderGoal(current.slice(5));
  else if (current.startsWith('deuda/')) renderDebt(current.slice(6));
  else if (current === 'mas') renderMore();
  else location.hash = '#inicio';
  const host = main.querySelector('.aldo-host'); if (host) { aldo = mountAldo(host); if (aldoFeedback?.until > Date.now()) aldo.play(aldoFeedback.name); }
}

function field(label, input) {
  const wrapper = el('label', 'form-field');
  const control = input.type === 'date' ? el('span', 'date-input-shell') : null;
  if (control) control.append(input);
  wrapper.append(el('span', '', label), control || input);
  return wrapper;
}
function input(name, type = 'text', required = true) { const node = el('input'); node.name = name; node.type = type; node.required = required; if (type === 'number') { node.min = '0'; node.step = '0.01'; } return node; }
function select(name, choices) { const node = el('select'); node.name = name; node.required = true; choices.forEach(([value, label]) => node.append(option(value, label))); return node; }
function formShell(title, guidance = '') {
  form.replaceChildren(); form.append(el('h2', '', title)); form.querySelector('h2').id = 'dialog-title';
  if (guidance) form.append(el('p', 'form-intro', guidance));
  const fields = el('div', 'form-fields'); form.append(fields);
  const error = el('p', 'form-error'); error.id = 'form-error'; error.setAttribute('role', 'alert'); form.append(error);
  const actions = el('div', 'form-actions'); const cancel = el('button', 'outline-button', 'Cancelar'); cancel.type = 'button'; cancel.addEventListener('click', () => dialog.close()); const submit = el('button', 'primary-button', 'Guardar'); submit.type = 'submit'; actions.append(cancel, submit); form.append(actions);
  return fields;
}
function showDialog() { lastFocus = document.activeElement; dialog.showModal(); form.querySelector('input,select')?.focus(); }
function setValue(name, value) { const node = form.elements.namedItem(name); if (node) node.value = value ?? ''; }
function fillFundOptions(node, currency, selected) {
  node.replaceChildren(option('', 'Sin fondo')); state.funds.filter(fund => fund.currency === currency && (!fund.archivedAt || fund.id === selected)).forEach(fund => node.append(option(fund.id, fund.name)));
  if (selected && [...node.options].some(item => item.value === selected)) node.value = selected;
}
function fillRefundOptions(node, fundId, selected) {
  node.replaceChildren(); node.append(option('', 'Elegí el gasto original'));
  for (const item of state.transactions.filter(item => item.type === 'expense')) {
    for (const line of item.lines.filter(line => (line.fundId || '') === (fundId || ''))) {
      const refunded = sumMinor(state.transactions.filter(refund => refund.type === 'refund' && refund.lines[0].refundOfLineId === line.id).map(refund => refund.totalMinor));
      const remaining = line.amountMinor - refunded;
      if (remaining > 0 || line.id === selected) node.append(option(line.id, `${line.concept || item.concept} · ${money(remaining, item.currency)} pendiente`));
    }
  }
  node.value = selected || '';
}
function fillAccountOptions(node, currency, selected) {
  node.replaceChildren(option('', 'Sin cuenta'));
  state.accounts.filter(account => account.currency === currency && (!account.archivedAt || account.id === selected)).forEach(account => node.append(option(account.id, account.name)));
  if (selected && [...node.options].some(item => item.value === selected)) node.value = selected;
}

function openFund(item) {
  const fields = formShell(item ? 'Editar fondo' : 'Crear fondo', 'Definí un nombre, monto inicial y moneda. Revisá los datos antes de guardar.'); form.dataset.kind = 'fund'; form.dataset.id = item?.id || '';
  const name = input('name'); name.maxLength = 100; fields.append(field('Nombre', name));
  const amount = input('amount', 'text'); amount.inputMode = 'decimal'; fields.append(field('Monto inicial', amount));
  const currency = select('currency', CURRENCY_CHOICES); currency.value = item?.currency || defaultCurrency(); fields.append(field('Moneda', currency));
  const icon = select('icon', [['wallet', 'Billetera'], ['home', 'Casa'], ['travel', 'Viaje'], ['heart', 'Bienestar']]); fields.append(field('Icono', icon));
  const color = input('color', 'color'); color.value = '#cdebdc'; fields.append(field('Color', color));
  if (item) { setValue('name', item.name); setValue('amount', minorToInput(item.initialMinor, item.currency)); setValue('currency', item.currency); setValue('icon', item.icon); setValue('color', item.color); }
  showDialog();
}

function openCategory(item) {
  const fields = formShell(item ? 'Editar categoría' : 'Nueva categoría'); form.dataset.kind = 'category'; form.dataset.id = item?.id || '';
  const name = input('name'); name.maxLength = 100; fields.append(field('Nombre', name));
  const excluded = new Set(item ? [item.id] : []);
  let changed = true;
  while (changed) { changed = false; for (const category of state.categories) if (category.parentId && excluded.has(category.parentId) && !excluded.has(category.id)) { excluded.add(category.id); changed = true; } }
  const parent = select('parentId', [['', 'Categoría principal'], ...categoryChoices().filter(([id]) => !excluded.has(id))]); parent.value = item?.parentId || ''; fields.append(field('Dentro de', parent));
  const color = input('color', 'color'); color.value = '#e5dff6'; fields.append(field('Color', color));
  if (item) { setValue('name', item.name); setValue('color', item.color); }
  showDialog();
}

function checkboxGroup(title, name, choices, selected) {
  const group = el('fieldset', 'choice-group'); group.append(el('legend', '', title));
  if (!choices.length) group.append(el('p', 'muted', 'No hay opciones disponibles.'));
  for (const [id, label] of choices) { const wrap = el('label', 'choice-item'); const box = input(name, 'checkbox', false); box.value = id; box.checked = selected.includes(id); wrap.append(box, el('span', '', label)); group.append(wrap); }
  return group;
}

function openLimit(item) {
  const fields = formShell(item ? 'Editar próximos períodos' : 'Nuevo límite'); form.dataset.kind = 'limit'; form.dataset.id = item?.id || '';
  const rule = item?.pendingRule || item;
  const name = input('name'); name.maxLength = 100; name.value = item?.name || ''; fields.append(field('Nombre', name));
  const currency = select('currency', CURRENCY_CHOICES); currency.value = item?.currency || defaultCurrency(); currency.disabled = !!item; fields.append(field('Moneda', currency));
  const amount = input('amount', 'text'); amount.inputMode = 'decimal'; amount.placeholder = '0,00'; amount.value = rule ? minorToInput(rule.defaultMinor, item.currency) : ''; fields.append(field('Monto por período', amount));
  const frequency = select('frequency', [['weekly', 'Cada semana'], ['monthly', 'Cada mes'], ['yearly', 'Cada año']]); frequency.value = item?.frequency || 'monthly'; frequency.disabled = !!item; fields.append(field('Frecuencia', frequency));
  const start = input('startDate', 'date'); start.value = item?.startDate || todayLocal(); start.disabled = !!item; fields.append(field('Inicio y día ancla', start));
  const rollover = select('rollover', [['none', 'No arrastrar'], ['surplus', 'Arrastrar sobrante'], ['all', 'Arrastrar sobrante y déficit']]); rollover.value = rule?.rollover || 'none'; fields.append(field('Al cambiar de período', rollover));
  fields.append(el('p', 'muted', 'Sin selección de categorías o cuentas, se incluyen todas. Las categorías incluyen sus subcategorías. Una compra puede contar en varios límites, pero se registra una sola vez.'));
  fields.append(checkboxGroup('Categorías', 'limitCategory', categoryChoices(!!item).map(([id, label]) => [id, label]), rule?.categoryIds || []));
  fields.append(checkboxGroup('Cuentas', 'limitAccount', state.accounts.filter(account => account.currency === currency.value && (!account.archivedAt || rule?.accountIds.includes(account.id))).map(account => [account.id, `${account.name}${account.archivedAt ? ' (archivada)' : ''}`]), rule?.accountIds || []));
  if (item) fields.append(el('p', 'impact-preview', 'Los cambios de cantidad, filtros y arrastre comenzarán en el próximo período. Para corregir uno anterior, usá el historial.'));
  currency.addEventListener('change', () => { const old = fields.querySelector('.choice-group:last-of-type'); old?.replaceWith(checkboxGroup('Cuentas', 'limitAccount', state.accounts.filter(account => account.currency === currency.value && !account.archivedAt).map(account => [account.id, account.name]), [])); });
  showDialog();
}

function openPeriodCorrection(period) {
  const limit = state.limits.find(item => item.id === period.limitId);
  const fields = formShell('Corregir base histórica'); form.dataset.kind = 'period-correction'; form.dataset.id = limit.id; form.dataset.periodId = period.id;
  fields.append(el('p', 'muted', `${limit.name} · ${formatDate(period.start)} al ${formatDate(addDays(period.endExclusive, -1))}. La corrección recalculará el arrastre de períodos posteriores y quedará en auditoría.`));
  const amount = input('amount', 'text'); amount.inputMode = 'decimal'; amount.value = minorToInput(period.baseMinor, limit.currency); fields.append(field('Nueva base del período', amount));
  const impact = el('p', 'impact-preview'); impact.id = 'correction-impact'; fields.append(impact);
  const update = () => { try { const baseMinor = parseMoney(amount.value, limit.currency); const preview = mutate(state, { action: 'limit.correctPeriod', id: limit.id, periodId: period.id, baseMinor }); const later = preview.periods.filter(item => item.limitId === limit.id && item.start > period.start); const affected = later.filter(item => item.carryMinor !== state.periods.find(old => old.id === item.id)?.carryMinor).length; impact.textContent = `Impacto: ${affected} período${affected === 1 ? '' : 's'} posterior${affected === 1 ? '' : 'es'} con arrastre modificado.`; } catch (error) { impact.textContent = error.message; } };
  amount.addEventListener('input', update); update(); form.querySelector('button[type="submit"]').textContent = 'Aplicar corrección'; showDialog();
}

function openAccount(item) {
  const fields = formShell(item ? 'Editar cuenta' : 'Crear cuenta', 'Elegí el tipo y la moneda de la cuenta; comprobá el saldo inicial antes de guardar.'); form.dataset.kind = 'account'; form.dataset.id = item?.id || '';
  const name = input('name'); name.maxLength = 100; fields.append(field('Nombre', name));
  const type = select('accountType', [['cash', 'Efectivo'], ['bank', 'Banco'], ['savings', 'Ahorro'], ['credit', 'Crédito']]); fields.append(field('Tipo', type));
  const currency = select('currency', CURRENCY_CHOICES); currency.value = item?.currency || defaultCurrency(); fields.append(field('Moneda', currency));
  const amount = input('amount', 'text'); amount.inputMode = 'decimal'; fields.append(field('Saldo inicial', amount));
  const direction = select('initialDirection', [['positive', 'A favor'], ['negative', 'Saldo negativo / deuda']]); fields.append(field('Signo del saldo inicial', direction));
  fields.append(el('p', 'muted', 'Este saldo es una corrección inicial explícita; no crea un ingreso.'));
  if (item) { setValue('name', item.name); setValue('accountType', item.type); setValue('currency', item.currency); setValue('amount', minorToInput(Math.abs(item.initialMinor), item.currency)); setValue('initialDirection', item.initialMinor < 0 ? 'negative' : 'positive'); }
  else setValue('amount', '0');
  showDialog();
}

function openAccountEntry(kind, accountId, item) {
  const account = state.accounts.find(entry => entry.id === accountId);
  if (!account) throw new TypeError('Elegí una cuenta');
  const fields = formShell(item ? `Editar ${typeLabel[kind].toLowerCase()}` : typeLabel[kind], 'Comprobá cantidad, cuenta, concepto y fecha antes de guardar.'); form.dataset.kind = kind; form.dataset.id = item?.id || '';
  const amount = input('amount', 'text'); amount.inputMode = 'decimal'; fields.append(field('Cantidad', amount));
  if (kind === 'adjustment') fields.append(field('Efecto en el saldo', select('direction', [['positive', 'Aumentar'], ['negative', 'Disminuir']])));
  const accountSelect = select('accountId', []); fillAccountOptions(accountSelect, account.currency, accountId); accountSelect.required = true; fields.append(field('Cuenta', accountSelect));
  const concept = input('concept'); concept.maxLength = 160; fields.append(field('Concepto', concept));
  const date = input('date', 'date'); date.value = todayLocal(); fields.append(field('Fecha', date));
  if (item) { setValue('amount', minorToInput(Math.abs(item.totalMinor), account.currency)); setValue('concept', item.concept); setValue('date', item.date); if (kind === 'adjustment') setValue('direction', item.totalMinor < 0 ? 'negative' : 'positive'); }
  showDialog();
}

function openTransfer(kind, fromId, item) {
  const entities = kind === 'account' ? state.accounts : state.funds;
  const source = entities.find(entry => entry.id === (item?.fromId || fromId));
  if (!source) throw new TypeError('Origen inexistente');
  const eligible = entities.filter(entry => entry.currency === source.currency && (!entry.archivedAt || entry.id === item?.fromId || entry.id === item?.toId));
  if (eligible.length < 2) throw new TypeError(`Creá otra ${kind === 'account' ? 'cuenta' : 'fondo'} en ${source.currency} para transferir`);
  const fields = formShell(item ? 'Editar transferencia' : 'Transferir'); form.dataset.kind = 'transfer'; form.dataset.transferKind = kind; form.dataset.id = item?.id || '';
  const amount = input('amount', 'text'); amount.inputMode = 'decimal'; fields.append(field('Cantidad', amount));
  const from = select('fromId', eligible.map(entry => [entry.id, entry.name])); fields.append(field('Origen', from));
  const to = select('toId', eligible.map(entry => [entry.id, entry.name])); fields.append(field('Destino', to));
  const concept = input('concept'); concept.maxLength = 160; concept.value = 'Transferencia'; fields.append(field('Concepto', concept));
  const date = input('date', 'date'); date.value = todayLocal(); fields.append(field('Fecha', date));
  from.value = item?.fromId || fromId;
  to.value = item?.toId || eligible.find(entry => entry.id !== from.value).id;
  if (item) { setValue('amount', minorToInput(item.amountMinor, source.currency)); setValue('concept', item.concept); setValue('date', item.date); }
  fields.append(el('p', 'muted', kind === 'account' ? 'Mueve saldo entre cuentas; no registra ingreso ni gasto.' : 'Mueve asignación entre fondos; no altera cuentas bancarias.'));
  showDialog();
}

function openGoal(item) {
  const fields = formShell(item ? 'Editar meta' : 'Nueva meta'); form.dataset.kind = 'goal'; form.dataset.id = item?.id || '';
  const name = input('name'); name.maxLength = 120; name.value = item?.name || ''; fields.append(field('Nombre', name));
  const amount = input('amount'); amount.inputMode = 'decimal'; amount.placeholder = '0,00'; amount.value = item ? minorToInput(item.targetMinor, item.currency) : ''; fields.append(field('Objetivo', amount));
  const currency = select('currency', CURRENCY_CHOICES); currency.value = item?.currency || defaultCurrency(); currency.disabled = !!item; fields.append(field('Moneda', currency));
  const due = input('dueDate', 'date', false); due.value = item?.dueDate || ''; fields.append(field('Fecha objetivo (opcional)', due));
  const fund = select('fundId', []); fillFundOptions(fund, currency.value, item?.fundId); fund.required = false; fields.append(field('Vincular a un fondo (opcional)', fund));
  currency.addEventListener('change', () => fillFundOptions(fund, currency.value));
  fields.append(el('p', 'muted', 'Si vinculás un fondo, su disponible muestra el progreso de la meta. Los aportes independientes son virtuales y no cambian cuentas reales.'));
  showDialog();
}

function openGoalEvent(goal, type) {
  if (!goal || goal.fundId || goal.archivedAt) throw new TypeError('Esta meta no admite aportes independientes');
  const fields = formShell(type === 'contribution' ? 'Añadir aporte' : 'Retirar de meta'); form.dataset.kind = 'goal-event'; form.dataset.id = goal.id; form.dataset.eventType = type;
  const amount = input('amount'); amount.inputMode = 'decimal'; amount.placeholder = '0,00'; fields.append(field(`Cantidad (${goal.currency})`, amount));
  const date = input('date', 'date'); date.value = todayLocal(); fields.append(field('Fecha', date));
  fields.append(el('p', 'muted', 'Movimiento virtual de meta; no modifica el saldo de una cuenta.'));
  showDialog();
}

function openDebt(item) {
  const fields = formShell(item ? 'Editar deuda' : 'Nueva deuda'); form.dataset.kind = 'debt'; form.dataset.id = item?.id || '';
  const name = input('counterparty'); name.maxLength = 120; name.value = item?.counterparty || ''; fields.append(field('Persona o entidad', name));
  const direction = select('direction', [['owe', 'Yo debo'], ['owed', 'Me deben']]); direction.value = item?.direction || 'owe'; direction.disabled = !!item && state.debtEvents.some(event => event.debtId === item.id); fields.append(field('Relación', direction));
  const amount = input('amount'); amount.inputMode = 'decimal'; amount.placeholder = '0,00'; amount.value = item ? minorToInput(item.principalMinor, item.currency) : ''; fields.append(field('Principal', amount));
  const currency = select('currency', CURRENCY_CHOICES); currency.value = item?.currency || defaultCurrency(); currency.disabled = !!item && state.debtEvents.some(event => event.debtId === item.id); fields.append(field('Moneda', currency));
  const due = input('dueDate', 'date', false); due.value = item?.dueDate || ''; fields.append(field('Vencimiento (opcional)', due));
  fields.append(el('p', 'muted', 'El principal no se registra como gasto. Los pagos pueden vincularse a una cuenta real.'));
  showDialog();
}

function openDebtPayment(debt) {
  if (!debt || debt.archivedAt) throw new TypeError('Deuda archivada o inexistente');
  const fields = formShell(debt.direction === 'owe' ? 'Registrar pago' : 'Registrar cobro'); form.dataset.kind = 'debt-payment'; form.dataset.id = debt.id;
  const amount = input('amount'); amount.inputMode = 'decimal'; amount.placeholder = '0,00'; fields.append(field(`Cantidad (${debt.currency})`, amount));
  const date = input('date', 'date'); date.value = todayLocal(); fields.append(field('Fecha', date));
  const account = select('accountId', []); fillAccountOptions(account, debt.currency); account.required = false; fields.append(field('Cuenta real (opcional)', account));
  fields.append(el('p', 'muted', debt.direction === 'owe' ? 'Al vincular una cuenta, este pago reducirá su saldo.' : 'Al vincular una cuenta, este cobro aumentará su saldo.'));
  showDialog();
}

function openRecurring(item) {
  const fields = formShell(item ? 'Editar próximos vencimientos' : 'Nueva recurrencia'); form.dataset.kind = 'recurring'; form.dataset.id = item?.id || '';
  const name = input('name'); name.maxLength = 160; name.value = item?.name || ''; fields.append(field('Nombre', name));
  const type = select('recurringType', [['expense', 'Gasto'], ['income', 'Ingreso']]); type.value = item?.type || 'expense'; type.disabled = !!item && state.occurrences.some(occurrence => occurrence.templateId === item.id && occurrence.status === 'paid'); fields.append(field('Tipo', type));
  const amount = input('amount'); amount.inputMode = 'decimal'; amount.placeholder = '0,00'; amount.value = item ? minorToInput(item.amountMinor, item.currency) : ''; fields.append(field('Cantidad', amount));
  const currency = select('currency', CURRENCY_CHOICES); currency.value = item?.currency || defaultCurrency(); currency.disabled = type.disabled; fields.append(field('Moneda', currency));
  const frequency = select('frequency', [['weekly', 'Semanal'], ['monthly', 'Mensual'], ['yearly', 'Anual']]); frequency.value = item?.frequency || 'monthly'; fields.append(field('Frecuencia', frequency));
  const start = input('startDate', 'date'); start.value = item?.startDate || todayLocal(); fields.append(field('Primer vencimiento y día ancla', start));
  const account = select('accountId', []); const accountField = field('Cuenta real', account); fields.append(accountField);
  const fund = select('fundId', []); fund.required = false; const fundField = field('Fondo virtual (opcional)', fund); fields.append(fundField);
  const category = select('categoryId', [['', 'Sin categoría'], ...categoryChoices(true)]); category.value = item?.categoryId || ''; category.required = false; const categoryField = field('Categoría (opcional)', category); fields.append(categoryField);
  const refresh = () => {
    fillAccountOptions(account, currency.value, item?.accountId); account.required = type.value === 'income';
    fillFundOptions(fund, currency.value, item?.fundId);
    const expense = type.value === 'expense'; fundField.hidden = !expense; categoryField.hidden = !expense;
    fund.disabled = !expense; category.disabled = !expense;
    accountField.querySelector('span').textContent = expense ? 'Cuenta real (opcional)' : 'Cuenta real';
  };
  type.addEventListener('change', refresh); currency.addEventListener('change', refresh); refresh();
  fields.append(el('p', 'muted', 'Cada vencimiento queda pendiente. Solo al confirmarlo se registra el movimiento. Editar esta plantilla cambia los vencimientos futuros pendientes.'));
  showDialog();
}

function openOccurrenceEdit(item) {
  if (!item || item.status !== 'pending') throw new TypeError('Vencimiento no pendiente');
  const template = state.recurringTemplates.find(entry => entry.id === item.templateId);
  const fields = formShell('Editar este vencimiento'); form.dataset.kind = 'occurrence-edit'; form.dataset.id = item.id;
  fields.append(el('p', 'muted', `${template.name} · solo cambia esta fecha y esta cantidad.`));
  const amount = input('amount'); amount.inputMode = 'decimal'; amount.value = minorToInput(item.amountMinor, template.currency); fields.append(field(`Cantidad (${template.currency})`, amount));
  const date = input('dueDate', 'date'); date.value = item.dueDate; fields.append(field('Vence el', date));
  showDialog();
}

function openOccurrenceConfirm(item) {
  if (!item || item.status !== 'pending') throw new TypeError('Vencimiento no pendiente');
  const template = state.recurringTemplates.find(entry => entry.id === item.templateId);
  if (!template) throw new TypeError('Recurrencia inexistente');
  const fields = formShell('Confirmar vencimiento'); form.dataset.kind = 'occurrence-confirm'; form.dataset.id = item.id;
  fields.append(el('p', 'impact-preview', `${template.name} · ${template.type === 'expense' ? 'Gasto' : 'Ingreso'} de ${money(item.amountMinor, template.currency)}`));
  const destinations = [template.accountId && `cuenta ${state.accounts.find(entry => entry.id === template.accountId)?.name}`, template.fundId && `fondo ${state.funds.find(entry => entry.id === template.fundId)?.name}`].filter(Boolean);
  fields.append(el('p', 'muted', `Al confirmar se registrará un movimiento único${destinations.length ? ` en ${destinations.join(' y ')}` : ''}.`));
  const date = input('date', 'date'); date.value = todayLocal(); fields.append(field('Fecha efectiva', date));
  form.querySelector('button[type="submit"]').textContent = 'Confirmar movimiento';
  showDialog();
}

function distributionChoices(currency) {
  return [
    ...state.funds.filter(item => item.currency === currency && !item.archivedAt).map(item => [`fund:${item.id}`, `Fondo · ${item.name}`]),
    ...state.goals.filter(item => item.currency === currency && !item.archivedAt && !item.fundId).map(item => [`goal:${item.id}`, `Meta · ${item.name}`])
  ];
}

function openDistribution(income) {
  if (!income || income.type !== 'income') throw new TypeError('Ingreso inexistente');
  if (state.distributions.some(item => item.incomeId === income.id && !item.reversedAt)) throw new TypeError('Este ingreso ya fue distribuido');
  const choices = distributionChoices(income.currency);
  if (!choices.length) throw new TypeError(`Creá primero un fondo o meta independiente en ${income.currency}`);
  const fields = formShell('Distribuir ingreso'); form.dataset.kind = 'distribution'; form.dataset.id = income.id;
  fields.append(el('p', 'impact-preview', `${income.concept} · ${money(income.totalMinor, income.currency)}`));
  const rows = el('div', 'split-list'); rows.id = 'distribution-rows'; fields.append(rows);
  const preview = el('p', 'impact-preview'); preview.id = 'distribution-preview'; fields.append(preview);
  const update = () => {
    try {
      const shares = [...rows.children].map(row => ({ kind: row.querySelector('select').value.split(':')[0], targetId: row.querySelector('select').value.split(':')[1], basisPoints: parseBasisPoints(row.querySelector('input').value) }));
      if (new Set(shares.map(item => `${item.kind}:${item.targetId}`)).size !== shares.length) throw new TypeError('Elegí destinos distintos');
      const split = splitDistribution(income.totalMinor, shares);
      preview.textContent = split.map(item => `${choices.find(([key]) => key === `${item.kind}:${item.targetId}`)?.[1]}: ${money(item.amountMinor, income.currency)}`).join(' · ');
    } catch (error) { preview.textContent = error.message; }
  };
  const addRow = (value = '', target = '') => {
    const row = el('div', 'split-line distribution-line');
    const destination = select('distributionTarget', choices); if (target) destination.value = target; destination.addEventListener('change', update);
    const percent = input('distributionPercent'); percent.inputMode = 'decimal'; percent.placeholder = '0–100'; percent.value = value; percent.addEventListener('input', update);
    const remove = button('Quitar', 'text-button danger-button', 'remove-distribution-row'); remove.addEventListener('click', () => { if (rows.children.length > 1) { row.remove(); update(); } });
    row.append(field('Destino', destination), field('Porcentaje', percent), remove); rows.append(row); update();
  };
  addRow('100');
  try {
    const plan = JSON.parse(localStorage.getItem(COMPASS_PLAN_KEY) || 'null');
    if (plan?.currency === income.currency && Array.isArray(plan.shares) && plan.shares.length &&
      plan.shares.every(share => state.funds.some(fund => fund.id === share.targetId && !fund.archivedAt && fund.currency === income.currency)) &&
      !state.distributions.some(item => item.incomeId === income.id && !item.reversedAt)) {
      const usePlan = button('Usar plan de Brújula', 'outline-button', 'use-compass-plan');
      usePlan.addEventListener('click', () => {
        rows.replaceChildren();
        for (const share of plan.shares) addRow(String(share.basisPoints / 100), `fund:${share.targetId}`);
        update();
      });
      fields.append(usePlan);
    }
  } catch { /* Un plan local inválido no impide distribuir manualmente. */ }
  if (choices.length > 1) { const add = button('+ Añadir destino', 'text-button strong', 'add-distribution-row'); add.addEventListener('click', () => addRow()); fields.append(add); }
  if (choices.length >= 5) {
    const suggestion = button('Probar plantilla 55 / 5 / 10 / 15 / 15', 'outline-button', 'suggest-distribution');
    suggestion.addEventListener('click', () => {
      rows.replaceChildren();
      ['55', '5', '10', '15', '15'].forEach((percent, index) => addRow(percent, choices[index][0]));
      update();
    });
    fields.append(suggestion, el('p', 'muted', 'La plantilla usa los primeros cinco destinos de esta moneda. Podés cambiar destinos y porcentajes antes de confirmar; no es una recomendación financiera universal.'));
  }
  fields.append(el('p', 'muted', 'Los porcentajes deben sumar exactamente 100 %. El redondeo reparte los céntimos restantes de forma determinista.'));
  showDialog();
}

function openDistributionRevert(item) {
  if (!item || item.reversedAt) throw new TypeError('Distribución inexistente');
  const fields = formShell('Revertir distribución'); form.dataset.kind = 'distribution-revert'; form.dataset.id = item.id;
  fields.append(el('p', 'muted', 'Se quitarán los aportes vinculados de fondos y metas. El ingreso de la cuenta real permanecerá. Si ya retiraste parte de esos aportes, corregí primero esos movimientos.'));
  form.querySelector('button[type="submit"]').textContent = 'Revertir aportes'; showDialog();
}

function openReset() {
  const fields = formShell('Borrar datos locales'); form.dataset.kind = 'reset'; form.dataset.id = '';
  fields.append(el('p', 'form-error', 'Esta acción borra de este navegador todas las cuentas, fondos, movimientos, metas, deudas, recurrencias, borradores, historial de recuperación, configuración de Drive y copias pendientes de enviar. No se puede deshacer.'));
  fields.append(el('p', 'muted', 'Descargá un JSON antes si querés conservar una copia. Los archivos ya descargados y copias remotas no se borrarán.'));
  const phrase = input('resetPhrase'); phrase.autocomplete = 'off'; phrase.spellcheck = false; phrase.placeholder = 'BORRAR'; fields.append(field('Escribí BORRAR para confirmar', phrase));
  form.querySelector('button[type="submit"]').textContent = 'Borrar este dispositivo'; showDialog();
}

function openDeletePreview(command, label, destination = null) {
  const next = mutate(state, command);
  const fields = formShell(`Eliminar ${label}`); form.dataset.kind = 'delete-confirm';
  const collections = [['funds', 'fondos'], ['goals', 'metas'], ['accounts', 'cuentas'], ['categories', 'categorías'], ['limits', 'presupuestos'], ['periods', 'períodos'], ['debts', 'deudas'], ['recurringTemplates', 'recurrencias'], ['occurrences', 'vencimientos'], ['transactions', 'movimientos'], ['distributions', 'distribuciones'], ['allocationEvents', 'aportes de fondos'], ['goalEvents', 'aportes de metas'], ['debtEvents', 'pagos de deuda'], ['transfers', 'transferencias']];
  const affected = collections.map(([key, name]) => [state[key].length - next[key].length, name]).filter(([count]) => count > 0);
  fields.append(el('p', 'form-intro', `Esta acción elimina ${label} y todos los registros relacionados indicados abajo. Puede cambiar saldos, reportes y otros fondos. Todo se guarda en una sola operación; podés deshacer el último cambio desde Más.`));
  const list = el('ul', 'backup-status-list'); for (const [count, name] of affected) list.append(el('li', '', `${count} ${name}`)); fields.append(list);
  fields.append(el('p', 'muted', 'Descargá un respaldo JSON antes si necesitás conservar una copia adicional.'));
  const phrase = input('deletePhrase'); phrase.autocomplete = 'off'; phrase.spellcheck = false; phrase.placeholder = 'BORRAR'; fields.append(field('Escribí BORRAR para confirmar', phrase));
  form.querySelector('button[type="submit"]').textContent = 'Eliminar definitivamente';
  pendingDelete = { command, destination }; showDialog();
}

function addSplitLine(container, currency, line = {}) {
  const row = el('div', 'split-line'); row.dataset.lineId = line.id || '';
  const concept = input('lineConcept'); concept.placeholder = 'Concepto de la línea'; concept.maxLength = 160; concept.value = line.concept || '';
  const amount = input('lineAmount', 'text'); amount.inputMode = 'decimal'; amount.placeholder = '0,00'; amount.value = line.amountMinor ? minorToInput(line.amountMinor, currency) : '';
  const fund = select('lineFund', []); fillFundOptions(fund, currency, line.fundId);
  const category = select('lineCategory', [['', 'Sin categoría'], ...categoryChoices(true)]); category.value = line.categoryId || '';
  const remove = button('Quitar línea', 'text-button danger-button', 'remove-split-line');
  remove.addEventListener('click', () => { if (container.children.length > 2) { row.remove(); updateSplitTotal(container, currency); } });
  row.append(field('Concepto', concept), field('Cantidad', amount), field('Fondo', fund), field('Categoría', category), remove);
  container.append(row);
  amount.addEventListener('input', () => updateSplitTotal(container, currency));
}

function updateSplitTotal(container, currency) {
  const output = form.querySelector('#split-total');
  if (!output) return;
  try {
    const amounts = [...container.querySelectorAll('[name="lineAmount"]')].map(node => parseMoney(node.value, currency));
    output.textContent = `Total de la compra: ${money(sumMinor(amounts), currency)}`;
  } catch { output.textContent = 'Completá las cantidades de cada línea'; }
}

function openEntry(kind, fundId, item, accountId = null) {
  const fields = formShell(item ? `Editar ${typeLabel[kind].toLowerCase()}` : typeLabel[kind], kind === 'expense' || kind === 'refund' ? 'Comprobá cantidad, destino, concepto y fecha. La cuenta real es opcional.' : 'Comprobá cantidad, fondo, concepto y fecha antes de guardar.');
  form.dataset.kind = kind; form.dataset.id = item?.id || ''; form.dataset.split = 'false';
  const currency = state.funds.find(fund => fund.id === fundId)?.currency || state.accounts.find(account => account.id === accountId)?.currency || item?.currency || defaultCurrency();
  const amount = input('amount', 'text'); amount.inputMode = 'decimal'; amount.placeholder = '0,00'; const amountField = field('Cantidad', amount); fields.append(amountField);
  const fund = select('fundId', []); fillFundOptions(fund, currency, fundId); const fundField = field('Fondo virtual', fund); fields.append(fundField);
  if (kind === 'expense' || kind === 'refund') {
    const account = select('accountId', []); fillAccountOptions(account, currency, accountId || item?.accountId); account.required = false; fields.append(field('Cuenta real (opcional)', account));
  }
  const concept = input('concept'); concept.maxLength = 160; concept.placeholder = kind === 'expense' ? '¿En qué gastaste?' : 'Concepto'; fields.append(field('Concepto', concept));
  const date = input('date', 'date'); date.value = todayLocal(); fields.append(field('Fecha', date));
  let categoryField;
  if (kind === 'expense' || kind === 'refund') {
    const category = select('categoryId', [['', 'Sin categoría'], ...categoryChoices(true)]); category.required = false; categoryField = field('Categoría', category); fields.append(categoryField);
  }
  if (kind === 'refund') {
    const original = select('refundOfLineId', []); fillRefundOptions(original, fundId, item?.lines?.[0]?.refundOfLineId); fields.append(field('Gasto original', original));
    fund.addEventListener('change', () => fillRefundOptions(original, fund.value));
    original.addEventListener('change', () => {
      const source = state.transactions.find(entry => entry.type === 'expense' && entry.lines.some(line => line.id === original.value));
      const account = form.elements.namedItem('accountId');
      if (source?.accountId && account && !account.value) account.value = source.accountId;
    });
  }
  if (item) { setValue('amount', minorToInput(item.totalMinor ?? item.amountMinor, currency)); setValue('concept', item.concept); setValue('date', item.date); if (item.lines?.length === 1) setValue('categoryId', item.lines[0].categoryId); }
  if (kind === 'expense') {
    const splitButton = button('Dividir compra en líneas', 'outline-button', 'split-expense'); fields.append(splitButton);
    const splitWrap = el('div', 'split-editor'); splitWrap.hidden = true;
    const splitList = el('div', 'split-list'); splitWrap.append(el('p', 'muted', 'Cada línea puede tener fondo y categoría propios. La cuenta se carga una sola vez por el total.'), splitList);
    const addLine = button('+ Añadir línea', 'text-button strong', 'add-split-line'); splitWrap.append(addLine, el('p', 'impact-preview', '')); splitWrap.lastChild.id = 'split-total'; fields.append(splitWrap);
    const activateSplit = () => {
      form.dataset.split = 'true'; splitWrap.hidden = false; splitButton.hidden = true; amountField.hidden = true; fundField.hidden = true; categoryField.hidden = true;
      if (!splitList.children.length) {
        let firstAmount = 0;
        try { firstAmount = amount.value ? parseMoney(amount.value, currency) : 0; } catch { /* La cantidad se corregirá en la línea. */ }
        addSplitLine(splitList, currency, { concept: concept.value || '', amountMinor: firstAmount, fundId: fund.value || null, categoryId: form.elements.namedItem('categoryId').value || null, id: item?.lines?.[0]?.id });
        addSplitLine(splitList, currency);
      }
      updateSplitTotal(splitList, currency);
    };
    splitButton.addEventListener('click', activateSplit);
    addLine.addEventListener('click', () => { addSplitLine(splitList, currency); updateSplitTotal(splitList, currency); });
    if (item?.lines?.length > 1) { item.lines.forEach(line => addSplitLine(splitList, currency, line)); activateSplit(); }
  }
  const preview = el('p', 'impact-preview'); preview.id = 'impact-preview'; fields.append(preview);
  const updatePreview = () => {
    try {
      if (!fund.value || form.dataset.split === 'true') { preview.textContent = ''; return; }
      const amountMinor = parseMoney(amount.value, currency); const summary = fundSummary(state, fund.value);
      if (kind === 'expense') preview.textContent = `Después del gasto: ${money(summary.availableMinor - amountMinor, currency)}${amountMinor > summary.availableMinor ? ' · excede lo disponible' : ''}`;
      else if (kind === 'withdrawal') preview.textContent = `Después del retiro: ${money(summary.availableMinor - amountMinor, currency)}`;
      else preview.textContent = '';
    } catch { preview.textContent = ''; }
  };
  amount.addEventListener('input', updatePreview); fund.addEventListener('change', updatePreview);
  showDialog();
}

function broadcastRevision() { channel?.postMessage({ datasetId: committed.datasetId, revision: committed.revision, snapshotId: committed.snapshotId }); }
function queueFileBackup(snapshot) {
  if (!fileHandle) return;
  const text = makeBackup(snapshot);
  fileStatus = 'Pendiente de guardar';
  fileQueue = fileQueue.catch(() => {}).then(async () => {
    try {
      const result = await writeToHandle(fileHandle, text);
      fileStatus = result === 'saved' ? 'Guardado durante esta sesión' : 'Permiso pendiente; reconectá el archivo con un gesto';
    } catch (error) { fileStatus = `Error: ${error.message}`; }
    if (route() === 'mas') render();
  });
}

const driveFileSnapshot = file => ({ datasetId: file.appProperties.datasetId, snapshotId: file.appProperties.snapshotId, parentSnapshotId: file.appProperties.parentSnapshotId || null });
const driveSort = files => files.sort((a, b) => (b.createdTime || '').localeCompare(a.createdTime || '') || b.id.localeCompare(a.id));
const driveRender = () => { if (route() === 'mas') render(); };

async function refreshDriveFiles() {
  const token = activeDriveToken();
  if (!token) throw new Error('La conexión con Google venció. Prepará y reconectá Drive.');
  driveFiles = driveSort(await createDriveApi(token).list());
  driveRender();
}

async function flushDriveQueue() {
  if (driveBusy || !driveSettings.enabled || !activeDriveToken()) return;
  if (!navigator.onLine) { driveIssue = 'Sin conexión; las versiones siguen pendientes en este dispositivo.'; driveRender(); return; }
  driveBusy = true; driveIssue = '';
  try {
    driveSettings = await loadDriveSettings(db);
    const api = createDriveApi(activeDriveToken());
    driveFiles = driveSort(await api.list());
    for (const snapshot of driveSettings.queue) {
      const existing = driveFiles.find(file => file.appProperties.datasetId === snapshot.datasetId && file.appProperties.snapshotId === snapshot.snapshotId);
      const hash = await sha256(driveBackup(snapshot));
      if (existing && (existing.appProperties.sha256 !== hash || (existing.appProperties.parentSnapshotId || '') !== (snapshot.parentSnapshotId || ''))) throw new Error('Drive tiene una copia con el mismo ID y metadatos distintos. Se detuvo el envío.');
      if (!existing) {
        const latest = driveFiles.find(file => file.appProperties.datasetId === snapshot.datasetId);
        if (latest && !allowDivergentUpload) {
          const relation = classifyRemote(snapshot, driveFileSnapshot(latest));
          if (relation !== 'local-posterior' && relation !== 'misma-version') {
            driveDivergence = { file: latest, relation };
            driveIssue = 'Hay versiones distintas en Drive y este dispositivo. Elegí cuál conservar; ambas copias seguirán disponibles.';
            driveRender(); return;
          }
        }
        const uploaded = await api.upload(snapshot);
        if (uploaded.hash !== hash || uploaded.file.appProperties?.snapshotId !== snapshot.snapshotId || uploaded.file.appProperties?.datasetId !== snapshot.datasetId) throw new Error('Drive no confirmó la copia esperada. Revisá las versiones antes de reintentar.');
        driveFiles.unshift({ ...uploaded.file, mimeType: 'application/json', size: String(new TextEncoder().encode(driveBackup(snapshot)).length) });
      }
      const file = existing || driveFiles.find(item => item.appProperties?.snapshotId === snapshot.snapshotId);
      const confirmation = { snapshotId: snapshot.snapshotId, datasetId: snapshot.datasetId, fileId: file.id, hash, at: new Date().toISOString() };
      await confirmDriveSnapshot(db, snapshot.snapshotId, confirmation);
      driveSettings = await loadDriveSettings(db);
      allowDivergentUpload = false; driveDivergence = null;
      driveRender();
    }
  } catch (error) {
    driveIssue = error.message;
    if (error.code === 'auth') disconnectDrive();
  } finally { driveBusy = false; allowDivergentUpload = false; driveRender(); }
}

function scheduleDriveBackup() {
  if (!driveSettings.enabled) return;
  clearTimeout(driveTimer);
  loadDriveSettings(db).then(settings => { driveSettings = settings; driveRender(); }).catch(error => { driveIssue = error.message; driveRender(); });
  driveTimer = setTimeout(flushDriveQueue, 1800);
}

async function createCompassDestinations(plan) {
  if (!plan || !['funds', 'goals'].includes(plan.type) || !Object.hasOwn(CURRENCIES, plan.currency) ||
      !Array.isArray(plan.entries) || !plan.entries.length || plan.entries.length > 20) throw new TypeError('Plan de Brújula inválido');
  const names = new Set();
  const commands = plan.entries.map(entry => {
    if (typeof entry.name !== 'string' || !entry.name.trim() || entry.name.length > 100) throw new TypeError('Nombre de destino inválido');
    const name = entry.name.trim(); const folded = name.toLocaleLowerCase('es');
    if (names.has(folded) || [...state.funds, ...state.goals].some(item => !item.archivedAt && item.currency === plan.currency && item.name.toLocaleLowerCase('es') === folded)) throw new TypeError(`Ya existe un destino activo llamado ${name}`);
    names.add(folded);
    const id = crypto.randomUUID();
    if (plan.type === 'funds') {
      if (!Number.isSafeInteger(entry.basisPoints) || entry.basisPoints <= 0 || entry.basisPoints > 10000) throw new TypeError('Porcentaje inválido');
      return { action: 'fund.create', id, name, currency: plan.currency, initialMinor: 0, icon: 'wallet', color: '#CDEBDD', basisPoints: entry.basisPoints };
    }
    if (!Number.isFinite(entry.target) || entry.target <= 0) throw new TypeError('Meta sin objetivo válido');
    const targetMinor = parseMoney(entry.target.toFixed(currencyDigits(plan.currency)), plan.currency);
    if (targetMinor <= 0) throw new TypeError('Objetivo demasiado pequeño');
    return { action: 'goal.create', id, name, currency: plan.currency, targetMinor, fundId: null };
  });
  if (plan.type === 'funds' && commands.reduce((sum, item) => sum + item.basisPoints, 0) !== 10000) throw new TypeError('Los porcentajes deben sumar exactamente 100 %');
  const saved = await commit(commands);
  if (saved && plan.type === 'funds') {
    try { localStorage.setItem(COMPASS_PLAN_KEY, JSON.stringify({ currency: plan.currency, shares: commands.map(item => ({ targetId: item.id, basisPoints: item.basisPoints })) })); }
    catch { setStatus('Fondos creados; plantilla local no disponible. Podés distribuir manualmente.', 'pending'); }
  }
  return saved;
}

async function commit(command) {
  if (busy) return false;
  if (recoveryChoice || conflict) { setStatus('Resolvé el borrador o el conflicto antes de editar', 'error'); return false; }
  busy = true; setStatus(mode === 'manual' ? 'Guardando borrador…' : 'Guardando…');
  try {
    const next = (Array.isArray(command) ? command : [command]).reduce((current, item) => mutate(current, item), state);
    if (mode === 'manual') {
      draft = await saveDraft(db, committed.revision, draft?.draftRevision ?? 0, next);
      state = draft.state;
      setStatus('Borrador guardado · cambios sin confirmar', 'pending');
    } else {
      committed = await saveCommitted(db, committed.revision, next);
      state = committed; undoAvailable = true;
      setStatus('Guardado en este dispositivo', 'saved');
      broadcastRevision(); queueFileBackup(committed); scheduleDriveBackup();
    }
    render();
    if ((Array.isArray(command) ? command : [command]).some(item => ['fund.create', 'account.create', 'goal.create'].includes(item.action))) playAldo('confirmacion');
    return true;
  } catch (error) {
    if (/Conflicto|otra pestaña|borrador cambió/i.test(error.message)) conflict = true;
    setStatus(`No se guardó: ${error.message}`, 'error');
    const formError = document.querySelector('#form-error'); if (dialog.open && formError) formError.textContent = error.message;
    render();
    return false;
  } finally { busy = false; }
}

async function saveNow() {
  if (!draft || recoveryChoice || conflict || busy) return;
  busy = true; setStatus('Confirmando cambios…');
  try {
    const next = needsPeriodAdvance(state) ? mutate(state, { action: 'period.ensure' }) : state;
    committed = await saveCommitted(db, committed.revision, next, draft.draftRevision);
    state = committed; draft = null; undoAvailable = true;
    setStatus('Guardado en este dispositivo', 'saved');
    broadcastRevision(); queueFileBackup(committed); scheduleDriveBackup(); render();
  } catch (error) { if (/Conflicto|otra pestaña|borrador cambió/i.test(error.message)) conflict = true; setStatus(`No se confirmó: ${error.message}`, 'error'); render(); }
  finally { busy = false; }
}

async function discardCurrentDraft() {
  if (!draft || busy || !confirm('¿Descartar los cambios del borrador? Se volverá a la última versión confirmada.')) return;
  busy = true;
  try { await discardDraft(db, draft.draftRevision); draft = null; state = committed; recoveryChoice = false; reportFilter.currency = defaultCurrency(); setStatus('Borrador descartado', 'saved'); render(); }
  catch (error) { setStatus(`No se descartó: ${error.message}`, 'error'); }
  finally { busy = false; }
}

function exportJson(kind = 'committed') {
  if (kind === 'draft' && !draft) { setStatus('No hay borrador para exportar', 'error'); return; }
  if (kind === 'committed' && draft && !confirm('El JSON incluirá solo la versión confirmada. Para conservar los cambios pendientes, exportá también el borrador. ¿Descargar?')) return;
  const snapshot = kind === 'draft' ? draft.state : committed;
  const blob = new Blob([makeBackup(snapshot, kind)], { type: 'application/json' });
  downloadBlob(blob, `saldo-${kind}-${todayLocal()}.json`);
  setStatus(`${kind === 'draft' ? 'Borrador' : 'Respaldo'} JSON descargado`, 'saved');
}

function openImportPreview(backup) {
  pendingImport = backup;
  const fields = formShell('Restaurar respaldo'); form.dataset.kind = 'import'; form.dataset.id = '';
  fields.append(el('p', 'import-summary', `Conjunto: ${backup.snapshot.datasetId} · ${backup.snapshot.accounts.length} cuentas · ${backup.snapshot.funds.length} fondos · ${backup.snapshot.goals.length} metas · ${backup.snapshot.limits.length} límites · ${backup.snapshot.transactions.length} movimientos · ${backup.snapshot.allocationEvents.length} asignaciones.`));
  fields.append(el('p', 'muted', `Esquema y relaciones validados antes de esta vista. Tipo: ${backup.kind === 'draft' ? 'borrador de recuperación' : 'versión confirmada'}. ${backup.snapshot.datasetId === committed.datasetId ? 'Es el mismo conjunto de datos.' : 'Es un conjunto distinto: revisá las cantidades antes de continuar.'} Se reemplazará la versión confirmada actual. SALDO conservará una copia local anterior recuperable. El JSON no está cifrado.`));
  form.querySelector('button[type="submit"]').textContent = 'Reemplazar datos';
  showDialog();
}

function csvMapping() {
  const value = name => Number(form.elements.namedItem(name)?.value ?? -1);
  return { date: value('csvDate'), concept: value('csvConcept'), amount: value('csvAmount'), type: value('csvType'), currency: value('csvCurrency') };
}

function refreshCsvPreview() {
  const box = form.querySelector('#csv-preview'); if (!box || !pendingCsv) return;
  box.replaceChildren();
  const accountId = form.elements.namedItem('csvAccount').value;
  const account = state.accounts.find(item => item.id === accountId);
  const fundSelect = form.elements.namedItem('csvFund');
  const selected = fundSelect.value;
  fillFundOptions(fundSelect, account?.currency, selected);
  try {
    const preview = prepareCsvImport(pendingCsv, state, csvMapping(), accountId, fundSelect.value || null, form.elements.namedItem('csvOmitDuplicates').checked);
    box.append(el('strong', '', `${preview.total} filas · ${preview.duplicates} ${preview.duplicates === 1 ? 'posible duplicado' : 'posibles duplicados'} · ${preview.records.length} para importar`));
    const sample = el('div', 'csv-sample');
    preview.records.slice(0, 5).forEach(item => { const row = el('p'); row.append(el('strong', '', item.type === 'income' ? 'Ingreso' : 'Gasto'), ` · ${item.date} · ${item.concept} · ${money(item.amountMinor, item.currency)}`); sample.append(row); });
    if (preview.records.length > 5) sample.append(el('p', 'muted', `Y ${preview.records.length - 5} movimientos más.`));
    box.append(sample);
    form.querySelector('button[type="submit"]').disabled = !preview.records.length;
  } catch (error) { box.append(el('p', 'form-error', error.message)); form.querySelector('button[type="submit"]').disabled = true; }
}

function openCsvImport(parsed, filename) {
  if (!state.accounts.some(item => !item.archivedAt)) throw new TypeError('Creá primero una cuenta para importar movimientos CSV');
  pendingCsv = parsed;
  const fields = formShell('Importar movimientos CSV'); form.dataset.kind = 'csv-import'; form.dataset.id = '';
  fields.append(el('p', 'muted', `${filename} · ${parsed.rows.length} filas. Se importan ingresos y gastos simples a una cuenta. Para restaurar todos los datos de SALDO, usá JSON.`));
  const suggested = suggestCsvColumns(parsed.headers);
  const columns = [['-1', 'Sin columna'], ...parsed.headers.map((name, index) => [String(index), name])];
  for (const [name, label] of [['csvDate', 'Fecha'], ['csvConcept', 'Concepto'], ['csvAmount', 'Cantidad'], ['csvType', 'Tipo (opcional)'], ['csvCurrency', 'Moneda (opcional)']]) {
    const key = name.slice(3).toLowerCase();
    const picker = select(name, columns); picker.value = String(suggested[key] ?? -1); picker.addEventListener('change', refreshCsvPreview); fields.append(field(label, picker));
  }
  const accounts = select('csvAccount', state.accounts.filter(item => !item.archivedAt).map(item => [item.id, `${item.name} · ${item.currency}`])); accounts.addEventListener('change', refreshCsvPreview); fields.append(field('Cuenta de destino', accounts));
  const funds = select('csvFund', []); funds.required = false; funds.addEventListener('change', refreshCsvPreview); fields.append(field('Fondo para gastos (opcional)', funds));
  const omit = input('csvOmitDuplicates', 'checkbox', false); omit.checked = true; omit.addEventListener('change', refreshCsvPreview); fields.append(field('Omitir posibles duplicados', omit));
  fields.append(el('p', 'muted', 'Si no hay columna de tipo, las cantidades negativas son gastos y las positivas ingresos. Fechas: AAAA-MM-DD o DD/MM/AAAA. Revisá la vista previa: el guardado es todo o nada.'));
  const preview = el('section', 'csv-preview'); preview.id = 'csv-preview'; preview.setAttribute('aria-live', 'polite'); fields.append(preview);
  form.querySelector('button[type="submit"]').textContent = 'Importar movimientos';
  refreshCsvPreview(); showDialog();
}

form.addEventListener('submit', async event => {
  event.preventDefault(); if (busy) return;
  const data = new FormData(form); const kind = form.dataset.kind; const id = form.dataset.id;
  try {
    if (kind === 'delete-confirm') {
      if (data.get('deletePhrase') !== 'BORRAR') throw new TypeError('Escribí BORRAR exactamente para confirmar');
      if (!pendingDelete) throw new TypeError('No hay eliminación pendiente');
      const { command, destination } = pendingDelete;
      if (await commit(command)) { pendingDelete = null; dialog.close(); if (destination) location.hash = destination; }
      return;
    }
    if (kind === 'reset') {
      if (data.get('resetPhrase') !== 'BORRAR') throw new TypeError('Escribí BORRAR exactamente para confirmar');
      if (driveBusy) throw new Error('Esperá a que termine la operación de Drive antes de borrar');
      busy = true;
      try {
        await fileQueue;
        const fresh = await resetLocalWorkspace(db, committed.revision, committed.datasetId);
        clearTimeout(driveTimer); disconnectDrive();
        committed = fresh; state = fresh; draft = null; mode = 'automatic'; recoveryChoice = false; conflict = false; undoAvailable = false; migrationRecovery = false; pendingImport = null; pendingCsv = null; universalQuery = '';
        driveSettings = { clientId: '', enabled: false, confirmed: null, queue: [] }; driveFiles = []; driveReady = false; driveIssue = ''; driveDivergence = null; allowDivergentUpload = false;
        fileHandle = null; fileStatus = 'Sin archivo vinculado'; fileQueue = Promise.resolve(); previousImportAvailable = false;
        filter = { query: '', type: 'all', fund: 'all', account: 'all' }; reportFilter = { month: todayLocal().slice(0, 7), currency: 'CRC', account: 'all', category: 'all' };
        broadcastRevision(); dialog.close(); location.hash = '#inicio'; setStatus('Datos locales borrados; SALDO está vacío', 'saved'); render();
      } finally { busy = false; }
      return;
    }
    if (kind === 'import') {
      if (!pendingImport || draft || conflict) throw new Error('Resolvé el borrador o conflicto antes de restaurar');
      busy = true;
      try {
        committed = await replaceWithImport(db, committed.revision, pendingImport.snapshot);
        state = committed; reportFilter.currency = defaultCurrency(); undoAvailable = true; previousImportAvailable = true; pendingImport = null;
        setStatus('Respaldo restaurado en este dispositivo', 'saved');
        broadcastRevision(); queueFileBackup(committed); scheduleDriveBackup(); dialog.close(); render();
      } finally { busy = false; }
      return;
    }
    if (kind === 'csv-import') {
      if (!pendingCsv || draft || recoveryChoice || conflict) throw new Error('Resolvé el borrador o conflicto antes de importar');
      const result = prepareCsvImport(pendingCsv, state, csvMapping(), data.get('csvAccount'), data.get('csvFund') || null, data.has('csvOmitDuplicates'));
      if (!result.records.length) throw new TypeError('No hay movimientos nuevos para importar');
      if (await commit({ action: 'csv.import', records: result.records })) { pendingCsv = null; dialog.close(); location.hash = '#movimientos'; }
      return;
    }
    const amountText = data.get('amount');
    if (kind === 'distribution') {
      const shares = [...form.querySelectorAll('.distribution-line')].map(row => { const [targetKind, targetId] = row.querySelector('select').value.split(':'); return { kind: targetKind, targetId, basisPoints: parseBasisPoints(row.querySelector('input').value) }; });
      if (await commit({ action: 'distribution.apply', incomeId: id, shares })) dialog.close();
    } else if (kind === 'distribution-revert') {
      if (await commit({ action: 'distribution.revert', id })) dialog.close();
    } else if (kind === 'goal') {
      const existing = state.goals.find(item => item.id === id);
      const currency = existing?.currency || data.get('currency');
      if (await commit({ action: id ? 'goal.update' : 'goal.create', id: id || undefined, name: data.get('name'), currency, targetMinor: parseMoney(amountText, currency), dueDate: data.get('dueDate') || null, fundId: data.get('fundId') || null })) { dialog.close(); if (!id) location.hash = `#meta/${state.goals.at(-1).id}`; }
    } else if (kind === 'goal-event') {
      const goal = state.goals.find(item => item.id === id);
      if (await commit({ action: 'goal.event', goalId: id, type: form.dataset.eventType, amountMinor: parseMoney(amountText, goal.currency), date: data.get('date') })) dialog.close();
    } else if (kind === 'debt') {
      const existing = state.debts.find(item => item.id === id);
      const currency = data.get('currency') || existing?.currency;
      if (await commit({ action: id ? 'debt.update' : 'debt.create', id: id || undefined, counterparty: data.get('counterparty'), direction: data.get('direction') || existing?.direction, currency, principalMinor: parseMoney(amountText, currency), dueDate: data.get('dueDate') || null })) { dialog.close(); if (!id) location.hash = `#deuda/${state.debts.at(-1).id}`; }
    } else if (kind === 'debt-payment') {
      const debt = state.debts.find(item => item.id === id);
      if (await commit({ action: 'debt.payment', debtId: id, amountMinor: parseMoney(amountText, debt.currency), date: data.get('date'), accountId: data.get('accountId') || null })) dialog.close();
    } else if (kind === 'recurring') {
      const existing = state.recurringTemplates.find(item => item.id === id);
      const currency = data.get('currency') || existing?.currency;
      const type = data.get('recurringType') || existing?.type;
      if (await commit({ action: id ? 'recurring.update' : 'recurring.create', id: id || undefined, name: data.get('name'), type, currency, amountMinor: parseMoney(amountText, currency), frequency: data.get('frequency'), startDate: data.get('startDate'), accountId: data.get('accountId') || null, fundId: type === 'expense' ? data.get('fundId') || null : null, categoryId: type === 'expense' ? data.get('categoryId') || null : null })) dialog.close();
    } else if (kind === 'occurrence-edit') {
      const item = state.occurrences.find(entry => entry.id === id);
      const template = state.recurringTemplates.find(entry => entry.id === item.templateId);
      if (await commit({ action: 'occurrence.edit', id, amountMinor: parseMoney(amountText, template.currency), dueDate: data.get('dueDate') })) dialog.close();
    } else if (kind === 'occurrence-confirm') {
      if (await commit({ action: 'occurrence.confirm', id, date: data.get('date') })) dialog.close();
    } else if (kind === 'fund') {
      const initialMinor = parseMoney(amountText, data.get('currency'));
      if (await commit({ action: id ? 'fund.update' : 'fund.create', id: id || undefined, name: data.get('name'), currency: data.get('currency'), initialMinor, color: data.get('color'), icon: data.get('icon') })) dialog.close();
    } else if (kind === 'category') {
      if (await commit({ action: id ? 'category.update' : 'category.create', id: id || undefined, name: data.get('name'), parentId: data.get('parentId') || null, color: data.get('color') })) dialog.close();
    } else if (kind === 'limit') {
      const existing = state.limits.find(item => item.id === id);
      const currency = existing?.currency || data.get('currency');
      const defaultMinor = parseMoney(amountText, currency);
      const command = { action: id ? 'limit.updateFuture' : 'limit.create', id: id || undefined, name: data.get('name'), currency, defaultMinor, frequency: existing?.frequency || data.get('frequency'), startDate: existing?.startDate || data.get('startDate'), rollover: data.get('rollover'), categoryIds: data.getAll('limitCategory'), accountIds: data.getAll('limitAccount') };
      if (await commit(command)) { dialog.close(); if (!id) location.hash = `#limite/${state.limits.at(-1).id}`; }
    } else if (kind === 'period-correction') {
      const limit = state.limits.find(item => item.id === id); const baseMinor = parseMoney(amountText, limit.currency);
      if (await commit({ action: 'limit.correctPeriod', id, periodId: form.dataset.periodId, baseMinor })) dialog.close();
    } else if (kind === 'account') {
      const initial = parseMoney(amountText, data.get('currency'));
      if (initial < 0) throw new TypeError('Indicá la cantidad sin signo y elegí el efecto');
      const initialMinor = data.get('initialDirection') === 'negative' ? -initial : initial;
      if (await commit({ action: id ? 'account.update' : 'account.create', id: id || undefined, name: data.get('name'), type: data.get('accountType'), currency: data.get('currency'), initialMinor })) dialog.close();
    } else if (kind === 'transfer') {
      const transferKind = form.dataset.transferKind;
      const entities = transferKind === 'fund' ? state.funds : state.accounts;
      const from = entities.find(item => item.id === data.get('fromId'));
      const to = entities.find(item => item.id === data.get('toId'));
      if (!from || !to || from.currency !== to.currency || from.id === to.id) throw new TypeError('Elegí dos destinos distintos de la misma moneda');
      const amountMinor = parseMoney(amountText, from.currency);
      if (amountMinor <= 0) throw new TypeError('La cantidad debe ser mayor que cero');
      if (transferKind === 'fund') {
        const previous = state.transfers.find(item => item.id === id);
        const releasable = previous?.kind === 'fund' && previous.fromId === from.id ? previous.amountMinor : 0;
        if (amountMinor > fundSummary(state, from.id).availableMinor + releasable && !confirm('La transferencia supera lo disponible. El fondo origen quedará en déficit. ¿Continuar?')) return;
      }
      if (await commit({ action: id ? 'transfer.update' : 'transfer.create', id: id || undefined, kind: transferKind, fromId: from.id, toId: to.id, currency: from.currency, amountMinor, concept: data.get('concept'), date: data.get('date') })) dialog.close();
    } else if (kind === 'income' || kind === 'adjustment') {
      const account = state.accounts.find(item => item.id === data.get('accountId'));
      if (!account) throw new TypeError('Elegí una cuenta');
      let amountMinor = parseMoney(amountText, account.currency);
      if (amountMinor <= 0) throw new TypeError('La cantidad debe ser mayor que cero');
      if (kind === 'adjustment' && data.get('direction') === 'negative') amountMinor = -amountMinor;
      if (await commit({ action: id ? 'transaction.update' : 'transaction.create', id: id || undefined, type: kind, accountId: account.id, currency: account.currency, amountMinor, concept: data.get('concept'), date: data.get('date') })) dialog.close();
    } else {
      const fund = state.funds.find(item => item.id === data.get('fundId'));
      const account = state.accounts.find(item => item.id === data.get('accountId'));
      const existing = id && (state.transactions.find(item => item.id === id) || state.allocationEvents.find(item => item.id === id));
      const currency = fund?.currency || account?.currency || existing?.currency;
      if (!currency) throw new TypeError('Elegí un fondo o una cuenta');
      let lines;
      let amountMinor;
      if (kind === 'expense' && form.dataset.split === 'true') {
        lines = [...form.querySelectorAll('.split-line')].map(row => {
          const value = name => row.querySelector(`[name="${name}"]`).value;
          return { id: row.dataset.lineId || undefined, concept: value('lineConcept'), amountMinor: parseMoney(value('lineAmount'), currency), fundId: value('lineFund') || null, categoryId: value('lineCategory') || null };
        });
        if (lines.length < 2 || lines.some(line => !line.concept.trim() || line.amountMinor <= 0)) throw new TypeError('Cada línea necesita concepto y cantidad positiva');
        amountMinor = sumMinor(lines.map(line => line.amountMinor));
      } else {
        amountMinor = parseMoney(amountText, currency);
      }
      if (amountMinor <= 0) throw new TypeError('La cantidad debe ser mayor que cero');
      if (['topUp', 'withdrawal'].includes(kind) && !fund) throw new TypeError('Elegí un fondo');
      if (kind === 'refund' && !data.get('refundOfLineId')) throw new TypeError('Elegí el gasto original');
      if (kind === 'withdrawal') {
        const summary = fundSummary(state, fund.id);
        const previous = existing?.type === 'withdrawal' ? existing.amountMinor : 0;
        if (amountMinor - previous > summary.availableMinor && !confirm('Este retiro supera lo disponible. El fondo quedará en déficit. ¿Continuar?')) return;
      }
      const command = { action: ['expense', 'refund'].includes(kind) ? (id ? 'transaction.update' : 'transaction.create') : (id ? 'allocation.update' : 'allocation.create'), id: id || undefined, type: kind, currency, accountId: account?.id || null, fundId: fund?.id || null, amountMinor, concept: data.get('concept'), date: data.get('date'), categoryId: data.get('categoryId') || null, refundOfLineId: data.get('refundOfLineId') || null, lines };
      if (await commit(command)) dialog.close();
    }
  } catch (error) { document.querySelector('#form-error').textContent = error.message; }
});
dialog.addEventListener('close', () => { pendingDelete = null; form.replaceChildren(); lastFocus?.focus(); });

document.addEventListener('click', async event => {
  const target = event.target.closest('[data-action]'); if (!target) return;
  const action = target.dataset.action, id = target.dataset.id;
  try {
    if (action === 'toggle-privacy') { privacyHidden = !privacyHidden; render(); playAldo('privacidad'); return; }
    if (action.startsWith('delete-entity-')) {
      const kind = action.slice('delete-entity-'.length);
      const labels = { fund: 'fondo', goal: 'meta', account: 'cuenta', category: 'categoría', limit: 'límite', debt: 'deuda', recurring: 'recurrencia' };
      const collections = { fund: state.funds, goal: state.goals, account: state.accounts, category: state.categories, limit: state.limits, debt: state.debts, recurring: state.recurringTemplates };
      if (!labels[kind]) throw new TypeError('Elemento no admitido');
      const entity = collections[kind].find(item => item.id === id);
      if (!entity) throw new TypeError('Elemento inexistente');
      openDeletePreview({ action: 'entity.delete', kind, id, cascade: true }, `${labels[kind]} «${entity.name || entity.counterparty}»`, kind === 'fund' ? '#fondos' : kind === 'goal' || kind === 'debt' || kind === 'recurring' ? '#planes' : kind === 'account' ? '#cuentas' : kind === 'limit' ? '#presupuestos' : '#mas');
      return;
    }
    if (action === 'recover-draft') { state = draft.state; recoveryChoice = false; setStatus('Borrador recuperado · pendiente de confirmar', 'pending'); render(); return; }
    if (action === 'discard-draft') { await discardCurrentDraft(); return; }
    if (action === 'save-now') { await saveNow(); return; }
    if (action === 'reload') { location.reload(); return; }
    if (action === 'activate-update') { if (!draft && pendingUpdate) pendingUpdate.postMessage({ type: 'SKIP_WAITING' }); return; }
    if (action === 'drive-configure') {
      const clientId = document.querySelector('#drive-client-id').value.trim();
      if (!validClientId(clientId)) throw new Error('Ingresá un ID de cliente OAuth web válido.');
      if (clientId !== driveSettings.clientId) { disconnectDrive(); driveReady = false; driveFiles = []; }
      await configureDrive(db, clientId, true); driveSettings = await loadDriveSettings(db);
      driveIssue = 'Configuración guardada. Prepará y conectá Google para enviar la cola.'; render(); return;
    }
    if (action === 'drive-pause') {
      await configureDrive(db, driveSettings.clientId, false); driveSettings = await loadDriveSettings(db);
      disconnectDrive(); driveFiles = []; driveDivergence = null; clearTimeout(driveTimer);
      driveIssue = 'Respaldo pausado. Las copias existentes y pendientes se conservaron.'; render(); return;
    }
    if (action === 'drive-prepare') {
      if (!navigator.onLine) throw new Error('Se necesita conexión para preparar Google.');
      driveIssue = 'Preparando conexión…'; render();
      await prepareDriveAuth(); driveReady = true; driveIssue = 'Listo. Pulsá Conectar Google para autorizar Drive.'; render(); return;
    }
    if (action === 'drive-connect') {
      await connectDrive(driveSettings.clientId);
      driveIssue = ''; driveDivergence = null; render();
      await refreshDriveFiles(); await flushDriveQueue(); return;
    }
    if (action === 'drive-disconnect') { disconnectDrive(); driveFiles = []; driveIssue = 'Conexión cerrada en esta sesión. Los pendientes siguen en este dispositivo.'; render(); return; }
    if (action === 'drive-refresh') { await refreshDriveFiles(); await flushDriveQueue(); return; }
    if (action === 'drive-keep-local') { allowDivergentUpload = true; driveDivergence = null; await flushDriveQueue(); return; }
    if (action === 'drive-preview' || action === 'drive-download') {
      const file = driveFiles.find(item => item.id === id);
      if (!file) throw new Error('La copia remota ya no está disponible.');
      const result = await createDriveApi(activeDriveToken()).download(file);
      if (action === 'drive-preview') {
        if (draft || recoveryChoice || conflict) throw new Error('Resolvé el borrador o conflicto antes de revisar una restauración.');
        openImportPreview(result.backup);
      } else downloadBlob(new Blob([result.text], { type: 'application/json' }), file.name || `saldo-drive-${file.appProperties.snapshotId}.json`);
      return;
    }
    if (action === 'export-json') { exportJson(); return; }
    if (action === 'export-draft') { exportJson('draft'); return; }
    if (action === 'export-csv') {
      if (draft && !confirm('El CSV incluirá solo la versión confirmada. ¿Descargar?')) return;
      downloadBlob(new Blob([makeCsv(committed)], { type: 'text/csv;charset=utf-8' }), `saldo-movimientos-${todayLocal()}.csv`);
      setStatus('CSV descargado; no es un respaldo completo', 'saved'); return;
    }
    if (action === 'import-json') { if (draft || recoveryChoice || conflict) throw new Error('Resolvé el borrador o conflicto antes de importar'); document.querySelector('#backup-input').click(); return; }
    if (action === 'import-csv') { if (draft || recoveryChoice || conflict) throw new Error('Resolvé el borrador o conflicto antes de importar'); document.querySelector('#csv-input').click(); return; }
    if (action === 'restore-before-import') {
      if (draft || recoveryChoice || conflict) throw new Error('Resolvé el borrador o conflicto antes de restaurar');
      const source = await readRecovery(db, 'before-import');
      if (!source) throw new Error('Todavía no hay copia anterior a una importación');
      openImportPreview({ kind: 'committed', snapshot: source }); return;
    }
    if (action === 'restore-migration') {
      if (draft || recoveryChoice || conflict) throw new Error('Resolvé el borrador o conflicto antes de restaurar');
      const source = await readRecovery(db, migrationRecovery);
      if (!source) throw new Error('No hay copia anterior a la migración');
      openImportPreview({ kind: 'committed', snapshot: migrateState(source) }); return;
    }
    if (action === 'undo') {
      if (!confirm('¿Deshacer el último cambio confirmado?')) return;
      committed = await undoLast(db, committed.revision); state = committed; reportFilter.currency = defaultCurrency(); undoAvailable = false;
      setStatus('Último cambio deshecho', 'saved'); broadcastRevision(); queueFileBackup(committed); scheduleDriveBackup(); render(); return;
    }
    if (action === 'apply-theme') {
      await commit({ action: 'preferences.update', theme: document.querySelector('#theme-select').value }); return;
    }
    if (action === 'apply-default-currency') {
      const chosen = document.querySelector('#default-currency-select').value;
      currencyDigits(chosen);
      if (await commit({ action: 'preferences.update', defaultCurrency: chosen })) reportFilter.currency = chosen;
      return;
    }
    if (action === 'toggle-view') { await commit({ action: 'preferences.update', viewMode: state.preferences.viewMode === 'advanced' ? 'simple' : 'advanced' }); return; }
    if (action === 'open-reports') { location.hash = '#estadisticas'; return; }
    if (action === 'open-plans') { location.hash = '#planes'; return; }
    if (action === 'open-distribution') { location.hash = '#distribucion'; return; }
    if (action === 'open-guide') { location.hash = '#guia'; return; }
    if (action === 'open-search') { location.hash = '#buscar'; return; }
    if (action === 'open-reset') { openReset(); return; }
    if (action === 'open-limits') { location.hash = '#fondos'; return; }
    if (action === 'persist-storage') {
      if (!navigator.storage?.persist) throw new Error('Este navegador no ofrece almacenamiento persistente');
      const granted = await navigator.storage.persist();
      setStatus(granted ? 'Almacenamiento persistente concedido' : 'El navegador no concedió almacenamiento persistente', granted ? 'saved' : 'pending'); return;
    }
    if (action === 'save-file') {
      if (draft && !confirm('El archivo incluirá solo la versión confirmada. ¿Continuar?')) return;
      const text = makeBackup(committed);
      const name = `saldo-respaldo-${todayLocal()}.json`;
      const handle = await pickAndWrite(text, name);
      if (handle) {
        fileHandle = handle;
        try { await storeFileHandle(db, handle); fileStatus = 'Guardado y vinculado para esta sesión'; }
        catch { fileStatus = 'Guardado; el navegador no permitió recordar el archivo'; }
      } else { downloadBlob(new Blob([text], { type: 'application/json' }), name); fileStatus = 'Descarga creada; este navegador no permite vincular el archivo'; }
      setStatus('Respaldo escrito en archivo', 'saved'); render(); return;
    }
    if (action === 'unlink-file') { await clearFileHandle(db); fileHandle = null; fileStatus = 'Sin archivo vinculado'; render(); return; }
    if (action === 'new-fund') openFund();
    if (action === 'new-distribution') openDistribution(state.transactions.find(item => item.id === id));
    if (action === 'revert-distribution') openDistributionRevert(state.distributions.find(item => item.id === id));
    if (action === 'new-goal') openGoal();
    if (action === 'edit-goal') openGoal(state.goals.find(item => item.id === id));
    if (action === 'open-goal') location.hash = `#meta/${id}`;
    if (action === 'goal-contribution' || action === 'goal-withdrawal') openGoalEvent(state.goals.find(item => item.id === id), action === 'goal-contribution' ? 'contribution' : 'withdrawal');
    if (action === 'delete-goal-event') { openDeletePreview({ action: 'goal.event.delete', id }, 'aporte o retiro'); return; }
    if (action === 'archive-goal') { const goal = state.goals.find(item => item.id === id); if (goal && confirm(goal.archivedAt ? '¿Reactivar esta meta?' : '¿Archivar esta meta? El historial se conservará.')) await commit({ action: 'goal.archive', id, archive: !goal.archivedAt }); }
    if (action === 'new-debt') openDebt();
    if (action === 'edit-debt') openDebt(state.debts.find(item => item.id === id));
    if (action === 'open-debt') location.hash = `#deuda/${id}`;
    if (action === 'new-debt-payment') openDebtPayment(state.debts.find(item => item.id === id));
    if (action === 'delete-debt-payment') { openDeletePreview({ action: 'debt.payment.delete', id }, 'pago de deuda'); return; }
    if (action === 'archive-debt') { const debt = state.debts.find(item => item.id === id); if (debt && confirm(debt.archivedAt ? '¿Reactivar esta deuda?' : '¿Archivar esta deuda? Los pagos se conservarán.')) await commit({ action: 'debt.archive', id, archive: !debt.archivedAt }); }
    if (action === 'new-recurring') openRecurring();
    if (action === 'edit-recurring') openRecurring(state.recurringTemplates.find(item => item.id === id));
    if (action === 'archive-recurring') { const template = state.recurringTemplates.find(item => item.id === id); if (template && confirm('¿Archivar esta recurrencia? Los vencimientos pendientes se quitarán y los confirmados se conservarán.')) await commit({ action: 'recurring.archive', id, archive: true }); }
    if (action === 'edit-occurrence') openOccurrenceEdit(state.occurrences.find(item => item.id === id));
    if (action === 'skip-occurrence' && confirm('¿Saltar este vencimiento sin registrar movimiento?')) await commit({ action: 'occurrence.skip', id });
    if (action === 'confirm-occurrence') openOccurrenceConfirm(state.occurrences.find(item => item.id === id));
    if (action === 'edit-fund') openFund(state.funds.find(item => item.id === id));
    if (action === 'open-fund') location.hash = `#fondo/${id}`;
    if (action === 'open-accounts') location.hash = '#cuentas';
    if (action === 'new-account') openAccount();
    if (action === 'edit-account') openAccount(state.accounts.find(item => item.id === id));
    if (action === 'open-account') location.hash = `#cuenta/${id}`;
    if (action === 'archive-account') {
      const account = state.accounts.find(item => item.id === id);
      if (account && confirm(account.archivedAt ? '¿Reactivar esta cuenta?' : '¿Archivar esta cuenta? Sus movimientos seguirán disponibles.')) await commit({ action: 'account.archive', id, archive: !account.archivedAt });
    }
    if (action === 'archive-fund') { const fund = state.funds.find(item => item.id === id); if (fund && confirm(fund.archivedAt ? '¿Reactivar este fondo?' : '¿Archivar este fondo? Su historial se conservará.')) await commit({ action: 'fund.archive', id, archive: !fund.archivedAt }); return; }
    if (action === 'new-category') openCategory();
    if (action === 'edit-category') openCategory(state.categories.find(item => item.id === id));
    if (action === 'archive-category') { const category = state.categories.find(item => item.id === id); if (category && confirm(category.archivedAt ? '¿Reactivar esta categoría?' : '¿Archivar esta categoría? Sus movimientos y límites históricos se conservarán.')) await commit({ action: 'category.archive', id, archive: !category.archivedAt }); }
    if (action === 'new-limit') openLimit();
    if (action === 'edit-limit') openLimit(state.limits.find(item => item.id === id));
    if (action === 'open-limit') location.hash = `#limite/${id}`;
    if (action === 'duplicate-limit') { const limit = state.limits.find(item => item.id === id); if (limit) { const rule = limit.pendingRule || limit; if (await commit({ action: 'limit.create', name: `${limit.name} copia`, currency: limit.currency, startDate: todayLocal(), frequency: limit.frequency, defaultMinor: rule.defaultMinor, rollover: rule.rollover, categoryIds: rule.categoryIds, accountIds: rule.accountIds })) location.hash = `#limite/${state.limits.at(-1).id}`; } }
    if (action === 'archive-limit') { const limit = state.limits.find(item => item.id === id); if (limit && confirm(limit.archivedAt ? '¿Reactivar este límite?' : '¿Archivar este límite? El historial seguirá disponible.')) await commit({ action: 'limit.archive', id, archive: !limit.archivedAt }); }
    if (action === 'correct-period') { const period = state.periods.find(item => item.id === id); if (period) openPeriodCorrection(period); }
    if (['new-expense', 'new-refund', 'new-topup', 'new-withdrawal'].includes(action)) openEntry({ 'new-expense': 'expense', 'new-refund': 'refund', 'new-topup': 'topUp', 'new-withdrawal': 'withdrawal' }[action], id);
    if (action === 'account-expense') openEntry('expense', null, null, id);
    if (action === 'account-refund') openEntry('refund', null, null, id);
    if (action === 'new-income') openAccountEntry('income', id);
    if (action === 'new-adjustment') openAccountEntry('adjustment', id);
    if (action === 'fund-transfer') openTransfer('fund', id);
    if (action === 'account-transfer') openTransfer('account', id);
    if (action === 'edit-entry') {
      const item = state.transactions.find(entry => entry.id === id) || state.allocationEvents.find(entry => entry.id === id) || state.transfers.find(entry => entry.id === id);
      if (!item) throw new TypeError('Movimiento inexistente');
      if (item.kind) openTransfer(item.kind, item.fromId, item);
      else if (item.type === 'income' || item.type === 'adjustment') openAccountEntry(item.type, item.accountId, item);
      else openEntry(item.type, item.fundId || item.lines?.[0]?.fundId || null, item, item.accountId);
    }
    if (action === 'delete-entry') { const entry = state.transactions.find(item => item.id === id) || state.allocationEvents.find(item => item.id === id) || state.transfers.find(item => item.id === id); openDeletePreview({ action: 'entry.delete', id, cascade: true }, `movimiento «${entry?.concept || id.slice(0, 8)}»`); return; }
  } catch (error) { if (error.name !== 'AbortError') setStatus(error.message, 'error'); }
});
document.addEventListener('input', event => { if (event.target.id === 'search') { filter.query = event.target.value; refreshTransactions(); } if (event.target.id === 'universal-search') { universalQuery = event.target.value; refreshSearch(); } });
document.addEventListener('change', async event => {
  if (event.target.id === 'theme-select') {
    updateTheme(event.target.value);
    return;
  }
  if (event.target.id === 'type-filter') { filter.type = event.target.value; refreshTransactions(); }
  if (event.target.id === 'fund-filter') { filter.fund = event.target.value; refreshTransactions(); }
  if (event.target.id === 'account-filter') { filter.account = event.target.value; refreshTransactions(); }
  if (event.target.id === 'report-month') { reportFilter.month = event.target.value; render(); }
  if (event.target.id === 'report-currency') { reportFilter.currency = event.target.value; reportFilter.account = 'all'; render(); }
  if (event.target.id === 'report-account') { reportFilter.account = event.target.value; render(); }
  if (event.target.id === 'report-category') { reportFilter.category = event.target.value; render(); }
  if (event.target.id === 'mode-select') {
    try { await setMode(db, event.target.value); mode = event.target.value; setStatus(`Modo ${mode === 'manual' ? 'manual' : 'automático'} activo`, 'saved'); render(); }
    catch (error) { event.target.value = mode; setStatus(error.message, 'error'); }
  }
  if (event.target.id === 'backup-input' && event.target.files?.[0]) {
    const file = event.target.files[0]; event.target.value = '';
    try {
      openImportPreview(parseBackup(await file.text()));
    } catch (error) { setStatus(`No se importó: ${error.message}`, 'error'); }
  }
  if (event.target.id === 'csv-input' && event.target.files?.[0]) {
    const file = event.target.files[0]; event.target.value = '';
    try {
      if (file.size > MAX_CSV_BYTES) throw new TypeError('CSV demasiado grande (máximo 2 MB)');
      openCsvImport(parseCsv(await file.text()), file.name);
    } catch (error) { setStatus(`No se importó: ${error.message}`, 'error'); }
  }
});
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
window.addEventListener('online', () => { if (driveSettings.enabled && activeDriveToken()) scheduleDriveBackup(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (state?.preferences.theme === 'system') updateTheme(); });
window.addEventListener('beforeunload', event => { if (draft) { event.preventDefault(); event.returnValue = ''; } });

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) { document.documentElement.dataset.swState = 'unsupported'; return; }
  try {
    document.documentElement.dataset.swState = 'registering';
    const registration = await navigator.serviceWorker.register('./sw.js', { scope: './' });
    const reportState = () => { document.documentElement.dataset.swState = navigator.serviceWorker.controller ? 'controlled' : registration.active?.state || registration.installing?.state || registration.waiting?.state || 'registered'; };
    reportState();
    registration.installing?.addEventListener('statechange', reportState);
    navigator.serviceWorker.addEventListener('controllerchange', reportState);
    const checkWaiting = () => { if (registration.waiting && navigator.serviceWorker.controller) { pendingUpdate = registration.waiting; render(); } };
    checkWaiting();
    registration.addEventListener('updatefound', () => registration.installing?.addEventListener('statechange', checkWaiting));
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (pendingUpdate && !draft && !dialog.open) location.reload(); });
  } catch (error) { document.documentElement.dataset.swState = 'failed'; setStatus(`Offline no disponible: ${error.message}`, 'error'); }
}

try {
  mountNavIcons();
  db = await openDatabase(() => { conflict = true; setStatus('La base de datos cambió en otra pestaña; recargá', 'error'); render(); });
  const workspace = await loadWorkspace(db);
  committed = workspace.committed; draft = workspace.draft; mode = workspace.mode;
  const offerOnboarding = !draft && shouldShowOnboarding(committed, onboardingSeen());
  previousImportAvailable = !!(await readRecovery(db, 'before-import'));
  undoAvailable = !!workspace.undo && workspace.undo.fromRevision === committed.revision;
  recoveryChoice = !!draft; state = committed; reportFilter.currency = defaultCurrency();
  if (!draft && (needsPeriodAdvance(committed) || needsOccurrenceAdvance(committed))) { committed = await saveCommitted(db, committed.revision, mutate(committed, { action: 'period.ensure' })); state = committed; undoAvailable = true; }
  migrationRecovery = await readRecovery(db, 'before-v6') ? 'before-v6' : await readRecovery(db, 'before-v5') ? 'before-v5' : await readRecovery(db, 'before-v4') ? 'before-v4' : false;
  driveSettings = await loadDriveSettings(db);
  try { fileHandle = await loadFileHandle(db); if (fileHandle) fileStatus = 'Vinculado; se comprobará permiso al guardar'; } catch { fileStatus = 'No se pudo leer el archivo vinculado'; }
  if ('BroadcastChannel' in window) {
    channel = new BroadcastChannel('saldo-v2');
    channel.onmessage = event => {
      const message = event.data;
      if (message && (message.datasetId !== committed.datasetId || message.revision !== committed.revision || message.snapshotId !== committed.snapshotId)) {
        conflict = true; setStatus('Otra pestaña actualizó los datos; recargá', 'error'); render();
      }
    };
  }
  setStatus(draft ? 'Borrador recuperable en este navegador' : 'Guardado en este dispositivo', draft ? 'pending' : 'saved');
  render(); registerServiceWorker();
  if (offerOnboarding) showOnboarding({
    steps: GUIDE_STEPS,
    currencies: CURRENCY_CHOICES,
    currency: defaultCurrency(),
    saveCurrency: async chosen => {
      if (chosen === defaultCurrency()) return true;
      const saved = await commit({ action: 'preferences.update', defaultCurrency: chosen });
      if (saved) reportFilter.currency = chosen;
      return saved;
    },
    openCompass: () => {
      compassLearningRequested = true;
      if (route() === 'brujula') render();
      else location.hash = '#brujula';
    }
  });
} catch (error) {
  setStatus(`No se pudo abrir el almacenamiento: ${error.message}`, 'error');
  main.append(empty('No se pudo cargar SALDO', 'El navegador conservó los datos existentes. Revisá el almacenamiento y recargá la página.'));
}
