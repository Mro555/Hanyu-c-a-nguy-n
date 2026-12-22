import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceHeadingDeg,
  buildEmbossedGlyphShadow,
  CABIN_DARK_WALL_HEX,
  clampOpenRatio,
  computeCabinLighting,
  computeDragOpenRatio,
  computeNextSceneIndex,
  computeSnapTarget,
  SKY_SCENES,
} from './airplaneWindowEngine';

test('SKY_SCENES defines all 6 distinct sky scenes with exact requested wall spill colors', () => {
  assert.equal(SKY_SCENES.length, 6);
  assert.equal(CABIN_DARK_WALL_HEX, '#1c181b');

  const expectedHexes = [
    '#c98a9e', // 1. Bình minh Hồng Pastel
    '#8aa0ba', // 2. Bầu trời Xanh Mây Trắng
    '#cfa052', // 3. Hoàng hôn Vàng Rực
    '#8b63c7', // 4. Cực quang Tím Xanh
    '#b85d68', // 5. Đêm Đô thị Rực Đèn
    '#c4825a', // 6. Tia Nắng Xuyên Mây Chiều
  ];

  assert.deepEqual(
    SKY_SCENES.map((s) => s.wallSpillHex),
    expectedHexes
  );
  assert.equal(new Set(SKY_SCENES.map((s) => s.id)).size, 6);
});

test('clampOpenRatio and computeDragOpenRatio map vertical drag accurately', () => {
  assert.equal(clampOpenRatio(-0.4), 0);
  assert.equal(clampOpenRatio(1.7), 1);
  assert.equal(clampOpenRatio(Number.NaN), 0);

  // Dragging downward (+deltaY) closes the shade (reduces openRatio)
  const pulledDown = computeDragOpenRatio(1, 100, 220);
  assert.ok(pulledDown < 0.6 && pulledDown > 0.4, `expected ~0.5, got ${pulledDown}`);

  // Dragging upward (-deltaY) opens the shade (increases openRatio)
  const pushedUp = computeDragOpenRatio(0, -120, 220);
  assert.ok(pushedUp > 0.5 && pushedUp < 0.7, `expected ~0.59, got ${pushedUp}`);

  // Extreme drags clamp cleanly
  assert.equal(computeDragOpenRatio(0.2, 500, 200), 0);
  assert.equal(computeDragOpenRatio(0.8, -500, 200), 1);
});

test('computeSnapTarget respects threshold and flick velocity', () => {
  assert.deepEqual(computeSnapTarget(0.2, 0), { targetOpen: 0, closedFully: true });
  assert.deepEqual(computeSnapTarget(0.7, 0), { targetOpen: 1, closedFully: false });
  // Fast downward flick closes even from 0.65
  assert.deepEqual(computeSnapTarget(0.65, 0.8), { targetOpen: 0, closedFully: true });
  // Fast upward flick opens even from 0.25
  assert.deepEqual(computeSnapTarget(0.25, -0.8), { targetOpen: 1, closedFully: false });
});

test('computeNextSceneIndex and advanceHeadingDeg wrap cleanly', () => {
  assert.equal(computeNextSceneIndex(0), 1);
  assert.equal(computeNextSceneIndex(5), 0);
  assert.equal(computeNextSceneIndex(-1), 0);

  assert.equal(advanceHeadingDeg(270, 1), 271);
  assert.equal(advanceHeadingDeg(359, 1), 0);
  assert.equal(advanceHeadingDeg(0, -1), 359);
});

test('computeCabinLighting & buildEmbossedGlyphShadow respond dynamically to openRatio', () => {
  const closed = computeCabinLighting(0);
  const half = computeCabinLighting(0.5);
  const open = computeCabinLighting(1);

  assert.ok(closed.wallSpillOpacity < 0.1);
  assert.ok(open.wallSpillOpacity > 0.8);
  assert.ok(half.wallSpillOpacity > closed.wallSpillOpacity && half.wallSpillOpacity < open.wallSpillOpacity);

  // Slit glow peaks when closed and disappears when fully open
  assert.ok(closed.closedSlitGlowOpacity > 0.7);
  assert.equal(open.closedSlitGlowOpacity, 0);

  // Embossed left/right Hanzi cast directional shadows away from the central window
  const leftShadow = buildEmbossedGlyphShadow('left', 1, SKY_SCENES[0]);
  const rightShadow = buildEmbossedGlyphShadow('right', 1, SKY_SCENES[0]);
  assert.notEqual(leftShadow, rightShadow);
  assert.ok(leftShadow.includes('rgba(201, 138, 158'));
  assert.ok(rightShadow.includes('rgba(255, 216, 228'));
});
