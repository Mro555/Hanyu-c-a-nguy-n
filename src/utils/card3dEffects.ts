/**
 * Pure math, persistence & reactive subscription store for UI Effects Batch 2/4:
 * - #2: 3D Tilt + Hologram Foil Card math (±7deg max)
 * - #3: Spotlight Border Glow toggle state
 * - #4: Gyroscope & Desktop Mouse 3D Parallax math (±10px sky vs ±4px opposite text)
 */

import { isSmoothModeEnabled, subscribeSmoothMode } from './smoothMode';

export const STORAGE_CARD_3D_FX_KEY = 'hanyu_card_3d_fx_enabled';

export const DEFAULT_HOLO_MAX_DEG = 7;
export const DEFAULT_HERO_SKY_PARALLAX_PX = 10;
export const DEFAULT_HERO_TEXT_PARALLAX_PX = 4;

export function resolveCard3dFxEnabled(saved: string | null): boolean {
  if (saved === 'false' || saved === '0') return false;
  return true;
}

let cachedCard3dEnabled: boolean | null = null;
const listeners = new Set<(enabled: boolean) => void>();
let smoothUnsub: (() => void) | null = null;

function notifyCard3dListeners(): void {
  const effective = isCard3dFxEnabled();
  listeners.forEach((cb) => {
    try {
      cb(effective);
    } catch {
      // ignore subscriber errors
    }
  });
}

function ensureSmoothModeBridge(): void {
  if (smoothUnsub !== null) return;
  smoothUnsub = subscribeSmoothMode(() => {
    notifyCard3dListeners();
  });
}

export function loadCard3dFxEnabled(): boolean {
  try {
    const enabled = resolveCard3dFxEnabled(
      window.localStorage.getItem(STORAGE_CARD_3D_FX_KEY)
    );
    cachedCard3dEnabled = enabled;
    return enabled;
  } catch {
    cachedCard3dEnabled = true;
    return true;
  }
}

export function saveCard3dFxEnabled(enabled: boolean): void {
  cachedCard3dEnabled = enabled;
  try {
    window.localStorage.setItem(STORAGE_CARD_3D_FX_KEY, String(enabled));
  } catch {
    // ignore storage errors
  }
  notifyCard3dListeners();
}

export function isCard3dFxEnabled(): boolean {
  if (isSmoothModeEnabled()) {
    return false;
  }
  if (cachedCard3dEnabled !== null) {
    return cachedCard3dEnabled;
  }
  return loadCard3dFxEnabled();
}

export function setCard3dFxEnabled(enabled: boolean): void {
  cachedCard3dEnabled = enabled;
  notifyCard3dListeners();
}

export function subscribeCard3dFxEnabled(
  cb: (enabled: boolean) => void
): () => void {
  ensureSmoothModeBridge();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function resetCard3dFxStateForTests(): void {
  cachedCard3dEnabled = null;
  listeners.clear();
  if (smoothUnsub) {
    smoothUnsub();
    smoothUnsub = null;
  }
}

export function clampRange(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(min, Math.min(max, value));
}

export interface HoloTiltOutput {
  rotateXDeg: number;
  rotateYDeg: number;
  foilAngleDeg: number;
  foilPosXPct: number;
  foilPosYPct: number;
}

/**
 * Pure 3D tilt + hologram foil calculation.
 * normX, normY in [-1, 1] where (0, 0) is card center, (-1, -1) is top-left, (1, 1) is bottom-right.
 * Pushing top-left tilts top-left away gently (positive rotateX, negative rotateY) for natural tactile feel.
 */
export function computeHoloTilt(
  normX: number,
  normY: number,
  maxDeg: number = DEFAULT_HOLO_MAX_DEG
): HoloTiltOutput {
  const safeMax = Math.max(0, Math.min(15, Number.isFinite(maxDeg) ? maxDeg : DEFAULT_HOLO_MAX_DEG));
  const nx = clampRange(normX, -1, 1);
  const ny = clampRange(normY, -1, 1);

  const rotateXDeg = Number((-ny * safeMax).toFixed(2));
  const rotateYDeg = Number((nx * safeMax).toFixed(2));

  // Sweep holographic iridescent band angle smoothly as pointer moves across card
  const foilAngleDeg = Number((118 + nx * 28 - ny * 22).toFixed(1));
  const foilPosXPct = Number((50 + nx * 38).toFixed(1));
  const foilPosYPct = Number((50 + ny * 38).toFixed(1));

  return {
    rotateXDeg,
    rotateYDeg,
    foilAngleDeg,
    foilPosXPct,
    foilPosYPct,
  };
}

export interface HeroParallaxTarget {
  skyX: number;
  skyY: number;
  textX: number;
  textY: number;
}

/**
 * Maps mobile DeviceOrientation (gamma left/right in [-90, 90], beta front/back in [-180, 180])
 * to opposing 3D depth parallax offsets:
 * - Sky & wing behind window shift up to ±10px
 * - Embossed foreground 汉 语 glyphs shift up to ±4px in the OPPOSITE direction
 */
export function computeGyroParallaxTarget(
  gammaDeg: number | null,
  betaDeg: number | null,
  maxSkyPx: number = DEFAULT_HERO_SKY_PARALLAX_PX,
  maxTextPx: number = DEFAULT_HERO_TEXT_PARALLAX_PX
): HeroParallaxTarget {
  const safeGamma = gammaDeg ?? 0;
  // Center vertical viewing comfort around ~42deg handheld tilt
  const centeredBeta = (betaDeg ?? 42) - 42;

  const normX = clampRange(safeGamma / 28, -1, 1);
  const normY = clampRange(centeredBeta / 28, -1, 1);

  return {
    skyX: Number((-normX * maxSkyPx).toFixed(2)),
    skyY: Number((-normY * maxSkyPx).toFixed(2)),
    textX: Number((normX * maxTextPx).toFixed(2)),
    textY: Number((normY * maxTextPx).toFixed(2)),
  };
}

/**
 * Maps desktop normalized cursor coordinates [-1, 1] over the Hero Banner
 * to the exact same opposing depth parallax (±10px sky vs ±4px opposite text).
 */
export function computeMouseParallaxTarget(
  normX: number,
  normY: number,
  maxSkyPx: number = DEFAULT_HERO_SKY_PARALLAX_PX,
  maxTextPx: number = DEFAULT_HERO_TEXT_PARALLAX_PX
): HeroParallaxTarget {
  const nx = clampRange(normX, -1, 1);
  const ny = clampRange(normY, -1, 1);

  return {
    skyX: Number((-nx * maxSkyPx).toFixed(2)),
    skyY: Number((-ny * maxSkyPx).toFixed(2)),
    textX: Number((nx * maxTextPx).toFixed(2)),
    textY: Number((ny * maxTextPx).toFixed(2)),
  };
}

/**
 * Detects whether the browser requires iOS 13+ explicit user-gesture permission
 * for DeviceOrientationEvent.
 */
export function needsIosDeviceOrientationPermission(
  globalObj: unknown = typeof window !== 'undefined' ? window : undefined
): boolean {
  if (!globalObj || typeof globalObj !== 'object') return false;
  const ctor = (globalObj as { DeviceOrientationEvent?: { requestPermission?: unknown } })
    .DeviceOrientationEvent;
  return Boolean(ctor && typeof ctor.requestPermission === 'function');
}
