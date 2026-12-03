const CURRENCY_DETAILS = [
  ['CRC', 'Colón costarricense', 2], ['USD', 'Dólar estadounidense', 2], ['EUR', 'Euro', 2],
  ['GTQ', 'Quetzal guatemalteco', 2], ['HNL', 'Lempira hondureña', 2], ['NIO', 'Córdoba nicaragüense', 2],
  ['PAB', 'Balboa panameño', 2], ['BZD', 'Dólar beliceño', 2], ['MXN', 'Peso mexicano', 2],
  ['COP', 'Peso colombiano', 0], ['PEN', 'Sol peruano', 2], ['CLP', 'Peso chileno', 0],
  ['ARS', 'Peso argentino', 2], ['BRL', 'Real brasileño', 2], ['BOB', 'Boliviano', 2],
  ['DOP', 'Peso dominicano', 2], ['PYG', 'Guaraní paraguayo', 0], ['UYU', 'Peso uruguayo', 2],
  ['VES', 'Bolívar venezolano', 2]
];
export const CURRENCIES = Object.freeze(Object.fromEntries(CURRENCY_DETAILS.map(([code, , digits]) => [code, digits])));
export const CURRENCY_CHOICES = Object.freeze(CURRENCY_DETAILS.map(([code, name]) => Object.freeze([code, `${name} (${code})`])));
const MAX = BigInt(Number.MAX_SAFE_INTEGER);

export function assertMinor(value) {
  if (!Number.isSafeInteger(value)) throw new RangeError('Importe fuera del rango seguro');
  return value;
}

export function sumMinor(values) {
  const total = values.reduce((sum, value) => sum + BigInt(assertMinor(value)), 0n);
  if (total > MAX || total < -MAX) throw new RangeError('Total fuera del rango seguro');
  return Number(total);
}

export function currencyDigits(currency) {
  if (!Object.hasOwn(CURRENCIES, currency)) throw new TypeError('Moneda no admitida');
  return CURRENCIES[currency];
}

export function parseMoney(input, currency = 'CRC') {
  const digits = currencyDigits(currency);
  let raw = String(input).trim().replace(/\s|\u00a0/g, '');
  if (!raw || /^[-+]/.test(raw) || !/^[\d.,]+$/.test(raw)) throw new TypeError('Escribí un importe válido y no negativo');
  const separators = [...raw.matchAll(/[.,]/g)];
  let decimal = '';
  if (separators.length) {
    const last = separators.at(-1).index;
    const suffix = raw.slice(last + 1);
    if (suffix.length > 0 && suffix.length <= digits && /^\d+$/.test(suffix)) {
      decimal = suffix;
      raw = raw.slice(0, last);
    }
  }
  if (raw.includes('.') || raw.includes(',')) {
    const groups = raw.split(/[.,]/);
    if (!groups[0] || groups.slice(1).some(group => !/^\d{3}$/.test(group))) throw new TypeError('Separadores de miles inválidos');
    raw = groups.join('');
  }
  if (!/^\d+$/.test(raw)) throw new TypeError('Importe inválido');
  const minor = BigInt(raw) * 10n ** BigInt(digits) + BigInt(decimal.padEnd(digits, '0') || '0');
  if (minor > MAX) throw new RangeError('Importe fuera del rango seguro');
  return Number(minor);
}

export function formatMoney(minor, currency = 'CRC') {
  assertMinor(minor);
  const digits = currencyDigits(currency);
  const factor = 10n ** BigInt(digits);
  const absolute = BigInt(minor) < 0n ? -BigInt(minor) : BigInt(minor);
  const whole = absolute / factor;
  const fraction = absolute % factor;
  const formatter = new Intl.NumberFormat('es-CR', { style: 'currency', currency, currencyDisplay: 'code', minimumFractionDigits: 0, maximumFractionDigits: 0 });
  const parts = formatter.formatToParts(whole);
  const lastNumber = parts.findLastIndex(part => part.type === 'integer' || part.type === 'group');
  if (fraction !== 0n) {
    const separator = new Intl.NumberFormat('es-CR').formatToParts(1.1).find(part => part.type === 'decimal').value;
    parts.splice(lastNumber + 1, 0, { value: separator + String(fraction).padStart(digits, '0') });
  }
  return `${minor < 0 ? '-' : ''}${parts.map(part => part.value).join('')}`;
}

export function minorToInput(minor, currency = 'CRC') {
  assertMinor(minor);
  const factor = 10n ** BigInt(currencyDigits(currency));
  const value = BigInt(minor);
  const absolute = value < 0n ? -value : value;
  const fraction = absolute % factor;
  return `${value < 0n ? '-' : ''}${absolute / factor}${fraction ? `.${String(fraction).padStart(currencyDigits(currency), '0')}` : ''}`;
}

export function percentOf(numerator, denominator) {
  assertMinor(numerator); assertMinor(denominator);
  return denominator <= 0 ? null : Number((BigInt(numerator) * 10000n + BigInt(denominator) / 2n) / BigInt(denominator)) / 100;
}
