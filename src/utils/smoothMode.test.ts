import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeEffectiveGpuEffects,
  isSmoothModeEnabled,
  resetSmoothModeStateForTests,
  resolveSmoothModeEnabled,
  setSmoothModeEnabled,
  subscribeSmoothMode,
} from './smoothMode';

test('resolveSmoothModeEnabled defaults to false and parses saved flags', () => {
  assert.equal(resolveSmoothModeEnabled(null), false);
  assert.equal(resolveSmoothModeEnabled('false'), false);
  assert.equal(resolveSmoothModeEnabled('0'), false);
  assert.equal(resolveSmoothModeEnabled('true'), true);
  assert.equal(resolveSmoothModeEnabled('1'), true);
});

test('computeEffectiveGpuEffects disables all GPU effects when smoothMode is true', () => {
  const savedPrefs = {
    prismCursorMode: 'fluid' as const,
    card3dFxEnabled: true,
    homeAmbientBg: true,
    vipCelebration: true,
  };

  const smooth = computeEffectiveGpuEffects({ ...savedPrefs, smoothMode: true });
  assert.equal(smooth.prismCursorMode, 'off');
  assert.equal(smooth.card3dFxEnabled, false);
  assert.equal(smooth.spotlightEnabled, false);
  assert.equal(smooth.gyroParallaxEnabled, false);
  assert.equal(smooth.homeAmbientBgEnabled, false);
  assert.equal(smooth.particlesEnabled, false);
  assert.equal(smooth.vipCelebrationEnabled, false);

  // Turning smoothMode back OFF restores every original user preference identically
  const restored = computeEffectiveGpuEffects({ ...savedPrefs, smoothMode: false });
  assert.equal(restored.prismCursorMode, 'fluid');
  assert.equal(restored.card3dFxEnabled, true);
  assert.equal(restored.spotlightEnabled, true);
  assert.equal(restored.gyroParallaxEnabled, true);
  assert.equal(restored.homeAmbientBgEnabled, true);
  assert.equal(restored.particlesEnabled, true);
  assert.equal(restored.vipCelebrationEnabled, true);
});

test('smoothMode pub/sub notifies listeners on state changes', () => {
  resetSmoothModeStateForTests();
  const seen: boolean[] = [];
  const unsub = subscribeSmoothMode((val) => seen.push(val));

  setSmoothModeEnabled(true);
  assert.equal(isSmoothModeEnabled(), true);
  setSmoothModeEnabled(false);
  assert.equal(isSmoothModeEnabled(), false);

  unsub();
  setSmoothModeEnabled(true);
  assert.deepEqual(seen, [true, false]);
  resetSmoothModeStateForTests();
});
