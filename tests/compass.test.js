import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPASS_METHODS, compassDefaults, validateCompass, allocationTotal, simulateCompass, redirectDebt, futureValue, calculateFreedom } from '../src/domain/compass.js';

test('los siete modelos de Brújula conservan las proporciones originales', () => {
  const expected = {
    viola: { needs: 55, fun: 5, debt: 10, save: 15, invest: 15 },
    warren: { needs: 50, fun: 30, mixed: 20 },
    jars: { needs: 55, save: 10, fun: 10, education: 10, invest: 10, give: 5 },
    ramit: { needs: 55, invest: 10, save: 10, fun: 25 },
    zero: { needs: 50, fun: 10, debt: 10, save: 15, invest: 10, business: 5 },
    fire: { needs: 50, invest: 50 },
    autonomy: { needs: 50, fun: 5, debt: 10, save: 15, invest: 10, business: 10 }
  };
  assert.deepEqual(Object.keys(COMPASS_METHODS), Object.keys(expected));
  for (const [key, alloc] of Object.entries(expected)) { assert.deepEqual(COMPASS_METHODS[key].a, alloc); assert.equal(allocationTotal(alloc), 10000); }
});

test('la simulación usa ingreso hipotético y exige exactamente 10000 puntos básicos', () => {
  const state = compassDefaults(); const original = structuredClone(state);
  const result = simulateCompass(state);
  assert.equal(result.balanced, true); assert.equal(result.allocated, 1000000);
  assert.equal(result.needs, 550000); assert.equal(result.fit, 50000);
  assert.deepEqual(state, original);
  const incomplete = { ...state, alloc: { needs: 33.33, save: 66.66 } };
  assert.equal(simulateCompass(incomplete).totalBps, 9999);
  assert.equal(simulateCompass(incomplete).balanced, false);
  assert.equal(validateCompass(incomplete).alloc.save, 66.66);
});

test('reasignar deuda conserva el total y obedece la opción de reserva completa', () => {
  const state = compassDefaults();
  assert.throws(() => redirectDebt(state), /no tenés deudas/);
  const noDebt = { ...state, nodebt: true };
  assert.deepEqual(redirectDebt(noDebt), { needs: 55, fun: 5, debt: 0, save: 25, invest: 15 });
  assert.deepEqual(redirectDebt({ ...noDebt, fundDone: true }), { needs: 55, fun: 5, debt: 0, save: 15, invest: 25 });
  assert.equal(state.alloc.debt, 10);
});

test('autonomía, patrimonio y proyección coinciden con las fórmulas de Brújula', () => {
  const state = compassDefaults(); const result = calculateFreedom(state);
  assert.equal(result.runway, 0); assert.equal(result.reserveGoal, 3000000);
  assert.equal(result.reserveTime, 20); assert.equal(result.gap, 500000);
  assert.ok(Math.abs(result.target - 6000000 / .033) < 1e-6);
  assert.equal(result.contributions, 36000000);
  assert.equal(futureValue(100, 10, 0, 12), 220);
  assert.equal(calculateFreedom({ ...state, essentials: 0 }).runway, null);
});

test('el respaldo de Brújula valida datos sin tocar el conjunto de SALDO', () => {
  const original = compassDefaults();
  assert.deepEqual(validateCompass(JSON.parse(JSON.stringify(original))), original);
  assert.throws(() => validateCompass({ ...original, currency: 'GBP' }), /Formato/);
  assert.throws(() => validateCompass({ ...original, alloc: { needs: 33.3333 } }), /Porcentaje/);
  assert.throws(() => validateCompass({ ...original, years: 1.5 }), /years/);
  assert.equal(original.currency, 'CRC');
});

test('un escenario guardado en Aprender abre el nuevo Inicio sin perder sus valores', () => {
  const saved = { ...compassDefaults(), tab: 'biblioteca', income: 640000, reserve: 120000 };
  const next = validateCompass(saved);
  assert.equal(next.tab, 'inicio');
  assert.equal(next.income, 640000);
  assert.equal(next.reserve, 120000);
});
