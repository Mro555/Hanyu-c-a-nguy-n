/**
 * Pure Logic Engine for "🏎️ Đua Xe 3 Làn Chuyển Đạo" (Neon Drift Vocabulary Racer)
 * plus shared Arcade Hearts preference persistence (`5 | 10 | 15`).
 * Zero DOM dependencies (except optional StorageLike injection) for deterministic unit testing.
 */

import { AviatorVocabEntry } from './aviatorGameEngine';
import { StorageLike } from './userProfileStorage';

export const STORAGE_DRIFT_BEST_KEY = 'hanyu_game_drift_best';
export const STORAGE_ARCADE_LIVES_KEY = 'hanyu_arcade_lives_v1';

export const ARCADE_LIVES_OPTIONS = [5, 10, 15] as const;
export type ArcadeLivesOption = (typeof ARCADE_LIVES_OPTIONS)[number];
export const DEFAULT_ARCADE_LIVES: ArcadeLivesOption = 5;

export const DRIFT_QUESTIONS_PER_LEVEL = 5;
export const DRIFT_NITRO_COMBO_THRESHOLD = 3;
export const DRIFT_GATE_SPEED_SCALE = 0.8;
export const DRIFT_HORIZON_Y_FRAC = 0.31;

export type DriftLaneIndex = 0 | 1 | 2;
export type DriftGamePhase = 'playing' | 'paused' | 'gameover';

export interface DriftGateOption {
  lane: DriftLaneIndex;
  entry: AviatorVocabEntry;
  isCorrect: boolean;
}

export interface DriftGateQuestion {
  id: number;
  target: AviatorVocabEntry;
  promptMeaning: string;
  gates: [DriftGateOption, DriftGateOption, DriftGateOption];
}

export interface DriftDifficultyParams {
  level: number;
  /** Progress units per second along normalized perspective depth z in [0..1] */
  gateZSpeed: number;
  /** Visual road stripe scroll speed multiplier */
  roadScrollSpeed: number;
  /** Brief breathing delay (seconds) after resolving a gate row before spawning next */
  betweenWaveDelaySec: number;
}

export interface DriftRunCounters {
  score: number;
  lives: number;
  maxLives: number;
  correctCount: number;
  wrongCount: number;
  combo: number;
  maxCombo: number;
  level: number;
  nitroActive: boolean;
}

export interface DriftWrongRecord {
  entry: AviatorVocabEntry;
  times: number;
}

export interface DriftRoadSlice {
  y: number;
  roadHalfWidth: number;
  laneWidth: number;
  laneCenters: [number, number, number];
  scale: number;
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

export function normalizeArcadeLives(raw: unknown): ArcadeLivesOption {
  const num = typeof raw === 'number' ? raw : Number.parseInt(String(raw ?? ''), 10);
  if (num === 5 || num === 10 || num === 15) return num;
  return DEFAULT_ARCADE_LIVES;
}

export function computeDriftLevel(correctCount: number): number {
  const safe = Math.max(0, Math.floor(correctCount));
  return 1 + Math.floor(safe / DRIFT_QUESTIONS_PER_LEVEL);
}

/**
 * Comfortable opening pace tuned at 0.80x (~4.9s from far horizon to car bumper at Level 1)
 * so players can read Hanzi from afar and steer calmly, smoothly accelerating every 5 correct answers.
 */
export function getDriftDifficultyForLevel(level: number): DriftDifficultyParams {
  const lvl = Math.max(1, Math.floor(level));
  const extra = Math.min(lvl - 1, 9);
  const rawGateZSpeed = Math.min(0.45, 0.255 + extra * 0.022);
  const gateZSpeed = Number((rawGateZSpeed * DRIFT_GATE_SPEED_SCALE).toFixed(4));
  const roadScrollSpeed = (1 + extra * 0.14) * DRIFT_GATE_SPEED_SCALE;
  const betweenWaveDelaySec = Math.max(0.32, 0.62 - extra * 0.032);

  return {
    level: lvl,
    gateZSpeed,
    roadScrollSpeed,
    betweenWaveDelaySec,
  };
}

/**
 * Generates a 3-lane answer gate row: 1 correct Hanzi target + 2 unique distractors
 * shuffled across Left (0), Center (1), and Right (2) lanes.
 */
export function generateDriftGateQuestion(
  waveId: number,
  primaryPool: AviatorVocabEntry[],
  distractorPool: AviatorVocabEntry[],
  recentHanzi: readonly string[] = [],
  rng: () => number = Math.random
): DriftGateQuestion | null {
  if (primaryPool.length === 0) return null;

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

  const sourceCandidates = sameCourse.length >= 2 ? sameCourse : allCandidates;
  if (sourceCandidates.length < 2) return null;

  const shuffled = shuffleInPlace([...sourceCandidates], rng);
  const distractors: AviatorVocabEntry[] = [];
  const usedHanzi = new Set<string>([target.hanzi]);
  const usedMeanings = new Set<string>([target.capsuleMeaning.toLowerCase()]);

  for (const cand of shuffled) {
    if (distractors.length >= 2) break;
    if (usedHanzi.has(cand.hanzi)) continue;
    const norm = cand.capsuleMeaning.toLowerCase();
    if (usedMeanings.has(norm)) continue;
    usedHanzi.add(cand.hanzi);
    usedMeanings.add(norm);
    distractors.push(cand);
  }

  if (distractors.length < 2) {
    for (const cand of shuffled) {
      if (distractors.length >= 2) break;
      if (usedHanzi.has(cand.hanzi)) continue;
      usedHanzi.add(cand.hanzi);
      distractors.push(cand);
    }
  }

  if (distractors.length < 2) return null;

  const rawEntries: Array<{ entry: AviatorVocabEntry; isCorrect: boolean }> = [
    { entry: target, isCorrect: true },
    { entry: distractors[0], isCorrect: false },
    { entry: distractors[1], isCorrect: false },
  ];
  shuffleInPlace(rawEntries, rng);

  const gates: [DriftGateOption, DriftGateOption, DriftGateOption] = [
    { lane: 0, entry: rawEntries[0].entry, isCorrect: rawEntries[0].isCorrect },
    { lane: 1, entry: rawEntries[1].entry, isCorrect: rawEntries[1].isCorrect },
    { lane: 2, entry: rawEntries[2].entry, isCorrect: rawEntries[2].isCorrect },
  ];

  return {
    id: waveId,
    target,
    promptMeaning: target.promptMeaning || target.meaning,
    gates,
  };
}

/**
 * Perspective curve mapping normalized travel progress z in [0..1]
 * (0 = far horizon, 1 = car bumper) to perspective depth factor p in [0..1].
 */
export function computePerspectiveFactor(z: number): number {
  const clamped = Math.max(0, Math.min(1.25, z));
  return Math.pow(clamped, 1.95);
}

/**
 * Computes screen-space road trapezoid slice geometry at normalized travel z in [0..1.2].
 * Starts at elevated far horizon (31% from top) with narrow mouth for deep highway perspective,
 * scaling smoothly from ~0.22 at horizon (z=0) to ~1.15 at bumper (z=1).
 */
export function getRoadSliceAtZ(
  z: number,
  canvasWidth: number,
  canvasHeight: number
): DriftRoadSlice {
  const safeW = Math.max(320, canvasWidth);
  const safeH = Math.max(480, canvasHeight);
  const horizonY = safeH * DRIFT_HORIZON_Y_FRAC;
  const bottomY = safeH * 1.02;

  const p = computePerspectiveFactor(z);
  const y = horizonY + (bottomY - horizonY) * p;

  const topHalfW = Math.min(safeW * 0.072, 64);
  const bottomHalfW = Math.min(safeW * 0.46, 470);
  const roadHalfWidth = topHalfW + (bottomHalfW - topHalfW) * p;
  const laneWidth = (roadHalfWidth * 2) / 3;
  const cx = safeW * 0.5;

  return {
    y,
    roadHalfWidth,
    laneWidth,
    laneCenters: [cx - laneWidth, cx, cx + laneWidth],
    scale: 0.22 + 0.93 * p,
  };
}

/**
 * Maps a tap or click X coordinate on the canvas directly to Left (0), Center (1), or Right (2) lane.
 */
export function mapPointerXToLane(
  clientX: number,
  rectLeft: number,
  rectWidth: number
): DriftLaneIndex {
  const w = Math.max(1, rectWidth);
  const frac = (clientX - rectLeft) / w;
  if (frac < 0.36) return 0;
  if (frac > 0.64) return 2;
  return 1;
}

/**
 * Detects a clear horizontal finger/mouse swipe gesture to shift lanes (-1 left, +1 right, 0 none).
 */
export function detectSwipeLaneDelta(
  dx: number,
  dy: number,
  thresholdPx = 28
): -1 | 0 | 1 {
  if (Math.abs(dx) < thresholdPx) return 0;
  if (Math.abs(dx) < Math.abs(dy) * 0.9) return 0;
  return dx < 0 ? -1 : 1;
}

export function clampLaneIndex(lane: number): DriftLaneIndex {
  if (lane <= 0) return 0;
  if (lane >= 2) return 2;
  return 1;
}

export function createInitialDriftCounters(
  initialLives: number = DEFAULT_ARCADE_LIVES
): DriftRunCounters {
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
    nitroActive: false,
  };
}

export function applyDriftCorrectGate(counters: DriftRunCounters): {
  next: DriftRunCounters;
  pointsEarned: number;
  leveledUp: boolean;
  triggeredNitro: boolean;
} {
  const nextCombo = counters.combo + 1;
  const nextCorrect = counters.correctCount + 1;
  const nextLevel = computeDriftLevel(nextCorrect);
  const nitroActive = nextCombo >= DRIFT_NITRO_COMBO_THRESHOLD;
  const comboBonus = Math.min(nextCombo - 1, 10) * 25;
  const nitroBonus = nitroActive ? 30 : 0;
  const pointsEarned = 100 + comboBonus + nitroBonus;

  return {
    next: {
      ...counters,
      score: counters.score + pointsEarned,
      correctCount: nextCorrect,
      combo: nextCombo,
      maxCombo: Math.max(counters.maxCombo, nextCombo),
      level: nextLevel,
      nitroActive,
    },
    pointsEarned,
    leveledUp: nextLevel > counters.level,
    triggeredNitro: nitroActive && !counters.nitroActive,
  };
}

export function applyDriftWrongGate(counters: DriftRunCounters): {
  next: DriftRunCounters;
  isGameOver: boolean;
} {
  const nextLives = Math.max(0, counters.lives - 1);
  return {
    next: {
      ...counters,
      lives: nextLives,
      wrongCount: counters.wrongCount + 1,
      combo: 0,
      nitroActive: false,
    },
    isGameOver: nextLives <= 0,
  };
}

export function recordDriftWrongWord(
  list: DriftWrongRecord[],
  entry: AviatorVocabEntry
): DriftWrongRecord[] {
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

export function loadArcadeLives(
  storage: StorageLike | null = getDefaultStorage()
): ArcadeLivesOption {
  if (!storage) return DEFAULT_ARCADE_LIVES;
  try {
    return normalizeArcadeLives(storage.getItem(STORAGE_ARCADE_LIVES_KEY));
  } catch {
    return DEFAULT_ARCADE_LIVES;
  }
}

export function saveArcadeLives(
  lives: ArcadeLivesOption,
  storage: StorageLike | null = getDefaultStorage()
): ArcadeLivesOption {
  const clean = normalizeArcadeLives(lives);
  if (storage) {
    try {
      storage.setItem(STORAGE_ARCADE_LIVES_KEY, String(clean));
    } catch {
      // ignore storage quota errors
    }
  }
  return clean;
}

export function loadDriftBestScore(
  storage: StorageLike | null = getDefaultStorage()
): number {
  if (!storage) return 0;
  try {
    const raw = storage.getItem(STORAGE_DRIFT_BEST_KEY);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveDriftBestScore(
  score: number,
  storage: StorageLike | null = getDefaultStorage()
): number {
  const rounded = Math.max(0, Math.round(score));
  const current = loadDriftBestScore(storage);
  const nextBest = Math.max(current, rounded);
  if (storage && nextBest > current) {
    try {
      storage.setItem(STORAGE_DRIFT_BEST_KEY, String(nextBest));
    } catch {
      // ignore storage quota errors
    }
  }
  return nextBest;
}
