import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLessonProgressPercent,
  createInitialLiquidScrollInertia,
  injectLiquidScrollVelocity,
  parseLessonFurthestSlideMap,
  recordLessonFurthestSlide,
  stepLiquidScrollInertia,
} from './lessonProgress';

test('recordLessonFurthestSlide updates monotonically and ignores backward navigation', () => {
  let map = {};
  const r1 = recordLessonFurthestSlide(map, 1, 0);
  assert.equal(r1.changed, true);
  assert.equal(r1.next[1], 0);
  map = r1.next;

  const r2 = recordLessonFurthestSlide(map, 1, 5);
  assert.equal(r2.changed, true);
  assert.equal(r2.next[1], 5);
  map = r2.next;

  const r3 = recordLessonFurthestSlide(map, 1, 2);
  assert.equal(r3.changed, false);
  assert.equal(r3.next[1], 5);
});

test('computeLessonProgressPercent returns 0% unvisited, accurate intermediate %, and 100% completed', () => {
  assert.equal(computeLessonProgressPercent(undefined, 12, false), 0);
  assert.equal(computeLessonProgressPercent(0, 10, false), 10);
  assert.equal(computeLessonProgressPercent(5, 10, false), 60);
  assert.equal(computeLessonProgressPercent(9, 10, false), 100);
  assert.equal(computeLessonProgressPercent(undefined, 10, true), 100);
  assert.equal(computeLessonProgressPercent(2, 10, true), 100);
});

test('parseLessonFurthestSlideMap sanitizes malformed entries safely', () => {
  const parsed = parseLessonFurthestSlideMap(
    JSON.stringify({ '1': 4.8, '2': -3, '3': 'bad', '0': 2, '7': 0 })
  );
  assert.deepEqual(parsed, { 1: 4, 7: 0 });
  assert.deepEqual(parseLessonFurthestSlideMap('not-json'), {});
});

test('liquid scroll inertia responds to scroll velocity and smoothly damps back to rest', () => {
  let state = createInitialLiquidScrollInertia();
  assert.equal(state.active, false);

  state = injectLiquidScrollVelocity(state, 42, 16);
  assert.equal(state.active, true);
  assert.ok(state.tiltVelocity > 0);

  state = stepLiquidScrollInertia(state);
  assert.ok(Math.abs(state.tiltDeg) > 0);
  assert.ok(Math.abs(state.sloshPx) > 0);
  assert.ok(Math.abs(state.tiltDeg) <= 7);

  for (let i = 0; i < 180 && state.active; i++) {
    state = stepLiquidScrollInertia(state);
  }
  assert.equal(state.active, false);
  assert.equal(state.tiltDeg, 0);
  assert.equal(state.sloshPx, 0);
});
