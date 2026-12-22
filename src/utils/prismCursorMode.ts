/**
 * Prism Cursor 3-Mode State, Persistence & Fluid Solver Math Helpers.
 * Modes:
 *  - 'off'   : Standard OS cursor
 *  - 'lens'  : Original Liquid Glass Pill Prism Lens (LiquidPrismCursor)
 *  - 'fluid' : New Chromatic Oil-Slick 2D Navier-Stokes Fluid Swirl (FluidPrismCursor)
 */

import { STORAGE_PRISM_CURSOR_KEY } from './layoutMode';

export type PrismCursorMode = 'off' | 'lens' | 'fluid';

export const STORAGE_PRISM_CURSOR_MODE_KEY = 'prismCursorMode';

export interface PrismCursorModeOption {
  key: PrismCursorMode;
  shortLabel: string;
  fullLabel: string;
  description: string;
}

export const PRISM_CURSOR_MODE_OPTIONS: readonly PrismCursorModeOption[] = [
  {
    key: 'off',
    shortLabel: 'Tắt',
    fullLabel: 'Tắt',
    description: 'Đang dùng con trỏ chuột mặc định',
  },
  {
    key: 'lens',
    shortLabel: 'Viên kính',
    fullLabel: 'Viên kính lỏng',
    description: 'Đang bật thấu kính thủy tinh lỏng nguyên bản',
  },
  {
    key: 'fluid',
    shortLabel: '🌈 Dòng chảy',
    fullLabel: '🌈 Dòng chảy Lăng kính',
    description: 'Đang bật dải chất lỏng xoáy tán sắc cầu vồng',
  },
] as const;

export interface FluidSimConfig {
  simResolution: number;
  dyeResolution: number;
  pressureIterations: number;
  velocityDissipation: number;
  densityDissipation: number;
  curlStrength: number;
  splatRadius: number;
  idleSleepMs: number;
}

export const FLUID_SIM_CONFIG: Readonly<FluidSimConfig> = {
  simResolution: 128,
  dyeResolution: 512,
  pressureIterations: 14,
  velocityDissipation: 0.97,
  densityDissipation: 0.94,
  curlStrength: 30,
  splatRadius: 0.0024,
  idleSleepMs: 3000,
};

interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

const VALID_MODES = new Set<string>(['off', 'lens', 'fluid']);

/**
 * Resolves active PrismCursorMode from new key (`prismCursorMode`) with clean
 * backward compatibility for legacy boolean (`prismCursorEnabled`).
 */
export function resolvePrismCursorMode(
  savedMode: string | null,
  legacyEnabled?: string | null
): PrismCursorMode {
  if (savedMode && VALID_MODES.has(savedMode)) {
    return savedMode as PrismCursorMode;
  }
  if (legacyEnabled === 'false' || legacyEnabled === '0') {
    return 'off';
  }
  return 'lens';
}

export function loadPrismCursorMode(storage?: StorageLike | null): PrismCursorMode {
  try {
    const store =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    if (!store) return 'lens';
    const savedMode = store.getItem(STORAGE_PRISM_CURSOR_MODE_KEY);
    const legacy = store.getItem(STORAGE_PRISM_CURSOR_KEY);
    return resolvePrismCursorMode(savedMode, legacy);
  } catch {
    return 'lens';
  }
}

export function savePrismCursorMode(
  mode: PrismCursorMode,
  storage?: StorageLike | null
): void {
  try {
    const store =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    if (!store) return;
    store.setItem(STORAGE_PRISM_CURSOR_MODE_KEY, mode);
    // Keep legacy boolean key synced for older profile exports/backups
    store.setItem(STORAGE_PRISM_CURSOR_KEY, String(mode !== 'off'));
  } catch {
    // ignore storage errors
  }
}

export interface FluidSplatForce {
  fx: number;
  fy: number;
  speedNorm: number;
}

/**
 * Normalizes and clamps pointer velocity deltas into stable fluid impulse vectors
 * so sudden flicks produce silky curling swirls without numerical instability.
 */
export function computeFluidSplatForce(
  dxPx: number,
  dyPx: number,
  viewportWidth: number,
  viewportHeight: number
): FluidSplatForce {
  const safeW = Math.max(320, viewportWidth);
  const safeH = Math.max(320, viewportHeight);
  const nx = dxPx / safeW;
  const ny = dyPx / safeH;
  const rawMag = Math.hypot(nx, ny);
  const clampedMag = Math.min(0.085, rawMag);
  const scale = rawMag > 1e-6 ? clampedMag / rawMag : 0;

  const fx = nx * scale * 5800;
  // WebGL texture Y points upward while DOM clientY points downward
  const fy = -ny * scale * 5800;
  const speedNorm = Math.min(1, rawMag * 28);

  return {
    fx: Number.isFinite(fx) ? fx : 0,
    fy: Number.isFinite(fy) ? fy : 0,
    speedNorm: Number.isFinite(speedNorm) ? speedNorm : 0,
  };
}

/**
 * Determines whether the fluid rAF loop should sleep to save GPU/battery
 * (when page is hidden OR pointer has been idle longer than idleSleepMs).
 */
export function shouldSleepFluidLoop(
  nowMs: number,
  lastActivityMs: number,
  isDocumentHidden: boolean,
  idleSleepMs: number = FLUID_SIM_CONFIG.idleSleepMs
): boolean {
  if (isDocumentHidden) return true;
  if (lastActivityMs <= 0) return true;
  return nowMs - lastActivityMs >= idleSleepMs;
}

/**
 * Analytical thin-film interference rainbow RGB palette (0..255) for chromatic
 * oil-slick edges: pearlescent white, cyan, violet, magenta, and subtle emerald.
 */
export function computeThinFilmIridescenceRgb(
  phase: number
): [number, number, number] {
  const p = Number.isFinite(phase) ? phase : 0;
  // Cosine thin-film interference spectrum tuned for refined pearl-cyan-violet-magenta
  const r = 0.56 + 0.44 * Math.cos(6.28318 * (p + 0.02));
  const g = 0.56 + 0.44 * Math.cos(6.28318 * (p + 0.31));
  const b = 0.62 + 0.38 * Math.cos(6.28318 * (p + 0.58));

  return [
    Math.max(0, Math.min(255, Math.round(r * 255))),
    Math.max(0, Math.min(255, Math.round(g * 255))),
    Math.max(0, Math.min(255, Math.round(b * 255))),
  ];
}
