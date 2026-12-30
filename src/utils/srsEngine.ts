/**
 * Anki-style SM-2 Spaced Repetition System (SRS) Engine — Exclusive Admin Pro (#4).
 *
 * Isolation & Persistence:
 * - Stored strictly under `hanyu_admin_srs_v1` in localStorage.
 * - Guarded by `loadAdminSession()` so guests and regular users never read/write SRS data.
 * - Card keys are uniquely scoped by `${course}_${lessonId}_${hanzi}` across HSK 3 & HSK 4.
 */

import { HskCurriculum, LessonData } from '../types/lesson';
import { FlashcardItem } from './flashcardEngine';
import { loadAdminSession } from './adminAuthVault';
import { StorageLike } from './userProfileStorage';

export const STORAGE_ADMIN_SRS_KEY = 'hanyu_admin_srs_v1';

export const SRS_MINUTE_MS = 60 * 1000;
export const SRS_DAY_MS = 24 * 60 * 60 * 1000;
export const SRS_AGAIN_DELAY_MINUTES = 10;
export const SRS_MASTERED_INTERVAL_DAYS = 14;
export const SRS_DEFAULT_EASE_FACTOR = 2.5;
export const SRS_MIN_EASE_FACTOR = 1.3;
export const SRS_MAX_EASE_FACTOR = 3.5;

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

export interface SrsCardState {
  key: string;
  course: HskCurriculum;
  lessonId: number;
  hanzi: string;
  /** Current scheduled interval in days (0 when in 10-minute re-learning step). */
  interval: number;
  /** SM-2 ease factor (default 2.5, floor 1.3). */
  easeFactor: number;
  /** Consecutive successful reviews. */
  repetitions: number;
  /** Epoch ms timestamp when this card is next due for review. */
  nextReviewAt: number;
  /** Number of times rated "Quên" (Again). */
  lapses: number;
  /** Epoch ms timestamp of last review. */
  lastReviewedAt: number;
}

export type AdminSrsMap = Record<string, SrsCardState>;

export interface SrsIntervalPreview {
  again: string;
  hard: string;
  good: string;
  easy: string;
}

export interface AdminSrsSummary {
  totalCards: number;
  dueCount: number;
  newCount: number;
  learningCount: number;
  masteredCount: number;
  dueCards: FlashcardItem[];
  newCards: FlashcardItem[];
  /** Ready-to-launch SRS deck: all due cards across HSK 3 & HSK 4 (or up to 20 new cards if 0 due). */
  suggestedSessionDeck: FlashcardItem[];
  isNewCardsFallback: boolean;
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Generates the canonical SRS card key: `${course}_${lessonId}_${hanzi}`.
 */
export function makeSrsCardKey(
  course: HskCurriculum,
  lessonId: number,
  hanzi: string
): string {
  const safeLesson = Number.isFinite(lessonId) ? Math.max(0, Math.floor(lessonId)) : 0;
  return `${course}_${safeLesson}_${hanzi.trim()}`;
}

/**
 * Formats an SRS interval cleanly in Vietnamese for display on the 4 Anki rating buttons.
 */
export function formatSrsIntervalLabel(
  intervalDays: number,
  rating: SrsRating
): string {
  if (rating === 'again' || intervalDays <= 0) {
    return `${SRS_AGAIN_DELAY_MINUTES} phút`;
  }
  if (intervalDays < 30) {
    return `${intervalDays} ngày`;
  }
  if (intervalDays < 365) {
    const months = Math.round((intervalDays / 30) * 10) / 10;
    const clean = Number.isInteger(months) ? String(months) : months.toFixed(1).replace('.', ',');
    return `${clean} tháng`;
  }
  const years = Math.round((intervalDays / 365) * 10) / 10;
  const clean = Number.isInteger(years) ? String(years) : years.toFixed(1).replace('.', ',');
  return `${clean} năm`;
}

/**
 * Computes the next SM-2 SRS state for a card given the Admin's rating.
 *
 * Progression behavior (Anki-calibrated):
 * - `again` (Quên): resets repetitions to 0, increments lapses, interval = 0, due in 10 minutes, EF -= 0.20 (min 1.3).
 * - `hard` (Khó): shortened growth (new -> 1 day; review -> max(1, round(interval * 1.2))), EF -= 0.15 (min 1.3).
 * - `good` (Tốt): rep 0 -> 1 day, rep 1 -> 3 days, rep >= 2 -> round(interval * EF) (1 -> 3 -> 7 -> 18...).
 * - `easy` (Dễ): rep 0 -> 4 days, rep 1 -> 10 days, rep >= 2 -> round(interval * EF * 1.3), EF += 0.15.
 */
export function computeNextSrsState(
  current: SrsCardState | undefined,
  rating: SrsRating,
  meta: { course: HskCurriculum; lessonId: number; hanzi: string },
  now: number = Date.now()
): SrsCardState {
  const key = makeSrsCardKey(meta.course, meta.lessonId, meta.hanzi);
  const prevEf = current?.easeFactor ?? SRS_DEFAULT_EASE_FACTOR;
  const prevInterval = current?.interval ?? 0;
  const prevReps = current?.repetitions ?? 0;
  const prevLapses = current?.lapses ?? 0;

  let nextInterval = 0;
  let nextReps = prevReps;
  let nextEf = prevEf;
  let nextLapses = prevLapses;
  let nextReviewAt = now;

  if (rating === 'again') {
    nextReps = 0;
    nextLapses = prevLapses + 1;
    nextInterval = 0;
    nextEf = Math.max(SRS_MIN_EASE_FACTOR, Number((prevEf - 0.2).toFixed(2)));
    nextReviewAt = now + SRS_AGAIN_DELAY_MINUTES * SRS_MINUTE_MS;
  } else if (rating === 'hard') {
    nextEf = Math.max(SRS_MIN_EASE_FACTOR, Number((prevEf - 0.15).toFixed(2)));
    if (prevReps === 0 || prevInterval < 1) {
      nextInterval = 1;
      nextReps = 1;
    } else {
      nextInterval = Math.max(1, Math.round(prevInterval * 1.2));
      nextReps = prevReps + 1;
    }
    nextReviewAt = now + nextInterval * SRS_DAY_MS;
  } else if (rating === 'good') {
    if (prevReps === 0 || prevInterval < 1) {
      nextInterval = 1;
    } else if (prevReps === 1) {
      nextInterval = 3;
    } else {
      nextInterval = Math.max(prevInterval + 1, Math.round(prevInterval * prevEf));
    }
    nextReps = prevReps + 1;
    nextEf = Number(Math.max(SRS_MIN_EASE_FACTOR, prevEf).toFixed(2));
    nextReviewAt = now + nextInterval * SRS_DAY_MS;
  } else {
    // easy
    nextEf = Math.min(SRS_MAX_EASE_FACTOR, Number((prevEf + 0.15).toFixed(2)));
    if (prevReps === 0 || prevInterval < 1) {
      nextInterval = 4;
    } else if (prevReps === 1) {
      nextInterval = 10;
    } else {
      nextInterval = Math.max(
        prevInterval + 2,
        Math.round(prevInterval * prevEf * 1.3)
      );
    }
    nextReps = prevReps + 1;
    nextReviewAt = now + nextInterval * SRS_DAY_MS;
  }

  return {
    key,
    course: meta.course,
    lessonId: Math.max(0, Math.floor(meta.lessonId)),
    hanzi: meta.hanzi.trim(),
    interval: nextInterval,
    easeFactor: nextEf,
    repetitions: nextReps,
    nextReviewAt,
    lapses: nextLapses,
    lastReviewedAt: now,
  };
}

/**
 * Previews the exact interval labels that will appear on the 4 Anki buttons for a card.
 */
export function previewSrsRatingIntervals(
  current: SrsCardState | undefined,
  meta: { course: HskCurriculum; lessonId: number; hanzi: string },
  now: number = Date.now()
): SrsIntervalPreview {
  const hard = computeNextSrsState(current, 'hard', meta, now);
  const good = computeNextSrsState(current, 'good', meta, now);
  const easy = computeNextSrsState(current, 'easy', meta, now);

  return {
    again: formatSrsIntervalLabel(0, 'again'),
    hard: formatSrsIntervalLabel(hard.interval, 'hard'),
    good: formatSrsIntervalLabel(good.interval, 'good'),
    easy: formatSrsIntervalLabel(easy.interval, 'easy'),
  };
}

/**
 * Parses raw JSON into a sanitized AdminSrsMap.
 */
export function parseAdminSrsMap(raw: string | null): AdminSrsMap {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    const clean: AdminSrsMap = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
      const rec = v as Partial<SrsCardState>;
      const course: HskCurriculum = rec.course === 'hsk4' ? 'hsk4' : 'hsk3';
      const lessonId =
        typeof rec.lessonId === 'number' && Number.isFinite(rec.lessonId)
          ? Math.max(0, Math.floor(rec.lessonId))
          : 0;
      const hanzi = typeof rec.hanzi === 'string' ? rec.hanzi.trim() : '';
      if (!hanzi) continue;

      const canonicalKey = makeSrsCardKey(course, lessonId, hanzi);
      clean[k || canonicalKey] = {
        key: canonicalKey,
        course,
        lessonId,
        hanzi,
        interval:
          typeof rec.interval === 'number' && Number.isFinite(rec.interval)
            ? Math.max(0, rec.interval)
            : 0,
        easeFactor:
          typeof rec.easeFactor === 'number' && Number.isFinite(rec.easeFactor)
            ? Math.min(SRS_MAX_EASE_FACTOR, Math.max(SRS_MIN_EASE_FACTOR, rec.easeFactor))
            : SRS_DEFAULT_EASE_FACTOR,
        repetitions:
          typeof rec.repetitions === 'number' && Number.isFinite(rec.repetitions)
            ? Math.max(0, Math.floor(rec.repetitions))
            : 0,
        nextReviewAt:
          typeof rec.nextReviewAt === 'number' && Number.isFinite(rec.nextReviewAt)
            ? rec.nextReviewAt
            : 0,
        lapses:
          typeof rec.lapses === 'number' && Number.isFinite(rec.lapses)
            ? Math.max(0, Math.floor(rec.lapses))
            : 0,
        lastReviewedAt:
          typeof rec.lastReviewedAt === 'number' && Number.isFinite(rec.lastReviewedAt)
            ? rec.lastReviewedAt
            : 0,
      };
    }
    return clean;
  } catch {
    return {};
  }
}

/**
 * Loads Admin SRS map from `hanyu_admin_srs_v1` (returns empty map if not Admin).
 */
export function loadAdminSrsMap(
  storage: StorageLike | null = getDefaultStorage(),
  requireAdminSession: boolean = true
): AdminSrsMap {
  if (!storage) return {};
  if (requireAdminSession && !loadAdminSession(storage)) {
    return {};
  }
  try {
    return parseAdminSrsMap(storage.getItem(STORAGE_ADMIN_SRS_KEY));
  } catch {
    return {};
  }
}

/**
 * Saves Admin SRS map to `hanyu_admin_srs_v1` (no-op if not Admin).
 */
export function saveAdminSrsMap(
  map: AdminSrsMap,
  storage: StorageLike | null = getDefaultStorage(),
  requireAdminSession: boolean = true
): boolean {
  if (!storage) return false;
  if (requireAdminSession && !loadAdminSession(storage)) {
    return false;
  }
  try {
    storage.setItem(STORAGE_ADMIN_SRS_KEY, JSON.stringify(map));
    return true;
  } catch {
    return false;
  }
}

/**
 * Flattens all loaded vocabulary across BOTH HSK 3 and HSK 4 into SRS-ready FlashcardItems.
 */
export function buildAllCurriculumFlashcards(
  hsk3Lessons: Record<number, LessonData>,
  hsk4Lessons: Record<number, LessonData>
): FlashcardItem[] {
  const result: FlashcardItem[] = [];
  const seen = new Set<string>();

  const ingest = (course: HskCurriculum, map: Record<number, LessonData>) => {
    const defaultHsk = course === 'hsk4' ? 'HSK 4' : 'HSK 3';
    const sortedLessons = Object.values(map).sort((a, b) => a.id - b.id);
    for (const lesson of sortedLessons) {
      if (!lesson?.vocabulary?.length) continue;
      for (const vocab of lesson.vocabulary) {
        const hanzi = vocab.hanzi?.trim();
        if (!hanzi) continue;
        const key = makeSrsCardKey(course, lesson.id, hanzi);
        if (seen.has(key)) continue;
        seen.add(key);
        result.push({
          hanzi,
          pinyin: vocab.pinyin,
          pos: vocab.pos,
          meaning: vocab.meaning,
          hanViet: vocab.hanViet,
          hskLevel: vocab.hskLevel ?? defaultHsk,
          exampleCn: vocab.examples[0]?.cn,
          examplePinyin: vocab.examples[0]?.pinyin,
          exampleVn: vocab.examples[0]?.vn,
          lessonId: lesson.id,
          curriculum: course,
        });
      }
    }
  };

  ingest('hsk3', hsk3Lessons);
  ingest('hsk4', hsk4Lessons);
  return result;
}

/**
 * Summarizes Admin SRS progress across ALL loaded HSK 3 & HSK 4 vocabulary.
 */
export function summarizeAdminSrsProgress(
  allCards: FlashcardItem[],
  srsMap: AdminSrsMap,
  now: number = Date.now(),
  newCardsBatchLimit: number = 20
): AdminSrsSummary {
  const dueEntries: { card: FlashcardItem; state: SrsCardState }[] = [];
  const newCards: FlashcardItem[] = [];
  let learningCount = 0;
  let masteredCount = 0;

  for (const card of allCards) {
    const course: HskCurriculum = card.curriculum ?? 'hsk3';
    const lessonId = card.lessonId ?? 0;
    const key = makeSrsCardKey(course, lessonId, card.hanzi);
    const state = srsMap[key];

    if (!state) {
      newCards.push(card);
      continue;
    }

    if (state.interval >= SRS_MASTERED_INTERVAL_DAYS) {
      masteredCount += 1;
    } else {
      learningCount += 1;
    }

    if (state.nextReviewAt <= now) {
      dueEntries.push({ card, state });
    }
  }

  // Sort due cards: most lapsed & earliest due timestamp first
  dueEntries.sort((a, b) => {
    if (a.state.nextReviewAt !== b.state.nextReviewAt) {
      return a.state.nextReviewAt - b.state.nextReviewAt;
    }
    return b.state.lapses - a.state.lapses;
  });

  const dueCards = dueEntries.map((entry) => entry.card);
  const isNewCardsFallback = dueCards.length === 0;
  const suggestedSessionDeck = isNewCardsFallback
    ? newCards.slice(0, Math.max(1, newCardsBatchLimit))
    : dueCards;

  return {
    totalCards: allCards.length,
    dueCount: dueCards.length,
    newCount: newCards.length,
    learningCount,
    masteredCount,
    dueCards,
    newCards,
    suggestedSessionDeck,
    isNewCardsFallback,
  };
}

export interface PushWrongWordSrsInput {
  curriculum: HskCurriculum;
  lessonId: number;
  hanzi: string;
}

export interface PushWrongWordsSrsResult {
  nextMap: AdminSrsMap;
  addedCount: number;
  updatedCount: number;
  totalProcessed: number;
}

/**
 * Pushes wrong/missed words (e.g., from the 4 Mini Games) directly into
 * `hanyu_admin_srs_v1` with `nextReviewAt = now` so they appear as due
 * immediately in Admin Pro SRS review.
 */
export function pushWrongWordsToAdminSrs(
  currentMap: AdminSrsMap,
  entries: readonly PushWrongWordSrsInput[],
  now: number = Date.now()
): PushWrongWordsSrsResult {
  const nextMap: AdminSrsMap = { ...currentMap };
  const seenKeys = new Set<string>();
  let addedCount = 0;
  let updatedCount = 0;

  for (const entry of entries) {
    const hanzi = entry.hanzi?.trim();
    if (!hanzi) continue;
    const key = makeSrsCardKey(entry.curriculum, entry.lessonId, hanzi);
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    const prev = nextMap[key];
    const nextEase = prev
      ? Math.max(
          SRS_MIN_EASE_FACTOR,
          Number((prev.easeFactor - 0.15).toFixed(2))
        )
      : SRS_DEFAULT_EASE_FACTOR;

    nextMap[key] = {
      key,
      course: entry.curriculum,
      lessonId: entry.lessonId,
      hanzi,
      interval: 0,
      repetitions: 0,
      easeFactor: nextEase,
      lapses: (prev?.lapses ?? 0) + 1,
      nextReviewAt: now,
      lastReviewedAt: now,
    };

    if (prev) {
      updatedCount += 1;
    } else {
      addedCount += 1;
    }
  }

  return {
    nextMap,
    addedCount,
    updatedCount,
    totalProcessed: seenKeys.size,
  };
}

