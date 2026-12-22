/**
 * Pure per-lesson progress tracking (furthest slide reached -> 0..100%)
 * and 60fps scroll-velocity liquid inertia physics for the LessonSidebar
 * translucent liquid-glass water fill.
 */

import { HskCurriculum } from '../types/lesson';

export type LessonFurthestSlideMap = Record<number, number>;

export function getLessonFurthestSlideStorageKey(curriculum: HskCurriculum): string {
  return curriculum === 'hsk4'
    ? 'hsk4_lesson_furthest_slide_v1'
    : 'hsk3_lesson_furthest_slide_v1';
}

export function parseLessonFurthestSlideMap(raw: string | null): LessonFurthestSlideMap {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean: LessonFurthestSlideMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      const id = Number(key);
      if (
        Number.isFinite(id) &&
        id > 0 &&
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= 0
      ) {
        clean[Math.floor(id)] = Math.floor(value);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function loadLessonFurthestSlides(curriculum: HskCurriculum): LessonFurthestSlideMap {
  if (typeof window === 'undefined') return {};
  try {
    return parseLessonFurthestSlideMap(
      window.localStorage.getItem(getLessonFurthestSlideStorageKey(curriculum))
    );
  } catch {
    return {};
  }
}

export function saveLessonFurthestSlides(
  curriculum: HskCurriculum,
  map: LessonFurthestSlideMap
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      getLessonFurthestSlideStorageKey(curriculum),
      JSON.stringify(map)
    );
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Monotonically records the furthest slide index reached for a lesson.
 * Never decreases progress when the learner navigates backward to review earlier slides.
 */
export function recordLessonFurthestSlide(
  current: LessonFurthestSlideMap,
  lessonId: number,
  slideIndex: number
): { next: LessonFurthestSlideMap; changed: boolean } {
  if (!Number.isFinite(lessonId) || lessonId <= 0) {
    return { next: current, changed: false };
  }
  const safeSlide = Math.max(0, Math.floor(Number.isFinite(slideIndex) ? slideIndex : 0));
  const existing = current[lessonId];
  if (typeof existing === 'number' && existing >= safeSlide) {
    return { next: current, changed: false };
  }
  return {
    next: {
      ...current,
      [lessonId]: safeSlide,
    },
    changed: true,
  };
}

/**
 * Computes granular integer percentage [0..100] for a lesson card's liquid water level.
 * - Completed lessons always return 100%.
 * - Unvisited lessons (furthestSlideIndex undefined) return 0%.
 * - Visited lessons scale smoothly across every slide from slide 0 to the final slide.
 */
export function computeLessonProgressPercent(
  furthestSlideIndex: number | undefined,
  totalSlides: number,
  isCompleted: boolean
): number {
  if (isCompleted) return 100;
  if (typeof furthestSlideIndex !== 'number' || !Number.isFinite(furthestSlideIndex) || furthestSlideIndex < 0) {
    return 0;
  }
  const safeTotal = Math.max(1, Math.floor(Number.isFinite(totalSlides) ? totalSlides : 1));
  if (safeTotal <= 1) return 100;

  const reachedCount = Math.min(safeTotal, Math.floor(furthestSlideIndex) + 1);
  const pct = Math.round((reachedCount / safeTotal) * 100);
  return Math.max(0, Math.min(100, pct));
}

// --- 60fps Scroll-Velocity Liquid Slosh & Tilt Inertia Physics ---

export interface LiquidScrollInertiaState {
  /** Current angular tilt of the liquid wave meniscus in degrees (clamped [-7, 7]) */
  tiltDeg: number;
  /** Current horizontal slosh displacement in px (clamped [-7, 7]) */
  sloshPx: number;
  /** Current skewX angle for liquid surface wave shear in degrees (clamped [-5.5, 5.5]) */
  skewDeg: number;
  /** Internal smoothed angular velocity */
  tiltVelocity: number;
  /** Internal smoothed slosh velocity */
  sloshVelocity: number;
  /** True while still oscillating/settling so RAF can sleep cleanly at rest */
  active: boolean;
}

export function createInitialLiquidScrollInertia(): LiquidScrollInertiaState {
  return {
    tiltDeg: 0,
    sloshPx: 0,
    skewDeg: 0,
    tiltVelocity: 0,
    sloshVelocity: 0,
    active: false,
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Injects vertical scroll impulse (`deltaY` px over `dtMs` ms) into the liquid inertia spring.
 * Scrolling down causes the liquid surface to tilt/slosh gently upward with trailing inertia,
 * then settle smoothly via damped spring oscillations.
 */
export function injectLiquidScrollVelocity(
  state: LiquidScrollInertiaState,
  deltaY: number,
  dtMs: number
): LiquidScrollInertiaState {
  if (!Number.isFinite(deltaY) || Math.abs(deltaY) < 0.25) {
    return state;
  }
  const safeDt = clamp(Number.isFinite(dtMs) ? dtMs : 16, 4, 120);
  // px per 16ms frame
  const speedPerFrame = (deltaY / safeDt) * 16;
  const clampedImpulse = clamp(speedPerFrame, -48, 48);

  const nextTiltVel = clamp(state.tiltVelocity + clampedImpulse * 0.085, -3.4, 3.4);
  const nextSloshVel = clamp(state.sloshVelocity + clampedImpulse * 0.075, -3.0, 3.0);

  return {
    ...state,
    tiltVelocity: nextTiltVel,
    sloshVelocity: nextSloshVel,
    active: true,
  };
}

/**
 * Advances the liquid spring-damper one animation frame (~16ms).
 * Automatically sets `active: false` once settled to zero so zero CPU is used at rest.
 */
export function stepLiquidScrollInertia(
  state: LiquidScrollInertiaState,
  stiffness = 0.16,
  damping = 0.78
): LiquidScrollInertiaState {
  if (!state.active) return state;

  const tiltAccel = -stiffness * state.tiltDeg;
  const nextTiltVel = (state.tiltVelocity + tiltAccel) * damping;
  const nextTilt = clamp(state.tiltDeg + nextTiltVel, -7, 7);

  const sloshAccel = -stiffness * state.sloshPx;
  const nextSloshVel = (state.sloshVelocity + sloshAccel) * damping;
  const nextSlosh = clamp(state.sloshPx + nextSloshVel, -7, 7);

  const nextSkew = clamp(nextTilt * 0.72, -5.5, 5.5);

  const settled =
    Math.abs(nextTilt) < 0.04 &&
    Math.abs(nextTiltVel) < 0.04 &&
    Math.abs(nextSlosh) < 0.04 &&
    Math.abs(nextSloshVel) < 0.04;

  if (settled) {
    return createInitialLiquidScrollInertia();
  }

  return {
    tiltDeg: nextTilt,
    sloshPx: nextSlosh,
    skewDeg: nextSkew,
    tiltVelocity: nextTiltVel,
    sloshVelocity: nextSloshVel,
    active: true,
  };
}
