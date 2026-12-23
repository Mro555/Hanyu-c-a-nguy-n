/**
 * Pure Logic Engine for "Giải trí cùng Nguyên" — Aviator Chinese Vocabulary Reflex Game.
 * Zero DOM dependencies (except optional StorageLike injection) for deterministic unit testing.
 */

import { HskCurriculum, LessonData } from '../types/lesson';
import { WrongWordRecord } from './studyProgress';
import { StorageLike } from './userProfileStorage';

export type AviatorVocabSource = 'hsk3' | 'hsk4' | 'combined' | 'wrong';
export type AviatorReflexMode = 'vn_to_cn' | 'cn_to_vn';
export type AviatorGamePhase = 'title' | 'playing' | 'paused' | 'crashing' | 'gameover';
export type AviatorWeatherStage = 1 | 2 | 3;

export const STORAGE_AVIATOR_BEST_KEY = 'hanyu_aviator_best_distance_v1';
export const ENERGY_MAX = 100;
export const ENERGY_GAIN_CORRECT = 18;
export const ENERGY_LOSS_WRONG = 25;
export const ENERGY_GAIN_ORB = 5;
export const QUESTIONS_PER_LEVEL = 5;

export interface AviatorVocabEntry {
  id: string;
  curriculum: HskCurriculum;
  lessonId: number;
  hanzi: string;
  pinyin: string;
  meaning: string;
  promptMeaning: string;
  capsuleMeaning: string;
}

export interface AviatorAnswerOption {
  id: string;
  entry: AviatorVocabEntry;
  isCorrect: boolean;
  laneIndex: 0 | 1 | 2;
  primaryText: string;
  secondaryPinyin?: string;
}

export interface AviatorQuestion {
  id: number;
  target: AviatorVocabEntry;
  mode: AviatorReflexMode;
  promptText: string;
  promptSubtext?: string;
  options: [AviatorAnswerOption, AviatorAnswerOption, AviatorAnswerOption];
}

export interface AviatorDifficultyParams {
  level: number;
  weatherStage: AviatorWeatherStage;
  capsuleSpeedPxPerSec: number;
  worldScrollSpeed: number;
  energyDrainPerSec: number;
  distancePerSec: number;
  betweenQuestionDelaySec: number;
}

export interface AviatorRunCounters {
  energy: number;
  distance: number;
  correctCount: number;
  wrongCount: number;
  combo: number;
  maxCombo: number;
  level: number;
}

export interface AviatorMissedWord {
  entry: AviatorVocabEntry;
  reason: 'wrong' | 'missed';
  times: number;
}

export interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Clean textbook Vietnamese meanings for sky prompt readability (keeps core meaning crisp).
 */
export function formatMeaningForPrompt(raw: string): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  if (cleaned.length <= 52) return cleaned;
  // Prefer splitting at semicolon or comma while keeping readable length
  const parts = cleaned.split(/[;；]/).map((s) => s.trim()).filter(Boolean);
  if (parts.length > 1 && parts[0].length >= 6 && parts[0].length <= 48) {
    return parts[0];
  }
  return `${cleaned.slice(0, 49).trimEnd()}…`;
}

/**
 * Compact Vietnamese meaning for cn_to_vn energy capsule labels.
 */
export function formatMeaningForCapsule(raw: string): string {
  const cleaned = raw
    .replace(/\([^)]*\)/g, '')
    .replace(/（[^）]*）/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const base = cleaned || raw.trim();
  const segments = base.split(/[;；/]/).map((s) => s.trim()).filter(Boolean);
  let pick = segments[0] ?? base;
  if (pick.length < 8 && segments[1] && pick.length + segments[1].length + 3 <= 24) {
    pick = `${pick} / ${segments[1]}`;
  }
  if (pick.length <= 26) return pick;
  return `${pick.slice(0, 24).trimEnd()}…`;
}

function extractEntriesFromLessons(
  curriculum: HskCurriculum,
  lessonsMap: Record<number, LessonData>
): AviatorVocabEntry[] {
  const seen = new Set<string>();
  const list: AviatorVocabEntry[] = [];
  const lessonIds = Object.keys(lessonsMap)
    .map(Number)
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => a - b);

  for (const id of lessonIds) {
    const lesson = lessonsMap[id];
    if (!lesson || !Array.isArray(lesson.vocabulary) || lesson.vocabulary.length === 0) {
      continue;
    }
    for (const v of lesson.vocabulary) {
      const hanzi = (v.hanzi || '').trim();
      const meaning = (v.meaning || '').trim();
      if (!hanzi || !meaning) continue;
      if (seen.has(hanzi)) continue;
      seen.add(hanzi);
      list.push({
        id: `${curriculum}_${lesson.id}_${hanzi}`,
        curriculum,
        lessonId: lesson.id,
        hanzi,
        pinyin: (v.pinyin || '').trim(),
        meaning,
        promptMeaning: formatMeaningForPrompt(meaning),
        capsuleMeaning: formatMeaningForCapsule(meaning),
      });
    }
  }
  return list;
}

export interface AviatorVocabPools {
  hsk3: AviatorVocabEntry[];
  hsk4: AviatorVocabEntry[];
  combined: AviatorVocabEntry[];
  wrong: AviatorVocabEntry[];
}

export function buildAllAviatorVocabPools(
  hsk3LessonsMap: Record<number, LessonData>,
  hsk4LessonsMap: Record<number, LessonData>,
  wrongWords: WrongWordRecord[]
): AviatorVocabPools {
  const hsk3 = extractEntriesFromLessons('hsk3', hsk3LessonsMap);
  const hsk4 = extractEntriesFromLessons('hsk4', hsk4LessonsMap);

  const combinedSeen = new Set<string>();
  const combined: AviatorVocabEntry[] = [];
  for (const entry of [...hsk3, ...hsk4]) {
    if (combinedSeen.has(entry.hanzi)) continue;
    combinedSeen.add(entry.hanzi);
    combined.push(entry);
  }

  const wrongSeen = new Set<string>();
  const wrong: AviatorVocabEntry[] = [];
  for (const w of wrongWords) {
    const hanzi = (w.hanzi || '').trim();
    const meaning = (w.meaning || '').trim();
    if (!hanzi || !meaning || wrongSeen.has(hanzi)) continue;
    wrongSeen.add(hanzi);
    wrong.push({
      id: w.key || `${w.curriculum}_${w.lessonId}_${hanzi}`,
      curriculum: w.curriculum,
      lessonId: w.lessonId,
      hanzi,
      pinyin: (w.pinyin || '').trim(),
      meaning,
      promptMeaning: formatMeaningForPrompt(meaning),
      capsuleMeaning: formatMeaningForCapsule(meaning),
    });
  }

  return { hsk3, hsk4, combined, wrong };
}

export function selectVocabPoolForSource(
  source: AviatorVocabSource,
  pools: AviatorVocabPools
): { primaryPool: AviatorVocabEntry[]; distractorPool: AviatorVocabEntry[] } {
  if (source === 'hsk3') {
    return {
      primaryPool: pools.hsk3,
      distractorPool: pools.hsk3.length >= 3 ? pools.hsk3 : pools.combined,
    };
  }
  if (source === 'hsk4') {
    return {
      primaryPool: pools.hsk4,
      distractorPool: pools.hsk4.length >= 3 ? pools.hsk4 : pools.combined,
    };
  }
  if (source === 'wrong') {
    // Allow playing wrong words even with 1–2 words by pulling distractors from combined HSK 3+4
    return {
      primaryPool: pools.wrong,
      distractorPool: pools.wrong.length >= 6 ? pools.wrong : pools.combined,
    };
  }
  return {
    primaryPool: pools.combined,
    distractorPool: pools.combined,
  };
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

/**
 * Generates a single 3-lane multiple-choice question with 1 target + 2 unique distractors.
 */
export function generateAviatorQuestion(
  questionId: number,
  primaryPool: AviatorVocabEntry[],
  distractorPool: AviatorVocabEntry[],
  mode: AviatorReflexMode,
  showPinyin: boolean,
  recentHanzi: readonly string[] = [],
  rng: () => number = Math.random
): AviatorQuestion | null {
  if (primaryPool.length === 0) return null;

  const recentSet = new Set(recentHanzi);
  const freshCandidates = primaryPool.filter((e) => !recentSet.has(e.hanzi));
  const pickPool = freshCandidates.length > 0 ? freshCandidates : primaryPool;
  const target = pickPool[Math.floor(rng() * pickPool.length)];

  // Prefer distractors from same curriculum when available for authentic challenge
  const sameCourseDistractors = distractorPool.filter(
    (e) =>
      e.hanzi !== target.hanzi &&
      e.curriculum === target.curriculum &&
      e.capsuleMeaning.toLowerCase() !== target.capsuleMeaning.toLowerCase()
  );
  const fallbackDistractors = distractorPool.filter(
    (e) =>
      e.hanzi !== target.hanzi &&
      e.capsuleMeaning.toLowerCase() !== target.capsuleMeaning.toLowerCase()
  );

  const candidateDistractors =
    sameCourseDistractors.length >= 2 ? sameCourseDistractors : fallbackDistractors;

  if (candidateDistractors.length < 2) return null;

  const shuffledDistractors = shuffleInPlace([...candidateDistractors], rng);
  const pickedDistractors: AviatorVocabEntry[] = [];
  const usedMeanings = new Set<string>([target.capsuleMeaning.toLowerCase()]);
  const usedHanzi = new Set<string>([target.hanzi]);

  for (const cand of shuffledDistractors) {
    if (pickedDistractors.length >= 2) break;
    if (usedHanzi.has(cand.hanzi)) continue;
    const normMeaning = cand.capsuleMeaning.toLowerCase();
    if (usedMeanings.has(normMeaning)) continue;
    usedHanzi.add(cand.hanzi);
    usedMeanings.add(normMeaning);
    pickedDistractors.push(cand);
  }

  // Fallback fill if strict meaning dedup left fewer than 2
  if (pickedDistractors.length < 2) {
    for (const cand of shuffledDistractors) {
      if (pickedDistractors.length >= 2) break;
      if (usedHanzi.has(cand.hanzi)) continue;
      usedHanzi.add(cand.hanzi);
      pickedDistractors.push(cand);
    }
  }

  if (pickedDistractors.length < 2) return null;

  const lanes = shuffleInPlace<0 | 1 | 2>([0, 1, 2], rng);
  const rawEntries: Array<{ entry: AviatorVocabEntry; isCorrect: boolean }> = [
    { entry: target, isCorrect: true },
    { entry: pickedDistractors[0], isCorrect: false },
    { entry: pickedDistractors[1], isCorrect: false },
  ];

  const options = rawEntries
    .map((item, idx): AviatorAnswerOption => {
      const laneIndex = lanes[idx];
      if (mode === 'vn_to_cn') {
        return {
          id: `q${questionId}_opt${idx}_${item.entry.hanzi}`,
          entry: item.entry,
          isCorrect: item.isCorrect,
          laneIndex,
          primaryText: item.entry.hanzi,
          secondaryPinyin: showPinyin ? item.entry.pinyin : undefined,
        };
      }
      return {
        id: `q${questionId}_opt${idx}_${item.entry.hanzi}`,
        entry: item.entry,
        isCorrect: item.isCorrect,
        laneIndex,
        primaryText: item.entry.capsuleMeaning,
        secondaryPinyin: undefined,
      };
    })
    .sort((a, b) => a.laneIndex - b.laneIndex) as [
    AviatorAnswerOption,
    AviatorAnswerOption,
    AviatorAnswerOption,
  ];

  return {
    id: questionId,
    target,
    mode,
    promptText: mode === 'vn_to_cn' ? target.promptMeaning : target.hanzi,
    promptSubtext:
      mode === 'cn_to_vn' && showPinyin ? target.pinyin : undefined,
    options,
  };
}

export function computeLevelFromCorrectCount(correctCount: number): number {
  const safe = Math.max(0, Math.floor(correctCount));
  return 1 + Math.floor(safe / QUESTIONS_PER_LEVEL);
}

export function getWeatherStageForLevel(level: number): AviatorWeatherStage {
  if (level <= 1) return 1;
  if (level === 2) return 2;
  return 3;
}

export function getWeatherLabelVn(stage: AviatorWeatherStage): string {
  if (stage === 1) return 'Trời xanh nắng sáng';
  if (stage === 2) return 'Chạng vạng mưa giông';
  return 'Hoàng hôn rực rỡ';
}

/**
 * Multi-knob difficulty curve: approachable in Level 1 (first 10–15s very readable),
 * scaling speed, scroll pace, and ambient energy drain gradually in Level 2 & 3+.
 */
export function getDifficultyParamsForLevel(level: number): AviatorDifficultyParams {
  const lvl = Math.max(1, Math.floor(level));
  const extraLevels = Math.min(lvl - 1, 8);
  return {
    level: lvl,
    weatherStage: getWeatherStageForLevel(lvl),
    capsuleSpeedPxPerSec: 175 + extraLevels * 24,
    worldScrollSpeed: 1 + extraLevels * 0.14,
    energyDrainPerSec: 2.1 + extraLevels * 0.35,
    distancePerSec: 52 + extraLevels * 10,
    betweenQuestionDelaySec: Math.max(1.05, 1.85 - extraLevels * 0.1),
  };
}

export function createInitialRunCounters(): AviatorRunCounters {
  return {
    energy: ENERGY_MAX,
    distance: 0,
    correctCount: 0,
    wrongCount: 0,
    combo: 0,
    maxCombo: 0,
    level: 1,
  };
}

export function applyCorrectAnswer(counters: AviatorRunCounters): {
  next: AviatorRunCounters;
  bonusDistance: number;
  leveledUp: boolean;
} {
  const nextCombo = counters.combo + 1;
  const nextCorrect = counters.correctCount + 1;
  const nextLevel = computeLevelFromCorrectCount(nextCorrect);
  const bonusDistance = 40 + Math.min(nextCombo, 10) * 15;

  return {
    next: {
      ...counters,
      energy: Math.min(ENERGY_MAX, counters.energy + ENERGY_GAIN_CORRECT),
      distance: counters.distance + bonusDistance,
      correctCount: nextCorrect,
      combo: nextCombo,
      maxCombo: Math.max(counters.maxCombo, nextCombo),
      level: nextLevel,
    },
    bonusDistance,
    leveledUp: nextLevel > counters.level,
  };
}

export function applyWrongOrMissedAnswer(counters: AviatorRunCounters): {
  next: AviatorRunCounters;
  isDepleted: boolean;
} {
  const nextEnergy = Math.max(0, counters.energy - ENERGY_LOSS_WRONG);
  return {
    next: {
      ...counters,
      energy: nextEnergy,
      wrongCount: counters.wrongCount + 1,
      combo: 0,
    },
    isDepleted: nextEnergy <= 0,
  };
}

export function applyOrbPickup(counters: AviatorRunCounters): AviatorRunCounters {
  return {
    ...counters,
    energy: Math.min(ENERGY_MAX, counters.energy + ENERGY_GAIN_ORB),
    distance: counters.distance + 12,
  };
}

export function recordMissedWordInRun(
  list: AviatorMissedWord[],
  entry: AviatorVocabEntry,
  reason: 'wrong' | 'missed'
): AviatorMissedWord[] {
  const idx = list.findIndex((item) => item.entry.hanzi === entry.hanzi);
  if (idx >= 0) {
    const updated = [...list];
    updated[idx] = {
      ...updated[idx],
      reason,
      times: updated[idx].times + 1,
    };
    return updated;
  }
  return [...list, { entry, reason, times: 1 }];
}

export function checkRectOverlap(a: RectBox, b: RectBox): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

/**
 * Computes the 3 vertical lane center Y positions cleanly between the top sky prompt
 * and the curved rotating sea horizon dome at the bottom.
 */
export function computeLaneCentersY(
  canvasHeight: number,
  seaTopY: number
): [number, number, number] {
  const topBound = Math.max(158, canvasHeight * 0.27);
  const bottomBound = Math.max(topBound + 150, seaTopY - 70);
  const span = bottomBound - topBound;
  return [
    topBound + span * 0.08,
    topBound + span * 0.5,
    topBound + span * 0.92,
  ];
}

// --- Safe localStorage I/O for BEST distance ---

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadAviatorBestDistance(
  storage: StorageLike | null = getDefaultStorage()
): number {
  if (!storage) return 0;
  try {
    const raw = storage.getItem(STORAGE_AVIATOR_BEST_KEY);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveAviatorBestDistance(
  distance: number,
  storage: StorageLike | null = getDefaultStorage()
): number {
  const rounded = Math.max(0, Math.round(distance));
  const current = loadAviatorBestDistance(storage);
  const nextBest = Math.max(current, rounded);
  if (storage && nextBest > current) {
    try {
      storage.setItem(STORAGE_AVIATOR_BEST_KEY, String(nextBest));
    } catch {
      // ignore storage quota errors
    }
  }
  return nextBest;
}
