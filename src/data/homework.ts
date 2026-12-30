import { HskCurriculum, LessonData, VocabItem } from '../types/lesson';
import { getCurriculumStorageKeys } from '../utils/curriculum';
import {
  AiListeningScriptLine,
  HomeworkAudioMode,
} from '../utils/aiListeningPlayer';
import {
  HSK4_WORKBOOK_HOMEWORK_MAP,
  Hsk4WorkbookHomework,
} from './hsk4/homeworkData';
import {
  SBT_PART1_QUESTION_NUMBERS,
  getHsk3ListeningPart1Data,
  getListeningPart1ItemId,
} from './hsk3ListeningPart1';

export type { Hsk4WorkbookHomework } from './hsk4/homeworkData';
export type {
  AiListeningScriptLine,
  HomeworkAudioMode,
} from '../utils/aiListeningPlayer';
export * from './hsk3ListeningPart1';

export type HomeworkChoiceKey = 'A' | 'B' | 'C' | 'D';
export type SbtThreeChoiceKey = 'A' | 'B' | 'C';
export type SbtMatchKey = 'A' | 'B' | 'C' | 'D' | 'F';

export const SBT_MATCH_KEYS: readonly SbtMatchKey[] = ['A', 'B', 'C', 'D', 'F'] as const;

/* ============================================================================
   TYPE A: NEW HSK 3 (3.0) WORKBOOK 模拟测练 (30 QUESTIONS / LESSON)
   ============================================================================ */

export interface SbtListeningMcqItem {
  num: number;
  id: string;
  options: { key: SbtThreeChoiceKey; textCn: string }[];
}

export interface SbtReadingMatchBankItem {
  key: SbtMatchKey;
  textCn: string;
}

export interface SbtReadingMatchQuestion {
  num: number;
  id: string;
  textCn: string;
  correctKey: SbtMatchKey;
}

export interface SbtReadingFillBankItem {
  key: SbtMatchKey;
  wordCn: string;
}

export interface SbtReadingFillLine {
  speaker?: 'A' | 'B';
  before: string;
  after?: string;
  hasBlank?: boolean;
}

export interface SbtReadingFillQuestion {
  num: number;
  id: string;
  lines: SbtReadingFillLine[];
  correctKey: SbtMatchKey;
}

export interface SbtReadingPassageQuestion {
  num: number;
  id: string;
  questionCn: string;
  options: { key: SbtThreeChoiceKey; textCn: string }[];
  correctKey: SbtThreeChoiceKey;
}

export interface SbtReadingPassageGroup {
  id: string;
  passageCn: string;
  questions: SbtReadingPassageQuestion[];
}

export interface SbtWritingPinyinQuestion {
  num: number;
  id: string;
  before: string;
  pinyin: string;
  after: string;
  answerChar: string;
}

export interface SbtWritingSentenceQuestion {
  num: number;
  id: string;
  keywordCn: string;
  keywordPinyin: string;
  keywordVn: string;
  sampleCn: string;
  samplePinyin: string;
  sampleVn: string;
}

export interface SbtMockHomework {
  kind: 'sbt_mock';
  audioMode?: HomeworkAudioMode;
  lessonId: number;
  titleCn: string;
  titleVn: string;
  audioPrimaryUrl: string;
  audioFallbackUrl: string;
  listening: {
    part1Numbers: readonly [number, number, number];
    part2: SbtListeningMcqItem[];
    part3: SbtListeningMcqItem[];
  };
  reading: {
    part1Bank: SbtReadingMatchBankItem[];
    part1Items: SbtReadingMatchQuestion[];
    part2Bank: SbtReadingFillBankItem[];
    part2Items: SbtReadingFillQuestion[];
    part3Groups: SbtReadingPassageGroup[];
  };
  writing: {
    part1Pinyin: SbtWritingPinyinQuestion[];
    part2Sentences: SbtWritingSentenceQuestion[];
  };
}

/* ============================================================================
   TYPE B: AUTO-GENERATED FALLBACK HOMEWORK (LESSONS 4–18 UNTIL SBT IS LOADED)
   ============================================================================ */

export interface HomeworkTrueFalseQuestion {
  id: string;
  statementCn: string;
  statementPinyin?: string;
  statementVn: string;
  audioScriptCn: string;
  isTrue: boolean;
  explanationVn: string;
}

export interface HomeworkMcqOption {
  key: HomeworkChoiceKey;
  cn: string;
  pinyin?: string;
  vn?: string;
}

export interface HomeworkMcqQuestion {
  id: string;
  questionCn: string;
  questionPinyin?: string;
  questionVn: string;
  audioScriptCn?: string;
  script?: AiListeningScriptLine[];
  questionAudio?: string;
  options: HomeworkMcqOption[];
  correctKey: HomeworkChoiceKey;
  explanationVn: string;
}

export interface HomeworkFillBlankQuestion {
  id: string;
  before: string;
  after: string;
  vn: string;
  answer: string;
  explanationVn: string;
}

export interface HomeworkReorderQuestion {
  id: string;
  /** Scrambled phrase chunks shown to learner */
  tokens: string[];
  /** Canonical ordered chunks */
  answerTokens: string[];
  /** Full canonical Chinese sentence (with punctuation) */
  answerCn: string;
  vn: string;
  explanationVn: string;
}

export interface HomeworkGrammarMcqQuestion {
  id: string;
  promptCn: string;
  promptVn: string;
  options: { key: HomeworkChoiceKey; text: string }[];
  correctKey: HomeworkChoiceKey;
  explanationVn: string;
}

export interface GeneratedLessonHomework {
  kind: 'generated';
  curriculum?: HskCurriculum;
  audioMode?: HomeworkAudioMode;
  lessonId: number;
  titleCn: string;
  titleVn: string;
  audioPrimaryUrl: string;
  audioFallbackUrl: string;
  listening: {
    trueFalse: HomeworkTrueFalseQuestion[];
    mcq: HomeworkMcqQuestion[];
  };
  readingWriting: {
    fillBlankWordBank: string[];
    fillBlanks: HomeworkFillBlankQuestion[];
    reorder: HomeworkReorderQuestion[];
    grammarMcq: HomeworkGrammarMcqQuestion[];
  };
}

export type LessonHomework =
  | SbtMockHomework
  | GeneratedLessonHomework
  | Hsk4WorkbookHomework;

/* ============================================================================
   RESPONSES, PROGRESS, GRADING & PERSISTENCE
   ============================================================================ */

export interface HomeworkResponses {
  // SBT 30-question 模拟测练 answers (HSK 3)
  sbtListening: Record<number, HomeworkChoiceKey>;
  sbtReadingMatch: Record<number, SbtMatchKey>;
  sbtReadingFill: Record<number, SbtMatchKey>;
  sbtReadingMcq: Record<number, SbtThreeChoiceKey>;
  sbtWritingPinyin: Record<number, string>;
  sbtWritingSentence: Record<number, string>;
  // HSK 4 Workbook (AI Listening + Reading + Writing) answers
  hsk4Listening: Record<string, HomeworkChoiceKey>;
  hsk4Reading: Record<string, HomeworkChoiceKey>;
  hsk4Writing: Record<string, string>;
  // Fallback generated homework answers
  trueFalse: Record<string, boolean>;
  listeningMcq: Record<string, HomeworkChoiceKey>;
  fillBlank: Record<string, string>;
  reorder: Record<string, number[]>;
  grammarMcq: Record<string, HomeworkChoiceKey>;
}

export interface HomeworkItemGrade {
  answered: boolean;
  correct: boolean;
}

export interface HomeworkGradeResult {
  correct: number;
  total: number;
  percentage: number;
  listeningCorrect: number;
  listeningTotal: number;
  readingCorrect: number;
  readingTotal: number;
  writingCorrect: number;
  writingTotal: number;
  itemResults: Record<string, HomeworkItemGrade>;
}

export interface HomeworkLessonProgress {
  lessonId: number;
  bestCorrect: number;
  total: number;
  bestPercentage: number;
  lastCorrect: number;
  attempts: number;
  completedAt: number;
}

export const STORAGE_HOMEWORK_PROGRESS_KEY = 'nhattam_hsk3_homework_progress_v1';

export const SBT_PLAYBACK_SPEEDS = [0.75, 1.0, 1.25] as const;

/**
 * Derive official SBT workbook audio URLs for a given lessonId & curriculum.
 * HSK 3: Primary /audio/sbt/${encodeURIComponent(`第${lessonId}课.mp3`)}, Fallback /audio/sbt/sbt-${lessonId}.mp3
 * HSK 4: Primary /audio/sbt-hsk4/${encodeURIComponent(`第${lessonId}课.mp3`)}, Fallback /audio/sbt-hsk4/sbt-${lessonId}.mp3
 */
export function getSbtAudioUrls(
  lessonId: number,
  curriculum: HskCurriculum = 'hsk3'
): {
  primary: string;
  fallback: string;
} {
  const safeId = Math.max(1, Math.floor(lessonId));
  const folder = curriculum === 'hsk4' ? 'sbt-hsk4' : 'sbt';
  return {
    primary: `/audio/${folder}/${encodeURIComponent(`第${safeId}课.mp3`)}`,
    fallback: `/audio/${folder}/sbt-${safeId}.mp3`,
  };
}

export function createEmptyHomeworkResponses(): HomeworkResponses {
  return {
    sbtListening: {},
    sbtReadingMatch: {},
    sbtReadingFill: {},
    sbtReadingMcq: {},
    sbtWritingPinyin: {},
    sbtWritingSentence: {},
    hsk4Listening: {},
    hsk4Reading: {},
    hsk4Writing: {},
    trueFalse: {},
    listeningMcq: {},
    fillBlank: {},
    reorder: {},
    grammarMcq: {},
  };
}

/**
 * Normalize Chinese text by removing punctuation and spaces for comparison.
 */
export function normalizeChineseForCompare(text: string): string {
  return text
    .replace(/[\s，。？！、：；“”"'（）()《》…,.?!:;—\-]/g, '')
    .trim();
}

/**
 * Count total questions and answered questions per tab.
 */
export function countHomeworkProgress(
  homework: LessonHomework,
  responses: HomeworkResponses
): {
  listeningAnswered: number;
  listeningTotal: number;
  readingAnswered: number;
  readingTotal: number;
  writingAnswered: number;
  writingTotal: number;
  autoGradedAnswered: number;
  autoGradedTotal: number;
  totalAnswered: number;
  totalQuestions: number;
} {
  if (homework.kind === 'sbt_mock') {
    const listeningNums = [
      ...homework.listening.part1Numbers,
      ...homework.listening.part2.map((q) => q.num),
      ...homework.listening.part3.map((q) => q.num),
    ];
    const listeningTotal = listeningNums.length; // 10
    const listeningAnswered = listeningNums.filter((n) =>
      Boolean(responses.sbtListening[n])
    ).length;

    const part3Questions = homework.reading.part3Groups.flatMap(
      (g) => g.questions
    );
    const readingTotal =
      homework.reading.part1Items.length +
      homework.reading.part2Items.length +
      part3Questions.length; // 14

    const readingAnswered =
      homework.reading.part1Items.filter((q) =>
        Boolean(responses.sbtReadingMatch[q.num])
      ).length +
      homework.reading.part2Items.filter((q) =>
        Boolean(responses.sbtReadingFill[q.num])
      ).length +
      part3Questions.filter((q) => Boolean(responses.sbtReadingMcq[q.num]))
        .length;

    const writingPinyinAnswered = homework.writing.part1Pinyin.filter((q) =>
      Boolean((responses.sbtWritingPinyin[q.num] ?? '').trim())
    ).length;
    const writingSentenceAnswered = homework.writing.part2Sentences.filter((q) =>
      Boolean((responses.sbtWritingSentence[q.num] ?? '').trim())
    ).length;
    const writingTotal =
      homework.writing.part1Pinyin.length +
      homework.writing.part2Sentences.length; // 6
    const writingAnswered = writingPinyinAnswered + writingSentenceAnswered;

    const part1Data = getHsk3ListeningPart1Data(homework.lessonId);
    const part1Total = part1Data ? SBT_PART1_QUESTION_NUMBERS.length : 0;
    const part1Answered = part1Data
      ? SBT_PART1_QUESTION_NUMBERS.filter((n) =>
          Boolean(responses.sbtListening[n])
        ).length
      : 0;

    const autoGradedTotal =
      part1Total + readingTotal + homework.writing.part1Pinyin.length; // 20 (Câu 1–3 & 11–27)
    const autoGradedAnswered =
      part1Answered + readingAnswered + writingPinyinAnswered;

    return {
      listeningAnswered,
      listeningTotal,
      readingAnswered,
      readingTotal,
      writingAnswered,
      writingTotal,
      autoGradedAnswered,
      autoGradedTotal,
      totalAnswered: listeningAnswered + readingAnswered + writingAnswered,
      totalQuestions: listeningTotal + readingTotal + writingTotal,
    };
  }

  if (homework.kind === 'hsk4_workbook') {
    const listeningTotal = homework.listening.length;
    const listeningAnswered = homework.listening.filter((q) =>
      Boolean(responses.hsk4Listening[q.id])
    ).length;

    const readingTotal = homework.reading.length;
    const readingAnswered = homework.reading.filter((q) =>
      Boolean(responses.hsk4Reading[q.id])
    ).length;

    const writingTotal = homework.writing.length;
    const writingAnswered = homework.writing.filter((q) =>
      Boolean((responses.hsk4Writing[q.id] ?? '').trim())
    ).length;

    const autoGradedTotal = listeningTotal + readingTotal;
    const autoGradedAnswered = listeningAnswered + readingAnswered;

    return {
      listeningAnswered,
      listeningTotal,
      readingAnswered,
      readingTotal,
      writingAnswered,
      writingTotal,
      autoGradedAnswered,
      autoGradedTotal,
      totalAnswered: listeningAnswered + readingAnswered + writingAnswered,
      totalQuestions: listeningTotal + readingTotal + writingTotal,
    };
  }

  const isHsk3Generated =
    homework.curriculum !== 'hsk4' && homework.audioMode !== 'ai';
  const genPart1Data = isHsk3Generated
    ? getHsk3ListeningPart1Data(homework.lessonId)
    : null;
  const genPart1Total = genPart1Data ? SBT_PART1_QUESTION_NUMBERS.length : 0;
  const genPart1Answered = genPart1Data
    ? SBT_PART1_QUESTION_NUMBERS.filter((n) =>
        Boolean(responses.sbtListening[n])
      ).length
    : 0;

  const listeningTotal =
    genPart1Total +
    homework.listening.trueFalse.length +
    homework.listening.mcq.length;
  const listeningAnswered =
    genPart1Answered +
    homework.listening.trueFalse.filter(
      (q) => typeof responses.trueFalse[q.id] === 'boolean'
    ).length +
    homework.listening.mcq.filter((q) => Boolean(responses.listeningMcq[q.id]))
      .length;

  const readingTotal =
    homework.readingWriting.fillBlanks.length +
    homework.readingWriting.reorder.length +
    homework.readingWriting.grammarMcq.length;

  const readingAnswered =
    homework.readingWriting.fillBlanks.filter((q) =>
      Boolean(responses.fillBlank[q.id]?.trim())
    ).length +
    homework.readingWriting.reorder.filter(
      (q) => (responses.reorder[q.id]?.length ?? 0) === q.tokens.length
    ).length +
    homework.readingWriting.grammarMcq.filter((q) =>
      Boolean(responses.grammarMcq[q.id])
    ).length;

  const totalAnswered = listeningAnswered + readingAnswered;
  const totalQuestions = listeningTotal + readingTotal;

  return {
    listeningAnswered,
    listeningTotal,
    readingAnswered,
    readingTotal,
    writingAnswered: 0,
    writingTotal: 0,
    autoGradedAnswered: totalAnswered,
    autoGradedTotal: totalQuestions,
    totalAnswered,
    totalQuestions,
  };
}

/**
 * Grade all auto-gradable homework sections deterministically.
 * - For `sbt_mock`: auto-grades all 17 canonical-key items (Questions 11–27: Reading 11–24 + Pinyin Writing 25–27).
 * - For `generated`: auto-grades all Listening + Reading/Writing items.
 */
export function gradeHomework(
  homework: LessonHomework,
  responses: HomeworkResponses
): HomeworkGradeResult {
  const itemResults: Record<string, HomeworkItemGrade> = {};

  if (homework.kind === 'sbt_mock') {
    let listeningCorrect = 0;
    let readingCorrect = 0;
    let writingCorrect = 0;

    const part1Data = getHsk3ListeningPart1Data(homework.lessonId);
    if (part1Data) {
      for (const num of SBT_PART1_QUESTION_NUMBERS) {
        const val = responses.sbtListening[num];
        const answered = Boolean(val);
        const correct = answered && val === part1Data.answers[num];
        itemResults[getListeningPart1ItemId(homework.lessonId, num)] = {
          answered,
          correct,
        };
        if (correct) listeningCorrect += 1;
      }
    }

    for (const q of homework.reading.part1Items) {
      const val = responses.sbtReadingMatch[q.num];
      const answered = Boolean(val);
      const correct = answered && val === q.correctKey;
      itemResults[q.id] = { answered, correct };
      if (correct) readingCorrect += 1;
    }

    for (const q of homework.reading.part2Items) {
      const val = responses.sbtReadingFill[q.num];
      const answered = Boolean(val);
      const correct = answered && val === q.correctKey;
      itemResults[q.id] = { answered, correct };
      if (correct) readingCorrect += 1;
    }

    const part3Questions = homework.reading.part3Groups.flatMap(
      (g) => g.questions
    );
    for (const q of part3Questions) {
      const val = responses.sbtReadingMcq[q.num];
      const answered = Boolean(val);
      const correct = answered && val === q.correctKey;
      itemResults[q.id] = { answered, correct };
      if (correct) readingCorrect += 1;
    }

    for (const q of homework.writing.part1Pinyin) {
      const raw = (responses.sbtWritingPinyin[q.num] ?? '').trim();
      const answered = raw.length > 0;
      const correct =
        answered &&
        normalizeChineseForCompare(raw) ===
          normalizeChineseForCompare(q.answerChar);
      itemResults[q.id] = { answered, correct };
      if (correct) writingCorrect += 1;
    }

    const listeningTotal = part1Data ? SBT_PART1_QUESTION_NUMBERS.length : 0; // 3 (Câu 1–3)
    const readingTotal =
      homework.reading.part1Items.length +
      homework.reading.part2Items.length +
      part3Questions.length; // 14
    const writingTotal = homework.writing.part1Pinyin.length; // 3
    const total = listeningTotal + readingTotal + writingTotal; // 20
    const correct = listeningCorrect + readingCorrect + writingCorrect;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    return {
      correct,
      total,
      percentage,
      listeningCorrect,
      listeningTotal,
      readingCorrect,
      readingTotal,
      writingCorrect,
      writingTotal,
      itemResults,
    };
  }

  if (homework.kind === 'hsk4_workbook') {
    let listeningCorrect = 0;
    let readingCorrect = 0;

    for (const q of homework.listening) {
      const val = responses.hsk4Listening[q.id];
      const answered = Boolean(val);
      const correct = answered && val === q.correctKey;
      itemResults[q.id] = { answered, correct };
      if (correct) listeningCorrect += 1;
    }

    for (const q of homework.reading) {
      const val = responses.hsk4Reading[q.id];
      const answered = Boolean(val);
      const correct = answered && val === q.correctKey;
      itemResults[q.id] = { answered, correct };
      if (correct) readingCorrect += 1;
    }

    const listeningTotal = homework.listening.length;
    const readingTotal = homework.reading.length;
    const total = listeningTotal + readingTotal;
    const correct = listeningCorrect + readingCorrect;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    return {
      correct,
      total,
      percentage,
      listeningCorrect,
      listeningTotal,
      readingCorrect,
      readingTotal,
      writingCorrect: 0,
      writingTotal: homework.writing.length,
      itemResults,
    };
  }

  let listeningCorrect = 0;
  let readingCorrect = 0;

  const isHsk3Generated =
    homework.curriculum !== 'hsk4' && homework.audioMode !== 'ai';
  const genPart1Data = isHsk3Generated
    ? getHsk3ListeningPart1Data(homework.lessonId)
    : null;
  if (genPart1Data) {
    for (const num of SBT_PART1_QUESTION_NUMBERS) {
      const val = responses.sbtListening[num];
      const answered = Boolean(val);
      const correct = answered && val === genPart1Data.answers[num];
      itemResults[getListeningPart1ItemId(homework.lessonId, num)] = {
        answered,
        correct,
      };
      if (correct) listeningCorrect += 1;
    }
  }

  for (const q of homework.listening.trueFalse) {
    const val = responses.trueFalse[q.id];
    const answered = typeof val === 'boolean';
    const correct = answered && val === q.isTrue;
    itemResults[q.id] = { answered, correct };
    if (correct) listeningCorrect += 1;
  }

  for (const q of homework.listening.mcq) {
    const val = responses.listeningMcq[q.id];
    const answered = Boolean(val);
    const correct = answered && val === q.correctKey;
    itemResults[q.id] = { answered, correct };
    if (correct) listeningCorrect += 1;
  }

  for (const q of homework.readingWriting.fillBlanks) {
    const val = (responses.fillBlank[q.id] ?? '').trim();
    const answered = val.length > 0;
    const correct = answered && val === q.answer.trim();
    itemResults[q.id] = { answered, correct };
    if (correct) readingCorrect += 1;
  }

  for (const q of homework.readingWriting.reorder) {
    const selectedIndices = responses.reorder[q.id] ?? [];
    const answered = selectedIndices.length > 0;
    const assembled = selectedIndices
      .map((idx) => q.tokens[idx] ?? '')
      .join('');
    const correct =
      selectedIndices.length === q.tokens.length &&
      normalizeChineseForCompare(assembled) ===
        normalizeChineseForCompare(q.answerCn);
    itemResults[q.id] = { answered, correct };
    if (correct) readingCorrect += 1;
  }

  for (const q of homework.readingWriting.grammarMcq) {
    const val = responses.grammarMcq[q.id];
    const answered = Boolean(val);
    const correct = answered && val === q.correctKey;
    itemResults[q.id] = { answered, correct };
    if (correct) readingCorrect += 1;
  }

  const genPart1Total = genPart1Data ? SBT_PART1_QUESTION_NUMBERS.length : 0;
  const listeningTotal =
    genPart1Total +
    homework.listening.trueFalse.length +
    homework.listening.mcq.length;
  const readingTotal =
    homework.readingWriting.fillBlanks.length +
    homework.readingWriting.reorder.length +
    homework.readingWriting.grammarMcq.length;

  const total = listeningTotal + readingTotal;
  const correct = listeningCorrect + readingCorrect;
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    correct,
    total,
    percentage,
    listeningCorrect,
    listeningTotal,
    readingCorrect,
    readingTotal,
    writingCorrect: 0,
    writingTotal: 0,
    itemResults,
  };
}

/**
 * Pure update helper for persisted per-lesson homework best score map.
 */
export function updateHomeworkProgressMap(
  currentMap: Record<number, HomeworkLessonProgress>,
  lessonId: number,
  grade: HomeworkGradeResult,
  now = Date.now()
): Record<number, HomeworkLessonProgress> {
  const prev = currentMap[lessonId];
  const schemaChanged = Boolean(prev && prev.total !== grade.total);
  const isNewBest =
    !prev ||
    schemaChanged ||
    grade.percentage > prev.bestPercentage ||
    (grade.percentage === prev.bestPercentage && grade.correct > prev.bestCorrect);

  const nextEntry: HomeworkLessonProgress = {
    lessonId,
    bestCorrect: isNewBest ? grade.correct : prev.bestCorrect,
    total: grade.total,
    bestPercentage: isNewBest ? grade.percentage : prev.bestPercentage,
    lastCorrect: grade.correct,
    attempts: (prev?.attempts ?? 0) + 1,
    completedAt: now,
  };

  return {
    ...currentMap,
    [lessonId]: nextEntry,
  };
}

export function loadHomeworkProgressMap(
  curriculum: HskCurriculum = 'hsk3'
): Record<number, HomeworkLessonProgress> {
  if (typeof window === 'undefined') return {};
  try {
    const storageKey = getCurriculumStorageKeys(curriculum).homeworkProgress;
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, HomeworkLessonProgress>;
    const normalized: Record<number, HomeworkLessonProgress> = {};
    for (const [k, v] of Object.entries(parsed)) {
      const id = Number(k);
      if (Number.isFinite(id) && v && typeof v.bestCorrect === 'number') {
        normalized[id] = v;
      }
    }
    return normalized;
  } catch {
    return {};
  }
}

export function saveHomeworkProgressMap(
  map: Record<number, HomeworkLessonProgress>,
  curriculum: HskCurriculum = 'hsk3'
): void {
  if (typeof window === 'undefined') return;
  try {
    const storageKey = getCurriculumStorageKeys(curriculum).homeworkProgress;
    window.localStorage.setItem(storageKey, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

/* ============================================================================
   OFFICIAL NEW HSK 3 (3.0) WORKBOOK 模拟测练 (30 QUESTIONS / LESSON)
   Lessons 1, 2, 3 verbatim from Sách Bài Tập New HSK 3 (3.0)
   ============================================================================ */

function buildSbtAudioFields(lessonId: number) {
  const urls = getSbtAudioUrls(lessonId);
  return {
    audioPrimaryUrl: urls.primary,
    audioFallbackUrl: urls.fallback,
  };
}

export const CUSTOM_HOMEWORK_MAP: Partial<Record<number, LessonHomework>> = {
  /* ------------------------------ BÀI 1 ------------------------------ */
  1: {
    kind: 'sbt_mock',
    lessonId: 1,
    titleCn: '第一课 · 模拟测练',
    titleVn: 'Bài 1 · Đề luyện Sách Bài Tập (30 câu)',
    ...buildSbtAudioFields(1),
    listening: {
      part1Numbers: [1, 2, 3],
      part2: [
        {
          num: 4,
          id: 'sbt1-q4',
          options: [
            { key: 'A', textCn: '买箱子' },
            { key: 'B', textCn: '找箱子' },
            { key: 'C', textCn: '拿箱子' },
          ],
        },
        {
          num: 5,
          id: 'sbt1-q5',
          options: [
            { key: 'A', textCn: '男孩儿' },
            { key: 'B', textCn: '女孩儿' },
            { key: 'C', textCn: '最高的人' },
          ],
        },
        {
          num: 6,
          id: 'sbt1-q6',
          options: [
            { key: 'A', textCn: '接人' },
            { key: 'B', textCn: '画画' },
            { key: 'C', textCn: '等行李' },
          ],
        },
      ],
      part3: [
        {
          num: 7,
          id: 'sbt1-q7',
          options: [
            { key: 'A', textCn: '去考试' },
            { key: 'B', textCn: '去国外' },
            { key: 'C', textCn: '接朋友' },
          ],
        },
        {
          num: 8,
          id: 'sbt1-q8',
          options: [
            { key: 'A', textCn: '一个' },
            { key: 'B', textCn: '两个' },
            { key: 'C', textCn: '三个' },
          ],
        },
        {
          num: 9,
          id: 'sbt1-q9',
          options: [
            { key: 'A', textCn: '看照片' },
            { key: 'B', textCn: '坐公交车' },
            { key: 'C', textCn: '接新老师' },
          ],
        },
        {
          num: 10,
          id: 'sbt1-q10',
          options: [
            { key: 'A', textCn: '比照片上瘦' },
            { key: 'B', textCn: '比照片上年轻' },
            { key: 'C', textCn: '头发比照片上短' },
          ],
        },
      ],
    },
    reading: {
      part1Bank: [
        { key: 'A', textCn: '我们身高都是一米七，但是她比我瘦。' },
        { key: 'B', textCn: '别着急，我去服务台问问，会找到的。' },
        { key: 'C', textCn: '左边第二个。他跟我长得不像。' },
        { key: 'D', textCn: '那是我妹妹，我带她来的。' },
        { key: 'F', textCn: '不客气，我可以看一下您的护照吗？' },
      ],
      part1Items: [
        { num: 11, id: 'sbt1-q11', textCn: '那是谁？我怎么没有见过她？', correctKey: 'D' },
        { num: 12, id: 'sbt1-q12', textCn: '照片上哪个是你哥哥？我没找到。', correctKey: 'C' },
        { num: 13, id: 'sbt1-q13', textCn: '谢谢您，这就是我的箱子。', correctKey: 'F' },
        { num: 14, id: 'sbt1-q14', textCn: '她看起来好像比你高一些。', correctKey: 'A' },
        { num: 15, id: 'sbt1-q15', textCn: '我的箱子不见了，里面有很多重要的东西。', correctKey: 'B' },
      ],
      part2Bank: [
        { key: 'A', wordCn: '像' },
        { key: 'B', wordCn: '以为' },
        { key: 'C', wordCn: '重要' },
        { key: 'D', wordCn: '帮助' },
        { key: 'F', wordCn: '应该' },
      ],
      part2Items: [
        {
          num: 16,
          id: 'sbt1-q16',
          lines: [
            {
              before: '我的手机在国外不能用，你有',
              after: '的事情可以给我妈妈打电话。',
              hasBlank: true,
            },
          ],
          correctKey: 'C',
        },
        {
          num: 17,
          id: 'sbt1-q17',
          lines: [
            {
              before: '箱子就放在这里吧，谢谢你们的',
              after: '。',
              hasBlank: true,
            },
          ],
          correctKey: 'D',
        },
        {
          num: 18,
          id: 'sbt1-q18',
          lines: [
            {
              before: '别着急，你的箱子',
              after: '可以找到。',
              hasBlank: true,
            },
          ],
          correctKey: 'F',
        },
        {
          num: 19,
          id: 'sbt1-q19',
          lines: [
            {
              speaker: 'A',
              before: '这是我爱人的弟弟，叫刘东，在电脑公司工作。',
            },
            {
              speaker: 'B',
              before: '他们长得很',
              after: '。',
              hasBlank: true,
            },
          ],
          correctKey: 'A',
        },
        {
          num: 20,
          id: 'sbt1-q20',
          lines: [
            { speaker: 'A', before: '你怎么这么高兴？' },
            {
              speaker: 'B',
              before: '我',
              after: '钱包丢了，但是在书包里找到了。',
              hasBlank: true,
            },
          ],
          correctKey: 'B',
        },
      ],
      part3Groups: [
        {
          id: 'sbt1-p3-g1',
          passageCn:
            '照片上的人个子不高，穿着一件红色的上衣，头发很长也很黑。我好像在哪儿见过她。',
          questions: [
            {
              num: 21,
              id: 'sbt1-q21',
              questionCn: '照片上的人：',
              options: [
                { key: 'A', textCn: '个子很高' },
                { key: 'B', textCn: '长得很黑' },
                { key: 'C', textCn: '他好像见过' },
              ],
              correctKey: 'C',
            },
          ],
        },
        {
          id: 'sbt1-p3-g2',
          passageCn:
            '李先生以为护照不见了，着急地找了很长时间。没想到妻子一回家就帮他找到了，他忘了护照在箱子里了。',
          questions: [
            {
              num: 22,
              id: 'sbt1-q22',
              questionCn: '关于李先生，可以知道什么？',
              options: [
                { key: 'A', textCn: '护照在妻子那儿' },
                { key: 'B', textCn: '他的东西找到了' },
                { key: 'C', textCn: '他的行李箱丢了' },
              ],
              correctKey: 'B',
            },
          ],
        },
        {
          id: 'sbt1-p3-g3',
          passageCn:
            '你们看，照片里那个短头发的男孩儿就是我，我站在中间。我左边是一个头发很长的年轻女孩儿，她穿着黑色的上衣、红色的裤子，正在看书；我右边是一个个子很高的男孩儿，他穿着白色的上衣，手里拿着一个大包，看起来有点儿不高兴。',
          questions: [
            {
              num: 23,
              id: 'sbt1-q23',
              questionCn: '关于照片，可以知道什么？',
              options: [
                { key: 'A', textCn: '照片里有四个人' },
                { key: 'B', textCn: '女孩儿穿着红裤子' },
                { key: 'C', textCn: '男孩儿的个子不高' },
              ],
              correctKey: 'B',
            },
            {
              num: 24,
              id: 'sbt1-q24',
              questionCn: '关于他右边的男孩儿，可以知道什么？',
              options: [
                { key: 'A', textCn: '头发很短' },
                { key: 'B', textCn: '站在中间' },
                { key: 'C', textCn: '拿着一个大包' },
              ],
              correctKey: 'C',
            },
          ],
        },
      ],
    },
    writing: {
      part1Pinyin: [
        {
          num: 25,
          id: 'sbt1-q25',
          before: '他看上去很着',
          pinyin: 'jí',
          after: '。',
          answerChar: '急',
        },
        {
          num: 26,
          id: 'sbt1-q26',
          before: '这是我的',
          pinyin: 'hù',
          after: '照号码。',
          answerChar: '护',
        },
        {
          num: 27,
          id: 'sbt1-q27',
          before: '这件事很',
          pinyin: 'zhòng',
          after: '要，你不要忘了。',
          answerChar: '重',
        },
      ],
      part2Sentences: [
        {
          num: 28,
          id: 'sbt1-q28',
          keywordCn: '以为',
          keywordPinyin: 'yǐwéi',
          keywordVn: 'tưởng rằng',
          sampleCn: '我以为你今天不来上课了。',
          samplePinyin: 'Wǒ yǐwéi nǐ jīntiān bù lái shàngkè le.',
          sampleVn: 'Tôi tưởng hôm nay bạn không đến lớp rồi.',
        },
        {
          num: 29,
          id: 'sbt1-q29',
          keywordCn: '应该',
          keywordPinyin: 'yīnggāi',
          keywordVn: 'nên, chắc là',
          sampleCn: '别着急，我们应该很快就能找到。',
          samplePinyin: 'Bié zháojí, wǒmen yīnggāi hěn kuài jiù néng zhǎodào.',
          sampleVn: 'Đừng lo lắng, chúng ta chắc sẽ sớm tìm thấy thôi.',
        },
        {
          num: 30,
          id: 'sbt1-q30',
          keywordCn: '好像',
          keywordPinyin: 'hǎoxiàng',
          keywordVn: 'hình như, có vẻ như',
          sampleCn: '我好像在机场见过那位老师。',
          samplePinyin: 'Wǒ hǎoxiàng zài jīchǎng jiànguo nà wèi lǎoshī.',
          sampleVn: 'Tôi hình như đã gặp vị thầy/cô giáo đó ở sân bay rồi.',
        },
      ],
    },
  },

  /* ------------------------------ BÀI 2 ------------------------------ */
  2: {
    kind: 'sbt_mock',
    lessonId: 2,
    titleCn: '第二课 · 模拟测练',
    titleVn: 'Bài 2 · Đề luyện Sách Bài Tập (30 câu)',
    ...buildSbtAudioFields(2),
    listening: {
      part1Numbers: [1, 2, 3],
      part2: [
        {
          num: 4,
          id: 'sbt2-q4',
          options: [
            { key: 'A', textCn: '女的不会做饭' },
            { key: 'B', textCn: '男的喜欢吃鸡肉' },
            { key: 'C', textCn: '男的请女的去他家' },
          ],
        },
        {
          num: 5,
          id: 'sbt2-q5',
          options: [
            { key: 'A', textCn: '离家近' },
            { key: 'B', textCn: '人不多' },
            { key: 'C', textCn: '菜好吃还便宜' },
          ],
        },
        {
          num: 6,
          id: 'sbt2-q6',
          options: [
            { key: 'A', textCn: '她不太饿' },
            { key: 'B', textCn: '她不会点外卖' },
            { key: 'C', textCn: '她不喜欢吃外卖' },
          ],
        },
      ],
      part3: [
        {
          num: 7,
          id: 'sbt2-q7',
          options: [
            { key: 'A', textCn: '上午' },
            { key: 'B', textCn: '中午' },
            { key: 'C', textCn: '晚上' },
          ],
        },
        {
          num: 8,
          id: 'sbt2-q8',
          options: [
            { key: 'A', textCn: '很忙' },
            { key: 'B', textCn: '很热情' },
            { key: 'C', textCn: '很着急' },
          ],
        },
        {
          num: 9,
          id: 'sbt2-q9',
          options: [
            { key: 'A', textCn: '菜很好吃' },
            { key: 'B', textCn: '朋友来了' },
            { key: 'C', textCn: '什么都想尝尝' },
          ],
        },
        {
          num: 10,
          id: 'sbt2-q10',
          options: [
            { key: 'A', textCn: '两双筷子' },
            { key: 'B', textCn: '两个包子' },
            { key: 'C', textCn: '两碗面条儿' },
          ],
        },
      ],
    },
    reading: {
      part1Bank: [
        { key: 'A', textCn: '别着急，现在是午饭时间，所以有点儿慢。' },
        { key: 'B', textCn: '没有，但是每个菜都有一张照片，您可以看照片点菜。' },
        { key: 'C', textCn: '没问题，我什么都会做。' },
        { key: 'D', textCn: '我妈妈做的鸡肉面，谁吃了都说好吃。' },
        { key: 'F', textCn: '我家只有筷子，用筷子吃吧。' },
      ],
      part1Items: [
        { num: 11, id: 'sbt2-q11', textCn: '我们用什么吃蛋糕？', correctKey: 'F' },
        { num: 12, id: 'sbt2-q12', textCn: '你吃过的最好吃的菜是什么？', correctKey: 'D' },
        { num: 13, id: 'sbt2-q13', textCn: '外卖怎么还没送到？', correctKey: 'A' },
        { num: 14, id: 'sbt2-q14', textCn: '你可以教我做中国菜吗？', correctKey: 'C' },
        { num: 15, id: 'sbt2-q15', textCn: '服务员，请问有英文菜单吗？', correctKey: 'B' },
      ],
      part2Bank: [
        { key: 'A', wordCn: '好久' },
        { key: 'B', wordCn: '尝' },
        { key: 'C', wordCn: '记' },
        { key: 'D', wordCn: '马上' },
        { key: 'F', wordCn: '简单' },
      ],
      part2Items: [
        {
          num: 16,
          id: 'sbt2-q16',
          lines: [
            {
              before: '蛋糕已经卖完了，您可以',
              after: '一下我们的面包。',
              hasBlank: true,
            },
          ],
          correctKey: 'B',
        },
        {
          num: 17,
          id: 'sbt2-q17',
          lines: [
            {
              before: '今天的服务员很热情，但是我没',
              after: '住她的名字。',
              hasBlank: true,
            },
          ],
          correctKey: 'C',
        },
        {
          num: 18,
          id: 'sbt2-q18',
          lines: [
            {
              before: '用筷子吃面条儿很',
              after: '，我来教你吧。',
              hasBlank: true,
            },
          ],
          correctKey: 'F',
        },
        {
          num: 19,
          id: 'sbt2-q19',
          lines: [
            {
              speaker: 'A',
              before: '我们',
              after: '没一起吃饭了，明天你有时间吗？',
              hasBlank: true,
            },
            { speaker: 'B', before: '好啊，明天中午怎么样？' },
          ],
          correctKey: 'A',
        },
        {
          num: 20,
          id: 'sbt2-q20',
          lines: [
            {
              speaker: 'A',
              before: '你饿不饿？我',
              after: '去给你做晚饭。',
              hasBlank: true,
            },
            { speaker: 'B', before: '不用做，我吃完晚饭了。' },
          ],
          correctKey: 'D',
        },
      ],
      part3Groups: [
        {
          id: 'sbt2-p3-g1',
          passageCn:
            '学校门口新开了一家饭馆，同学们说那里的菜又好吃又便宜，我明天中午想去尝一尝。',
          questions: [
            {
              num: 21,
              id: 'sbt2-q21',
              questionCn: '他想什么时候去那家饭馆？',
              options: [
                { key: 'A', textCn: '马上' },
                { key: 'B', textCn: '今天' },
                { key: 'C', textCn: '明天中午' },
              ],
              correctKey: 'C',
            },
          ],
        },
        {
          id: 'sbt2-p3-g2',
          passageCn:
            '我爱吃中国菜，但是我不会用筷子。李老师让我下课后去他家吃饭，他要教我用筷子，我太高兴了。',
          questions: [
            {
              num: 22,
              id: 'sbt2-q22',
              questionCn: '他高兴是因为：',
              options: [
                { key: 'A', textCn: '学做中国菜' },
                { key: 'B', textCn: '去饭馆吃饭' },
                { key: 'C', textCn: '老师教他用筷子' },
              ],
              correctKey: 'C',
            },
          ],
        },
        {
          id: 'sbt2-p3-g3',
          passageCn:
            '今天天气非常热，我和小王又渴又累，看到一家冰激凌店就走进去了。服务员介绍了几个卖得很好的冰激凌，我买了水果冰激凌，但是小王不知道选什么。服务员对他说：“您尝一尝绿茶冰激凌，谁吃了都说好吃。”',
          questions: [
            {
              num: 23,
              id: 'sbt2-q23',
              questionCn: '小王：',
              options: [
                { key: 'A', textCn: '想吃水果' },
                { key: 'B', textCn: '不知道选什么' },
                { key: 'C', textCn: '想吃绿茶冰激凌' },
              ],
              correctKey: 'B',
            },
            {
              num: 24,
              id: 'sbt2-q24',
              questionCn: '服务员为什么让小王尝尝绿茶冰激凌？',
              options: [
                { key: 'A', textCn: '只有这个' },
                { key: 'B', textCn: '很多人都说好吃' },
                { key: 'C', textCn: '小王不爱吃水果' },
              ],
              correctKey: 'B',
            },
          ],
        },
      ],
    },
    writing: {
      part1Pinyin: [
        {
          num: 25,
          id: 'sbt2-q25',
          before: '我太',
          pinyin: 'kě',
          after: '了，请给我一杯水。',
          answerChar: '渴',
        },
        {
          num: 26,
          id: 'sbt2-q26',
          before: '你想喝什么',
          pinyin: 'yǐn',
          after: '料？',
          answerChar: '饮',
        },
        {
          num: 27,
          id: 'sbt2-q27',
          before: '这是我们的菜',
          pinyin: 'dān',
          after: '，请您看看。',
          answerChar: '单',
        },
      ],
      part2Sentences: [
        {
          num: 28,
          id: 'sbt2-q28',
          keywordCn: '马上',
          keywordPinyin: 'mǎshàng',
          keywordVn: 'lập tức, ngay bây giờ',
          sampleCn: '你等一会儿，我马上就下楼。',
          samplePinyin: 'Nǐ děng yíhuìr, wǒ mǎshàng jiù xiàlóu.',
          sampleVn: 'Bạn đợi một chút nhé, tôi xuống lầu ngay đây.',
        },
        {
          num: 29,
          id: 'sbt2-q29',
          keywordCn: '热情',
          keywordPinyin: 'rèqíng',
          keywordVn: 'nhiệt tình',
          sampleCn: '这家饭馆的服务员非常热情。',
          samplePinyin: 'Zhè jiā fànguǎn de fúwùyuán fēicháng rèqíng.',
          sampleVn: 'Nhân viên phục vụ của nhà hàng này vô cùng nhiệt tình.',
        },
        {
          num: 30,
          id: 'sbt2-q30',
          keywordCn: '选',
          keywordPinyin: 'xuǎn',
          keywordVn: 'chọn, lựa chọn',
          sampleCn: '菜单上的菜太多了，我不知道选哪个好。',
          samplePinyin: 'Càidān shàng de cài tài duō le, wǒ bù zhīdào xuǎn nǎge hǎo.',
          sampleVn: 'Món ăn trên thực đơn nhiều quá, tôi không biết chọn món nào.',
        },
      ],
    },
  },

  /* ------------------------------ BÀI 3 ------------------------------ */
  3: {
    kind: 'sbt_mock',
    lessonId: 3,
    titleCn: '第三课 · 模拟测练',
    titleVn: 'Bài 3 · Đề luyện Sách Bài Tập (30 câu)',
    ...buildSbtAudioFields(3),
    listening: {
      part1Numbers: [1, 2, 3],
      part2: [
        {
          num: 4,
          id: 'sbt3-q4',
          options: [
            { key: 'A', textCn: '关门' },
            { key: 'B', textCn: '买手机' },
            { key: 'C', textCn: '办信用卡' },
          ],
        },
        {
          num: 5,
          id: 'sbt3-q5',
          options: [
            { key: 'A', textCn: '坏了' },
            { key: 'B', textCn: '还能用' },
            { key: 'C', textCn: '是新买的' },
          ],
        },
        {
          num: 6,
          id: 'sbt3-q6',
          options: [
            { key: 'A', textCn: '带个花园' },
            { key: 'B', textCn: '现在没人住' },
            { key: 'C', textCn: '能马上搬进去' },
          ],
        },
      ],
      part3: [
        {
          num: 7,
          id: 'sbt3-q7',
          options: [
            { key: 'A', textCn: '家离学校远' },
            { key: 'B', textCn: '孩子上高中了' },
            { key: 'C', textCn: '家离商场太近' },
          ],
        },
        {
          num: 8,
          id: 'sbt3-q8',
          options: [
            { key: 'A', textCn: '搬家' },
            { key: 'B', textCn: '休息' },
            { key: 'C', textCn: '准备搬家的东西' },
          ],
        },
        {
          num: 9,
          id: 'sbt3-q9',
          options: [
            { key: 'A', textCn: '要还信用卡' },
            { key: 'B', textCn: '买东西能便宜点儿' },
            { key: 'C', textCn: '想在手机上买东西' },
          ],
        },
        {
          num: 10,
          id: 'sbt3-q10',
          options: [
            { key: 'A', textCn: '花了很多钱' },
            { key: 'B', textCn: '每个月都要还钱' },
            { key: 'C', textCn: '银行离家挺远的' },
          ],
        },
      ],
    },
    reading: {
      part1Bank: [
        { key: 'A', textCn: '我很喜欢这里的环境。' },
        { key: 'B', textCn: '好，我马上让小王去买。' },
        { key: 'C', textCn: '那我去外面再看一会儿书。' },
        { key: 'D', textCn: '对，我看电视看到两点多才休息。' },
        { key: 'F', textCn: '周五到下周一不上班，可以休息休息。' },
      ],
      part1Items: [
        { num: 11, id: 'sbt3-q11', textCn: '公司里没有白纸了。', correctKey: 'B' },
        { num: 12, id: 'sbt3-q12', textCn: '这几天大家都忙坏了。', correctKey: 'F' },
        { num: 13, id: 'sbt3-q13', textCn: '我要睡觉了，你关一下灯吧。', correctKey: 'C' },
        { num: 14, id: 'sbt3-q14', textCn: '你觉得咱们搬到这个小区怎么样？', correctKey: 'A' },
        { num: 15, id: 'sbt3-q15', textCn: '你看起来有点儿累，是不是昨天睡得很晚？', correctKey: 'D' },
      ],
      part2Bank: [
        { key: 'A', wordCn: '需要' },
        { key: 'B', wordCn: '冰箱' },
        { key: 'C', wordCn: '听说' },
        { key: 'D', wordCn: '花园' },
        { key: 'F', wordCn: '卫生间' },
      ],
      part2Items: [
        {
          num: 16,
          id: 'sbt3-q16',
          lines: [
            {
              before: '',
              after: '你护照丢了，找到了吗？',
              hasBlank: true,
            },
          ],
          correctKey: 'C',
        },
        {
          num: 17,
          id: 'sbt3-q17',
          lines: [
            {
              before: '那边有一个',
              after: '，咱们去走走吧。',
              hasBlank: true,
            },
          ],
          correctKey: 'D',
        },
        {
          num: 18,
          id: 'sbt3-q18',
          lines: [
            {
              before: '我家离公司太远了，我',
              after: '换个近点儿的小区。',
              hasBlank: true,
            },
          ],
          correctKey: 'A',
        },
        {
          num: 19,
          id: 'sbt3-q19',
          lines: [
            {
              speaker: 'A',
              before: '',
              after: '在哪儿？你知道吗？',
              hasBlank: true,
            },
            { speaker: 'B', before: '知道，在二层，你从这儿上去就能看到。' },
          ],
          correctKey: 'F',
        },
        {
          num: 20,
          id: 'sbt3-q20',
          lines: [
            { speaker: 'A', before: '妈妈，我回来了，现在又热又渴。' },
            {
              speaker: 'B',
              before: '我买了冰激凌，在',
              after: '里，你自己去拿。',
              hasBlank: true,
            },
          ],
          correctKey: 'B',
        },
      ],
      part3Groups: [
        {
          id: 'sbt3-p3-g1',
          passageCn:
            '我们小区的环境挺好的，里面还有一个花园，很多人吃完晚饭后都会去那里走一走，休息休息。',
          questions: [
            {
              num: 21,
              id: 'sbt3-q21',
              questionCn: '那个小区：',
              options: [
                { key: 'A', textCn: '不能休息' },
                { key: 'B', textCn: '环境不错' },
                { key: 'C', textCn: '旁边有个花园' },
              ],
              correctKey: 'B',
            },
          ],
        },
        {
          id: 'sbt3-p3-g2',
          passageCn:
            '下周就要搬新家了，咱们明天去打扫一下吧。还要再买几个纸箱，你看，这些东西都需要放在箱子里。',
          questions: [
            {
              num: 22,
              id: 'sbt3-q22',
              questionCn: '他们明天要做什么？',
              options: [
                { key: 'A', textCn: '搬家' },
                { key: 'B', textCn: '拿箱子' },
                { key: 'C', textCn: '打扫新家' },
              ],
              correctKey: 'C',
            },
          ],
        },
        {
          id: 'sbt3-p3-g3',
          passageCn:
            '下个星期我就要搬家了，我今天给搬家公司打了一个电话，没想到搬家那么贵。我现在住在四层，新家在十层，搬一个箱子要50块钱。看着我那30多个箱子，我想今天晚上我就在家给朋友们打电话吧。',
          questions: [
            {
              num: 23,
              id: 'sbt3-q23',
              questionCn: '他的新家在几层？',
              options: [
                { key: 'A', textCn: '一层' },
                { key: 'B', textCn: '四层' },
                { key: 'C', textCn: '十层' },
              ],
              correctKey: 'C',
            },
            {
              num: 24,
              id: 'sbt3-q24',
              questionCn: '他可能会怎么搬家？',
              options: [
                { key: 'A', textCn: '自己搬家' },
                { key: 'B', textCn: '请朋友帮忙' },
                { key: 'C', textCn: '找搬家公司' },
              ],
              correctKey: 'B',
            },
          ],
        },
      ],
    },
    writing: {
      part1Pinyin: [
        {
          num: 25,
          id: 'sbt3-q25',
          before: '银行',
          pinyin: 'kǎ',
          after: '明天就能办好。',
          answerChar: '卡',
        },
        {
          num: 26,
          id: 'sbt3-q26',
          before: '家里的',
          pinyin: 'dēng',
          after: '坏了，你去买个新的吧。',
          answerChar: '灯',
        },
        {
          num: 27,
          id: 'sbt3-q27',
          before: '我家住在三',
          pinyin: 'céng',
          after: '，302号。',
          answerChar: '层',
        },
      ],
      part2Sentences: [
        {
          num: 28,
          id: 'sbt3-q28',
          keywordCn: '关',
          keywordPinyin: 'guān',
          keywordVn: 'đóng, tắt',
          sampleCn: '离开房间的时候，别忘了关灯。',
          samplePinyin: 'Líkāi fángjiān de shíhou, bié wàng le guān dēng.',
          sampleVn: 'Khi rời khỏi phòng, đừng quên tắt đèn nhé.',
        },
        {
          num: 29,
          id: 'sbt3-q29',
          keywordCn: '搬',
          keywordPinyin: 'bān',
          keywordVn: 'chuyển, khuân, dọn (nhà)',
          sampleCn: '下个月我们要搬到新的小区去住。',
          samplePinyin: 'Xià gè yuè wǒmen yào bān dào xīn de xiǎoqū qù zhù.',
          sampleVn: 'Tháng sau chúng tôi sẽ chuyển đến khu dân cư mới ở.',
        },
        {
          num: 30,
          id: 'sbt3-q30',
          keywordCn: '打扫',
          keywordPinyin: 'dǎsǎo',
          keywordVn: 'dọn dẹp, quét dọn',
          sampleCn: '周末我常常帮妈妈打扫房间。',
          samplePinyin: 'Zhōumò wǒ chángcháng bāng māma dǎsǎo fángjiān.',
          sampleVn: 'Cuối tuần tôi thường giúp mẹ dọn dẹp phòng.',
        },
      ],
    },
  },

  /* ------------------------------ BÀI 4 ------------------------------ */
  4: {
    kind: 'sbt_mock',
    lessonId: 4,
    titleCn: '第四课 · 模拟测练',
    titleVn: 'Bài 4 · Đề luyện Sách Bài Tập (30 câu)',
    ...buildSbtAudioFields(4),
    listening: {
      part1Numbers: [1, 2, 3],
      part2: [
        {
          num: 4,
          id: 'sbt4-q4',
          options: [
            { key: 'A', textCn: '第一次' },
            { key: 'B', textCn: '第二次' },
            { key: 'C', textCn: '第三次' },
          ],
        },
        {
          num: 5,
          id: 'sbt4-q5',
          options: [
            { key: 'A', textCn: '三点' },
            { key: 'B', textCn: '四点' },
            { key: 'C', textCn: '五点一刻' },
          ],
        },
        {
          num: 6,
          id: 'sbt4-q6',
          options: [
            { key: 'A', textCn: '床很舒服' },
            { key: 'B', textCn: '房间不大' },
            { key: 'C', textCn: '不太干净' },
          ],
        },
      ],
      part3: [
        {
          num: 7,
          id: 'sbt4-q7',
          options: [
            { key: 'A', textCn: '吃羊肉' },
            { key: 'B', textCn: '去海边' },
            { key: 'C', textCn: '看月亮' },
          ],
        },
        {
          num: 8,
          id: 'sbt4-q8',
          options: [
            { key: 'A', textCn: '车坏了' },
            { key: 'B', textCn: '走错路了' },
            { key: 'C', textCn: '飞机晚点了' },
          ],
        },
        {
          num: 9,
          id: 'sbt4-q9',
          options: [
            { key: 'A', textCn: '看见草原了' },
            { key: 'B', textCn: '看见大海了' },
            { key: 'C', textCn: '拍了很多照片' },
          ],
        },
        {
          num: 10,
          id: 'sbt4-q10',
          options: [
            { key: 'A', textCn: '相机坏了' },
            { key: 'B', textCn: '照片不好看' },
            { key: 'C', textCn: '相机不见了' },
          ],
        },
      ],
    },
    reading: {
      part1Bank: [
        { key: 'A', textCn: '我还在选宾馆呢，你先休息吧。' },
        { key: 'B', textCn: '您好，不好意思，让您久等了。' },
        { key: 'C', textCn: '别着急，过几个月，你就什么都会了。' },
        { key: 'D', textCn: '我也特别喜欢这里，下次假期我还要来。' },
        { key: 'F', textCn: '我没带出来，一直在宾馆的房间里。' },
      ],
      part1Items: [
        { num: 11, id: 'sbt4-q11', textCn: '你的相机在哪儿？', correctKey: 'F' },
        { num: 12, id: 'sbt4-q12', textCn: '你为什么还不睡觉？', correctKey: 'A' },
        { num: 13, id: 'sbt4-q13', textCn: '欢迎您来北京，我是您的司机小王。', correctKey: 'B' },
        { num: 14, id: 'sbt4-q14', textCn: '这里真是太好玩儿了。', correctKey: 'D' },
        { num: 15, id: 'sbt4-q15', textCn: '除了“谢谢”以外，别的我一点儿都不会说。', correctKey: 'C' },
      ],
      part2Bank: [
        { key: 'A', wordCn: '别的' },
        { key: 'B', wordCn: '一样' },
        { key: 'C', wordCn: '一直' },
        { key: 'D', wordCn: '一定' },
        { key: 'F', wordCn: '特别' },
      ],
      part2Items: [
        {
          num: 16,
          id: 'sbt4-q16',
          lines: [
            {
              before: '小丽想去草原看月亮、吃羊肉，但是',
              after: '没有时间去。',
              hasBlank: true,
            },
          ],
          correctKey: 'C',
        },
        {
          num: 17,
          id: 'sbt4-q17',
          lines: [
            {
              before: '我和姐姐都喜欢大海，但是妹妹跟我们不',
              after: '，她喜欢草原。',
              hasBlank: true,
            },
          ],
          correctKey: 'B',
        },
        {
          num: 18,
          id: 'sbt4-q18',
          lines: [
            {
              before: '我今天不舒服，不想吃这个，还有',
              after: '吗？',
              hasBlank: true,
            },
          ],
          correctKey: 'A',
        },
        {
          num: 19,
          id: 'sbt4-q19',
          lines: [
            { speaker: 'A', before: '你要一个人开车去旅游吗？' },
            {
              speaker: 'B',
              before: '对，我一个人去，这次',
              after: '没问题。',
              hasBlank: true,
            },
          ],
          correctKey: 'D',
        },
        {
          num: 20,
          id: 'sbt4-q20',
          lines: [
            {
              speaker: 'A',
              before: '昨天住的那家宾馆很',
              after: '，服务也很好，你觉得呢？',
              hasBlank: true,
            },
            { speaker: 'B', before: '我也觉得不错，房间又大又舒服。' },
          ],
          correctKey: 'F',
        },
      ],
      part3Groups: [
        {
          id: 'sbt4-p3-g1',
          passageCn:
            '小王要去国外旅游，但是飞机晚点了，他在机场等了六个小时，飞机才起飞。',
          questions: [
            {
              num: 21,
              id: 'sbt4-q21',
              questionCn: '关于小王，可以知道什么？',
              options: [
                { key: 'A', textCn: '要回中国' },
                { key: 'B', textCn: '坐了六小时飞机' },
                { key: 'C', textCn: '在机场等了六小时' },
              ],
              correctKey: 'C',
            },
          ],
        },
        {
          id: 'sbt4-p3-g2',
          passageCn:
            '这个假期我们去中国旅游了，除了北京以外，还去了上海和西安。',
          questions: [
            {
              num: 22,
              id: 'sbt4-q22',
              questionCn: '他们假期：',
              options: [
                { key: 'A', textCn: '去了上海' },
                { key: 'B', textCn: '只去了北京' },
                { key: 'C', textCn: '哪儿都没去' },
              ],
              correctKey: 'A',
            },
          ],
        },
        {
          id: 'sbt4-p3-g3',
          passageCn:
            '我们一家人一起旅游的时候，最大的问题就是选宾馆。我觉得住的宾馆一定要去哪儿都方便。我妻子希望房间和床都大一些，休息的时候舒服点儿。儿子和女儿说：“最重要的是宾馆的早饭要好吃。”怎么才能选到大家都满意的宾馆呢？',
          questions: [
            {
              num: 23,
              id: 'sbt4-q23',
              questionCn: '谁希望选一个房间大的宾馆？',
              options: [
                { key: 'A', textCn: '妻子' },
                { key: 'B', textCn: '女儿' },
                { key: 'C', textCn: '儿子' },
              ],
              correctKey: 'A',
            },
            {
              num: 24,
              id: 'sbt4-q24',
              questionCn: '儿子和女儿觉得宾馆最重要的是什么？',
              options: [
                { key: 'A', textCn: '舒服的床' },
                { key: 'B', textCn: '大的房间' },
                { key: 'C', textCn: '好吃的早饭' },
              ],
              correctKey: 'C',
            },
          ],
        },
      ],
    },
    writing: {
      part1Pinyin: [
        {
          num: 25,
          id: 'sbt4-q25',
          before: '今天的天气太热了，咱们下午去',
          pinyin: 'hǎi',
          after: '边玩吧。',
          answerChar: '海',
        },
        {
          num: 26,
          id: 'sbt4-q26',
          before: '这个假期我一',
          pinyin: 'dìng',
          after: '要去草原骑马。',
          answerChar: '定',
        },
        {
          num: 27,
          id: 'sbt4-q27',
          before: '昨天住的那家宾馆很特',
          pinyin: 'bié',
          after: '，服务也很好。',
          answerChar: '别',
        },
      ],
      part2Sentences: [
        {
          num: 28,
          id: 'sbt4-q28',
          keywordCn: '特别',
          keywordPinyin: 'tèbié',
          keywordVn: 'đặc biệt, vô cùng',
          sampleCn: '这里的风景特别漂亮，我很喜欢。',
          samplePinyin: 'Zhèlǐ de fēngjǐng tèbié piàoliang, wǒ hěn xǐhuan.',
          sampleVn: 'Phong cảnh ở đây vô cùng đẹp, tôi rất thích.',
        },
        {
          num: 29,
          id: 'sbt4-q29',
          keywordCn: '一直',
          keywordPinyin: 'yìzhí',
          keywordVn: 'luôn luôn, suốt',
          sampleCn: '我一直想去草原骑马、看月亮。',
          samplePinyin: 'Wǒ yìzhí xiǎng qù cǎoyuán qímǎ, kàn yuèliang.',
          sampleVn: 'Tôi luôn muốn đi thảo nguyên cưỡi ngựa, ngắm trăng.',
        },
        {
          num: 30,
          id: 'sbt4-q30',
          keywordCn: '先',
          keywordPinyin: 'xiān',
          keywordVn: 'trước',
          sampleCn: '你先回宾馆休息吧，我一会儿就来。',
          samplePinyin: 'Nǐ xiān huí bīnguǎn xiūxi ba, wǒ yíhuìr jiù lái.',
          sampleVn: 'Bạn về khách sạn nghỉ ngơi trước đi, một lát nữa tôi sẽ đến ngay.',
        },
      ],
    },
  },

  /* ------------------------------ BÀI 5 ------------------------------ */
  5: {
    kind: 'sbt_mock',
    lessonId: 5,
    titleCn: '第五课 · 模拟测练',
    titleVn: 'Bài 5 · Đề luyện Sách Bài Tập (30 câu)',
    ...buildSbtAudioFields(5),
    listening: {
      part1Numbers: [1, 2, 3],
      part2: [
        {
          num: 4,
          id: 'sbt5-q4',
          options: [
            { key: 'A', textCn: '等人' },
            { key: 'B', textCn: '拍照' },
            { key: 'C', textCn: '比较个子' },
          ],
        },
        {
          num: 5,
          id: 'sbt5-q5',
          options: [
            { key: 'A', textCn: '工作' },
            { key: 'B', textCn: '吃饭' },
            { key: 'C', textCn: '看电影' },
          ],
        },
        {
          num: 6,
          id: 'sbt5-q6',
          options: [
            { key: 'A', textCn: '他喜欢出去玩' },
            { key: 'B', textCn: '这是他的相机' },
            { key: 'C', textCn: '他照相水平很高' },
          ],
        },
      ],
      part3: [
        {
          num: 7,
          id: 'sbt5-q7',
          options: [
            { key: 'A', textCn: '电脑坏了' },
            { key: 'B', textCn: '没收到邮件' },
            { key: 'C', textCn: '没给她写邮件' },
          ],
        },
        {
          num: 8,
          id: 'sbt5-q8',
          options: [
            { key: 'A', textCn: '回家' },
            { key: 'B', textCn: '爬山' },
            { key: 'C', textCn: '买大衣' },
          ],
        },
        {
          num: 9,
          id: 'sbt5-q9',
          options: [
            { key: 'A', textCn: '女的不满意' },
            { key: 'B', textCn: '张张都很好看' },
            { key: 'C', textCn: '照片里的人太少' },
          ],
        },
        {
          num: 10,
          id: 'sbt5-q10',
          options: [
            { key: 'A', textCn: '多照几张照片' },
            { key: 'B', textCn: '离自己远一点儿' },
            { key: 'C', textCn: '先告诉自己一下' },
          ],
        },
      ],
    },
    reading: {
      part1Bank: [
        { key: 'A', textCn: '不好意思，我的没电了。' },
        { key: 'B', textCn: '我要去旅游，你呢？' },
        { key: 'C', textCn: '这里不好看，我们去那边吧。' },
        { key: 'D', textCn: '不好意思，我在听音乐，没听见。' },
        { key: 'F', textCn: '除了爬山以外，别的我都不喜欢。' },
      ],
      part1Items: [
        { num: 11, id: 'sbt5-q11', textCn: '你对什么运动感兴趣？', correctKey: 'F' },
        { num: 12, id: 'sbt5-q12', textCn: '你站在树前面，我给你拍张照。', correctKey: 'C' },
        { num: 13, id: 'sbt5-q13', textCn: '我能用你的手机打个电话吗？', correctKey: 'A' },
        { num: 14, id: 'sbt5-q14', textCn: '终于考完了，你假期要做什么？', correctKey: 'B' },
        { num: 15, id: 'sbt5-q15', textCn: '你在房间里干什么呢？我叫你好几次了。', correctKey: 'D' },
      ],
      part2Bank: [
        { key: 'A', wordCn: '总是' },
        { key: 'B', wordCn: '兴趣' },
        { key: 'C', wordCn: '锻炼' },
        { key: 'D', wordCn: '照相' },
        { key: 'F', wordCn: '难过' },
      ],
      part2Items: [
        {
          num: 16,
          id: 'sbt5-q16',
          lines: [
            {
              before: '假期我们要去海边玩，你有没有',
              after: '一起去？',
              hasBlank: true,
            },
          ],
          correctKey: 'B',
        },
        {
          num: 17,
          id: 'sbt5-q17',
          lines: [
            {
              before: '很久没有',
              after: '身体了，今天我要出去运动运动。',
              hasBlank: true,
            },
          ],
          correctKey: 'C',
        },
        {
          num: 18,
          id: 'sbt5-q18',
          lines: [
            {
              before: '前面走过来几个人，我去问问他们能不能帮我们',
              after: '。',
              hasBlank: true,
            },
          ],
          correctKey: 'D',
        },
        {
          num: 19,
          id: 'sbt5-q19',
          lines: [
            {
              speaker: 'A',
              before: '你怎么了？看起来有点儿',
              after: '。',
              hasBlank: true,
            },
            { speaker: 'B', before: '今天的考试我考得不太好。' },
          ],
          correctKey: 'F',
        },
        {
          num: 20,
          id: 'sbt5-q20',
          lines: [
            {
              speaker: 'A',
              before: '你怎么',
              after: '吃外卖？',
              hasBlank: true,
            },
            { speaker: 'B', before: '我这几天忙得很，没有时间自己做饭。' },
          ],
          correctKey: 'A',
        },
      ],
      part3Groups: [
        {
          id: 'sbt5-p3-g1',
          passageCn:
            '这些大衣件件都非常好看，我都想买，但一看多少钱，就一件也不想买了。',
          questions: [
            {
              num: 21,
              id: 'sbt5-q21',
              questionCn: '他为什么不想买大衣？',
              options: [
                { key: 'A', textCn: '很难看' },
                { key: 'B', textCn: '太贵了' },
                { key: 'C', textCn: '不需要' },
              ],
              correctKey: 'B',
            },
          ],
        },
        {
          id: 'sbt5-p3-g2',
          passageCn:
            '我送给小白一张音乐会的票，她收到票特别高兴。她告诉我，她对音乐非常感兴趣，明年读大学时要学音乐。',
          questions: [
            {
              num: 22,
              id: 'sbt5-q22',
              questionCn: '关于小白，可以知道什么？',
              options: [
                { key: 'A', textCn: '喜欢音乐' },
                { key: 'B', textCn: '正在学习音乐' },
                { key: 'C', textCn: '买了音乐会的票' },
              ],
              correctKey: 'A',
            },
          ],
        },
        {
          id: 'sbt5-p3-g3',
          passageCn:
            '上个星期六，我和姐姐一起去爬山，还照了很多照片，有站在树下的，还有坐在地上的。我们想比较一下拍照水平，所以回到家就让妈妈在电脑上看我们的照片，妈妈觉得我照的照片比姐姐的好看，姐姐听了有点儿难过。',
          questions: [
            {
              num: 23,
              id: 'sbt5-q23',
              questionCn: '他和姐姐没有做什么？',
              options: [
                { key: 'A', textCn: '爬山' },
                { key: 'B', textCn: '拍照' },
                { key: 'C', textCn: '玩电脑' },
              ],
              correctKey: 'C',
            },
            {
              num: 24,
              id: 'sbt5-q24',
              questionCn: '妈妈：',
              options: [
                { key: 'A', textCn: '也去爬山了' },
                { key: 'B', textCn: '照了很多照片' },
                { key: 'C', textCn: '觉得他照的照片好' },
              ],
              correctKey: 'C',
            },
          ],
        },
      ],
    },
    writing: {
      part1Pinyin: [
        {
          num: 25,
          id: 'sbt5-q25',
          before: '你看，太',
          pinyin: 'yáng',
          after: '出来了，天气很好，咱们出去走走吧。',
          answerChar: '阳',
        },
        {
          num: 26,
          id: 'sbt5-q26',
          before: '在这里，你可以爬',
          pinyin: 'shān',
          after: '，也可以去海里游泳，想干什么就干什么。',
          answerChar: '山',
        },
        {
          num: 27,
          id: 'sbt5-q27',
          before: '今天我',
          pinyin: 'shōu',
          after: '到了姐姐的邮件，她告诉了我很多大学里的事情。',
          answerChar: '收',
        },
      ],
      part2Sentences: [
        {
          num: 28,
          id: 'sbt5-q28',
          keywordCn: '锻炼',
          keywordPinyin: 'duànliàn',
          keywordVn: 'rèn luyện, tập thể dục',
          sampleCn: '爷爷每天早上都去公园锻炼身体。',
          samplePinyin: 'Yéye měitiān zǎoshang dōu qù gōngyuán duànliàn shēntǐ.',
          sampleVn: 'Ông nội mỗi sáng đều ra công viên tập thể dục.',
        },
        {
          num: 29,
          id: 'sbt5-q29',
          keywordCn: '结束',
          keywordPinyin: 'jiéshù',
          keywordVn: 'kết thúc',
          sampleCn: '音乐会九点半结束，我们一起回家吧。',
          samplePinyin: 'Yīnyuèhuì jiǔ diǎn bàn jiéshù, wǒmen yìqǐ huíjiā ba.',
          sampleVn: 'Buổi hòa nhạc kết thúc lúc 9 giờ rưỡi, chúng ta cùng về nhà nhé.',
        },
        {
          num: 30,
          id: 'sbt5-q30',
          keywordCn: '拍照',
          keywordPinyin: 'pāizhào',
          keywordVn: 'chụp ảnh',
          sampleCn: '我们站在大树前面拍张照吧。',
          samplePinyin: 'Wǒmen zhàn zài dàshù qiánmian pāi zhāng zhào ba.',
          sampleVn: 'Chúng ta đứng trước cái cây lớn chụp một tấm ảnh đi.',
        },
      ],
    },
  },

  /* ------------------------------ BÀI 6 ------------------------------ */
  6: {
    kind: 'sbt_mock',
    lessonId: 6,
    titleCn: '第六课 · 模拟测练',
    titleVn: 'Bài 6 · Đề luyện Sách Bài Tập (30 câu)',
    ...buildSbtAudioFields(6),
    listening: {
      part1Numbers: [1, 2, 3],
      part2: [
        {
          num: 4,
          id: 'sbt6-q4',
          options: [
            { key: 'A', textCn: '找人' },
            { key: 'B', textCn: '检票' },
            { key: 'C', textCn: '买票' },
          ],
        },
        {
          num: 5,
          id: 'sbt6-q5',
          options: [
            { key: 'A', textCn: '回家' },
            { key: 'B', textCn: '去花园' },
            { key: 'C', textCn: '再玩一会儿' },
          ],
        },
        {
          num: 6,
          id: 'sbt6-q6',
          options: [
            { key: 'A', textCn: '飞机票太贵了' },
            { key: 'B', textCn: '起飞时间太晚了' },
            { key: 'C', textCn: '坐高铁比坐飞机快' },
          ],
        },
      ],
      part3: [
        {
          num: 7,
          id: 'sbt6-q7',
          options: [
            { key: 'A', textCn: '白楼的西边' },
            { key: 'B', textCn: '路口的东边' },
            { key: 'C', textCn: '路口的西边' },
          ],
        },
        {
          num: 8,
          id: 'sbt6-q8',
          options: [
            { key: 'A', textCn: '现在很难过' },
            { key: 'B', textCn: '要出国上学了' },
            { key: 'C', textCn: '是他初中时认识的' },
          ],
        },
        {
          num: 9,
          id: 'sbt6-q9',
          options: [
            { key: 'A', textCn: '一次' },
            { key: 'B', textCn: '两次' },
            { key: 'C', textCn: '三次' },
          ],
        },
        {
          num: 10,
          id: 'sbt6-q10',
          options: [
            { key: 'A', textCn: '走路' },
            { key: 'B', textCn: '跑步' },
            { key: 'C', textCn: '坐公交车' },
          ],
        },
      ],
    },
    reading: {
      part1Bank: [
        { key: 'A', textCn: '好的，我会慢慢开的。' },
        { key: 'B', textCn: '妈妈说她要带我去海边。' },
        { key: 'C', textCn: '不会，从这儿走过去只要十分钟。' },
        { key: 'D', textCn: '爸爸让我晚上九点以前必须回家。' },
        { key: 'F', textCn: '从这儿往前走，到了第一个路口，往右走就是。' },
      ],
      part1Items: [
        { num: 11, id: 'sbt6-q11', textCn: '就要放假了，你打算做什么？', correctKey: 'B' },
        { num: 12, id: 'sbt6-q12', textCn: '下雪了，你路上一定要小心。', correctKey: 'A' },
        { num: 13, id: 'sbt6-q13', textCn: '不好意思，请问地铁站怎么走？', correctKey: 'F' },
        { num: 14, id: 'sbt6-q14', textCn: '你一直看手表，有什么急事吗？', correctKey: 'D' },
        { num: 15, id: 'sbt6-q15', textCn: '还有30分钟电影就开始了，咱们会迟到吗？', correctKey: 'C' },
      ],
      part2Bank: [
        { key: 'A', wordCn: '选择' },
        { key: 'B', wordCn: '高铁' },
        { key: 'C', wordCn: '小心' },
        { key: 'D', wordCn: '电梯' },
        { key: 'F', wordCn: '检票' },
      ],
      part2Items: [
        {
          num: 16,
          id: 'sbt6-q16',
          lines: [
            {
              before: '该',
              after: '了。拿好票，我们现在就过去吧。',
              hasBlank: true,
            },
          ],
          correctKey: 'F',
        },
        {
          num: 17,
          id: 'sbt6-q17',
          lines: [
            {
              before: '路上',
              after: '点儿，到了那儿就给我打电话。',
              hasBlank: true,
            },
          ],
          correctKey: 'C',
        },
        {
          num: 18,
          id: 'sbt6-q18',
          lines: [
            {
              before: '你可以',
              after: '这家宾馆，就在火车站旁边，方便得很。',
              hasBlank: true,
            },
          ],
          correctKey: 'A',
        },
        {
          num: 19,
          id: 'sbt6-q19',
          lines: [
            { speaker: 'A', before: '你怎么还没到？大家都在等你。' },
            {
              speaker: 'B',
              before: '不好意思，我已经到楼下了，马上就坐',
              after: '上去。',
              hasBlank: true,
            },
          ],
          correctKey: 'D',
        },
        {
          num: 20,
          id: 'sbt6-q20',
          lines: [
            {
              speaker: 'A',
              before: '我们这次旅游还坐',
              after: '，怎么样？',
              hasBlank: true,
            },
            { speaker: 'B', before: '行，又快又舒服，也比坐飞机方便。' },
          ],
          correctKey: 'B',
        },
      ],
      part3Groups: [
        {
          id: 'sbt6-p3-g1',
          passageCn:
            '我爱人对现在住的房子比较满意。房子虽然不大，但很干净，也很安静，住着很舒服。',
          questions: [
            {
              num: 21,
              id: 'sbt6-q21',
              questionCn: '他现在的房子怎么样？',
              options: [
                { key: 'A', textCn: '很大' },
                { key: 'B', textCn: '很舒服' },
                { key: 'C', textCn: '不太安静' },
              ],
              correctKey: 'B',
            },
          ],
        },
        {
          id: 'sbt6-p3-g2',
          passageCn:
            '乐乐，你从酒店出来后往西走，到第一个红绿灯再往北走，就能看到咖啡馆了，我就在那儿等你。',
          questions: [
            {
              num: 22,
              id: 'sbt6-q22',
              questionCn: '他在哪儿等乐乐？',
              options: [
                { key: 'A', textCn: '酒店' },
                { key: 'B', textCn: '咖啡馆' },
                { key: 'C', textCn: '红绿灯路口' },
              ],
              correctKey: 'B',
            },
          ],
        },
        {
          id: 'sbt6-p3-g3',
          passageCn:
            '明天我是这么打算的：如果天气好，咱们就去爬山，在外面拍拍照、吃吃东西。这几天天气越来越热了，咱们早点儿去，下午就回来。如果明天下雨，咱们就在家里看电影吧。',
          questions: [
            {
              num: 23,
              id: 'sbt6-q23',
              questionCn: '如果明天不下雨，他打算做什么？',
              options: [
                { key: 'A', textCn: '去外面爬山' },
                { key: 'B', textCn: '在家看电影' },
                { key: 'C', textCn: '去超市买东西' },
              ],
              correctKey: 'A',
            },
            {
              num: 24,
              id: 'sbt6-q24',
              questionCn: '他为什么想下午回来？',
              options: [
                { key: 'A', textCn: '天气热' },
                { key: 'B', textCn: '下午会下雨' },
                { key: 'C', textCn: '想看个电影' },
              ],
              correctKey: 'A',
            },
          ],
        },
      ],
    },
    writing: {
      part1Pinyin: [
        {
          num: 25,
          id: 'sbt6-q25',
          before: '你用',
          pinyin: 'ěr',
          after: '机听音乐吧，我要学习了。',
          answerChar: '耳',
        },
        {
          num: 26,
          id: 'sbt6-q26',
          before: '',
          pinyin: 'rú',
          after: '果您想换本书，就告诉我，我帮您拿。',
          answerChar: '如',
        },
        {
          num: 27,
          id: 'sbt6-q27',
          before: '你再检',
          pinyin: 'chá',
          after: '一下，护照和机票都带好了吗？',
          answerChar: '查',
        },
      ],
      part2Sentences: [
        {
          num: 28,
          id: 'sbt6-q28',
          keywordCn: '电梯',
          keywordPinyin: 'diàntī',
          keywordVn: 'thang máy',
          sampleCn: '这栋楼的电梯很快，坐电梯上去吧。',
          samplePinyin: 'Zhè dòng lóu de diàntī hěn kuài, zuò diàntī shàngqù ba.',
          sampleVn: 'Thang máy của tòa nhà này rất nhanh, đi thang máy lên nhé.',
        },
        {
          num: 29,
          id: 'sbt6-q29',
          keywordCn: '安静',
          keywordPinyin: 'ānjìng',
          keywordVn: 'yên tĩnh',
          sampleCn: '图书馆里非常安静，很适合学习。',
          samplePinyin: 'Túshūguǎn lǐ fēicháng ānjìng, hěn shìhé xuéxí.',
          sampleVn: 'Trong thư viện vô cùng yên tĩnh, rất thích hợp để học tập.',
        },
        {
          num: 30,
          id: 'sbt6-q30',
          keywordCn: '检查',
          keywordPinyin: 'jiǎnchá',
          keywordVn: 'kiểm tra',
          sampleCn: '出发以前，请再检查一下护照和车票。',
          samplePinyin: 'Chūfā yǐqián, qǐng zài jiǎnchá yíxià hùzhào hé chēpiào.',
          sampleVn: 'Trước khi xuất phát, hãy kiểm tra lại hộ chiếu và vé tàu nhé.',
        },
      ],
    },
  },

  /* ------------------------------ BÀI 7 ------------------------------ */
  7: {
    kind: 'sbt_mock',
    lessonId: 7,
    titleCn: '第七课 · 模拟测练',
    titleVn: 'Bài 7 · Đề luyện Sách Bài Tập (30 câu)',
    ...buildSbtAudioFields(7),
    listening: {
      part1Numbers: [1, 2, 3],
      part2: [
        {
          num: 4,
          id: 'sbt7-q4',
          options: [
            { key: 'A', textCn: '特别甜' },
            { key: 'B', textCn: '不太新鲜' },
            { key: 'C', textCn: '昨天买的' },
          ],
        },
        {
          num: 5,
          id: 'sbt7-q5',
          options: [
            { key: 'A', textCn: '不舒服' },
            { key: 'B', textCn: '颜色好看' },
            { key: 'C', textCn: '大小不合适' },
          ],
        },
        {
          num: 6,
          id: 'sbt7-q6',
          options: [
            { key: 'A', textCn: '搬家' },
            { key: 'B', textCn: '选空调' },
            { key: 'C', textCn: '办信用卡' },
          ],
        },
      ],
      part3: [
        {
          num: 7,
          id: 'sbt7-q7',
          options: [
            { key: 'A', textCn: '很新鲜' },
            { key: 'B', textCn: '不太甜' },
            { key: 'C', textCn: '不便宜' },
          ],
        },
        {
          num: 8,
          id: 'sbt7-q8',
          options: [
            { key: 'A', textCn: '十块' },
            { key: 'B', textCn: '二十五块七毛' },
            { key: 'C', textCn: '三十五块七毛' },
          ],
        },
        {
          num: 9,
          id: 'sbt7-q9',
          options: [
            { key: 'A', textCn: '很小' },
            { key: 'B', textCn: '人很多' },
            { key: 'C', textCn: '水果很多' },
          ],
        },
        {
          num: 10,
          id: 'sbt7-q10',
          options: [
            { key: 'A', textCn: '她看错人了' },
            { key: 'B', textCn: '去找手机了' },
            { key: 'C', textCn: '去买水果了' },
          ],
        },
      ],
    },
    reading: {
      part1Bank: [
        { key: 'A', textCn: '咱们下午去看看吧。' },
        { key: 'B', textCn: '没问题，我先写完这些题。' },
        { key: 'C', textCn: '看起来不错，西瓜怎么卖？' },
        { key: 'D', textCn: '对，他要准备很多东西，忙极了。' },
        { key: 'F', textCn: '你应该试试，有时候看起来不合适，穿上才好看。' },
      ],
      part1Items: [
        { num: 11, id: 'sbt7-q11', textCn: '你走的时候叫我一声。', correctKey: 'B' },
        { num: 12, id: 'sbt7-q12', textCn: '这些衣服我都不喜欢。', correctKey: 'F' },
        { num: 13, id: 'sbt7-q13', textCn: '商场里新开了一家书店。', correctKey: 'A' },
        { num: 14, id: 'sbt7-q14', textCn: '尝一尝，看一看，不甜不要钱。', correctKey: 'C' },
        { num: 15, id: 'sbt7-q15', textCn: '听说你哥哥下个月就要结婚了。', correctKey: 'D' },
      ],
      part2Bank: [
        { key: 'A', wordCn: '决定' },
        { key: 'B', wordCn: '新鲜' },
        { key: 'C', wordCn: '更' },
        { key: 'D', wordCn: '合适' },
        { key: 'F', wordCn: '不但' },
      ],
      part2Items: [
        {
          num: 16,
          id: 'sbt7-q16',
          lines: [
            {
              before: '别买香蕉了，看起来都不太',
              after: '。',
              hasBlank: true,
            },
          ],
          correctKey: 'B',
        },
        {
          num: 17,
          id: 'sbt7-q17',
          lines: [
            {
              before: '我觉得那件衬衫比这件',
              after: '漂亮。',
              hasBlank: true,
            },
          ],
          correctKey: 'C',
        },
        {
          num: 18,
          id: 'sbt7-q18',
          lines: [
            {
              before: '这两个都很好吃，又甜又新鲜，我还不能',
              after: '买哪个。',
              hasBlank: true,
            },
          ],
          correctKey: 'A',
        },
        {
          num: 19,
          id: 'sbt7-q19',
          lines: [
            {
              speaker: 'A',
              before: '妈妈，这张床大小',
              after: '吗？',
              hasBlank: true,
            },
            { speaker: 'B', before: '有点儿小。前面那个大一些，我们去看看。' },
          ],
          correctKey: 'D',
        },
        {
          num: 20,
          id: 'sbt7-q20',
          lines: [
            {
              speaker: 'A',
              before: '这是最新的手机。我给你开机了，你看看好用不好用。',
            },
            {
              speaker: 'B',
              before: '好极了！',
              after: '好看，而且大小合适，拿着也方便。',
              hasBlank: true,
            },
          ],
          correctKey: 'F',
        },
      ],
      part3Groups: [
        {
          id: 'sbt7-p3-g1',
          passageCn:
            '这些是您选的水果吗？两斤苹果、一个西瓜，一共二十一块五毛，您给我二十吧。',
          questions: [
            {
              num: 21,
              id: 'sbt7-q21',
              questionCn: '买这些水果要花多少钱？',
              options: [
                { key: 'A', textCn: '二十块' },
                { key: 'B', textCn: '二十一块' },
                { key: 'C', textCn: '二十块五毛' },
              ],
              correctKey: 'A',
            },
          ],
        },
        {
          id: 'sbt7-p3-g2',
          passageCn:
            '用洗衣机洗衣服比用手洗衣服好，不但一点儿也不累，而且洗得更干净，用的水也更少。',
          questions: [
            {
              num: 22,
              id: 'sbt7-q22',
              questionCn: '他觉得用洗衣机洗衣服：',
              options: [
                { key: 'A', textCn: '洗得不干净' },
                { key: 'B', textCn: '需要用更多水' },
                { key: 'C', textCn: '一点儿也不累' },
              ],
              correctKey: 'C',
            },
          ],
        },
        {
          id: 'sbt7-p3-g3',
          passageCn:
            '我家的旧冰箱已经用了十几年了，我想换一个大一点儿的。我在网上看了很久，觉得现在卖的冰箱不但更漂亮，而且更好用。我打算去商店看一看再决定买哪个。',
          questions: [
            {
              num: 23,
              id: 'sbt7-q23',
              questionCn: '他现在的冰箱：',
              options: [
                { key: 'A', textCn: '太大了' },
                { key: 'B', textCn: '太旧了' },
                { key: 'C', textCn: '特别漂亮' },
              ],
              correctKey: 'B',
            },
            {
              num: 24,
              id: 'sbt7-q24',
              questionCn: '关于现在卖的冰箱，可以知道什么？',
              options: [
                { key: 'A', textCn: '很贵' },
                { key: 'B', textCn: '很好用' },
                { key: 'C', textCn: '不能在网上买' },
              ],
              correctKey: 'B',
            },
          ],
        },
      ],
    },
    writing: {
      part1Pinyin: [
        {
          num: 25,
          id: 'sbt7-q25',
          before: '香蕉十块钱一公',
          pinyin: 'jīn',
          after: '。',
          answerChar: '斤',
        },
        {
          num: 26,
          id: 'sbt7-q26',
          before: '我想买这个电视，不但更大，',
          pinyin: 'ér',
          after: '且更便宜。',
          answerChar: '而',
        },
        {
          num: 27,
          id: 'sbt7-q27',
          before: '今天一',
          pinyin: 'gòng',
          after: '要来15个学生，我们多准备点儿饮料。',
          answerChar: '共',
        },
      ],
      part2Sentences: [
        {
          num: 28,
          id: 'sbt7-q28',
          keywordCn: '更',
          keywordPinyin: 'gèng',
          keywordVn: 'càng, hơn nữa',
          sampleCn: '我觉得这件白色衬衫比那件更漂亮。',
          samplePinyin: 'Wǒ juéde zhè jiàn báisè chènshān bǐ nà jiàn gèng piàoliang.',
          sampleVn: 'Tôi thấy chiếc áo sơ mi trắng này còn đẹp hơn chiếc kia.',
        },
        {
          num: 29,
          id: 'sbt7-q29',
          keywordCn: '结婚',
          keywordPinyin: 'jiéhūn',
          keywordVn: 'kết hôn',
          sampleCn: '听说王老师下个月就要结婚了。',
          samplePinyin: 'Tīngshuō Wáng lǎoshī xià gè yuè jiù yào jiéhūn le.',
          sampleVn: 'Nghe nói thầy/cô Vương tháng sau sẽ kết hôn rồi.',
        },
        {
          num: 30,
          id: 'sbt7-q30',
          keywordCn: '合适',
          keywordPinyin: 'héshì',
          keywordVn: 'thích hợp, vừa vặn',
          sampleCn: '这双鞋大小非常合适，穿起来很舒服。',
          samplePinyin: 'Zhè shuāng xié dàxiǎo fēicháng héshì, chuān qǐlái hěn shūfu.',
          sampleVn: 'Đôi giày này kích cỡ rất vừa vặn, mang lên rất thoải mái.',
        },
      ],
    },
  },

  /* ------------------------------ BÀI 8 ------------------------------ */
  8: {
    kind: 'sbt_mock',
    lessonId: 8,
    titleCn: '第八课 · 模拟测练',
    titleVn: 'Bài 8 · Đề luyện Sách Bài Tập (30 câu)',
    ...buildSbtAudioFields(8),
    listening: {
      part1Numbers: [1, 2, 3],
      part2: [
        {
          num: 4,
          id: 'sbt8-q4',
          options: [
            { key: 'A', textCn: '住院' },
            { key: 'B', textCn: '出院' },
            { key: 'C', textCn: '看病' },
          ],
        },
        {
          num: 5,
          id: 'sbt8-q5',
          options: [
            { key: 'A', textCn: '还可以' },
            { key: 'B', textCn: '生病了' },
            { key: 'C', textCn: '去医院了' },
          ],
        },
        {
          num: 6,
          id: 'sbt8-q6',
          options: [
            { key: 'A', textCn: '去看老师' },
            { key: 'B', textCn: '给同学们写信' },
            { key: 'C', textCn: '在家休息一周' },
          ],
        },
      ],
      part3: [
        {
          num: 7,
          id: 'sbt8-q7',
          options: [
            { key: 'A', textCn: '身体不好' },
            { key: 'B', textCn: '一直喜欢运动' },
            { key: 'C', textCn: '现在会跑步和游泳' },
          ],
        },
        {
          num: 8,
          id: 'sbt8-q8',
          options: [
            { key: 'A', textCn: '生病了' },
            { key: 'B', textCn: '发高烧' },
            { key: 'C', textCn: '回学校了' },
          ],
        },
        {
          num: 9,
          id: 'sbt8-q9',
          options: [
            { key: 'A', textCn: '家里没药了' },
            { key: 'B', textCn: '头也开始疼了' },
            { key: 'C', textCn: '晚上睡得不好' },
          ],
        },
        {
          num: 10,
          id: 'sbt8-q10',
          options: [
            { key: 'A', textCn: '不用来医院' },
            { key: 'B', textCn: '不用做检查' },
            { key: 'C', textCn: '不要自己吃药' },
          ],
        },
      ],
    },
    reading: {
      part1Bank: [
        { key: 'A', textCn: '我知道，咱们两点半以前走就行。' },
        { key: 'B', textCn: '好的，我少吃一点儿。' },
        { key: 'C', textCn: '她们都喜欢这么说，因为关心我们。' },
        { key: 'D', textCn: '我记住了，我一定不会吃错的。' },
        { key: 'F', textCn: '有个好的习惯，身体一定会越来越好的。' },
      ],
      part1Items: [
        { num: 11, id: 'sbt8-q11', textCn: '你不能再吃冰激凌了，吃多了会不舒服。', correctKey: 'B' },
        { num: 12, id: 'sbt8-q12', textCn: '明天下午三点要去医院做检查。', correctKey: 'A' },
        { num: 13, id: 'sbt8-q13', textCn: '我差不多运动了半年，现在健康多了。', correctKey: 'F' },
        { num: 14, id: 'sbt8-q14', textCn: '这种药饭前吃，那种药饭后吃。', correctKey: 'D' },
        { num: 15, id: 'sbt8-q15', textCn: '我妈妈常说，多吃饭身体才能健康。', correctKey: 'C' },
      ],
      part2Bank: [
        { key: 'A', wordCn: '其他' },
        { key: 'B', wordCn: '常' },
        { key: 'C', wordCn: '注意' },
        { key: 'D', wordCn: '心里' },
        { key: 'F', wordCn: '担心' },
      ],
      part2Items: [
        {
          num: 16,
          id: 'sbt8-q16',
          lines: [
            {
              before: '医生说吃药的时候要',
              after: '时间和方法。',
              hasBlank: true,
            },
          ],
          correctKey: 'C',
        },
        {
          num: 17,
          id: 'sbt8-q17',
          lines: [
            {
              before: '你别',
              after: '，我没事，睡一觉就好了。',
              hasBlank: true,
            },
          ],
          correctKey: 'F',
        },
        {
          num: 18,
          id: 'sbt8-q18',
          lines: [
            {
              before: '虽然她没说，但我知道她',
              after: '一定很难过。',
              hasBlank: true,
            },
          ],
          correctKey: 'D',
        },
        {
          num: 19,
          id: 'sbt8-q19',
          lines: [
            {
              speaker: 'A',
              before: '我发现你',
              after: '来体育馆跑步。',
              hasBlank: true,
            },
            { speaker: 'B', before: '对，我每天下课以后都来跑一个小时步。' },
          ],
          correctKey: 'B',
        },
        {
          num: 20,
          id: 'sbt8-q20',
          lines: [
            {
              speaker: 'A',
              before: '除了羽毛球以外，你还喜欢',
              after: '运动吗？',
              hasBlank: true,
            },
            { speaker: 'B', before: '我什么运动都喜欢。' },
          ],
          correctKey: 'A',
        },
      ],
      part3Groups: [
        {
          id: 'sbt8-p3-g1',
          passageCn:
            '前几天妈妈发烧了，这几天她头疼，也没睡好。今天早上妈妈去医院了，医生给她开了药，让她多休息。',
          questions: [
            {
              num: 21,
              id: 'sbt8-q21',
              questionCn: '妈妈为什么去医院？',
              options: [
                { key: 'A', textCn: '一直不舒服' },
                { key: 'B', textCn: '孩子生病了' },
                { key: 'C', textCn: '今天发烧了' },
              ],
              correctKey: 'A',
            },
          ],
        },
        {
          id: 'sbt8-p3-g2',
          passageCn:
            '张先生感冒以后没有去医院，他吃了两天药，今天觉得身体好多了。他准备明天去上班。',
          questions: [
            {
              num: 22,
              id: 'sbt8-q22',
              questionCn: '关于张先生，可以知道什么？',
              options: [
                { key: 'A', textCn: '感冒了' },
                { key: 'B', textCn: '去医院了' },
                { key: 'C', textCn: '明天不上班' },
              ],
              correctKey: 'A',
            },
          ],
        },
        {
          id: 'sbt8-p3-g3',
          passageCn:
            '我爸爸以前不太喜欢运动，喜欢吃肉、喝饮料，今年他突然胖了不少。检查身体的时候医生告诉他，如果再胖下去，就会生病。最近他开始每天早上跑步，晚上也不吃太多。他现在不但自己运动，而且还常告诉我们要注意健康。',
          questions: [
            {
              num: 23,
              id: 'sbt8-q23',
              questionCn: '爸爸为什么开始跑步？',
              options: [
                { key: 'A', textCn: '他喜欢运动' },
                { key: 'B', textCn: '他不想生病' },
                { key: 'C', textCn: '家人让他跑步' },
              ],
              correctKey: 'B',
            },
            {
              num: 24,
              id: 'sbt8-q24',
              questionCn: '关于爸爸，可以知道什么？',
              options: [
                { key: 'A', textCn: '生病了' },
                { key: 'B', textCn: '不吃肉了' },
                { key: 'C', textCn: '开始注意健康了' },
              ],
              correctKey: 'C',
            },
          ],
        },
      ],
    },
    writing: {
      part1Pinyin: [
        {
          num: 25,
          id: 'sbt8-q25',
          before: '我一直很担',
          pinyin: 'xīn',
          after: '爷爷的身体。',
          answerChar: '心',
        },
        {
          num: 26,
          id: 'sbt8-q26',
          before: '虽然问题有很多，但是方',
          pinyin: 'fǎ',
          after: '更多。',
          answerChar: '法',
        },
        {
          num: 27,
          id: 'sbt8-q27',
          before: '医生说我不能吃这种药，',
          pinyin: 'qí',
          after: '他的药都可以吃。',
          answerChar: '其',
        },
      ],
      part2Sentences: [
        {
          num: 28,
          id: 'sbt8-q28',
          keywordCn: '差不多',
          keywordPinyin: 'chàbuduō',
          keywordVn: 'xấp xỉ, gần như',
          sampleCn: '我差不多每天都锻炼半个小时。',
          samplePinyin: 'Wǒ chàbuduō měitiān dōu duànliàn bàn gè xiǎoshí.',
          sampleVn: 'Tôi hầu như ngày nào cũng tập thể dục nửa tiếng.',
        },
        {
          num: 29,
          id: 'sbt8-q29',
          keywordCn: '发烧',
          keywordPinyin: 'fāshāo',
          keywordVn: 'sốt',
          sampleCn: '他昨晚发烧了，今天在家休息。',
          samplePinyin: 'Tā zuówǎn fāshāo le, jīntiān zài jiā xiūxi.',
          sampleVn: 'Tối qua anh ấy bị sốt, hôm nay nghỉ ngơi ở nhà.',
        },
        {
          num: 30,
          id: 'sbt8-q30',
          keywordCn: '健康',
          keywordPinyin: 'jiànkāng',
          keywordVn: 'khỏe mạnh, sức khỏe',
          sampleCn: '多运动、早点儿睡觉对身体健康很有帮助。',
          samplePinyin: 'Duō yùndòng, zǎodiǎnr shuìjiào duì shēntǐ jiànkāng hěn yǒu bāngzhù.',
          sampleVn: 'Vận động nhiều và ngủ sớm rất có ích cho sức khỏe.',
        },
      ],
    },
  },

  /* ------------------------------ BÀI 9 ------------------------------ */
  9: {
    kind: 'sbt_mock',
    lessonId: 9,
    titleCn: '第九课 · 模拟测练',
    titleVn: 'Bài 9 · Đề luyện Sách Bài Tập (30 câu)',
    ...buildSbtAudioFields(9),
    listening: {
      part1Numbers: [1, 2, 3],
      part2: [
        {
          num: 4,
          id: 'sbt9-q4',
          options: [
            { key: 'A', textCn: '球踢得不好' },
            { key: 'B', textCn: '没看完比赛' },
            { key: 'C', textCn: '现在很着急' },
          ],
        },
        {
          num: 5,
          id: 'sbt9-q5',
          options: [
            { key: 'A', textCn: '去旅游了' },
            { key: 'B', textCn: '在公司工作' },
            { key: 'C', textCn: '出国比赛了' },
          ],
        },
        {
          num: 6,
          id: 'sbt9-q6',
          options: [
            { key: 'A', textCn: '注意打球' },
            { key: 'B', textCn: '别去比赛了' },
            { key: 'C', textCn: '现在多练习' },
          ],
        },
      ],
      part3: [
        {
          num: 7,
          id: 'sbt9-q7',
          options: [
            { key: 'A', textCn: '跑步' },
            { key: 'B', textCn: '参加比赛' },
            { key: 'C', textCn: '看奥运会' },
          ],
        },
        {
          num: 8,
          id: 'sbt9-q8',
          options: [
            { key: 'A', textCn: '练唱歌' },
            { key: 'B', textCn: '打网球' },
            { key: 'C', textCn: '参加唱歌比赛' },
          ],
        },
        {
          num: 9,
          id: 'sbt9-q9',
          options: [
            { key: 'A', textCn: '运动' },
            { key: 'B', textCn: '去商场' },
            { key: 'C', textCn: '参加比赛' },
          ],
        },
        {
          num: 10,
          id: 'sbt9-q10',
          options: [
            { key: 'A', textCn: '爱唱歌跳舞' },
            { key: 'B', textCn: '不喜欢运动' },
            { key: 'C', textCn: '喜欢参加比赛' },
          ],
        },
      ],
    },
    reading: {
      part1Bank: [
        { key: 'A', textCn: '我有点儿不舒服，就先回来了。' },
        { key: 'B', textCn: '晚上还要开车呢，来杯饮料吧。' },
        { key: 'C', textCn: '他搬家了，现在住的地方离公司很远。' },
        { key: 'D', textCn: '真的吗？那我多做一些练习，希望能考好。' },
        { key: 'F', textCn: '是啊，从南边走到北边要一个小时呢。' },
      ],
      part1Items: [
        { num: 11, id: 'sbt9-q11', textCn: '你们的校园真大啊！', correctKey: 'F' },
        { num: 12, id: 'sbt9-q12', textCn: '大家都去上体育课了，你怎么没去？', correctKey: 'A' },
        { num: 13, id: 'sbt9-q13', textCn: '小李最近经常迟到，你知道怎么回事吗？', correctKey: 'C' },
        { num: 14, id: 'sbt9-q14', textCn: '菜点好了，你想喝点儿什么？来瓶啤酒？', correctKey: 'B' },
        { num: 15, id: 'sbt9-q15', textCn: '如果你这次考试能得到好成绩，我就送你一个相机。', correctKey: 'D' },
      ],
      part2Bank: [
        { key: 'A', wordCn: '卡' },
        { key: 'B', wordCn: '只是' },
        { key: 'C', wordCn: '网球' },
        { key: 'D', wordCn: '练习' },
        { key: 'F', wordCn: '运动会' },
      ],
      part2Items: [
        {
          num: 16,
          id: 'sbt9-q16',
          lines: [
            {
              before: '老师让我们参加完',
              after: '回教室。',
              hasBlank: true,
            },
          ],
          correctKey: 'F',
        },
        {
          num: 17,
          id: 'sbt9-q17',
          lines: [
            {
              before: '我听得懂中国人说话，',
              after: '看不懂汉字。',
              hasBlank: true,
            },
          ],
          correctKey: 'B',
        },
        {
          num: 18,
          id: 'sbt9-q18',
          lines: [
            {
              before: '很多事情都是这样：',
              after: '得越多，得到的成绩就会越好。',
              hasBlank: true,
            },
          ],
          correctKey: 'D',
        },
        {
          num: 19,
          id: 'sbt9-q19',
          lines: [
            {
              speaker: 'A',
              before: '你会打',
              after: '吗？',
              hasBlank: true,
            },
            { speaker: 'B', before: '我不会打，但是我经常去看比赛。' },
          ],
          correctKey: 'C',
        },
        {
          num: 20,
          id: 'sbt9-q20',
          lines: [
            {
              speaker: 'A',
              before: '张老师，还您公交',
              after: '，谢谢您。',
              hasBlank: true,
            },
            { speaker: 'B', before: '别客气。我有两张，如果以后忘带了，就告诉我。' },
          ],
          correctKey: 'A',
        },
      ],
      part3Groups: [
        {
          id: 'sbt9-p3-g1',
          passageCn:
            '儿子最近天天上网看电影，影响了学习成绩，我和妻子都很着急。',
          questions: [
            {
              num: 21,
              id: 'sbt9-q21',
              questionCn: '关于儿子，可以知道什么？',
              options: [
                { key: 'A', textCn: '很着急' },
                { key: 'B', textCn: '不喜欢看电影' },
                { key: 'C', textCn: '最近总是上网' },
              ],
              correctKey: 'C',
            },
          ],
        },
        {
          id: 'sbt9-p3-g2',
          passageCn:
            '大家注意，山路越来越难走，都小心一点儿。大家可以穿上大衣，因为越高越冷，别感冒了。',
          questions: [
            {
              num: 22,
              id: 'sbt9-q22',
              questionCn: '他们在做什么？',
              options: [
                { key: 'A', textCn: '爬山' },
                { key: 'B', textCn: '看病' },
                { key: 'C', textCn: '买大衣' },
              ],
              correctKey: 'A',
            },
          ],
        },
        {
          id: 'sbt9-p3-g3',
          passageCn:
            '为了参加唱歌比赛，妹妹准备了一个多月，每天晚饭后都给我们唱一个小时，我们觉得她唱得好极了。比赛那天，妹妹穿上漂亮的衣服，高高兴兴地去了。晚上我下课回到家，发现妹妹难过得很，我以为她没有得到好成绩，没想到她告诉我，她记错时间了，她到的时候，比赛早就结束了。',
          questions: [
            {
              num: 23,
              id: 'sbt9-q23',
              questionCn: '关于妹妹，可以知道什么？',
              options: [
                { key: 'A', textCn: '没有漂亮的衣服' },
                { key: 'B', textCn: '没时间准备比赛' },
                { key: 'C', textCn: '每天在家练习唱歌' },
              ],
              correctKey: 'C',
            },
            {
              num: 24,
              id: 'sbt9-q24',
              questionCn: '妹妹为什么很难过？',
              options: [
                { key: 'A', textCn: '她唱错了' },
                { key: 'B', textCn: '比赛迟到了' },
                { key: 'C', textCn: '比赛成绩不好' },
              ],
              correctKey: 'B',
            },
          ],
        },
      ],
    },
    writing: {
      part1Pinyin: [
        {
          num: 25,
          id: 'sbt9-q25',
          before: '这本书',
          pinyin: 'zhǔ',
          after: '要介绍了中国人的姓名。',
          answerChar: '主',
        },
        {
          num: 26,
          id: 'sbt9-q26',
          before: '你感冒好了吗？会不会影响你',
          pinyin: 'cān',
          after: '加比赛？',
          answerChar: '参',
        },
        {
          num: 27,
          id: 'sbt9-q27',
          before: '',
          pinyin: 'shì',
          after: '界很大，很多人都想走出去看看。',
          answerChar: '世',
        },
      ],
      part2Sentences: [
        {
          num: 28,
          id: 'sbt9-q28',
          keywordCn: '校园',
          keywordPinyin: 'xiàoyuán',
          keywordVn: 'khuôn viên trường',
          sampleCn: '我们学校的校园不但很大，而且非常漂亮。',
          samplePinyin: 'Wǒmen xuéxiào de xiàoyuán búdàn hěn dà, érqiě fēicháng piàoliang.',
          sampleVn: 'Khuôn viên trường chúng tôi không những rộng mà còn rất đẹp.',
        },
        {
          num: 29,
          id: 'sbt9-q29',
          keywordCn: '练习',
          keywordPinyin: 'liànxí',
          keywordVn: 'luyện tập',
          sampleCn: '每天多练习口语，汉语水平就会越提越高。',
          samplePinyin: 'Měitiān duō liànxí kǒuyǔ, Hànyǔ shuǐpíng jiù huì yuè tí yuè gāo.',
          sampleVn: 'Mỗi ngày luyện nói nhiều hơn, trình độ tiếng Hán sẽ ngày càng nâng cao.',
        },
        {
          num: 30,
          id: 'sbt9-q30',
          keywordCn: '运动会',
          keywordPinyin: 'yùndònghuì',
          keywordVn: 'đại hội thể thao, hội thao',
          sampleCn: '下个星期学校要开运动会，你想参加哪个比赛？',
          samplePinyin: 'Xià gè xīngqī xuéxiào yào kāi yùndònghuì, nǐ xiǎng cānjiā nǎge bǐsài?',
          sampleVn: 'Tuần sau trường tổ chức hội thao, bạn muốn tham gia môn thi nào?',
        },
      ],
    },
  },

  /* ------------------------------ BÀI 10 ------------------------------ */
  10: {
    kind: 'sbt_mock',
    lessonId: 10,
    titleCn: '第十课 · 模拟测练',
    titleVn: 'Bài 10 · Đề luyện Sách Bài Tập (30 câu)',
    ...buildSbtAudioFields(10),
    listening: {
      part1Numbers: [1, 2, 3],
      part2: [
        {
          num: 4,
          id: 'sbt10-q4',
          options: [
            { key: 'A', textCn: '每天读历史书' },
            { key: 'B', textCn: '上课认真听课' },
            { key: 'C', textCn: '看同学的笔记' },
          ],
        },
        {
          num: 5,
          id: 'sbt10-q5',
          options: [
            { key: 'A', textCn: '老师没讲过' },
            { key: 'B', textCn: '女的做对了' },
            { key: 'C', textCn: '男的觉得不太难' },
          ],
        },
        {
          num: 6,
          id: 'sbt10-q6',
          options: [
            { key: 'A', textCn: '考得不好' },
            { key: 'B', textCn: '没准备考试' },
            { key: 'C', textCn: '每天都复习' },
          ],
        },
      ],
      part3: [
        {
          num: 7,
          id: 'sbt10-q7',
          options: [
            { key: 'A', textCn: '学习很认真' },
            { key: 'B', textCn: '不常写作业' },
            { key: 'C', textCn: '让妈妈检查作业' },
          ],
        },
        {
          num: 8,
          id: 'sbt10-q8',
          options: [
            { key: 'A', textCn: '画画' },
            { key: 'B', textCn: '中文歌' },
            { key: 'C', textCn: '中国电影' },
          ],
        },
        {
          num: 9,
          id: 'sbt10-q9',
          options: [
            { key: 'A', textCn: '不爱看书' },
            { key: 'B', textCn: '学习认真' },
            { key: 'C', textCn: '每天很早回家' },
          ],
        },
        {
          num: 10,
          id: 'sbt10-q10',
          options: [
            { key: 'A', textCn: '快要考试了' },
            { key: 'B', textCn: '姐姐影响了他' },
            { key: 'C', textCn: '考试成绩不好' },
          ],
        },
      ],
    },
    reading: {
      part1Bank: [
        { key: 'A', textCn: '我想在出国前提高我的水平。' },
        { key: 'B', textCn: '好主意。在数学上我帮你，历史上你多帮帮我。' },
        { key: 'C', textCn: '你把它写在本子上，每天写几遍就记住了。' },
        { key: 'D', textCn: '他现在就在办公室，咱们一起去吧。' },
        { key: 'F', textCn: '对。我读三年级，她读二年级。' },
      ],
      part1Items: [
        { num: 11, id: 'sbt10-q11', textCn: '我有几个问题想问李老师，不知道什么时间合适。', correctKey: 'D' },
        { num: 12, id: 'sbt10-q12', textCn: '你为什么每天用这么多时间学外语？', correctKey: 'A' },
        { num: 13, id: 'sbt10-q13', textCn: '你和妹妹在一个学校读书吗？', correctKey: 'F' },
        { num: 14, id: 'sbt10-q14', textCn: '我总是忘了这个字怎么写。', correctKey: 'C' },
        { num: 15, id: 'sbt10-q15', textCn: '马上就要考试了，咱们一起复习吧。', correctKey: 'B' },
      ],
      part2Bank: [
        { key: 'A', wordCn: '差' },
        { key: 'B', wordCn: '要求' },
        { key: 'C', wordCn: '当然' },
        { key: 'D', wordCn: '遇到' },
        { key: 'F', wordCn: '清楚' },
      ],
      part2Items: [
        {
          num: 16,
          id: 'sbt10-q16',
          lines: [
            {
              before: '我昨天在学校门口',
              after: '了以前的体育老师。',
              hasBlank: true,
            },
          ],
          correctKey: 'D',
        },
        {
          num: 17,
          id: 'sbt10-q17',
          lines: [
            {
              before: '他这次考试考得很',
              after: '，因为没认真复习。',
              hasBlank: true,
            },
          ],
          correctKey: 'A',
        },
        {
          num: 18,
          id: 'sbt10-q18',
          lines: [
            {
              before: '我在教室外面，听不',
              after: '老师说什么。',
              hasBlank: true,
            },
          ],
          correctKey: 'F',
        },
        {
          num: 19,
          id: 'sbt10-q19',
          lines: [
            { speaker: 'A', before: '你能帮我把这本书还给李老师吗？' },
            {
              speaker: 'B',
              before: '',
              after: '可以。',
              hasBlank: true,
            },
          ],
          correctKey: 'C',
        },
        {
          num: 20,
          id: 'sbt10-q20',
          lines: [
            {
              speaker: 'A',
              before: '老师',
              after: '我们明天把错题本拿给他。',
              hasBlank: true,
            },
            { speaker: 'B', before: '我的错题太多了，今天晚上一定写不完。' },
          ],
          correctKey: 'B',
        },
      ],
      part3Groups: [
        {
          id: 'sbt10-p3-g1',
          passageCn:
            '张老师教我们外语。他上课讲得很清楚，还常在休息的时候让我们听音乐，同学们都很喜欢他。',
          questions: [
            {
              num: 21,
              id: 'sbt10-q21',
              questionCn: '关于张老师，可以知道什么？',
              options: [
                { key: 'A', textCn: '他教音乐' },
                { key: 'B', textCn: '他上课听音乐' },
                { key: 'C', textCn: '学生都很喜欢他' },
              ],
              correctKey: 'C',
            },
          ],
        },
        {
          id: 'sbt10-p3-g2',
          passageCn:
            '今天有历史课，但是我忘了带历史课本。上课时，我和同学一起看书、做练习，有点儿不方便。下次我一定会记得带。',
          questions: [
            {
              num: 22,
              id: 'sbt10-q22',
              questionCn: '他今天怎么了？',
              options: [
                { key: 'A', textCn: '没带课本' },
                { key: 'B', textCn: '没做练习' },
                { key: 'C', textCn: '没上历史课' },
              ],
              correctKey: 'A',
            },
          ],
        },
        {
          id: 'sbt10-p3-g3',
          passageCn:
            '昨天作业里的几个错题我不太明白，想问问李老师。进办公室的时候，李老师正在给别的同学讲题，我站在旁边听了一会儿，发现我想问的句子跟这几个同学一样。李老师讲得很清楚，听完我们都明白了。我把作业本放进书包里，高高兴兴地走出了办公室。',
          questions: [
            {
              num: 23,
              id: 'sbt10-q23',
              questionCn: '他为什么去找李老师？',
              options: [
                { key: 'A', textCn: '他想找作业本' },
                { key: 'B', textCn: '他有不明白的题' },
                { key: 'C', textCn: '李老师要给他讲题' },
              ],
              correctKey: 'B',
            },
            {
              num: 24,
              id: 'sbt10-q24',
              questionCn: '关于李老师，可以知道什么？',
              options: [
                { key: 'A', textCn: '在上课' },
                { key: 'B', textCn: '在教室里等他' },
                { key: 'C', textCn: '在给学生讲题' },
              ],
              correctKey: 'C',
            },
          ],
        },
      ],
    },
    writing: {
      part1Pinyin: [
        {
          num: 25,
          id: 'sbt10-q25',
          before: '她一般',
          pinyin: 'bǎ',
          after: '这些东西放在桌子上。',
          answerChar: '把',
        },
        {
          num: 26,
          id: 'sbt10-q26',
          before: '老师要求我们这个星期就开始',
          pinyin: 'fù',
          after: '习。',
          answerChar: '复',
        },
        {
          num: 27,
          id: 'sbt10-q27',
          before: '这',
          pinyin: 'jù',
          after: '话我没听懂，请你再说一遍。',
          answerChar: '句',
        },
      ],
      part2Sentences: [
        {
          num: 28,
          id: 'sbt10-q28',
          keywordCn: '努力',
          keywordPinyin: 'nǔlì',
          keywordVn: 'nỗ lực, cố gắng',
          sampleCn: '只要认真努力学习，成绩一定会提高。',
          samplePinyin: 'Zhǐyào rènzhēn nǔlì xuéxí, chéngjì yídìng huì tígāo.',
          sampleVn: 'Chỉ cần chăm chỉ nỗ lực học tập, thành tích nhất định sẽ nâng cao.',
        },
        {
          num: 29,
          id: 'sbt10-q29',
          keywordCn: '后年',
          keywordPinyin: 'hòunián',
          keywordVn: 'năm kia (2 năm nữa)',
          sampleCn: '我哥哥打算后年去中国读大学。',
          samplePinyin: 'Wǒ gēge dǎsuàn hòunián qù Zhōngguó dú dàxué.',
          sampleVn: 'Anh trai tôi dự định năm kia sang Trung Quốc học đại học.',
        },
        {
          num: 30,
          id: 'sbt10-q30',
          keywordCn: '对话',
          keywordPinyin: 'duìhuà',
          keywordVn: 'hội thoại, đối thoại',
          sampleCn: '上汉语课时，我们经常两人一组练习对话。',
          samplePinyin: 'Shàng Hànyǔ kè shí, wǒmen jīngcháng liǎng rén yì zǔ liànxí duìhuà.',
          sampleVn: 'Trong giờ học tiếng Hán, chúng tôi thường chia cặp 2 người luyện hội thoại.',
        },
      ],
    },
  },

  /* ------------------------------ BÀI 11 ------------------------------ */
  11: {
    kind: 'sbt_mock',
    lessonId: 11,
    titleCn: '第十一课 · 模拟测练',
    titleVn: 'Bài 11 · Đề luyện Sách Bài Tập (30 câu)',
    ...buildSbtAudioFields(11),
    listening: {
      part1Numbers: [1, 2, 3],
      part2: [
        {
          num: 4,
          id: 'sbt11-q4',
          options: [
            { key: 'A', textCn: '参加比赛' },
            { key: 'B', textCn: '听音乐会' },
            { key: 'C', textCn: '问别人事情' },
          ],
        },
        {
          num: 5,
          id: 'sbt11-q5',
          options: [
            { key: 'A', textCn: '他生病了' },
            { key: 'B', textCn: '他今天结婚' },
            { key: 'C', textCn: '他姐姐结婚' },
          ],
        },
        {
          num: 6,
          id: 'sbt11-q6',
          options: [
            { key: 'A', textCn: '换手机' },
            { key: 'B', textCn: '买电脑' },
            { key: 'C', textCn: '买手机' },
          ],
        },
      ],
      part3: [
        {
          num: 7,
          id: 'sbt11-q7',
          options: [
            { key: 'A', textCn: '还没结婚' },
            { key: 'B', textCn: '非常想结婚' },
            { key: 'C', textCn: '对自己不满意' },
          ],
        },
        {
          num: 8,
          id: 'sbt11-q8',
          options: [
            { key: 'A', textCn: '离开公司' },
            { key: 'B', textCn: '参加会议' },
            { key: 'C', textCn: '跟朋友喝茶' },
          ],
        },
        {
          num: 9,
          id: 'sbt11-q9',
          options: [
            { key: 'A', textCn: '睡前常看电影' },
            { key: 'B', textCn: '每天很早睡觉' },
            { key: 'C', textCn: '觉得上网挺累的' },
          ],
        },
        {
          num: 10,
          id: 'sbt11-q10',
          options: [
            { key: 'A', textCn: '要请假' },
            { key: 'B', textCn: '要去医院' },
            { key: 'C', textCn: '想去看电影' },
          ],
        },
      ],
    },
    reading: {
      part1Bank: [
        { key: 'A', textCn: '对我来说，开心最重要。' },
        { key: 'B', textCn: '我想我会把他们接到我这儿。' },
        { key: 'C', textCn: '啊，不好意思，那应该在哪儿开会？' },
        { key: 'D', textCn: '是的，生活很方便，环境也不错，我很满意。' },
        { key: 'F', textCn: '901室或902室都行，现在里面都有我的同事。' },
      ],
      part1Items: [
        { num: 11, id: 'sbt11-q11', textCn: '小王，你把会议地点写错了。', correctKey: 'C' },
        { num: 12, id: 'sbt11-q12', textCn: '看来你很喜欢这个小区。', correctKey: 'D' },
        { num: 13, id: 'sbt11-q13', textCn: '请问，我把笔记本送到哪儿？', correctKey: 'F' },
        { num: 14, id: 'sbt11-q14', textCn: '你找工作的时候，最关心什么？', correctKey: 'A' },
        { num: 15, id: 'sbt11-q15', textCn: '你会为家人离开这里，回到他们住的城市吗？', correctKey: 'B' },
      ],
      part2Bank: [
        { key: 'A', wordCn: '城市' },
        { key: 'B', wordCn: '邮箱' },
        { key: 'C', wordCn: '机会' },
        { key: 'D', wordCn: '办法' },
        { key: 'F', wordCn: '后天' },
      ],
      part2Items: [
        {
          num: 16,
          id: 'sbt11-q16',
          lines: [
            {
              before: '我今天得到了一个去上海工作的',
              after: '，特别开心。',
              hasBlank: true,
            },
          ],
          correctKey: 'C',
        },
        {
          num: 17,
          id: 'sbt11-q17',
          lines: [
            {
              before: '我',
              after: '就休假了，这两天做不完这个工作，您还是让别人做吧。',
              hasBlank: true,
            },
          ],
          correctKey: 'F',
        },
        {
          num: 18,
          id: 'sbt11-q18',
          lines: [
            {
              before: '他们都收到公司发的邮件了，我的',
              after: '里怎么没有？',
              hasBlank: true,
            },
          ],
          correctKey: 'B',
        },
        {
          num: 19,
          id: 'sbt11-q19',
          lines: [
            {
              speaker: 'A',
              before: '你去过哪些',
              after: '？',
              hasBlank: true,
            },
            { speaker: 'B', before: '我才来中国三个星期，除了北京，哪儿都没去过。' },
          ],
          correctKey: 'A',
        },
        {
          num: 20,
          id: 'sbt11-q20',
          lines: [
            {
              speaker: 'A',
              before: '会议室的电脑坏了，你有什么',
              after: '吗？',
              hasBlank: true,
            },
            { speaker: 'B', before: '我去拿办公室的笔记本电脑吧，看看能不能接上。' },
          ],
          correctKey: 'D',
        },
      ],
      part3Groups: [
        {
          id: 'sbt11-p3-g1',
          passageCn:
            '我最愿意教小学生，因为孩子的世界很简单，跟他们在一起，我觉得自己年轻了很多。',
          questions: [
            {
              num: 21,
              id: 'sbt11-q21',
              questionCn: '他为什么喜欢教小孩子？',
              options: [
                { key: 'A', textCn: '他现在很年轻' },
                { key: 'B', textCn: '教的东西很简单' },
                { key: 'C', textCn: '孩子的世界很简单' },
              ],
              correctKey: 'C',
            },
          ],
        },
        {
          id: 'sbt11-p3-g2',
          passageCn:
            '今天会议上经理说的那两个办法，虽然同事们都觉得第一个好，但我觉得第二个更好，因为它能更快地解决问题。',
          questions: [
            {
              num: 22,
              id: 'sbt11-q22',
              questionCn: '关于第二个办法，可以知道什么？',
              options: [
                { key: 'A', textCn: '同事们觉得好' },
                { key: 'B', textCn: '不能解决问题' },
                { key: 'C', textCn: '能更快解决问题' },
              ],
              correctKey: 'C',
            },
          ],
        },
        {
          id: 'sbt11-p3-g3',
          passageCn:
            '请大家安静一下，听我说。我们明天早上七点在宾馆门口见，一起坐汽车去高铁站。大家今晚就把行李准备好，明早离开前一定要再认真检查一下，别忘了自己的东西。我会为大家准备好早饭，明天六点带过来。大家可以在宾馆里吃，或者到了高铁站再吃，但是不能在汽车上吃。',
          questions: [
            {
              num: 23,
              id: 'sbt11-q23',
              questionCn: '大家应该什么时候把行李准备好？',
              options: [
                { key: 'A', textCn: '今天晚上' },
                { key: 'B', textCn: '明早6:00' },
                { key: 'C', textCn: '明早7:00' },
              ],
              correctKey: 'A',
            },
            {
              num: 24,
              id: 'sbt11-q24',
              questionCn: '大家不能在哪儿吃早饭？',
              options: [
                { key: 'A', textCn: '宾馆里' },
                { key: 'B', textCn: '汽车上' },
                { key: 'C', textCn: '高铁站里' },
              ],
              correctKey: 'B',
            },
          ],
        },
      ],
    },
    writing: {
      part1Pinyin: [
        {
          num: 25,
          id: 'sbt11-q25',
          before: '你说话',
          pinyin: 'shēng',
          after: '音大一点儿好吗？我听不清楚。',
          answerChar: '声',
        },
        {
          num: 26,
          id: 'sbt11-q26',
          before: '不好意思，我不太舒服，想请',
          pinyin: 'jià',
          after: '回去休息一下。',
          answerChar: '假',
        },
        {
          num: 27,
          id: 'sbt11-q27',
          before: '张经理，我',
          pinyin: 'pà',
          after: '您不在市里，给您打个电话，问一下您在哪儿。',
          answerChar: '怕',
        },
      ],
      part2Sentences: [
        {
          num: 28,
          id: 'sbt11-q28',
          keywordCn: '城市',
          keywordPinyin: 'chéngshì',
          keywordVn: 'thành phố',
          sampleCn: '北京和上海都是非常有名的大城市。',
          samplePinyin: 'Běijīng hé Shànghǎi dōu shì fēicháng yǒumíng de dà chéngshì.',
          sampleVn: 'Bắc Kinh và Thượng Hải đều là những thành phố lớn rất nổi tiếng.',
        },
        {
          num: 29,
          id: 'sbt11-q29',
          keywordCn: '声音',
          keywordPinyin: 'shēngyīn',
          keywordVn: 'âm thanh, giọng nói',
          sampleCn: '这台电脑的声音有点儿小，我听不清楚。',
          samplePinyin: 'Zhè tái diànnǎo de shēngyīn yǒudiǎnr xiǎo, wǒ tīng bù qīngchu.',
          sampleVn: 'Âm thanh của chiếc máy tính này hơi nhỏ, tôi nghe không rõ.',
        },
        {
          num: 30,
          id: 'sbt11-q30',
          keywordCn: '笔记本（电脑）',
          keywordPinyin: 'bǐjìběn (diànnǎo)',
          keywordVn: 'máy tính xách tay (laptop)',
          sampleCn: '明天上午开会的时候，请带上自己的笔记本电脑。',
          samplePinyin: 'Míngtiān shàngwǔ kāihuì de shíhou, qǐng dàishàng zìjǐ de bǐjìběn diànnǎo.',
          sampleVn: 'Khi họp sáng mai, xin hãy mang theo máy tính xách tay của mình.',
        },
      ],
    },
  },

  /* ------------------------------ BÀI 12 ------------------------------ */
  12: {
    kind: 'sbt_mock',
    lessonId: 12,
    titleCn: '第十二课 · 模拟测练',
    titleVn: 'Bài 12 · Đề luyện Sách Bài Tập (30 câu)',
    ...buildSbtAudioFields(12),
    listening: {
      part1Numbers: [1, 2, 3],
      part2: [
        {
          num: 4,
          id: 'sbt12-q4',
          options: [
            { key: 'A', textCn: '她想休息' },
            { key: 'B', textCn: '她想工作日去' },
            { key: 'C', textCn: '今天天气不好' },
          ],
        },
        {
          num: 5,
          id: 'sbt12-q5',
          options: [
            { key: 'A', textCn: '四季都不一样' },
            { key: 'B', textCn: '每天都是夏天' },
            { key: 'C', textCn: '一年有两个季节' },
          ],
        },
        {
          num: 6,
          id: 'sbt12-q6',
          options: [
            { key: 'A', textCn: '给她一把雨伞' },
            { key: 'B', textCn: '让她早点儿回家' },
            { key: 'C', textCn: '告诉她已经下雨了' },
          ],
        },
      ],
      part3: [
        {
          num: 7,
          id: 'sbt12-q7',
          options: [
            { key: 'A', textCn: '天气热' },
            { key: 'B', textCn: '太阳很早下山' },
            { key: 'C', textCn: '很多人出去吃饭' },
          ],
        },
        {
          num: 8,
          id: 'sbt12-q8',
          options: [
            { key: 'A', textCn: '下大雨' },
            { key: 'B', textCn: '刮大风' },
            { key: 'C', textCn: '一直阴天' },
          ],
        },
        {
          num: 9,
          id: 'sbt12-q9',
          options: [
            { key: 'A', textCn: '常常刮风' },
            { key: 'B', textCn: '不冷也不热' },
            { key: 'C', textCn: '每天都很冷' },
          ],
        },
        {
          num: 10,
          id: 'sbt12-q10',
          options: [
            { key: 'A', textCn: '一年都很冷' },
            { key: 'B', textCn: '每天都很热' },
            { key: 'C', textCn: '王老师还不习惯' },
          ],
        },
      ],
    },
    reading: {
      part1Bank: [
        { key: 'A', textCn: '是啊，每天都热得不想出门，还是房间里凉快。' },
        { key: 'B', textCn: '李老师把雨伞借给我了，咱们一起走吧。' },
        { key: 'C', textCn: '希望越来越多的人关注这个问题。' },
        { key: 'D', textCn: '不一定，去年一次也没下。' },
        { key: 'F', textCn: '医生也这么说，但是我已经习惯了。' },
      ],
      part1Items: [
        { num: 11, id: 'sbt12-q11', textCn: '这里冬天常下雪吗？', correctKey: 'D' },
        { num: 12, id: 'sbt12-q12', textCn: '雨越下越大，一会儿怎么回家？', correctKey: 'B' },
        { num: 13, id: 'sbt12-q13', textCn: '最近天气太热，空调都快要卖完了。', correctKey: 'A' },
        { num: 14, id: 'sbt12-q14', textCn: '环境越来越差，我们得想想办法。', correctKey: 'C' },
        { num: 15, id: 'sbt12-q15', textCn: '虽然夏天运动完很热，但是你也不应该马上喝很多冰水。', correctKey: 'F' },
      ],
      part2Bank: [
        { key: 'A', wordCn: '变成' },
        { key: 'B', wordCn: '刚才' },
        { key: 'C', wordCn: '常常' },
        { key: 'D', wordCn: '关注' },
        { key: 'F', wordCn: '地方' },
      ],
      part2Items: [
        {
          num: 16,
          id: 'sbt12-q16',
          lines: [
            {
              before: '这个花园很安静，我吃完早饭',
              after: '一个人来这里走走。',
              hasBlank: true,
            },
          ],
          correctKey: 'C',
        },
        {
          num: 17,
          id: 'sbt12-q17',
          lines: [
            {
              before: '',
              after: '还晴天呢，怎么突然就下起雨来了？',
              hasBlank: true,
            },
          ],
          correctKey: 'B',
        },
        {
          num: 18,
          id: 'sbt12-q18',
          lines: [
            {
              before: '他每天早上都看新闻，非常',
              after: '天气的变化。',
              hasBlank: true,
            },
          ],
          correctKey: 'D',
        },
        {
          num: 19,
          id: 'sbt12-q19',
          lines: [
            { speaker: 'A', before: '你在这儿住了好几年了，早就习惯了吧？' },
            {
              speaker: 'B',
              before: '是的。这里已经',
              after: '我的第二个家了，我会一直住下去。',
              hasBlank: true,
            },
          ],
          correctKey: 'A',
        },
        {
          num: 20,
          id: 'sbt12-q20',
          lines: [
            {
              speaker: 'A',
              before: '咱们找个',
              after: '休息一会儿吧，雨可能要下起来了。',
              hasBlank: true,
            },
            { speaker: 'B', before: '好。前面有一家咖啡店，马上就到了。' },
          ],
          correctKey: 'F',
        },
      ],
      part3Groups: [
        {
          id: 'sbt12-p3-g1',
          passageCn:
            '今天早上一出门，我就发现比昨天冷得多。走了一会儿天突然黑了，我马上决定回家去拿雨伞了。',
          questions: [
            {
              num: 21,
              id: 'sbt12-q21',
              questionCn: '今天早上的天气怎么样？',
              options: [
                { key: 'A', textCn: '下雨了' },
                { key: 'B', textCn: '一直阴天' },
                { key: 'C', textCn: '比昨天冷多了' },
              ],
              correctKey: 'C',
            },
          ],
        },
        {
          id: 'sbt12-p3-g2',
          passageCn:
            '下了好几天的雨，今天下午终于出太阳了，天气很舒服。我和朋友一起去公园走了走，公园里的花都开了，来看花的人挺多的。',
          questions: [
            {
              num: 22,
              id: 'sbt12-q22',
              questionCn: '他为什么和朋友一起去公园？',
              options: [
                { key: 'A', textCn: '天气很舒服' },
                { key: 'B', textCn: '公园里人不多' },
                { key: 'C', textCn: '想找凉快的地方' },
              ],
              correctKey: 'A',
            },
          ],
        },
        {
          id: 'sbt12-p3-g3',
          passageCn:
            '这张照片很有意思，是我跟同学们爬山的时候照的。那天我们爬完山就住在山上了。虽然是夏天，但太阳下山以后天气特别冷，风也很大。别的同学或者带了长裤，或者带了大衣，我只穿了一条短裤和一件衬衫。因为太冷了，同学们把雨衣都借给我了。你看，照片上就我一个人穿着好几件雨衣。',
          questions: [
            {
              num: 23,
              id: 'sbt12-q23',
              questionCn: '那天山上的天气怎么样？',
              options: [
                { key: 'A', textCn: '很热' },
                { key: 'B', textCn: '下雨了' },
                { key: 'C', textCn: '太阳下山后很冷' },
              ],
              correctKey: 'C',
            },
            {
              num: 24,
              id: 'sbt12-q24',
              questionCn: '同学们为什么把雨衣借给他？',
              options: [
                { key: 'A', textCn: '因为拍照有意思' },
                { key: 'B', textCn: '因为他没带大衣' },
                { key: 'C', textCn: '因为他雨衣丢了' },
              ],
              correctKey: 'B',
            },
          ],
        },
      ],
    },
    writing: {
      part1Pinyin: [
        {
          num: 25,
          id: 'sbt12-q25',
          before: '今天',
          pinyin: 'fēng',
          after: '刮得很大，我们别去坐船了。',
          answerChar: '风',
        },
        {
          num: 26,
          id: 'sbt12-q26',
          before: '这几年住下来，我最喜欢的',
          pinyin: 'jì',
          after: '节还是秋天。',
          answerChar: '季',
        },
        {
          num: 27,
          id: 'sbt12-q27',
          before: '秋天来了，天气变',
          pinyin: 'liáng',
          after: '快了。',
          answerChar: '凉',
        },
      ],
      part2Sentences: [
        {
          num: 28,
          id: 'sbt12-q28',
          keywordCn: '刚才',
          keywordPinyin: 'gāngcái',
          keywordVn: 'vừa nãy, lúc nãy',
          sampleCn: '刚才还是大晴天，怎么突然就刮起风来了？',
          samplePinyin: 'Gāngcái hái shì dà qíngtiān, zěnme tūrán jiù guā qǐ fēng lái le?',
          sampleVn: 'Lúc nãy trời vẫn nắng to, sao tự nhiên lại nổi gió lên rồi?',
        },
        {
          num: 29,
          id: 'sbt12-q29',
          keywordCn: '常常',
          keywordPinyin: 'chángcháng',
          keywordVn: 'thường xuyên',
          sampleCn: '这个季节常常下雨，出门别忘了带雨伞。',
          samplePinyin: 'Zhège jìjié chángcháng xiàyǔ, chūmén bié wàng le dài yǔsǎn.',
          sampleVn: 'Mùa này thường xuyên mưa, ra ngoài đừng quên mang ô nhé.',
        },
        {
          num: 30,
          id: 'sbt12-q30',
          keywordCn: '关注',
          keywordPinyin: 'guānzhù',
          keywordVn: 'quan tâm, theo dõi',
          sampleCn: '我每天早上都会关注新闻里的天气变化。',
          samplePinyin: 'Wǒ měitiān zǎoshang dōu huì guānzhù xīnwén lǐ de tiānqì biànhuà.',
          sampleVn: 'Mỗi sáng tôi đều theo dõi sự thay đổi thời tiết trong tin tức.',
        },
      ],
    },
  },

  /* ------------------------------ BÀI 13 ------------------------------ */
  13: {
    kind: 'sbt_mock',
    lessonId: 13,
    titleCn: '第十三课 · 模拟测练',
    titleVn: 'Bài 13 · Đề luyện Sách Bài Tập (30 câu)',
    ...buildSbtAudioFields(13),
    listening: {
      part1Numbers: [1, 2, 3],
      part2: [
        {
          num: 4,
          id: 'sbt13-q4',
          options: [
            { key: 'A', textCn: '常骑车' },
            { key: 'B', textCn: '不会骑车' },
            { key: 'C', textCn: '想买自行车' },
          ],
        },
        {
          num: 5,
          id: 'sbt13-q5',
          options: [
            { key: 'A', textCn: '找书' },
            { key: 'B', textCn: '看地图' },
            { key: 'C', textCn: '找地图' },
          ],
        },
        {
          num: 6,
          id: 'sbt13-q6',
          options: [
            { key: 'A', textCn: '找工作' },
            { key: 'B', textCn: '学习新东西' },
            { key: 'C', textCn: '教东西方文化' },
          ],
        },
      ],
      part3: [
        {
          num: 7,
          id: 'sbt13-q7',
          options: [
            { key: 'A', textCn: '她现在不骑了' },
            { key: 'B', textCn: '是她的生日礼物' },
            { key: 'C', textCn: '是她送妈妈的礼物' },
          ],
        },
        {
          num: 8,
          id: 'sbt13-q8',
          options: [
            { key: 'A', textCn: '酒' },
            { key: 'B', textCn: '花' },
            { key: 'C', textCn: '水果' },
          ],
        },
        {
          num: 9,
          id: 'sbt13-q9',
          options: [
            { key: 'A', textCn: '两天' },
            { key: 'B', textCn: '一周' },
            { key: 'C', textCn: '两个星期' },
          ],
        },
        {
          num: 10,
          id: 'sbt13-q10',
          options: [
            { key: 'A', textCn: '两个' },
            { key: 'B', textCn: '三个' },
            { key: 'C', textCn: '四个' },
          ],
        },
      ],
    },
    reading: {
      part1Bank: [
        { key: 'A', textCn: '这些都是我去过的地方。' },
        { key: 'B', textCn: '谢谢，我很喜欢这位画家。' },
        { key: 'C', textCn: '不好意思，可能是糖放多了。' },
        { key: 'D', textCn: '好的，没想到天气越来越冷了。' },
        { key: 'F', textCn: '那是张先生和王女士，他们是夫妻。' },
      ],
      part1Items: [
        { num: 11, id: 'sbt13-q11', textCn: '那边的两个人是谁？', correctKey: 'F' },
        { num: 12, id: 'sbt13-q12', textCn: '你把蛋糕做得太甜了。', correctKey: 'C' },
        { num: 13, id: 'sbt13-q13', textCn: '你的地图上怎么有这么多红点？', correctKey: 'A' },
        { num: 14, id: 'sbt13-q14', textCn: '我觉得你们家的这些画太漂亮了。', correctKey: 'B' },
        { num: 15, id: 'sbt13-q15', textCn: '明天有雪，出去的话，就再加一件衣服吧。', correctKey: 'D' },
      ],
      part2Bank: [
        { key: 'A', wordCn: '请客' },
        { key: 'B', wordCn: '感到' },
        { key: 'C', wordCn: '不同' },
        { key: 'D', wordCn: '放心' },
        { key: 'F', wordCn: '来自' },
      ],
      part2Items: [
        {
          num: 16,
          id: 'sbt13-q16',
          lines: [
            {
              before: '我在比赛中得到了好成绩，',
              after: '特别快乐。',
              hasBlank: true,
            },
          ],
          correctKey: 'B',
        },
        {
          num: 17,
          id: 'sbt13-q17',
          lines: [
            {
              before: '老师，我有一个问题：这两个词有什么',
              after: '？',
              hasBlank: true,
            },
          ],
          correctKey: 'C',
        },
        {
          num: 18,
          id: 'sbt13-q18',
          lines: [
            {
              before: '大家好，我',
              after: '英国，欢迎你们有时间去旅游。',
              hasBlank: true,
            },
          ],
          correctKey: 'F',
        },
        {
          num: 19,
          id: 'sbt13-q19',
          lines: [
            {
              speaker: 'A',
              before: '今天我',
              after: '，您想吃什么就点什么。',
              hasBlank: true,
            },
            { speaker: 'B', before: '您太客气了，我吃什么都可以。' },
          ],
          correctKey: 'A',
        },
        {
          num: 20,
          id: 'sbt13-q20',
          lines: [
            { speaker: 'A', before: '下课后，别忘了把这些书放回办公室去。' },
            {
              speaker: 'B',
              before: '好的，李老师，您',
              after: '吧。',
              hasBlank: true,
            },
          ],
          correctKey: 'D',
        },
      ],
      part3Groups: [
        {
          id: 'sbt13-p3-g1',
          passageCn:
            '喂，我才看见您的电话，刚才我去楼下接几位客人，没带手机。您找我有什么事？',
          questions: [
            {
              num: 21,
              id: 'sbt13-q21',
              questionCn: '他正在做什么？',
              options: [
                { key: 'A', textCn: '打电话' },
                { key: 'B', textCn: '接客人' },
                { key: 'C', textCn: '往楼下走' },
              ],
              correctKey: 'A',
            },
          ],
        },
        {
          id: 'sbt13-p3-g2',
          passageCn:
            '你写作业以前先复习笔记吗？小安跟你不同，她是遇到不会做的题再看笔记。',
          questions: [
            {
              num: 22,
              id: 'sbt13-q22',
              questionCn: '小安是怎么做的？',
              options: [
                { key: 'A', textCn: '先复习' },
                { key: 'B', textCn: '先写作业' },
                { key: 'C', textCn: '边看笔记边写作业' },
              ],
              correctKey: 'B',
            },
          ],
        },
        {
          id: 'sbt13-p3-g3',
          passageCn:
            '明天晚上公司有一个晚会，小丽很想参加，但是她找不到合适的衣服，需要买一条新裙子。小丽希望同事明天有时间的话，能和她一起去买，但是同事明天白天要去开会，没有时间去商场，只能和小丽在晚会上见了。',
          questions: [
            {
              num: 23,
              id: 'sbt13-q23',
              questionCn: '小丽明天做什么？',
              options: [
                { key: 'A', textCn: '买衣服' },
                { key: 'B', textCn: '去开会' },
                { key: 'C', textCn: '和朋友吃饭' },
              ],
              correctKey: 'A',
            },
            {
              num: 24,
              id: 'sbt13-q24',
              questionCn: '关于同事，可以知道什么？',
              options: [
                { key: 'A', textCn: '要去参加晚会' },
                { key: 'B', textCn: '没有合适的衣服' },
                { key: 'C', textCn: '要跟小丽去买裙子' },
              ],
              correctKey: 'A',
            },
          ],
        },
      ],
    },
    writing: {
      part1Pinyin: [
        {
          num: 25,
          id: 'sbt13-q25',
          before: '我下周休假，打算去',
          pinyin: 'nán',
          after: '方旅游。',
          answerChar: '南',
        },
        {
          num: 26,
          id: 'sbt13-q26',
          before: '五个人点四个菜有点儿少，再',
          pinyin: 'jiā',
          after: '两个吧。',
          answerChar: '加',
        },
        {
          num: 27,
          id: 'sbt13-q27',
          before: '今天是我的生日，这是妈妈送我的生日',
          pinyin: 'lǐ',
          after: '物。',
          answerChar: '礼',
        },
      ],
      part2Sentences: [
        {
          num: 28,
          id: 'sbt13-q28',
          keywordCn: '做客',
          keywordPinyin: 'zuòkè',
          keywordVn: 'làm khách, đến chơi nhà',
          sampleCn: '周末有时间的话，欢迎你来我家做客。',
          samplePinyin: 'Zhōumò yǒu shíjiān dehuà, huānyíng nǐ lái wǒ jiā zuòkè.',
          sampleVn: 'Cuối tuần nếu có thời gian, hoan nghênh bạn đến nhà tôi chơi.',
        },
        {
          num: 29,
          id: 'sbt13-q29',
          keywordCn: '盘子',
          keywordPinyin: 'pánzi',
          keywordVn: 'cái đĩa',
          sampleCn: '我去把盘子拿过来，咱们一起吃蛋糕吧。',
          samplePinyin: 'Wǒ qù bǎ pánzi ná guòlái, zánmen yìqǐ chī dàngāo ba.',
          sampleVn: 'Tôi đi lấy đĩa lại đây, chúng ta cùng ăn bánh kem nhé.',
        },
        {
          num: 30,
          id: 'sbt13-q30',
          keywordCn: '聊天儿',
          keywordPinyin: 'liáotiānr',
          keywordVn: 'trò chuyện, tán gẫu',
          sampleCn: '他们一边喝红茶，一边聊天儿，非常开心。',
          samplePinyin: 'Tāmen yìbiān hē hóngchá, yìbiān liáotiānr, fēicháng kāixīn.',
          sampleVn: 'Họ vừa uống hồng trà vừa trò chuyện, vô cùng vui vẻ.',
        },
      ],
    },
  },

  /* ------------------------------ BÀI 14 ------------------------------ */
  14: {
    kind: 'sbt_mock',
    lessonId: 14,
    titleCn: '第十四课 · 模拟测练',
    titleVn: 'Bài 14 · Đề luyện Sách Bài Tập (30 câu)',
    ...buildSbtAudioFields(14),
    listening: {
      part1Numbers: [1, 2, 3],
      part2: [
        {
          num: 4,
          id: 'sbt14-q4',
          options: [
            { key: 'A', textCn: '跳舞' },
            { key: 'B', textCn: '唱外语歌' },
            { key: 'C', textCn: '历史故事' },
          ],
        },
        {
          num: 5,
          id: 'sbt14-q5',
          options: [
            { key: 'A', textCn: '用手机听书' },
            { key: 'B', textCn: '去书店买书' },
            { key: 'C', textCn: '去图书馆借书' },
          ],
        },
        {
          num: 6,
          id: 'sbt14-q6',
          options: [
            { key: 'A', textCn: '用字典' },
            { key: 'B', textCn: '选字典' },
            { key: 'C', textCn: '参加考试' },
          ],
        },
      ],
      part3: [
        {
          num: 7,
          id: 'sbt14-q7',
          options: [
            { key: 'A', textCn: '看书' },
            { key: 'B', textCn: '听外语故事' },
            { key: 'C', textCn: '找人帮助她' },
          ],
        },
        {
          num: 8,
          id: 'sbt14-q8',
          options: [
            { key: 'A', textCn: '在老师那儿' },
            { key: 'B', textCn: '在图书馆里' },
            { key: 'C', textCn: '被别人借走了' },
          ],
        },
        {
          num: 9,
          id: 'sbt14-q9',
          options: [
            { key: 'A', textCn: '边走边学' },
            { key: 'B', textCn: '在网上学习' },
            { key: 'C', textCn: '在教室里学习' },
          ],
        },
        {
          num: 10,
          id: 'sbt14-q10',
          options: [
            { key: 'A', textCn: '很方便' },
            { key: 'B', textCn: '没意思' },
            { key: 'C', textCn: '让人不开心' },
          ],
        },
      ],
    },
    reading: {
      part1Bank: [
        { key: 'A', textCn: '我有一个，不常用，我借给你吧。' },
        { key: 'B', textCn: '我也不知道，我有事很早就离开了。' },
        { key: 'C', textCn: '我的电脑打不开那个视频，怎么办？' },
        { key: 'D', textCn: '我昨天去找了，这几本书都被别人借走了。' },
        { key: 'F', textCn: '一本介绍中国历史和文化的电子书。' },
      ],
      part1Items: [
        { num: 11, id: 'sbt14-q11', textCn: '你在看什么呢？', correctKey: 'F' },
        { num: 12, id: 'sbt14-q12', textCn: '这本词典太旧了，我想买个电子词典。', correctKey: 'A' },
        { num: 13, id: 'sbt14-q13', textCn: '昨天的新年晚会是几点结束的？', correctKey: 'B' },
        { num: 14, id: 'sbt14-q14', textCn: '老师说先看视频，再开始写作业。', correctKey: 'C' },
        { num: 15, id: 'sbt14-q15', textCn: '你不用去书店，图书馆有这些书。', correctKey: 'D' },
      ],
      part2Bank: [
        { key: 'A', wordCn: '最好' },
        { key: 'B', wordCn: '忘记' },
        { key: 'C', wordCn: '怎么办' },
        { key: 'D', wordCn: '面前' },
        { key: 'F', wordCn: '有些' },
      ],
      part2Items: [
        {
          num: 16,
          id: 'sbt14-q16',
          lines: [
            {
              before: '昨天的作业我',
              after: '写了，老师会不会不高兴？',
              hasBlank: true,
            },
          ],
          correctKey: 'B',
        },
        {
          num: 17,
          id: 'sbt14-q17',
          lines: [
            {
              before: '来看我们表演节目的人太多了，我们都',
              after: '紧张。',
              hasBlank: true,
            },
          ],
          correctKey: 'F',
        },
        {
          num: 18,
          id: 'sbt14-q18',
          lines: [
            {
              before: '昨天的晚会上，我第一次在同学们',
              after: '跳了一个舞。',
              hasBlank: true,
            },
          ],
          correctKey: 'D',
        },
        {
          num: 19,
          id: 'sbt14-q19',
          lines: [
            {
              speaker: 'A',
              before: '我借的那本书不见了，',
              after: '？',
              hasBlank: true,
            },
            { speaker: 'B', before: '我刚才还看见了，我跟你一块儿去教室里找找。' },
          ],
          correctKey: 'C',
        },
        {
          num: 20,
          id: 'sbt14-q20',
          lines: [
            { speaker: 'A', before: '我想学好中文，你有什么好办法？' },
            {
              speaker: 'B',
              before: '你',
              after: '每天读一会儿中文书，或者看一些中文视频。',
              hasBlank: true,
            },
          ],
          correctKey: 'A',
        },
      ],
      part3Groups: [
        {
          id: 'sbt14-p3-g1',
          passageCn:
            '我们班的新年晚会很有意思，有很多节目。除了同学们表演了节目，老师们也一起跳了一个舞。',
          questions: [
            {
              num: 21,
              id: 'sbt14-q21',
              questionCn: '关于新年晚会，可以知道什么？',
              options: [
                { key: 'A', textCn: '节目不多' },
                { key: 'B', textCn: '老师唱歌了' },
                { key: 'C', textCn: '晚会有意思' },
              ],
              correctKey: 'C',
            },
          ],
        },
        {
          id: 'sbt14-p3-g2',
          passageCn:
            '我的汉语词典被弟弟拿走了，老师让我们用词典学汉字，我现在不知道怎么办。',
          questions: [
            {
              num: 22,
              id: 'sbt14-q22',
              questionCn: '他遇到什么问题了？',
              options: [
                { key: 'A', textCn: '他不想写作业' },
                { key: 'B', textCn: '老师不让用词典' },
                { key: 'C', textCn: '词典被弟弟拿走了' },
              ],
              correctKey: 'C',
            },
          ],
        },
        {
          id: 'sbt14-p3-g3',
          passageCn:
            '我们学校的图书馆很大，有很多种语言的书，中文书是最多的。有的书我们可以借回家看，有的书只能在图书馆里看。现在越来越多的学生喜欢看电子书，所以图书馆的网站上也准备了很多电子书。学生不用来图书馆，在家里打开电脑或者手机就可以借到自己想看的书。',
          questions: [
            {
              num: 23,
              id: 'sbt14-q23',
              questionCn: '关于图书馆，可以知道：',
              options: [
                { key: 'A', textCn: '比较小' },
                { key: 'B', textCn: '有不少中文书' },
                { key: 'C', textCn: '书都可以借回家' },
              ],
              correctKey: 'B',
            },
            {
              num: 24,
              id: 'sbt14-q24',
              questionCn: '学生可以怎么借电子书？',
              options: [
                { key: 'A', textCn: '去书店借' },
                { key: 'B', textCn: '去图书馆借' },
                { key: 'C', textCn: '自己在网站上借' },
              ],
              correctKey: 'C',
            },
          ],
        },
      ],
    },
    writing: {
      part1Pinyin: [
        {
          num: 25,
          id: 'sbt14-q25',
          before: '老师一直相',
          pinyin: 'xìn',
          after: '我们能学好中文。',
          answerChar: '信',
        },
        {
          num: 26,
          id: 'sbt14-q26',
          before: '我很喜欢听妈妈讲我小时候的',
          pinyin: 'gù',
          after: '事。',
          answerChar: '故',
        },
        {
          num: 27,
          id: 'sbt14-q27',
          before: '那个女生在电影里表演得特别好，所以她',
          pinyin: 'bèi',
          after: '大家记住了。',
          answerChar: '被',
        },
      ],
      part2Sentences: [
        {
          num: 28,
          id: 'sbt14-q28',
          keywordCn: '一块儿',
          keywordPinyin: 'yíkuàir',
          keywordVn: 'cùng nhau, cùng một chỗ',
          sampleCn: '下课以后，咱们一块儿去图书馆看书吧。',
          samplePinyin: 'Xiàkè yǐhòu, zánmen yíkuàir qù túshūguǎn kànshū ba.',
          sampleVn: 'Sau giờ học, chúng ta cùng nhau đến thư viện đọc sách nhé.',
        },
        {
          num: 29,
          id: 'sbt14-q29',
          keywordCn: '最后',
          keywordPinyin: 'zuìhòu',
          keywordVn: 'cuối cùng',
          sampleCn: '最后老师和校长也被叫起来一块儿跳舞。',
          samplePinyin: 'Zuìhòu lǎoshī hé xiàozhǎng yě bèi jiào qǐlái yíkuàir tiàowǔ.',
          sampleVn: 'Cuối cùng thầy cô và hiệu trưởng cũng được mời lên nhảy cùng nhau.',
        },
        {
          num: 30,
          id: 'sbt14-q30',
          keywordCn: '忘记',
          keywordPinyin: 'wàngjì',
          keywordVn: 'quên',
          sampleCn: '我忘记把校园卡放在哪儿了。',
          samplePinyin: 'Wǒ wàngjì bǎ xiàoyuánkǎ fàng zài nǎr le.',
          sampleVn: 'Tôi quên mất mình đã để thẻ sinh viên ở đâu rồi.',
        },
      ],
    },
  },

  /* ------------------------------ BÀI 15 ------------------------------ */
  15: {
    kind: 'sbt_mock',
    lessonId: 15,
    titleCn: '第十五课 · 模拟测练',
    titleVn: 'Bài 15 · Đề luyện Sách Bài Tập (30 câu)',
    ...buildSbtAudioFields(15),
    listening: {
      part1Numbers: [1, 2, 3],
      part2: [
        {
          num: 4,
          id: 'sbt15-q4',
          options: [
            { key: 'A', textCn: '鱼' },
            { key: 'B', textCn: '鸡肉' },
            { key: 'C', textCn: '鸡蛋面' },
          ],
        },
        {
          num: 5,
          id: 'sbt15-q5',
          options: [
            { key: 'A', textCn: '是南方人' },
            { key: 'B', textCn: '来这儿很久了' },
            { key: 'C', textCn: '在南方上的大学' },
          ],
        },
        {
          num: 6,
          id: 'sbt15-q6',
          options: [
            { key: 'A', textCn: '生病了' },
            { key: 'B', textCn: '有点儿累' },
            { key: 'C', textCn: '睡觉睡多了' },
          ],
        },
      ],
      part3: [
        {
          num: 7,
          id: 'sbt15-q7',
          options: [
            { key: 'A', textCn: '花茶' },
            { key: 'B', textCn: '绿茶' },
            { key: 'C', textCn: '红茶' },
          ],
        },
        {
          num: 8,
          id: 'sbt15-q8',
          options: [
            { key: 'A', textCn: '有高高的山' },
            { key: 'B', textCn: '有蓝色的鱼' },
            { key: 'C', textCn: '有很多游客' },
          ],
        },
        {
          num: 9,
          id: 'sbt15-q9',
          options: [
            { key: 'A', textCn: '很快乐' },
            { key: 'B', textCn: '对学习好' },
            { key: 'C', textCn: '对身体好' },
          ],
        },
        {
          num: 10,
          id: 'sbt15-q10',
          options: [
            { key: 'A', textCn: '看电视' },
            { key: 'B', textCn: '在外面玩' },
            { key: 'C', textCn: '玩电脑游戏' },
          ],
        },
      ],
    },
    reading: {
      part1Bank: [
        { key: 'A', textCn: '对，我去过中国十个以上的城市。' },
        { key: 'B', textCn: '我不太了解他，只跟他见过几次。' },
        { key: 'C', textCn: '我知道有一位老人很了解那里。' },
        { key: 'D', textCn: '不是的，昨晚看足球比赛，睡得太晚了。' },
        { key: 'F', textCn: '我明天要去南京旅游，把它放到朋友家了。' },
      ],
      part1Items: [
        { num: 11, id: 'sbt15-q11', textCn: '你和小王的关系怎么样？', correctKey: 'B' },
        { num: 12, id: 'sbt15-q12', textCn: '你平时也是十点多才起床吗？', correctKey: 'D' },
        { num: 13, id: 'sbt15-q13', textCn: '听说你对中国文化特别感兴趣？', correctKey: 'A' },
        { num: 14, id: 'sbt15-q14', textCn: '我记得你养了一条狗，怎么不见了？', correctKey: 'F' },
        { num: 15, id: 'sbt15-q15', textCn: '我想找个人给我讲讲那个城市的历史。', correctKey: 'C' },
      ],
      part2Bank: [
        { key: 'A', wordCn: '了解' },
        { key: 'B', wordCn: '游客' },
        { key: 'C', wordCn: '根据' },
        { key: 'D', wordCn: '遇见' },
        { key: 'F', wordCn: '附近' },
      ],
      part2Items: [
        {
          num: 16,
          id: 'sbt15-q16',
          lines: [
            {
              before: '大家可以',
              after: '自己的需要选择要买的东西。',
              hasBlank: true,
            },
          ],
          correctKey: 'C',
        },
        {
          num: 17,
          id: 'sbt15-q17',
          lines: [
            {
              before: '这些',
              after: '不一会儿就把要送人的礼物买好了。',
              hasBlank: true,
            },
          ],
          correctKey: 'B',
        },
        {
          num: 18,
          id: 'sbt15-q18',
          lines: [
            {
              before: '我家',
              after: '有个公园，我经常去公园的草地上看书。',
              hasBlank: true,
            },
          ],
          correctKey: 'F',
        },
        {
          num: 19,
          id: 'sbt15-q19',
          lines: [
            {
              speaker: 'A',
              before: '你',
              after: '黄河的历史吗？',
              hasBlank: true,
            },
            { speaker: 'B', before: '当然，我们上课的时候学过。' },
          ],
          correctKey: 'A',
        },
        {
          num: 20,
          id: 'sbt15-q20',
          lines: [
            { speaker: 'A', before: '你今天怎么回来这么晚？' },
            {
              speaker: 'B',
              before: '我在路上',
              after: '了一个老朋友，跟他聊了好久。',
              hasBlank: true,
            },
          ],
          correctKey: 'D',
        },
      ],
      part3Groups: [
        {
          id: 'sbt15-p3-g1',
          passageCn:
            '你看课文的时候别着急，一段一段地看，一个词一个词地看，一定能看懂的。',
          questions: [
            {
              num: 21,
              id: 'sbt15-q21',
              questionCn: '看课文的时候应该怎么做？',
              options: [
                { key: 'A', textCn: '慢慢看' },
                { key: 'B', textCn: '越看越快' },
                { key: 'C', textCn: '边写边看' },
              ],
              correctKey: 'A',
            },
          ],
        },
        {
          id: 'sbt15-p3-g2',
          passageCn:
            '他爸爸是音乐学校的校长，妈妈是有名的音乐老师，可是他对音乐没什么兴趣。他想以后做个医生，帮助那些生病的人。',
          questions: [
            {
              num: 22,
              id: 'sbt15-q22',
              questionCn: '他以后想做什么工作？',
              options: [
                { key: 'A', textCn: '校长' },
                { key: 'B', textCn: '医生' },
                { key: 'C', textCn: '音乐老师' },
              ],
              correctKey: 'B',
            },
          ],
        },
        {
          id: 'sbt15-p3-g3',
          passageCn:
            '我每天都刷牙，而且每次都刷三分钟以上，可是没想到还是牙疼。可能是因为最近一段时间，我吃了太多甜的东西。以后我应该少吃点儿甜的，有时间还要再去医院检查一下。',
          questions: [
            {
              num: 23,
              id: 'sbt15-q23',
              questionCn: '他为什么会牙疼？',
              options: [
                { key: 'A', textCn: '不是每天刷牙' },
                { key: 'B', textCn: '吃了太多甜的' },
                { key: 'C', textCn: '刷牙时间太短了' },
              ],
              correctKey: 'B',
            },
            {
              num: 24,
              id: 'sbt15-q24',
              questionCn: '他要做什么？',
              options: [
                { key: 'A', textCn: '多刷牙' },
                { key: 'B', textCn: '少吃东西' },
                { key: 'C', textCn: '去医院检查' },
              ],
              correctKey: 'C',
            },
          ],
        },
      ],
    },
    writing: {
      part1Pinyin: [
        {
          num: 25,
          id: 'sbt15-q25',
          before: '这',
          pinyin: 'duàn',
          after: '时间，我一直住在朋友家里。',
          answerChar: '段',
        },
        {
          num: 26,
          id: 'sbt15-q26',
          before: '中国银行在',
          pinyin: 'mǎ',
          after: '路的北边还是南边？',
          answerChar: '马',
        },
        {
          num: 27,
          id: 'sbt15-q27',
          before: '我家门前有一条小',
          pinyin: 'hé',
          after: '，我常去游泳。',
          answerChar: '河',
        },
      ],
      part2Sentences: [
        {
          num: 28,
          id: 'sbt15-q28',
          keywordCn: '聊',
          keywordPinyin: 'liáo',
          keywordVn: 'trò chuyện, nói chuyện',
          sampleCn: '下班后我请你吃晚饭，咱们边吃边聊。',
          samplePinyin: 'Xiàbān hòu wǒ qǐng nǐ chī wǎnfàn, zánmen biān chī biān liáo.',
          sampleVn: 'Tan làm tôi mời bạn ăn tối, chúng ta vừa ăn vừa trò chuyện.',
        },
        {
          num: 29,
          id: 'sbt15-q29',
          keywordCn: '经过',
          keywordPinyin: 'jīngguò',
          keywordVn: 'đi qua, trải qua',
          sampleCn: '每天上班我都会经过那个漂亮的公园。',
          samplePinyin: 'Měitiān shàngbān wǒ dōu huì jīngguò nàge piàoliang de gōngyuán.',
          sampleVn: 'Mỗi ngày đi làm tôi đều đi qua công viên xinh đẹp đó.',
        },
        {
          num: 30,
          id: 'sbt15-q30',
          keywordCn: '放学',
          keywordPinyin: 'fàngxué',
          keywordVn: 'tan học',
          sampleCn: '孩子们放学以后常在小区的大树下做游戏。',
          samplePinyin: 'Háizimen fàngxué yǐhòu cháng zài xiǎoqū de dàshù xià zuò yóuxì.',
          sampleVn: 'Các em nhỏ sau khi tan học thường chơi trò chơi dưới tán cây lớn trong khu dân cư.',
        },
      ],
    },
  },
};

/* ============================================================================
   DETERMINISTIC AUTO-GENERATOR FOR ANY LESSON (1..18 + Custom AI Lessons)
   ============================================================================ */

function deterministicPermute<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  if (arr.length <= 1) return arr;
  let state = (seed * 9301 + 49297) % 233280;
  for (let i = arr.length - 1; i > 0; i--) {
    state = (state * 9301 + 49297) % 233280;
    const j = state % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure order actually changed when possible
  const unchanged = arr.every((val, idx) => val === items[idx]);
  if (unchanged && arr.length > 1) {
    [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
  }
  return arr;
}

/**
 * Split a Chinese sentence into 3..5 readable semantic chunks for sentence-reordering exercises.
 */
function chunkChineseSentence(sentence: string, vocabList: VocabItem[]): string[] {
  const clean = sentence.replace(/[。？！?!]+$/g, '').trim();
  if (!clean) return [];

  // 1. If the sentence already has commas/clauses, split on commas first
  const clauses = clean
    .split(/[，,、；;：:]+/)
    .map((c) => c.trim())
    .filter(Boolean);

  if (clauses.length >= 3 && clauses.length <= 5) {
    return clauses;
  }

  // 2. Further split long clauses into 2-4 char semantic pieces, preserving lesson vocab intact
  const vocabHanzi = vocabList
    .map((v) => v.hanzi)
    .filter((h) => h.length >= 2)
    .sort((a, b) => b.length - a.length);

  const chunks: string[] = [];
  for (const clause of clauses) {
    if (clause.length <= 4) {
      chunks.push(clause);
      continue;
    }

    let cursor = 0;
    while (cursor < clause.length) {
      const rest = clause.slice(cursor);
      // Try matching a known vocab word at current position
      const matchedVocab = vocabHanzi.find((w) => rest.startsWith(w));
      if (matchedVocab && rest.length - matchedVocab.length !== 1) {
        chunks.push(matchedVocab);
        cursor += matchedVocab.length;
        continue;
      }

      const remaining = clause.length - cursor;
      if (remaining <= 4) {
        chunks.push(rest);
        break;
      }
      const step = remaining === 5 ? 2 : remaining >= 7 ? 3 : 2;
      chunks.push(clause.slice(cursor, cursor + step));
      cursor += step;
    }
  }

  // Merge if too many tiny chunks (> 5) so the puzzle stays pleasant and crisp
  while (chunks.length > 5) {
    let minPairIdx = 0;
    let minPairLen = Infinity;
    for (let i = 0; i < chunks.length - 1; i++) {
      const pairLen = chunks[i].length + chunks[i + 1].length;
      if (pairLen < minPairLen) {
        minPairLen = pairLen;
        minPairIdx = i;
      }
    }
    chunks.splice(minPairIdx, 2, chunks[minPairIdx] + chunks[minPairIdx + 1]);
  }

  return chunks;
}

function buildGeneratedHomework(
  lesson: LessonData,
  curriculum: HskCurriculum = 'hsk3'
): LessonHomework {
  const { primary, fallback } = getSbtAudioUrls(lesson.id, curriculum);
  const allTexts = lesson.texts;
  const allChoiceQs = allTexts.flatMap((t) =>
    t.choiceQuestions.map((q) => ({ text: t, q }))
  );

  // --- 1A. Listening True/False (3 items from lesson texts & choice questions) ---
  const trueFalse: HomeworkTrueFalseQuestion[] = [];
  for (let i = 0; i < 3; i++) {
    const src = allChoiceQs[i];
    if (src) {
      const correctOpt = src.q.options.find((o) => o.key === src.q.correctKey);
      const wrongOpt = src.q.options.find((o) => o.key !== src.q.correctKey);
      const makeTrue = i % 2 === 0;
      const chosenOpt = makeTrue ? correctOpt : wrongOpt ?? correctOpt;
      const firstTwoLines = src.text.lines
        .slice(0, 2)
        .map((l) => (l.speaker ? `${l.speaker}：${l.cn}` : l.cn))
        .join(' ');

      trueFalse.push({
        id: `hw${lesson.id}-tf-${i + 1}`,
        statementCn: `${src.q.questionCn.replace(/[？?]+$/, '')} → ${chosenOpt?.cn ?? ''}`,
        statementPinyin: `${src.q.questionPinyin} ${chosenOpt?.pinyin ?? ''}`.trim(),
        statementVn: `${src.q.questionVn.replace(/\?+$/, '')}: ${chosenOpt?.vn ?? ''}.`,
        audioScriptCn: firstTwoLines || src.text.subtitleCn,
        isTrue: makeTrue,
        explanationVn: makeTrue
          ? `Đúng. Theo ${src.text.titleCn}, đáp án chính xác là “${correctOpt?.cn ?? ''}” (${correctOpt?.vn ?? ''}).`
          : `Sai. Theo ${src.text.titleCn}, thông tin đúng phải là “${correctOpt?.cn ?? ''}” (${correctOpt?.vn ?? ''}).`,
      });
    } else {
      const fallbackText = allTexts[i % Math.max(1, allTexts.length)];
      const sampleLine = fallbackText?.lines[0];
      trueFalse.push({
        id: `hw${lesson.id}-tf-${i + 1}`,
        statementCn: sampleLine?.cn ?? `${lesson.titleCn}。`,
        statementPinyin: sampleLine?.pinyin ?? lesson.titlePinyin,
        statementVn: sampleLine?.vn ?? lesson.titleVn,
        audioScriptCn: sampleLine?.cn ?? lesson.titleCn,
        isTrue: true,
        explanationVn: `Đúng. Câu này trùng khớp với nội dung ${fallbackText?.titleCn ?? 'bài học'}.`,
      });
    }
  }

  // --- 1B. Listening MCQ (3 items, A/B/C/D) ---
  const listeningMcq: HomeworkMcqQuestion[] = [];
  const mcqStartIdx = allChoiceQs.length >= 6 ? 3 : 0;
  for (let i = 0; i < 3; i++) {
    const src = allChoiceQs[(mcqStartIdx + i) % Math.max(1, allChoiceQs.length)];
    if (src) {
      const existingCn = new Set(src.q.options.map((o) => o.cn));
      // Add a plausible 4th distractor option D from lesson vocabulary/other options
      const extraVocab = lesson.vocabulary.find(
        (v) => !existingCn.has(v.hanzi) && v.hanzi.length >= 2
      );
      const optionD: HomeworkMcqOption = {
        key: 'D',
        cn: extraVocab ? `关于“${extraVocab.hanzi}”` : '课文里没有提到',
        pinyin: extraVocab ? `guānyú "${extraVocab.pinyin}"` : 'kèwén lǐ méiyǒu tídào',
        vn: extraVocab
          ? `Liên quan đến “${extraVocab.meaning}”`
          : 'Không được nhắc tới trong bài',
      };

      const options: HomeworkMcqOption[] = [
        ...src.q.options.map((o) => ({
          key: o.key as HomeworkChoiceKey,
          cn: o.cn,
          pinyin: o.pinyin,
          vn: o.vn,
        })),
        optionD,
      ];

      const correctOpt = options.find((o) => o.key === src.q.correctKey);
      const scriptSnippet = src.text.lines
        .slice(0, 3)
        .map((l) => (l.speaker ? `${l.speaker}：${l.cn}` : l.cn))
        .join(' ');

      listeningMcq.push({
        id: `hw${lesson.id}-lmcq-${i + 1}`,
        questionCn: src.q.questionCn,
        questionPinyin: src.q.questionPinyin,
        questionVn: src.q.questionVn,
        audioScriptCn: scriptSnippet,
        options,
        correctKey: src.q.correctKey,
        explanationVn: `Đáp án đúng là ${src.q.correctKey} (${correctOpt?.cn ?? ''} — ${correctOpt?.vn ?? ''}) theo ${src.text.titleCn}.`,
      });
    }
  }

  // --- 2A. Fill-in-the-blank (4 items drawn from lesson fillBlankItems or vocab examples) ---
  const fillBlanks: HomeworkFillBlankQuestion[] = [];
  const chosenFillSource = lesson.fillBlankItems.slice(0, 4);
  if (chosenFillSource.length >= 4) {
    chosenFillSource.forEach((item, idx) => {
      const vocabMatch = lesson.vocabulary.find((v) => v.hanzi === item.answer);
      fillBlanks.push({
        id: `hw${lesson.id}-fb-${idx + 1}`,
        before: item.before,
        after: item.after,
        vn: item.vn,
        answer: item.answer,
        explanationVn: vocabMatch
          ? `“${vocabMatch.hanzi}” (${vocabMatch.pinyin}) nghĩa là “${vocabMatch.meaning}”, phù hợp ngữ cảnh câu.`
          : `Đáp án chuẩn là “${item.answer}”.`,
      });
    });
  } else {
    // Fallback using vocab examples if fillBlankItems has < 4 items
    const usableVocab = lesson.vocabulary.filter(
      (v) => v.examples[0]?.cn.includes(v.hanzi)
    );
    usableVocab.slice(0, 4).forEach((v, idx) => {
      const ex = v.examples[0];
      const pos = ex.cn.indexOf(v.hanzi);
      fillBlanks.push({
        id: `hw${lesson.id}-fb-${idx + 1}`,
        before: ex.cn.slice(0, pos),
        after: ex.cn.slice(pos + v.hanzi.length),
        vn: ex.vn,
        answer: v.hanzi,
        explanationVn: `“${v.hanzi}” (${v.pinyin}): ${v.meaning}.`,
      });
    });
  }

  const fillBlankWordBank = deterministicPermute(
    Array.from(new Set(fillBlanks.map((fb) => fb.answer))),
    lesson.id * 17 + 3
  );

  // --- 2B. Sentence Reorder (3 items from grammar examples / vocab examples) ---
  const candidateSentences: { cn: string; vn: string; note: string }[] = [];
  for (const gp of lesson.grammar) {
    for (const ex of gp.examples) {
      const cleanLen = normalizeChineseForCompare(ex.cn).length;
      if (cleanLen >= 7 && cleanLen <= 18 && !ex.cn.includes('A：')) {
        candidateSentences.push({
          cn: ex.cn,
          vn: ex.vn,
          note: `Vận dụng cấu trúc ngữ pháp “${gp.titleCn}” (${gp.titleVn}).`,
        });
      }
    }
  }
  if (candidateSentences.length < 3) {
    for (const v of lesson.vocabulary) {
      const ex = v.examples[0];
      if (!ex) continue;
      const cleanLen = normalizeChineseForCompare(ex.cn).length;
      if (cleanLen >= 7 && cleanLen <= 18) {
        candidateSentences.push({
          cn: ex.cn,
          vn: ex.vn,
          note: `Câu mẫu sử dụng từ mới “${v.hanzi}” (${v.meaning}).`,
        });
      }
    }
  }

  const reorder: HomeworkReorderQuestion[] = [];
  const usedReorderCn = new Set<string>();
  for (const cand of candidateSentences) {
    if (reorder.length >= 3) break;
    if (usedReorderCn.has(cand.cn)) continue;
    const answerTokens = chunkChineseSentence(cand.cn, lesson.vocabulary);
    if (answerTokens.length < 3) continue;
    usedReorderCn.add(cand.cn);
    const shuffled = deterministicPermute(
      answerTokens,
      lesson.id * 31 + reorder.length * 7 + 5
    );
    reorder.push({
      id: `hw${lesson.id}-ro-${reorder.length + 1}`,
      tokens: shuffled,
      answerTokens,
      answerCn: cand.cn,
      vn: cand.vn,
      explanationVn: cand.note,
    });
  }

  // --- 2C. Grammar & Usage MCQ (3 items drawn from lesson grammar + vocabulary) ---
  const grammarMcq: HomeworkGrammarMcqQuestion[] = [];
  const keys: HomeworkChoiceKey[] = ['A', 'B', 'C', 'D'];

  for (let i = 0; i < Math.min(2, lesson.grammar.length); i++) {
    const gp = lesson.grammar[i];
    const correctEx = gp.examples[0];
    const otherGps = lesson.grammar.filter((g) => g.number !== gp.number);

    // Question type: Identify the correct usage / meaning of the grammar point
    const distractorMeanings = [
      ...otherGps.map((g) => `${g.titleVn}`),
      'Biểu thị hành động đã kết thúc hoàn toàn trong quá khứ',
      'Dùng để hỏi đường hoặc khoảng cách địa lý',
      'Biểu thị sự từ chối lịch sự trong hội thoại',
    ].filter((d) => d !== gp.titleVn);

    const uniqueDistractors = Array.from(new Set(distractorMeanings)).slice(0, 3);
    const rawOptions = [
      { text: gp.titleVn, isCorrect: true },
      ...uniqueDistractors.map((t) => ({ text: t, isCorrect: false })),
    ];
    const permuted = deterministicPermute(rawOptions, lesson.id * 43 + i * 11);
    const correctIdx = permuted.findIndex((o) => o.isCorrect);

    grammarMcq.push({
      id: `hw${lesson.id}-gmcq-${grammarMcq.length + 1}`,
      promptCn: correctEx
        ? `Điểm ngữ pháp “${gp.titleCn}” trong câu “${correctEx.cn}” dùng để làm gì?`
        : `Điểm ngữ pháp “${gp.titleCn}” trong bài có chức năng nào sau đây?`,
      promptVn: gp.explanationVn.split(/[.。]/)[0]?.trim()
        ? 'Chọn cách hiểu đúng nhất theo trọng tâm ngữ pháp của bài.'
        : 'Chọn phương án đúng nhất.',
      options: permuted.map((o, idx) => ({
        key: keys[idx],
        text: o.text,
      })),
      correctKey: keys[Math.max(0, correctIdx)],
      explanationVn: `${gp.titleCn}: ${gp.titleVn}. ${gp.explanationVn.slice(0, 140)}${gp.explanationVn.length > 140 ? '…' : ''}`,
    });
  }

  // Add a vocabulary-meaning / context MCQ so grammarMcq always has 3 items
  const vocabPool = lesson.vocabulary.filter((v) => v.meaning.trim().length > 0);
  while (grammarMcq.length < 3 && vocabPool.length >= 4) {
    const targetIdx = (lesson.id + grammarMcq.length * 3) % vocabPool.length;
    const target = vocabPool[targetIdx];
    const distractors = vocabPool
      .filter((v) => v.hanzi !== target.hanzi && v.meaning !== target.meaning)
      .slice(0, 3);
    if (distractors.length < 3) break;

    const rawOptions = [
      { text: target.meaning, isCorrect: true },
      ...distractors.map((d) => ({ text: d.meaning, isCorrect: false })),
    ];
    const permuted = deterministicPermute(
      rawOptions,
      lesson.id * 59 + grammarMcq.length * 13
    );
    const correctIdx = permuted.findIndex((o) => o.isCorrect);

    grammarMcq.push({
      id: `hw${lesson.id}-gmcq-${grammarMcq.length + 1}`,
      promptCn: `Từ mới “${target.hanzi}” (${target.pinyin}) trong Bài ${lesson.id} có nghĩa là gì?`,
      promptVn: target.examples[0]
        ? `Ví dụ: ${target.examples[0].cn}`
        : `Từ loại: ${target.pos}`,
      options: permuted.map((o, idx) => ({
        key: keys[idx],
        text: o.text,
      })),
      correctKey: keys[Math.max(0, correctIdx)],
      explanationVn: `“${target.hanzi}” (${target.pinyin}, ${target.pos}) nghĩa là “${target.meaning}”.`,
    });
  }

  return {
    kind: 'generated',
    curriculum,
    audioMode: curriculum === 'hsk4' ? 'ai' : 'mp3',
    lessonId: lesson.id,
    titleCn: `${lesson.lessonNumberCn} · 课后作业`,
    titleVn: `Bài ${lesson.id}: ${lesson.titleVn}`,
    audioPrimaryUrl: primary,
    audioFallbackUrl: fallback,
    listening: {
      trueFalse,
      mcq: listeningMcq,
    },
    readingWriting: {
      fillBlankWordBank,
      fillBlanks,
      reorder,
      grammarMcq,
    },
  };
}

/**
 * Custom HSK 4 workbook homework registry (populated incrementally across batches).
 */
const HSK4_CUSTOM_HOMEWORK_MAP: Record<number, LessonHomework> = {
  ...HSK4_WORKBOOK_HOMEWORK_MAP,
};

/**
 * Retrieve custom homework set if configured for the lesson & curriculum; otherwise generate a
 * lesson-scoped homework set from the lesson's vocabulary, grammar, and texts.
 */
export function getHomeworkForLesson(
  lesson: LessonData,
  curriculum?: HskCurriculum
): LessonHomework {
  const resolvedCurriculum: HskCurriculum =
    curriculum ?? lesson.curriculum ?? 'hsk3';
  if (resolvedCurriculum === 'hsk4') {
    const customHsk4 = HSK4_CUSTOM_HOMEWORK_MAP[lesson.id];
    if (customHsk4) return customHsk4;
    return buildGeneratedHomework(lesson, 'hsk4');
  }
  const custom = CUSTOM_HOMEWORK_MAP[lesson.id];
  if (custom) return custom;
  return buildGeneratedHomework(lesson, 'hsk3');
}
