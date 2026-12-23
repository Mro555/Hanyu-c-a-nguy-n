import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_AUTO_PRONOUNCE,
  resolveInitialAutoPronounce,
  shouldAutoSpeakFlashcardOnCardChange,
  shouldAutoSpeakFlashcardOnFlip,
  shouldAutoSpeakVocabExpand,
  shouldAutoSpeakWordLookup,
} from './autoPronounce';

test('resolveInitialAutoPronounce defaults to true and respects saved false/true strings', () => {
  assert.equal(DEFAULT_AUTO_PRONOUNCE, true);
  assert.equal(resolveInitialAutoPronounce(null), true);
  assert.equal(resolveInitialAutoPronounce(''), true);
  assert.equal(resolveInitialAutoPronounce('true'), true);
  assert.equal(resolveInitialAutoPronounce('1'), true);
  assert.equal(resolveInitialAutoPronounce('false'), false);
  assert.equal(resolveInitialAutoPronounce('0'), false);
});

test('shouldAutoSpeakWordLookup only speaks when enabled and word is non-empty', () => {
  assert.equal(shouldAutoSpeakWordLookup(true, '周末'), true);
  assert.equal(shouldAutoSpeakWordLookup(false, '周末'), false);
  assert.equal(shouldAutoSpeakWordLookup(true, '   '), false);
  assert.equal(shouldAutoSpeakWordLookup(true, null), false);
});

test('shouldAutoSpeakVocabExpand speaks on expand (>= 0) and stays silent on collapse (-1) or when disabled', () => {
  assert.equal(shouldAutoSpeakVocabExpand(true, 0, '打算'), true);
  assert.equal(shouldAutoSpeakVocabExpand(true, 3, '跟'), true);
  assert.equal(shouldAutoSpeakVocabExpand(true, -1, '打算'), false);
  assert.equal(shouldAutoSpeakVocabExpand(false, 0, '打算'), false);
  assert.equal(shouldAutoSpeakVocabExpand(true, 0, ''), false);
});

test('shouldAutoSpeakFlashcardOnCardChange speaks only when front face shows Hanzi (!reverseSides)', () => {
  assert.equal(shouldAutoSpeakFlashcardOnCardChange(true, false, '面包'), true);
  // Reverse mode (Vietnamese front -> Hanzi back) must stay silent on card arrival
  assert.equal(shouldAutoSpeakFlashcardOnCardChange(true, true, '面包'), false);
  // Disabled auto-pronounce must stay strictly silent
  assert.equal(shouldAutoSpeakFlashcardOnCardChange(false, false, '面包'), false);
  assert.equal(shouldAutoSpeakFlashcardOnCardChange(true, false, ' '), false);
});

test('shouldAutoSpeakFlashcardOnFlip speaks only when flipping Vietnamese front to Hanzi back', () => {
  // Reverse sides: false -> true reveals Hanzi => speak!
  assert.equal(shouldAutoSpeakFlashcardOnFlip(true, true, false, true, '游戏'), true);
  // Reverse sides: flipping back true -> false => silent
  assert.equal(shouldAutoSpeakFlashcardOnFlip(true, true, true, false, '游戏'), false);
  // Normal sides (front already spoke Hanzi): flipping false -> true reveals Vietnamese => silent
  assert.equal(shouldAutoSpeakFlashcardOnFlip(true, false, false, true, '游戏'), false);
  // Disabled auto-pronounce => strictly silent
  assert.equal(shouldAutoSpeakFlashcardOnFlip(false, true, false, true, '游戏'), false);
});
