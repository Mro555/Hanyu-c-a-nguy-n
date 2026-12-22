/**
 * HSK Timed Mock Test Generator, Grading & Skill Analytics Engine — Exclusive Admin Pro (#9).
 *
 * Isolation & Persistence:
 * - History is stored strictly under `hanyu_admin_mock_history_v1` in localStorage.
 * - Guarded by `loadAdminSession()` so guests & regular profiles never read/write Admin mock history.
 * - Generates 100% local, real-data questions across 4 HSK skills:
 *   1. Listening (`listening`) — Web Speech API zh-CN (max 2 plays/question)
 *   2. Vocabulary (`vocab`) — Hanzi <-> Vietnamese meaning/Pinyin + 3 same-level distractors
 *   3. Grammar (`grammar`) — Blanked grammar/focus keywords from real examples & practices
 *   4. Sentence Reorder (`reorder`) — 4–6 shuffled Chinese chunks to assemble in order
 */

import { HskCurriculum, LessonData } from '../types/lesson';
import { segmentChineseText, buildMergedDictionary } from './chinese';
import { BASE_DICTIONARY } from '../data/dictionary';
import { loadAdminSession } from './adminAuthVault';
import { AdminSrsSummary } from './srsEngine';
import { AdminDictationHistoryMap } from './dictationEngine';
import { StorageLike } from './userProfileStorage';

export const STORAGE_ADMIN_MOCK_HISTORY_KEY = 'hanyu_admin_mock_history_v1';
export const MAX_LISTENING_PLAYS = 2;
export const WARNING_TIME_THRESHOLD_SECONDS = 120; // 2 minutes

export type MockCourseScope = 'hsk3' | 'hsk4' | 'all';
export type MockLessonScope = 'completed' | 'all_loaded' | 'custom';
export type MockExamMode = 'quick' | 'standard';
export type MockSkillType = 'listening' | 'vocab' | 'grammar' | 'reorder';
export type MockRankTier = 'excellent' | 'pass' | 'needs_work';
export type SmartRecommendationAction = 'dictation' | 'srs' | 'grammar' | 'text';

export interface MockExamModeSpec {
  mode: MockExamMode;
  labelVn: string;
  questionCount: number;
  durationSeconds: number;
  quotas: Record<MockSkillType, number>;
}

export const MOCK_EXAM_MODE_SPECS: Record<MockExamMode, MockExamModeSpec> = {
  quick: {
    mode: 'quick',
    labelVn: 'Đề nhanh (15 câu — 10 phút)',
    questionCount: 15,
    durationSeconds: 10 * 60,
    quotas: {
      listening: 4,
      vocab: 4,
      grammar: 4,
      reorder: 3,
    },
  },
  standard: {
    mode: 'standard',
    labelVn: 'Đề chuẩn (30 câu — 25 phút)',
    questionCount: 30,
    durationSeconds: 25 * 60,
    quotas: {
      listening: 8,
      vocab: 8,
      grammar: 7,
      reorder: 7,
    },
  },
};

export const MOCK_SKILL_META: Record<
  MockSkillType,
  { labelVn: string; labelCn: string; shortLabelVn: string }
> = {
  listening: {
    labelVn: 'Nghe hiểu',
    labelCn: '听力',
    shortLabelVn: 'Nghe hiểu',
  },
  vocab: {
    labelVn: 'Từ vựng',
    labelCn: '词汇',
    shortLabelVn: 'Từ vựng',
  },
  grammar: {
    labelVn: 'Ngữ pháp',
    labelCn: '语法',
    shortLabelVn: 'Ngữ pháp',
  },
  reorder: {
    labelVn: 'Sắp xếp câu',
    labelCn: '阅读/组句',
    shortLabelVn: 'Sắp xếp/Đọc',
  },
};

export interface MockRelatedVocab {
  course: HskCurriculum;
  lessonId: number;
  hanzi: string;
  pinyin: string;
  pos: string;
  meaning: string;
  hanViet?: string;
  exampleCn?: string;
  examplePinyin?: string;
  exampleVn?: string;
}

export interface MockChoiceOption {
  id: string; // 'A' | 'B' | 'C' | 'D'
  label: string;
  subLabel?: string;
}

export interface MockReorderSegment {
  id: string;
  text: string;
}

export interface MockQuestion {
  id: string;
  index: number; // 1-based
  skill: MockSkillType;
  course: HskCurriculum;
  lessonId: number;
  lessonTitleCn: string;
  promptCn?: string;
  promptVn: string;
  pinyin?: string;
  /** Listening TTS text (zh-CN) */
  audioText?: string;
  /** Choice question fields (listening | vocab | grammar) */
  options?: MockChoiceOption[];
  correctOptionId?: string;
  /** Reorder question fields (reorder) */
  segments?: MockReorderSegment[];
  correctOrderTexts?: string[];
  correctSentence?: string;
  translationVn?: string;
  /** Detailed Vietnamese explanation shown after submission */
  explanationVn: string;
  /** Linked vocabulary item for 1-click push to SRS & Wrong Words */
  relatedVocab?: MockRelatedVocab;
}

export interface MockExamConfig {
  courseScope: MockCourseScope;
  lessonScope: MockLessonScope;
  mode: MockExamMode;
  /** Selected lesson keys (`${course}_${lessonId}`) when lessonScope === 'custom' */
  customLessonKeys?: string[];
}

export interface MockExamPaper {
  id: string;
  createdAt: number;
  config: MockExamConfig;
  courseScopeLabel: string;
  lessonScopeLabel: string;
  usedFallbackToAllLoaded: boolean;
  timeLimitSeconds: number;
  questions: MockQuestion[];
}

export type MockUserAnswers = Record<string, string | string[]>;

export interface MockSkillBreakdown {
  skill: MockSkillType;
  labelVn: string;
  labelCn: string;
  correct: number;
  total: number;
  accuracy: number; // 0..100
}

export interface MockQuestionReview {
  questionId: string;
  index: number;
  skill: MockSkillType;
  course: HskCurriculum;
  lessonId: number;
  promptDisplay: string;
  audioText?: string;
  userAnswerDisplay: string;
  correctAnswerDisplay: string;
  isCorrect: boolean;
  isSkipped: boolean;
  explanationVn: string;
  relatedVocab?: MockRelatedVocab;
}

export interface MockExamResultRecord {
  id: string;
  createdAt: number;
  courseScope: MockCourseScope;
  courseScopeLabel: string;
  lessonScopeLabel: string;
  mode: MockExamMode;
  totalQuestions: number;
  correctCount: number;
  score100: number;
  rank: MockRankTier;
  rankLabelVn: string;
  durationSeconds: number;
  timeLimitSeconds: number;
  skillBreakdown: MockSkillBreakdown[];
  reviews: MockQuestionReview[];
  pushedWrongToSrs?: boolean;
}

export interface SkillRadarAxisData {
  skill: MockSkillType;
  labelVn: string;
  shortLabelVn: string;
  labelCn: string;
  score: number; // 0..100
  hasData: boolean;
  sourceDetail: string;
}

export interface ScoreTrendPoint {
  examId: string;
  indexLabel: string;
  dateLabel: string;
  score100: number;
  mode: MockExamMode;
  courseScopeLabel: string;
}

export interface SmartStudyRecommendation {
  weakestSkill: MockSkillType;
  weakestLabelVn: string;
  weakestScore: number;
  actionType: SmartRecommendationAction;
  actionButtonLabel: string;
  messageVn: string;
  hasRealData: boolean;
}

export interface AdminSkillAnalytics {
  totalExams: number;
  averageScore: number;
  bestScore: number;
  latestScore: number | null;
  radarAxes: SkillRadarAxisData[];
  trendPoints: ScoreTrendPoint[];
  recommendation: SmartStudyRecommendation;
}

export interface ScopedLessonEntry {
  course: HskCurriculum;
  lesson: LessonData;
  key: string; // `${course}_${lesson.id}`
}

const CJK_REGEX = /[\u4e00-\u9fff]/g;
const OPTION_IDS = ['A', 'B', 'C', 'D'] as const;

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function makeMockLessonKey(course: HskCurriculum, lessonId: number): string {
  return `${course}_${lessonId}`;
}

export function countHanziChars(text: string): number {
  return (text.match(CJK_REGEX) ?? []).length;
}

/** Deterministic/injectable Fisher-Yates shuffle */
function shuffleList<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Ensures a shuffled array is not identical to its original order when length >= 2 */
function shuffleNotIdentical<T>(
  items: readonly T[],
  getKey: (item: T) => string,
  rng: () => number = Math.random
): T[] {
  if (items.length < 2) return [...items];
  const origKey = items.map(getKey).join('|');
  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = shuffleList(items, rng);
    if (candidate.map(getKey).join('|') !== origKey) {
      return candidate;
    }
  }
  // Guaranteed non-identity rotation fallback
  return [...items.slice(1), items[0]];
}

export function getLoadedScopedLessons(
  hsk3Map: Record<number, LessonData>,
  hsk4Map: Record<number, LessonData>,
  courseScope: MockCourseScope
): ScopedLessonEntry[] {
  const entries: ScopedLessonEntry[] = [];
  const pushMap = (course: HskCurriculum, map: Record<number, LessonData>) => {
    const sortedIds = Object.keys(map)
      .map(Number)
      .filter((id) => Number.isFinite(id))
      .sort((a, b) => a - b);
    for (const id of sortedIds) {
      const lesson = map[id];
      if (!lesson || !lesson.isFullContent || lesson.vocabulary.length === 0) continue;
      entries.push({
        course,
        lesson,
        key: makeMockLessonKey(course, lesson.id),
      });
    }
  };

  if (courseScope === 'hsk3' || courseScope === 'all') {
    pushMap('hsk3', hsk3Map);
  }
  if (courseScope === 'hsk4' || courseScope === 'all') {
    pushMap('hsk4', hsk4Map);
  }
  return entries;
}

export function resolveSelectedLessons(
  hsk3Map: Record<number, LessonData>,
  hsk4Map: Record<number, LessonData>,
  config: MockExamConfig,
  completedHsk3: number[],
  completedHsk4: number[]
): {
  selected: ScopedLessonEntry[];
  allLoaded: ScopedLessonEntry[];
  usedFallbackToAllLoaded: boolean;
  courseScopeLabel: string;
  lessonScopeLabel: string;
} {
  const allLoaded = getLoadedScopedLessons(hsk3Map, hsk4Map, config.courseScope);
  const courseScopeLabel =
    config.courseScope === 'hsk3'
      ? 'HSK 3'
      : config.courseScope === 'hsk4'
        ? 'HSK 4'
        : 'Tổng hợp HSK 3 + 4';

  if (config.lessonScope === 'completed') {
    const set3 = new Set(completedHsk3);
    const set4 = new Set(completedHsk4);
    const completed = allLoaded.filter((e) =>
      e.course === 'hsk3' ? set3.has(e.lesson.id) : set4.has(e.lesson.id)
    );
    if (completed.length > 0) {
      return {
        selected: completed,
        allLoaded,
        usedFallbackToAllLoaded: false,
        courseScopeLabel,
        lessonScopeLabel: `${completed.length} bài đã hoàn thành`,
      };
    }
    return {
      selected: allLoaded,
      allLoaded,
      usedFallbackToAllLoaded: true,
      courseScopeLabel,
      lessonScopeLabel: `Tất cả ${allLoaded.length} bài đã nạp`,
    };
  }

  if (config.lessonScope === 'custom') {
    const customSet = new Set(config.customLessonKeys ?? []);
    const matched = allLoaded.filter((e) => customSet.has(e.key));
    if (matched.length > 0) {
      return {
        selected: matched,
        allLoaded,
        usedFallbackToAllLoaded: false,
        courseScopeLabel,
        lessonScopeLabel: `${matched.length} bài tự chọn`,
      };
    }
    return {
      selected: allLoaded,
      allLoaded,
      usedFallbackToAllLoaded: true,
      courseScopeLabel,
      lessonScopeLabel: `Tất cả ${allLoaded.length} bài đã nạp`,
    };
  }

  return {
    selected: allLoaded,
    allLoaded,
    usedFallbackToAllLoaded: false,
    courseScopeLabel,
    lessonScopeLabel: `Tất cả ${allLoaded.length} bài đã nạp`,
  };
}

function cleanSentenceForReorder(raw: string): string {
  return raw
    .replace(/\s+/g, '')
    .replace(/[“”"'（）()【】\[\]]/g, '')
    .trim();
}

/**
 * Splits a natural Chinese sentence into 4–6 meaningful phrase chunks for `Sắp xếp câu`.
 * Returns null if the sentence cannot be cleanly chunked into 4..6 segments.
 */
export function buildReorderChunks(
  sentenceCn: string,
  lesson: LessonData
): string[] | null {
  const cleaned = cleanSentenceForReorder(sentenceCn);
  // Strip trailing terminal punctuation for fair ordering; re-display full sentence on review
  const stripped = cleaned.replace(/[。？！?!\.]+$/g, '').trim();
  const hanziLen = countHanziChars(stripped);
  if (hanziLen < 6 || hanziLen > 24) return null;

  const { dict, vocabSet } = buildMergedDictionary(BASE_DICTIONARY, lesson.vocabulary);
  const rawSegs = segmentChineseText(stripped, dict, vocabSet)
    .map((s) => s.text.trim())
    .filter(Boolean);

  // Merge punctuation tokens (like '，' / '、') onto the preceding chunk so no isolated comma tile floats around
  const mergedPunct: string[] = [];
  for (const token of rawSegs) {
    if (/^[，,、；;：:]$/.test(token)) {
      if (mergedPunct.length > 0) {
        mergedPunct[mergedPunct.length - 1] += token;
      }
      continue;
    }
    mergedPunct.push(token);
  }

  let chunks = mergedPunct.filter(Boolean);
  if (chunks.length < 4) {
    // Fallback: split longer chunks into 2-char/1-char pieces if needed to reach 4 chunks
    const expanded: string[] = [];
    for (const c of chunks) {
      if (c.length >= 4 && expanded.length + chunks.length < 5) {
        const mid = Math.ceil(c.length / 2);
        expanded.push(c.slice(0, mid), c.slice(mid));
      } else {
        expanded.push(c);
      }
    }
    chunks = expanded;
  }

  if (chunks.length < 4) return null;

  // Greedily merge shortest adjacent pairs until chunks.length is within [4, 6]
  while (chunks.length > 6) {
    let bestIdx = 0;
    let bestLen = Infinity;
    for (let i = 0; i < chunks.length - 1; i++) {
      // Avoid merging across a comma boundary when possible
      const crossesComma = chunks[i].endsWith('，') || chunks[i].endsWith(',');
      const combinedLen = chunks[i].length + chunks[i + 1].length + (crossesComma ? 10 : 0);
      if (combinedLen < bestLen) {
        bestLen = combinedLen;
        bestIdx = i;
      }
    }
    chunks.splice(bestIdx, 2, chunks[bestIdx] + chunks[bestIdx + 1]);
  }

  if (chunks.length < 4 || chunks.length > 6) return null;
  return chunks;
}

function buildFourChoiceOptions(
  correct: { label: string; subLabel?: string },
  distractorPool: { label: string; subLabel?: string }[],
  rng: () => number
): { options: MockChoiceOption[]; correctOptionId: string } | null {
  const seenLabels = new Set<string>([correct.label.trim().toLowerCase()]);
  const pickedDistractors: { label: string; subLabel?: string }[] = [];

  for (const cand of shuffleList(distractorPool, rng)) {
    const norm = cand.label.trim().toLowerCase();
    if (!norm || seenLabels.has(norm)) continue;
    seenLabels.add(norm);
    pickedDistractors.push(cand);
    if (pickedDistractors.length === 3) break;
  }

  if (pickedDistractors.length < 3) return null;

  const combined = shuffleList(
    [
      { ...correct, isCorrect: true },
      ...pickedDistractors.map((d) => ({ ...d, isCorrect: false })),
    ],
    rng
  );

  let correctOptionId = 'A';
  const options: MockChoiceOption[] = combined.map((item, idx) => {
    const id = OPTION_IDS[idx];
    if (item.isCorrect) correctOptionId = id;
    return {
      id,
      label: item.label,
      subLabel: item.subLabel,
    };
  });

  return { options, correctOptionId };
}

function pickRelatedVocabForSentence(
  sentenceCn: string,
  entry: ScopedLessonEntry
): MockRelatedVocab | undefined {
  const matched =
    entry.lesson.vocabulary.find((v) => v.hanzi.length >= 2 && sentenceCn.includes(v.hanzi)) ??
    entry.lesson.vocabulary.find((v) => sentenceCn.includes(v.hanzi)) ??
    entry.lesson.vocabulary[0];
  if (!matched) return undefined;
  return {
    course: entry.course,
    lessonId: entry.lesson.id,
    hanzi: matched.hanzi,
    pinyin: matched.pinyin,
    pos: matched.pos,
    meaning: matched.meaning,
    hanViet: matched.hanViet,
    exampleCn: matched.examples[0]?.cn,
    examplePinyin: matched.examples[0]?.pinyin,
    exampleVn: matched.examples[0]?.vn,
  };
}

/**
 * Builds candidate question pools for all 4 HSK skills from the selected real lessons
 * (using `allLoaded` for rich distractor pools so even a 1-lesson selection has quality choices).
 */
function buildQuestionPools(
  selected: ScopedLessonEntry[],
  allLoaded: ScopedLessonEntry[],
  rng: () => number
): Record<MockSkillType, Omit<MockQuestion, 'index'>[]> {
  // Global distractor banks from all loaded lessons in the chosen course scope
  const allVocabEntries = allLoaded.flatMap((e) =>
    e.lesson.vocabulary.map((v) => ({
      course: e.course,
      lessonId: e.lesson.id,
      lessonTitleCn: e.lesson.titleCn,
      vocab: v,
    }))
  );

  const allSentenceItems = allLoaded.flatMap((e) => {
    const items: {
      cn: string;
      pinyin: string;
      vn: string;
      entry: ScopedLessonEntry;
    }[] = [];

    for (const txt of e.lesson.texts) {
      for (const line of txt.lines) {
        if (countHanziChars(line.cn) >= 5 && line.vn.trim().length >= 6) {
          items.push({ cn: line.cn.trim(), pinyin: line.pinyin.trim(), vn: line.vn.trim(), entry: e });
        }
      }
    }
    for (const v of e.lesson.vocabulary) {
      for (const ex of v.examples) {
        if (countHanziChars(ex.cn) >= 5 && ex.vn.trim().length >= 6) {
          items.push({ cn: ex.cn.trim(), pinyin: ex.pinyin.trim(), vn: ex.vn.trim(), entry: e });
        }
      }
    }
    for (const g of e.lesson.grammar) {
      for (const ex of g.examples) {
        if (countHanziChars(ex.cn) >= 5 && ex.vn.trim().length >= 6) {
          items.push({ cn: ex.cn.trim(), pinyin: ex.pinyin.trim(), vn: ex.vn.trim(), entry: e });
        }
      }
    }
    return items;
  });

  // 1. LISTENING POOL (Nghe hiểu — 听力)
  const listeningPool: Omit<MockQuestion, 'index'>[] = [];
  const seenListening = new Set<string>();
  const selectedSentences = shuffleList(
    selected.flatMap((e) => {
      const list: { cn: string; pinyin: string; vn: string; entry: ScopedLessonEntry }[] = [];
      for (const txt of e.lesson.texts) {
        for (const line of txt.lines) {
          const len = countHanziChars(line.cn);
          if (len >= 5 && len <= 34 && line.vn.trim().length >= 6) {
            list.push({ cn: line.cn.trim(), pinyin: line.pinyin.trim(), vn: line.vn.trim(), entry: e });
          }
        }
      }
      for (const v of e.lesson.vocabulary) {
        for (const ex of v.examples) {
          const len = countHanziChars(ex.cn);
          if (len >= 5 && len <= 32 && ex.vn.trim().length >= 6) {
            list.push({ cn: ex.cn.trim(), pinyin: ex.pinyin.trim(), vn: ex.vn.trim(), entry: e });
          }
        }
      }
      return list;
    }),
    rng
  );

  for (const item of selectedSentences) {
    if (seenListening.has(item.cn)) continue;
    seenListening.add(item.cn);

    const sameCourseDistractors = allSentenceItems
      .filter((s) => s.cn !== item.cn && s.vn !== item.vn && s.entry.course === item.entry.course)
      .map((s) => ({ label: s.vn }));
    const fallbackDistractors = allSentenceItems
      .filter((s) => s.cn !== item.cn && s.vn !== item.vn)
      .map((s) => ({ label: s.vn }));

    const built = buildFourChoiceOptions(
      { label: item.vn },
      sameCourseDistractors.length >= 3 ? sameCourseDistractors : fallbackDistractors,
      rng
    );
    if (!built) continue;

    listeningPool.push({
      id: `q_listen_${item.entry.course}_${item.entry.lesson.id}_${listeningPool.length + 1}`,
      skill: 'listening',
      course: item.entry.course,
      lessonId: item.entry.lesson.id,
      lessonTitleCn: item.entry.lesson.titleCn,
      promptVn: 'Nghe câu tiếng Trung dưới đây (tối đa 2 lần) và chọn nghĩa tiếng Việt đúng nhất:',
      audioText: item.cn,
      pinyin: item.pinyin,
      options: built.options,
      correctOptionId: built.correctOptionId,
      explanationVn: `Câu gốc: 「${item.cn}」 (${item.pinyin}) → "${item.vn}".`,
      relatedVocab: pickRelatedVocabForSentence(item.cn, item.entry),
    });
  }

  // 2. VOCAB POOL (Từ vựng — 词汇)
  const vocabPool: Omit<MockQuestion, 'index'>[] = [];
  const seenVocab = new Set<string>();
  const selectedVocabs = shuffleList(
    selected.flatMap((e) =>
      e.lesson.vocabulary.map((v) => ({
        course: e.course,
        lessonId: e.lesson.id,
        lessonTitleCn: e.lesson.titleCn,
        vocab: v,
      }))
    ),
    rng
  );

  for (let idx = 0; idx < selectedVocabs.length; idx++) {
    const item = selectedVocabs[idx];
    const vKey = `${item.course}_${item.vocab.hanzi}`;
    if (seenVocab.has(vKey)) continue;
    seenVocab.add(vKey);

    const askMeaning = idx % 2 === 0; // Alternate: Hanzi -> Meaning vs Meaning -> Hanzi+Pinyin
    const sameCourse = allVocabEntries.filter(
      (cand) => cand.vocab.hanzi !== item.vocab.hanzi && cand.course === item.course
    );
    const poolBase = sameCourse.length >= 3 ? sameCourse : allVocabEntries.filter((c) => c.vocab.hanzi !== item.vocab.hanzi);

    const built = askMeaning
      ? buildFourChoiceOptions(
          { label: item.vocab.meaning, subLabel: item.vocab.pos },
          poolBase.map((c) => ({ label: c.vocab.meaning, subLabel: c.vocab.pos })),
          rng
        )
      : buildFourChoiceOptions(
          { label: item.vocab.hanzi, subLabel: item.vocab.pinyin },
          poolBase.map((c) => ({ label: c.vocab.hanzi, subLabel: c.vocab.pinyin })),
          rng
        );

    if (!built) continue;

    vocabPool.push({
      id: `q_vocab_${item.course}_${item.lessonId}_${vocabPool.length + 1}`,
      skill: 'vocab',
      course: item.course,
      lessonId: item.lessonId,
      lessonTitleCn: item.lessonTitleCn,
      promptCn: askMeaning ? item.vocab.hanzi : undefined,
      promptVn: askMeaning
        ? `Chọn nghĩa tiếng Việt đúng nhất của từ 「${item.vocab.hanzi}」:`
        : `Từ tiếng Trung nào có nghĩa là: "${item.vocab.meaning}" (${item.vocab.pos})?`,
      pinyin: askMeaning ? item.vocab.pinyin : undefined,
      options: built.options,
      correctOptionId: built.correctOptionId,
      explanationVn: `${item.vocab.hanzi} (${item.vocab.pinyin}) [${item.vocab.pos}]: ${item.vocab.meaning}${
        item.vocab.hanViet ? ` · Hán Việt: ${item.vocab.hanViet}` : ''
      }.${item.vocab.examples[0] ? ` VD: ${item.vocab.examples[0].cn} (${item.vocab.examples[0].vn})` : ''}`,
      relatedVocab: {
        course: item.course,
        lessonId: item.lessonId,
        hanzi: item.vocab.hanzi,
        pinyin: item.vocab.pinyin,
        pos: item.vocab.pos,
        meaning: item.vocab.meaning,
        hanViet: item.vocab.hanViet,
        exampleCn: item.vocab.examples[0]?.cn,
        examplePinyin: item.vocab.examples[0]?.pinyin,
        exampleVn: item.vocab.examples[0]?.vn,
      },
    });
  }

  // 3. GRAMMAR POOL (Ngữ pháp — 语法)
  const grammarPool: Omit<MockQuestion, 'index'>[] = [];
  const seenGrammar = new Set<string>();

  // 3a. From lesson.fillBlankItems (real textbook fill-in-the-blank!)
  const fillBankAll = Array.from(
    new Set(
      allLoaded.flatMap((e) => [
        ...e.lesson.fillBlankWordBank,
        ...e.lesson.vocabulary.map((v) => v.hanzi),
      ])
    )
  ).filter((w) => w.trim().length > 0);

  for (const entry of shuffleList(selected, rng)) {
    for (const fb of shuffleList(entry.lesson.fillBlankItems, rng)) {
      const sentenceKey = `${fb.before}___${fb.after}`;
      if (seenGrammar.has(sentenceKey) || !fb.answer.trim()) continue;
      seenGrammar.add(sentenceKey);

      const localBank = entry.lesson.fillBlankWordBank.filter((w) => w !== fb.answer);
      const distractorWords = [
        ...localBank.map((w) => ({ label: w })),
        ...fillBankAll.filter((w) => w !== fb.answer && !localBank.includes(w)).map((w) => ({ label: w })),
      ];
      const built = buildFourChoiceOptions({ label: fb.answer }, distractorWords, rng);
      if (!built) continue;

      const matchedVocab = entry.lesson.vocabulary.find((v) => v.hanzi === fb.answer);
      grammarPool.push({
        id: `q_gram_fb_${entry.course}_${entry.lesson.id}_${grammarPool.length + 1}`,
        skill: 'grammar',
        course: entry.course,
        lessonId: entry.lesson.id,
        lessonTitleCn: entry.lesson.titleCn,
        promptCn: `${fb.before} ______ ${fb.after}`.trim(),
        promptVn: `Chọn từ thích hợp nhất điền vào chỗ trống (${fb.vn}):`,
        options: built.options,
        correctOptionId: built.correctOptionId,
        explanationVn: `Đáp án đúng là 「${fb.answer}」 → Câu hoàn chỉnh: ${fb.before}${fb.answer}${fb.after} (${fb.vn}).`,
        relatedVocab: matchedVocab
          ? {
              course: entry.course,
              lessonId: entry.lesson.id,
              hanzi: matchedVocab.hanzi,
              pinyin: matchedVocab.pinyin,
              pos: matchedVocab.pos,
              meaning: matchedVocab.meaning,
              hanViet: matchedVocab.hanViet,
              exampleCn: `${fb.before}${fb.answer}${fb.after}`,
              examplePinyin: fb.pinyin,
              exampleVn: fb.vn,
            }
          : pickRelatedVocabForSentence(`${fb.before}${fb.answer}${fb.after}`, entry),
      });
    }

    // 3b. From lesson.grammar[].examples with highlight keyword
    for (const g of shuffleList(entry.lesson.grammar, rng)) {
      for (const ex of shuffleList(g.examples, rng)) {
        const keyword = ex.highlight?.trim();
        if (!keyword || keyword.length < 1 || !ex.cn.includes(keyword)) continue;
        const blanked = ex.cn.replace(keyword, ' ______ ');
        if (seenGrammar.has(blanked)) continue;
        seenGrammar.add(blanked);

        const distractors = allVocabEntries
          .filter((c) => c.vocab.hanzi !== keyword && c.course === entry.course)
          .map((c) => ({ label: c.vocab.hanzi }));
        const built = buildFourChoiceOptions({ label: keyword }, distractors, rng);
        if (!built) continue;

        grammarPool.push({
          id: `q_gram_ex_${entry.course}_${entry.lesson.id}_${grammarPool.length + 1}`,
          skill: 'grammar',
          course: entry.course,
          lessonId: entry.lesson.id,
          lessonTitleCn: entry.lesson.titleCn,
          promptCn: blanked,
          promptVn: `Chọn từ/cấu trúc đúng điền vào chỗ trống theo ngữ pháp 「${g.titleCn}」 (${ex.vn}):`,
          options: built.options,
          correctOptionId: built.correctOptionId,
          explanationVn: `Ngữ pháp 「${g.titleCn} — ${g.titleVn}」. Câu đúng: ${ex.cn} (${ex.pinyin}) — ${ex.vn}.`,
          relatedVocab: pickRelatedVocabForSentence(ex.cn, entry),
        });
      }
    }

    // 3c. From vocabulary examples where vocab.hanzi is contained in ex.cn (guaranteed abundant pool!)
    for (const v of shuffleList(entry.lesson.vocabulary, rng)) {
      const ex = v.examples.find((e) => e.cn.includes(v.hanzi) && countHanziChars(e.cn) >= 5);
      if (!ex) continue;
      const blanked = ex.cn.replace(v.hanzi, ' ______ ');
      if (seenGrammar.has(blanked)) continue;
      seenGrammar.add(blanked);

      const samePosDistractors = allVocabEntries
        .filter((c) => c.vocab.hanzi !== v.hanzi && c.course === entry.course && c.vocab.pos === v.pos)
        .map((c) => ({ label: c.vocab.hanzi }));
      const sameCourseDistractors = allVocabEntries
        .filter((c) => c.vocab.hanzi !== v.hanzi && c.course === entry.course)
        .map((c) => ({ label: c.vocab.hanzi }));

      const built = buildFourChoiceOptions(
        { label: v.hanzi },
        samePosDistractors.length >= 3 ? samePosDistractors : sameCourseDistractors,
        rng
      );
      if (!built) continue;

      grammarPool.push({
        id: `q_gram_vex_${entry.course}_${entry.lesson.id}_${grammarPool.length + 1}`,
        skill: 'grammar',
        course: entry.course,
        lessonId: entry.lesson.id,
        lessonTitleCn: entry.lesson.titleCn,
        promptCn: blanked,
        promptVn: `Chọn từ thích hợp điền vào chỗ trống (${ex.vn}):`,
        options: built.options,
        correctOptionId: built.correctOptionId,
        explanationVn: `Điền 「${v.hanzi}」 (${v.pinyin} — ${v.meaning}). Câu đầy đủ: ${ex.cn} (${ex.vn}).`,
        relatedVocab: {
          course: entry.course,
          lessonId: entry.lesson.id,
          hanzi: v.hanzi,
          pinyin: v.pinyin,
          pos: v.pos,
          meaning: v.meaning,
          hanViet: v.hanViet,
          exampleCn: ex.cn,
          examplePinyin: ex.pinyin,
          exampleVn: ex.vn,
        },
      });
    }
  }

  // 4. REORDER POOL (Sắp xếp câu — 阅读/组句)
  const reorderPool: Omit<MockQuestion, 'index'>[] = [];
  const seenReorder = new Set<string>();
  const reorderCandidates = shuffleList(
    selected.flatMap((e) => {
      const list: { cn: string; pinyin: string; vn: string; entry: ScopedLessonEntry }[] = [];
      for (const g of e.lesson.grammar) {
        for (const ex of g.examples) {
          list.push({ cn: ex.cn.trim(), pinyin: ex.pinyin.trim(), vn: ex.vn.trim(), entry: e });
        }
      }
      for (const txt of e.lesson.texts) {
        for (const line of txt.lines) {
          list.push({ cn: line.cn.trim(), pinyin: line.pinyin.trim(), vn: line.vn.trim(), entry: e });
        }
      }
      for (const v of e.lesson.vocabulary) {
        for (const ex of v.examples) {
          list.push({ cn: ex.cn.trim(), pinyin: ex.pinyin.trim(), vn: ex.vn.trim(), entry: e });
        }
      }
      return list;
    }),
    rng
  );

  for (const item of reorderCandidates) {
    const cleanKey = cleanSentenceForReorder(item.cn);
    if (seenReorder.has(cleanKey)) continue;
    const chunks = buildReorderChunks(item.cn, item.entry.lesson);
    if (!chunks) continue;
    seenReorder.add(cleanKey);

    const indexedSegments: MockReorderSegment[] = chunks.map((text, idx) => ({
      id: `seg_${idx}`,
      text,
    }));
    const shuffledSegments = shuffleNotIdentical(indexedSegments, (s) => s.text, rng);

    reorderPool.push({
      id: `q_reorder_${item.entry.course}_${item.entry.lesson.id}_${reorderPool.length + 1}`,
      skill: 'reorder',
      course: item.entry.course,
      lessonId: item.entry.lesson.id,
      lessonTitleCn: item.entry.lesson.titleCn,
      promptVn: `Sắp xếp các mảnh từ sau thành câu tiếng Trung hoàn chỉnh (Gợi ý nghĩa: "${item.vn}"):`,
      pinyin: item.pinyin,
      segments: shuffledSegments,
      correctOrderTexts: chunks,
      correctSentence: chunks.join(''),
      translationVn: item.vn,
      explanationVn: `Thứ tự đúng: ${chunks.join(' ')} → 「${item.cn}」 (${item.pinyin}) — ${item.vn}.`,
      relatedVocab: pickRelatedVocabForSentence(item.cn, item.entry),
    });
  }

  return {
    listening: shuffleList(listeningPool, rng),
    vocab: shuffleList(vocabPool, rng),
    grammar: shuffleList(grammarPool, rng),
    reorder: shuffleList(reorderPool, rng),
  };
}

/**
 * Generates a balanced, timed HSK Mock Exam Paper directly from real HSK 3 & HSK 4 lesson data.
 */
export function generateMockExamPaper(
  hsk3Map: Record<number, LessonData>,
  hsk4Map: Record<number, LessonData>,
  config: MockExamConfig,
  completedHsk3: number[] = [],
  completedHsk4: number[] = [],
  rng: () => number = Math.random
): MockExamPaper {
  const spec = MOCK_EXAM_MODE_SPECS[config.mode];
  const resolved = resolveSelectedLessons(
    hsk3Map,
    hsk4Map,
    config,
    completedHsk3,
    completedHsk4
  );

  const pools = buildQuestionPools(resolved.selected, resolved.allLoaded, rng);

  // If a very narrow selection (e.g. 1 small lesson) doesn't have enough questions for a 30-question exam,
  // top up remaining pool items from `allLoaded` in the same course so the exam never crashes or comes up short.
  const skillOrder: MockSkillType[] = ['listening', 'vocab', 'grammar', 'reorder'];
  const selectedIds = new Set<string>();
  const pickedBySkill: Record<MockSkillType, Omit<MockQuestion, 'index'>[]> = {
    listening: [],
    vocab: [],
    grammar: [],
    reorder: [],
  };

  for (const skill of skillOrder) {
    const quota = spec.quotas[skill];
    for (const q of pools[skill]) {
      if (pickedBySkill[skill].length >= quota) break;
      if (selectedIds.has(q.id)) continue;
      selectedIds.add(q.id);
      pickedBySkill[skill].push(q);
    }
  }

  let totalPicked = skillOrder.reduce((sum, s) => sum + pickedBySkill[s].length, 0);
  if (totalPicked < spec.questionCount && resolved.selected.length < resolved.allLoaded.length) {
    const broadPools = buildQuestionPools(resolved.allLoaded, resolved.allLoaded, rng);
    for (const skill of skillOrder) {
      const quota = spec.quotas[skill];
      for (const q of broadPools[skill]) {
        if (pickedBySkill[skill].length >= quota) break;
        const dup = pickedBySkill[skill].some(
          (existing) =>
            (q.audioText && existing.audioText === q.audioText) ||
            (q.promptCn && existing.promptCn === q.promptCn) ||
            (q.correctSentence && existing.correctSentence === q.correctSentence)
        );
        if (dup) continue;
        pickedBySkill[skill].push({ ...q, id: `${q.id}_broad_${pickedBySkill[skill].length}` });
        totalPicked++;
      }
    }
  }

  // Final shortfall redistribution across remaining pool items
  if (totalPicked < spec.questionCount) {
    const leftovers = skillOrder.flatMap((s) =>
      pools[s].filter((q) => !selectedIds.has(q.id))
    );
    for (const q of leftovers) {
      if (totalPicked >= spec.questionCount) break;
      selectedIds.add(q.id);
      pickedBySkill[q.skill].push(q);
      totalPicked++;
    }
  }

  // Order questions cleanly by HSK exam section: Listening -> Vocab -> Grammar -> Reorder
  const orderedRaw = [
    ...pickedBySkill.listening,
    ...pickedBySkill.vocab,
    ...pickedBySkill.grammar,
    ...pickedBySkill.reorder,
  ];

  const questions: MockQuestion[] = orderedRaw.map((q, idx) => ({
    ...q,
    index: idx + 1,
  }));

  const now = Date.now();
  return {
    id: `mock_${now}_${Math.floor(rng() * 10000)}`,
    createdAt: now,
    config,
    courseScopeLabel: resolved.courseScopeLabel,
    lessonScopeLabel: resolved.lessonScopeLabel,
    usedFallbackToAllLoaded: resolved.usedFallbackToAllLoaded,
    timeLimitSeconds: spec.durationSeconds,
    questions,
  };
}

export function classifyMockRank(score100: number): {
  rank: MockRankTier;
  rankLabelVn: string;
} {
  if (score100 >= 90) {
    return { rank: 'excellent', rankLabelVn: 'Xuất sắc' };
  }
  if (score100 >= 60) {
    return { rank: 'pass', rankLabelVn: 'Đạt chuẩn' };
  }
  return { rank: 'needs_work', rankLabelVn: 'Cần ôn thêm' };
}

export function isQuestionAnswered(
  question: MockQuestion,
  answer: string | string[] | undefined
): boolean {
  if (question.skill === 'reorder') {
    const segIds = Array.isArray(answer) ? answer : [];
    return segIds.length === (question.segments?.length ?? 0) && segIds.length > 0;
  }
  return typeof answer === 'string' && answer.trim().length > 0;
}

/**
 * Grades a completed or auto-submitted Mock Exam on a 100-point scale with
 * 4-skill breakdown and detailed mistake review.
 */
export function gradeMockExam(
  paper: MockExamPaper,
  answers: MockUserAnswers,
  durationSeconds: number,
  completedAt: number = Date.now()
): MockExamResultRecord {
  const skillStats: Record<MockSkillType, { correct: number; total: number }> = {
    listening: { correct: 0, total: 0 },
    vocab: { correct: 0, total: 0 },
    grammar: { correct: 0, total: 0 },
    reorder: { correct: 0, total: 0 },
  };

  let correctCount = 0;
  const reviews: MockQuestionReview[] = paper.questions.map((q) => {
    skillStats[q.skill].total += 1;
    const rawAns = answers[q.id];

    if (q.skill === 'reorder') {
      const segIds = Array.isArray(rawAns) ? rawAns : [];
      const segMap = new Map((q.segments ?? []).map((s) => [s.id, s.text]));
      const assembled = segIds.map((id) => segMap.get(id) ?? '').join('');
      const target = q.correctSentence ?? (q.correctOrderTexts ?? []).join('');
      const isSkipped = segIds.length === 0;
      const isCorrect = !isSkipped && assembled === target;
      if (isCorrect) {
        correctCount += 1;
        skillStats[q.skill].correct += 1;
      }

      return {
        questionId: q.id,
        index: q.index,
        skill: q.skill,
        course: q.course,
        lessonId: q.lessonId,
        promptDisplay: q.promptVn,
        userAnswerDisplay: isSkipped ? '(Chưa trả lời)' : assembled,
        correctAnswerDisplay: target,
        isCorrect,
        isSkipped,
        explanationVn: q.explanationVn,
        relatedVocab: q.relatedVocab,
      };
    }

    const chosenId = typeof rawAns === 'string' ? rawAns : '';
    const isSkipped = !chosenId;
    const isCorrect = !isSkipped && chosenId === q.correctOptionId;
    if (isCorrect) {
      correctCount += 1;
      skillStats[q.skill].correct += 1;
    }

    const chosenOpt = q.options?.find((o) => o.id === chosenId);
    const correctOpt = q.options?.find((o) => o.id === q.correctOptionId);

    const formatOpt = (opt?: MockChoiceOption) =>
      opt ? `${opt.id}. ${opt.label}${opt.subLabel ? ` (${opt.subLabel})` : ''}` : '(Chưa trả lời)';

    return {
      questionId: q.id,
      index: q.index,
      skill: q.skill,
      course: q.course,
      lessonId: q.lessonId,
      promptDisplay: q.promptCn ? `${q.promptCn} — ${q.promptVn}` : q.promptVn,
      audioText: q.audioText,
      userAnswerDisplay: isSkipped ? '(Chưa trả lời)' : formatOpt(chosenOpt),
      correctAnswerDisplay: formatOpt(correctOpt),
      isCorrect,
      isSkipped,
      explanationVn: q.explanationVn,
      relatedVocab: q.relatedVocab,
    };
  });

  const totalQuestions = Math.max(1, paper.questions.length);
  const score100 = Math.round((correctCount / totalQuestions) * 100);
  const { rank, rankLabelVn } = classifyMockRank(score100);

  const skillOrder: MockSkillType[] = ['listening', 'vocab', 'grammar', 'reorder'];
  const skillBreakdown: MockSkillBreakdown[] = skillOrder.map((skill) => {
    const st = skillStats[skill];
    const accuracy = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
    return {
      skill,
      labelVn: MOCK_SKILL_META[skill].labelVn,
      labelCn: MOCK_SKILL_META[skill].labelCn,
      correct: st.correct,
      total: st.total,
      accuracy,
    };
  });

  return {
    id: paper.id,
    createdAt: completedAt,
    courseScope: paper.config.courseScope,
    courseScopeLabel: paper.courseScopeLabel,
    lessonScopeLabel: paper.lessonScopeLabel,
    mode: paper.config.mode,
    totalQuestions: paper.questions.length,
    correctCount,
    score100,
    rank,
    rankLabelVn,
    durationSeconds: Math.max(1, Math.min(paper.timeLimitSeconds, Math.round(durationSeconds))),
    timeLimitSeconds: paper.timeLimitSeconds,
    skillBreakdown,
    reviews,
    pushedWrongToSrs: false,
  };
}

export function formatMockDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatMockDateShort(timestamp: number): string {
  const d = new Date(timestamp);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}

export function formatMockDateTime(timestamp: number): string {
  const d = new Date(timestamp);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} · ${hh}:${mi}`;
}

/**
 * Loads Admin's isolated Mock Exam History from `hanyu_admin_mock_history_v1`.
 * Strictly returns `[]` when not authenticated as Admin.
 */
export function loadAdminMockHistory(
  storage: StorageLike | null = getDefaultStorage(),
  requireAdminSession = true
): MockExamResultRecord[] {
  if (requireAdminSession && !loadAdminSession(storage)) {
    return [];
  }
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_ADMIN_MOCK_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as { history?: unknown }).history)
        ? (parsed as { history: unknown[] }).history
        : [];
    return (list as MockExamResultRecord[])
      .filter((r) => r && typeof r.id === 'string' && typeof r.score100 === 'number')
      .sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

/**
 * Saves Admin's Mock Exam History strictly under `hanyu_admin_mock_history_v1`.
 */
export function saveAdminMockHistory(
  history: MockExamResultRecord[],
  storage: StorageLike | null = getDefaultStorage(),
  requireAdminSession = true
): boolean {
  if (requireAdminSession && !loadAdminSession(storage)) {
    return false;
  }
  if (!storage) return false;
  try {
    // Keep most recent 50 exams to stay well within localStorage quota
    const trimmed = [...history].sort((a, b) => b.createdAt - a.createdAt).slice(0, 50);
    storage.setItem(
      STORAGE_ADMIN_MOCK_HISTORY_KEY,
      JSON.stringify({ version: 1, history: trimmed })
    );
    return true;
  } catch {
    return false;
  }
}

export function appendAdminMockResult(
  result: MockExamResultRecord,
  storage: StorageLike | null = getDefaultStorage(),
  requireAdminSession = true
): MockExamResultRecord[] {
  if (requireAdminSession && !loadAdminSession(storage)) {
    return [];
  }
  const existing = loadAdminMockHistory(storage, false);
  const next = [result, ...existing.filter((r) => r.id !== result.id)];
  saveAdminMockHistory(next, storage, false);
  return next;
}

export function markMockResultPushedToSrs(
  examId: string,
  storage: StorageLike | null = getDefaultStorage(),
  requireAdminSession = true
): MockExamResultRecord[] {
  if (requireAdminSession && !loadAdminSession(storage)) {
    return [];
  }
  const existing = loadAdminMockHistory(storage, false);
  const next = existing.map((r) =>
    r.id === examId ? { ...r, pushedWrongToSrs: true } : r
  );
  saveAdminMockHistory(next, storage, false);
  return next;
}

/**
 * Aggregates Admin's comprehensive 4-skill analytics by combining:
 * - Historical Mock Exams (`hanyu_admin_mock_history_v1`)
 * - Flashcard SRS mastery ratio (`AdminSrsSummary`)
 * - Dictation Pro scores (`hanyu_admin_dictation_history_v1`)
 */
export function computeAdminSkillAnalytics(
  history: MockExamResultRecord[],
  srsSummary: AdminSrsSummary | null,
  dictationHistory: AdminDictationHistoryMap
): AdminSkillAnalytics {
  const sortedNewest = [...history].sort((a, b) => b.createdAt - a.createdAt);
  const totalExams = sortedNewest.length;
  const averageScore =
    totalExams > 0
      ? Math.round(sortedNewest.reduce((s, r) => s + r.score100, 0) / totalExams)
      : 0;
  const bestScore =
    totalExams > 0 ? Math.max(...sortedNewest.map((r) => r.score100)) : 0;
  const latestScore = totalExams > 0 ? sortedNewest[0].score100 : null;

  // Aggregate raw correct/total per skill across mock exams
  const mockSkillTotals: Record<MockSkillType, { correct: number; total: number }> = {
    listening: { correct: 0, total: 0 },
    vocab: { correct: 0, total: 0 },
    grammar: { correct: 0, total: 0 },
    reorder: { correct: 0, total: 0 },
  };
  for (const exam of sortedNewest) {
    for (const part of exam.skillBreakdown) {
      if (!mockSkillTotals[part.skill]) continue;
      mockSkillTotals[part.skill].correct += part.correct;
      mockSkillTotals[part.skill].total += part.total;
    }
  }

  // Dictation Pro average score (Listening signal)
  const dictationRecords = Object.values(dictationHistory ?? {});
  const dictationAvg =
    dictationRecords.length > 0
      ? Math.round(
          dictationRecords.reduce((s, r) => s + r.bestAccuracy, 0) /
            dictationRecords.length
        )
      : null;

  // SRS Mastery ratio (Vocabulary signal — among studied cards: mastered + 0.55 * learning)
  let srsVocabScore: number | null = null;
  if (srsSummary) {
    const studied = srsSummary.learningCount + srsSummary.masteredCount;
    if (studied > 0) {
      const weighted =
        ((srsSummary.masteredCount + srsSummary.learningCount * 0.55) / studied) * 100;
      srsVocabScore = Math.max(0, Math.min(100, Math.round(weighted)));
    }
  }

  const computeAxis = (skill: MockSkillType): SkillRadarAxisData => {
    const meta = MOCK_SKILL_META[skill];
    const mockStat = mockSkillTotals[skill];
    const mockPct =
      mockStat.total > 0 ? Math.round((mockStat.correct / mockStat.total) * 100) : null;

    if (skill === 'listening') {
      if (mockPct !== null && dictationAvg !== null) {
        const blended = Math.round(mockPct * 0.7 + dictationAvg * 0.3);
        return {
          skill,
          labelVn: meta.labelVn,
          shortLabelVn: meta.shortLabelVn,
          labelCn: meta.labelCn,
          score: blended,
          hasData: true,
          sourceDetail: `Thi thử ${mockPct}% · Chép chính tả ${dictationAvg}%`,
        };
      }
      if (mockPct !== null) {
        return {
          skill,
          labelVn: meta.labelVn,
          shortLabelVn: meta.shortLabelVn,
          labelCn: meta.labelCn,
          score: mockPct,
          hasData: true,
          sourceDetail: `${mockStat.correct}/${mockStat.total} câu thi thử`,
        };
      }
      if (dictationAvg !== null) {
        return {
          skill,
          labelVn: meta.labelVn,
          shortLabelVn: meta.shortLabelVn,
          labelCn: meta.labelCn,
          score: dictationAvg,
          hasData: true,
          sourceDetail: `Chép chính tả ${dictationAvg}% (${dictationRecords.length} bài)`,
        };
      }
      return {
        skill,
        labelVn: meta.labelVn,
        shortLabelVn: meta.shortLabelVn,
        labelCn: meta.labelCn,
        score: 0,
        hasData: false,
        sourceDetail: 'Chưa có dữ liệu',
      };
    }

    if (skill === 'vocab') {
      if (mockPct !== null && srsVocabScore !== null) {
        const blended = Math.round(mockPct * 0.7 + srsVocabScore * 0.3);
        return {
          skill,
          labelVn: meta.labelVn,
          shortLabelVn: meta.shortLabelVn,
          labelCn: meta.labelCn,
          score: blended,
          hasData: true,
          sourceDetail: `Thi thử ${mockPct}% · SRS ${srsVocabScore}%`,
        };
      }
      if (mockPct !== null) {
        return {
          skill,
          labelVn: meta.labelVn,
          shortLabelVn: meta.shortLabelVn,
          labelCn: meta.labelCn,
          score: mockPct,
          hasData: true,
          sourceDetail: `${mockStat.correct}/${mockStat.total} câu thi thử`,
        };
      }
      if (srsVocabScore !== null) {
        return {
          skill,
          labelVn: meta.labelVn,
          shortLabelVn: meta.shortLabelVn,
          labelCn: meta.labelCn,
          score: srsVocabScore,
          hasData: true,
          sourceDetail: `Độ thuộc Flashcard SRS ${srsVocabScore}%`,
        };
      }
      return {
        skill,
        labelVn: meta.labelVn,
        shortLabelVn: meta.shortLabelVn,
        labelCn: meta.labelCn,
        score: 0,
        hasData: false,
        sourceDetail: 'Chưa có dữ liệu',
      };
    }

    // grammar & reorder
    if (mockPct !== null) {
      return {
        skill,
        labelVn: meta.labelVn,
        shortLabelVn: meta.shortLabelVn,
        labelCn: meta.labelCn,
        score: mockPct,
        hasData: true,
        sourceDetail: `${mockStat.correct}/${mockStat.total} câu thi thử`,
      };
    }
    return {
      skill,
      labelVn: meta.labelVn,
      shortLabelVn: meta.shortLabelVn,
      labelCn: meta.labelCn,
      score: 0,
      hasData: false,
      sourceDetail: 'Chưa có dữ liệu',
    };
  };

  const radarAxes: SkillRadarAxisData[] = [
    computeAxis('listening'),
    computeAxis('vocab'),
    computeAxis('grammar'),
    computeAxis('reorder'),
  ];

  // Last 10 exams ordered oldest -> newest for trend line chart
  const recent10 = sortedNewest.slice(0, 10).reverse();
  const trendPoints: ScoreTrendPoint[] = recent10.map((exam, idx) => ({
    examId: exam.id,
    indexLabel: `#${idx + 1}`,
    dateLabel: formatMockDateShort(exam.createdAt),
    score100: exam.score100,
    mode: exam.mode,
    courseScopeLabel: exam.courseScopeLabel,
  }));

  // Smart recommendation based on weakest active skill
  const activeAxes = radarAxes.filter((a) => a.hasData);
  const weakestAxis =
    activeAxes.length > 0
      ? [...activeAxes].sort((a, b) => a.score - b.score)[0]
      : radarAxes[0];

  const actionMeta: Record<
    MockSkillType,
    { actionType: SmartRecommendationAction; buttonLabel: string; verbPhrase: string }
  > = {
    listening: {
      actionType: 'dictation',
      buttonLabel: 'Luyện ngay Chép chính tả',
      verbPhrase: 'Luyện ngay Chép chính tả',
    },
    vocab: {
      actionType: 'srs',
      buttonLabel: 'Ôn ngay Flashcard SRS',
      verbPhrase: 'Ôn ngay Flashcard SRS',
    },
    grammar: {
      actionType: 'grammar',
      buttonLabel: 'Mở ngay Slide Ngữ pháp',
      verbPhrase: 'Mở ngay Slide Ngữ pháp',
    },
    reorder: {
      actionType: 'text',
      buttonLabel: 'Luyện đọc Bài khóa ngay',
      verbPhrase: 'Luyện đọc Bài khóa ngay',
    },
  };

  const chosenAction = actionMeta[weakestAxis.skill];
  const hasRealData = activeAxes.length > 0;
  const messageVn = hasRealData
    ? `Kỹ năng ${weakestAxis.labelVn} đang thấp nhất (${weakestAxis.score}%) → ${chosenAction.verbPhrase}`
    : 'Hãy hoàn thành 1 đề thi thử đầu tiên để mở khóa biểu đồ Radar 4 kỹ năng và gợi ý ôn tập cá nhân hóa.';

  return {
    totalExams,
    averageScore,
    bestScore,
    latestScore,
    radarAxes,
    trendPoints,
    recommendation: {
      weakestSkill: weakestAxis.skill,
      weakestLabelVn: weakestAxis.labelVn,
      weakestScore: weakestAxis.score,
      actionType: chosenAction.actionType,
      actionButtonLabel: chosenAction.buttonLabel,
      messageVn,
      hasRealData,
    },
  };
}
