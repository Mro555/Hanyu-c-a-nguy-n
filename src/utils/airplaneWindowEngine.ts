/**
 * Airplane Window Hero Engine — pure state, 6 sky scene palettes,
 * shade drag/spring physics, cabin lighting math, and Web Audio mechanical shade sound.
 */

import { loadClickSoundType } from './clickSounds';

export type SkySceneId =
  | 'pastel-dawn'
  | 'blue-clouds'
  | 'golden-sunset'
  | 'aurora-night'
  | 'city-twilight'
  | 'sunbeam-clouds';

export interface SkySceneConfig {
  id: SkySceneId;
  index: number;
  nameVn: string;
  subtitleVn: string;
  /** Primary color spilled onto the matte cabin wall when shade opens */
  wallSpillHex: string;
  /** Secondary wider atmospheric wash on the wall */
  wallOuterHex: string;
  /** Specular rim tint catching the inner edges of 3D embossed 汉 / 语 */
  rimGlowHex: string;
  /** RGB triplet for smooth alpha blending in CSS radial gradients */
  spillRgb: [number, number, number];
  /** RGB triplet for specular rim highlight on embossed glyphs */
  rimRgb: [number, number, number];
  /** Wing highlight tint matching sky illumination */
  wingHighlightHex: string;
  /** Wing base silhouette tone */
  wingBodyHex: string;
}

export const CABIN_DARK_WALL_HEX = '#1c181b';

export const SKY_SCENES: readonly SkySceneConfig[] = [
  {
    id: 'pastel-dawn',
    index: 0,
    nameVn: 'Bình minh Hồng Pastel',
    subtitleVn: 'Mây hồng phấn · Cam đào dịu nhẹ',
    wallSpillHex: '#c98a9e',
    wallOuterHex: '#7d4d60',
    rimGlowHex: '#ffd8e4',
    spillRgb: [201, 138, 158],
    rimRgb: [255, 216, 228],
    wingHighlightHex: '#f6c2cf',
    wingBodyHex: '#4f3a47',
  },
  {
    id: 'blue-clouds',
    index: 1,
    nameVn: 'Bầu trời Xanh Mây Trắng',
    subtitleVn: 'Trời xanh sâu · Mây bạc lững lờ',
    wallSpillHex: '#8aa0ba',
    wallOuterHex: '#465d78',
    rimGlowHex: '#dff0ff',
    spillRgb: [138, 160, 186],
    rimRgb: [223, 240, 255],
    wingHighlightHex: '#dbe9f7',
    wingBodyHex: '#3c4b5e',
  },
  {
    id: 'golden-sunset',
    index: 2,
    nameVn: 'Hoàng hôn Vàng Rực',
    subtitleVn: 'Mặt trời cam vàng · Biển mây chiều',
    wallSpillHex: '#cfa052',
    wallOuterHex: '#7a5422',
    rimGlowHex: '#ffe5a8',
    spillRgb: [207, 160, 82],
    rimRgb: [255, 229, 168],
    wingHighlightHex: '#ffd485',
    wingBodyHex: '#4d3a24',
  },
  {
    id: 'aurora-night',
    index: 3,
    nameVn: 'Cực quang Tím Xanh',
    subtitleVn: 'Dải Aurora ngọc tím · Bầu trời sao',
    wallSpillHex: '#8b63c7',
    wallOuterHex: '#3f2d69',
    rimGlowHex: '#d9c2ff',
    spillRgb: [139, 99, 199],
    rimRgb: [217, 194, 255],
    wingHighlightHex: '#7ef2d4',
    wingBodyHex: '#251e3b',
  },
  {
    id: 'city-twilight',
    index: 4,
    nameVn: 'Đêm Đô thị Rực Đèn',
    subtitleVn: 'Chạng vạng đỏ cam · Đèn phố lấp lánh',
    wallSpillHex: '#b85d68',
    wallOuterHex: '#5e2734',
    rimGlowHex: '#ffc4cc',
    spillRgb: [184, 93, 104],
    rimRgb: [255, 196, 204],
    wingHighlightHex: '#f5998c',
    wingBodyHex: '#331d25',
  },
  {
    id: 'sunbeam-clouds',
    index: 5,
    nameVn: 'Tia Nắng Xuyên Mây Chiều',
    subtitleVn: 'Tia sáng chéo · Tầng mây hổ phách',
    wallSpillHex: '#c4825a',
    wallOuterHex: '#6b3e26',
    rimGlowHex: '#ffd9be',
    spillRgb: [196, 130, 90],
    rimRgb: [255, 217, 190],
    wingHighlightHex: '#f5b887',
    wingBodyHex: '#3f2a20',
  },
] as const;

export function clampOpenRatio(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Computes next sky scene index wrapping cleanly modulo total scenes.
 */
export function computeNextSceneIndex(
  currentIndex: number,
  total: number = SKY_SCENES.length
): number {
  if (total <= 0) return 0;
  const normalized = ((Math.trunc(currentIndex) % total) + total) % total;
  return (normalized + 1) % total;
}

/**
 * Computes new openRatio when user drags the window shade along the Y axis.
 * Dragging DOWN (positive deltaY) pulls the shade down => decreases openRatio.
 * Dragging UP (negative deltaY) pushes the shade up => increases openRatio.
 */
export function computeDragOpenRatio(
  startOpenRatio: number,
  deltaY: number,
  windowHeightPx: number
): number {
  const safeHeight = Math.max(60, windowHeightPx);
  const deltaRatio = -deltaY / (safeHeight * 0.92);
  return clampOpenRatio(startOpenRatio + deltaRatio);
}

export interface SnapDecision {
  targetOpen: 0 | 1;
  closedFully: boolean;
}

/**
 * Decides whether a released manual shade drag should snap closed (0) or open (1),
 * taking flick velocity (px/ms, positive = downward) into account.
 */
export function computeSnapTarget(
  openRatio: number,
  velocityYPxPerMs: number = 0
): SnapDecision {
  const clamped = clampOpenRatio(openRatio);
  // Fast downward flick closes shade
  if (velocityYPxPerMs > 0.35 && clamped < 0.88) {
    return { targetOpen: 0, closedFully: true };
  }
  // Fast upward flick opens shade
  if (velocityYPxPerMs < -0.35 && clamped > 0.12) {
    return { targetOpen: 1, closedFully: false };
  }
  if (clamped < 0.42) {
    return { targetOpen: 0, closedFully: true };
  }
  return { targetOpen: 1, closedFully: false };
}

/**
 * Increments aircraft compass heading cleanly in [0, 359].
 */
export function advanceHeadingDeg(
  currentHeading: number,
  deltaDeg: number = 1
): number {
  const next = Math.round(currentHeading + deltaDeg);
  return ((next % 360) + 360) % 360;
}

export interface CabinLightingMetrics {
  /** Ambient radial wall wash opacity (0.04 when closed -> 0.88 when fully open) */
  wallSpillOpacity: number;
  /** Secondary broad wall glow opacity */
  outerWashOpacity: number;
  /** Bottom shade slit light leak opacity (strongest when closed, fades as shade opens) */
  closedSlitGlowOpacity: number;
  /** Inner specular rim brightness on embossed 汉 / 语 */
  glyphRimOpacity: number;
  /** Cast shadow depth on embossed 汉 / 语 */
  glyphShadowDepthPx: number;
  /** Subtle cabin brightness multiplier for embossed glyph face */
  glyphFaceLightness: number;
}

/**
 * Computes real-time physical lighting spill on the cabin wall & 3D embossed Hanzi
 * based on exact shade openRatio (0 = fully closed, 1 = fully open).
 */
export function computeCabinLighting(openRatio: number): CabinLightingMetrics {
  const r = clampOpenRatio(openRatio);
  // Perceptual ease curve so light spills dramatically as the bottom gap opens
  const lightCurve = Math.pow(r, 0.82);

  return {
    wallSpillOpacity: Number((0.03 + lightCurve * 0.82).toFixed(3)),
    outerWashOpacity: Number((0.02 + lightCurve * 0.44).toFixed(3)),
    closedSlitGlowOpacity: Number(
      Math.max(0, Math.min(1, 1 - r * 3.2) * 0.85).toFixed(3)
    ),
    glyphRimOpacity: Number((0.06 + lightCurve * 0.62).toFixed(3)),
    glyphShadowDepthPx: Number((6 + lightCurve * 12).toFixed(2)),
    glyphFaceLightness: Number((0.16 + lightCurve * 0.48).toFixed(3)),
  };
}

/**
 * Builds deterministic multi-layer CSS text-shadow for sculpted 3D embossed Hanzi
 * flanking the central airplane window.
 * side = 'left' (汉): window light arrives from RIGHT -> highlight right, shadow left.
 * side = 'right' (语): window light arrives from LEFT -> highlight left, shadow right.
 */
export function buildEmbossedGlyphShadow(
  side: 'left' | 'right',
  openRatio: number,
  scene: SkySceneConfig
): string {
  const r = clampOpenRatio(openRatio);
  const metrics = computeCabinLighting(r);
  const lightDirX = side === 'left' ? 1 : -1; // direction toward the window
  const shadowDirX = -lightDirX; // cast away from the window

  const [sr, sg, sb] = scene.spillRgb;
  const [rr, rg, rb] = scene.rimRgb;

  const rimStrong = metrics.glyphRimOpacity;
  const rimSoft = Number((metrics.glyphRimOpacity * 0.55).toFixed(3));
  const deepShadowAlpha = Number((0.55 + r * 0.25).toFixed(3));
  const farShadowAlpha = Number((0.28 + r * 0.22).toFixed(3));
  const depth = metrics.glyphShadowDepthPx;

  return [
    // Crisp specular edge facing the window
    `${lightDirX * 1.5}px -1px 0px rgba(${rr}, ${rg}, ${rb}, ${rimStrong})`,
    `${lightDirX * 3.5}px 0px ${Math.round(5 + r * 12)}px rgba(${sr}, ${sg}, ${sb}, ${rimSoft})`,
    // Tactile bevel groove on the shadow side
    `${shadowDirX * 2}px 2px 1px rgba(10, 8, 12, ${deepShadowAlpha})`,
    `${shadowDirX * Math.round(depth * 0.55)}px ${Math.round(depth * 0.48)}px ${Math.round(depth * 0.9)}px rgba(8, 6, 10, ${deepShadowAlpha})`,
    `${shadowDirX * Math.round(depth * 1.15)}px ${Math.round(depth * 0.95)}px ${Math.round(depth * 1.9)}px rgba(5, 4, 8, ${farShadowAlpha})`,
  ].join(', ');
}

// ============================================================
// Web Audio API Mechanical Plastic Window Shade Sound (0ms)
// ============================================================

let shadeAudioCtx: AudioContext | null = null;

function getShadeAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!shadeAudioCtx) {
    shadeAudioCtx = new AudioCtx();
  }
  if (shadeAudioCtx.state === 'suspended') {
    shadeAudioCtx.resume().catch(() => {});
  }
  return shadeAudioCtx;
}

/**
 * Synthesizes a subtle, realistic plastic airplane window shade slide sound
 * using Web Audio API (filtered friction whisper + tiny ribbed click latch).
 * Respects the app's global click sound mute setting (`click_sound_type === 'off'`).
 */
export function playWindowShadeSound(
  direction: 'open' | 'close',
  durationSec: number = 0.24
): void {
  try {
    if (loadClickSoundType() === 'off') return;
    const ctx = getShadeAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const dur = Math.max(0.12, Math.min(0.45, durationSec));
    const sampleCount = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Subtle ribbed-plastic friction envelope
    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      const ribMod = 0.72 + 0.28 * Math.sin(t * Math.PI * 18);
      const env = Math.sin(Math.min(1, t) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * ribMod;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const startFreq = direction === 'open' ? 760 : 1280;
    const endFreq = direction === 'open' ? 1480 : 620;
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    filter.Q.setValueAtTime(1.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur + 0.02);

    // Subtle mechanical latch tap at end of travel
    const latchOsc = ctx.createOscillator();
    const latchGain = ctx.createGain();
    latchOsc.type = 'triangle';
    const latchTime = now + dur * 0.82;
    const latchStartHz = direction === 'close' ? 195 : 290;
    const latchEndHz = direction === 'close' ? 92 : 165;
    latchOsc.frequency.setValueAtTime(latchStartHz, latchTime);
    latchOsc.frequency.exponentialRampToValueAtTime(latchEndHz, latchTime + 0.045);

    latchGain.gain.setValueAtTime(0.0001, latchTime);
    latchGain.gain.linearRampToValueAtTime(0.042, latchTime + 0.006);
    latchGain.gain.exponentialRampToValueAtTime(0.0001, latchTime + 0.055);

    latchOsc.connect(latchGain);
    latchGain.connect(ctx.destination);
    latchOsc.start(latchTime);
    latchOsc.stop(latchTime + 0.06);
  } catch {
    // Ignore audio context autoplay errors safely
  }
}
