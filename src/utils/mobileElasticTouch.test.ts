import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeElasticDragState,
  ELASTIC_BUTTON_SQUASH,
  ELASTIC_CARD_SQUASH,
  ELASTIC_MAX_PULL_BUTTON,
  ELASTIC_MAX_PULL_CARD,
  WATER_DROP_RIPPLE_DURATION_MS,
} from './mobileElasticTouch';

test('Initial touch press compresses button with jelly squash (0.95, 1.04) and zero offset', () => {
  const state = computeElasticDragState(0, 0, 'button', 'touch');
  assert.equal(state.x, 0);
  assert.equal(state.y, 0);
  assert.equal(state.combinedScaleX, ELASTIC_BUTTON_SQUASH.scaleX);
  assert.equal(state.combinedScaleY, ELASTIC_BUTTON_SQUASH.scaleY);
  assert.equal(state.shouldCancelForScroll, false);
});

test('Dragging finger shifts button smoothly along drag direction clamped within ±6px', () => {
  const rightDrag = computeElasticDragState(24, 6, 'button', 'touch');
  assert.ok(rightDrag.x > 0 && rightDrag.x <= ELASTIC_MAX_PULL_BUTTON);
  assert.ok(rightDrag.y > 0 && rightDrag.y <= ELASTIC_MAX_PULL_BUTTON);
  assert.ok(rightDrag.pullScaleX > 1, 'Horizontal drag stretches slightly along X');

  const extremeDrag = computeElasticDragState(-220, -180, 'button', 'mouse');
  assert.ok(extremeDrag.x >= -ELASTIC_MAX_PULL_BUTTON && extremeDrag.x < 0);
  assert.ok(extremeDrag.y >= -ELASTIC_MAX_PULL_BUTTON && extremeDrag.y < 0);
});

test('Large vertical finger drag cancels elastic press cleanly to preserve native mobile scrolling', () => {
  const slightTouch = computeElasticDragState(4, 14, 'button', 'touch');
  assert.equal(slightTouch.shouldCancelForScroll, false);

  const verticalScroll = computeElasticDragState(5, 34, 'button', 'touch');
  assert.equal(verticalScroll.shouldCancelForScroll, true);

  const horizontalHold = computeElasticDragState(40, 10, 'button', 'touch');
  assert.equal(horizontalHold.shouldCancelForScroll, false);
});

test('Card variant clamps within ±5px and uses subtle card squash ratio', () => {
  const card = computeElasticDragState(120, 0, 'card', 'touch');
  assert.ok(card.x > 0 && card.x <= ELASTIC_MAX_PULL_CARD);
  assert.equal(
    computeElasticDragState(0, 0, 'card', 'touch').combinedScaleX,
    ELASTIC_CARD_SQUASH.scaleX
  );
  assert.equal(WATER_DROP_RIPPLE_DURATION_MS, 450);
});
