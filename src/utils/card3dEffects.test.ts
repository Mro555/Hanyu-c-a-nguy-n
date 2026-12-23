import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeGyroParallaxTarget,
  computeHoloTilt,
  computeMouseParallaxTarget,
  DEFAULT_HERO_SKY_PARALLAX_PX,
  DEFAULT_HERO_TEXT_PARALLAX_PX,
  DEFAULT_HOLO_MAX_DEG,
  isCard3dFxEnabled,
  needsIosDeviceOrientationPermission,
  resetCard3dFxStateForTests,
  resolveCard3dFxEnabled,
  setCard3dFxEnabled,
  subscribeCard3dFxEnabled,
} from './card3dEffects';

test('card3dEffects persistence defaults to enabled and notifies subscribers cleanly', () => {
  resetCard3dFxStateForTests();
  assert.equal(resolveCard3dFxEnabled(null), true);
  assert.equal(resolveCard3dFxEnabled('true'), true);
  assert.equal(resolveCard3dFxEnabled('false'), false);
  assert.equal(resolveCard3dFxEnabled('0'), false);

  const received: boolean[] = [];
  const unsub = subscribeCard3dFxEnabled((val) => received.push(val));

  setCard3dFxEnabled(false);
  assert.equal(isCard3dFxEnabled(), false);
  setCard3dFxEnabled(true);
  assert.equal(isCard3dFxEnabled(), true);

  assert.deepEqual(received, [false, true]);
  unsub();
  setCard3dFxEnabled(false);
  assert.deepEqual(received, [false, true]);
  resetCard3dFxStateForTests();
});

test('computeHoloTilt clamps tilt strictly within ±7deg and sweeps hologram foil smoothly', () => {
  const center = computeHoloTilt(0, 0);
  assert.equal(center.rotateXDeg, 0);
  assert.equal(center.rotateYDeg, 0);
  assert.equal(center.foilPosXPct, 50);
  assert.equal(center.foilPosYPct, 50);

  const corner = computeHoloTilt(3.5, -2.5);
  assert.equal(corner.rotateXDeg, DEFAULT_HOLO_MAX_DEG);
  assert.equal(corner.rotateYDeg, DEFAULT_HOLO_MAX_DEG);
  assert.ok(Math.abs(corner.rotateXDeg) <= 7);
  assert.ok(Math.abs(corner.rotateYDeg) <= 7);

  const oppCorner = computeHoloTilt(-1, 1);
  assert.equal(oppCorner.rotateXDeg, -7);
  assert.equal(oppCorner.rotateYDeg, -7);
  assert.ok(oppCorner.foilPosXPct < 50);
  assert.ok(oppCorner.foilPosYPct > 50);
});

test('computeGyroParallaxTarget moves sky (±10px) opposite to foreground 汉 语 text (±4px)', () => {
  const neutral = computeGyroParallaxTarget(0, 42);
  assert.equal(neutral.skyX, 0);
  assert.equal(neutral.skyY, 0);
  assert.equal(neutral.textX, 0);
  assert.equal(neutral.textY, 0);

  const tiltedRight = computeGyroParallaxTarget(40, 80);
  assert.equal(tiltedRight.skyX, -DEFAULT_HERO_SKY_PARALLAX_PX);
  assert.equal(tiltedRight.skyY, -DEFAULT_HERO_SKY_PARALLAX_PX);
  assert.equal(tiltedRight.textX, DEFAULT_HERO_TEXT_PARALLAX_PX);
  assert.equal(tiltedRight.textY, DEFAULT_HERO_TEXT_PARALLAX_PX);

  // Opposite sign check guarantees real 3D depth separation
  assert.ok(tiltedRight.skyX * tiltedRight.textX < 0);
  assert.ok(tiltedRight.skyY * tiltedRight.textY < 0);
});

test('computeMouseParallaxTarget produces clamped opposing offsets for desktop cursor', () => {
  const rightBottom = computeMouseParallaxTarget(1, 1);
  assert.equal(rightBottom.skyX, -10);
  assert.equal(rightBottom.skyY, -10);
  assert.equal(rightBottom.textX, 4);
  assert.equal(rightBottom.textY, 4);

  const leftTop = computeMouseParallaxTarget(-5, -5);
  assert.equal(leftTop.skyX, 10);
  assert.equal(leftTop.skyY, 10);
  assert.equal(leftTop.textX, -4);
  assert.equal(leftTop.textY, -4);
});

test('needsIosDeviceOrientationPermission detects iOS permission gate safely', () => {
  assert.equal(needsIosDeviceOrientationPermission({}), false);
  assert.equal(
    needsIosDeviceOrientationPermission({ DeviceOrientationEvent: {} }),
    false
  );
  assert.equal(
    needsIosDeviceOrientationPermission({
      DeviceOrientationEvent: { requestPermission: async () => 'granted' },
    }),
    true
  );
});
