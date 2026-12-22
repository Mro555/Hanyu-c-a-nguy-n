import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAllCurriculumFlashcards,
  computeNextSrsState,
  formatSrsIntervalLabel,
  loadAdminSrsMap,
  makeSrsCardKey,
  previewSrsRatingIntervals,
  saveAdminSrsMap,
  SRS_AGAIN_DELAY_MINUTES,
  SRS_DAY_MS,
  SRS_MINUTE_MS,
  STORAGE_ADMIN_SRS_KEY,
  summarizeAdminSrsProgress,
} from './srsEngine';
import { saveAdminSession } from './adminAuthVault';
import { StorageLike } from './userProfileStorage';
import { LessonData } from '../types/lesson';

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
    removeItem(key: string) {
      store.delete(key);
    },
  };
}

function makeMockLesson(id: number, words: string[]): LessonData {
  return {
    id,
    lessonNumberCn: `第${id}课`,
    titleCn: `Bài ${id}`,
    titlePinyin: `Di ${id} ke`,
    titleVn: `Tiêu đề ${id}`,
    isFullContent: true,
    objectives: [],
    warmupMatches: [],
    warmupQuestions: [],
    vocabulary: words.map((hanzi, i) => ({
      stt: i + 1,
      hanzi,
      pinyin: 'cèshì',
      pos: 'n.',
      meaning: `Nghĩa ${hanzi}`,
      textGroup: 1,
      examples: [],
    })),
    grammar: [],
    texts: [],
    fillBlankWordBank: [],
    fillBlankItems: [],
    activities: [],
    cultureEgg: { titleCn: '', titleVn: '', contentVn: '', culturalTips: [] },
  };
}

describe('SM-2 SRS Engine (Admin Pro #4)', () => {
  const baseTime = 1_750_000_000_000;
  const meta = { course: 'hsk3' as const, lessonId: 1, hanzi: '周末' };

  it('produces Anki-calibrated Good progression: 1 ngày -> 3 ngày -> 8 ngày', () => {
    const s1 = computeNextSrsState(undefined, 'good', meta, baseTime);
    assert.equal(s1.key, 'hsk3_1_周末');
    assert.equal(s1.interval, 1);
    assert.equal(s1.repetitions, 1);
    assert.equal(s1.nextReviewAt, baseTime + 1 * SRS_DAY_MS);

    const s2 = computeNextSrsState(s1, 'good', meta, baseTime + 1 * SRS_DAY_MS);
    assert.equal(s2.interval, 3);
    assert.equal(s2.repetitions, 2);

    const s3 = computeNextSrsState(s2, 'good', meta, baseTime + 4 * SRS_DAY_MS);
    // round(3 * 2.5) = 8 days
    assert.equal(s3.interval, 8);
    assert.equal(s3.repetitions, 3);
  });

  it('resets repetitions, increments lapses, and schedules 10 minutes on Again (Quên)', () => {
    const learned = computeNextSrsState(undefined, 'easy', meta, baseTime);
    assert.equal(learned.interval, 4);
    assert.equal(learned.easeFactor, 2.65);

    const lapsed = computeNextSrsState(learned, 'again', meta, baseTime + SRS_DAY_MS);
    assert.equal(lapsed.interval, 0);
    assert.equal(lapsed.repetitions, 0);
    assert.equal(lapsed.lapses, 1);
    assert.equal(
      lapsed.nextReviewAt,
      baseTime + SRS_DAY_MS + SRS_AGAIN_DELAY_MINUTES * SRS_MINUTE_MS
    );
    assert.equal(lapsed.easeFactor, 2.45);
  });

  it('handles Hard & Easy curves and clamps easeFactor >= 1.3', () => {
    const easy1 = computeNextSrsState(undefined, 'easy', meta, baseTime);
    assert.equal(easy1.interval, 4);
    const easy2 = computeNextSrsState(easy1, 'easy', meta, baseTime + 4 * SRS_DAY_MS);
    assert.equal(easy2.interval, 10);

    // Repeated again ratings must never drop easeFactor below 1.3
    let state = easy2;
    for (let i = 0; i < 12; i++) {
      state = computeNextSrsState(state, 'again', meta, baseTime + i * 1000);
    }
    assert.equal(state.easeFactor, 1.3);
    assert.equal(state.lapses, 12);

    const hardFromTen = computeNextSrsState(easy2, 'hard', meta, baseTime);
    assert.equal(hardFromTen.interval, 12);
    assert.equal(hardFromTen.easeFactor, 2.65);
  });

  it('previews accurate Vietnamese interval labels for all 4 buttons', () => {
    const freshPreview = previewSrsRatingIntervals(undefined, meta, baseTime);
    assert.deepEqual(freshPreview, {
      again: '10 phút',
      hard: '1 ngày',
      good: '1 ngày',
      easy: '4 ngày',
    });

    assert.equal(formatSrsIntervalLabel(30, 'good'), '1 tháng');
    assert.equal(formatSrsIntervalLabel(365, 'easy'), '1 năm');
  });

  it('summarizes due / new / learning / mastered counts across both HSK 3 and HSK 4', () => {
    const hsk3 = { 1: makeMockLesson(1, ['周末', '打算']) };
    const hsk4 = { 1: makeMockLesson(1, ['律师', '专业']) };
    const allCards = buildAllCurriculumFlashcards(hsk3, hsk4);
    assert.equal(allCards.length, 4);

    const srsMap = {
      [makeSrsCardKey('hsk3', 1, '周末')]: {
        key: 'hsk3_1_周末',
        course: 'hsk3' as const,
        lessonId: 1,
        hanzi: '周末',
        interval: 1,
        easeFactor: 2.5,
        repetitions: 1,
        nextReviewAt: baseTime - 1000, // due!
        lapses: 1,
        lastReviewedAt: baseTime - SRS_DAY_MS,
      },
      [makeSrsCardKey('hsk4', 1, '律师')]: {
        key: 'hsk4_1_律师',
        course: 'hsk4' as const,
        lessonId: 1,
        hanzi: '律师',
        interval: 21,
        easeFactor: 2.65,
        repetitions: 4,
        nextReviewAt: baseTime - 5000, // due & mastered!
        lapses: 0,
        lastReviewedAt: baseTime - 21 * SRS_DAY_MS,
      },
      [makeSrsCardKey('hsk3', 1, '打算')]: {
        key: 'hsk3_1_打算',
        course: 'hsk3' as const,
        lessonId: 1,
        hanzi: '打算',
        interval: 3,
        easeFactor: 2.5,
        repetitions: 2,
        nextReviewAt: baseTime + 2 * SRS_DAY_MS, // not due yet
        lapses: 0,
        lastReviewedAt: baseTime - SRS_DAY_MS,
      },
    };

    const summary = summarizeAdminSrsProgress(allCards, srsMap, baseTime);
    assert.equal(summary.totalCards, 4);
    assert.equal(summary.dueCount, 2);
    assert.equal(summary.newCount, 1); // 专业
    assert.equal(summary.learningCount, 2); // 周末 + 打算
    assert.equal(summary.masteredCount, 1); // 律师
    assert.equal(summary.isNewCardsFallback, false);
    assert.deepEqual(
      summary.dueCards.map((c) => `${c.curriculum}_${c.hanzi}`),
      ['hsk4_律师', 'hsk3_周末']
    );
  });

  it('strictly isolates hanyu_admin_srs_v1 to authenticated Admin sessions', () => {
    const storage = createMemoryStorage();
    const state = computeNextSrsState(undefined, 'good', meta, baseTime);

    // Without Admin session -> refuse save and return empty map
    assert.equal(saveAdminSrsMap({ [state.key]: state }, storage, true), false);
    assert.equal(storage.getItem(STORAGE_ADMIN_SRS_KEY), null);

    // With Admin session -> save & load succeed
    saveAdminSession(
      { active: true, role: 'admin', displayName: 'A nguyên nè', loggedInAt: baseTime },
      storage
    );
    assert.equal(saveAdminSrsMap({ [state.key]: state }, storage, true), true);
    const loaded = loadAdminSrsMap(storage, true);
    assert.equal(loaded['hsk3_1_周末']?.interval, 1);
  });
});
