const SEEN_KEY = 'saldo-inicio-guiado-v1';

export function shouldShowOnboarding(workspace, seen) {
  return !seen && workspace.revision === 0 &&
    ['accounts', 'funds', 'transactions', 'goals', 'debts', 'categories', 'limits', 'distributions'].every(key => !workspace[key]?.length);
}

export function onboardingSeen() {
  try { return localStorage.getItem(SEEN_KEY) === 'done'; }
  catch { return false; }
}

export function showOnboarding({ steps, currencies, methods, currency, saveCurrency, openCompass }) {
  const dialog = document.createElement('dialog');
  dialog.className = 'onboarding-dialog'; dialog.setAttribute('aria-labelledby', 'onboarding-title');
  document.body.append(dialog);
  let page = 0;
  let chosenCurrency = currency;
  let chosenMethod = '';
  let pending = false;
  const total = steps.length + 3;
  const element = (tag, className, value) => {
    const item = document.createElement(tag); item.className = className;
    if (value != null) item.textContent = value;
    return item;
  };
  const control = (label, className, callback) => {
    const item = element('button', className, label); item.type = 'button'; item.addEventListener('click', callback); return item;
  };
  const finish = () => {
    if (pending) return;
    try { localStorage.setItem(SEEN_KEY, 'done'); } catch { /* La sesión actual puede continuar. */ }
    dialog.close(); dialog.remove();
  };
  dialog.addEventListener('cancel', event => { event.preventDefault(); if (!pending) finish(); });
  const draw = () => {
    dialog.replaceChildren();
    const header = element('div', 'onboarding-top');
    header.append(element('span', 'eyebrow', `SALDO · ${page + 1} de ${total}`), control('Omitir guía', 'text-button', finish));
    dialog.append(header);
    const body = element('div', 'onboarding-body');
    if (page === 0) {
      const mark = element('div', 'onboarding-brand');
      for (const theme of ['ec', 'hc', 'ed', 'hd']) {
        const image = element('img', `brand-logo-${theme}`); image.src = `assets/saldo/marca/logo-vertical-${theme}.svg?v=3`;
        image.alt = theme === 'ec' ? 'saldo.' : ''; mark.append(image);
      }
      body.append(mark, element('h2', '', 'Bienvenido a SALDO'), element('p', '', 'Tu dinero, con claridad. Elegí tu moneda, conocé los pasos básicos y, si querés, explorá un modelo en Brújula financiera.'));
    } else if (page === 1) {
      body.append(element('h2', '', 'Elegí tu moneda general'));
      const label = element('label', 'onboarding-field', 'Moneda para nuevos registros');
      const select = element('select', ''); select.id = 'onboarding-currency';
      for (const [code, name] of currencies) { const option = element('option', '', name); option.value = code; select.append(option); }
      select.value = chosenCurrency; select.addEventListener('change', () => { chosenCurrency = select.value; }); label.append(select);
      body.append(label, element('p', 'muted', 'Se preseleccionará al crear fondos, cuentas y otros registros. Podés cambiarla después en Más. No convierte cantidades existentes ni mezcla monedas.'));
    } else if (page < total - 1) {
      const [number, title, description] = steps[page - 2];
      body.append(element('span', 'guide-number', number), element('h2', '', title), element('p', 'muted', description));
      body.append(element('p', 'onboarding-note', 'Podés omitir esta guía cuando quieras. No modifica tus datos.'));
    } else {
      body.append(element('h2', '', 'Empezá a tu manera'), element('p', '', 'Podés entrar a SALDO o explorar un perfil de distribución en Brújula financiera. Elegirlo solo prepara una simulación editable con cifras de ejemplo.'));
      const label = element('label', 'onboarding-field', 'Perfil para explorar (opcional)');
      const select = element('select', ''); select.id = 'onboarding-method';
      const blank = element('option', '', 'Elegir después en Brújula'); blank.value = ''; select.append(blank);
      for (const [key, model] of methods) { const option = element('option', '', model.name); option.value = key; select.append(option); }
      select.value = chosenMethod; select.addEventListener('change', () => { chosenMethod = select.value; description.textContent = chosenMethod ? methods.find(([key]) => key === chosenMethod)[1].desc : 'Podés comparar los modelos antes de elegir uno.'; });
      label.append(select); body.append(label);
      const description = element('p', 'muted', 'Podés comparar los modelos antes de elegir uno.'); body.append(description);
      body.append(element('p', 'onboarding-note', 'La simulación no crea fondos ni registra ingresos. En Brújula podés revisar una vista previa antes de crear fondos vacíos.'));
    }
    dialog.append(body);
    const error = element('p', 'onboarding-error'); error.setAttribute('role', 'alert'); dialog.append(error);
    const actions = element('div', 'onboarding-actions');
    if (page > 0) actions.append(control('Atrás', 'outline-button', () => { page--; draw(); }));
    if (page === total - 1) {
      actions.append(control('Entrar a SALDO', 'outline-button', finish));
      actions.append(control('Explorar Brújula', 'primary-button', () => {
        try { openCompass(chosenMethod, chosenCurrency); finish(); }
        catch (problem) { error.textContent = problem.message; }
      }));
    } else actions.append(control(page === 1 ? 'Guardar moneda y seguir' : 'Siguiente', 'primary-button', async () => {
      if (pending) return;
      if (page === 1) {
        pending = true;
        try { if (!await saveCurrency(chosenCurrency)) { error.textContent = 'No se pudo guardar la moneda. Revisá el estado de guardado.'; return; } }
        catch (problem) { error.textContent = `No se pudo guardar la moneda: ${problem.message}`; return; }
        finally { pending = false; }
      }
      page++; draw();
    }));
    dialog.append(actions);
  };
  draw(); dialog.showModal();
}
