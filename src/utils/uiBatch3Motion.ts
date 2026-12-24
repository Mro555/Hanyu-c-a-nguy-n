/**
 * Pure GPU-friendly math, pointer origin tracking & swipe/overscroll utilities
 * for UI Effects Batch 3/4:
 * - #7: Liquid Modal Pop (transform-origin aimed at last pointer / trigger button)
 * - #8: Spring Swipe Slide Transition (directional spring + smart horizontal swipe)
 * - #12: Elastic Edge Glow (overscroll rubber-band dome capped at 26px)
 */

export interface PointerPoint {
  x: number;
  y: number;
  timestamp: number;
}

export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export const LIQUID_MODAL_OPEN_DURATION_S = 0.28;
export const LIQUID_MODAL_CLOSE_DURATION_S = 0.17;
export const LIQUID_MODAL_OPEN_EASE = [0.22, 1.12, 0.36, 1] as const;
export const LIQUID_MODAL_CLOSE_EASE = [0.4, 0, 0.2, 1] as const;

export const SLIDE_SPRING_DURATION_S = 0.32;
export const SLIDE_SPRING_EASE = [0.22, 1.08, 0.36, 1] as const;
export const SLIDE_SWIPE_THRESHOLD_PX = 60;
export const SLIDE_SWIPE_AXIS_RATIO = 1.8;

export const ELASTIC_GLOW_MAX_HEIGHT_PX = 26;
export const ELASTIC_GLOW_RELEASE_EASING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
export const ELASTIC_GLOW_RELEASE_MS = 380;

// Maximum age (ms) for a recorded pointerdown coordinate to be treated as the trigger of a modal
const MAX_POINTER_ORIGIN_AGE_MS = 1800;

let lastPointerOrigin: PointerPoint | null = null;
let trackerInstalled = false;

function handleWindowPointerDown(e: PointerEvent): void {
  if (typeof e.clientX !== 'number' || typeof e.clientY !== 'number') return;
  if (!Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) return;
  lastPointerOrigin = {
    x: e.clientX,
    y: e.clientY,
    timestamp: Date.now(),
  };
}

/**
 * Installs a single global passive pointerdown listener on `window`
 * to capture the exact (clientX, clientY) of every click/tap.
 * Strictly `{ passive: true, capture: true }` so scrolling & Canvas games are never impeded.
 */
export function ensurePointerOriginTracker(): void {
  if (trackerInstalled || typeof window === 'undefined') return;
  trackerInstalled = true;
  window.addEventListener('pointerdown', handleWindowPointerDown, {
    passive: true,
    capture: true,
  });
}

export function setLastPointerOrigin(x: number, y: number, timestamp: number = Date.now()): void {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  lastPointerOrigin = { x, y, timestamp };
}

export function getLastPointerOrigin(
  nowMs: number = Date.now(),
  maxAgeMs: number = MAX_POINTER_ORIGIN_AGE_MS
): PointerPoint | null {
  if (!lastPointerOrigin) return null;
  if (nowMs - lastPointerOrigin.timestamp > maxAgeMs) return null;
  return lastPointerOrigin;
}

export function resetPointerOriginForTests(): void {
  lastPointerOrigin = null;
}

/**
 * Computes a CSS `transform-origin` string (e.g. `"312px -18px"`) pointing from
 * the modal/popover panel box directly toward the trigger button or last pointer point.
 */
export function computeLiquidModalOrigin(
  panelRect: RectLike | null,
  pointer: { x: number; y: number } | null,
  fallback: string = '50% 50%'
): string {
  if (!panelRect || panelRect.width <= 0 || panelRect.height <= 0 || !pointer) {
    return fallback;
  }
  if (!Number.isFinite(pointer.x) || !Number.isFinite(pointer.y)) {
    return fallback;
  }

  // Clamp offset slightly outside panel bounds so scale(0.84) still pops cleanly from button direction
  const padX = Math.min(140, Math.max(48, panelRect.width * 0.35));
  const padY = Math.min(140, Math.max(48, panelRect.height * 0.35));

  const rawX = pointer.x - panelRect.left;
  const rawY = pointer.y - panelRect.top;

  const clampedX = Math.max(-padX, Math.min(panelRect.width + padX, rawX));
  const clampedY = Math.max(-padY, Math.min(panelRect.height + padY, rawY));

  return `${Math.round(clampedX)}px ${Math.round(clampedY)}px`;
}

export interface HorizontalSwipeEvaluation {
  isHorizontalIntent: boolean;
  shouldCommit: boolean;
  direction: 'next' | 'prev' | null;
  progress: number;
}

/**
 * Evaluates a touch gesture delta (dx, dy) against the strict horizontal swipe rule:
 * - Commits ONLY when |dx| > 60px AND |dx| > |dy| * 1.8 so vertical scrolling is never hijacked.
 * - `direction: 'next'` corresponds to dragging finger left (dx < 0 -> next slide).
 * - `direction: 'prev'` corresponds to dragging finger right (dx > 0 -> previous slide).
 */
export function evaluateSlideHorizontalSwipe(
  dx: number,
  dy: number,
  thresholdPx: number = SLIDE_SWIPE_THRESHOLD_PX,
  axisRatio: number = SLIDE_SWIPE_AXIS_RATIO
): HorizontalSwipeEvaluation {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) {
    return { isHorizontalIntent: false, shouldCommit: false, direction: null, progress: 0 };
  }
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);

  const isHorizontalIntent = absX >= 14 && absX > absY * Math.max(1.2, axisRatio * 0.8);
  const shouldCommit = absX > thresholdPx && absX > absY * axisRatio;
  const direction: 'next' | 'prev' | null =
    absX >= 14 ? (dx < 0 ? 'next' : 'prev') : null;
  const progress = isHorizontalIntent
    ? Number(Math.min(1, absX / Math.max(1, thresholdPx)).toFixed(3))
    : 0;

  return {
    isHorizontalIntent,
    shouldCommit,
    direction,
    progress,
  };
}

export interface ElasticGlowMetrics {
  heightPx: number;
  opacity: number;
  scaleX: number;
}

/**
 * Computes asymptotic rubber-band bulge metrics for the semi-circular elastic edge glow.
 * Height smoothly approaches and never exceeds `maxHeightPx` (default 26px).
 */
export function computeElasticEdgeGlow(
  pullPx: number,
  maxHeightPx: number = ELASTIC_GLOW_MAX_HEIGHT_PX
): ElasticGlowMetrics {
  const safeMax = Math.max(1, Number.isFinite(maxHeightPx) ? maxHeightPx : ELASTIC_GLOW_MAX_HEIGHT_PX);
  const absPull = Number.isFinite(pullPx) ? Math.max(0, Math.abs(pullPx)) : 0;

  if (absPull < 0.5) {
    return { heightPx: 0, opacity: 0, scaleX: 0.9 };
  }

  const normalized = 1 - Math.exp(-absPull / 85);
  const heightPx = Number(Math.min(safeMax, safeMax * normalized).toFixed(2));
  const opacity = Number(Math.min(0.92, 0.16 + normalized * 0.76).toFixed(3));
  const scaleX = Number((0.9 + normalized * 0.14).toFixed(3));

  return { heightPx, opacity, scaleX };
}

/**
 * Determines whether a scroll container is at its top or bottom boundary and
 * being overscrolled further past that edge.
 */
export function detectScrollEdgeOverscroll(
  scrollTop: number,
  clientHeight: number,
  scrollHeight: number,
  pullDeltaY: number
): 'top' | 'bottom' | null {
  if (!Number.isFinite(pullDeltaY) || Math.abs(pullDeltaY) < 0.5) return null;

  const atTop = scrollTop <= 0.5;
  const atBottom = scrollTop + clientHeight >= scrollHeight - 2;

  // pullDeltaY < 0 means wheel scrolling up (or pulling content down) -> top boundary glow
  if (pullDeltaY < 0 && atTop) {
    return 'top';
  }
  // pullDeltaY > 0 means wheel scrolling down (or pulling content up) -> bottom boundary glow
  if (pullDeltaY > 0 && atBottom) {
    return 'bottom';
  }
  return null;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
