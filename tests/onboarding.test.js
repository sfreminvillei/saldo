import test from 'node:test';
import assert from 'node:assert/strict';
import { newState } from '../src/domain/ledger.js?v=16';
import { shouldShowOnboarding } from '../src/ui/onboarding.js';

test('el recorrido inicial aparece solo con un conjunto nuevo y vacío', () => {
  const fresh = newState();
  assert.equal(shouldShowOnboarding(fresh, false), true);
  assert.equal(shouldShowOnboarding(fresh, true), false);
  assert.equal(shouldShowOnboarding({ ...fresh, revision: 1 }, false), false);
  assert.equal(shouldShowOnboarding({ ...fresh, funds: [{ id: 'existente' }] }, false), false);
  assert.equal(shouldShowOnboarding({ ...fresh, goals: [{ id: 'existente' }] }, false), false);
});
