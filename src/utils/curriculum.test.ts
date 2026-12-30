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

test('All 20 HSK 4 lessons (1–20) contain complete verbatim datasets with zero placeholders remaining', () => {
  const expectedLessons = [
    {
      id: 1,
      vocabCount: 40,
      fillCount: 10,
      t1Snippet: '请把护照、签证和入学通知书给我',
      t4Snippet: '一方面是为了学习语言和知识',
    },
    {
      id: 2,
      vocabCount: 37,
      fillCount: 10,
      t1Snippet: '房租每月5500元',
      t4Snippet: '有房才有家',
    },
    {
      id: 3,
      vocabCount: 42,
      fillCount: 10,
      t1Snippet: '请问，花园小区怎么走？',
      t4Snippet: '网络安全法、个人信息保护法',
    },
    {
      id: 4,
      vocabCount: 39,
      fillCount: 10,
      t1Snippet: '啊，我的手机停机了！怎么办啊？',
      t4Snippet: '这些小小的服务，不仅方便了人们的出行',
    },
    {
      id: 5,
      vocabCount: 44,
      fillCount: 10,
      t1Snippet: '家月，你来中国至少两个月了',
      t4Snippet: '照顾客人、尊重老人的表现',
    },
    {
      id: 6,
      vocabCount: 39,
      fillCount: 10,
      t1Snippet: '喂，李文，我身体不舒服。',
      t4Snippet: '只要按照医生说的一步一步来',
    },
    {
      id: 7,
      vocabCount: 39,
      fillCount: 10,
      t1Snippet: '经理，打扰您一下。市场调查计划我昨天发到您邮箱了。',
      t4Snippet: '只有把这些基础打好，提高工作能力，今后才会有更好的发展机会。',
    },
    {
      id: 8,
      vocabCount: 40,
      fillCount: 10,
      t1Snippet: '家月，最近学习太紧张了，咱们明天出去放松放松吧。',
      t4Snippet: '只要能放松，去哪儿都合适。',
    },
    {
      id: 9,
      vocabCount: 40,
      fillCount: 10,
      t1Snippet: '家月，给你的，祝你生日快乐！',
      t4Snippet: '爱，从来都是相互尊重、理解与支持',
    },
    {
      id: 10,
      vocabCount: 43,
      fillCount: 10,
      t1Snippet: '这个小伙子从广州去哈尔滨出差',
      t4Snippet: '让绿色生活成为我们的日常习惯',
    },
    {
      id: 11,
      vocabCount: 43,
      fillCount: 12,
      t1Snippet: '这里的老年人真不少。',
      t4Snippet: '学习做网页、弹钢琴',
    },
    {
      id: 12,
      vocabCount: 43,
      fillCount: 12,
      t1Snippet: '你觉得老妈穿这件毛衣怎么样？',
      t4Snippet: '儿行千里母担忧',
    },
    {
      id: 13,
      vocabCount: 51,
      fillCount: 12,
      t1Snippet: '爸爸、妈妈，快看，熊和老虎都在这儿呢！',
      t4Snippet: '作为一年里最重要的传统节日，春节对中国人来说有着特别的意义',
    },
    {
      id: 14,
      vocabCount: 41,
      fillCount: 12,
      t1Snippet: '您要什么茶？',
      t4Snippet: '选择合适的才是最好的',
    },
    {
      id: 15,
      vocabCount: 37,
      fillCount: 12,
      t1Snippet: '李文，期中考试后就再也没见过你了',
      t4Snippet: '也更清楚自己的职业发展方向',
    },
    {
      id: 16,
      vocabCount: 41,
      fillCount: 12,
      t1Snippet: '家月，周末你还打算去南京旅游吗？',
      t4Snippet: '我们要做的就是学会接受变化、适应变化',
    },
    {
      id: 17,
      vocabCount: 41,
      fillCount: 12,
      t1Snippet: '下班了！同乐，我今天正好要路过你们家那边',
      t4Snippet: '乒乓球是中国人生活中最常见的运动之一',
    },
    {
      id: 18,
      vocabCount: 39,
      fillCount: 12,
      t1Snippet: '安妮，我们在这儿呢。',
      t4Snippet: '特别是现有服务人员有些还不够专业',
    },
    {
      id: 19,
      vocabCount: 40,
      fillCount: 12,
      t1Snippet: '小雪，你们的话剧排好了吗？',
      t4Snippet: '完成一部文字加图片的作品——《东方旅行日记》',
    },
    {
      id: 20,
      vocabCount: 41,
      fillCount: 12,
      t1Snippet: '终于上车了，刚刚路上堵车，差点儿晚了。',
      t4Snippet: '美丽中国，不只是在书中，更是在脚下',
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
    assert.equal(lesson.fillBlankItems.length, spec.fillCount);
    assert.equal(lesson.fillBlankWordBank.length, spec.fillCount);

    // Ensure half-bank slices align cleanly (5+5 for 10 items, 6+6 for 12 items)
    const half = spec.fillCount / 2;
    const bankFirst = new Set(lesson.fillBlankWordBank.slice(0, half));
    const bankSecond = new Set(lesson.fillBlankWordBank.slice(half, spec.fillCount));
    for (const item of lesson.fillBlankItems.slice(0, half)) {
      assert.ok(bankFirst.has(item.answer), `L${spec.id} fillBlank #${item.id} answer must be in bank 1`);
    }
    for (const item of lesson.fillBlankItems.slice(half, spec.fillCount)) {
      assert.ok(bankSecond.has(item.answer), `L${spec.id} fillBlank #${item.id} answer must be in bank 2`);
    }

    const slides = buildLessonSlides(lesson);
    assert.ok(slides.some((s) => s.type === 'vocab'));
    assert.ok(slides.some((s) => s.type === 'grammar'));
    assert.equal(
      slides.filter((s) => s.type === 'exercise_fillblank').length,
      2,
      `Lesson ${lesson.id} must split fill-blank into 2 clean slides`
    );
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

  // Confirm all 20/20 HSK 4 lessons are fully populated with 0 placeholders
  assert.equal(expectedLessons.length, 20);
  for (let id = 1; id <= 20; id += 1) {
    assert.equal(HSK4_INITIAL_LESSONS[id].isFullContent, true);
    assert.equal(NEW_HSK4_OUTLINES[id - 1].hasFullContent, true);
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

  const hsk4Hw11 = getHomeworkForLesson(HSK4_INITIAL_LESSONS[11], 'hsk4');
  assert.equal(hsk4Hw11.kind, 'hsk4_workbook');
  assert.equal(hsk4Hw11.audioMode, 'ai');
  assert.equal(hsk4Hw11.listening.length, 5);
  assert.ok(hsk4Hw11.readingReference?.passageCn.includes('现在有了数字教室'));
  assert.deepEqual(
    hsk4Hw11.reading.slice(0, 4).map((r) => r.correctKey),
    ['B', 'D', 'A', 'C']
  );

  const hsk4Hw12 = getHomeworkForLesson(HSK4_INITIAL_LESSONS[12], 'hsk4');
  assert.equal(hsk4Hw12.kind, 'hsk4_workbook');
  assert.equal(hsk4Hw12.audioMode, 'ai');
  assert.equal(hsk4Hw12.listening.length, 5);
  assert.ok(hsk4Hw12.readingReference?.passageCn.includes('一个外卖员到奶茶店'));
  assert.deepEqual(
    hsk4Hw12.reading.slice(0, 4).map((r) => r.correctKey),
    ['B', 'D', 'A', 'C']
  );

  const hsk4Hw13 = getHomeworkForLesson(HSK4_INITIAL_LESSONS[13], 'hsk4');
  assert.equal(hsk4Hw13.kind, 'hsk4_workbook');
  assert.equal(hsk4Hw13.audioMode, 'ai');
  assert.equal(hsk4Hw13.listening.length, 5);
  assert.ok(hsk4Hw13.readingReference?.passageCn.includes('冬冬从小到大都喜欢过节'));
  assert.deepEqual(
    hsk4Hw13.reading.slice(0, 4).map((r) => r.correctKey),
    ['C', 'A', 'B', 'D']
  );

  const hsk4Hw14 = getHomeworkForLesson(HSK4_INITIAL_LESSONS[14], 'hsk4');
  assert.equal(hsk4Hw14.kind, 'hsk4_workbook');
  assert.equal(hsk4Hw14.audioMode, 'ai');
  assert.equal(hsk4Hw14.listening.length, 5);
  assert.ok(hsk4Hw14.readingReference?.passageCn.includes('吴红在一家公司上班'));
  assert.deepEqual(
    hsk4Hw14.reading.slice(0, 4).map((r) => r.correctKey),
    ['A', 'B', 'C', 'D']
  );

  const hsk4Hw15 = getHomeworkForLesson(HSK4_INITIAL_LESSONS[15], 'hsk4');
  assert.equal(hsk4Hw15.kind, 'hsk4_workbook');
  assert.equal(hsk4Hw15.audioMode, 'ai');
  assert.equal(hsk4Hw15.listening.length, 5);
  assert.ok(hsk4Hw15.readingReference?.passageCn.includes('王明是一名大三学生'));
  assert.deepEqual(
    hsk4Hw15.reading.slice(0, 4).map((r) => r.correctKey),
    ['D', 'B', 'A', 'C']
  );

  const hsk4Hw16 = getHomeworkForLesson(HSK4_INITIAL_LESSONS[16], 'hsk4');
  assert.equal(hsk4Hw16.kind, 'hsk4_workbook');
  assert.equal(hsk4Hw16.audioMode, 'ai');
  assert.equal(hsk4Hw16.listening.length, 5);
  assert.ok(hsk4Hw16.readingReference?.passageCn.includes('小李周末本来计划和朋友去爬山'));
  assert.deepEqual(
    hsk4Hw16.reading.slice(0, 4).map((r) => r.correctKey),
    ['B', 'C', 'A', 'D']
  );

  const hsk4Hw17 = getHomeworkForLesson(HSK4_INITIAL_LESSONS[17], 'hsk4');
  assert.equal(hsk4Hw17.kind, 'hsk4_workbook');
  assert.equal(hsk4Hw17.audioMode, 'ai');
  assert.equal(hsk4Hw17.listening.length, 5);
  assert.ok(hsk4Hw17.readingReference?.passageCn.includes('小张以前不太爱运动'));
  assert.deepEqual(
    hsk4Hw17.reading.slice(0, 4).map((r) => r.correctKey),
    ['B', 'C', 'D', 'A']
  );

  const hsk4Hw18 = getHomeworkForLesson(HSK4_INITIAL_LESSONS[18], 'hsk4');
  assert.equal(hsk4Hw18.kind, 'hsk4_workbook');
  assert.equal(hsk4Hw18.audioMode, 'ai');
  assert.equal(hsk4Hw18.listening.length, 5);
  assert.ok(hsk4Hw18.readingReference?.passageCn.includes('社会上有了一种新的看病方式——线上看病'));
  assert.deepEqual(
    hsk4Hw18.reading.slice(0, 4).map((r) => r.correctKey),
    ['B', 'A', 'D', 'C']
  );

  const hsk4Hw19 = getHomeworkForLesson(HSK4_INITIAL_LESSONS[19], 'hsk4');
  assert.equal(hsk4Hw19.kind, 'hsk4_workbook');
  assert.equal(hsk4Hw19.audioMode, 'ai');
  assert.equal(hsk4Hw19.listening.length, 5);
  assert.ok(hsk4Hw19.readingReference?.passageCn.includes('朱华从小就喜欢读书'));
  assert.deepEqual(
    hsk4Hw19.reading.slice(0, 4).map((r) => r.correctKey),
    ['B', 'A', 'D', 'C']
  );

  const hsk4Hw20 = getHomeworkForLesson(HSK4_INITIAL_LESSONS[20], 'hsk4');
  assert.equal(hsk4Hw20.kind, 'hsk4_workbook');
  assert.equal(hsk4Hw20.audioMode, 'ai');
  assert.equal(hsk4Hw20.listening.length, 5);
  assert.ok(hsk4Hw20.readingReference?.passageCn.includes('我小时候就喜欢看历史方面的书'));
  assert.deepEqual(
    hsk4Hw20.reading.slice(0, 4).map((r) => r.correctKey),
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
