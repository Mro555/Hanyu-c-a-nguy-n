/**
 * Zero-latency Web Audio API procedural sound synthesizer for the Aviator Vocabulary Game.
 * Respects mute toggle and cleanly degrades if Web Audio API is unavailable.
 */

import { hapticError, hapticSuccess } from './haptics';

let aviatorAudioCtx: AudioContext | null = null;

function getAviatorAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  try {
    if (!aviatorAudioCtx) {
      aviatorAudioCtx = new Ctx();
    }
    if (aviatorAudioCtx.state === 'suspended') {
      aviatorAudioCtx.resume().catch(() => {});
    }
    return aviatorAudioCtx;
  } catch {
    return null;
  }
}

export type AviatorSfxKind =
  | 'collect'
  | 'orb'
  | 'wrong'
  | 'levelup'
  | 'splash'
  | 'takeoff';

export function playAviatorSfx(
  kind: AviatorSfxKind,
  muted: boolean,
  combo = 1
): void {
  if (kind === 'collect' || kind === 'levelup') {
    hapticSuccess();
  } else if (kind === 'wrong' || kind === 'splash') {
    hapticError();
  }
  if (muted) return;
  const ctx = getAviatorAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    const scheduleTone = (
      startFreq: number,
      endFreq: number,
      startOffset: number,
      duration: number,
      type: OscillatorType,
      peakGain: number
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, now + startOffset);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(40, endFreq),
          now + startOffset + duration
        );
      }
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.014);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + startOffset + duration
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.025);
    };

    if (kind === 'collect') {
      // Crystalline upward chime that climbs gently with combo
      const semitoneBoost = Math.pow(1.045, Math.min(Math.max(0, combo - 1), 8));
      scheduleTone(659.25 * semitoneBoost, 659.25 * semitoneBoost, 0, 0.13, 'sine', 0.14);
      scheduleTone(987.77 * semitoneBoost, 1046.5 * semitoneBoost, 0.065, 0.22, 'triangle', 0.13);
      scheduleTone(1318.5 * semitoneBoost, 1318.5 * semitoneBoost, 0.12, 0.18, 'sine', 0.07);
      return;
    }

    if (kind === 'orb') {
      scheduleTone(784, 1175, 0, 0.11, 'sine', 0.08);
      return;
    }

    if (kind === 'wrong') {
      // Soft dull collision thud + gentle downward tone
      scheduleTone(195, 110, 0, 0.18, 'sawtooth', 0.09);
      scheduleTone(145, 92, 0.07, 0.22, 'triangle', 0.11);
      return;
    }

    if (kind === 'levelup') {
      // Uplifting aviation arpeggio
      scheduleTone(523.25, 523.25, 0, 0.14, 'triangle', 0.13);
      scheduleTone(659.25, 659.25, 0.09, 0.14, 'triangle', 0.13);
      scheduleTone(783.99, 783.99, 0.18, 0.16, 'triangle', 0.14);
      scheduleTone(1046.5, 1046.5, 0.28, 0.34, 'sine', 0.15);
      return;
    }

    if (kind === 'takeoff') {
      scheduleTone(160, 420, 0, 0.26, 'triangle', 0.08);
      scheduleTone(320, 640, 0.1, 0.22, 'sine', 0.07);
      return;
    }

    if (kind === 'splash') {
      // Descending engine dive + short filtered white-noise ocean splash
      scheduleTone(340, 120, 0, 0.38, 'sine', 0.1);
      const bufferSize = Math.floor(ctx.sampleRate * 0.42);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950, now + 0.12);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.52);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.54);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now + 0.1);
      noise.stop(now + 0.55);
    }
  } catch {
    // Ignore Web Audio errors on locked contexts
  }
}
