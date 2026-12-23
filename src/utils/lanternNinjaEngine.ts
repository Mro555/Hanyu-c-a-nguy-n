/**
 * Pure Logic Engine for "⚔️ Chém Đèn Lồng Chữ Hán" (Lantern Ninja Vocabulary Reflex Game).
 * Zero DOM dependencies (except optional StorageLike injection) for deterministic unit testing.
 */

import { AviatorVocabEntry } from './aviatorGameEngine';
import { StorageLike } from './userProfileStorage';

export const STORAGE_LANTERN_BEST_KEY = 'hanyu_game_lantern_best';
export const LANTERN_DEFAULT_LIVES = 5;
export const LANTERN_MAX_LIVES = LANTERN_DEFAULT_LIVES;
export const LANTERN_SPEED_SCALE = 0.8;
export const LANTERN_QUESTIONS_PER_LEVEL = 5;

export type LanternGamePhase = 'playing' | 'paused' | 'gameover';

export interface LanternOption {
  id: string;
  entry: AviatorVocabEntry;
  isCorrect: boolean;
}

export interface LanternWaveQuestion {
  id: number;
  target: AviatorVocabEntry;
  promptMeaning: string;
  options: LanternOption[];
  hasBomb: boolean;
}

export interface LanternDifficultyParams {
  level: number;
  lanternCount: 3 | 4;
  bombChance: number;
  gravityPxPerSec2: number;
  speedMultiplier: number;
  betweenWaveDelaySec: number;
}

export interface LanternRunCounters {
  score: number;
  lives: number;
  correctCount: number;
  wrongCount: number;
  combo: number;
  maxCombo: number;
  level: number;
}

export interface LanternWrongRecord {
  entry: AviatorVocabEntry;
  reason: 'wrong_lantern' | 'bomb' | 'missed';
  times: number;
}

export interface LanternLaunchSpec {
  x: number;
  y: number;
  vx: number;
  vy: number;
  delaySec: number;
  swayPhase: number;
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

export function computeLanternLevel(correctCount: number): number {
  const safe = Math.max(0, Math.floor(correctCount));
  return 1 + Math.floor(safe / LANTERN_QUESTIONS_PER_LEVEL);
}

/**
 * Multi-knob difficulty curve:
 * - Level 1: 3 lanterns, zero bombs, generous floaty parabolic arc for comfortable reading.
 * - Level 2+: 3-4 lanterns, occasional smoking bomb/firecracker to avoid, slightly faster arcs every 5 correct.
 */
export function getLanternDifficultyForLevel(
  level: number,
  rng: () => number = Math.random
): LanternDifficultyParams {
  const lvl = Math.max(1, Math.floor(level));
  const extra = Math.min(lvl - 1, 8);
  const lanternCount: 3 | 4 =
    lvl === 1 ? 3 : lvl >= 3 || rng() < 0.65 ? 4 : 3;
  const bombChance = lvl <= 1 ? 0 : Math.min(0.58, 0.34 + (lvl - 2) * 0.06);
  const speedMultiplier = LANTERN_SPEED_SCALE * (1 + extra * 0.085);
  const gravityPxPerSec2 = 340 * speedMultiplier * speedMultiplier;
  const betweenWaveDelaySec = Math.max(0.6, 1.0 - extra * 0.05);

  return {
    level: lvl,
    lanternCount,
    bombChance,
    gravityPxPerSec2,
    speedMultiplier,
    betweenWaveDelaySec,
  };
}

/**
 * Generates a single lantern wave: 1 correct Hanzi target + 2-3 unique distractors,
 * plus an optional bomb flag starting at Level 2+.
 */
export function generateLanternWaveQuestion(
  waveId: number,
  primaryPool: AviatorVocabEntry[],
  distractorPool: AviatorVocabEntry[],
  level: number,
  recentHanzi: readonly string[] = [],
  rng: () => number = Math.random
): LanternWaveQuestion | null {
  if (primaryPool.length === 0) return null;

  const diff = getLanternDifficultyForLevel(level, rng);
  const recentSet = new Set(recentHanzi);
  const freshCandidates = primaryPool.filter((e) => !recentSet.has(e.hanzi));
  const pickPool = freshCandidates.length > 0 ? freshCandidates : primaryPool;
  const target = pickPool[Math.floor(rng() * pickPool.length)];

  const neededDistractors = diff.lanternCount - 1;

  const sameCourseDistractors = distractorPool.filter(
    (e) =>
      e.hanzi !== target.hanzi &&
      e.curriculum === target.curriculum &&
      e.capsuleMeaning.toLowerCase() !== target.capsuleMeaning.toLowerCase()
  );
  const allDistractors = distractorPool.filter(
    (e) =>
      e.hanzi !== target.hanzi &&
      e.capsuleMeaning.toLowerCase() !== target.capsuleMeaning.toLowerCase()
  );

  const sourceCandidates =
    sameCourseDistractors.length >= neededDistractors
      ? sameCourseDistractors
      : allDistractors;

  if (sourceCandidates.length < 2) return null;

  const shuffled = shuffleInPlace([...sourceCandidates], rng);
  const picked: AviatorVocabEntry[] = [];
  const usedHanzi = new Set<string>([target.hanzi]);
  const usedMeanings = new Set<string>([target.capsuleMeaning.toLowerCase()]);

  for (const cand of shuffled) {
    if (picked.length >= neededDistractors) break;
    if (usedHanzi.has(cand.hanzi)) continue;
    const normMeaning = cand.capsuleMeaning.toLowerCase();
    if (usedMeanings.has(normMeaning)) continue;
    usedHanzi.add(cand.hanzi);
    usedMeanings.add(normMeaning);
    picked.push(cand);
  }

  // Fallback fill ignoring strict meaning dedup if pool is tight
  if (picked.length < neededDistractors) {
    for (const cand of shuffled) {
      if (picked.length >= neededDistractors) break;
      if (usedHanzi.has(cand.hanzi)) continue;
      usedHanzi.add(cand.hanzi);
      picked.push(cand);
    }
  }

  if (picked.length < 2) return null;

  const rawOptions: LanternOption[] = [
    {
      id: `w${waveId}_correct_${target.hanzi}`,
      entry: target,
      isCorrect: true,
    },
    ...picked.map((entry, idx) => ({
      id: `w${waveId}_dist${idx}_${entry.hanzi}`,
      entry,
      isCorrect: false,
    })),
  ];

  shuffleInPlace(rawOptions, rng);

  const hasBomb = diff.bombChance > 0 && rng() < diff.bombChance;

  return {
    id: waveId,
    target,
    promptMeaning: target.promptMeaning || target.meaning,
    options: rawOptions,
    hasBomb,
  };
}

/**
 * Computes evenly spaced, non-overlapping parabolic launch arcs for all items in a wave
 * (3-4 lanterns + optional bomb). Apex lands squarely in the readable mid-upper sky zone
 * below the Vietnamese question banner and well above the bottom edge.
 */
export function computeWaveLaunchKinematics(
  itemCount: number,
  canvasWidth: number,
  canvasHeight: number,
  gravityPxPerSec2: number,
  rng: () => number = Math.random
): LanternLaunchSpec[] {
  const safeCount = Math.max(1, itemCount);
  const safeW = Math.max(320, canvasWidth);
  const safeH = Math.max(480, canvasHeight);

  const marginX = Math.min(96, safeW * 0.14);
  const usableW = Math.max(140, safeW - marginX * 2);
  const startY = safeH + 56;

  // Apex target height sits safely beneath the top HUD & question banner (~28% to 44% from top)
  const apexMinY = Math.max(158, safeH * 0.27);
  const apexMaxY = Math.max(apexMinY + 55, safeH * 0.43);

  const slotOrder = Array.from({ length: safeCount }, (_, i) => i);
  shuffleInPlace(slotOrder, rng);

  return slotOrder.map((slotIdx, orderIdx) => {
    const slotFrac =
      safeCount === 1 ? 0.5 : slotIdx / (safeCount - 1);
    const jitterX = (rng() - 0.5) * Math.min(28, usableW / (safeCount * 3.5));
    const x = Math.max(marginX, Math.min(safeW - marginX, marginX + slotFrac * usableW + jitterX));

    const apexY = apexMinY + rng() * (apexMaxY - apexMinY);
    const riseDistance = Math.max(180, startY - apexY);
    // v^2 = 2 * g * h
    const vy = -Math.sqrt(2 * gravityPxPerSec2 * riseDistance);

    // Gentle inward horizontal drift scaled to 0.80x pacing so outer lanterns curve smoothly
    const centerBias = (safeW * 0.5 - x) / safeW;
    const vx = (centerBias * (safeW * 0.22) + (rng() - 0.5) * 32) * LANTERN_SPEED_SCALE;

    return {
      x,
      y: startY,
      vx,
      vy,
      delaySec: orderIdx * (0.12 + rng() * 0.09),
      swayPhase: rng() * Math.PI * 2,
    };
  });
}

/**
 * Exact line-segment vs circle intersection for responsive sword-slash hit detection.
 * Prevents fast mouse drags or finger swipes from tunneling past lanterns or bombs.
 */
export function segmentIntersectsCircle(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cx: number,
  cy: number,
  radius: number
): boolean {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;

  if (lenSq <= 1e-6) {
    const px = cx - x1;
    const py = cy - y1;
    return px * px + py * py <= radius * radius;
  }

  const t = Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / lenSq));
  const closestX = x1 + t * dx;
  const closestY = y1 + t * dy;
  const distX = cx - closestX;
  const distY = cy - closestY;
  return distX * distX + distY * distY <= radius * radius;
}

export function createInitialLanternCounters(
  initialLives: number = LANTERN_DEFAULT_LIVES
): LanternRunCounters {
  const safeLives = Math.max(1, Math.min(20, Math.round(initialLives || LANTERN_DEFAULT_LIVES)));
  return {
    score: 0,
    lives: safeLives,
    correctCount: 0,
    wrongCount: 0,
    combo: 0,
    maxCombo: 0,
    level: 1,
  };
}

export function applyLanternCorrectSlash(counters: LanternRunCounters): {
  next: LanternRunCounters;
  pointsEarned: number;
  leveledUp: boolean;
} {
  const nextCombo = counters.combo + 1;
  const nextCorrect = counters.correctCount + 1;
  const nextLevel = computeLanternLevel(nextCorrect);
  const pointsEarned = 100 + Math.min(nextCombo - 1, 10) * 25;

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

export function applyLanternMistake(counters: LanternRunCounters): {
  next: LanternRunCounters;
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

export function recordLanternWrongWord(
  list: LanternWrongRecord[],
  entry: AviatorVocabEntry,
  reason: LanternWrongRecord['reason']
): LanternWrongRecord[] {
  const idx = list.findIndex((item) => item.entry.hanzi === entry.hanzi);
  if (idx >= 0) {
    const next = [...list];
    next[idx] = {
      ...next[idx],
      reason,
      times: next[idx].times + 1,
    };
    return next;
  }
  return [...list, { entry, reason, times: 1 }];
}

// --- Safe localStorage I/O for BEST score (hanyu_game_lantern_best) ---

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadLanternBestScore(
  storage: StorageLike | null = getDefaultStorage()
): number {
  if (!storage) return 0;
  try {
    const raw = storage.getItem(STORAGE_LANTERN_BEST_KEY);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveLanternBestScore(
  score: number,
  storage: StorageLike | null = getDefaultStorage()
): number {
  const rounded = Math.max(0, Math.round(score));
  const current = loadLanternBestScore(storage);
  const nextBest = Math.max(current, rounded);
  if (storage && nextBest > current) {
    try {
      storage.setItem(STORAGE_LANTERN_BEST_KEY, String(nextBest));
    } catch {
      // ignore storage quota errors
    }
  }
  return nextBest;
}
