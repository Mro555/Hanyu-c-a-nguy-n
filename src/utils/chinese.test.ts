import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMergedDictionary,
  detectPinyinTone,
  extractHanziChars,
  formatPartOfSpeech,
  gradeChoiceQuiz,
  gradeFillBlank,
  segmentChineseText,
  splitHighlightParts,
  splitPinyinSyllables,
  validateAndNormalizeLesson,
} from './chinese';
import { parseVocabNotes, updateVocabNoteMap } from './vocabNotes';
import {
  advanceLearnQueueState,
  buildCombinedPathSession,
  buildCombinedSession,
  buildDesertStageQuestions,
  buildDictationTiles,
  buildFlashcardDeck,
  buildGateSmashRounds,
  buildGrammarClozeDeck,
  buildMatchPairs,
  buildMultipleChoiceOptions,
  buildOfflineLessonDialogue,
  buildReadingClozePassage,
  buildSpeakingPrompts,
  checkDictationAnswer,
  checkDictationWithMode,
  checkGrammarClozeAnswer,
  checkVietnameseMeaningAnswer,
  createInitialLearnState,
  detectUsedTargetWords,
  diffSpokenChinese,
  evaluateSpeakingResponse,
} from './flashcardEngine';
import {
  advanceLearnSessionState,
  createLearnSessionState,
  getExpectedTotalQuestions,
  getLearnSegmentProgress,
  gradeLearnAnswer,
  gradeVietnameseMeaningAnswer,
  LEARN_SEGMENT_SIZE,
} from './learnEngine';
import { buildLessonSlides, getSectionStartIndices } from './slideBuilder';
import {
  DEFAULT_READING_SETTINGS,
  detectSwipeDirection,
  MOBILE_AUTO_BREAKPOINT,
  parsePersistedReadingSettings,
  resolveInitialSlideFontSize,
  resolveInitialTheme,
  resolveInitialViewMode,
  SLIDE_FONT_SCALE_MAP,
  STORAGE_SLIDE_FONT_SIZE_KEY,
} from './layoutMode';
import { BASE_DICTIONARY } from '../data/dictionary';
import { LESSON_1 } from '../data/lessonsData';
import {
  INITIAL_LESSONS,
  LESSON_2,
  LESSON_3,
  LESSON_4,
  LESSON_5,
  LESSON_6,
  LESSON_7,
  LESSON_8,
  LESSON_9,
  LESSON_10,
  LESSON_11,
  LESSON_12,
  LESSON_13,
  LESSON_14,
  LESSON_15,
  LESSON_16,
  LESSON_17,
  LESSON_18,
  NEW_HSK3_OUTLINES,
} from '../data/index';
import type { LessonData } from '../types/lesson';

function collectLessonChineseTexts(lesson: LessonData): string[] {
  const texts: string[] = [
    lesson.titleCn,
    ...lesson.warmupMatches.map((m) => m.hanzi),
    ...lesson.warmupQuestions.map((q) => q.cn),
    ...lesson.vocabulary.flatMap((v) => [v.hanzi, ...v.examples.map((e) => e.cn)]),
    ...lesson.grammar.flatMap((g) => [
      ...g.examples.map((e) => e.cn),
      ...g.practice.flatMap((p) => [p.prompt, p.answer]),
    ]),
    ...lesson.texts.flatMap((t) => [
      t.subtitleCn,
      ...t.lines.map((l) => l.cn),
      ...t.choiceQuestions.flatMap((q) => [
        q.questionCn,
        ...q.options.map((o) => o.cn),
      ]),
      ...t.openQuestions.flatMap((q) => [q.questionCn, q.answerCn]),
    ]),
    ...lesson.fillBlankWordBank,
    ...lesson.fillBlankItems.flatMap((fb) => [fb.before, fb.after, fb.answer]),
    ...lesson.activities.flatMap((a) => a.sampleDialogue.map((d) => d.cn)),
    ...lesson.cultureEgg.culturalTips.map((tip) => tip.cn),
  ];

  if (lesson.studySummary) {
    texts.push(...lesson.studySummary.grammarChecklist.map((g) => g.exampleCn));
  }

  return texts;
}

test('detectPinyinTone accurately detects tones 1 through 5', () => {
  assert.equal(detectPinyinTone('shēn'), 1);
  assert.equal(detectPinyinTone('wéi'), 2);
  assert.equal(detectPinyinTone('yǐ'), 3);
  assert.equal(detectPinyinTone('shòu'), 4);
  assert.equal(detectPinyinTone('de'), 5);
  assert.equal(detectPinyinTone('li'), 5);
});

test('splitPinyinSyllables splits multi-syllable words with correct tones', () => {
  const parts = splitPinyinSyllables('yǐwéi');
  assert.equal(parts.length, 2);
  assert.deepEqual(parts[0], { text: 'yǐ', tone: 3 });
  assert.deepEqual(parts[1], { text: 'wéi', tone: 2 });

  const phrase = splitPinyinSyllables('kàn shàngqù');
  const tones = phrase.filter((p) => p.text.trim() !== '').map((p) => p.tone);
  assert.deepEqual(tones, [4, 4, 4]);
});

test('segmentChineseText segments sentences using longest-match dictionary words', () => {
  const { dict, vocabSet } = buildMergedDictionary(BASE_DICTIONARY, LESSON_1.vocabulary);
  const segs = segmentChineseText('我们去机场服务台问问护照吧！', dict, vocabSet);
  const words = segs.map((s) => s.text);
  assert.ok(words.includes('我们'));
  assert.ok(words.includes('机场'));
  assert.ok(words.includes('服务台'));
  assert.ok(words.includes('护照'));
  assert.equal(segs.find((s) => s.text === '服务台')?.isNewVocab, true);
  assert.equal(segs.find((s) => s.text === '护照')?.isNewVocab, true);
  assert.equal(segs.find((s) => s.text === '我们')?.isNewVocab, false);
  assert.equal(segs.find((s) => s.text === '！')?.isChinese, false);
});

test('splitHighlightParts isolates target vocab occurrences for red highlighting', () => {
  const parts = splitHighlightParts('别着急，我们慢慢找。', '着急');
  assert.equal(parts.length, 3);
  assert.deepEqual(parts[1], { text: '着急', highlighted: true });
});

test('extractHanziChars returns only CJK characters', () => {
  assert.deepEqual(extractHanziChars('服务台 (fúwùtái)'), ['服', '务', '台']);
});

test('buildLessonSlides generates complete Lesson 1 slide deck covering all 27 vocab, 3 grammar, 4 texts, and 10 fill-blanks', () => {
  const slides = buildLessonSlides(LESSON_1);
  assert.equal(slides[0].type, 'cover');
  assert.equal(slides[1].type, 'warmup');
  assert.equal(slides[slides.length - 2].type, 'ending');
  assert.equal(slides[slides.length - 1].type, 'homework');

  const vocabSlides = slides.filter((s) => s.type === 'vocab');
  assert.equal(vocabSlides.length, 1);
  const totalVocab = vocabSlides.reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(totalVocab, 27);

  const grammarSlides = slides.filter((s) => s.type === 'grammar');
  assert.equal(grammarSlides.length, 3);

  const dialogueSlides = slides.filter((s) => s.type === 'text_dialogue');
  assert.equal(dialogueSlides.length, 4);

  const fillBlankSlides = slides.filter((s) => s.type === 'exercise_fillblank');
  assert.equal(fillBlankSlides.length, 2);

  const indices = getSectionStartIndices(slides);
  assert.equal(indices.cover, 0);
  assert.equal(indices.warmup, 1);
  assert.ok(indices.vocab > indices.warmup);
  assert.equal(slides[indices.vocab].type, 'vocab');
  assert.equal(slides[indices.vocab].vocabItems?.length, 27);
  assert.ok(indices.grammar > indices.vocab);
  assert.ok(indices.text > indices.grammar);
  assert.ok(indices.practice > indices.text);

  // Every single one of all 18 lessons must consolidate 100% of its vocab into strictly 1 vocab slide
  for (let id = 1; id <= 18; id++) {
    const lesson = INITIAL_LESSONS[id];
    const deck = buildLessonSlides(lesson);
    const vSlides = deck.filter((s) => s.type === 'vocab');
    assert.equal(vSlides.length, 1, `Lesson ${id} must have strictly 1 consolidated vocab slide`);
    assert.equal(vSlides[0].vocabItems?.length, lesson.vocabulary.length);
    const secIdx = getSectionStartIndices(deck);
    assert.equal(deck[secIdx.vocab].type, 'vocab', `Lesson ${id} header quick-jump must land directly on vocab slide`);
  }
});

test('Lesson 2 and Lesson 3 are registered and build complete slide decks including Study Summary', () => {
  assert.ok(INITIAL_LESSONS[1]);
  assert.ok(INITIAL_LESSONS[2]);
  assert.ok(INITIAL_LESSONS[3]);

  assert.equal(NEW_HSK3_OUTLINES.find((o) => o.id === 1)?.hasFullContent, true);
  assert.equal(NEW_HSK3_OUTLINES.find((o) => o.id === 2)?.hasFullContent, true);
  assert.equal(NEW_HSK3_OUTLINES.find((o) => o.id === 3)?.hasFullContent, true);

  // Lesson 2: 28 vocab, 3 grammar, 4 texts, 10 fill-blanks
  const slides2 = buildLessonSlides(LESSON_2);
  const vocab2 = slides2
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab2, 28);
  assert.equal(slides2.filter((s) => s.type === 'grammar').length, 3);
  assert.equal(slides2.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides2.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_2.fillBlankItems.length, 10);

  // Lesson 3: 26 vocab, 3 grammar, 4 texts, 10 fill-blanks + study_summary slide
  const slides3 = buildLessonSlides(LESSON_3);
  const vocab3 = slides3
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab3, 26);
  assert.equal(slides3.filter((s) => s.type === 'grammar').length, 3);
  assert.equal(slides3.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides3.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_3.fillBlankItems.length, 10);
  assert.equal(slides3[slides3.length - 3].type, 'study_summary');
  assert.equal(slides3[slides3.length - 2].type, 'ending');
  assert.equal(slides3[slides3.length - 1].type, 'homework');
  assert.equal(LESSON_3.studySummary?.grammarChecklist.length, 9);
});

test('Lesson 4 and Lesson 5 are registered and build complete slide decks', () => {
  assert.ok(INITIAL_LESSONS[4]);
  assert.ok(INITIAL_LESSONS[5]);
  assert.equal(NEW_HSK3_OUTLINES.find((o) => o.id === 4)?.hasFullContent, true);
  assert.equal(NEW_HSK3_OUTLINES.find((o) => o.id === 5)?.hasFullContent, true);

  // Lesson 4: 27 vocab, 3 grammar, 4 texts, 10 fill-blanks
  const slides4 = buildLessonSlides(LESSON_4);
  const vocab4 = slides4
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab4, 27);
  assert.equal(slides4.filter((s) => s.type === 'grammar').length, 3);
  assert.equal(slides4.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides4.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_4.fillBlankItems.length, 10);
  assert.equal(LESSON_4.fillBlankWordBank.length, 10);

  // Lesson 5: 27 vocab, 4 grammar, 4 texts, 10 fill-blanks
  const slides5 = buildLessonSlides(LESSON_5);
  const vocab5 = slides5
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab5, 27);
  assert.equal(slides5.filter((s) => s.type === 'grammar').length, 4);
  assert.equal(slides5.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides5.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_5.fillBlankItems.length, 10);
  assert.equal(LESSON_5.fillBlankWordBank.length, 10);
});

test('Lesson 6 and Lesson 7 are registered and build complete slide decks including Lesson 4–6 Study Summary', () => {
  assert.ok(INITIAL_LESSONS[6]);
  assert.ok(INITIAL_LESSONS[7]);
  assert.equal(NEW_HSK3_OUTLINES.find((o) => o.id === 6)?.hasFullContent, true);
  assert.equal(NEW_HSK3_OUTLINES.find((o) => o.id === 7)?.hasFullContent, true);

  // Lesson 6: 27 vocab (26 numbered + proper noun 北京南站), 3 grammar, 4 texts, 10 fill-blanks + study_summary
  const slides6 = buildLessonSlides(LESSON_6);
  const vocab6 = slides6
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab6, 27);
  assert.equal(slides6.filter((s) => s.type === 'grammar').length, 3);
  assert.equal(slides6.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides6.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_6.fillBlankItems.length, 10);
  assert.equal(LESSON_6.fillBlankWordBank.length, 10);
  assert.equal(slides6[slides6.length - 3].type, 'study_summary');
  assert.equal(slides6[slides6.length - 3].label, '学习小结 · Tổng kết Bài 4–6');
  assert.equal(slides6[slides6.length - 2].type, 'ending');
  assert.equal(slides6[slides6.length - 1].type, 'homework');
  assert.equal(LESSON_6.studySummary?.grammarChecklist.length, 10);

  // Lesson 7: 27 vocab, 4 grammar, 4 texts, 10 fill-blanks
  const slides7 = buildLessonSlides(LESSON_7);
  const vocab7 = slides7
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab7, 27);
  assert.equal(slides7.filter((s) => s.type === 'grammar').length, 4);
  assert.equal(slides7.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides7.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_7.fillBlankItems.length, 10);
  assert.equal(LESSON_7.fillBlankWordBank.length, 10);
});

test('Lesson 8 and Lesson 9 are registered and build complete slide decks including Lesson 7–9 Study Summary', () => {
  assert.ok(INITIAL_LESSONS[8]);
  assert.ok(INITIAL_LESSONS[9]);
  assert.equal(NEW_HSK3_OUTLINES.find((o) => o.id === 8)?.hasFullContent, true);
  assert.equal(NEW_HSK3_OUTLINES.find((o) => o.id === 9)?.hasFullContent, true);

  // Lesson 8: 28 vocab, 4 grammar, 4 texts, 10 fill-blanks + cultureEgg 在中国看病
  const slides8 = buildLessonSlides(LESSON_8);
  const vocab8 = slides8
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab8, 28);
  assert.equal(slides8.filter((s) => s.type === 'grammar').length, 4);
  assert.equal(slides8.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides8.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_8.fillBlankItems.length, 10);
  assert.equal(LESSON_8.fillBlankWordBank.length, 10);
  assert.ok(LESSON_8.cultureEgg.titleCn.includes('在中国看病'));

  // Lesson 9: 28 vocab (26 numbered + 2 proper nouns 奥运会 & 刘长春), 3 grammar, 4 texts, 10 fill-blanks + study_summary (7–9)
  const slides9 = buildLessonSlides(LESSON_9);
  const vocab9 = slides9
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab9, 28);
  assert.ok(LESSON_9.vocabulary.some((v) => v.hanzi === '奥运会'));
  assert.ok(LESSON_9.vocabulary.some((v) => v.hanzi === '刘长春'));
  assert.equal(slides9.filter((s) => s.type === 'grammar').length, 3);
  assert.equal(slides9.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides9.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_9.fillBlankItems.length, 10);
  assert.equal(LESSON_9.fillBlankWordBank.length, 10);
  assert.equal(slides9[slides9.length - 3].type, 'study_summary');
  assert.equal(slides9[slides9.length - 3].label, '学习小结 · Tổng kết Bài 7–9');
  assert.equal(slides9[slides9.length - 2].type, 'ending');
  assert.equal(slides9[slides9.length - 1].type, 'homework');
  assert.equal(LESSON_9.studySummary?.grammarChecklist.length, 11);
});

test('Lesson 10 and Lesson 11 are registered and build complete slide decks', () => {
  assert.ok(INITIAL_LESSONS[10]);
  assert.ok(INITIAL_LESSONS[11]);
  assert.equal(NEW_HSK3_OUTLINES.find((o) => o.id === 10)?.hasFullContent, true);
  assert.equal(NEW_HSK3_OUTLINES.find((o) => o.id === 11)?.hasFullContent, true);

  // Lesson 10: 28 vocab, 3 grammar, 4 texts, 10 fill-blanks + cultureEgg 中国的义务教育
  const slides10 = buildLessonSlides(LESSON_10);
  const vocab10 = slides10
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab10, 28);
  assert.equal(slides10.filter((s) => s.type === 'grammar').length, 3);
  assert.equal(slides10.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides10.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_10.fillBlankItems.length, 10);
  assert.equal(LESSON_10.fillBlankWordBank.length, 10);
  assert.ok(LESSON_10.cultureEgg.titleCn.includes('中国的义务教育'));

  // Lesson 11: 28 vocab (27 numbered + proper noun 老张), 4 grammar, 4 texts, 10 fill-blanks
  const slides11 = buildLessonSlides(LESSON_11);
  const vocab11 = slides11
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab11, 28);
  assert.ok(LESSON_11.vocabulary.some((v) => v.hanzi === '老张'));
  assert.equal(slides11.filter((s) => s.type === 'grammar').length, 4);
  assert.equal(slides11.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides11.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_11.fillBlankItems.length, 10);
  assert.equal(LESSON_11.fillBlankWordBank.length, 10);
});

test('Lesson 12 and Lesson 13 are registered and build complete slide decks including Lesson 10–12 Study Summary', () => {
  assert.ok(INITIAL_LESSONS[12]);
  assert.ok(INITIAL_LESSONS[13]);
  assert.equal(NEW_HSK3_OUTLINES.find((o) => o.id === 12)?.hasFullContent, true);
  assert.equal(NEW_HSK3_OUTLINES.find((o) => o.id === 13)?.hasFullContent, true);

  // Lesson 12: 27 vocab, 4 grammar, 4 texts, 10 fill-blanks + cultureEgg 中国四季的代表城市 + study_summary (10–12)
  const slides12 = buildLessonSlides(LESSON_12);
  const vocab12 = slides12
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab12, 27);
  assert.equal(slides12.filter((s) => s.type === 'grammar').length, 4);
  assert.equal(slides12.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides12.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_12.fillBlankItems.length, 10);
  assert.equal(LESSON_12.fillBlankWordBank.length, 10);
  assert.ok(LESSON_12.cultureEgg.titleCn.includes('中国四季的代表城市'));
  assert.equal(slides12[slides12.length - 3].type, 'study_summary');
  assert.equal(slides12[slides12.length - 3].label, '学习小结 · Tổng kết Bài 10–12');
  assert.equal(slides12[slides12.length - 2].type, 'ending');
  assert.equal(slides12[slides12.length - 1].type, 'homework');
  assert.equal(LESSON_12.studySummary?.grammarChecklist.length, 11);

  // Lesson 13: 28 vocab (27 numbered + proper noun 英国), 3 grammar, 4 texts, 10 fill-blanks
  const slides13 = buildLessonSlides(LESSON_13);
  const vocab13 = slides13
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab13, 28);
  assert.ok(LESSON_13.vocabulary.some((v) => v.hanzi === '英国'));
  assert.equal(slides13.filter((s) => s.type === 'grammar').length, 3);
  assert.equal(slides13.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides13.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_13.fillBlankItems.length, 10);
  assert.equal(LESSON_13.fillBlankWordBank.length, 10);
});

test('Lesson 14 and Lesson 15 are registered and build complete slide decks including Lesson 13–15 Study Summary', () => {
  assert.ok(INITIAL_LESSONS[14]);
  assert.ok(INITIAL_LESSONS[15]);
  assert.equal(NEW_HSK3_OUTLINES.find((o) => o.id === 14)?.hasFullContent, true);
  assert.equal(NEW_HSK3_OUTLINES.find((o) => o.id === 15)?.hasFullContent, true);

  // Lesson 14: 27 vocab, 3 grammar, 4 texts, 10 fill-blanks
  const slides14 = buildLessonSlides(LESSON_14);
  const vocab14 = slides14
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab14, 27);
  assert.equal(slides14.filter((s) => s.type === 'grammar').length, 3);
  assert.equal(slides14.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides14.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_14.fillBlankItems.length, 10);
  assert.equal(LESSON_14.fillBlankWordBank.length, 10);

  // Lesson 15: 26 vocab (24 numbered + proper nouns 南京, 黄河), 4 grammar, 4 texts, 10 fill-blanks + cultureEgg 长江与黄河 + study_summary (13–15)
  const slides15 = buildLessonSlides(LESSON_15);
  const vocab15 = slides15
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab15, 26);
  assert.ok(LESSON_15.vocabulary.some((v) => v.hanzi === '南京'));
  assert.ok(LESSON_15.vocabulary.some((v) => v.hanzi === '黄河'));
  assert.equal(slides15.filter((s) => s.type === 'grammar').length, 4);
  assert.equal(slides15.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides15.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_15.fillBlankItems.length, 10);
  assert.equal(LESSON_15.fillBlankWordBank.length, 10);
  assert.ok(LESSON_15.cultureEgg.titleCn.includes('长江与黄河'));
  assert.equal(slides15[slides15.length - 3].type, 'study_summary');
  assert.equal(slides15[slides15.length - 3].label, '学习小结 · Tổng kết Bài 13–15');
  assert.equal(slides15[slides15.length - 2].type, 'ending');
  assert.equal(slides15[slides15.length - 1].type, 'homework');
  assert.equal(LESSON_15.studySummary?.grammarChecklist.length, 10);
});

test('Lessons 16, 17, and 18 are registered, all 18/18 outlines are unlocked, and Lesson 18 includes Study Summary 16–18', () => {
  assert.ok(INITIAL_LESSONS[16]);
  assert.ok(INITIAL_LESSONS[17]);
  assert.ok(INITIAL_LESSONS[18]);
  assert.equal(NEW_HSK3_OUTLINES.length, 18);
  assert.equal(
    NEW_HSK3_OUTLINES.every((o) => o.hasFullContent),
    true,
    'All 18/18 HSK 3 lessons should be unlocked'
  );

  // Lesson 16: 26 vocab, 4 grammar, 4 texts, 10 fill-blanks + cultureEgg 大熊猫的“明星”生活
  const slides16 = buildLessonSlides(LESSON_16);
  const vocab16 = slides16
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab16, 26);
  assert.equal(slides16.filter((s) => s.type === 'grammar').length, 4);
  assert.equal(slides16.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides16.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_16.fillBlankItems.length, 10);
  assert.equal(LESSON_16.fillBlankWordBank.length, 10);
  assert.ok(LESSON_16.cultureEgg.titleCn.includes('大熊猫'));

  // Lesson 17: 27 vocab, 4 grammar, 4 texts, 10 fill-blanks
  const slides17 = buildLessonSlides(LESSON_17);
  const vocab17 = slides17
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab17, 27);
  assert.equal(slides17.filter((s) => s.type === 'grammar').length, 4);
  assert.equal(slides17.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides17.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_17.fillBlankItems.length, 10);
  assert.equal(LESSON_17.fillBlankWordBank.length, 10);

  // Lesson 18: 29 vocab (28 numbered + proper noun 春节), 4 grammar, 4 texts, 10 fill-blanks + study_summary (16–18)
  const slides18 = buildLessonSlides(LESSON_18);
  const vocab18 = slides18
    .filter((s) => s.type === 'vocab')
    .reduce((sum, s) => sum + (s.vocabItems?.length ?? 0), 0);
  assert.equal(vocab18, 29);
  assert.ok(LESSON_18.vocabulary.some((v) => v.hanzi === '春节'));
  assert.equal(slides18.filter((s) => s.type === 'grammar').length, 4);
  assert.equal(slides18.filter((s) => s.type === 'text_dialogue').length, 4);
  assert.equal(slides18.filter((s) => s.type === 'exercise_fillblank').length, 2);
  assert.equal(LESSON_18.fillBlankItems.length, 10);
  assert.equal(LESSON_18.fillBlankWordBank.length, 10);
  assert.equal(slides18[slides18.length - 3].type, 'study_summary');
  assert.equal(slides18[slides18.length - 3].label, '学习小结 · Tổng kết Bài 16–18');
  assert.equal(slides18[slides18.length - 2].type, 'ending');
  assert.equal(slides18[slides18.length - 1].type, 'homework');
  assert.equal(LESSON_18.studySummary?.grammarChecklist.length, 12);
});

test('100% of Chinese characters and words in Lessons 2–18 resolve with valid Pinyin and Vietnamese meaning', () => {
  for (const lesson of [LESSON_2, LESSON_3, LESSON_4, LESSON_5, LESSON_6, LESSON_7, LESSON_8, LESSON_9, LESSON_10, LESSON_11, LESSON_12, LESSON_13, LESSON_14, LESSON_15, LESSON_16, LESSON_17, LESSON_18]) {
    const { dict, vocabSet } = buildMergedDictionary(BASE_DICTIONARY, lesson.vocabulary);
    const missing = new Set<string>();
    for (const sentence of collectLessonChineseTexts(lesson)) {
      const segs = segmentChineseText(sentence, dict, vocabSet);
      for (const seg of segs) {
        if (seg.isChinese) {
          if (!seg.entry?.pinyin || seg.entry.meaning === 'Chữ Hán') {
            missing.add(seg.text);
          }
        }
      }
    }
    assert.deepEqual(
      Array.from(missing),
      [],
      `Lesson ${lesson.id} has missing dictionary entries: ${Array.from(missing).join(', ')}`
    );
  }
});

test('gradeFillBlank and gradeChoiceQuiz calculate accurate scores', () => {
  const fbGrade = gradeFillBlank(LESSON_1.fillBlankItems.slice(0, 3), {
    1: '以为',
    2: '身高',
    3: '护照', // wrong
  });
  assert.equal(fbGrade.correct, 2);
  assert.equal(fbGrade.total, 3);
  assert.equal(fbGrade.percentage, 67);
  assert.equal(fbGrade.details[1], true);
  assert.equal(fbGrade.details[3], false);

  const quizGrade = gradeChoiceQuiz(LESSON_1.texts[0].choiceQuestions, {
    'q1-1': 'B',
    'q1-2': 'A',
  });
  assert.equal(quizGrade.correct, 2);
  assert.equal(quizGrade.percentage, 100);
});

test('validateAndNormalizeLesson normalizes AI-parsed lesson JSON safely and rejects invalid input', () => {
  assert.throws(() => validateAndNormalizeLesson(null, 2));
  assert.throws(() => validateAndNormalizeLesson({ titleCn: '' }, 2));

  const normalized = validateAndNormalizeLesson(
    {
      id: 2,
      lessonNumberCn: '第二课',
      titleCn: '房间里又干净又安静',
      titlePinyin: 'Fángjiān lǐ yòu gānjìng yòu ānjìng',
      titleVn: 'Trong phòng vừa sạch sẽ vừa yên tĩnh',
      vocabulary: [
        { hanzi: '干净', pinyin: 'gānjìng', pos: '形', meaning: 'sạch sẽ' },
      ],
      texts: [
        {
          titleCn: '课文一',
          lines: [{ speaker: '刘明', cn: '这个房间真干净！', pinyin: 'Zhège fángjiān zhēn gānjìng!', vn: 'Căn phòng này sạch thật!' }],
        },
      ],
    },
    2
  );

  assert.equal(normalized.id, 2);
  assert.equal(normalized.isCustom, true);
  assert.equal(normalized.vocabulary.length, 1);
  assert.equal(normalized.vocabulary[0].stt, 1);
  assert.equal(normalized.texts[0].lines[0].speakerColor, 'red');
});

test('resolveInitialViewMode honors saved preference and auto-selects mobile below 768px', () => {
  assert.equal(resolveInitialViewMode('desktop', 390), 'desktop');
  assert.equal(resolveInitialViewMode('mobile', 1440), 'mobile');
  assert.equal(resolveInitialViewMode(null, 390), 'mobile');
  assert.equal(resolveInitialViewMode(null, MOBILE_AUTO_BREAKPOINT - 1), 'mobile');
  assert.equal(resolveInitialViewMode(null, MOBILE_AUTO_BREAKPOINT), 'desktop');
  assert.equal(resolveInitialViewMode('invalid', 1280), 'desktop');
  assert.equal(resolveInitialViewMode('invalid', 600), 'mobile');
});

test('detectSwipeDirection recognizes left/right swipes and ignores vertical scrolling or short taps', () => {
  assert.equal(detectSwipeDirection(300, 400, 200, 410), 'next');
  assert.equal(detectSwipeDirection(100, 400, 220, 415), 'prev');
  assert.equal(detectSwipeDirection(200, 400, 180, 405), null);
  assert.equal(detectSwipeDirection(200, 400, 130, 250), null);
});

test('resolveInitialTheme defaults to light and honors saved dark mode', () => {
  assert.equal(resolveInitialTheme('dark'), 'dark');
  assert.equal(resolveInitialTheme('light'), 'light');
  assert.equal(resolveInitialTheme(null), 'light');
  assert.equal(resolveInitialTheme('unknown'), 'light');
});

test('resolveInitialSlideFontSize defaults to medium (1.40x), honors saved values, and maps exact scale ratios', () => {
  assert.equal(STORAGE_SLIDE_FONT_SIZE_KEY, 'slideFontSize');
  assert.equal(resolveInitialSlideFontSize(null), 'medium');
  assert.equal(resolveInitialSlideFontSize(''), 'medium');
  assert.equal(resolveInitialSlideFontSize('invalid'), 'medium');
  assert.equal(resolveInitialSlideFontSize('small'), 'small');
  assert.equal(resolveInitialSlideFontSize('medium'), 'medium');
  assert.equal(resolveInitialSlideFontSize('large'), 'large');
  assert.deepEqual(SLIDE_FONT_SCALE_MAP, {
    small: 1.15,
    medium: 1.4,
    large: 1.65,
  });
});

test('parsePersistedReadingSettings safely restores valid settings and falls back on malformed JSON', () => {
  assert.deepEqual(parsePersistedReadingSettings(null), DEFAULT_READING_SETTINGS);
  assert.deepEqual(parsePersistedReadingSettings('{bad-json'), DEFAULT_READING_SETTINGS);

  const restored = parsePersistedReadingSettings(
    JSON.stringify({
      pinyinMode: 'vocab',
      showTranslation: false,
      speechRate: 1.25,
      teacherMode: true,
    })
  );
  assert.deepEqual(restored, {
    pinyinMode: 'vocab',
    showTranslation: false,
    speechRate: 1.25,
    teacherMode: true,
    maskedSpeaker: null,
  });

  const sanitized = parsePersistedReadingSettings(
    JSON.stringify({
      pinyinMode: 'invalid',
      speechRate: 99,
      showTranslation: 'nope',
      teacherMode: true,
    })
  );
  assert.equal(sanitized.pinyinMode, 'all');
  assert.equal(sanitized.speechRate, 1.0);
  assert.equal(sanitized.showTranslation, true);
  assert.equal(sanitized.teacherMode, true);
});

test('formatPartOfSpeech converts all Chinese, Vietnamese, English, and compound POS tags cleanly', () => {
  assert.equal(formatPartOfSpeech('名'), 'Danh từ');
  assert.equal(formatPartOfSpeech('dt.'), 'Danh từ');
  assert.equal(formatPartOfSpeech('n.'), 'Danh từ');
  assert.equal(formatPartOfSpeech('动'), 'Động từ');
  assert.equal(formatPartOfSpeech('đgt.'), 'Động từ');
  assert.equal(formatPartOfSpeech('v.'), 'Động từ');
  assert.equal(formatPartOfSpeech('形'), 'Tính từ');
  assert.equal(formatPartOfSpeech('tt.'), 'Tính từ');
  assert.equal(formatPartOfSpeech('adj.'), 'Tính từ');
  assert.equal(formatPartOfSpeech('副'), 'Phó từ');
  assert.equal(formatPartOfSpeech('phó.'), 'Phó từ');
  assert.equal(formatPartOfSpeech('adv.'), 'Phó từ');
  assert.equal(formatPartOfSpeech('代'), 'Đại từ');
  assert.equal(formatPartOfSpeech('đt.'), 'Đại từ');
  assert.equal(formatPartOfSpeech('pron.'), 'Đại từ');
  assert.equal(formatPartOfSpeech('量'), 'Lượng từ');
  assert.equal(formatPartOfSpeech('lượng.'), 'Lượng từ');
  assert.equal(formatPartOfSpeech('m.'), 'Lượng từ');
  assert.equal(formatPartOfSpeech('数'), 'Số từ');
  assert.equal(formatPartOfSpeech('số.'), 'Số từ');
  assert.equal(formatPartOfSpeech('num.'), 'Số từ');
  assert.equal(formatPartOfSpeech('数量'), 'Số lượng từ');
  assert.equal(formatPartOfSpeech('sl.'), 'Số lượng từ');
  assert.equal(formatPartOfSpeech('介'), 'Giới từ');
  assert.equal(formatPartOfSpeech('giới.'), 'Giới từ');
  assert.equal(formatPartOfSpeech('prep.'), 'Giới từ');
  assert.equal(formatPartOfSpeech('连'), 'Liên từ');
  assert.equal(formatPartOfSpeech('liên.'), 'Liên từ');
  assert.equal(formatPartOfSpeech('conj.'), 'Liên từ');
  assert.equal(formatPartOfSpeech('助'), 'Trợ từ');
  assert.equal(formatPartOfSpeech('trợ.'), 'Trợ từ');
  assert.equal(formatPartOfSpeech('part.'), 'Trợ từ');
  assert.equal(formatPartOfSpeech('能愿'), 'Động từ năng nguyện');
  assert.equal(formatPartOfSpeech('助动'), 'Động từ năng nguyện');
  assert.equal(formatPartOfSpeech('đtnn.'), 'Động từ năng nguyện');
  assert.equal(formatPartOfSpeech('叹'), 'Thán từ');
  assert.equal(formatPartOfSpeech('ct.'), 'Thán từ');
  assert.equal(formatPartOfSpeech('拟声'), 'Từ tượng thanh');
  assert.equal(formatPartOfSpeech('tượng.'), 'Từ tượng thanh');
  assert.equal(formatPartOfSpeech('前缀'), 'Tiền tố');
  assert.equal(formatPartOfSpeech('ttố.'), 'Tiền tố');
  assert.equal(formatPartOfSpeech('后缀'), 'Hậu tố');
  assert.equal(formatPartOfSpeech('htố.'), 'Hậu tố');
  assert.equal(formatPartOfSpeech('专名'), 'Danh từ riêng');
  assert.equal(formatPartOfSpeech('动/名'), 'Động từ / Danh từ');
  assert.equal(formatPartOfSpeech('đgt./tt.'), 'Động từ / Tính từ');

  // Verify zero Chinese characters remain for any POS across BASE_DICTIONARY and Lessons 1-7
  const hasCjk = /[\u4e00-\u9fff]/;
  for (const entry of Object.values(BASE_DICTIONARY)) {
    const formatted = formatPartOfSpeech(entry.pos);
    assert.equal(
      hasCjk.test(formatted),
      false,
      `Untranslated Chinese POS in BASE_DICTIONARY[${entry.hanzi}]: ${entry.pos} -> ${formatted}`
    );
  }
  for (const lesson of Object.values(INITIAL_LESSONS)) {
    for (const v of lesson.vocabulary) {
      const formatted = formatPartOfSpeech(v.pos);
      assert.equal(
        hasCjk.test(formatted),
        false,
        `Untranslated Chinese POS in Lesson ${lesson.id} (${v.hanzi}): ${v.pos} -> ${formatted}`
      );
    }
  }
});

test('vocabNotes helpers parse, update, preserve line breaks, and delete empty notes safely', () => {
  assert.deepEqual(parseVocabNotes(null), {});
  assert.deepEqual(parseVocabNotes('{invalid'), {});
  assert.deepEqual(parseVocabNotes('[]'), {});

  const initial = parseVocabNotes(JSON.stringify({ 像: 'Nhân đứng cạnh con voi\nGiống như voi!' }));
  assert.equal(initial['像'], 'Nhân đứng cạnh con voi\nGiống như voi!');

  const added = updateVocabNoteMap(initial, '高铁', 'Cao thiết = Tàu cao tốc');
  assert.equal(added['高铁'], 'Cao thiết = Tàu cao tốc');
  assert.equal(added['像'], 'Nhân đứng cạnh con voi\nGiống như voi!');

  const removed = updateVocabNoteMap(added, '高铁', '   \n  ');
  assert.equal('高铁' in removed, false);
  assert.equal(removed['像'], 'Nhân đứng cạnh con voi\nGiống như voi!');
});

test('buildFlashcardDeck builds deduplicated decks for current, bookmarks, and all scopes', () => {
  const currentDeck = buildFlashcardDeck('current', LESSON_1, [], INITIAL_LESSONS);
  assert.equal(currentDeck.length, LESSON_1.vocabulary.length);
  assert.equal(currentDeck[0].hanzi, LESSON_1.vocabulary[0].hanzi);

  const bookmarksDeck = buildFlashcardDeck(
    'bookmarks',
    LESSON_1,
    [
      {
        hanzi: '护照',
        pinyin: 'hùzhào',
        meaning: 'hộ chiếu',
        pos: '名',
        hskLevel: 'HSK 3',
        lessonId: 1,
        savedAt: 1,
      },
      {
        hanzi: '护照',
        pinyin: 'hùzhào',
        meaning: 'hộ chiếu',
        pos: '名',
        hskLevel: 'HSK 3',
        lessonId: 1,
        savedAt: 2,
      },
    ],
    INITIAL_LESSONS
  );
  assert.equal(bookmarksDeck.length, 1);
  assert.equal(bookmarksDeck[0].hanzi, '护照');

  const allDeck = buildFlashcardDeck('all', LESSON_1, [], INITIAL_LESSONS);
  assert.ok(allDeck.length > LESSON_1.vocabulary.length);
  const uniqueHanzi = new Set(allDeck.map((c) => c.hanzi));
  assert.equal(uniqueHanzi.size, allDeck.length);
});

test('diffSpokenChinese evaluates exact and partial Chinese pronunciation accurately', () => {
  const exact = diffSpokenChinese('我们去机场接你们！', '我们去机场接你们');
  assert.equal(exact.accuracy, 100);
  assert.equal(exact.matchedCount, 8);
  assert.equal(exact.diffs.every((d) => d.matched), true);

  const partial = diffSpokenChinese('我们去机场', '我们机场');
  assert.equal(partial.totalCount, 5);
  assert.equal(partial.matchedCount, 4);
  assert.equal(partial.accuracy, 80);
  assert.equal(partial.diffs[2].char, '去');
  assert.equal(partial.diffs[2].matched, false);
});

test('checkDictationAnswer matches Hanzi, toned Pinyin, and toneless Pinyin flexibly', () => {
  assert.equal(checkDictationAnswer('服务台', '服务台', 'fúwùtái'), true);
  assert.equal(checkDictationAnswer('fúwùtái', '服务台', 'fúwùtái'), true);
  assert.equal(checkDictationAnswer('fu wu tai', '服务台', 'fúwùtái'), true);
  assert.equal(checkDictationAnswer('护照', '服务台', 'fúwùtái'), false);
  assert.equal(checkDictationAnswer('   ', '服务台', 'fúwùtái'), false);
});

test('buildMultipleChoiceOptions, buildCombinedSession, buildMatchPairs, and buildDictationTiles produce valid study items', () => {
  const fixedRng = () => 0.25;
  const deck = buildFlashcardDeck('current', LESSON_1, [], INITIAL_LESSONS);

  const opts = buildMultipleChoiceOptions(
    deck[0].meaning,
    deck.map((d) => d.meaning),
    4,
    fixedRng
  );
  assert.equal(opts.length, 4);
  assert.ok(opts.includes(deck[0].meaning));
  assert.equal(new Set(opts).size, 4);

  const combined = buildCombinedSession(deck, 8, fixedRng);
  assert.equal(combined.length, 8);
  assert.equal(combined[0].kind, 'flip');
  assert.equal(combined[1].kind, 'choice');
  assert.equal(combined[2].kind, 'dictation');

  const pairs = buildMatchPairs(deck, 6, fixedRng);
  assert.equal(pairs.length, 12);
  assert.equal(pairs.filter((t) => t.kind === 'hanzi').length, 6);
  assert.equal(pairs.filter((t) => t.kind === 'meaning').length, 6);

  const { dict } = buildMergedDictionary(BASE_DICTIONARY, LESSON_1.vocabulary);
  const shortTiles = buildDictationTiles('服务台', dict, fixedRng);
  assert.deepEqual(shortTiles.ordered, ['服', '务', '台']);
  assert.equal(shortTiles.shuffled.length, 3);
  assert.notEqual(
    shortTiles.shuffled.map((t) => t.text).join(''),
    shortTiles.ordered.join('')
  );

  const sentenceTiles = buildDictationTiles('我们去机场服务台问问吧！', dict, fixedRng);
  assert.equal(sentenceTiles.ordered.join(''), '我们去机场服务台问问吧');
  assert.ok(sentenceTiles.ordered.length < 11);
});

test('Lượt A helpers: Speaking prompts/evaluation, Dialogue word detection, and Grammar Cloze deck work across lessons', () => {
  const deck = buildFlashcardDeck('current', LESSON_1, [], INITIAL_LESSONS);
  const { dict } = buildMergedDictionary(BASE_DICTIONARY, LESSON_1.vocabulary);

  // Speaking prompts & evaluation
  const prompts = buildSpeakingPrompts(deck, LESSON_1);
  assert.equal(prompts.length, deck.length);
  assert.ok(prompts[0].questionCn.length > 0);
  assert.ok(prompts[0].sampleReplies.length >= 2);

  const goodEval = evaluateSpeakingResponse('我以为他今天不来了', '以为', 'yǐwéi');
  assert.equal(goodEval.usedTargetWord, true);
  assert.equal(goodEval.isCompleteSentence, true);
  assert.equal(goodEval.score, 100);

  const missedEval = evaluateSpeakingResponse('我今天去学校', '以为', 'yǐwéi');
  assert.equal(missedEval.usedTargetWord, false);
  assert.equal(missedEval.score, 40);

  // Dialogue target word detection + offline script
  const targetSubset = deck.slice(0, 5);
  const used = detectUsedTargetWords('我以为他身高很高！', targetSubset);
  assert.ok(used.includes('以为'));

  const offlineTurns = buildOfflineLessonDialogue(LESSON_1, targetSubset, 0);
  assert.ok(offlineTurns.length >= 1);
  assert.ok(offlineTurns[0].aiCn.length > 0);

  // Grammar fill-in-the-blank cloze deck & grading across Lessons 1–18
  for (const lesson of [LESSON_1, LESSON_2, LESSON_3, LESSON_4, LESSON_5, LESSON_6, LESSON_7, LESSON_8, LESSON_9, LESSON_10, LESSON_11, LESSON_12, LESSON_13, LESSON_14, LESSON_15, LESSON_16, LESSON_17, LESSON_18]) {
    const merged = buildMergedDictionary(BASE_DICTIONARY, lesson.vocabulary);
    const clozeDeck = buildGrammarClozeDeck(lesson, merged.dict);
    assert.ok(
      clozeDeck.length >= 10,
      `Expected >= 10 grammar cloze questions for Lesson ${lesson.id}, got ${clozeDeck.length}`
    );
    const first = clozeDeck[0];
    assert.equal(checkGrammarClozeAnswer(first.answer, first), true);
    assert.equal(checkGrammarClozeAnswer('完全不对的答案', first), false);
  }
});

test('Lượt B helpers: Reading Cloze passages (1–4) build inline blanks & 4-choice A/B/C/D questions across Lessons 1–18', () => {
  for (const lesson of [LESSON_1, LESSON_2, LESSON_3, LESSON_4, LESSON_5, LESSON_6, LESSON_7, LESSON_8, LESSON_9, LESSON_10, LESSON_11, LESSON_12, LESSON_13, LESSON_14, LESSON_15, LESSON_16, LESSON_17, LESSON_18]) {
    const { dict } = buildMergedDictionary(BASE_DICTIONARY, lesson.vocabulary);
    assert.equal(lesson.texts.length, 4);
    for (let ti = 0; ti < lesson.texts.length; ti++) {
      const pack = buildReadingClozePassage(lesson, ti, dict);
      assert.ok(pack, `Expected passage pack for Lesson ${lesson.id} text ${ti + 1}`);
      assert.ok(
        pack.wordBank.length >= 2,
        `Expected >= 2 cloze blanks in Lesson ${lesson.id} text ${ti + 1}, got ${pack.wordBank.length}`
      );
      assert.ok(
        pack.questions.length >= 2,
        `Expected >= 2 comprehension questions in Lesson ${lesson.id} text ${ti + 1}`
      );
      for (const q of pack.questions) {
        assert.equal(q.options.length, 4, `Expected 4 options (A-D) for ${q.id}`);
        assert.ok(q.options.some((o) => o.key === q.correctKey));
        const uniqueOpts = new Set(q.options.map((o) => o.cn));
        assert.equal(uniqueOpts.size, 4, `Expected 4 distinct options for ${q.id}`);
        if (q.id.startsWith('rc-oq-')) {
          for (const opt of q.options) {
            assert.equal(
              opt.cn.endsWith('色的'),
              false,
              `Open question ${q.id} should not use short color adjective distractor "${opt.cn}"`
            );
          }
        }
      }
    }
  }
});

test('Lượt B helpers: Vietnamese meaning matcher, strict/flexible Dictation, and 2x smart Learn queue', () => {
  assert.equal(checkVietnameseMeaningAnswer('hộ chiếu', 'hộ chiếu'), true);
  assert.equal(checkVietnameseMeaningAnswer('ho chieu', 'hộ chiếu'), true);
  assert.equal(checkVietnameseMeaningAnswer('cho rằng', 'cho rằng, tưởng rằng (nhầm)'), true);
  assert.equal(checkVietnameseMeaningAnswer('sốt', 'bị sốt, phát sốt'), true);
  assert.equal(checkVietnameseMeaningAnswer('máy bay', 'hộ chiếu'), false);

  // Strict Hanzi-only vs Flexible Pinyin Dictation
  assert.equal(checkDictationWithMode('护照', '护照', 'hùzhào', false), true);
  assert.equal(checkDictationWithMode('huzhao', '护照', 'hùzhào', false), false);
  assert.equal(checkDictationWithMode('huzhao', '护照', 'hùzhào', true), true);

  // 2x smart Learn Queue: word requires 2 correct hits to graduate; wrong resets to 0 & re-queues
  const miniDeck = buildFlashcardDeck('current', LESSON_1, [], INITIAL_LESSONS).slice(0, 3);
  const fixedRng = () => 0.5;
  let state = createInitialLearnState(miniDeck, fixedRng);
  const firstWord = state.queue[0];

  // Wrong answer keeps word in queue with 0 hits
  state = advanceLearnQueueState(state, false);
  assert.equal(state.hits[firstWord], 0);
  assert.equal(state.completedWords.length, 0);
  assert.ok(state.queue.includes(firstWord));

  // Correct answer increments hit count to 1 and keeps word in queue
  const currentHead = state.queue[0];
  state = advanceLearnQueueState(state, true);
  assert.equal(state.hits[currentHead], 1);
  assert.equal(state.completedWords.includes(currentHead), false);
  assert.ok(state.queue.includes(currentHead));

  // Drive until all 3 words reach 2 hits
  let guard = 0;
  while (state.queue.length > 0 && guard < 20) {
    state = advanceLearnQueueState(state, true);
    guard += 1;
  }
  assert.equal(state.queue.length, 0);
  assert.equal(state.completedWords.length, 3);
});

test('Lượt B helpers: Desert Run, Gate Smash, and 4-skill Combined Path generate valid sessions', () => {
  const fixedRng = () => 0.3;
  const deck = buildFlashcardDeck('current', LESSON_1, [], INITIAL_LESSONS);
  const { dict } = buildMergedDictionary(BASE_DICTIONARY, LESSON_1.vocabulary);

  const desertStages = buildDesertStageQuestions(deck, 8, fixedRng);
  assert.equal(desertStages.length, 8);
  for (const st of desertStages) {
    assert.equal(st.options.length, 4);
    assert.ok(st.options.includes(st.correctAnswer));
  }

  const gateRounds = buildGateSmashRounds(deck, 10, fixedRng);
  assert.equal(gateRounds.length, 10);
  for (const rd of gateRounds) {
    assert.equal(rd.gates.length, 3);
    assert.equal(rd.gates.filter((g) => g.isCorrect).length, 1);
  }

  const combinedPath = buildCombinedPathSession(deck, LESSON_1, dict, 3, fixedRng);
  assert.equal(combinedPath.length, 12);
  assert.equal(combinedPath[0].stage, 'learn');
  assert.equal(combinedPath[1].stage, 'dictation');
  assert.equal(combinedPath[2].stage, 'grammar');
  assert.equal(combinedPath[3].stage, 'speaking');
});

test('Learn Mode 3-state grader distinguishes exact (green), partial (amber), and wrong (red)', () => {
  // Single meaning -> exact (case, punctuation, extra spaces, parenthetical note)
  assert.equal(gradeVietnameseMeaningAnswer('hộ chiếu', 'hộ chiếu').status, 'exact');
  assert.equal(gradeVietnameseMeaningAnswer('  HỘ  CHIẾU! ', 'hộ chiếu').status, 'exact');
  assert.equal(gradeVietnameseMeaningAnswer('ho chieu', 'hộ chiếu').status, 'exact');
  assert.equal(
    gradeVietnameseMeaningAnswer('chiều cao', 'chiều cao (cơ thể)').status,
    'exact'
  );

  // Multi-meaning -> full match (same or reversed order) = exact
  assert.equal(
    gradeVietnameseMeaningAnswer('Sau này, sau khi', 'Sau này, sau khi').status,
    'exact'
  );
  assert.equal(
    gradeVietnameseMeaningAnswer('sau khi / sau này', 'Sau này, sau khi').status,
    'exact'
  );
  assert.equal(
    gradeVietnameseMeaningAnswer('đứng, trạm, bến', 'đứng; trạm, bến').status,
    'exact'
  );

  // Multi-meaning -> 1 of 2 or 2 of 3 meanings = partial (still counts as isCorrect: true)
  const partial1 = gradeVietnameseMeaningAnswer('sau này', 'Sau này, sau khi');
  assert.equal(partial1.status, 'partial');
  assert.equal(partial1.isCorrect, true);

  const partial2 = gradeVietnameseMeaningAnswer('đứng, bến', 'đứng; trạm, bến');
  assert.equal(partial2.status, 'partial');
  assert.equal(partial2.isCorrect, true);

  const partial3 = gradeVietnameseMeaningAnswer('cho rằng', 'cho rằng, tưởng rằng');
  assert.equal(partial3.status, 'partial');
  assert.equal(partial3.isCorrect, true);

  // Wrong answers (empty, unrelated, or mixed with invalid chunk)
  assert.equal(gradeVietnameseMeaningAnswer('', 'Sau này, sau khi').status, 'wrong');
  assert.equal(gradeVietnameseMeaningAnswer('máy bay', 'Sau này, sau khi').status, 'wrong');
  assert.equal(
    gradeVietnameseMeaningAnswer('sau này, máy bay', 'Sau này, sau khi').status,
    'wrong'
  );

  // vn_to_hanzi direction
  assert.equal(
    gradeLearnAnswer('vn_to_hanzi', '护照', {
      hanzi: '护照',
      pinyin: 'hùzhào',
      meaning: 'hộ chiếu',
    }).status,
    'exact'
  );
  assert.equal(
    gradeLearnAnswer('vn_to_hanzi', '机场', {
      hanzi: '护照',
      pinyin: 'hùzhào',
      meaning: 'hộ chiếu',
    }).status,
    'wrong'
  );
});

test('Learn Mode algorithm sweeps Round 1, enforces non-adjacent repeats, resets streak to 2 on wrong, and updates Total & 7-slot segments', () => {
  const miniDeck = buildFlashcardDeck('current', LESSON_1, [], INITIAL_LESSONS).slice(0, 4);
  let seed = 1;
  const seededRng = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  let state = createLearnSessionState(miniDeck, seededRng);
  assert.equal(state.allWords.length, 4);
  assert.equal(getExpectedTotalQuestions(state), 8); // 4 words * 2 baseline questions

  // Round 1: must visit all 4 unique words once before any repeat
  const round1Order: string[] = [];
  const w0 = state.currentWord!;
  round1Order.push(w0);
  // Q1: correct -> remainingStreak = 1, Total stays 8
  state = advanceLearnSessionState(state, true, seededRng);
  assert.equal(state.progress[w0].passedFirstRound, true);
  assert.equal(state.progress[w0].remainingStreak, 1);
  assert.equal(getExpectedTotalQuestions(state), 8);

  const w1 = state.currentWord!;
  round1Order.push(w1);
  // Q2: wrong -> remainingStreak = 2, Total grows 8 -> 9
  state = advanceLearnSessionState(state, false, seededRng);
  assert.equal(state.progress[w1].passedFirstRound, true);
  assert.equal(state.progress[w1].remainingStreak, 2);
  assert.equal(getExpectedTotalQuestions(state), 9);

  const w2 = state.currentWord!;
  round1Order.push(w2);
  // Q3: correct -> remainingStreak = 1, Total stays 9
  state = advanceLearnSessionState(state, true, seededRng);
  assert.equal(state.progress[w2].remainingStreak, 1);
  assert.equal(getExpectedTotalQuestions(state), 9);

  const w3 = state.currentWord!;
  round1Order.push(w3);
  // Q4 (last of Round 1): correct -> remainingStreak = 1, Total stays 9
  state = advanceLearnSessionState(state, true, seededRng);
  assert.equal(new Set(round1Order).size, 4);
  assert.equal(state.firstRoundQueue.length, 0);
  assert.equal(state.masteredWords.length, 0);
  // Must NOT immediately repeat w3 at the Round 1 -> Round 2 transition!
  assert.notEqual(state.currentWord, w3);

  // Round 2+: fail the next word (even if it had passed Round 1) -> remainingStreak resets to 2, Total jumps +2
  const r2First = state.currentWord!;
  const totalBeforeFail = getExpectedTotalQuestions(state);
  const prevStreak = state.progress[r2First].remainingStreak;
  state = advanceLearnSessionState(state, false, seededRng);
  assert.equal(state.progress[r2First].remainingStreak, 2);
  assert.equal(
    getExpectedTotalQuestions(state),
    totalBeforeFail + (1 + (2 - prevStreak))
  );
  // Must not repeat r2First consecutively while other words remain unmastered
  assert.notEqual(state.currentWord, r2First);

  // Drive to completion answering correctly; verify NO consecutive repeats whenever >= 2 unmastered words remain
  let guard = 0;
  while (state.currentWord && guard < 30) {
    const prevWord = state.currentWord;
    const unmasteredBefore = state.allWords.filter(
      (w) => state.progress[w].remainingStreak > 0
    ).length;
    state = advanceLearnSessionState(state, true, seededRng);
    const unmasteredAfter = state.allWords.filter(
      (w) => state.progress[w].remainingStreak > 0
    ).length;
    if (state.currentWord && unmasteredAfter >= 2) {
      assert.notEqual(
        state.currentWord,
        prevWord,
        `Repeated ${prevWord} consecutively with ${unmasteredBefore}/${unmasteredAfter} unmastered words`
      );
    }
    guard += 1;
  }

  assert.equal(state.currentWord, null);
  assert.equal(state.masteredWords.length, 4);
  assert.equal(getExpectedTotalQuestions(state), state.answeredCount);
  assert.ok(state.correctCount < state.answeredCount); // reflects the 2 wrong answers

  // 7-slot multi-stage progress bar checks
  const segStart = getLearnSegmentProgress(0, 14, false);
  assert.equal(segStart.length, 2);
  assert.equal(segStart[0].totalSlots, LEARN_SEGMENT_SIZE);
  assert.equal(segStart[0].filledSlots, 0);
  assert.equal(segStart[0].isCurrent, true);
  assert.equal(segStart[0].isCompleted, false);

  const segMid = getLearnSegmentProgress(5, 14, false);
  assert.equal(segMid[0].filledSlots, 5);
  assert.equal(segMid[0].isCompleted, false);

  // After 7 answers: Segment 0 turns solid green (completed), Segment 1 becomes current with 0 filled slots
  const segSeven = getLearnSegmentProgress(7, 15, false);
  assert.equal(segSeven.length, 3); // 15 questions -> ceil(15/7) = 3 stages!
  assert.equal(segSeven[0].isCompleted, true);
  assert.equal(segSeven[0].filledSlots, 7);
  assert.equal(segSeven[1].isCurrent, true);
  assert.equal(segSeven[1].filledSlots, 0);

  // On completion: every segment is completed (solid green)
  const segDone = getLearnSegmentProgress(15, 15, true);
  assert.equal(segDone.every((s) => s.isCompleted), true);
});


