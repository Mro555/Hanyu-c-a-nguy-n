/**
 * Pure 60fps GPU-friendly math & physics helpers for
 * ColorOS 17 Luminous Glass & iOS Liquid Physics interactions.
 */

export interface RubberBandResult {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
}

export interface TabRect {
  left: number;
  width: number;
}

export interface MorphKeyframeStep {
  offset: number;
  left: number;
  width: number;
}

export interface SwipeVelocityDecision {
  action: 'next' | 'prev' | 'cancel';
  velocityPxPerMs: number;
  durationMs: number;
}

/**
 * Linear interpolation with clamped damping factor for smooth ambient cursor trailing.
 */
export function lerpValue(current: number, target: number, factor: number): number {
  const f = Math.max(0, Math.min(1, factor));
  return current + (target - current) * f;
}

/**
 * Computes asymptotic rubber-band resistance when a user holds and drags a button/card.
 * Movement smoothly saturates within [-maxOffset, +maxOffset] (default 6px) and produces
 * subtle liquid glass stretch along the pull axis.
 */
export function computeRubberBandOffset(
  dx: number,
  dy: number,
  maxOffset = 6,
  stiffness = 0.28
): RubberBandResult {
  const safeMax = Math.max(1, maxOffset);
  const resist = (delta: number): number => {
    if (delta === 0) return 0;
    const sign = delta < 0 ? -1 : 1;
    const abs = Math.abs(delta);
    const damped = safeMax * (1 - Math.exp((-abs * stiffness) / safeMax));
    return sign * Math.min(safeMax, damped);
  };

  const x = resist(dx);
  const y = resist(dy);

  // Subtle anisotropic liquid stretch along the dominant pull axis (max ~2.5%)
  const ratioX = Math.abs(x) / safeMax;
  const ratioY = Math.abs(y) / safeMax;
  const scaleX = Number((1 + ratioX * 0.025 - ratioY * 0.01).toFixed(4));
  const scaleY = Number((1 + ratioY * 0.025 - ratioX * 0.01).toFixed(4));

  return {
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
    scaleX,
    scaleY,
  };
}

/**
 * Computes 3-keyframe elastic morphing path for a sliding segmented tab indicator:
 * - 0.00: Starts from current visual { left, width }
 * - 0.38: Stretches elastically toward destination tab
 * - 1.00: Contracts cleanly onto target { left, width }
 */
export function computeMorphIndicatorKeyframes(
  from: TabRect,
  to: TabRect,
  stretchFactor = 0.42
): MorphKeyframeStep[] {
  const safeStretch = Math.max(0, Math.min(0.85, stretchFactor));
  const movingRight = to.left >= from.left;
  const distance = Math.abs(to.left - from.left);

  if (distance < 1 && Math.abs(to.width - from.width) < 1) {
    return [
      { offset: 0, left: to.left, width: to.width },
      { offset: 1, left: to.left, width: to.width },
    ];
  }

  const fromRight = from.left + from.width;
  const toRight = to.left + to.width;
  const maxSpan = Math.max(fromRight, toRight) - Math.min(from.left, to.left);
  const baseWidth = (from.width + to.width) / 2;
  const extraStretch = Math.min(maxSpan - baseWidth, distance * safeStretch);
  const midWidth = Math.max(Math.min(from.width, to.width), baseWidth + Math.max(0, extraStretch));

  let midLeft: number;
  if (movingRight) {
    // Leading edge surges right while trailing edge lags slightly
    const leadingEdge = Math.min(toRight, fromRight + distance * (0.68 + safeStretch * 0.25));
    midLeft = Math.max(from.left, leadingEdge - midWidth);
  } else {
    // Leading edge surges left while trailing edge anchors briefly
    midLeft = Math.max(to.left, from.left - distance * (0.68 + safeStretch * 0.25));
  }

  return [
    { offset: 0, left: Number(from.left.toFixed(2)), width: Number(from.width.toFixed(2)) },
    { offset: 0.38, left: Number(midLeft.toFixed(2)), width: Number(midWidth.toFixed(2)) },
    { offset: 1, left: Number(to.left.toFixed(2)), width: Number(to.width.toFixed(2)) },
  ];
}

/**
 * Evaluates a touch drag gesture with velocity to decide slide transition commit and
 * deceleration duration (220ms–360ms) for velocity-based page sliding.
 */
export function computeSwipeVelocityAndDecision(
  dx: number,
  dy: number,
  dtMs: number,
  containerWidth: number
): SwipeVelocityDecision {
  const safeDt = Math.max(16, dtMs);
  const safeWidth = Math.max(200, containerWidth);
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  const velocity = absX / safeDt; // px per ms

  // Ignore vertical scrolling gestures
  if (absY > absX * 1.15) {
    return { action: 'cancel', velocityPxPerMs: 0, durationMs: 260 };
  }

  const distanceTriggered = absX >= Math.min(84, safeWidth * 0.22);
  const flickTriggered = absX >= 28 && velocity >= 0.38;

  if (!distanceTriggered && !flickTriggered) {
    return {
      action: 'cancel',
      velocityPxPerMs: Number(velocity.toFixed(3)),
      durationMs: 260,
    };
  }

  // Faster flick => crisper deceleration duration, clamped [220ms, 360ms]
  const rawDuration = 360 - Math.min(1.4, velocity) * 100;
  const durationMs = Math.round(Math.max(220, Math.min(360, rawDuration)));

  return {
    action: dx < 0 ? 'next' : 'prev',
    velocityPxPerMs: Number(velocity.toFixed(3)),
    durationMs,
  };
}

/* ============================================================================
   OPPO AQUAMORPHIC WATER-DROP & STAGGERED SPRING PHYSICS
   ============================================================================ */

export interface SpringPhysicsConfig {
  stiffness: number;
  damping: number;
  mass: number;
}

export interface SpringTrajectorySample {
  offset: number;
  value: number;
}

export interface SpringTrajectoryResult {
  durationMs: number;
  overshootPx: number;
  samples: SpringTrajectorySample[];
}

/**
 * Calibrated spring presets following ColorOS Aquamorphic / Liquid Glass physics:
 * - Open / Slide transitions: stiffness 260-320, damping 22-28 (underdamped 4-10px overshoot)
 * - Heavy headers/panels use higher mass (1.05-1.1); light icons/cards use lower mass (0.85-0.9)
 * - Close transitions: high damping (34-38) for crisp, zero-overshoot dismissal
 */
export const SPRING_PRESETS = {
  slideHeavy: { stiffness: 300, damping: 22, mass: 1.08 } as const,
  slideMedium: { stiffness: 305, damping: 22, mass: 1.0 } as const,
  slideLight: { stiffness: 315, damping: 22, mass: 0.88 } as const,
  slideParallaxBg: { stiffness: 255, damping: 24, mass: 1.15 } as const,
  panelOpen: { stiffness: 290, damping: 24, mass: 1.06 } as const,
  panelItemOpen: { stiffness: 300, damping: 23, mass: 0.92 } as const,
  panelClose: { stiffness: 440, damping: 36, mass: 0.85 } as const,
  panelItemClose: { stiffness: 460, damping: 38, mass: 0.82 } as const,
  waterDropRebound: { stiffness: 315, damping: 22, mass: 0.86 } as const,
} satisfies Record<string, SpringPhysicsConfig>;

export const WATER_DROP_TIMING = {
  pressScaleButton: 0.93,
  pressScaleCard: 0.96,
  releasePeakScaleButton: 1.06,
  releasePeakScaleCard: 1.028,
  overflowWaveMs: 120,
  panelActionDelayMs: 95,
} as const;

/**
 * Computes staggered delay in milliseconds with a strict total cap (250-300ms)
 * so large lists/panels cascade organically without feeling sluggish.
 */
export function computeStaggerDelayMs(
  index: number,
  stepMs = 30,
  maxTotalMs = 260,
  totalItems?: number
): number {
  const safeIndex = Math.max(0, index);
  const safeStep = Math.max(0, stepMs);
  const safeCap = Math.max(0, maxTotalMs);

  if (totalItems && totalItems > 1) {
    const naturalMax = (totalItems - 1) * safeStep;
    if (naturalMax > safeCap) {
      return Math.round((safeIndex / (totalItems - 1)) * safeCap);
    }
  }

  return Math.round(Math.min(safeCap, safeIndex * safeStep));
}

/**
 * Numerically integrates a physical damped harmonic oscillator (RK4):
 *   m * x'' + c * x' + k * (x - target) = 0
 * Produces normalized Web Animations API keyframe samples with exact overshoot
 * and settle duration, avoiding flat linear/ease-in-out curves.
 */
export function simulateSpringTrajectory(
  from: number,
  to: number,
  config: SpringPhysicsConfig = SPRING_PRESETS.slideMedium,
  sampleCount = 18
): SpringTrajectoryResult {
  const k = Math.max(10, config.stiffness);
  const c = Math.max(1, config.damping);
  const m = Math.max(0.2, config.mass);
  const dt = 0.004; // 250Hz RK4 sub-stepping for high accuracy
  const maxTimeSec = 1.1;

  let x = from;
  let v = 0;
  let t = 0;
  const rawPoints: { t: number; x: number }[] = [{ t: 0, x }];

  const accel = (pos: number, vel: number) => (-k * (pos - to) - c * vel) / m;

  let settledDuration = 0;
  let maxOvershoot = 0;
  const initialDir = Math.sign(to - from);

  while (t < maxTimeSec) {
    const k1v = accel(x, v);
    const k1x = v;

    const k2v = accel(x + 0.5 * dt * k1x, v + 0.5 * dt * k1v);
    const k2x = v + 0.5 * dt * k1v;

    const k3v = accel(x + 0.5 * dt * k2x, v + 0.5 * dt * k2v);
    const k3x = v + 0.5 * dt * k2v;

    const k4v = accel(x + dt * k3x, v + dt * k3v);
    const k4x = v + dt * k3v;

    x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    t += dt;
    rawPoints.push({ t, x });

    if (initialDir !== 0) {
      const overshoot = (x - to) * initialDir;
      if (overshoot > maxOvershoot) {
        maxOvershoot = overshoot;
      }
    }

    if (Math.abs(x - to) < 0.15 && Math.abs(v) < 1.2) {
      settledDuration += dt;
      if (settledDuration >= 0.04) break;
    } else {
      settledDuration = 0;
    }
  }

  const totalSec = Math.max(0.18, t);
  const count = Math.max(4, sampleCount);
  const samples: SpringTrajectorySample[] = [];

  for (let i = 0; i < count; i++) {
    const frac = i / (count - 1);
    const targetTime = frac * totalSec;
    const rawIdx = Math.min(
      rawPoints.length - 1,
      Math.round((targetTime / totalSec) * (rawPoints.length - 1))
    );
    const val = i === 0 ? from : i === count - 1 ? to : rawPoints[rawIdx].x;
    samples.push({
      offset: Number(frac.toFixed(4)),
      value: Number(val.toFixed(2)),
    });
  }

  return {
    durationMs: Math.round(totalSec * 1000),
    overshootPx: Number(maxOvershoot.toFixed(2)),
    samples,
  };
}

/**
 * Schedules a panel/screen transition right after the OPPO water-drop release
 * overflow peak (~95ms) so users perceive the drop bloom before the new layer opens.
 * Executes immediately when `prefers-reduced-motion: reduce` is enabled.
 */
export function scheduleWaterDropAction(
  action: () => void,
  delayMs: number = WATER_DROP_TIMING.panelActionDelayMs
): void {
  if (typeof window === 'undefined') {
    action();
    return;
  }
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || delayMs <= 0) {
    action();
    return;
  }
  window.setTimeout(action, delayMs);
}
