import test from 'node:test';
import assert from 'node:assert/strict';
import { CURRENCIES, CURRENCY_CHOICES, currencyDigits, parseMoney, formatMoney, minorToInput } from '../src/domain/money.js';
import { newState, mutate, validateState } from '../src/domain/ledger.js';
import { makeBackup, parseBackup } from '../src/data/backup.js';
import { compassDefaults, validateCompass } from '../src/domain/compass.js';

test('las monedas ofrecidas tienen metadatos coherentes y unidades menores exactas', () => {
  assert.deepEqual(CURRENCY_CHOICES.map(([code]) => code), Object.keys(CURRENCIES));
  for (const [code, digits] of Object.entries(CURRENCIES)) {
    assert.equal(parseMoney('1234', code), 1234 * 10 ** digits);
    assert.match(formatMoney(1234 * 10 ** digits, code), new RegExp(code));
  }
  assert.equal(currencyDigits('GTQ'), 2);
  assert.equal(parseMoney('1.234,56', 'GTQ'), 123456);
  for (const code of ['COP', 'CLP', 'PYG']) {
    assert.equal(currencyDigits(code), 0);
    assert.equal(parseMoney('1.234', code), 1234);
    assert.equal(minorToInput(1234, code), '1234');
    assert.match(formatMoney(1234, code), new RegExp(code));
    assert.throws(() => parseMoney('1,50', code));
  }
  assert.throws(() => currencyDigits('XYZ'), /Moneda no admitida/);
});

test('la moneda predeterminada no convierte datos y conserva respaldos anteriores', () => {
  const old = newState('moneda-anterior');
  delete old.preferences.defaultCurrency;
  assert.equal(validateState(old), old);
  const withFund = mutate(old, { action: 'fund.create', id: 'fondo-crc', name: 'Existente', currency: 'CRC', initialMinor: 12345 });
  const changed = mutate(withFund, { action: 'preferences.update', defaultCurrency: 'GTQ' });
  assert.equal(changed.preferences.defaultCurrency, 'GTQ');
  assert.deepEqual(changed.funds, withFund.funds);
  assert.deepEqual(parseBackup(makeBackup(changed)).snapshot, changed);
  assert.equal(parseBackup(makeBackup(old)).snapshot.preferences.defaultCurrency, undefined);
  assert.throws(() => mutate(changed, { action: 'preferences.update', defaultCurrency: 'XYZ' }), /Moneda no admitida/);
});

test('Brújula permite las monedas ofrecidas sin reinterpretar escenarios guardados', () => {
  const fresh = compassDefaults('CLP');
  assert.equal(fresh.currency, 'CLP');
  assert.equal(validateCompass(fresh).currency, 'CLP');
  assert.equal(validateCompass(compassDefaults('USD')).currency, 'USD');
  assert.throws(() => compassDefaults('XYZ'), /Moneda no admitida/);
});
