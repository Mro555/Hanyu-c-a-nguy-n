/**
 * Smooth Mode (Battery Saver / Low-GPU Mode) — Improvement Batch 1/3 (#7).
 *
 * When enabled:
 * - Temporarily disables all GPU-heavy visual effects (WebGL Fluid Prism Cursor,
 *   3D Card Tilt & Hologram Foil, Spotlight Border Glow, Hero Gyro/Mouse Parallax,
 *   Home ambient floating orbs, confetti/particle canvases) WITHOUT overwriting the
 *   user's individual saved preferences in localStorage.
 * - When turned back OFF, every saved preference immediately restores cleanly.
 */

import { PrismCursorMode } from './prismCursorMode';

export const STORAGE_SMOOTH_MODE_KEY = 'hanyu_smooth_mode_v1';

export function resolveSmoothModeEnabled(saved: string | null): boolean {
  return saved === 'true' || saved === '1';
}

let cachedSmoothMode: boolean | null = null;
const listeners = new Set<(enabled: boolean) => void>();

export function loadSmoothModeEnabled(): boolean {
  if (typeof window === 'undefined') {
    cachedSmoothMode = false;
    return false;
  }
  try {
    const enabled = resolveSmoothModeEnabled(
      window.localStorage.getItem(STORAGE_SMOOTH_MODE_KEY)
    );
    cachedSmoothMode = enabled;
    return enabled;
  } catch {
    cachedSmoothMode = false;
    return false;
  }
}

export function saveSmoothModeEnabled(enabled: boolean): void {
  cachedSmoothMode = enabled;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_SMOOTH_MODE_KEY, String(enabled));
    } catch {
      // ignore storage quota errors
    }
  }
  listeners.forEach((cb) => {
    try {
      cb(enabled);
    } catch {
      // ignore subscriber errors
    }
  });
}

export function isSmoothModeEnabled(): boolean {
  if (cachedSmoothMode !== null) {
    return cachedSmoothMode;
  }
  return loadSmoothModeEnabled();
}

export function setSmoothModeEnabled(enabled: boolean): void {
  cachedSmoothMode = enabled;
  listeners.forEach((cb) => {
    try {
      cb(enabled);
    } catch {
      // ignore subscriber errors
    }
  });
}

export function subscribeSmoothMode(cb: (enabled: boolean) => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function resetSmoothModeStateForTests(): void {
  cachedSmoothMode = null;
  listeners.clear();
}

export interface GpuEffectsInput {
  smoothMode: boolean;
  prismCursorMode: PrismCursorMode;
  card3dFxEnabled: boolean;
  homeAmbientBg: boolean;
  vipCelebration: boolean;
}

export interface EffectiveGpuEffects {
  prismCursorMode: PrismCursorMode;
  card3dFxEnabled: boolean;
  spotlightEnabled: boolean;
  gyroParallaxEnabled: boolean;
  homeAmbientBgEnabled: boolean;
  particlesEnabled: boolean;
  vipCelebrationEnabled: boolean;
}

/**
 * Computes effective runtime GPU effect flags without mutating stored preferences.
 */
export function computeEffectiveGpuEffects(
  input: GpuEffectsInput
): EffectiveGpuEffects {
  if (input.smoothMode) {
    return {
      prismCursorMode: 'off',
      card3dFxEnabled: false,
      spotlightEnabled: false,
      gyroParallaxEnabled: false,
      homeAmbientBgEnabled: false,
      particlesEnabled: false,
      vipCelebrationEnabled: false,
    };
  }

  return {
    prismCursorMode: input.prismCursorMode,
    card3dFxEnabled: input.card3dFxEnabled,
    spotlightEnabled: input.card3dFxEnabled,
    gyroParallaxEnabled: input.card3dFxEnabled,
    homeAmbientBgEnabled: input.homeAmbientBg,
    particlesEnabled: true,
    vipCelebrationEnabled: input.vipCelebration,
  };
}
