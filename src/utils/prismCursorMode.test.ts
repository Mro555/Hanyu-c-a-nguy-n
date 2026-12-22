import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFluidSplatForce,
  computeThinFilmIridescenceRgb,
  FLUID_SIM_CONFIG,
  loadPrismCursorMode,
  PRISM_CURSOR_MODE_OPTIONS,
  resolvePrismCursorMode,
  savePrismCursorMode,
  shouldSleepFluidLoop,
  STORAGE_PRISM_CURSOR_MODE_KEY,
} from './prismCursorMode';
import { STORAGE_PRISM_CURSOR_KEY } from './layoutMode';

function createMemoryStorage(): {
  data: Map<string, string>;
  getItem: (k: string) => string | null;
  setItem: (k: string, v: string) => void;
} {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      data.set(k, v);
    },
  };
}

test('prismCursorMode resolves 3 modes and preserves legacy prismCursorEnabled compatibility', () => {
  assert.equal(PRISM_CURSOR_MODE_OPTIONS.length, 3);
  assert.equal(resolvePrismCursorMode('off', 'true'), 'off');
  assert.equal(resolvePrismCursorMode('lens', 'false'), 'lens');
  assert.equal(resolvePrismCursorMode('fluid', 'false'), 'fluid');

  // Legacy migration fallback when new key is missing
  assert.equal(resolvePrismCursorMode(null, 'false'), 'off');
  assert.equal(resolvePrismCursorMode(null, 'true'), 'lens');
  assert.equal(resolvePrismCursorMode(null, null), 'lens');

  const store = createMemoryStorage();
  savePrismCursorMode('fluid', store);
  assert.equal(store.getItem(STORAGE_PRISM_CURSOR_MODE_KEY), 'fluid');
  assert.equal(store.getItem(STORAGE_PRISM_CURSOR_KEY), 'true');
  assert.equal(loadPrismCursorMode(store), 'fluid');

  savePrismCursorMode('off', store);
  assert.equal(store.getItem(STORAGE_PRISM_CURSOR_MODE_KEY), 'off');
  assert.equal(store.getItem(STORAGE_PRISM_CURSOR_KEY), 'false');
  assert.equal(loadPrismCursorMode(store), 'off');
});

test('FLUID_SIM_CONFIG matches lightweight 60fps Navier-Stokes parameters', () => {
  assert.equal(FLUID_SIM_CONFIG.simResolution, 128);
  assert.equal(FLUID_SIM_CONFIG.dyeResolution, 512);
  assert.equal(FLUID_SIM_CONFIG.pressureIterations, 14);
  assert.ok(FLUID_SIM_CONFIG.velocityDissipation >= 0.95 && FLUID_SIM_CONFIG.velocityDissipation <= 0.99);
  assert.ok(FLUID_SIM_CONFIG.densityDissipation >= 0.9 && FLUID_SIM_CONFIG.densityDissipation <= 0.97);
  assert.equal(FLUID_SIM_CONFIG.idleSleepMs, 3000);
});

test('computeFluidSplatForce clamps extreme flicks and flips Y for WebGL coordinates', () => {
  const gentle = computeFluidSplatForce(20, 10, 1440, 900);
  assert.ok(gentle.fx > 0, 'rightward pointer produces +fx');
  assert.ok(gentle.fy < 0, 'downward DOM pointer produces -fy in WebGL');
  assert.ok(gentle.speedNorm > 0 && gentle.speedNorm <= 1);

  const extreme = computeFluidSplatForce(50000, -50000, 1440, 900);
  assert.ok(Number.isFinite(extreme.fx) && Number.isFinite(extreme.fy));
  assert.ok(Math.hypot(extreme.fx, extreme.fy) <= 500);
});

test('shouldSleepFluidLoop pauses on hidden tab or >3s idle', () => {
  assert.equal(shouldSleepFluidLoop(5000, 4500, true), true);
  assert.equal(shouldSleepFluidLoop(5000, 4500, false), false);
  assert.equal(shouldSleepFluidLoop(8000, 4500, false), true);
  assert.equal(shouldSleepFluidLoop(2000, 0, false), true);
});

test('computeThinFilmIridescenceRgb returns valid vibrant rainbow channels', () => {
  for (const phase of [0, 0.2, 0.45, 0.72, 1.33, Number.NaN]) {
    const [r, g, b] = computeThinFilmIridescenceRgb(phase);
    assert.ok(r >= 0 && r <= 255);
    assert.ok(g >= 0 && g <= 255);
    assert.ok(b >= 0 && b <= 255);
  }
});
