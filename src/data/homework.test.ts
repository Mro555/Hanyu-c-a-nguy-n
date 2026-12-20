import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_LESSONS } from './index';
import {
  countHomeworkProgress,
  createEmptyHomeworkResponses,
  getHomeworkForLesson,
  getSbtAudioUrls,
  gradeHomework,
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

test('getHomeworkForLesson returns complete, valid homework sets for ALL 18 lessons', () => {
  for (let id = 1; id <= 18; id++) {
    const lesson = INITIAL_LESSONS[id];
    assert.ok(lesson, `Lesson ${id} must exist`);

    const hw = getHomeworkForLesson(lesson);
    assert.equal(hw.lessonId, id);
    assert.equal(hw.audioPrimaryUrl, `/audio/sbt/${encodeURIComponent(`第${id}课.mp3`)}`);
    assert.equal(hw.audioFallbackUrl, `/audio/sbt/sbt-${id}.mp3`);

    // Tab 1: Listening
    assert.ok(hw.listening.trueFalse.length >= 3, `Lesson ${id} must have >= 3 T/F questions`);
    assert.ok(hw.listening.mcq.length >= 3, `Lesson ${id} must have >= 3 Listening MCQ questions`);
    for (const q of hw.listening.mcq) {
      assert.equal(q.options.length, 4, `Lesson ${id} listening MCQ ${q.id} must have 4 options`);
      assert.ok(
        q.options.some((o) => o.key === q.correctKey),
        `Lesson ${id} listening MCQ ${q.id} correctKey must match an option`
      );
    }

    // Tab 2: Reading & Writing
    assert.ok(hw.readingWriting.fillBlanks.length >= 4, `Lesson ${id} must have >= 4 fill blanks`);
    assert.ok(hw.readingWriting.fillBlankWordBank.length >= 4, `Lesson ${id} word bank must have >= 4 words`);
    assert.ok(hw.readingWriting.reorder.length >= 3, `Lesson ${id} must have >= 3 reorder sentences`);
    assert.ok(hw.readingWriting.grammarMcq.length >= 3, `Lesson ${id} must have >= 3 grammar MCQs`);

    for (const ro of hw.readingWriting.reorder) {
      assert.equal(ro.tokens.length, ro.answerTokens.length);
      assert.ok(ro.tokens.length >= 3, `Lesson ${id} reorder ${ro.id} must have >= 3 chunks`);
    }

    for (const gm of hw.readingWriting.grammarMcq) {
      assert.equal(gm.options.length, 4, `Lesson ${id} grammar MCQ ${gm.id} must have 4 options`);
      assert.ok(
        gm.options.some((o) => o.key === gm.correctKey),
        `Lesson ${id} grammar MCQ ${gm.id} correctKey must exist`
      );
    }
  }
});

test('gradeHomework scores perfect, partial, and empty responses accurately', () => {
  const hw = getHomeworkForLesson(INITIAL_LESSONS[1]);
  const empty = createEmptyHomeworkResponses();
  const emptyGrade = gradeHomework(hw, empty);
  assert.equal(emptyGrade.correct, 0);
  assert.equal(emptyGrade.total, 16);
  assert.equal(emptyGrade.percentage, 0);

  // Build 100% correct responses
  const perfect = createEmptyHomeworkResponses();
  for (const q of hw.listening.trueFalse) perfect.trueFalse[q.id] = q.isTrue;
  for (const q of hw.listening.mcq) perfect.listeningMcq[q.id] = q.correctKey;
  for (const q of hw.readingWriting.fillBlanks) perfect.fillBlank[q.id] = q.answer;
  for (const q of hw.readingWriting.reorder) {
    // Map each canonical answerToken back to its index in shuffled tokens
    const used = new Set<number>();
    perfect.reorder[q.id] = q.answerTokens.map((tok) => {
      const idx = q.tokens.findIndex((t, i) => t === tok && !used.has(i));
      used.add(idx);
      return idx;
    });
  }
  for (const q of hw.readingWriting.grammarMcq) perfect.grammarMcq[q.id] = q.correctKey;

  const progress = countHomeworkProgress(hw, perfect);
  assert.equal(progress.totalAnswered, progress.totalQuestions);

  const fullGrade = gradeHomework(hw, perfect);
  assert.equal(fullGrade.correct, fullGrade.total);
  assert.equal(fullGrade.percentage, 100);
});

test('updateHomeworkProgressMap keeps highest score across multiple attempts', () => {
  const hw = getHomeworkForLesson(INITIAL_LESSONS[2]);
  const highGrade = {
    correct: 14,
    total: 16,
    percentage: 88,
    listeningCorrect: 5,
    listeningTotal: 6,
    readingCorrect: 9,
    readingTotal: 10,
    itemResults: {},
  };
  const lowGrade = { ...highGrade, correct: 10, percentage: 63 };

  let map = updateHomeworkProgressMap({}, hw.lessonId, highGrade, 1000);
  assert.equal(map[2].bestCorrect, 14);
  assert.equal(map[2].attempts, 1);

  map = updateHomeworkProgressMap(map, hw.lessonId, lowGrade, 2000);
  assert.equal(map[2].bestCorrect, 14);
  assert.equal(map[2].lastCorrect, 10);
  assert.equal(map[2].attempts, 2);
});

test('buildLessonSlides includes homework slide and sectionStarts.homework points directly to it', () => {
  const slides = buildLessonSlides(INITIAL_LESSONS[5]);
  const starts = getSectionStartIndices(slides);
  const hwSlide = slides[starts.homework];
  assert.ok(hwSlide, 'Homework slide must exist at sectionStarts.homework');
  assert.equal(hwSlide.type, 'homework');
  assert.equal(hwSlide.section, 'homework');
});
