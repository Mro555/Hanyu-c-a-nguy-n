/**
 * Pure scroll-driven state machine, anti-skip wheel accumulator, touch swipe
 * evaluator, and spring physics configuration for the VocabSlide (生词)
 * Stacked Accordion Deck (inspired by sebastianfritze.com).
 */

export const DECK_ACCORDION_SPRING = {
  type: 'spring' as const,
  stiffness: 240,
  damping: 28,
  mass: 0.95,
};

export const DECK_SCROLL_CONFIG = {
  /** Accumulated wheel deltaY (px) needed to step exactly 1 card */
  wheelStepThresholdPx: 48,
  /** Cooldown (ms) after a card transition so trackpad inertia never skips 2-3 cards */
  stepCooldownMs: 360,
  /** Idle reset window (ms) to clear partial wheel accumulation */
  wheelIdleResetMs: 180,
  /** Dwell window (ms) after inner body finishes scrolling to top/bottom before wheel can switch cards */
  edgeDwellMs: 260,
  /** Minimum vertical touch swipe distance (px) to step 1 card */
  touchSwipeThresholdPx: 34,
  /** Pixel tolerance for detecting top scroll edge (scrollTop <= 2) */
  topEdgeTolerancePx: 2,
  /** Pixel tolerance for detecting bottom scroll edge (scrollTop + clientHeight >= scrollHeight - 4) */
  bottomEdgeTolerancePx: 4,
  /** Backwards-compatible alias for bottom edge tolerance */
  edgeTolerancePx: 4,
  /** Maximum inner scroll movement (px) allowed during a swipe gesture that still triggers a card switch */
  maxScrollDeltaForSwipeSwitchPx: 2,
} as const;

export interface DeckWheelState {
  accumulatedDeltaY: number;
  lastWheelAtMs: number;
  lastStepAtMs: number;
  lastInnerScrollAtMs: number;
  /** True while the current continuous wheel stream has scrolled inner card content */
  innerScrollLock: boolean;
}

export interface DeckWheelInput {
  activeIdx: number;
  itemCount: number;
  deltaY: number;
  nowMs: number;
  bodyAtTop: boolean;
  bodyAtBottom: boolean;
  bodyReady?: boolean;
  state: DeckWheelState;
}

export interface DeckWheelResult {
  nextActiveIdx: number;
  didChange: boolean;
  nextState: DeckWheelState;
}

export interface DeckSwipeInput {
  activeIdx: number;
  itemCount: number;
  deltaX: number;
  deltaY: number;
  nowMs: number;
  lastStepAtMs: number;
  bodyAtTop: boolean;
  bodyAtBottom: boolean;
  wasAtTopAtStart?: boolean;
  wasAtBottomAtStart?: boolean;
  scrollDeltaPx?: number;
  bodyReady?: boolean;
}

export interface DeckSwipeResult {
  nextActiveIdx: number;
  didChange: boolean;
  nextLastStepAtMs: number;
}

export function createInitialDeckWheelState(): DeckWheelState {
  return {
    accumulatedDeltaY: 0,
    lastWheelAtMs: 0,
    lastStepAtMs: -1000,
    lastInnerScrollAtMs: -1000,
    innerScrollLock: false,
  };
}

/**
 * Formats a vocabulary serial number as a clean 2-digit archive spine index ("01", "05", "12").
 */
export function formatVocabStt(stt: number): string {
  return String(Math.max(0, Math.floor(stt))).padStart(2, '0');
}

export interface VocabDeckWindow {
  startIdx: number;
  endIdx: number;
  hiddenBeforeCount: number;
  hiddenAfterCount: number;
}

/**
 * Computes the visible sliding stack window for long consolidated vocabulary decks (20–30 words).
 * Keeps at most 1 collapsed spine immediately above and 3–4 upcoming spines stacked below
 * so the active card's detail body always enjoys spacious reading & 米字格 writing room.
 */
export function computeVocabDeckWindow(
  activeIdx: number,
  itemCount: number,
  isMobileMode: boolean
): VocabDeckWindow {
  if (itemCount <= 0) {
    return { startIdx: 0, endIdx: -1, hiddenBeforeCount: 0, hiddenAfterCount: 0 };
  }

  if (activeIdx < 0) {
    const overviewLimit = isMobileMode ? 5 : 6;
    const endIdx = Math.min(itemCount - 1, overviewLimit - 1);
    return {
      startIdx: 0,
      endIdx,
      hiddenBeforeCount: 0,
      hiddenAfterCount: Math.max(0, itemCount - 1 - endIdx),
    };
  }

  const clampedActive = Math.max(0, Math.min(itemCount - 1, activeIdx));
  const maxBefore = 1;
  const maxAfter = !isMobileMode && clampedActive === 0 ? 4 : 3;

  const startIdx = Math.max(0, clampedActive - maxBefore);
  const endIdx = Math.min(itemCount - 1, clampedActive + maxAfter);

  return {
    startIdx,
    endIdx,
    hiddenBeforeCount: startIdx,
    hiddenAfterCount: Math.max(0, itemCount - 1 - endIdx),
  };
}

/**
 * Toggles a card directly via header click:
 * - Clicking a collapsed card opens it immediately (collapsing any previously open card).
 * - Clicking the already-open card folds it back to the initial all-stacked overview (-1).
 */
export function toggleDeckCard(currentActiveIdx: number, clickedIdx: number, itemCount: number): number {
  if (clickedIdx < 0 || clickedIdx >= itemCount) return currentActiveIdx;
  return currentActiveIdx === clickedIdx ? -1 : clickedIdx;
}

/**
 * Evaluates a mouse-wheel / trackpad vertical scroll event inside the Stacked Accordion Deck.
 * Guarantees strictly +/-1 card per intentional scroll gesture, strictly enforces the Scroll-End
 * and Scroll-Top Gates when an open card's body overflows, and locks the entire continuous wheel
 * gesture once inner scrolling occurs so momentum NEVER spills over into a premature card jump.
 */
export function stepDeckWheelAccumulator({
  activeIdx,
  itemCount,
  deltaY,
  nowMs,
  bodyAtTop,
  bodyAtBottom,
  bodyReady = true,
  state,
}: DeckWheelInput): DeckWheelResult {
  if (!Number.isFinite(deltaY) || deltaY === 0 || itemCount <= 0) {
    return { nextActiveIdx: activeIdx, didChange: false, nextState: state };
  }

  // Still inside cooldown from the last card switch: absorb inertial momentum cleanly
  if (nowMs - state.lastStepAtMs < DECK_SCROLL_CONFIG.stepCooldownMs) {
    return {
      nextActiveIdx: activeIdx,
      didChange: false,
      nextState: {
        ...state,
        accumulatedDeltaY: 0,
        lastWheelAtMs: nowMs,
      },
    };
  }

  const wheelTimedOut = nowMs - state.lastWheelAtMs > DECK_SCROLL_CONFIG.wheelIdleResetMs;
  const dwellSatisfied = nowMs - state.lastInnerScrollAtMs >= DECK_SCROLL_CONFIG.edgeDwellMs;

  // Strict Scroll-End Gate & Scroll-Top Gate for open cards
  if (activeIdx >= 0) {
    // If the active card body ref is not mounted yet, never jump cards
    if (!bodyReady) {
      return {
        nextActiveIdx: activeIdx,
        didChange: false,
        nextState: { ...state, accumulatedDeltaY: 0, lastWheelAtMs: nowMs },
      };
    }

    // Still scrolling inside the open card's body -> lock this entire continuous gesture
    if (deltaY > 0 && !bodyAtBottom) {
      return {
        nextActiveIdx: activeIdx,
        didChange: false,
        nextState: {
          ...state,
          accumulatedDeltaY: 0,
          lastWheelAtMs: nowMs,
          lastInnerScrollAtMs: nowMs,
          innerScrollLock: true,
        },
      };
    }
    if (deltaY < 0 && !bodyAtTop) {
      return {
        nextActiveIdx: activeIdx,
        didChange: false,
        nextState: {
          ...state,
          accumulatedDeltaY: 0,
          lastWheelAtMs: nowMs,
          lastInnerScrollAtMs: nowMs,
          innerScrollLock: true,
        },
      };
    }

    // At top/bottom edge: if this is STILL the same continuous wheel gesture that just scrolled
    // inner content (no idle pause yet) OR dwell hasn't elapsed, keep absorbing without switching!
    if ((state.innerScrollLock && !wheelTimedOut) || !dwellSatisfied) {
      return {
        nextActiveIdx: activeIdx,
        didChange: false,
        nextState: {
          ...state,
          accumulatedDeltaY: 0,
          lastWheelAtMs: nowMs,
          innerScrollLock: true,
        },
      };
    }
  }

  // Gesture has genuinely paused at edge -> unlock inner scroll lock and evaluate this new gesture
  const reversed =
    state.accumulatedDeltaY !== 0 &&
    Math.sign(state.accumulatedDeltaY) !== Math.sign(deltaY);
  const baseAccum = wheelTimedOut || reversed ? 0 : state.accumulatedDeltaY;
  const nextAccum = baseAccum + deltaY;

  if (Math.abs(nextAccum) < DECK_SCROLL_CONFIG.wheelStepThresholdPx) {
    return {
      nextActiveIdx: activeIdx,
      didChange: false,
      nextState: {
        ...state,
        accumulatedDeltaY: nextAccum,
        lastWheelAtMs: nowMs,
        innerScrollLock: false,
      },
    };
  }

  const direction = nextAccum > 0 ? 1 : -1;
  const clampedNext = Math.max(-1, Math.min(itemCount - 1, activeIdx + direction));
  const didChange = clampedNext !== activeIdx;

  return {
    nextActiveIdx: clampedNext,
    didChange,
    nextState: {
      accumulatedDeltaY: 0,
      lastWheelAtMs: nowMs,
      lastStepAtMs: didChange ? nowMs : state.lastStepAtMs,
      lastInnerScrollAtMs: didChange ? -1000 : state.lastInnerScrollAtMs,
      innerScrollLock: false,
    },
  };
}

/**
 * Evaluates a vertical touch swipe inside the Stacked Accordion Deck.
 * Strictly ignores horizontal swipes so left/right slide navigation remains conflict-free.
 * Enforces the Scroll-End Gate & Scroll-Top Gate:
 * - A swipe that scrolled the open card's body MUST NEVER also switch cards on the same gesture.
 * - Swiping UP (deltaY <= -threshold) advances (+1) ONLY if the open card was ALREADY at the bottom
 *   when the touch began and remained at the bottom without inner scrolling.
 * - Swiping DOWN (deltaY >= threshold) reverses (-1) ONLY if the open card was ALREADY at the top
 *   when the touch began and remained at the top without inner scrolling.
 */
export function stepDeckTouchSwipe({
  activeIdx,
  itemCount,
  deltaX,
  deltaY,
  nowMs,
  lastStepAtMs,
  bodyAtTop,
  bodyAtBottom,
  wasAtTopAtStart = bodyAtTop,
  wasAtBottomAtStart = bodyAtBottom,
  scrollDeltaPx = 0,
  bodyReady = true,
}: DeckSwipeInput): DeckSwipeResult {
  if (!Number.isFinite(deltaX) || !Number.isFinite(deltaY) || itemCount <= 0) {
    return { nextActiveIdx: activeIdx, didChange: false, nextLastStepAtMs: lastStepAtMs };
  }

  if (nowMs - lastStepAtMs < DECK_SCROLL_CONFIG.stepCooldownMs) {
    return { nextActiveIdx: activeIdx, didChange: false, nextLastStepAtMs: lastStepAtMs };
  }

  // Must be clearly vertical to never interfere with horizontal slide swipes
  if (Math.abs(deltaY) < Math.abs(deltaX) * 1.25) {
    return { nextActiveIdx: activeIdx, didChange: false, nextLastStepAtMs: lastStepAtMs };
  }

  if (Math.abs(deltaY) < DECK_SCROLL_CONFIG.touchSwipeThresholdPx) {
    return { nextActiveIdx: activeIdx, didChange: false, nextLastStepAtMs: lastStepAtMs };
  }

  // Swipe UP (deltaY < 0) -> next card (+1); Swipe DOWN (deltaY > 0) -> prev card (-1)
  const direction = deltaY < 0 ? 1 : -1;

  if (activeIdx >= 0) {
    if (!bodyReady) {
      return { nextActiveIdx: activeIdx, didChange: false, nextLastStepAtMs: lastStepAtMs };
    }
    if (scrollDeltaPx > DECK_SCROLL_CONFIG.maxScrollDeltaForSwipeSwitchPx) {
      return { nextActiveIdx: activeIdx, didChange: false, nextLastStepAtMs: lastStepAtMs };
    }
    if (direction === 1 && (!wasAtBottomAtStart || !bodyAtBottom)) {
      return { nextActiveIdx: activeIdx, didChange: false, nextLastStepAtMs: lastStepAtMs };
    }
    if (direction === -1 && (!wasAtTopAtStart || !bodyAtTop)) {
      return { nextActiveIdx: activeIdx, didChange: false, nextLastStepAtMs: lastStepAtMs };
    }
  }

  const clampedNext = Math.max(-1, Math.min(itemCount - 1, activeIdx + direction));
  const didChange = clampedNext !== activeIdx;

  return {
    nextActiveIdx: clampedNext,
    didChange,
    nextLastStepAtMs: didChange ? nowMs : lastStepAtMs,
  };
}

export function isDeckBodyAtBottom(
  scrollTop: number,
  clientHeight: number,
  scrollHeight: number,
  tolerancePx = DECK_SCROLL_CONFIG.bottomEdgeTolerancePx
): boolean {
  return scrollTop + clientHeight >= scrollHeight - tolerancePx;
}

export function isDeckBodyAtTop(
  scrollTop: number,
  tolerancePx = DECK_SCROLL_CONFIG.topEdgeTolerancePx
): boolean {
  return scrollTop <= tolerancePx;
}
