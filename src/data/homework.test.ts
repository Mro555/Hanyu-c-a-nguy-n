import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_LESSONS } from './index';
import {
  countHomeworkProgress,
  createEmptyHomeworkResponses,
  getHomeworkForLesson,
  getSbtAudioUrls,
  gradeHomework,
  SBT_MATCH_KEYS,
  updateHomeworkProgressMap,
} from './homework';
import { buildLessonSlides, getSectionStartIndices } from '../utils/slideBuilder';

test('getSbtAudioUrls generates exact primary URL-encoded Chinese filename and fallback path', () => {
  const l1 = getSbtAudioUrls(1);
  assert.equal(l1.primary, `/audio/sbt/${encodeURIComponent('第1课.mp3')}`);
  assert.equal(l1.fallback, '/audio/sbt/sbt-1.mp3');

  const l18 = getSbtAudioUrls(18);
  assert.equal(l18.primary, `/audio/sbt/${encodeURIComponent('第18课.mp3')}`);
  assert.equal(l18.fallback, '/audio/sbt/sbt-18.mp3');
});

test('Lessons 1–3 load verbatim New HSK 3 (3.0) SBT 30-question 模拟测练 sets with 17 auto-graded keys', () => {
  const expectedWritingChars: Record<number, string[]> = {
    1: ['急', '护', '重'],
    2: ['渴', '饮', '单'],
    3: ['卡', '灯', '层'],
  };
  const expectedKeywords: Record<number, string[]> = {
    1: ['以为', '应该', '好像'],
    2: ['马上', '热情', '选'],
    3: ['关', '搬', '打扫'],
  };

  for (const id of [1, 2, 3]) {
    const hw = getHomeworkForLesson(INITIAL_LESSONS[id]);
    assert.equal(hw.kind, 'sbt_mock', `Lesson ${id} must use official sbt_mock format`);
    assert.equal(hw.lessonId, id);
    assert.equal(hw.audioPrimaryUrl, `/audio/sbt/${encodeURIComponent(`第${id}课.mp3`)}`);
    assert.equal(hw.audioFallbackUrl, `/audio/sbt/sbt-${id}.mp3`);

    // Listening: 1-3, 4-6, 7-10 = 10 questions
    assert.deepEqual([...hw.listening.part1Numbers], [1, 2, 3]);
    assert.deepEqual(hw.listening.part2.map((q) => q.num), [4, 5, 6]);
    assert.deepEqual(hw.listening.part3.map((q) => q.num), [7, 8, 9, 10]);
    for (const q of [...hw.listening.part2, ...hw.listening.part3]) {
      assert.equal(q.options.length, 3);
      assert.deepEqual(q.options.map((o) => o.key), ['A', 'B', 'C']);
    }

    // Reading: 11-15 (5) + 16-20 (5) + 21-24 (4, with 23-24 sharing a passage) = 14 questions
    assert.deepEqual(hw.reading.part1Bank.map((b) => b.key), [...SBT_MATCH_KEYS]);
    assert.deepEqual(hw.reading.part1Items.map((q) => q.num), [11, 12, 13, 14, 15]);
    assert.deepEqual(hw.reading.part2Bank.map((b) => b.key), [...SBT_MATCH_KEYS]);
    assert.deepEqual(hw.reading.part2Items.map((q) => q.num), [16, 17, 18, 19, 20]);
    assert.equal(hw.reading.part3Groups.length, 3);
    assert.deepEqual(hw.reading.part3Groups[0].questions.map((q) => q.num), [21]);
    assert.deepEqual(hw.reading.part3Groups[1].questions.map((q) => q.num), [22]);
    assert.deepEqual(hw.reading.part3Groups[2].questions.map((q) => q.num), [23, 24]);

    // Writing: 25-27 (3 Pinyin chars) + 28-30 (3 sentence keywords) = 6 questions
    assert.deepEqual(hw.writing.part1Pinyin.map((q) => q.num), [25, 26, 27]);
    assert.deepEqual(
      hw.writing.part1Pinyin.map((q) => q.answerChar),
      expectedWritingChars[id]
    );
    assert.deepEqual(hw.writing.part2Sentences.map((q) => q.num), [28, 29, 30]);
    assert.deepEqual(
      hw.writing.part2Sentences.map((q) => q.keywordCn),
      expectedKeywords[id]
    );
  }
});

test('gradeHomework auto-grades all 20 canonical SBT items (Questions 1–3 & 11–27) accurately for Lessons 1–3', () => {
  const part1Keys: Record<number, Record<number, 'A' | 'B' | 'C'>> = {
    1: { 1: 'A', 2: 'C', 3: 'B' },
    2: { 1: 'A', 2: 'C', 3: 'B' },
    3: { 1: 'B', 2: 'A', 3: 'C' },
  };

  for (const id of [1, 2, 3]) {
    const hw = getHomeworkForLesson(INITIAL_LESSONS[id]);
    assert.equal(hw.kind, 'sbt_mock');

    const empty = createEmptyHomeworkResponses();
    const emptyGrade = gradeHomework(hw, empty);
    assert.equal(emptyGrade.correct, 0);
    assert.equal(emptyGrade.total, 20);
    assert.equal(emptyGrade.listeningTotal, 3);
    assert.equal(emptyGrade.readingTotal, 14);
    assert.equal(emptyGrade.writingTotal, 3);
    assert.equal(emptyGrade.percentage, 0);

    // Perfect answers for 1–3 & 11–27 (including spaces around Hanzi input)
    const perfect = createEmptyHomeworkResponses();
    perfect.sbtListening = { ...part1Keys[id] };
    for (const q of hw.reading.part1Items) perfect.sbtReadingMatch[q.num] = q.correctKey;
    for (const q of hw.reading.part2Items) perfect.sbtReadingFill[q.num] = q.correctKey;
    for (const g of hw.reading.part3Groups) {
      for (const q of g.questions) perfect.sbtReadingMcq[q.num] = q.correctKey;
    }
    for (const q of hw.writing.part1Pinyin) {
      perfect.sbtWritingPinyin[q.num] = ` ${q.answerChar} `;
    }

    const prog = countHomeworkProgress(hw, perfect);
    assert.equal(prog.autoGradedAnswered, 20);
    assert.equal(prog.autoGradedTotal, 20);
    assert.equal(prog.totalQuestions, 30);

    const fullGrade = gradeHomework(hw, perfect);
    assert.equal(fullGrade.correct, 20);
    assert.equal(fullGrade.listeningCorrect, 3);
    assert.equal(fullGrade.readingCorrect, 14);
    assert.equal(fullGrade.writingCorrect, 3);
    assert.equal(fullGrade.percentage, 100);
  }
});

test('Lessons 16–18 continue generating complete fallback homework sets and grade cleanly with Part 1 Q1–3', () => {
  for (let id = 16; id <= 18; id++) {
    const lesson = INITIAL_LESSONS[id];
    assert.ok(lesson, `Lesson ${id} must exist`);

    const hw = getHomeworkForLesson(lesson);
    assert.equal(hw.kind, 'generated', `Lesson ${id} should use generated fallback`);
    assert.equal(hw.lessonId, id);
    assert.equal(hw.audioPrimaryUrl, `/audio/sbt/${encodeURIComponent(`第${id}课.mp3`)}`);
    assert.equal(hw.audioFallbackUrl, `/audio/sbt/sbt-${id}.mp3`);

    assert.ok(hw.listening.trueFalse.length >= 3);
    assert.ok(hw.listening.mcq.length >= 3);
    assert.ok(hw.readingWriting.fillBlanks.length >= 4);
    assert.ok(hw.readingWriting.reorder.length >= 3);
    assert.ok(hw.readingWriting.grammarMcq.length >= 3);
  }

  // Grade Lesson 16 generated set (including Q1–3: C, B, A)
  const hw16 = getHomeworkForLesson(INITIAL_LESSONS[16]);
  assert.equal(hw16.kind, 'generated');
  const perfect = createEmptyHomeworkResponses();
  perfect.sbtListening = { 1: 'C', 2: 'B', 3: 'A' };
  for (const q of hw16.listening.trueFalse) perfect.trueFalse[q.id] = q.isTrue;
  for (const q of hw16.listening.mcq) perfect.listeningMcq[q.id] = q.correctKey;
  for (const q of hw16.readingWriting.fillBlanks) perfect.fillBlank[q.id] = q.answer;
  for (const q of hw16.readingWriting.reorder) {
    const used = new Set<number>();
    perfect.reorder[q.id] = q.answerTokens.map((tok) => {
      const idx = q.tokens.findIndex((t, i) => t === tok && !used.has(i));
      used.add(idx);
      return idx;
    });
  }
  for (const q of hw16.readingWriting.grammarMcq) perfect.grammarMcq[q.id] = q.correctKey;

  const fullGrade = gradeHomework(hw16, perfect);
  assert.equal(fullGrade.correct, fullGrade.total);
  assert.equal(fullGrade.percentage, 100);
});

test('updateHomeworkProgressMap keeps highest score and handles schema total upgrade cleanly', () => {
  const highGrade = {
    correct: 15,
    total: 17,
    percentage: 88,
    listeningCorrect: 0,
    listeningTotal: 0,
    readingCorrect: 12,
    readingTotal: 14,
    writingCorrect: 3,
    writingTotal: 3,
    itemResults: {},
  };
  const lowGrade = { ...highGrade, correct: 10, percentage: 59 };

  let map = updateHomeworkProgressMap({}, 2, highGrade, 1000);
  assert.equal(map[2].bestCorrect, 15);
  assert.equal(map[2].total, 17);
  assert.equal(map[2].attempts, 1);

  map = updateHomeworkProgressMap(map, 2, lowGrade, 2000);
  assert.equal(map[2].bestCorrect, 15);
  assert.equal(map[2].lastCorrect, 10);
  assert.equal(map[2].attempts, 2);

  // Schema upgrade from legacy total=16 to SBT total=17 resets best cleanly to new total
  const legacyMap = {
    1: {
      lessonId: 1,
      bestCorrect: 16,
      total: 16,
      bestPercentage: 100,
      lastCorrect: 16,
      attempts: 1,
      completedAt: 500,
    },
  };
  const upgraded = updateHomeworkProgressMap(legacyMap, 1, lowGrade, 3000);
  assert.equal(upgraded[1].total, 17);
  assert.equal(upgraded[1].bestCorrect, 10);
  assert.equal(upgraded[1].bestPercentage, 59);
});

test('buildLessonSlides includes homework slide and sectionStarts.homework points directly to it', () => {
  const slides = buildLessonSlides(INITIAL_LESSONS[5]);
  const starts = getSectionStartIndices(slides);
  const hwSlide = slides[starts.homework];
  assert.ok(hwSlide, 'Homework slide must exist at sectionStarts.homework');
  assert.equal(hwSlide.type, 'homework');
  assert.equal(hwSlide.section, 'homework');
});
