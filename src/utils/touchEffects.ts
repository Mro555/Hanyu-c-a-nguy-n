/**
 * Configurable Touch Point Effects (#5):
 * 1. 'water'  — Liquid-glass translucent water-drop ring (450ms, default)
 * 2. 'sakura' — 3-4 delicate pink SVG cherry blossom petals fluttering & fading (650ms)
 * 3. 'ink'    — Soft Chinese sumi-e ink-wash radial bleed (550ms)
 * 4. 'off'    — Disabled
 */

export type TouchEffectMode = 'water' | 'sakura' | 'ink' | 'off';

export const STORAGE_TOUCH_FX_KEY = 'hanyu_touch_fx_mode';

export const SAKURA_FX_DURATION_MS = 650;
export const INK_FX_DURATION_MS = 550;

export interface TouchEffectMeta {
  key: TouchEffectMode;
  label: string;
  shortLabel: string;
  description: string;
}

export const TOUCH_EFFECT_OPTIONS: readonly TouchEffectMeta[] = [
  {
    key: 'water',
    label: '💧 Giọt nước',
    shortLabel: '💧 Giọt nước',
    description: 'Vòng sóng kính lỏng trong suốt · 450ms',
  },
  {
    key: 'sakura',
    label: '🌸 Cánh hoa đào',
    shortLabel: '🌸 Hoa đào',
    description: '3–4 cánh hoa đào hồng phấn xoay lượn · 650ms',
  },
  {
    key: 'ink',
    label: '🖋️ Mực thủy mặc',
    shortLabel: '🖋️ Mực loang',
    description: 'Vệt mực tàu loang mềm nghệ thuật · 550ms',
  },
  {
    key: 'off',
    label: 'Tắt',
    shortLabel: 'Tắt',
    description: 'Tắt hiệu ứng tại điểm chạm',
  },
] as const;

const VALID_TOUCH_FX_MODES = new Set<string>(['water', 'sakura', 'ink', 'off']);

export function resolveTouchEffectMode(saved: string | null): TouchEffectMode {
  if (saved && VALID_TOUCH_FX_MODES.has(saved)) {
    return saved as TouchEffectMode;
  }
  return 'water';
}

let cachedTouchFxMode: TouchEffectMode | null = null;

export function loadTouchEffectMode(): TouchEffectMode {
  try {
    const resolved = resolveTouchEffectMode(
      window.localStorage.getItem(STORAGE_TOUCH_FX_KEY)
    );
    cachedTouchFxMode = resolved;
    return resolved;
  } catch {
    cachedTouchFxMode = 'water';
    return 'water';
  }
}

export function saveTouchEffectMode(mode: TouchEffectMode): void {
  cachedTouchFxMode = mode;
  try {
    window.localStorage.setItem(STORAGE_TOUCH_FX_KEY, mode);
  } catch {
    // ignore storage quota errors
  }
}

export function getActiveTouchEffectMode(): TouchEffectMode {
  if (cachedTouchFxMode !== null) {
    return cachedTouchFxMode;
  }
  return loadTouchEffectMode();
}

export function setActiveTouchEffectMode(mode: TouchEffectMode): void {
  cachedTouchFxMode = mode;
}

export interface SakuraPetalSpec {
  dx: number;
  dy: number;
  rotStartDeg: number;
  rotEndDeg: number;
  sizePx: number;
  delayMs: number;
  variant: 0 | 1 | 2;
}

/**
 * Pure deterministic generator for 3–4 fluttering sakura petals radiating softly from a tap.
 */
export function computeSakuraPetals(
  rng: () => number = Math.random
): SakuraPetalSpec[] {
  const count = rng() < 0.45 ? 3 : 4;
  const baseAngleOffset = rng() * Math.PI * 2;
  const petals: SakuraPetalSpec[] = [];

  for (let i = 0; i < count; i++) {
    const sector = (i / count) * Math.PI * 2;
    const jitter = (rng() - 0.5) * 0.65;
    const angle = baseAngleOffset + sector + jitter;
    const dist = 26 + rng() * 24;
    const dx = Math.round(Math.cos(angle) * dist);
    // Slight upward buoyancy or gentle downward flutter
    const dy = Math.round(Math.sin(angle) * dist - 6 + rng() * 14);
    const rotStartDeg = Math.round(rng() * 360);
    const spinDir = rng() < 0.5 ? -1 : 1;
    const rotEndDeg = rotStartDeg + spinDir * Math.round(95 + rng() * 110);
    const sizePx = Math.round(13 + rng() * 5);
    const delayMs = Math.round(i * 22);

    petals.push({
      dx,
      dy,
      rotStartDeg,
      rotEndDeg,
      sizePx,
      delayMs,
      variant: (i % 3) as 0 | 1 | 2,
    });
  }

  return petals;
}
