import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAppearance, appearanceForPicker } from '../src/ui/appearance.js';
import { newState, mutate, validateState } from '../src/domain/ledger.js';

test('las cuatro apariencias oficiales se conservan', () => {
  for (const theme of ['ec', 'hc', 'ed', 'hd']) {
    assert.equal(resolveAppearance(theme, '#176b52', true), theme);
  }
});

test('usuarios nuevos inician en Editorial claro y el cambio no modifica datos financieros', () => {
  const initial = newState('apariencia');
  assert.equal(initial.preferences.theme, 'ec');
  assert.equal(validateState(initial), initial);
  const before = JSON.stringify([initial.accounts, initial.funds, initial.transactions, initial.allocationEvents]);
  const changed = mutate(initial, { action: 'preferences.update', theme: 'hd' });
  assert.equal(changed.preferences.theme, 'hd');
  assert.equal(changed.preferences.accent, initial.preferences.accent);
  assert.equal(JSON.stringify([changed.accounts, changed.funds, changed.transactions, changed.allocationEvents]), before);
  assert.equal(validateState(changed), changed);
});

test('preferencias anteriores se mapean sin alterar el valor guardado', () => {
  assert.equal(resolveAppearance('light', '#176b52'), 'hc');
  assert.equal(resolveAppearance('dark', '#176b52'), 'hd');
  assert.equal(resolveAppearance('light', '#284f9c'), 'ec');
  assert.equal(resolveAppearance('dark', '#7a3f83'), 'ed');
  assert.equal(resolveAppearance('system', '#176b52', false), 'hc');
  assert.equal(resolveAppearance('system', '#176b52', true), 'hd');
  assert.equal(appearanceForPicker('system', '#176b52'), 'system');
  assert.equal(appearanceForPicker('dark', '#7a3f83'), 'ed');
});
