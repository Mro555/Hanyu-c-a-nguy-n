import { HskCurriculum } from '../types/lesson';

export interface CurriculumMetadata {
  id: HskCurriculum;
  shortLabel: string;
  fullTitleVn: string;
  cnTitle: string;
  badgeText: string;
  rangeLabel: string;
  lessonCount: number;
  defaultHskLevel: string;
  audioTextFolder: string;
  audioSbtFolder: string;
}

export const CURRICULUM_META: Record<HskCurriculum, CurriculumMetadata> = {
  hsk3: {
    id: 'hsk3',
    shortLabel: 'HSK 3',
    fullTitleVn: 'Giáo trình New HSK 3 (HSK 3.0)',
    cnTitle: '新HSK教程3',
    badgeText: 'NEW HSK 3 (3.0)',
    rangeLabel: 'Bài 1–18',
    lessonCount: 18,
    defaultHskLevel: 'HSK 3',
    audioTextFolder: '/audio/hsk3',
    audioSbtFolder: '/audio/sbt',
  },
  hsk4: {
    id: 'hsk4',
    shortLabel: 'HSK 4',
    fullTitleVn: 'Giáo trình New HSK 4 (HSK 3.0)',
    cnTitle: '新HSK教程4',
    badgeText: 'NEW HSK 4 (3.0)',
    rangeLabel: 'Bài 1–20',
    lessonCount: 20,
    defaultHskLevel: 'HSK 4',
    audioTextFolder: '/audio/hsk4',
    audioSbtFolder: '/audio/sbt-hsk4',
  },
};

export const STORAGE_ACTIVE_CURRICULUM_KEY = 'nhattam_active_curriculum_v1';

export interface CurriculumStorageKeys {
  bookmarks: string;
  customLessons: string;
  homeworkProgress: string;
  vocabNotes: string;
  studySummaryPrefix: string;
  lastLessonId: string;
  slideProgress: string;
}

/**
 * Storage key registry per curriculum.
 * HSK 3 preserves 100% of legacy localStorage keys so existing user data is never lost.
 * HSK 4 uses an isolated `hsk4_` prefix across all persisted domains.
 */
export function getCurriculumStorageKeys(
  curriculum: HskCurriculum
): CurriculumStorageKeys {
  if (curriculum === 'hsk4') {
    return {
      bookmarks: 'hsk4_nhattam_bookmarks_v1',
      customLessons: 'hsk4_nhattam_custom_lessons_v1',
      homeworkProgress: 'hsk4_nhattam_homework_progress_v1',
      vocabNotes: 'hsk4_vocabNotes',
      studySummaryPrefix: 'hsk4_study_summary',
      lastLessonId: 'hsk4_last_lesson_v1',
      slideProgress: 'hsk4_slide_progress_v1',
    };
  }

  return {
    bookmarks: 'nhattam_hsk3_bookmarks_v1',
    customLessons: 'nhattam_hsk3_custom_lessons_v1',
    homeworkProgress: 'nhattam_hsk3_homework_progress_v1',
    vocabNotes: 'vocabNotes',
    studySummaryPrefix: 'hsk3_study_summary',
    lastLessonId: 'nhattam_hsk3_last_lesson_v1',
    slideProgress: 'nhattam_hsk3_slide_progress_v1',
  };
}

/**
 * Resolve persisted curriculum from localStorage (defaults strictly to 'hsk3').
 */
export function resolveInitialCurriculum(saved: string | null): HskCurriculum {
  return saved === 'hsk4' ? 'hsk4' : 'hsk3';
}

/**
 * Resolve persisted last opened lesson id for a curriculum, safely clamped to [1, maxLessonId].
 */
export function resolveSavedLessonId(
  saved: string | null,
  maxLessonId: number
): number {
  if (!saved) return 1;
  const parsed = Number.parseInt(saved, 10);
  if (!Number.isFinite(parsed) || parsed < 1 || parsed > maxLessonId) {
    return 1;
  }
  return parsed;
}

/**
 * Parse per-lesson last slide index map from localStorage JSON.
 */
export function parseSlideProgressMap(raw: string | null): Record<number, number> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean: Record<number, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      const id = Number(k);
      if (Number.isFinite(id) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        clean[id] = Math.floor(v);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

/**
 * Build study summary localStorage key for a given lesson & curriculum.
 * HSK 3 preserves exact legacy format: `hsk3_study_summary_l${lessonId}_v1`.
 */
export function getStudySummaryStorageKey(
  lessonId: number,
  curriculum: HskCurriculum = 'hsk3'
): string {
  const { studySummaryPrefix } = getCurriculumStorageKeys(curriculum);
  return `${studySummaryPrefix}_l${lessonId}_v1`;
}
