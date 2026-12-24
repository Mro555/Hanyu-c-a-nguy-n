import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeElasticEdgeGlow,
  computeLiquidModalOrigin,
  detectScrollEdgeOverscroll,
  ELASTIC_GLOW_MAX_HEIGHT_PX,
  evaluateSlideHorizontalSwipe,
  getLastPointerOrigin,
  resetPointerOriginForTests,
  setLastPointerOrigin,
} from './uiBatch3Motion';

describe('uiBatch3Motion — Liquid Modal Pop (#7)', () => {
  it('stores and expires pointer origin timestamps cleanly', () => {
    resetPointerOriginForTests();
    assert.equal(getLastPointerOrigin(1000), null);

    setLastPointerOrigin(320, 48, 1000);
    const fresh = getLastPointerOrigin(1500);
    assert.deepEqual(fresh, { x: 320, y: 48, timestamp: 1000 });

    // Stale pointer older than maxAge returns null
    const stale = getLastPointerOrigin(5000, 1800);
    assert.equal(stale, null);
    resetPointerOriginForTests();
  });

  it('computes transform-origin directed toward the clicked button and clamps extreme offsets', () => {
    const panel = { left: 500, top: 200, width: 400, height: 300 };

    // Click near top-right of panel
    assert.equal(
      computeLiquidModalOrigin(panel, { x: 880, y: 210 }),
      '380px 10px'
    );

    // Click far away in navbar (clamped neatly within padX/padY outside panel)
    const clamped = computeLiquidModalOrigin(panel, { x: 1380, y: 20 });
    assert.equal(clamped, '540px -105px');

    // Missing pointer or panel falls back cleanly
    assert.equal(computeLiquidModalOrigin(panel, null, '100% 0%'), '100% 0%');
    assert.equal(computeLiquidModalOrigin(null, { x: 10, y: 10 }, '50% 50%'), '50% 50%');
  });
});

describe('uiBatch3Motion — Spring Slide Swipe (#8)', () => {
  it('commits horizontal swipes only when |dx| > 60 and |dx| > |dy| * 1.8', () => {
    // Clear left swipe -> next slide
    const nextRes = evaluateSlideHorizontalSwipe(-92, 18);
    assert.equal(nextRes.shouldCommit, true);
    assert.equal(nextRes.direction, 'next');
    assert.equal(nextRes.progress, 1);

    // Clear right swipe -> prev slide
    const prevRes = evaluateSlideHorizontalSwipe(84, -20);
    assert.equal(prevRes.shouldCommit, true);
    assert.equal(prevRes.direction, 'prev');
    assert.equal(prevRes.progress, 1);

    // Too short (<= 60px) -> does not commit
    const shortRes = evaluateSlideHorizontalSwipe(-55, 5);
    assert.equal(shortRes.shouldCommit, false);
    assert.equal(shortRes.isHorizontalIntent, true);

    // Vertical scroll gesture -> rejected so page vertical scroll is never hijacked
    const verticalRes = evaluateSlideHorizontalSwipe(-72, 65);
    assert.equal(verticalRes.shouldCommit, false);
    assert.equal(verticalRes.isHorizontalIntent, false);
  });
});

describe('uiBatch3Motion — Elastic Edge Glow (#12)', () => {
  it('caps bulge height smoothly at 26px max and zeroes on idle', () => {
    const idle = computeElasticEdgeGlow(0);
    assert.equal(idle.heightPx, 0);
    assert.equal(idle.opacity, 0);

    const light = computeElasticEdgeGlow(30);
    assert.ok(light.heightPx > 4 && light.heightPx < 14);
    assert.ok(light.opacity > 0.25 && light.opacity < 0.7);

    const heavy = computeElasticEdgeGlow(800);
    assert.ok(heavy.heightPx <= ELASTIC_GLOW_MAX_HEIGHT_PX);
    assert.ok(heavy.heightPx > 24.5);
    assert.ok(heavy.opacity <= 0.92);
  });

  it('detects top & bottom scroll boundary overscroll accurately', () => {
    // At top, pulling further up -> top glow
    assert.equal(detectScrollEdgeOverscroll(0, 400, 900, -40), 'top');
    // At top, scrolling down normally -> no glow
    assert.equal(detectScrollEdgeOverscroll(0, 400, 900, 40), null);

    // In middle -> no glow either way
    assert.equal(detectScrollEdgeOverscroll(200, 400, 900, -40), null);
    assert.equal(detectScrollEdgeOverscroll(200, 400, 900, 40), null);

    // At bottom (within 2px tolerance), scrolling down -> bottom glow
    assert.equal(detectScrollEdgeOverscroll(499, 400, 900, 35), 'bottom');
    // At bottom, scrolling up -> no glow
    assert.equal(detectScrollEdgeOverscroll(500, 400, 900, -35), null);
  });
});
