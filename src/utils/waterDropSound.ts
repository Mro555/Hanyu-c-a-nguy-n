/**
 * Pure Web Audio API Minnaert water-drop ("bloop") synthesizer & global click sound helper.
 * Zero external MP3 files, 0ms latency, non-blocking with HTML5 Audio & Web Speech API.
 */

export const WATER_DROP_SOUND_STORAGE_KEY = 'water_drop_sound_enabled';
export const WATER_DROP_DEBOUNCE_MS = 35;

export const WATER_DROP_BASE_START_HZ = 520;
export const WATER_DROP_BASE_END_HZ = 1180;
export const WATER_DROP_FREQ_RAMP_SEC = 0.075;
export const WATER_DROP_ATTACK_SEC = 0.008;
export const WATER_DROP_PEAK_GAIN = 0.14;
export const WATER_DROP_DECAY_SEC = 0.095;
export const WATER_DROP_STOP_SEC = 0.11;

export const INTERACTIVE_CLICK_SELECTOR =
  'button, [role="button"], a, input[type="checkbox"], input[type="radio"], select, summary, [data-clickable="true"]';

export interface WaterDropSynthParams {
  startFreqHz: number;
  endFreqHz: number;
  freqRampSec: number;
  attackSec: number;
  peakGain: number;
  decaySec: number;
  stopSec: number;
}

export function resolveWaterDropSoundEnabled(saved: string | null): boolean {
  if (saved === 'false' || saved === '0') return false;
  return true;
}

export function loadWaterDropSoundEnabled(): boolean {
  try {
    return resolveWaterDropSoundEnabled(
      window.localStorage.getItem(WATER_DROP_SOUND_STORAGE_KEY)
    );
  } catch {
    return true;
  }
}

export function saveWaterDropSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(WATER_DROP_SOUND_STORAGE_KEY, String(enabled));
  } catch {
    // ignore storage errors
  }
}

/**
 * Computes Minnaert bubble resonance sweep parameters with subtle ±6% organic pitch jitter.
 */
export function computeWaterDropParams(
  rng: () => number = Math.random
): WaterDropSynthParams {
  const jitter = 1 + (rng() * 2 - 1) * 0.06; // [0.94, 1.06]
  const endJitter = 1 + (rng() * 2 - 1) * 0.03; // [0.97, 1.03]
  return {
    startFreqHz: Number((WATER_DROP_BASE_START_HZ * jitter).toFixed(2)),
    endFreqHz: Number((WATER_DROP_BASE_END_HZ * endJitter).toFixed(2)),
    freqRampSec: WATER_DROP_FREQ_RAMP_SEC,
    attackSec: WATER_DROP_ATTACK_SEC,
    peakGain: WATER_DROP_PEAK_GAIN,
    decaySec: WATER_DROP_DECAY_SEC,
    stopSec: WATER_DROP_STOP_SEC,
  };
}

export function shouldPlayWaterDrop(
  nowMs: number,
  lastPlayedMs: number,
  debounceMs: number = WATER_DROP_DEBOUNCE_MS
): boolean {
  if (lastPlayedMs < 0) return true;
  return nowMs - lastPlayedMs >= debounceMs;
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

/**
 * Checks whether an event target (or its nearest interactive ancestor / label control)
 * is an enabled clickable control that should emit the water-drop sound.
 */
export function isWaterDropInteractiveTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof Element)) return false;

  const matched = target.closest(INTERACTIVE_CLICK_SELECTOR);
  if (matched) {
    return !isElementDisabled(matched);
  }

  // Also support clicking a <label> wrapping an enabled checkbox/radio/select
  const label = target.closest('label');
  if (label instanceof HTMLLabelElement && label.control) {
    const ctrl = label.control;
    if (ctrl.matches(INTERACTIVE_CLICK_SELECTOR) && !isElementDisabled(ctrl)) {
      return true;
    }
  }

  return false;
}

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

let sharedAudioContext: AudioContext | null = null;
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
    return sharedAudioContext;
  } catch {
    return null;
  }
}

function scheduleWaterDropTone(ctx: AudioContext): void {
  const params = computeWaterDropParams();
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(params.startFreqHz, now);
  osc.frequency.exponentialRampToValueAtTime(
    params.endFreqHz,
    now + params.freqRampSec
  );

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(params.peakGain, now + params.attackSec);
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    now + params.attackSec + params.decaySec
  );

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.onended = () => {
    try {
      osc.disconnect();
      gain.disconnect();
    } catch {
      // ignore disconnect errors
    }
  };

  osc.start(now);
  osc.stop(now + params.stopSec);
}

/**
 * Plays a crisp, soft water-drop ("bloop") tone with built-in 35ms debounce.
 */
export function playWaterDropSound(options?: { force?: boolean }): boolean {
  const nowMs =
    typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (!options?.force && !shouldPlayWaterDrop(nowMs, lastPlayedAtMs)) {
    return false;
  }

  const ctx = getAudioContext();
  if (!ctx) return false;

  lastPlayedAtMs = nowMs;

  try {
    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          scheduleWaterDropTone(ctx);
        })
        .catch(() => {
          // ignore autoplay restriction rejections
        });
    } else {
      scheduleWaterDropTone(ctx);
    }
    return true;
  } catch {
    return false;
  }
}
