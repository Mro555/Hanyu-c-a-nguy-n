import assert from 'node:assert/strict';
import test from 'node:test';
import { LessonData } from '../types/lesson';
import {
  buildGlobalSearchIndex,
  getHighlightSegments,
  GLOBAL_SEARCH_MAX_RESULTS,
  normalizePinyinCompact,
  resolveSearchTargetSlideIndex,
  searchGlobalIndex,
  stripPinyinTones,
  stripVietnameseAccents,
} from './globalSearchEngine';
import { buildLessonSlides } from './slideBuilder';

function createSampleLesson(
  id: number,
  curriculum: 'hsk3' | 'hsk4',
  vocabHanzi: string,
  vocabPinyin: string,
  vocabMeaning: string,
  grammarTitleCn: string,
  grammarTitleVn: string,
  dialogueCn: string,
  dialoguePinyin: string,
  dialogueVn: string
): LessonData {
  return {
    id,
    curriculum,
    lessonNumberCn: `第${id}课`,
    titleCn: `标题${id}`,
    titlePinyin: `biāotí ${id}`,
    titleVn: `Bài học ${id}`,
    isFullContent: true,
    objectives: [],
    warmupMatches: [],
    warmupQuestions: [],
    vocabulary: [
      {
        stt: 1,
        hanzi: vocabHanzi,
        pinyin: vocabPinyin,
        pos: 'n.',
        meaning: vocabMeaning,
        textGroup: 1,
        examples: [{ cn: dialogueCn, pinyin: dialoguePinyin, vn: dialogueVn }],
      },
    ],
    grammar: [
      {
        number: 1,
        titleCn: grammarTitleCn,
        titleVn: grammarTitleVn,
        explanationVn: `Giải thích ngữ pháp ${grammarTitleVn}`,
        formulaHeaders: [],
        formulaRows: [],
        examples: [{ cn: dialogueCn, pinyin: dialoguePinyin, vn: dialogueVn }],
        practice: [],
      },
    ],
    texts: [
      {
        index: 1,
        titleCn: '课文一',
        subtitleCn: '对话',
        subtitleVn: 'Hội thoại 1',
        speakers: ['A'],
        lines: [
          {
            id: `l${id}-t1-1`,
            speaker: 'A',
            cn: dialogueCn,
            pinyin: dialoguePinyin,
            vn: dialogueVn,
          },
        ],
        choiceQuestions: [],
        openQuestions: [],
      },
    ],
    fillBlankWordBank: [],
    fillBlankItems: [],
    activities: [],
    cultureEgg: {
      titleCn: '彩蛋',
      titleVn: 'Văn hóa',
      contentVn: '',
      culturalTips: [],
    },
  };
}

test('toneless Pinyin and Vietnamese accent normalization', () => {
  assert.equal(stripPinyinTones('qiānzhèng'), 'qianzheng');
  assert.equal(normalizePinyinCompact('qiān zhèng'), 'qianzheng');
  assert.equal(normalizePinyinCompact('lǚxíng'), 'luxing');
  assert.equal(normalizePinyinCompact('lvxing'), 'luxing');
  assert.equal(stripVietnameseAccents('Điểm đến đặc biệt'), 'diem den dac biet');
});

test('searchGlobalIndex finds vocab by toneless Pinyin, Hanzi, and Vietnamese without accents', () => {
  const hsk3: Record<number, LessonData> = {
    1: createSampleLesson(
      1,
      'hsk3',
      '医院',
      'yīyuàn',
      'bệnh viện',
      '把字句',
      'Câu chữ 把',
      '我明天去医院检查身体。',
      'Wǒ míngtiān qù yīyuàn jiǎnchá shēntǐ.',
      'Ngày mai tôi đi bệnh viện kiểm tra sức khỏe.'
    ),
  };
  const hsk4: Record<number, LessonData> = {
    2: createSampleLesson(
      2,
      'hsk4',
      '签证',
      'qiānzhèng',
      'thị thực, visa',
      '以为',
      'Cấu trúc 以为 (tưởng rằng)',
      '我已经办好签证了。',
      'Wǒ yǐjīng bànhǎo qiānzhèng le.',
      'Tôi đã làm xong thị thực rồi.'
    ),
  };

  const index = buildGlobalSearchIndex(hsk3, hsk4);

  // Toneless pinyin search: qianzheng -> 签证
  const byPinyin = searchGlobalIndex(index, 'qianzheng');
  assert.equal(byPinyin.vocab[0]?.title, '签证');
  assert.equal(byPinyin.vocab[0]?.curriculum, 'hsk4');
  assert.equal(byPinyin.vocab[0]?.lessonId, 2);
  assert.ok(byPinyin.text.some((t) => t.title.includes('签证')));

  // Accent-insensitive Vietnamese search: benh vien -> 医院
  const byVn = searchGlobalIndex(index, 'benh vien');
  assert.equal(byVn.vocab[0]?.title, '医院');
  assert.equal(byVn.vocab[0]?.curriculum, 'hsk3');

  // Grammar Hanzi search: 以为
  const byGrammar = searchGlobalIndex(index, '以为');
  assert.equal(byGrammar.grammar[0]?.title, '以为');
  assert.deepEqual(byGrammar.grammar[0]?.slideTarget, {
    type: 'grammar',
    grammarNumber: 1,
  });
});

test('searchGlobalIndex caps results at max 25 items', () => {
  const hsk4: Record<number, LessonData> = {};
  for (let i = 1; i <= 20; i += 1) {
    hsk4[i] = createSampleLesson(
      i,
      'hsk4',
      `签证${i}`,
      `qiānzhèng`,
      `visa số ${i}`,
      `语法签证${i}`,
      `Ngữ pháp visa ${i}`,
      `签证句子${i}`,
      `qiānzhèng jùzi ${i}`,
      `Câu về visa ${i}`
    );
  }
  const index = buildGlobalSearchIndex({}, hsk4);
  const res = searchGlobalIndex(index, 'qianzheng');
  assert.equal(res.totalCount, GLOBAL_SEARCH_MAX_RESULTS);
  assert.equal(res.flat.length, 25);
});

test('resolveSearchTargetSlideIndex jumps to exact vocab, grammar, and dialogue slides', () => {
  const lesson = createSampleLesson(
    5,
    'hsk4',
    '签证',
    'qiānzhèng',
    'thị thực',
    '以为',
    'Tưởng rằng',
    '我办签证。',
    'Wǒ bàn qiānzhèng.',
    'Tôi làm visa.'
  );
  const slides = buildLessonSlides(lesson);

  const vocabIdx = resolveSearchTargetSlideIndex(lesson, { type: 'vocab' });
  assert.equal(slides[vocabIdx]?.type, 'vocab');

  const grammarIdx = resolveSearchTargetSlideIndex(lesson, {
    type: 'grammar',
    grammarNumber: 1,
  });
  assert.equal(slides[grammarIdx]?.type, 'grammar');
  assert.equal(slides[grammarIdx]?.grammarPoint?.number, 1);

  const textIdx = resolveSearchTargetSlideIndex(lesson, {
    type: 'text_dialogue',
    textIndex: 1,
  });
  assert.equal(slides[textIdx]?.type, 'text_dialogue');
  assert.equal(slides[textIdx]?.lessonText?.index, 1);
});

test('getHighlightSegments highlights toneless Pinyin matches inside toned text', () => {
  const segs = getHighlightSegments('qiānzhèng', 'qianzheng');
  assert.equal(segs.some((s) => s.match && s.text === 'qiānzhèng'), true);
});
