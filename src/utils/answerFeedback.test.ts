import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveOptionFeedbackState,
  getAnswerOptionClassName,
  getAnswerBadgeClassName,
  getTextDialogueLogoDotStatus,
} from './answerFeedback';

test('resolveOptionFeedbackState: when user picks CORRECT, only correct option is green and zero are red', () => {
  const options = ['A', 'B', 'C', 'D'];
  const correctKey = 'B';
  const userPick = 'B';

  const states = options.map((opt) =>
    resolveOptionFeedbackState({
      revealed: true,
      isCorrectOption: opt === correctKey,
      isSelected: opt === userPick,
    })
  );

  assert.deepEqual(states, ['neutral', 'correct', 'neutral', 'neutral']);
  assert.equal(states.filter((s) => s === 'wrong').length, 0);
  assert.equal(states.filter((s) => s === 'correct').length, 1);
});

test('resolveOptionFeedbackState: when user picks WRONG, ONLY selected wrong option is red AND correct option is ALWAYS green', () => {
  const options = ['A', 'B', 'C', 'D'];
  const correctKey = 'C';
  const userPick = 'A';

  const states = options.map((opt) =>
    resolveOptionFeedbackState({
      revealed: true,
      isCorrectOption: opt === correctKey,
      isSelected: opt === userPick,
    })
  );

  assert.deepEqual(states, ['wrong', 'neutral', 'correct', 'neutral']);
  assert.equal(states.filter((s) => s === 'wrong').length, 1);
  assert.equal(states.filter((s) => s === 'correct').length, 1);
});

test('resolveOptionFeedbackState: when revealed with no user pick (e.g. teacher mode / unanswered submit), correct is green and zero are red', () => {
  const options = ['A', 'B', 'C'];
  const correctKey = 'C';

  const states = options.map((opt) =>
    resolveOptionFeedbackState({
      revealed: true,
      isCorrectOption: opt === correctKey,
      isSelected: false,
    })
  );

  assert.deepEqual(states, ['neutral', 'neutral', 'correct']);
});

test('resolveOptionFeedbackState: before reveal, selected option is selected and others are neutral', () => {
  assert.equal(
    resolveOptionFeedbackState({
      revealed: false,
      isCorrectOption: true,
      isSelected: false,
    }),
    'neutral'
  );
  assert.equal(
    resolveOptionFeedbackState({
      revealed: false,
      isCorrectOption: false,
      isSelected: true,
    }),
    'selected'
  );
});

test('getAnswerOptionClassName & getAnswerBadgeClassName emit theme-locked utility classes', () => {
  assert.match(getAnswerOptionClassName('correct', 'neutral-cls'), /answer-opt-correct/);
  assert.match(getAnswerOptionClassName('wrong', 'neutral-cls'), /answer-opt-wrong/);
  assert.equal(getAnswerOptionClassName('neutral', 'neutral-cls'), 'neutral-cls');
  assert.equal(getAnswerBadgeClassName('correct', 'badge-neutral'), 'answer-opt-correct-badge');
  assert.equal(getAnswerBadgeClassName('wrong', 'badge-neutral'), 'answer-opt-wrong-badge');
});

test('getTextDialogueLogoDotStatus reflects active pro/auto-scroll/vocab modes', () => {
  assert.deepEqual(
    getTextDialogueLogoDotStatus({ mobileTab: 'text', autoScroll: false, proMode: 'normal' }),
    { active: false, tone: 'none' }
  );
  assert.deepEqual(
    getTextDialogueLogoDotStatus({ mobileTab: 'text', autoScroll: true, proMode: 'normal' }),
    { active: true, tone: 'emerald' }
  );
  assert.deepEqual(
    getTextDialogueLogoDotStatus({ mobileTab: 'vocab', autoScroll: false, proMode: 'normal' }),
    { active: true, tone: 'emerald' }
  );
  assert.deepEqual(
    getTextDialogueLogoDotStatus({ mobileTab: 'text', autoScroll: false, proMode: 'native' }),
    { active: true, tone: 'amber' }
  );
  assert.deepEqual(
    getTextDialogueLogoDotStatus({ mobileTab: 'text', autoScroll: true, proMode: 'dictation' }),
    { active: true, tone: 'amber' }
  );
});
