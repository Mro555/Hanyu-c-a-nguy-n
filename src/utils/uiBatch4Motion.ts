/**
 * Pure GPU-friendly math & state helpers for UI Effects Batch 4/4:
 * - #9: Hanzi Scramble Reveal (380ms left-to-right lock across elegant CJK pool)
 * - #10: Active Voice Aura (text normalization & utterance matching)
 * - #11: Mastered Particle Dissolve (25–30 golden/jade particles on smooth curved trajectory, 700ms flight, 750ms cleanup)
 */

export const HANZI_SCRAMBLE_POOL = [
  '汉',
  '语',
  '学',
  '习',
  '文',
  '字',
  '声',
  '韵',
  '书',
  '道',
  '心',
  '思',
  '梦',
  '风',
  '云',
] as const;

export const HANZI_SCRAMBLE_DURATION_MS = 380;

export const MASTERED_PARTICLE_MIN_COUNT = 25;
export const MASTERED_PARTICLE_MAX_COUNT = 30;
export const MASTERED_PARTICLE_DEFAULT_COUNT = 28;
export const MASTERED_PARTICLE_FLIGHT_MS = 700;
export const MASTERED_PARTICLE_CLEANUP_MS = 750;

export const MASTERED_PARTICLE_PALETTE = [
  '#D97706', // rich imperial gold
  '#F59E0B', // luminous amber gold
  '#FBBF24', // radiant sunburst gold
  '#059669', // deep jade emerald
  '#10B981', // vibrant jade
  '#34D399', // luminous mint jade
] as const;

const HANZI_CHAR_REGEX = /^[\u4E00-\u9FFF]$/;

/**
 * Returns true if the single character is a CJK Unified Ideograph (Hanzi).
 * Punctuation, spaces, digits, and Latin characters return false so they stay untouched.
 */
export function isHanziChar(ch: string): boolean {
  return HANZI_CHAR_REGEX.test(ch);
}

/**
 * Computes a single animation frame of the Hanzi Scramble Reveal (#9).
 * - Preserves exact character length, punctuation, and whitespace (zero layout shift).
 * - Locks Hanzi characters progressively from left to right as `progress01` moves from 0 -> 1.
 * - Guarantees exact `targetText` when `progress01 >= 1`.
 */
export function computeHanziScrambleFrame(
  targetText: string,
  progress01: number,
  tickIndex: number
): string {
  if (!targetText) return '';
  const clamped = Number.isFinite(progress01)
    ? Math.max(0, Math.min(1, progress01))
    : 1;
  if (clamped >= 1) return targetText;

  const chars = Array.from(targetText);
  const hanziIndices: number[] = [];
  for (let i = 0; i < chars.length; i++) {
    if (isHanziChar(chars[i])) {
      hanziIndices.push(i);
    }
  }

  if (hanziIndices.length === 0) return targetText;

  const poolLen = HANZI_SCRAMBLE_POOL.length;
  const safeTick = Math.max(0, Math.floor(Number.isFinite(tickIndex) ? tickIndex : 0));
  const lockedCount = Math.floor(clamped * (hanziIndices.length + 0.001));

  for (let h = 0; h < hanziIndices.length; h++) {
    const charIdx = hanziIndices[h];
    if (h < lockedCount) {
      continue;
    }
    // Coprime stride (7 with poolLen=15) ensures all 15 pool glyphs cycle evenly
    const poolIdx = (safeTick * 7 + h * 4 + charIdx * 3) % poolLen;
    let pick: string = HANZI_SCRAMBLE_POOL[poolIdx];
    if (pick === chars[charIdx]) {
      pick = HANZI_SCRAMBLE_POOL[(poolIdx + 1) % poolLen];
    }
    chars[charIdx] = pick;
  }

  return chars.join('');
}

/**
 * Normalizes a Chinese word or sentence for Active Voice Aura (#10) comparison.
 */
export function normalizeSpeechKey(text: string | null | undefined): string {
  if (!text) return '';
  return text.trim().replace(/\s+/g, ' ');
}

/**
 * Returns true if the currently speaking utterance matches the candidate text.
 */
export function matchesActiveSpeechText(
  activeText: string | null | undefined,
  candidateText: string | null | undefined
): boolean {
  const a = normalizeSpeechKey(activeText);
  const b = normalizeSpeechKey(candidateText);
  if (!a || !b) return false;
  return a === b;
}

/**
 * Estimates a safe upper-bound timeout (ms) for an utterance so the Active Voice Aura
 * can never remain stuck even on browsers that occasionally drop `onend`.
 */
export function estimateSpeechSafetyTimeoutMs(text: string, rate: number): number {
  const cleanLen = normalizeSpeechKey(text).length;
  const safeRate = Math.max(0.5, Math.min(1.5, Number.isFinite(rate) ? rate : 1));
  const rawMs = Math.round((cleanLen * 420 + 2200) / safeRate);
  return Math.max(2400, Math.min(26000, rawMs));
}

export interface ParticleOriginRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ParticlePoint {
  x: number;
  y: number;
}

export interface MasteredParticleSpec {
  id: number;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  endX: number;
  endY: number;
  size: number;
  color: string;
  delayMs: number;
  durationMs: number;
  twinklePhase: number;
  shape: 'dot' | 'star';
}

export interface MasteredParticleSample {
  x: number;
  y: number;
  opacity: number;
  scale: number;
  alive: boolean;
}

/**
 * Generates 25–30 golden & jade light particles from the Flashcard surface
 * curving upward smoothly toward the top progress/goal indicator (`target`).
 */
export function createMasteredParticles(
  origin: ParticleOriginRect,
  target: ParticlePoint,
  count: number = MASTERED_PARTICLE_DEFAULT_COUNT,
  rng: () => number = Math.random
): MasteredParticleSpec[] {
  const safeCount = Math.max(
    MASTERED_PARTICLE_MIN_COUNT,
    Math.min(MASTERED_PARTICLE_MAX_COUNT, Math.round(count))
  );
  const particles: MasteredParticleSpec[] = [];

  for (let i = 0; i < safeCount; i++) {
    const r1 = rng();
    const r2 = rng();
    const r3 = rng();
    const r4 = rng();

    // Spawn evenly across the flashcard area with soft margin
    const startX = origin.left + origin.width * (0.12 + r1 * 0.76);
    const startY = origin.top + origin.height * (0.16 + r2 * 0.68);

    // Subtle scatter around the top progress target
    const endX = target.x + (r3 - 0.5) * 44;
    const endY = target.y + (r4 - 0.5) * 28;

    // Smooth curved arc billowing slightly outward before sweeping up to top corner
    const midX = (startX + endX) * 0.5;
    const midY = (startY + endY) * 0.5;
    const arcSide = (i % 2 === 0 ? 1 : -1) * (28 + r3 * 68);
    const ctrlX = midX + arcSide;
    const ctrlY = Math.min(startY, midY) - (36 + r4 * 72);

    const delayMs = Math.round(r2 * 70);
    const durationMs = Math.min(
      MASTERED_PARTICLE_FLIGHT_MS - delayMs,
      Math.round(540 + r1 * 140)
    );

    particles.push({
      id: i,
      startX,
      startY,
      ctrlX,
      ctrlY,
      endX,
      endY,
      size: Number((3.8 + r3 * 3.4).toFixed(2)),
      color: MASTERED_PARTICLE_PALETTE[i % MASTERED_PARTICLE_PALETTE.length],
      delayMs,
      durationMs: Math.max(420, durationMs),
      twinklePhase: r4 * Math.PI * 2,
      shape: i % 3 === 0 ? 'star' : 'dot',
    });
  }

  return particles;
}

/**
 * Evaluates a particle's position, scale, and twinkling opacity at `elapsedMs`
 * along its quadratic Bezier curve. Guaranteed dead (`opacity = 0`) after its flight ends.
 */
export function evaluateMasteredParticle(
  p: MasteredParticleSpec,
  elapsedMs: number
): MasteredParticleSample {
  const localMs = elapsedMs - p.delayMs;
  if (localMs < 0) {
    return { x: p.startX, y: p.startY, opacity: 0, scale: 0.4, alive: true };
  }
  if (localMs >= p.durationMs) {
    return { x: p.endX, y: p.endY, opacity: 0, scale: 0.2, alive: false };
  }

  const rawT = localMs / p.durationMs;
  // Ease-out cubic for silky burst + graceful deceleration near the goal corner
  const t = 1 - Math.pow(1 - rawT, 2.4);
  const inv = 1 - t;

  const x = inv * inv * p.startX + 2 * inv * t * p.ctrlX + t * t * p.endX;
  const y = inv * inv * p.startY + 2 * inv * t * p.ctrlY + t * t * p.endY;

  // Quick bloom-in (0..0.14), luminous twinkle mid-flight, soft dissolve (0.68..1.0)
  const fadeIn = rawT < 0.14 ? rawT / 0.14 : 1;
  const fadeOut = rawT > 0.65 ? Math.max(0, 1 - (rawT - 0.65) / 0.35) : 1;
  const twinkle = 0.78 + 0.22 * Math.sin(rawT * Math.PI * 6 + p.twinklePhase);
  const opacity = Number(Math.max(0, Math.min(1, fadeIn * fadeOut * twinkle)).toFixed(3));
  const scale = Number((0.65 + Math.sin(rawT * Math.PI) * 0.55).toFixed(3));

  return { x, y, opacity, scale, alive: true };
}
