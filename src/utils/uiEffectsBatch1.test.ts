import test from 'node:test';
import assert from 'node:assert/strict';
import { computeMaxRevealRadius } from './themeTransition';
import {
  computeSakuraPetals,
  resolveTouchEffectMode,
  TOUCH_EFFECT_OPTIONS,
} from './touchEffects';
import {
  HAPTIC_PATTERNS,
  hapticError,
  hapticSuccess,
  hapticTap,
  resetHapticStateForTests,
  resolveHapticEnabled,
  setHapticEnabled,
} from './haptics';

test('computeMaxRevealRadius calculates exact distance to farthest viewport corner', () => {
  // From top-left (0, 0) on 300x400 viewport -> distance to (300, 400) is 500
  assert.equal(computeMaxRevealRadius(0, 0, 300, 400), 500);
  // From center (720, 450) on 1440x900 viewport -> hypot(720, 450) ≈ 849.06 -> ceil 850
  assert.equal(computeMaxRevealRadius(720, 450, 1440, 900), 850);
  // From top-right (1380, 40) on 1440x900 -> hypot(1380, 860) ≈ 1626.04 -> ceil 1627
  assert.equal(computeMaxRevealRadius(1380, 40, 1440, 900), 1627);
});

test('touchEffects resolves 4 modes cleanly with water as default', () => {
  assert.equal(TOUCH_EFFECT_OPTIONS.length, 4);
  assert.deepEqual(
    TOUCH_EFFECT_OPTIONS.map((o) => o.key),
    ['water', 'sakura', 'ink', 'off']
  );
  assert.equal(resolveTouchEffectMode(null), 'water');
  assert.equal(resolveTouchEffectMode('unknown'), 'water');
  assert.equal(resolveTouchEffectMode('sakura'), 'sakura');
  assert.equal(resolveTouchEffectMode('ink'), 'ink');
  assert.equal(resolveTouchEffectMode('off'), 'off');
});

test('computeSakuraPetals emits 3-4 lightweight fluttering petals with valid offsets', () => {
  const threePetals = computeSakuraPetals(() => 0.2);
  assert.equal(threePetals.length, 3);
  const fourPetals = computeSakuraPetals(() => 0.7);
  assert.equal(fourPetals.length, 4);

  for (const p of [...threePetals, ...fourPetals]) {
    assert.ok(p.sizePx >= 13 && p.sizePx <= 18);
    assert.ok(Math.abs(p.dx) <= 60 && Math.abs(p.dy) <= 60);
    assert.notEqual(p.rotStartDeg, p.rotEndDeg);
  }
});

test('haptics dispatches exact vibration patterns when enabled and safely no-ops when disabled', () => {
  assert.equal(resolveHapticEnabled(null), true);
  assert.equal(resolveHapticEnabled('true'), true);
  assert.equal(resolveHapticEnabled('false'), false);
  assert.equal(resolveHapticEnabled('0'), false);

  const calls: Array<number | number[]> = [];
  const originalNavigator = globalThis.navigator;
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
      vibrate: (pattern: number | number[]) => {
        calls.push(pattern);
        return true;
      },
    },
  });

  try {
    resetHapticStateForTests();
    setHapticEnabled(true);
    assert.equal(hapticTap(), true);
    assert.equal(hapticSuccess(), true);
    assert.equal(hapticError(), true);
    assert.deepEqual(calls, [
      HAPTIC_PATTERNS.tap,
      [...HAPTIC_PATTERNS.success],
      [...HAPTIC_PATTERNS.error],
    ]);

    // When disabled -> zero vibration calls
    setHapticEnabled(false);
    const countBefore = calls.length;
    assert.equal(hapticSuccess(), false);
    assert.equal(hapticError(), false);
    assert.equal(calls.length, countBefore);
  } finally {
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: originalNavigator,
    });
    resetHapticStateForTests();
  }
});
