import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeMorphIndicatorKeyframes,
  computeRubberBandOffset,
  computeStaggerDelayMs,
  computeSwipeVelocityAndDecision,
  lerpValue,
  simulateSpringTrajectory,
  SPRING_PRESETS,
  WATER_DROP_TIMING,
} from './liquidPhysics';
import {
  computePrismTargetScale,
  computeVelocityStretch,
  computeWaterPillOpticalSample,
  PRISM_CURSOR_CONFIG,
  stepSpringScale,
} from './prismCursor';
import {
  computeVocabDeckWindow,
  createInitialDeckWheelState,
  DECK_ACCORDION_SPRING,
  formatVocabStt,
  isDeckBodyAtBottom,
  isDeckBodyAtTop,
  stepDeckTouchSwipe,
  stepDeckWheelAccumulator,
  toggleDeckCard,
} from './vocabAccordionDeck';
import {
  computeSidebarWaveTransform,
  createInitialSidebarWaveState,
  formatWaveTransformCss,
  stepSidebarWaveSpring,
} from './sidebarWavePhysics';
import {
  resolveInitialPrismCursor,
  STORAGE_PRISM_CURSOR_KEY,
} from './layoutMode';

test('lerpValue smoothly interpolates and clamps damping factor', () => {
  assert.equal(lerpValue(0, 100, 0.2), 20);
  assert.equal(lerpValue(50, 100, 0), 50);
  assert.equal(lerpValue(50, 100, 1.5), 100);
});

test('computeRubberBandOffset resists drag and strictly stays within maxOffset bounds', () => {
  const zero = computeRubberBandOffset(0, 0, 6);
  assert.equal(zero.x, 0);
  assert.equal(zero.y, 0);
  assert.equal(zero.scaleX, 1);
  assert.equal(zero.scaleY, 1);

  const gentle = computeRubberBandOffset(10, -4, 6);
  assert.ok(gentle.x > 0 && gentle.x < 6);
  assert.ok(gentle.y < 0 && gentle.y > -6);
  assert.ok(gentle.scaleX > 1);

  const extreme = computeRubberBandOffset(500, -500, 6);
  assert.ok(extreme.x <= 6 && extreme.x > 5.5);
  assert.ok(extreme.y >= -6 && extreme.y < -5.5);
});

test('computeMorphIndicatorKeyframes stretches elastically moving right and left', () => {
  const rightFrames = computeMorphIndicatorKeyframes(
    { left: 4, width: 100 },
    { left: 204, width: 100 }
  );
  assert.equal(rightFrames.length, 3);
  assert.equal(rightFrames[0].left, 4);
  assert.equal(rightFrames[2].left, 204);
  assert.ok(
    rightFrames[1].width > 100,
    `Expected mid-flight elastic stretch width > 100, got ${rightFrames[1].width}`
  );
  assert.ok(rightFrames[1].left >= 4 && rightFrames[1].left <= 204);

  const leftFrames = computeMorphIndicatorKeyframes(
    { left: 204, width: 100 },
    { left: 4, width: 100 }
  );
  assert.equal(leftFrames.length, 3);
  assert.equal(leftFrames[0].left, 204);
  assert.equal(leftFrames[2].left, 4);
  assert.ok(
    leftFrames[1].width > 100,
    `Expected leftward elastic stretch width > 100, got ${leftFrames[1].width}`
  );
  assert.ok(leftFrames[1].left >= 4 && leftFrames[1].left < 204);
});

test('computeSwipeVelocityAndDecision commits fast flicks, long drags, and cancels vertical or short gestures', () => {
  const fastFlickLeft = computeSwipeVelocityAndDecision(-48, 4, 80, 390);
  assert.equal(fastFlickLeft.action, 'next');
  assert.ok(fastFlickLeft.durationMs >= 220 && fastFlickLeft.durationMs <= 340);

  const longDragRight = computeSwipeVelocityAndDecision(110, 8, 500, 390);
  assert.equal(longDragRight.action, 'prev');
  assert.ok(longDragRight.durationMs >= 220 && longDragRight.durationMs <= 360);

  const verticalScroll = computeSwipeVelocityAndDecision(-40, 120, 120, 390);
  assert.equal(verticalScroll.action, 'cancel');

  const shortTap = computeSwipeVelocityAndDecision(-10, 2, 180, 390);
  assert.equal(shortTap.action, 'cancel');
});

test('computeStaggerDelayMs cascades sequentially and caps total delay within 250-300ms', () => {
  assert.equal(computeStaggerDelayMs(0, 30, 260, 7), 0);
  assert.equal(computeStaggerDelayMs(1, 30, 260, 7), 30);
  assert.equal(computeStaggerDelayMs(6, 30, 260, 7), 180);

  // Even for 18 lessons, stagger compresses cleanly inside 260ms cap
  assert.equal(computeStaggerDelayMs(17, 30, 260, 18), 260);
  assert.ok(computeStaggerDelayMs(9, 30, 260, 18) > 100 && computeStaggerDelayMs(9, 30, 260, 18) < 200);
});

test('simulateSpringTrajectory produces authentic underdamped overshoot on slide enter and crisp near-zero overshoot on panel close', () => {
  const slideIn = simulateSpringTrajectory(52, 0, SPRING_PRESETS.slideHeavy, 20);
  assert.equal(slideIn.samples[0].value, 52);
  assert.equal(slideIn.samples[slideIn.samples.length - 1].value, 0);
  assert.ok(
    slideIn.overshootPx >= 3.5 && slideIn.overshootPx <= 11,
    `Expected underdamped slide overshoot 3.5-11px, got ${slideIn.overshootPx}px`
  );

  const closeOut = simulateSpringTrajectory(0, 16, SPRING_PRESETS.panelClose, 16);
  assert.ok(
    closeOut.overshootPx < 0.8,
    `Expected high-damping close overshoot < 0.8px, got ${closeOut.overshootPx}px`
  );
  assert.ok(
    closeOut.durationMs < slideIn.durationMs,
    `Expected panel close (${closeOut.durationMs}ms) to be faster than slide open (${slideIn.durationMs}ms)`
  );

  assert.ok(WATER_DROP_TIMING.panelActionDelayMs >= 85 && WATER_DROP_TIMING.panelActionDelayMs <= 110);
  assert.equal(WATER_DROP_TIMING.pressScaleButton, 0.93);
  assert.equal(WATER_DROP_TIMING.releasePeakScaleButton, 1.06);
});

test('Water-pill cursor velocity stretch keeps horizontal pill upright and caps stretch/tilt within bounds', () => {
  assert.equal(PRISM_CURSOR_CONFIG.lensWidthPx, 78);
  assert.equal(PRISM_CURSOR_CONFIG.lensHeightPx, 36);
  assert.equal(PRISM_CURSOR_CONFIG.dotDiameterPx, 3);

  const rest = computeVelocityStretch(0.1, -0.1);
  assert.equal(rest.scaleX, 1);
  assert.equal(rest.scaleY, 1);
  assert.equal(rest.tiltDeg, 0);

  const rightFast = computeVelocityStretch(45, 0);
  assert.ok(rightFast.scaleX > 1.08 && rightFast.scaleX <= PRISM_CURSOR_CONFIG.maxStretchX);
  assert.ok(rightFast.scaleY < 0.95 && rightFast.scaleY >= PRISM_CURSOR_CONFIG.minStretchY);
  assert.ok(Math.abs(rightFast.tiltDeg) <= PRISM_CURSOR_CONFIG.maxTiltDeg);

  const downFast = computeVelocityStretch(0, 45);
  assert.ok(downFast.scaleY > 1.08 && downFast.scaleY <= PRISM_CURSOR_CONFIG.maxStretchY);
  assert.ok(downFast.scaleX < 0.95 && downFast.scaleX >= PRISM_CURSOR_CONFIG.minStretchX);

  const extreme = computeVelocityStretch(500, -500);
  assert.ok(extreme.scaleX <= PRISM_CURSOR_CONFIG.maxStretchX);
  assert.ok(extreme.scaleY >= PRISM_CURSOR_CONFIG.minStretchY);
  assert.ok(Math.abs(extreme.tiltDeg) <= PRISM_CURSOR_CONFIG.maxTiltDeg);
});

test('Water-pill optical magnifier pulls pixels inward for ~1.15x zoom and tapers smoothly to 0 at pill edge', () => {
  const center = computeWaterPillOpticalSample(0, 0);
  assert.equal(center.dispX, 0);
  assert.equal(center.dispY, 0);

  // Right side (u > 0) must sample leftwards (dispX < 0) to magnify outward
  const rightMid = computeWaterPillOpticalSample(0.5, 0);
  assert.ok(rightMid.dispX < -0.25 && rightMid.dispX >= -1);
  assert.equal(rightMid.dispY, 0);

  // Left side (u < 0) must sample rightwards (dispX > 0) symmetrically
  const leftMid = computeWaterPillOpticalSample(-0.5, 0);
  assert.ok(Math.abs(leftMid.dispX + rightMid.dispX) < 1e-6);

  // Bottom side (v > 0) must sample upwards (dispY < 0)
  const bottomMid = computeWaterPillOpticalSample(0, 0.5);
  assert.ok(bottomMid.dispY < -0.1 && bottomMid.dispY >= -1);

  // Very outer edge tapers cleanly to 0 (zero clipping artifacts)
  const outerEdge = computeWaterPillOpticalSample(1, 0);
  assert.equal(outerEdge.dispX, 0);
  assert.equal(outerEdge.dispY, 0);
});

test('Water-pill cursor target scales, spring rebound, and localStorage default behave accurately', () => {
  assert.equal(STORAGE_PRISM_CURSOR_KEY, 'prismCursorEnabled');
  assert.equal(resolveInitialPrismCursor(null), true);
  assert.equal(resolveInitialPrismCursor('true'), true);
  assert.equal(resolveInitialPrismCursor('invalid'), true);
  assert.equal(resolveInitialPrismCursor('false'), false);

  assert.equal(computePrismTargetScale('default', false), 1.0);
  assert.equal(computePrismTargetScale('interactive', false), PRISM_CURSOR_CONFIG.hoverScale);
  assert.equal(computePrismTargetScale('default', true), PRISM_CURSOR_CONFIG.pressScale);
  assert.equal(computePrismTargetScale('interactive', true), PRISM_CURSOR_CONFIG.pressScale);
  assert.equal(computePrismTargetScale('text', false), PRISM_CURSOR_CONFIG.textScale);

  // Spring rebound from press back to hover should overshoot slightly then settle
  let scale: number = PRISM_CURSOR_CONFIG.pressScale;
  let velocity = 0;
  let peak: number = scale;
  let settled = false;
  for (let i = 0; i < 90; i++) {
    const next = stepSpringScale(scale, velocity, PRISM_CURSOR_CONFIG.hoverScale, 1 / 60);
    scale = next.scale;
    velocity = next.velocity;
    if (scale > peak) peak = scale;
    if (next.settled) {
      settled = true;
      break;
    }
  }
  assert.ok(peak > PRISM_CURSOR_CONFIG.hoverScale + 0.005, `Expected spring rebound overshoot, got ${peak}`);
  assert.equal(settled, true);
  assert.equal(scale, PRISM_CURSOR_CONFIG.hoverScale);
});

test('VocabSlide Stacked Accordion Deck steps strictly 1 card per scroll, enforces cooldown, respects inner scroll, and handles direct clicks & swipes', () => {
  assert.equal(DECK_ACCORDION_SPRING.stiffness, 240);
  assert.equal(DECK_ACCORDION_SPRING.damping, 28);
  assert.equal(formatVocabStt(1), '01');
  assert.equal(formatVocabStt(12), '12');

  // Direct header click opens collapsed card and collapses already-open card
  assert.equal(toggleDeckCard(-1, 2, 4), 2);
  assert.equal(toggleDeckCard(2, 0, 4), 0);
  assert.equal(toggleDeckCard(0, 0, 4), -1);

  // Small wheel notch accumulates without prematurely jumping
  let wheelState = createInitialDeckWheelState();
  const tiny = stepDeckWheelAccumulator({
    activeIdx: -1,
    itemCount: 4,
    deltaY: 20,
    nowMs: 1000,
    bodyAtTop: true,
    bodyAtBottom: true,
    state: wheelState,
  });
  assert.equal(tiny.didChange, false);
  assert.equal(tiny.nextActiveIdx, -1);
  wheelState = tiny.nextState;

  // Next notch crosses threshold -> opens Card 0 (never skips to Card 1/2!)
  const openFirst = stepDeckWheelAccumulator({
    activeIdx: -1,
    itemCount: 4,
    deltaY: 40,
    nowMs: 1050,
    bodyAtTop: true,
    bodyAtBottom: true,
    state: wheelState,
  });
  assert.equal(openFirst.didChange, true);
  assert.equal(openFirst.nextActiveIdx, 0);
  wheelState = openFirst.nextState;

  // Inertial wheel burst right after step (within 360ms cooldown) is absorbed without double-skipping
  const inertiaBurst = stepDeckWheelAccumulator({
    activeIdx: 0,
    itemCount: 4,
    deltaY: 120,
    nowMs: 1180,
    bodyAtTop: true,
    bodyAtBottom: true,
    state: wheelState,
  });
  assert.equal(inertiaBurst.didChange, false);
  assert.equal(inertiaBurst.nextActiveIdx, 0);
  wheelState = inertiaBurst.nextState;

  // If open card body still has overflow content below, wheel down scrolls body first instead of switching cards
  const innerScroll = stepDeckWheelAccumulator({
    activeIdx: 0,
    itemCount: 4,
    deltaY: 90,
    nowMs: 1600,
    bodyAtTop: true,
    bodyAtBottom: false,
    state: wheelState,
  });
  assert.equal(innerScroll.didChange, false);
  assert.equal(innerScroll.nextActiveIdx, 0);

  // Immediately after inner scroll reaches bottom (within edgeDwellMs), momentum MUST NOT jump to next card
  const momentumEdgeSpill = stepDeckWheelAccumulator({
    activeIdx: 0,
    itemCount: 4,
    deltaY: 90,
    nowMs: 1700,
    bodyAtTop: false,
    bodyAtBottom: true,
    state: innerScroll.nextState,
  });
  assert.equal(momentumEdgeSpill.didChange, false);
  assert.equal(momentumEdgeSpill.nextActiveIdx, 0);

  // After dwell window & at body bottom, one additional scroll down advances strictly +1 (0 -> 1)
  const stepToSecond = stepDeckWheelAccumulator({
    activeIdx: 0,
    itemCount: 4,
    deltaY: 90,
    nowMs: 1920,
    bodyAtTop: false,
    bodyAtBottom: true,
    state: momentumEdgeSpill.nextState,
  });
  assert.equal(stepToSecond.didChange, true);
  assert.equal(stepToSecond.nextActiveIdx, 1);

  // Wheel up after cooldown reverses smoothly (1 -> 0)
  const reverseToFirst = stepDeckWheelAccumulator({
    activeIdx: 1,
    itemCount: 4,
    deltaY: -80,
    nowMs: 2400,
    bodyAtTop: true,
    bodyAtBottom: true,
    state: stepToSecond.nextState,
  });
  assert.equal(reverseToFirst.didChange, true);
  assert.equal(reverseToFirst.nextActiveIdx, 0);

  // Touch swipe up advances +1 when already at bottom; horizontal swipe is ignored for slide swipe
  const swipeUp = stepDeckTouchSwipe({
    activeIdx: 0,
    itemCount: 4,
    deltaX: 5,
    deltaY: -60,
    nowMs: 3000,
    lastStepAtMs: 2400,
    bodyAtTop: false,
    bodyAtBottom: true,
    wasAtTopAtStart: false,
    wasAtBottomAtStart: true,
    scrollDeltaPx: 0,
  });
  assert.equal(swipeUp.didChange, true);
  assert.equal(swipeUp.nextActiveIdx, 1);

  const swipeHorizontal = stepDeckTouchSwipe({
    activeIdx: 1,
    itemCount: 4,
    deltaX: -95,
    deltaY: -45,
    nowMs: 3600,
    lastStepAtMs: 3000,
    bodyAtTop: true,
    bodyAtBottom: true,
  });
  assert.equal(swipeHorizontal.didChange, false);

  assert.equal(isDeckBodyAtBottom(120, 280, 402), true);
  assert.equal(isDeckBodyAtBottom(40, 280, 402), false);
  assert.equal(isDeckBodyAtTop(2), true);
  assert.equal(isDeckBodyAtTop(3), false);
  assert.equal(isDeckBodyAtTop(30), false);
});

test('Mobile VocabSlide Scroll-End Gate & Scroll-Top Gate strictly prevent premature card jumps during touch & wheel scrolling', () => {
  // 1. Single swipe up that starts NOT at bottom and reaches bottom during the gesture MUST NOT jump to next card
  const swipeReachingBottom = stepDeckTouchSwipe({
    activeIdx: 0,
    itemCount: 4,
    deltaX: 2,
    deltaY: -120,
    nowMs: 2000,
    lastStepAtMs: 1000,
    bodyAtTop: false,
    bodyAtBottom: true,
    wasAtTopAtStart: true,
    wasAtBottomAtStart: false,
    scrollDeltaPx: 140,
    bodyReady: true,
  });
  assert.equal(swipeReachingBottom.didChange, false);
  assert.equal(swipeReachingBottom.nextActiveIdx, 0);

  // 2. Second intentional swipe up starting ALREADY at bottom with 0 inner scroll advances strictly +1 (0 -> 1)
  const secondSwipeAtBottom = stepDeckTouchSwipe({
    activeIdx: 0,
    itemCount: 4,
    deltaX: 1,
    deltaY: -65,
    nowMs: 2500,
    lastStepAtMs: 1000,
    bodyAtTop: false,
    bodyAtBottom: true,
    wasAtTopAtStart: false,
    wasAtBottomAtStart: true,
    scrollDeltaPx: 0,
    bodyReady: true,
  });
  assert.equal(secondSwipeAtBottom.didChange, true);
  assert.equal(secondSwipeAtBottom.nextActiveIdx, 1);

  // 3. Symmetric Scroll-Top Gate: swipe down starting NOT at top and reaching top MUST NOT jump back
  const swipeReachingTop = stepDeckTouchSwipe({
    activeIdx: 1,
    itemCount: 4,
    deltaX: 0,
    deltaY: 110,
    nowMs: 3200,
    lastStepAtMs: 2500,
    bodyAtTop: true,
    bodyAtBottom: false,
    wasAtTopAtStart: false,
    wasAtBottomAtStart: true,
    scrollDeltaPx: 95,
    bodyReady: true,
  });
  assert.equal(swipeReachingTop.didChange, false);
  assert.equal(swipeReachingTop.nextActiveIdx, 1);

  // 4. Second intentional swipe down starting ALREADY at top steps back strictly -1 (1 -> 0)
  const secondSwipeAtTop = stepDeckTouchSwipe({
    activeIdx: 1,
    itemCount: 4,
    deltaX: 0,
    deltaY: 64,
    nowMs: 3600,
    lastStepAtMs: 2500,
    bodyAtTop: true,
    bodyAtBottom: false,
    wasAtTopAtStart: true,
    wasAtBottomAtStart: false,
    scrollDeltaPx: 0,
    bodyReady: true,
  });
  assert.equal(secondSwipeAtTop.didChange, true);
  assert.equal(secondSwipeAtTop.nextActiveIdx, 0);

  // 5. If active card body ref is not ready (e.g. mid-transition), both wheel and swipe refuse to jump
  const wheelNotReady = stepDeckWheelAccumulator({
    activeIdx: 1,
    itemCount: 4,
    deltaY: 120,
    nowMs: 4200,
    bodyAtTop: true,
    bodyAtBottom: true,
    bodyReady: false,
    state: createInitialDeckWheelState(),
  });
  assert.equal(wheelNotReady.didChange, false);

  const swipeNotReady = stepDeckTouchSwipe({
    activeIdx: 1,
    itemCount: 4,
    deltaX: 0,
    deltaY: -90,
    nowMs: 4200,
    lastStepAtMs: 1000,
    bodyAtTop: true,
    bodyAtBottom: true,
    wasAtBottomAtStart: true,
    scrollDeltaPx: 0,
    bodyReady: false,
  });
  assert.equal(swipeNotReady.didChange, false);

  // 6. Long continuous wheel stream (12 ticks spaced 35ms apart = 420ms) that hits bottom on tick 4
  // MUST NOT jump cards until user pauses (>180ms) and scrolls down one additional time!
  let streamState = createInitialDeckWheelState();
  let streamTime = 5000;
  for (let i = 0; i < 12; i++) {
    const res = stepDeckWheelAccumulator({
      activeIdx: 1,
      itemCount: 4,
      deltaY: 80,
      nowMs: streamTime,
      bodyAtTop: i === 0,
      bodyAtBottom: i >= 3,
      bodyReady: true,
      state: streamState,
    });
    assert.equal(res.didChange, false, `Continuous wheel tick ${i} must never jump cards`);
    assert.equal(res.nextActiveIdx, 1);
    streamState = res.nextState;
    streamTime += 35;
  }

  // After a brief pause (>260ms) at bottom, 1 fresh scroll gesture advances cleanly (1 -> 2)
  const freshAfterPause = stepDeckWheelAccumulator({
    activeIdx: 1,
    itemCount: 4,
    deltaY: 90,
    nowMs: streamTime + 320,
    bodyAtTop: false,
    bodyAtBottom: true,
    bodyReady: true,
    state: streamState,
  });
  assert.equal(freshAfterPause.didChange, true);
  assert.equal(freshAfterPause.nextActiveIdx, 2);
});

test('computeVocabDeckWindow strictly shows at most 1 prev + active + 1 next spine across 27-word consolidated lessons on 16:9 and 9:16', () => {
  // Initial overview (-1)
  const desktopOverview = computeVocabDeckWindow(-1, 27, false);
  assert.equal(desktopOverview.startIdx, 0);
  assert.equal(desktopOverview.endIdx, 5);
  assert.equal(desktopOverview.hiddenBeforeCount, 0);
  assert.equal(desktopOverview.hiddenAfterCount, 21);

  const mobileOverview = computeVocabDeckWindow(-1, 27, true);
  assert.equal(mobileOverview.startIdx, 0);
  assert.equal(mobileOverview.endIdx, 4);
  assert.equal(mobileOverview.hiddenAfterCount, 22);

  // First word (index 0 => "01"): NO prev bar, NO prev card -> only 01 + 02 + remaining 25
  for (const isMobile of [false, true]) {
    const first = computeVocabDeckWindow(0, 27, isMobile);
    assert.equal(first.startIdx, 0);
    assert.equal(first.endIdx, 1);
    assert.equal(first.hiddenBeforeCount, 0);
    assert.equal(first.hiddenAfterCount, 25);

    // Second word (index 1 => "02"): NO top collapsed bar, shows 01 + 02 + 03 + remaining 24
    const second = computeVocabDeckWindow(1, 27, isMobile);
    assert.equal(second.startIdx, 0);
    assert.equal(second.endIdx, 2);
    assert.equal(second.hiddenBeforeCount, 0);
    assert.equal(second.hiddenAfterCount, 24);

    // Word 08/27 (index 7): top collapsed 6 (01-06) + prev 07 + active 08 + next 09 + remaining 18
    const eighth = computeVocabDeckWindow(7, 27, isMobile);
    assert.equal(eighth.startIdx, 6);
    assert.equal(eighth.endIdx, 8);
    assert.equal(eighth.hiddenBeforeCount, 6);
    assert.equal(eighth.hiddenAfterCount, 18);

    // Last word (index 26 => "27"): top collapsed 25 + prev 26 + active 27, NO next card & NO bottom bar
    const last = computeVocabDeckWindow(26, 27, isMobile);
    assert.equal(last.startIdx, 25);
    assert.equal(last.endIdx, 26);
    assert.equal(last.hiddenBeforeCount, 25);
    assert.equal(last.hiddenAfterCount, 0);
  }
});

test('Sidebar 3D Proximity Wave elevates hovered lesson, ripples ±2 neighbors symmetrically, and settles flat on leave', () => {
  const crest = computeSidebarWaveTransform(5, 5, 1);
  assert.equal(crest.translateX, 8);
  assert.equal(crest.scale, 1.035);
  assert.equal(crest.rotateXDeg, 0);
  assert.equal(crest.isDirectHover, true);
  assert.ok(formatWaveTransformCss(crest).includes('translate3d(8.00px'));

  const above1 = computeSidebarWaveTransform(4, 5, 1);
  const below1 = computeSidebarWaveTransform(6, 5, 1);
  assert.equal(above1.translateX, 4);
  assert.equal(below1.translateX, 4);
  assert.equal(above1.scale, 1.015);
  assert.equal(below1.scale, 1.015);
  assert.equal(above1.rotateXDeg, -3);
  assert.equal(below1.rotateXDeg, 3);

  const above2 = computeSidebarWaveTransform(3, 5, 1);
  const below2 = computeSidebarWaveTransform(7, 5, 1);
  assert.equal(above2.translateX, 1.5);
  assert.equal(below2.translateX, 1.5);
  assert.equal(above2.rotateXDeg, -1.1);
  assert.equal(below2.rotateXDeg, 1.1);

  const far = computeSidebarWaveTransform(2, 5, 1);
  assert.equal(far.translateX, 0);
  assert.equal(far.scale, 1);
  assert.equal(far.rotateXDeg, 0);

  // Spring advances toward hovered row and settles cleanly to active: false
  let spring = createInitialSidebarWaveState();
  for (let i = 0; i < 60; i++) {
    spring = stepSidebarWaveSpring(spring, 5);
  }
  assert.equal(spring.currentFocus, 5);
  assert.equal(spring.strength, 1);
  assert.equal(spring.active, false);

  // Leaving sidebar smoothly flattens wave back to strength 0 & active: false
  for (let i = 0; i < 60; i++) {
    spring = stepSidebarWaveSpring(spring, null);
  }
  assert.equal(spring.currentFocus, null);
  assert.equal(spring.strength, 0);
  assert.equal(spring.active, false);
});
