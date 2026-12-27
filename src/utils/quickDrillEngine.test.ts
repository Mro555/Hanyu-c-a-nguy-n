import assert from 'node:assert/strict';
import test from 'node:test';
import { LessonData } from '../types/lesson';
import { FlashcardItem } from './flashcardEngine';
import {
  buildQuickDrillSession,
  checkShortFillAnswer,
  MAX_SRS_DUE_SLOTS,
  MAX_WRONG_SLOTS,
  QUICK_DRILL_TOTAL,
} from './quickDrillEngine';
import { WrongWordRecord } from './studyProgress';

function makeVocabLesson(id: number, curriculum: 'hsk3' | 'hsk4', startIdx: number): LessonData {
  const words = Array.from({ length: 8 }, (_, i) => {
    const n = startIdx + i;
    return {
      stt: i + 1,
      hanzi: `词${n}`,
      pinyin: `cí${n}`,
      pos: 'n.',
      meaning: `Nghĩa số ${n}`,
      textGroup: 1,
      examples: [
        {
          cn: `我今天学习词${n}很有用。`,
          pinyin: `Wǒ jīntiān xuéxí cí${n} hěn yǒuyòng.`,
          vn: `Hôm nay tôi học từ ${n} rất hữu ích.`,
        },
      ],
    };
  });

  return {
    id,
    curriculum,
    lessonNumberCn: `第${id}课`,
    titleCn: `课${id}`,
    titlePinyin: `kè ${id}`,
    titleVn: `Bài ${id}`,
    isFullContent: true,
    objectives: [],
    warmupMatches: [],
    warmupQuestions: [],
    vocabulary: words,
    grammar: [],
    texts: [],
    fillBlankWordBank: [],
    fillBlankItems: [],
    activities: [],
    cultureEgg: { titleCn: '', titleVn: '', contentVn: '', culturalTips: [] },
  };
}

test('buildQuickDrillSession prioritizes up to 4 SRS due + up to 3 wrong words + completed lessons', () => {
  const hsk3: Record<number, LessonData> = {
    1: makeVocabLesson(1, 'hsk3', 1),
    2: makeVocabLesson(2, 'hsk3', 10),
  };
  const hsk4: Record<number, LessonData> = {
    1: makeVocabLesson(1, 'hsk4', 20),
  };

  const srsDueCards: FlashcardItem[] = [1, 2, 3, 4, 5, 6].map((n) => ({
    hanzi: `词${n}`,
    pinyin: `cí${n}`,
    pos: 'n.',
    meaning: `Nghĩa số ${n}`,
    hskLevel: 'HSK 3',
    curriculum: 'hsk3',
    lessonId: 1,
  }));

  const wrongWords: WrongWordRecord[] = [10, 11, 12, 13].map((n) => ({
    key: `hsk3_2_词${n}`,
    curriculum: 'hsk3',
    lessonId: 2,
    hanzi: `词${n}`,
    pinyin: `cí${n}`,
    pos: 'n.',
    meaning: `Nghĩa số ${n}`,
    wrongCount: 5,
    correctStreak: 0,
    lastWrongAt: Date.now(),
  }));

  const session = buildQuickDrillSession({
    hsk3Lessons: hsk3,
    hsk4Lessons: hsk4,
    srsDueCards,
    wrongWords,
    completedHsk3: [],
    completedHsk4: [1],
    seed: 42,
  });

  assert.equal(session.questions.length, QUICK_DRILL_TOTAL);
  assert.equal(session.sourceCounts.srs_due, MAX_SRS_DUE_SLOTS);
  assert.equal(session.sourceCounts.wrong_word, MAX_WRONG_SLOTS);
  assert.equal(session.sourceCounts.completed_lesson, 3);

  // Verify all 3 question formats are present
  const types = new Set(session.questions.map((q) => q.type));
  assert.equal(types.has('meaning_mc'), true);
  assert.equal(types.has('listening_mc'), true);
  assert.equal(types.has('short_fill'), true);

  // Verify every question has 4 unique options with exactly 1 correct answer
  for (const q of session.questions) {
    assert.equal(q.options.length, 4);
    assert.equal(q.options.filter((o) => o.isCorrect).length, 1);
    if (q.type === 'short_fill') {
      assert.ok(q.fillSentenceCn?.includes('____'));
    }
  }
});

test('checkShortFillAnswer accepts Hanzi and toneless/toned Pinyin', () => {
  assert.equal(checkShortFillAnswer('签证', '签证', 'qiānzhèng'), true);
  assert.equal(checkShortFillAnswer('qianzheng', '签证', 'qiānzhèng'), true);
  assert.equal(checkShortFillAnswer('Qian Zheng', '签证', 'qiānzhèng'), true);
  assert.equal(checkShortFillAnswer('qiānzhèng', '签证', 'qiānzhèng'), true);
  assert.equal(checkShortFillAnswer('护照', '签证', 'qiānzhèng'), false);
  assert.equal(checkShortFillAnswer('', '签证', 'qiānzhèng'), false);
});
