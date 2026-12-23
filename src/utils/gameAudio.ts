/**
 * Lightweight procedural Web Audio sound effects for Flashcard mini-games.
 * Gracefully degrades to silent no-op when Web Audio API is unavailable or muted.
 */

import { hapticError, hapticSuccess } from './haptics';

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  try {
    if (!sharedCtx) {
      sharedCtx = new Ctx();
    }
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

export function playGameSfx(
  kind: 'correct' | 'wrong' | 'smash' | 'win' | 'lose',
  muted = false
): void {
  if (kind === 'correct' || kind === 'smash' || kind === 'win') {
    hapticSuccess();
  } else if (kind === 'wrong' || kind === 'lose') {
    hapticError();
  }
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const playTone = (
      freq: number,
      startOffset: number,
      duration: number,
      type: OscillatorType,
      gainPeak: number
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (kind === 'correct') {
      playTone(587.33, 0, 0.11, 'triangle', 0.12);
      playTone(880, 0.08, 0.16, 'triangle', 0.13);
    } else if (kind === 'smash') {
      playTone(220, 0, 0.09, 'sawtooth', 0.1);
      playTone(523.25, 0.05, 0.12, 'triangle', 0.13);
      playTone(783.99, 0.11, 0.16, 'triangle', 0.12);
    } else if (kind === 'wrong') {
      playTone(240, 0, 0.14, 'sawtooth', 0.09);
      playTone(175, 0.1, 0.18, 'sawtooth', 0.08);
    } else if (kind === 'win') {
      playTone(523.25, 0, 0.12, 'triangle', 0.12);
      playTone(659.25, 0.1, 0.12, 'triangle', 0.12);
      playTone(783.99, 0.2, 0.14, 'triangle', 0.13);
      playTone(1046.5, 0.32, 0.28, 'triangle', 0.14);
    } else if (kind === 'lose') {
      playTone(330, 0, 0.16, 'sine', 0.1);
      playTone(277.18, 0.15, 0.18, 'sine', 0.09);
      playTone(220, 0.32, 0.28, 'sine', 0.09);
    }
  } catch {
    // Ignore audio context errors in restricted environments
  }
}
