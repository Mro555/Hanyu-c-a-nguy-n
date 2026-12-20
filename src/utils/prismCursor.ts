/**
 * Pure 60fps math, crystal-clear water-pill optical magnification displacement map,
 * velocity-stretch, spring-rebound, and context classification utilities for the
 * Liquid Water-Drop Pill Magnifier Cursor.
 */

export type PrismCursorContext = 'default' | 'interactive' | 'text';

export interface VelocityStretchResult {
  tiltDeg: number;
  scaleX: number;
  scaleY: number;
  speed: number;
}

export interface SpringScaleStepResult {
  scale: number;
  velocity: number;
  settled: boolean;
}

export interface PillOpticalSample {
  /** Normalized horizontal displacement in [-1, 1] for SVG R channel */
  dispX: number;
  /** Normalized vertical displacement in [-1, 1] for SVG G channel */
  dispY: number;
}

export const PRISM_CURSOR_CONFIG = {
  lensWidthPx: 78,
  lensHeightPx: 36,
  dotDiameterPx: 3,
  lerpFactor: 0.15,
  maxStretchX: 1.13,
  minStretchX: 0.91,
  maxStretchY: 1.13,
  minStretchY: 0.9,
  maxTiltDeg: 7.5,
  hoverScale: 1.18,
  pressScale: 0.86,
  textScale: 0.58,
  textOpacity: 0.2,
  magnificationRatio: 1.15,
  displacementScalePx: 14,
  springStiffness: 340,
  springDamping: 20,
} as const;

export const TEXT_INPUT_SELECTOR =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]):not([type="reset"]), textarea, [contenteditable="true"]';

export const INTERACTIVE_TARGET_SELECTOR =
  'button:not(:disabled), a[href], [role="button"], [role="switch"], select, summary, .ios-card-press, [data-cursor="interactive"]';

/**
 * Computes organic water-drop stretch/squash for a horizontal pill cursor from
 * pointer velocity (vx, vy), keeping the capsule gracefully horizontal while
 * elongating along the travel axis and leaning slightly into diagonal motion.
 */
export function computeVelocityStretch(
  vx: number,
  vy: number
): VelocityStretchResult {
  const speed = Math.hypot(vx, vy);
  if (!Number.isFinite(speed) || speed < 0.35) {
    return { tiltDeg: 0, scaleX: 1, scaleY: 1, speed: 0 };
  }

  const t = 1 - Math.exp(-speed / 28);
  const absVx = Math.abs(vx);
  const absVy = Math.abs(vy);
  const axisBias = (absVx - absVy) / Math.max(0.001, absVx + absVy); // +1 horiz, -1 vert

  let scaleX = 1;
  let scaleY = 1;
  if (axisBias >= 0) {
    scaleX = 1 + t * axisBias * (PRISM_CURSOR_CONFIG.maxStretchX - 1);
    scaleY = 1 - t * axisBias * (1 - PRISM_CURSOR_CONFIG.minStretchY);
  } else {
    const vertAmt = -axisBias;
    scaleY = 1 + t * vertAmt * (PRISM_CURSOR_CONFIG.maxStretchY - 1);
    scaleX = 1 - t * vertAmt * (1 - PRISM_CURSOR_CONFIG.minStretchX);
  }

  // Subtle organic water lean capped to +/-7.5deg so the horizontal pill never flips
  const rawTilt = (vx / Math.max(12, speed + 12)) * (vy >= 0 ? 1 : -1) * PRISM_CURSOR_CONFIG.maxTiltDeg * t;
  const tiltDeg = Math.max(
    -PRISM_CURSOR_CONFIG.maxTiltDeg,
    Math.min(PRISM_CURSOR_CONFIG.maxTiltDeg, rawTilt)
  );

  return {
    tiltDeg: Number(tiltDeg.toFixed(2)),
    scaleX: Number(
      Math.max(PRISM_CURSOR_CONFIG.minStretchX, Math.min(PRISM_CURSOR_CONFIG.maxStretchX, scaleX)).toFixed(4)
    ),
    scaleY: Number(
      Math.max(PRISM_CURSOR_CONFIG.minStretchY, Math.min(PRISM_CURSOR_CONFIG.maxStretchY, scaleY)).toFixed(4)
    ),
    speed: Number(speed.toFixed(2)),
  };
}

/**
 * Resolves the target scale of the trailing crystal water-pill lens based on
 * hover context and mouse press state.
 */
export function computePrismTargetScale(
  context: PrismCursorContext,
  isPressed: boolean
): number {
  if (context === 'text') {
    return isPressed ? 0.52 : PRISM_CURSOR_CONFIG.textScale;
  }
  if (isPressed) {
    return PRISM_CURSOR_CONFIG.pressScale;
  }
  if (context === 'interactive') {
    return PRISM_CURSOR_CONFIG.hoverScale;
  }
  return 1.0;
}

/**
 * Advances a 1D damped harmonic oscillator for spring scale transitions
 * (mousedown compression -> spring rebound on mouseup, hover expand).
 */
export function stepSpringScale(
  current: number,
  velocity: number,
  target: number,
  dtSec: number,
  stiffness = PRISM_CURSOR_CONFIG.springStiffness,
  damping = PRISM_CURSOR_CONFIG.springDamping
): SpringScaleStepResult {
  const clampedDt = Math.max(0.001, Math.min(0.04, dtSec));
  const accel = -stiffness * (current - target) - damping * velocity;
  const nextVelocity = velocity + accel * clampedDt;
  const nextScale = current + nextVelocity * clampedDt;

  const settled =
    Math.abs(nextScale - target) < 0.0015 && Math.abs(nextVelocity) < 0.015;

  if (settled) {
    return { scale: target, velocity: 0, settled: true };
  }

  return {
    scale: nextScale,
    velocity: nextVelocity,
    settled: false,
  };
}

/**
 * Classifies the hovered DOM element into 'text' | 'interactive' | 'default'.
 */
export function classifyPrismCursorTarget(
  target: EventTarget | null
): PrismCursorContext {
  if (!target || typeof (target as Element).closest !== 'function') {
    return 'default';
  }
  const el = target as Element;
  if (el.closest(TEXT_INPUT_SELECTOR)) {
    return 'text';
  }
  if (el.closest(INTERACTIVE_TARGET_SELECTOR)) {
    return 'interactive';
  }
  return 'default';
}

/**
 * Computes the optical convex-lens displacement vector at normalized pill coordinates
 * (u in [-1, 1] along width, v in [-1, 1] along height) for a horizontal capsule of
 * size widthPx x heightPx.
 *
 * Physics:
 * - In SVG <feDisplacementMap>, output pixel (x, y) samples SourceGraphic at
 *   (x + scale * (R/255 - 0.5), y + scale * (G/255 - 0.5)).
 * - To produce crisp ~1.15x optical magnification, displacement points INWARD toward
 *   the pill center (dispX < 0 for u > 0; dispY < 0 for v > 0), with a gentle convex
 *   water meniscus refraction curve near the capsule rim tapering smoothly to 0 at edge.
 */
export function computeWaterPillOpticalSample(
  u: number,
  v: number,
  widthPx = PRISM_CURSOR_CONFIG.lensWidthPx,
  heightPx = PRISM_CURSOR_CONFIG.lensHeightPx,
  magnification = PRISM_CURSOR_CONFIG.magnificationRatio,
  displacementScalePx = PRISM_CURSOR_CONFIG.displacementScalePx
): PillOpticalSample {
  const halfW = widthPx / 2;
  const halfH = heightPx / 2;
  const px = u * halfW;
  const py = v * halfH;

  // Distance to horizontal capsule (stadium) spine of half-length (halfW - halfH)
  const spineHalf = Math.max(0, halfW - halfH);
  const clampedSpineX = Math.max(-spineHalf, Math.min(spineHalf, px));
  const dxFromSpine = px - clampedSpineX;
  const distToSpine = Math.hypot(dxFromSpine, py);
  const edgeNorm = distToSpine / Math.max(1, halfH); // 0 on spine, 1 at capsule boundary

  if (edgeNorm >= 0.99) {
    return { dispX: 0, dispY: 0 };
  }

  // Smooth fade to zero right at the very outer 14% edge so no border clipping occurs
  const edgeFade =
    edgeNorm <= 0.84
      ? 1
      : Math.cos(((edgeNorm - 0.84) / 0.15) * (Math.PI / 2));

  // Core uniform optical magnification (~1.15x -> pull inward by (1 - 1/M))
  const zoomCoeff = 1 - 1 / Math.max(1.01, magnification);
  let shiftX = -px * zoomCoeff;
  let shiftY = -py * zoomCoeff;

  // Gentle convex water-drop meniscus curvature near the outer capsule rim (0.58 < edgeNorm < 0.98)
  if (edgeNorm > 0.58 && distToSpine > 0.001) {
    const rimT = Math.min(1, (edgeNorm - 0.58) / 0.4);
    const meniscus = Math.sin(rimT * Math.PI) * 1.45;
    shiftX -= (dxFromSpine / distToSpine) * meniscus;
    shiftY -= (py / distToSpine) * meniscus;
  }

  shiftX *= edgeFade;
  shiftY *= edgeFade;

  const maxShift = Math.max(1, displacementScalePx * 0.5);
  return {
    dispX: Math.max(-1, Math.min(1, shiftX / maxShift)) || 0,
    dispY: Math.max(-1, Math.min(1, shiftY / maxShift)) || 0,
  };
}

/**
 * Generates a high-resolution (156x72) convex water-drop pill displacement map PNG
 * data URI for the SVG <filter id="water-pill-magnifier"> optical magnifier.
 * Produces crystal-clear ~1.15x magnification across the reading zone with zero blur.
 */
export function buildWaterPillMagnifierMapDataUrl(
  mapWidth = 156,
  mapHeight = 72
): string | null {
  if (typeof document === 'undefined') return null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = mapWidth;
    canvas.height = mapHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const img = ctx.createImageData(mapWidth, mapHeight);
    const data = img.data;
    const halfW = (mapWidth - 1) / 2;
    const halfH = (mapHeight - 1) / 2;

    for (let y = 0; y < mapHeight; y++) {
      const v = (y - halfH) / halfH; // [-1, 1]
      for (let x = 0; x < mapWidth; x++) {
        const u = (x - halfW) / halfW; // [-1, 1]
        const { dispX, dispY } = computeWaterPillOpticalSample(u, v);

        const idx = (y * mapWidth + x) * 4;
        data[idx] = Math.round(128 + dispX * 126); // R -> X displacement
        data[idx + 1] = Math.round(128 + dispY * 126); // G -> Y displacement
        data[idx + 2] = 128;
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}
