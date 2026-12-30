import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_LESSONS, NEW_HSK3_OUTLINES } from '../data/index';
import {
  HSK4_INITIAL_LESSONS,
  HSK4_VOLUME_SECTIONS,
  NEW_HSK4_OUTLINES,
} from '../data/hsk4/index';
import { getHomeworkForLesson, getSbtAudioUrls } from '../data/homework';
import {
  CURRICULUM_META,
  getCurriculumStorageKeys,
  getStudySummaryStorageKey,
  parseSlideProgressMap,
  resolveInitialCurriculum,
  resolveSavedLessonId,
} from './curriculum';
import { buildLessonSlides } from './slideBuilder';
import { getTextAudioUrl, resolveTextAudioUrl } from './textAudioPlayer';

test('HSK 3 retains all 18 full lessons and exact legacy storage keys', () => {
  assert.equal(NEW_HSK3_OUTLINES.length, 18);
  for (let id = 1; id <= 18; id += 1) {
    const lesson = INITIAL_LESSONS[id];
    assert.ok(lesson, `HSK 3 lesson ${id} must exist`);
    assert.equal(lesson.isFullContent, true);
    assert.ok(lesson.vocabulary.length > 0, `HSK 3 lesson ${id} must have vocabulary`);
    assert.ok(lesson.texts.length >= 4, `HSK 3 lesson ${id} must have 4 texts`);
  }

  const hsk3Keys = getCurriculumStorageKeys('hsk3');
  assert.equal(hsk3Keys.bookmarks, 'nhattam_hsk3_bookmarks_v1');
  assert.equal(hsk3Keys.customLessons, 'nhattam_hsk3_custom_lessons_v1');
  assert.equal(hsk3Keys.homeworkProgress, 'nhattam_hsk3_homework_progress_v1');
  assert.equal(hsk3Keys.vocabNotes, 'vocabNotes');
  assert.equal(getStudySummaryStorageKey(3, 'hsk3'), 'hsk3_study_summary_l3_v1');
});

test('HSK 4 storage keys are strictly isolated with hsk4_ prefix', () => {
  const hsk3Keys = getCurriculumStorageKeys('hsk3');
  const hsk4Keys = getCurriculumStorageKeys('hsk4');

  for (const [field, hsk4Key] of Object.entries(hsk4Keys)) {
    assert.ok(
      hsk4Key.startsWith('hsk4_'),
      `HSK 4 storage key "${field}" (${hsk4Key}) must start with "hsk4_"`
    );
    assert.notEqual(
      hsk4Key,
      hsk3Keys[field as keyof typeof hsk3Keys],
      `HSK 4 key "${field}" must not collide with HSK 3 key`
    );
  }

  assert.equal(getStudySummaryStorageKey(3, 'hsk4'), 'hsk4_study_summary_l3_v1');
});

test('HSK 4 outlines contain all 20 exact lessons split into Tập Thượng (1-10) and Tập Hạ (11-20)', () => {
  assert.equal(CURRICULUM_META.hsk4.lessonCount, 20);
  assert.equal(NEW_HSK4_OUTLINES.length, 20);
  assert.equal(HSK4_VOLUME_SECTIONS.length, 2);

  const volA = NEW_HSK4_OUTLINES.filter((o) => o.volumeGroup === '4A');
  const volB = NEW_HSK4_OUTLINES.filter((o) => o.volumeGroup === '4B');
  assert.equal(volA.length, 10);
  assert.equal(volB.length, 10);

  assert.equal(NEW_HSK4_OUTLINES[0].titleCn, '我们来中国学习了');
  assert.equal(NEW_HSK4_OUTLINES[9].titleCn, '南方不懂北方的冷');
  assert.equal(NEW_HSK4_OUTLINES[10].titleCn, '活到老学到老');
  assert.equal(NEW_HSK4_OUTLINES[19].titleCn, '看不完也读不完');

  for (let id = 1; id <= 20; id += 1) {
    const lesson = HSK4_INITIAL_LESSONS[id];
    assert.ok(lesson, `HSK 4 lesson ${id} must exist`);
    assert.equal(lesson.curriculum, 'hsk4');
    const slides = buildLessonSlides(lesson);
    assert.ok(slides.length >= 3, `HSK 4 lesson ${id} must generate valid slides`);
    assert.equal(slides[0].type, 'cover');
    assert.ok(slides.some((s) => s.type === 'ending'));
    assert.equal(slides[slides.length - 1].type, 'homework');
  }
});

test('HSK 4 Lessons 1–10 contain complete verbatim datasets while Lessons 11–20 remain placeholders', () => {
  const expectedLessons = [
    {
      id: 1,
      vocabCount: 40,
      t1Snippet: '请把护照、签证和入学通知书给我',
      t4Snippet: '一方面是为了学习语言和知识',
    },
    {
      id: 2,
      vocabCount: 37,
      t1Snippet: '房租每月5500元',
      t4Snippet: '有房才有家',
    },
    {
      id: 3,
      vocabCount: 42,
      t1Snippet: '请问，花园小区怎么走？',
      t4Snippet: '网络安全法、个人信息保护法',
    },
    {
      id: 4,
      vocabCount: 39,
      t1Snippet: '啊，我的手机停机了！怎么办啊？',
      t4Snippet: '这些小小的服务，不仅方便了人们的出行',
    },
    {
      id: 5,
      vocabCount: 44,
      t1Snippet: '家月，你来中国至少两个月了',
      t4Snippet: '照顾客人、尊重老人的表现',
    },
    {
      id: 6,
      vocabCount: 39,
      t1Snippet: '喂，李文，我身体不舒服。',
      t4Snippet: '只要按照医生说的一步一步来',
    },
    {
      id: 7,
      vocabCount: 39,
      t1Snippet: '经理，打扰您一下。市场调查计划我昨天发到您邮箱了。',
      t4Snippet: '只有把这些基础打好，提高工作能力，今后才会有更好的发展机会。',
    },
    {
      id: 8,
      vocabCount: 40,
      t1Snippet: '家月，最近学习太紧张了，咱们明天出去放松放松吧。',
      t4Snippet: '只要能放松，去哪儿都合适。',
    },
    {
      id: 9,
      vocabCount: 40,
      t1Snippet: '家月，给你的，祝你生日快乐！',
      t4Snippet: '爱，从来都是相互尊重、理解与支持',
    },
    {
      id: 10,
      vocabCount: 43,
      t1Snippet: '这个小伙子从广州去哈尔滨出差',
      t4Snippet: '让绿色生活成为我们的日常习惯',
    },
  ];

  for (const spec of expectedLessons) {
    const lesson = HSK4_INITIAL_LESSONS[spec.id];
    assert.equal(lesson.isFullContent, true, `HSK 4 L${spec.id} must be full content`);
    assert.equal(
      NEW_HSK4_OUTLINES[spec.id - 1].hasFullContent,
      true,
      `Outline for HSK 4 L${spec.id} must have hasFullContent=true`
    );
    assert.equal(lesson.vocabulary.length, spec.vocabCount);
    assert.equal(lesson.grammar.length, 4);
    assert.equal(lesson.texts.length, 4);
    assert.deepEqual(
      lesson.texts.map((t) => t.audioUrl),
      [
        `/audio/hsk4/${spec.id}-1.mp3`,
        `/audio/hsk4/${spec.id}-3.mp3`,
        `/audio/hsk4/${spec.id}-5.mp3`,
        `/audio/hsk4/${spec.id}-7.mp3`,
      ]
    );
    assert.ok(
      lesson.texts[0].lines[0].cn.includes(spec.t1Snippet),
      `HSK 4 L${spec.id} Text 1 line 1 must match verbatim textbook text`
    );
    assert.ok(
      lesson.texts[3].lines.some((line) => line.cn.includes(spec.t4Snippet)),
      `HSK 4 L${spec.id} Text 4 must match verbatim textbook text`
    );
    assert.equal(lesson.fillBlankItems.length, 10);
    assert.equal(lesson.fillBlankWordBank.length, 10);

    // Ensure 5-word bank slices align with items 1-5 and 6-10
    const bankFirst = new Set(lesson.fillBlankWordBank.slice(0, 5));
    const bankSecond = new Set(lesson.fillBlankWordBank.slice(5, 10));
    for (const item of lesson.fillBlankItems.slice(0, 5)) {
      assert.ok(bankFirst.has(item.answer), `L${spec.id} fillBlank #${item.id} answer must be in bank 1`);
    }
    for (const item of lesson.fillBlankItems.slice(5, 10)) {
      assert.ok(bankSecond.has(item.answer), `L${spec.id} fillBlank #${item.id} answer must be in bank 2`);
    }

    const slides = buildLessonSlides(lesson);
    assert.ok(slides.some((s) => s.type === 'vocab'));
    assert.ok(slides.some((s) => s.type === 'grammar'));
    assert.equal(
      slides.filter((s) => s.type === 'text_dialogue').length,
      4,
      `Lesson ${lesson.id} must have 4 dialogue slides`
    );
    for (const v of lesson.vocabulary) {
      assert.ok(v.hanzi && v.pinyin && v.pos && v.meaning);
      assert.ok(v.examples.length >= 1, `Vocab ${v.hanzi} must have examples`);
      assert.ok(v.examples[0].cn && v.examples[0].pinyin && v.examples[0].vn);
    }
  }

  // Lessons 11–20 (Tập Hạ 4B) remain placeholders
  for (let id = 11; id <= 20; id += 1) {
    assert.equal(HSK4_INITIAL_LESSONS[id].isFullContent, false);
    assert.equal(NEW_HSK4_OUTLINES[id - 1].hasFullContent, false);
  }
});

test('Audio paths separate HSK 3 and HSK 4 cleanly while preserving exact HSK 3 URLs', () => {
  assert.equal(getTextAudioUrl(1, 0), '/audio/hsk3/1-1.mp3');
  assert.equal(getTextAudioUrl(1, 3, 'hsk3'), '/audio/hsk3/1-7.mp3');
  assert.equal(getTextAudioUrl(1, 0, 'hsk4'), '/audio/hsk4/1-1.mp3');
  assert.equal(getTextAudioUrl(11, 2, 'hsk4'), '/audio/hsk4/11-5.mp3');

  assert.equal(
    resolveTextAudioUrl(5, 1, undefined, 'hsk4'),
    '/audio/hsk4/5-3.mp3'
  );
  assert.equal(
    resolveTextAudioUrl(5, 1, '/audio/custom/override.mp3', 'hsk4'),
    '/audio/custom/override.mp3'
  );

  const hsk3Sbt = getSbtAudioUrls(1, 'hsk3');
  assert.equal(hsk3Sbt.primary, `/audio/sbt/${encodeURIComponent('第1课.mp3')}`);
  assert.equal(hsk3Sbt.fallback, '/audio/sbt/sbt-1.mp3');

  const hsk4Sbt = getSbtAudioUrls(1, 'hsk4');
  assert.equal(
    hsk4Sbt.primary,
    `/audio/sbt-hsk4/${encodeURIComponent('第1课.mp3')}`
  );
  assert.equal(hsk4Sbt.fallback, '/audio/sbt-hsk4/sbt-1.mp3');
});

test('Homework resolver isolates HSK 4 from HSK 3 SBT mock datasets', () => {
  const hsk3Hw = getHomeworkForLesson(INITIAL_LESSONS[1], 'hsk3');
  assert.equal(hsk3Hw.kind, 'sbt_mock');

  const hsk4Hw1 = getHomeworkForLesson(HSK4_INITIAL_LESSONS[1], 'hsk4');
  assert.equal(hsk4Hw1.kind, 'hsk4_workbook');
  assert.equal(hsk4Hw1.audioMode, 'ai');
  assert.equal(
    hsk4Hw1.audioPrimaryUrl,
    `/audio/sbt-hsk4/${encodeURIComponent('第1课.mp3')}`
  );

  const hsk4Hw3 = getHomeworkForLesson(HSK4_INITIAL_LESSONS[3], 'hsk4');
  assert.equal(hsk4Hw3.kind, 'generated');
  assert.equal(hsk4Hw3.audioMode, 'ai');

  const hsk4Hw9 = getHomeworkForLesson(HSK4_INITIAL_LESSONS[9], 'hsk4');
  assert.equal(hsk4Hw9.kind, 'hsk4_workbook');
  assert.equal(hsk4Hw9.audioMode, 'ai');
  assert.equal(hsk4Hw9.listening.length, 5);
  assert.deepEqual(
    hsk4Hw9.reading.slice(0, 4).map((r) => r.correctKey),
    ['D', 'B', 'A', 'C']
  );

  const hsk4Hw10 = getHomeworkForLesson(HSK4_INITIAL_LESSONS[10], 'hsk4');
  assert.equal(hsk4Hw10.kind, 'hsk4_workbook');
  assert.equal(hsk4Hw10.audioMode, 'ai');
  assert.equal(hsk4Hw10.listening.length, 5);
  assert.deepEqual(
    hsk4Hw10.reading.slice(0, 4).map((r) => r.correctKey),
    ['C', 'B', 'A', 'D']
  );
});

test('Pure curriculum & saved-progress resolvers handle invalid values safely', () => {
  assert.equal(resolveInitialCurriculum(null), 'hsk3');
  assert.equal(resolveInitialCurriculum('hsk4'), 'hsk4');
  assert.equal(resolveInitialCurriculum('invalid'), 'hsk3');

  assert.equal(resolveSavedLessonId(null, 20), 1);
  assert.equal(resolveSavedLessonId('15', 20), 15);
  assert.equal(resolveSavedLessonId('99', 18), 1);
  assert.equal(resolveSavedLessonId('0', 18), 1);

  assert.deepEqual(parseSlideProgressMap('{"1": 4, "bad": -1, "2": "x"}'), {
    1: 4,
  });
  assert.deepEqual(parseSlideProgressMap('{broken json'), {});
});
