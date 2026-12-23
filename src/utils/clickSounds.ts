/**
 * Multi-profile Web Audio API click sound synthesizer (0ms latency, zero external files).
 * Supports 6 acoustic click styles + 'off', persisted under localStorage key `click_sound_type`.
 */

import { WATER_DROP_SOUND_STORAGE_KEY } from './waterDropSound';

export type ClickSoundType =
  | 'water'
  | 'mechanical'
  | 'bubble'
  | 'wood'
  | 'guzheng'
  | 'glass'
  | 'off';

export const CLICK_SOUND_STORAGE_KEY = 'click_sound_type';
export const CLICK_SOUND_DEBOUNCE_MS = 35;
export const MOBILE_CLICK_DEDUPE_MS = 50;

export const CLICK_SOUND_INTERACTIVE_SELECTOR =
  'button, [role="button"], a, input[type="checkbox"], input[type="radio"], select, summary, [data-clickable="true"]';

/** Pentatonic scale frequencies: C5, D5, E5, G5, A5 */
export const GUZHENG_PENTATONIC_HZ = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0, // A5
] as const;

export interface ClickSoundMeta {
  id: ClickSoundType;
  label: string;
  shortDesc: string;
}

export const CLICK_SOUND_OPTIONS: readonly ClickSoundMeta[] = [
  { id: 'water', label: 'Giọt nước', shortDesc: 'Trong trẻo · Minnaert' },
  { id: 'mechanical', label: 'Phím cơ', shortDesc: 'Tách giòn ấm tai' },
  { id: 'bubble', label: 'Bong bóng', shortDesc: 'Bụp tròn êm nhẹ' },
  { id: 'wood', label: 'Mõ gỗ / Tre', shortDesc: 'Gõ gỗ Á Đông' },
  { id: 'guzheng', label: 'Gảy đàn nhẹ', shortDesc: 'Ngũ cung thanh tao' },
  { id: 'glass', label: 'Pha lê', shortDesc: 'Chạm thủy tinh lỏng' },
] as const;

const VALID_CLICK_SOUND_TYPES = new Set<string>([
  'water',
  'mechanical',
  'bubble',
  'wood',
  'guzheng',
  'glass',
  'off',
]);

export function resolveClickSoundType(
  saved: string | null,
  legacyWaterDropEnabled?: string | null
): ClickSoundType {
  if (saved && VALID_CLICK_SOUND_TYPES.has(saved)) {
    return saved as ClickSoundType;
  }
  if (legacyWaterDropEnabled === 'false' || legacyWaterDropEnabled === '0') {
    return 'off';
  }
  return 'water';
}

export function loadClickSoundType(): ClickSoundType {
  try {
    const saved = window.localStorage.getItem(CLICK_SOUND_STORAGE_KEY);
    const legacy = window.localStorage.getItem(WATER_DROP_SOUND_STORAGE_KEY);
    return resolveClickSoundType(saved, legacy);
  } catch {
    return 'water';
  }
}

export function saveClickSoundType(type: ClickSoundType): void {
  try {
    window.localStorage.setItem(CLICK_SOUND_STORAGE_KEY, type);
    window.localStorage.setItem(
      WATER_DROP_SOUND_STORAGE_KEY,
      String(type !== 'off')
    );
  } catch {
    // ignore storage errors
  }
}

export function shouldPlayClickSound(
  nowMs: number,
  lastPlayedMs: number,
  debounceMs: number = CLICK_SOUND_DEBOUNCE_MS
): boolean {
  if (lastPlayedMs < 0) return true;
  return nowMs - lastPlayedMs >= debounceMs;
}

export interface ClickSoundRecipe {
  type: Exclude<ClickSoundType, 'off'>;
  primaryFreqHz: number;
  endFreqHz?: number;
  harmonicFreqHz?: number;
  durationSec: number;
}

/**
 * Pure recipe generator for each of the 6 sound profiles (deterministically unit-testable via rng).
 */
export function computeClickSoundRecipe(
  type: Exclude<ClickSoundType, 'off'>,
  rng: () => number = Math.random
): ClickSoundRecipe {
  switch (type) {
    case 'water': {
      const jitter = 1 + (rng() * 2 - 1) * 0.06; // ±6%
      const endJitter = 1 + (rng() * 2 - 1) * 0.03; // ±3%
      return {
        type: 'water',
        primaryFreqHz: Number((520 * jitter).toFixed(2)),
        endFreqHz: Number((1180 * endJitter).toFixed(2)),
        durationSec: 0.11,
      };
    }
    case 'mechanical': {
      const jitter = 1 + (rng() * 2 - 1) * 0.04;
      return {
        type: 'mechanical',
        primaryFreqHz: Number((2400 * jitter).toFixed(2)),
        harmonicFreqHz: Number((180 * jitter).toFixed(2)),
        durationSec: 0.038,
      };
    }
    case 'bubble': {
      const jitter = 1 + (rng() * 2 - 1) * 0.05;
      return {
        type: 'bubble',
        primaryFreqHz: Number((280 * jitter).toFixed(2)),
        endFreqHz: Number((760 * jitter).toFixed(2)),
        durationSec: 0.065,
      };
    }
    case 'wood': {
      const jitter = 1 + (rng() * 2 - 1) * 0.03;
      const fundamental = Number((760 * jitter).toFixed(2));
      return {
        type: 'wood',
        primaryFreqHz: fundamental,
        harmonicFreqHz: Number((fundamental * 2).toFixed(2)),
        durationSec: 0.052,
      };
    }
    case 'guzheng': {
      const rawIdx = Math.floor(rng() * GUZHENG_PENTATONIC_HZ.length);
      const idx = Math.max(0, Math.min(GUZHENG_PENTATONIC_HZ.length - 1, rawIdx));
      const noteHz = GUZHENG_PENTATONIC_HZ[idx];
      return {
        type: 'guzheng',
        primaryFreqHz: noteHz,
        harmonicFreqHz: Number((noteHz * 2).toFixed(2)),
        durationSec: 0.15,
      };
    }
    case 'glass': {
      const jitter = 1 + (rng() * 2 - 1) * 0.015;
      return {
        type: 'glass',
        primaryFreqHz: Number((1760 * jitter).toFixed(2)),
        harmonicFreqHz: Number((2637 * jitter).toFixed(2)),
        durationSec: 0.072,
      };
    }
  }
}

function isElementDisabled(el: Element): boolean {
  if (el.getAttribute('aria-disabled') === 'true') return true;
  if (el.hasAttribute('disabled')) return true;
  if (
    el instanceof HTMLButtonElement ||
    el instanceof HTMLInputElement ||
    el instanceof HTMLSelectElement ||
    el instanceof HTMLFieldSetElement
  ) {
    if (el.disabled) return true;
  }
  return false;
}

export function isInteractiveClickTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof Element)) return false;

  if (target.closest('[data-no-global-click-sound="true"]')) {
    return false;
  }

  const matched = target.closest(CLICK_SOUND_INTERACTIVE_SELECTOR);
  if (matched) {
    return !isElementDisabled(matched);
  }

  const label = target.closest('label');
  if (label instanceof HTMLLabelElement && label.control) {
    const ctrl = label.control;
    if (
      ctrl.matches(CLICK_SOUND_INTERACTIVE_SELECTOR) &&
      !isElementDisabled(ctrl)
    ) {
      return true;
    }
  }

  return false;
}

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

let sharedAudioContext: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;
let audioContextUnlocked = false;
let lastPlayedAtMs = -1;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (sharedAudioContext && sharedAudioContext.state !== 'closed') {
    return sharedAudioContext;
  }
  const Ctor =
    window.AudioContext || (window as WebkitWindow).webkitAudioContext;
  if (!Ctor) return null;
  try {
    sharedAudioContext = new Ctor();
    cachedNoiseBuffer = null;
    audioContextUnlocked = false;
    return sharedAudioContext;
  } catch {
    return null;
  }
}

/**
 * Unlocks Web Audio API on iOS Safari & Android Chrome inside the first user gesture
 * by calling ctx.resume() synchronously and playing a 1-sample silent buffer.
 */
export function unlockClickAudioContext(): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // ignore browser autoplay restriction rejections
      });
    }

    if (!audioContextUnlocked) {
      const silentBuffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = silentBuffer;
      source.connect(ctx.destination);
      source.onended = () => safeDisconnect(source);
      source.start(0);
      audioContextUnlocked = true;
    }

    return ctx.state === 'running';
  } catch {
    return false;
  }
}

export function isClickAudioUnlocked(): boolean {
  return (
    audioContextUnlocked &&
    sharedAudioContext !== null &&
    sharedAudioContext.state === 'running'
  );
}

function getShortNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.035));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    // Exponentially decaying white noise for crisp tactile click transient
    const env = Math.exp(-i / (length * 0.28));
    channel[i] = (Math.random() * 2 - 1) * env;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

function safeDisconnect(...nodes: AudioNode[]): void {
  for (const node of nodes) {
    try {
      node.disconnect();
    } catch {
      // ignore disconnect errors
    }
  }
}

function scheduleSound(
  ctx: AudioContext,
  type: Exclude<ClickSoundType, 'off'>
): void {
  const recipe = computeClickSoundRecipe(type);
  const now = ctx.currentTime;

  switch (type) {
    case 'water': {
      // 1. Giọt nước — Minnaert bubble resonance (520Hz -> 1180Hz)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(recipe.primaryFreqHz, now);
      osc.frequency.exponentialRampToValueAtTime(
        recipe.endFreqHz ?? 1180,
        now + 0.075
      );

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.008 + 0.095);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.onended = () => safeDisconnect(osc, gain);

      osc.start(now);
      osc.stop(now + 0.11);
      break;
    }

    case 'mechanical': {
      // 2. Phím cơ — crisp bandpass noise transient (~2400Hz) + warm low thock (~180Hz), ~35ms
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = getShortNoiseBuffer(ctx);

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(recipe.primaryFreqHz, now);
      bandpass.Q.setValueAtTime(2.2, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.001, now);
      noiseGain.gain.linearRampToValueAtTime(0.24, now + 0.002);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

      noiseSrc.connect(bandpass);
      bandpass.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noiseSrc.onended = () => safeDisconnect(noiseSrc, bandpass, noiseGain);

      const thockOsc = ctx.createOscillator();
      const thockGain = ctx.createGain();
      thockOsc.type = 'triangle';
      thockOsc.frequency.setValueAtTime(recipe.harmonicFreqHz ?? 180, now);
      thockOsc.frequency.exponentialRampToValueAtTime(85, now + 0.03);

      thockGain.gain.setValueAtTime(0.001, now);
      thockGain.gain.linearRampToValueAtTime(0.18, now + 0.003);
      thockGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.034);

      thockOsc.connect(thockGain);
      thockGain.connect(ctx.destination);
      thockOsc.onended = () => safeDisconnect(thockOsc, thockGain);

      noiseSrc.start(now);
      noiseSrc.stop(now + 0.03);
      thockOsc.start(now);
      thockOsc.stop(now + 0.036);
      break;
    }

    case 'bubble': {
      // 3. Bong bóng — round soft "bụp" (280Hz -> 760Hz, ~65ms)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(recipe.primaryFreqHz, now);
      osc.frequency.exponentialRampToValueAtTime(
        recipe.endFreqHz ?? 760,
        now + 0.052
      );

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.007);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.062);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.onended = () => safeDisconnect(osc, gain);

      osc.start(now);
      osc.stop(now + 0.066);
      break;
    }

    case 'wood': {
      // 4. Mõ gỗ / Tre — warm East-Asian wooden knock (760Hz + 1520Hz, 45ms decay)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      const gain2 = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(recipe.primaryFreqHz, now);
      osc1.frequency.exponentialRampToValueAtTime(
        recipe.primaryFreqHz * 0.94,
        now + 0.045
      );

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(recipe.harmonicFreqHz ?? 1520, now);

      gain1.gain.setValueAtTime(0.001, now);
      gain1.gain.linearRampToValueAtTime(0.17, now + 0.003);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

      gain2.gain.setValueAtTime(0.001, now);
      gain2.gain.linearRampToValueAtTime(0.06, now + 0.002);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);

      osc1.onended = () => safeDisconnect(osc1, gain1);
      osc2.onended = () => safeDisconnect(osc2, gain2);

      osc1.start(now);
      osc1.stop(now + 0.052);
      osc2.start(now);
      osc2.stop(now + 0.036);
      break;
    }

    case 'guzheng': {
      // 5. Gảy đàn nhẹ — pentatonic string pluck (triangle wave C5-D5-E5-G5-A5, 140ms decay)
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const overtoneGain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(recipe.primaryFreqHz, now);

      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(recipe.harmonicFreqHz ?? recipe.primaryFreqHz * 2, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3400, now);
      filter.frequency.exponentialRampToValueAtTime(1100, now + 0.14);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.13, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.144);

      overtoneGain.gain.setValueAtTime(0.001, now);
      overtoneGain.gain.linearRampToValueAtTime(0.035, now + 0.003);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      overtone.connect(overtoneGain);
      overtoneGain.connect(ctx.destination);

      osc.onended = () => safeDisconnect(osc, filter, gain);
      overtone.onended = () => safeDisconnect(overtone, overtoneGain);

      osc.start(now);
      osc.stop(now + 0.15);
      overtone.start(now);
      overtone.stop(now + 0.09);
      break;
    }

    case 'glass': {
      // 6. Pha lê — crystalline liquid-glass chime (1760Hz & 2637Hz, 65ms decay)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      const gain2 = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(recipe.primaryFreqHz, now);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(recipe.harmonicFreqHz ?? 2637, now);

      gain1.gain.setValueAtTime(0.001, now);
      gain1.gain.linearRampToValueAtTime(0.085, now + 0.004);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.069);

      gain2.gain.setValueAtTime(0.001, now);
      gain2.gain.linearRampToValueAtTime(0.055, now + 0.003);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.058);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);

      osc1.onended = () => safeDisconnect(osc1, gain1);
      osc2.onended = () => safeDisconnect(osc2, gain2);

      osc1.start(now);
      osc1.stop(now + 0.074);
      osc2.start(now);
      osc2.stop(now + 0.064);
      break;
    }
  }
}

/**
 * Plays the selected click sound profile with built-in debounce (35ms default, 50ms mobile dedupe).
 * Automatically unlocks iOS Safari / Android Chrome AudioContext on the active touch gesture.
 */
export function playClickSound(
  type: ClickSoundType,
  options?: { force?: boolean; debounceMs?: number }
): boolean {
  if (type === 'off') return false;

  const nowMs =
    typeof performance !== 'undefined' ? performance.now() : Date.now();
  const debounceMs = options?.debounceMs ?? CLICK_SOUND_DEBOUNCE_MS;
  if (!options?.force && !shouldPlayClickSound(nowMs, lastPlayedAtMs, debounceMs)) {
    return false;
  }

  const ctx = getAudioContext();
  if (!ctx) return false;

  lastPlayedAtMs = nowMs;

  try {
    // Synchronously unlock iOS/Android Web Audio inside the active touch/pointer gesture
    unlockClickAudioContext();

    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          scheduleSound(ctx, type);
        })
        .catch(() => {
          // ignore browser autoplay restriction rejections
        });
    } else {
      scheduleSound(ctx, type);
    }
    return true;
  } catch {
    return false;
  }
}
