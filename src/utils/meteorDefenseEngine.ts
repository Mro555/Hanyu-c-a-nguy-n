/**
 * Pure Logic Engine for "☄️ Phòng Thủ Thiên Thạch" (Cosmic Laser Vocabulary Defense).
 * Zero DOM dependencies (except optional StorageLike injection) for deterministic unit testing.
 */

import { AviatorVocabEntry } from './aviatorGameEngine';
import { DEFAULT_ARCADE_LIVES } from './neonDriftEngine';
import { StorageLike } from './userProfileStorage';

export const STORAGE_METEOR_BEST_KEY = 'hanyu_game_meteor_best';
export const METEOR_QUESTIONS_PER_LEVEL = 5;

export type MeteorGamePhase = 'playing' | 'paused' | 'gameover';

export interface MeteorWaveItem {
  id: number;
  /** 1-based keyboard shortcut (1..4 strictly left-to-right) */
  slotKey: 1 | 2 | 3 | 4;
  entry: AviatorVocabEntry;
  isCorrect: boolean;
  /** Horizontal spawn fraction across viewport width [0.14..0.86] */
  xFrac: number;
  /** Subtle horizontal drift velocity fraction per second */
  vxFrac: number;
  /** Slight vertical stagger offset in pixels above top spawn line */
  spawnYOffsetPx: number;
  /** Individual speed variance multiplier (~0.92..1.08) */
  speedJitter: number;
  /** Visual rocky seed for deterministic crater/shape rendering */
  rockSeed: number;
}

export interface MeteorWaveQuestion {
  waveId: number;
  target: AviatorVocabEntry;
  promptMeaning: string;
  meteors: MeteorWaveItem[];
}

export interface MeteorDifficultyParams {
  level: number;
  /** Number of meteors spawned per wave: 3 at Level 1, 4 at Level 2+ */
  meteorCount: 3 | 4;
  /** Base downward speed as fraction of arena height per second */
  fallSpeedFracPerSec: number;
  /** Brief breathing delay between waves (seconds) */
  betweenWaveDelaySec: number;
}

export interface MeteorRunCounters {
  score: number;
  lives: number;
  maxLives: number;
  correctCount: number;
  wrongCount: number;
  combo: number;
  maxCombo: number;
  level: number;
}

export interface MeteorWrongRecord {
  entry: AviatorVocabEntry;
  times: number;
}

export interface MeteorHitTarget {
  id: number;
  x: number;
  y: number;
  radius: number;
  alive: boolean;
}

function shuffleInPlace<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function computeMeteorLevel(correctCount: number): number {
  const safe = Math.max(0, Math.floor(correctCount));
  return 1 + Math.floor(safe / METEOR_QUESTIONS_PER_LEVEL);
}

/**
 * Comfortable opening fall speed (~8.4s top-to-station at Level 1 with 3 meteors),
 * expanding to 4 meteors from Level 2 and ramping gently every 5 correct hits.
 */
export function getMeteorDifficultyForLevel(level: number): MeteorDifficultyParams {
  const lvl = Math.max(1, Math.floor(level));
  const extra = Math.min(lvl - 1, 9);
  const meteorCount: 3 | 4 = lvl >= 2 ? 4 : 3;
  const fallSpeedFracPerSec = Number(Math.min(0.195, 0.088 + extra * 0.011).toFixed(4));
  const betweenWaveDelaySec = Math.max(0.32, 0.58 - extra * 0.028);

  return {
    level: lvl,
    meteorCount,
    fallSpeedFracPerSec,
    betweenWaveDelaySec,
  };
}

/**
 * Generates a wave of 3 or 4 well-separated glowing meteors (1 correct + 2..3 unique distractors),
 * sorted strictly left-to-right so keyboard keys 1..4 always match visual column order.
 */
export function generateMeteorWave(
  waveId: number,
  level: number,
  primaryPool: AviatorVocabEntry[],
  distractorPool: AviatorVocabEntry[],
  recentHanzi: readonly string[] = [],
  rng: () => number = Math.random
): MeteorWaveQuestion | null {
  if (primaryPool.length === 0) return null;

  const diff = getMeteorDifficultyForLevel(level);
  const desiredTotal = diff.meteorCount;

  const recentSet = new Set(recentHanzi);
  const freshCandidates = primaryPool.filter((e) => !recentSet.has(e.hanzi));
  const pickPool = freshCandidates.length > 0 ? freshCandidates : primaryPool;
  const target = pickPool[Math.floor(rng() * pickPool.length)];

  const sameCourse = distractorPool.filter(
    (e) =>
      e.hanzi !== target.hanzi &&
      e.curriculum === target.curriculum &&
      e.capsuleMeaning.toLowerCase() !== target.capsuleMeaning.toLowerCase()
  );
  const allCandidates = distractorPool.filter(
    (e) =>
      e.hanzi !== target.hanzi &&
      e.capsuleMeaning.toLowerCase() !== target.capsuleMeaning.toLowerCase()
  );

  const sourceCandidates = sameCourse.length >= desiredTotal - 1 ? sameCourse : allCandidates;
  if (sourceCandidates.length < 2) return null;

  const shuffled = shuffleInPlace([...sourceCandidates], rng);
  const neededDistractors = Math.min(desiredTotal - 1, sourceCandidates.length);
  const distractors: AviatorVocabEntry[] = [];
  const usedHanzi = new Set<string>([target.hanzi]);
  const usedMeanings = new Set<string>([target.capsuleMeaning.toLowerCase()]);

  for (const cand of shuffled) {
    if (distractors.length >= neededDistractors) break;
    if (usedHanzi.has(cand.hanzi)) continue;
    const norm = cand.capsuleMeaning.toLowerCase();
    if (usedMeanings.has(norm)) continue;
    usedHanzi.add(cand.hanzi);
    usedMeanings.add(norm);
    distractors.push(cand);
  }

  if (distractors.length < neededDistractors) {
    for (const cand of shuffled) {
      if (distractors.length >= neededDistractors) break;
      if (usedHanzi.has(cand.hanzi)) continue;
      usedHanzi.add(cand.hanzi);
      distractors.push(cand);
    }
  }

  if (distractors.length < 2) return null;

  const rawItems: Array<{ entry: AviatorVocabEntry; isCorrect: boolean }> = [
    { entry: target, isCorrect: true },
    ...distractors.map((d) => ({ entry: d, isCorrect: false })),
  ];
  shuffleInPlace(rawItems, rng);

  const count = rawItems.length;
  // Clean non-overlapping columns from left to right (safe on 390px phones and 1440px desktops)
  const baseCols =
    count === 4 ? [0.15, 0.385, 0.615, 0.85] : [0.2, 0.5, 0.8];

  const meteors: MeteorWaveItem[] = rawItems.map((item, idx) => {
    const jitterX = (rng() - 0.5) * 0.04;
    const xFrac = Math.max(0.12, Math.min(0.88, baseCols[idx] + jitterX));
    const slotKey = (idx + 1) as 1 | 2 | 3 | 4;
    return {
      id: waveId * 10 + idx + 1,
      slotKey,
      entry: item.entry,
      isCorrect: item.isCorrect,
      xFrac,
      vxFrac: (rng() - 0.5) * 0.012,
      spawnYOffsetPx: Math.round(rng() * 34),
      speedJitter: 0.94 + rng() * 0.12,
      rockSeed: Math.floor(rng() * 10000),
    };
  });

  return {
    waveId,
    target,
    promptMeaning: target.promptMeaning || target.meaning,
    meteors,
  };
}

/**
 * Computes turret barrel angle (radians, 0 = straight UP, negative = left, positive = right)
 * aimed from the bottom defense cannon toward a target point in canvas space.
 */
export function computeTurretAngle(
  turretX: number,
  turretY: number,
  targetX: number,
  targetY: number
): number {
  const dx = targetX - turretX;
  const dy = turretY - targetY; // positive when target is above turret
  const angle = Math.atan2(dx, Math.max(10, dy));
  return Math.max(-Math.PI * 0.44, Math.min(Math.PI * 0.44, angle));
}

/**
 * Finds the closest alive meteor hit by a tap/click coordinate (with generous touch padding).
 */
export function findHitMeteor<T extends MeteorHitTarget>(
  px: number,
  py: number,
  meteors: readonly T[],
  extraHitPaddingPx = 14
): T | null {
  let best: T | null = null;
  let bestDistSq = Infinity;

  for (const m of meteors) {
    if (!m.alive) continue;
    const dx = px - m.x;
    const dy = py - m.y;
    const hitR = m.radius + extraHitPaddingPx;
    const distSq = dx * dx + dy * dy;
    if (distSq <= hitR * hitR && distSq < bestDistSq) {
      bestDistSq = distSq;
      best = m;
    }
  }
  return best;
}

export function createInitialMeteorCounters(
  initialLives: number = DEFAULT_ARCADE_LIVES
): MeteorRunCounters {
  const safeLives = Math.max(1, Math.min(20, Math.round(initialLives)));
  return {
    score: 0,
    lives: safeLives,
    maxLives: safeLives,
    correctCount: 0,
    wrongCount: 0,
    combo: 0,
    maxCombo: 0,
    level: 1,
  };
}

export function applyMeteorCorrectHit(counters: MeteorRunCounters): {
  next: MeteorRunCounters;
  pointsEarned: number;
  leveledUp: boolean;
} {
  const nextCombo = counters.combo + 1;
  const nextCorrect = counters.correctCount + 1;
  const nextLevel = computeMeteorLevel(nextCorrect);
  const comboBonus = Math.min(nextCombo - 1, 10) * 25;
  const pointsEarned = 100 + comboBonus;

  return {
    next: {
      ...counters,
      score: counters.score + pointsEarned,
      correctCount: nextCorrect,
      combo: nextCombo,
      maxCombo: Math.max(counters.maxCombo, nextCombo),
      level: nextLevel,
    },
    pointsEarned,
    leveledUp: nextLevel > counters.level,
  };
}

export function applyMeteorMistake(counters: MeteorRunCounters): {
  next: MeteorRunCounters;
  isGameOver: boolean;
} {
  const nextLives = Math.max(0, counters.lives - 1);
  return {
    next: {
      ...counters,
      lives: nextLives,
      wrongCount: counters.wrongCount + 1,
      combo: 0,
    },
    isGameOver: nextLives <= 0,
  };
}

export function recordMeteorWrongWord(
  list: MeteorWrongRecord[],
  entry: AviatorVocabEntry
): MeteorWrongRecord[] {
  const idx = list.findIndex((item) => item.entry.hanzi === entry.hanzi);
  if (idx >= 0) {
    const next = [...list];
    next[idx] = { ...next[idx], times: next[idx].times + 1 };
    return next;
  }
  return [...list, { entry, times: 1 }];
}

// --- Safe localStorage I/O ---

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadMeteorBestScore(
  storage: StorageLike | null = getDefaultStorage()
): number {
  if (!storage) return 0;
  try {
    const raw = storage.getItem(STORAGE_METEOR_BEST_KEY);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveMeteorBestScore(
  score: number,
  storage: StorageLike | null = getDefaultStorage()
): number {
  const rounded = Math.max(0, Math.round(score));
  const current = loadMeteorBestScore(storage);
  const nextBest = Math.max(current, rounded);
  if (storage && nextBest > current) {
    try {
      storage.setItem(STORAGE_METEOR_BEST_KEY, String(nextBest));
    } catch {
      // ignore storage quota errors
    }
  }
  return nextBest;
}
