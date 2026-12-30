import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_LESSONS } from './index';
import {
  HSK3_LISTENING_PART1_MAP,
  SBT_PART1_EXAMPLE_CARD_D,
  createEmptyHomeworkResponses,
  countHomeworkProgress,
  getAssignedQuestionsForCard,
  getHomeworkForLesson,
  getHsk3ListeningPart1Data,
  getListeningPart1ItemId,
  gradeHomework,
} from './homework';
import { HSK4_INITIAL_LESSONS } from './hsk4';

const EXPECTED_ANSWERS: Record<number, { 1: string; 2: string; 3: string }> = {
  1: { 1: 'A', 2: 'C', 3: 'B' },
  2: { 1: 'A', 2: 'C', 3: 'B' },
  3: { 1: 'B', 2: 'A', 3: 'C' },
  4: { 1: 'C', 2: 'B', 3: 'A' },
  5: { 1: 'C', 2: 'B', 3: 'A' },
  6: { 1: 'A', 2: 'C', 3: 'B' },
  7: { 1: 'A', 2: 'C', 3: 'B' },
  8: { 1: 'A', 2: 'C', 3: 'B' },
  9: { 1: 'C', 2: 'A', 3: 'B' },
  10: { 1: 'A', 2: 'B', 3: 'C' },
  11: { 1: 'C', 2: 'B', 3: 'A' },
  12: { 1: 'C', 2: 'B', 3: 'A' },
  13: { 1: 'A', 2: 'C', 3: 'B' },
  14: { 1: 'A', 2: 'B', 3: 'C' },
  15: { 1: 'A', 2: 'B', 3: 'C' },
  16: { 1: 'C', 2: 'B', 3: 'A' },
  17: { 1: 'B', 2: 'A', 3: 'C' },
  18: { 1: 'B', 2: 'C', 3: 'A' },
};

test('All 18 HSK 3 lessons define 4 illustration cards A/B/C/D with shared Example D and exact answer keys', () => {
  assert.equal(Object.keys(HSK3_LISTENING_PART1_MAP).length, 18);

  for (let id = 1; id <= 18; id++) {
    const data = getHsk3ListeningPart1Data(id);
    assert.ok(data, `Lesson ${id} must have Part 1 data`);
    assert.equal(data.cards.length, 4);
    assert.deepEqual(
      data.cards.map((c) => c.key),
      ['A', 'B', 'C', 'D']
    );

    const cardD = data.cards[3];
    assert.equal(cardD.key, 'D');
    assert.equal(cardD.emoji, '📞');
    assert.equal(cardD.titleVn, SBT_PART1_EXAMPLE_CARD_D.titleVn);
    assert.equal(cardD.keywordsCn, '打电话找张经理开会');
    assert.equal(cardD.isExample, true);

    assert.deepEqual(data.answers, EXPECTED_ANSWERS[id]);
    assert.ok(data.hintsVn[1].length > 10);
    assert.ok(data.hintsVn[2].length > 10);
    assert.ok(data.hintsVn[3].length > 10);
  }

  // Verify Lesson 18 compact labels
  const l18 = getHsk3ListeningPart1Data(18)!;
  assert.equal(l18.cards[0].titleVn, 'Hình A (SBT Bài 18)');
  assert.equal(l18.cards[1].titleVn, 'Hình B (SBT Bài 18)');
  assert.equal(l18.cards[2].titleVn, 'Hình C (SBT Bài 18)');
});

test('getAssignedQuestionsForCard tracks selected question badges cleanly', () => {
  const picks = { 1: 'A' as const, 2: 'C' as const, 3: 'A' as const };
  assert.deepEqual(getAssignedQuestionsForCard(picks, 'A'), [1, 3]);
  assert.deepEqual(getAssignedQuestionsForCard(picks, 'B'), []);
  assert.deepEqual(getAssignedQuestionsForCard(picks, 'C'), [2]);
  assert.deepEqual(getAssignedQuestionsForCard(picks, 'D'), []);
});

test('gradeHomework auto-grades Q1–3 into total score for SBT Mock lessons (1–15) and HSK 3 generated lessons (16–18)', () => {
  // SBT Mock Lesson 1 (1: A, 2: C, 3: B)
  const hw1 = getHomeworkForLesson(INITIAL_LESSONS[1], 'hsk3');
  assert.equal(hw1.kind, 'sbt_mock');
  const res1 = createEmptyHomeworkResponses();
  res1.sbtListening = { 1: 'A', 2: 'C', 3: 'A' }; // 2 right, 1 wrong

  const prog1 = countHomeworkProgress(hw1, res1);
  assert.equal(prog1.autoGradedTotal, 20);
  assert.equal(prog1.autoGradedAnswered, 3);

  const grade1 = gradeHomework(hw1, res1);
  assert.equal(grade1.listeningTotal, 3);
  assert.equal(grade1.listeningCorrect, 2);
  assert.equal(grade1.total, 20);
  assert.equal(grade1.correct, 2);
  assert.equal(grade1.itemResults[getListeningPart1ItemId(1, 1)].correct, true);
  assert.equal(grade1.itemResults[getListeningPart1ItemId(1, 2)].correct, true);
  assert.equal(grade1.itemResults[getListeningPart1ItemId(1, 3)].correct, false);

  // HSK 3 Generated Lesson 18 (1: B, 2: C, 3: A)
  const hw18 = getHomeworkForLesson(INITIAL_LESSONS[18], 'hsk3');
  assert.equal(hw18.kind, 'generated');
  const res18 = createEmptyHomeworkResponses();
  res18.sbtListening = { 1: 'B', 2: 'C', 3: 'A' };
  const grade18 = gradeHomework(hw18, res18);
  assert.equal(grade18.listeningCorrect, 3);
  assert.equal(grade18.itemResults[getListeningPart1ItemId(18, 1)].correct, true);
  assert.equal(grade18.itemResults[getListeningPart1ItemId(18, 2)].correct, true);
  assert.equal(grade18.itemResults[getListeningPart1ItemId(18, 3)].correct, true);
});

test('HSK 4 generated homework does NOT include HSK 3 SBT Part 1 questions', () => {
  const hsk4L3 = HSK4_INITIAL_LESSONS[3];
  const hw = getHomeworkForLesson(hsk4L3, 'hsk4');
  assert.equal(hw.kind, 'generated');
  assert.equal(hw.curriculum, 'hsk4');

  const res = createEmptyHomeworkResponses();
  res.sbtListening = { 1: 'B', 2: 'A', 3: 'C' };
  const grade = gradeHomework(hw, res);
  assert.equal(grade.listeningCorrect, 0);
  assert.equal(grade.itemResults[getListeningPart1ItemId(3, 1)], undefined);
});
