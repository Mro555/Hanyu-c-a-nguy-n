import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STORAGE_ADMIN_MOCK_HISTORY_KEY,
  generateMockExamPaper,
  gradeMockExam,
  classifyMockRank,
  loadAdminMockHistory,
  appendAdminMockResult,
  markMockResultPushedToSrs,
  computeAdminSkillAnalytics,
  formatMockDuration,
  MockUserAnswers,
} from './mockTestGenerator';
import { INITIAL_LESSONS } from '../data/index';
import { HSK4_INITIAL_LESSONS } from '../data/hsk4/index';
import { STORAGE_ADMIN_SESSION_KEY, ADMIN_DISPLAY_NAME } from './adminAuthVault';
import { StorageLike } from './userProfileStorage';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    key: (index: number) => Array.from(map.keys())[index] ?? null,
    getItem: (key) => (map.has(key) ? map.get(key)! : null),
    setItem: (key, value) => {
      map.set(key, String(value));
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

function createAdminStorage(): StorageLike {
  return createMemoryStorage({
    [STORAGE_ADMIN_SESSION_KEY]: JSON.stringify({
      active: true,
      role: 'admin',
      displayName: ADMIN_DISPLAY_NAME,
      loggedInAt: Date.now(),
    }),
  });
}

function seededRng(seed = 42): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

test('mockTestGenerator — generates balanced 15-question quick exam & 30-question standard exam from real HSK 3 + HSK 4 data', () => {
  const hsk3Map = INITIAL_LESSONS;
  const hsk4Map = HSK4_INITIAL_LESSONS;

  const quick = generateMockExamPaper(
    hsk3Map,
    hsk4Map,
    { courseScope: 'all', lessonScope: 'all_loaded', mode: 'quick' },
    [],
    [],
    seededRng(101)
  );

  assert.equal(quick.questions.length, 15);
  assert.equal(quick.timeLimitSeconds, 600);

  const countBySkill = quick.questions.reduce<Record<string, number>>((acc, q) => {
    acc[q.skill] = (acc[q.skill] ?? 0) + 1;
    return acc;
  }, {});
  assert.equal(countBySkill.listening, 4);
  assert.equal(countBySkill.vocab, 4);
  assert.equal(countBySkill.grammar, 4);
  assert.equal(countBySkill.reorder, 3);

  // Every choice question has 4 unique options and a valid correctOptionId
  for (const q of quick.questions) {
    if (q.skill === 'reorder') {
      assert.ok(q.segments && q.segments.length >= 4 && q.segments.length <= 6);
      assert.ok(q.correctSentence && q.correctSentence.length >= 6);
      // Shuffled segments must not equal already-solved order
      const shuffledText = q.segments.map((s) => s.text).join('');
      assert.notEqual(shuffledText, q.correctSentence);
    } else {
      assert.equal(q.options?.length, 4);
      assert.ok(q.options?.some((o) => o.id === q.correctOptionId));
      if (q.skill === 'listening') {
        assert.ok(q.audioText && q.audioText.trim().length > 0);
      }
    }
  }

  const standard = generateMockExamPaper(
    hsk3Map,
    hsk4Map,
    { courseScope: 'hsk4', lessonScope: 'all_loaded', mode: 'standard' },
    [],
    [],
    seededRng(202)
  );
  assert.equal(standard.questions.length, 30);
  assert.equal(standard.timeLimitSeconds, 1500);
  assert.ok(standard.questions.every((q) => q.course === 'hsk4'));
});

test('mockTestGenerator — handles narrow custom lesson scope gracefully without crashing or returning fewer questions', () => {
  const hsk3Map = INITIAL_LESSONS;
  const hsk4Map = HSK4_INITIAL_LESSONS;

  const paper = generateMockExamPaper(
    hsk3Map,
    hsk4Map,
    {
      courseScope: 'hsk3',
      lessonScope: 'custom',
      customLessonKeys: ['hsk3_1'],
      mode: 'quick',
    },
    [],
    [],
    seededRng(303)
  );

  assert.equal(paper.questions.length, 15);
  assert.equal(paper.usedFallbackToAllLoaded, false);
  assert.equal(paper.lessonScopeLabel, '1 bài tự chọn');

  // Completed scope with 0 completed lessons falls back cleanly to all loaded
  const fallbackPaper = generateMockExamPaper(
    hsk3Map,
    hsk4Map,
    { courseScope: 'hsk3', lessonScope: 'completed', mode: 'quick' },
    [],
    [],
    seededRng(404)
  );
  assert.equal(fallbackPaper.usedFallbackToAllLoaded, true);
  assert.equal(fallbackPaper.questions.length, 15);
});

test('mockTestGenerator — grades 100-point scale, rank tiers, reorder assembly, and mistake reviews accurately', () => {
  const hsk3Map = INITIAL_LESSONS;
  const hsk4Map = HSK4_INITIAL_LESSONS;

  const paper = generateMockExamPaper(
    hsk3Map,
    hsk4Map,
    { courseScope: 'all', lessonScope: 'all_loaded', mode: 'quick' },
    [],
    [],
    seededRng(505)
  );

  // Answer first 10 questions correctly (including reorder), miss the last 5
  const answers: MockUserAnswers = {};
  paper.questions.forEach((q, idx) => {
    if (idx < 10) {
      if (q.skill === 'reorder') {
        const orderedIds = (q.correctOrderTexts ?? []).map((txt) => {
          const match = q.segments?.find((s) => s.text === txt);
          return match?.id ?? '';
        });
        answers[q.id] = orderedIds;
      } else {
        answers[q.id] = q.correctOptionId ?? 'A';
      }
    } else if (q.skill !== 'reorder') {
      const wrongOpt = q.options?.find((o) => o.id !== q.correctOptionId);
      answers[q.id] = wrongOpt?.id ?? 'A';
    }
  });

  const graded = gradeMockExam(paper, answers, 325);
  assert.equal(graded.totalQuestions, 15);
  assert.equal(graded.correctCount, 10);
  assert.equal(graded.score100, Math.round((10 / 15) * 100)); // 67
  assert.equal(graded.rank, 'pass');
  assert.equal(graded.rankLabelVn, 'Đạt chuẩn');
  assert.equal(graded.durationSeconds, 325);
  assert.equal(graded.reviews.filter((r) => !r.isCorrect).length, 5);
  assert.equal(graded.skillBreakdown.length, 4);

  // Rank boundary checks
  assert.equal(classifyMockRank(90).rank, 'excellent');
  assert.equal(classifyMockRank(89).rank, 'pass');
  assert.equal(classifyMockRank(60).rank, 'pass');
  assert.equal(classifyMockRank(59).rank, 'needs_work');
  assert.equal(formatMockDuration(119), '01:59');
});

test('mockTestGenerator — enforces strict Admin session isolation for hanyu_admin_mock_history_v1', () => {
  const hsk3Map = INITIAL_LESSONS;
  const hsk4Map = HSK4_INITIAL_LESSONS;
  const paper = generateMockExamPaper(
    hsk3Map,
    hsk4Map,
    { courseScope: 'hsk3', lessonScope: 'all_loaded', mode: 'quick' },
    [],
    [],
    seededRng(606)
  );
  const graded = gradeMockExam(paper, {}, 120);

  // Guest storage cannot write or read Admin mock history
  const guestStorage = createMemoryStorage();
  const guestAttempt = appendAdminMockResult(graded, guestStorage, true);
  assert.equal(guestAttempt.length, 0);
  assert.equal(guestStorage.getItem(STORAGE_ADMIN_MOCK_HISTORY_KEY), null);
  assert.deepEqual(loadAdminMockHistory(guestStorage, true), []);

  // Admin storage persists, loads, and updates pushedWrongToSrs flag cleanly
  const adminStorage = createAdminStorage();
  const saved = appendAdminMockResult(graded, adminStorage, true);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].id, graded.id);

  const loaded = loadAdminMockHistory(adminStorage, true);
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].score100, 0);

  const marked = markMockResultPushedToSrs(graded.id, adminStorage, true);
  assert.equal(marked[0].pushedWrongToSrs, true);
});

test('mockTestGenerator — aggregates 4-skill Radar (Mock + SRS + Dictation), 10-exam trend, and weakest-skill recommendation', () => {
  const mockResult = {
    id: 'exam_1',
    createdAt: Date.now() - 3600_000,
    courseScope: 'all' as const,
    courseScopeLabel: 'Tổng hợp HSK 3 + 4',
    lessonScopeLabel: 'Tất cả bài đã nạp',
    mode: 'quick' as const,
    totalQuestions: 15,
    correctCount: 11,
    score100: 73,
    rank: 'pass' as const,
    rankLabelVn: 'Đạt chuẩn',
    durationSeconds: 420,
    timeLimitSeconds: 600,
    skillBreakdown: [
      { skill: 'listening' as const, labelVn: 'Nghe hiểu', labelCn: '听力', correct: 2, total: 4, accuracy: 50 },
      { skill: 'vocab' as const, labelVn: 'Từ vựng', labelCn: '词汇', correct: 4, total: 4, accuracy: 100 },
      { skill: 'grammar' as const, labelVn: 'Ngữ pháp', labelCn: '语法', correct: 3, total: 4, accuracy: 75 },
      { skill: 'reorder' as const, labelVn: 'Sắp xếp câu', labelCn: '阅读/组句', correct: 2, total: 3, accuracy: 67 },
    ],
    reviews: [],
  };

  const srsSummary = {
    totalCards: 100,
    dueCount: 5,
    newCount: 80,
    learningCount: 10,
    masteredCount: 10,
    dueCards: [],
    newCards: [],
    suggestedSessionDeck: [],
    isNewCardsFallback: false,
  };

  const dictationHistory = {
    'hsk3:1:1': {
      curriculum: 'hsk3' as const,
      lessonId: 1,
      textIndex: 1,
      textTitle: '课文一',
      bestAccuracy: 60,
      lastAccuracy: 60,
      completedSentences: 4,
      totalSentences: 4,
      attempts: 1,
      updatedAt: Date.now(),
      sentenceScores: { l1: 60 },
    },
  };

  const analytics = computeAdminSkillAnalytics([mockResult], srsSummary, dictationHistory);

  assert.equal(analytics.totalExams, 1);
  assert.equal(analytics.averageScore, 73);
  assert.equal(analytics.bestScore, 73);
  assert.equal(analytics.trendPoints.length, 1);

  // Listening blends 50% * 0.7 + 60% * 0.3 = 53% (lowest of the 4 axes)
  const listeningAxis = analytics.radarAxes.find((a) => a.skill === 'listening');
  assert.equal(listeningAxis?.score, 53);

  assert.equal(analytics.recommendation.weakestSkill, 'listening');
  assert.equal(analytics.recommendation.actionType, 'dictation');
  assert.match(analytics.recommendation.messageVn, /Nghe hiểu.*53%.*Chép chính tả/);
});
