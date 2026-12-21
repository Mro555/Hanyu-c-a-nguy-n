import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildActivityHeatmap,
  buildMultiLessonFlashcardDeck,
  buildWrongWordsFlashcardDeck,
  computeStreakStats,
  DailyStudyLog,
  formatVietnameseFullDate,
  getSortedWrongWords,
  makeWrongWordKey,
  markLessonCompleted,
  markWrongWordMastered,
  recordCorrectReview,
  recordStudiedWord,
  recordWrongWord,
  toggleLessonCompleted,
  WrongWordsMap,
} from './studyProgress';
import { LessonData } from '../types/lesson';

function makeWords(prefix: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => `${prefix}_w${i + 1}`);
}

describe('studyProgress — daily word tracking & streak/freeze', () => {
  it('deduplicates studied words per day', () => {
    let log: DailyStudyLog = {};
    const r1 = recordStudiedWord(log, 'hsk3_1_打算', '2026-12-21');
    assert.equal(r1.added, true);
    log = r1.nextLog;

    const r2 = recordStudiedWord(log, 'hsk3_1_打算', '2026-12-21');
    assert.equal(r2.added, false);
    assert.equal(r2.nextLog['2026-12-21'].length, 1);

    const r3 = recordStudiedWord(log, 'hsk3_1_打算', '2026-12-22');
    assert.equal(r3.added, true);
    assert.equal(r3.nextLog['2026-12-22'].length, 1);
  });

  it('computes streak = 0 and 2/2 freezes remaining for a new learner', () => {
    const today = new Date(2026, 11, 21, 10, 0, 0);
    const stats = computeStreakStats({}, today);
    assert.equal(stats.currentStreak, 0);
    assert.equal(stats.todayCount, 0);
    assert.equal(stats.freezeRemainingThisMonth, 2);
    assert.equal(stats.freezeUsedThisMonth, 0);
  });

  it('maintains streak when yesterday qualified (>=10 words) and today is still in progress', () => {
    const today = new Date(2026, 11, 21, 10, 0, 0);
    const log: DailyStudyLog = {
      '2026-12-19': makeWords('d19', 10),
      '2026-12-20': makeWords('d20', 14),
      '2026-12-21': makeWords('d21', 4),
    };
    const stats = computeStreakStats(log, today);
    assert.equal(stats.currentStreak, 2);
    assert.equal(stats.todayCount, 4);
    assert.equal(stats.todayQualified, false);
    assert.equal(stats.freezeUsedThisMonth, 0);
    assert.equal(stats.freezeRemainingThisMonth, 2);
  });

  it('auto-freezes up to 2 missed days per month to protect the streak', () => {
    const today = new Date(2026, 11, 21, 10, 0, 0);
    const log: DailyStudyLog = {
      '2026-12-17': makeWords('d17', 12),
      // 18 missed -> auto freeze #1
      '2026-12-19': makeWords('d19', 15),
      // 20 missed -> auto freeze #2
      '2026-12-21': makeWords('d21', 10),
    };
    const stats = computeStreakStats(log, today);
    assert.equal(stats.currentStreak, 3);
    assert.equal(stats.freezeUsedThisMonth, 2);
    assert.equal(stats.freezeRemainingThisMonth, 0);
    assert.deepEqual(stats.frozenDateKeys, ['2026-12-20', '2026-12-18']);
  });

  it('breaks streak on the 3rd missed day within the same month', () => {
    const today = new Date(2026, 11, 21, 10, 0, 0);
    const log: DailyStudyLog = {
      '2026-12-16': makeWords('d16', 12),
      // 17 missed -> would be 3rd freeze, breaks!
      '2026-12-18': makeWords('d18', 12),
      // 19 missed -> freeze #2
      // 20 missed -> freeze #1
      '2026-12-21': makeWords('d21', 11),
    };
    const stats = computeStreakStats(log, today);
    assert.equal(stats.currentStreak, 2);
    assert.equal(stats.freezeUsedThisMonth, 2);
    assert.equal(stats.freezeRemainingThisMonth, 0);
  });
});

describe('studyProgress — heatmap & Vietnamese date formatting', () => {
  it('formats Vietnamese date cleanly', () => {
    const dt = new Date(2026, 11, 21, 9, 0, 0); // Monday 21/12/2026
    assert.equal(formatVietnameseFullDate(dt), 'Thứ Hai, 21/12/2026');
  });

  it('builds a 22-week Mon..Sun heatmap grid with accurate counts and intensity levels', () => {
    const today = new Date(2026, 11, 21, 10, 0, 0);
    const log: DailyStudyLog = {
      '2026-12-20': makeWords('d20', 6),
      '2026-12-21': makeWords('d21', 22),
    };
    const heatmap = buildActivityHeatmap(log, today, 22, []);
    assert.equal(heatmap.weeks.length, 22);
    assert.equal(heatmap.weeks[0].length, 7);
    assert.equal(heatmap.totalWordsInRange, 28);
    assert.equal(heatmap.activeDaysInRange, 2);

    const allCells = heatmap.weeks.flat();
    const todayCell = allCells.find((c) => c.dateKey === '2026-12-21');
    const yestCell = allCells.find((c) => c.dateKey === '2026-12-20');
    assert.ok(todayCell);
    assert.equal(todayCell.isToday, true);
    assert.equal(todayCell.count, 22);
    assert.equal(todayCell.level, 4);
    assert.equal(todayCell.formattedDate, '21/12/2026');

    assert.ok(yestCell);
    assert.equal(yestCell.count, 6);
    assert.equal(yestCell.level, 2);
  });
});

describe('studyProgress — completed lessons, wrong words, and custom decks', () => {
  it('marks and toggles completed lessons cleanly', () => {
    let list: number[] = [];
    list = markLessonCompleted(list, 3);
    list = markLessonCompleted(list, 1);
    list = markLessonCompleted(list, 3);
    assert.deepEqual(list, [1, 3]);

    list = toggleLessonCompleted(list, 1);
    assert.deepEqual(list, [3]);
  });

  it('tracks wrong words, sorts by wrongCount desc, and clears after 2 consecutive correct answers', () => {
    let map: WrongWordsMap = {};
    map = recordWrongWord(
      map,
      {
        curriculum: 'hsk4',
        lessonId: 1,
        hanzi: '原来',
        pinyin: 'yuánlái',
        pos: '副',
        meaning: 'hóa ra; vốn dĩ',
      },
      1000
    );
    map = recordWrongWord(
      map,
      {
        curriculum: 'hsk4',
        lessonId: 1,
        hanzi: '原来',
        pinyin: 'yuánlái',
        pos: '副',
        meaning: 'hóa ra; vốn dĩ',
      },
      2000
    );
    map = recordWrongWord(
      map,
      {
        curriculum: 'hsk3',
        lessonId: 2,
        hanzi: '腿',
        pinyin: 'tuǐ',
        pos: '名',
        meaning: 'chân',
      },
      3000
    );

    const sorted = getSortedWrongWords(map);
    assert.equal(sorted.length, 2);
    assert.equal(sorted[0].hanzi, '原来');
    assert.equal(sorted[0].wrongCount, 2);
    assert.equal(sorted[1].hanzi, '腿');

    const key1 = makeWrongWordKey('hsk4', 1, '原来');
    map = recordCorrectReview(map, key1);
    assert.equal(map[key1]?.correctStreak, 1);
    map = recordCorrectReview(map, key1);
    assert.equal(map[key1], undefined);

    const key2 = makeWrongWordKey('hsk3', 2, '腿');
    map = markWrongWordMastered(map, key2);
    assert.equal(getSortedWrongWords(map).length, 0);
  });

  it('merges multi-lesson decks without duplicate hanzi and converts wrong words to deck', () => {
    const fakeLesson = (id: number, words: string[]): LessonData => ({
      id,
      lessonNumberCn: `第${id}课`,
      titleCn: `Lesson ${id}`,
      titlePinyin: `Lesson ${id}`,
      titleVn: `Bài ${id}`,
      isFullContent: true,
      objectives: [],
      warmupMatches: [],
      warmupQuestions: [],
      vocabulary: words.map((w, idx) => ({
        stt: idx + 1,
        hanzi: w,
        pinyin: 'pīn',
        pos: '名',
        meaning: `Nghĩa ${w}`,
        textGroup: 1,
        examples: [{ cn: `${w}很好`, pinyin: 'pīn hěn hǎo', vn: 'rất tốt' }],
      })),
      grammar: [],
      texts: [],
      fillBlankWordBank: [],
      fillBlankItems: [],
      activities: [],
      cultureEgg: { titleCn: '', titleVn: '', contentVn: '', culturalTips: [] },
    });

    const lessonsMap: Record<number, LessonData> = {
      1: fakeLesson(1, ['周末', '打算']),
      2: fakeLesson(2, ['打算', '面包']),
    };

    const merged = buildMultiLessonFlashcardDeck('hsk3', [2, 1], lessonsMap);
    assert.equal(merged.length, 3);
    assert.deepEqual(
      merged.map((c) => c.hanzi),
      ['周末', '打算', '面包']
    );
    assert.equal(merged[0].curriculum, 'hsk3');
    assert.equal(merged[0].lessonId, 1);

    let wrongMap: WrongWordsMap = {};
    wrongMap = recordWrongWord(wrongMap, {
      curriculum: 'hsk3',
      lessonId: 1,
      hanzi: '周末',
      pinyin: 'zhōumò',
      pos: '名',
      meaning: 'cuối tuần',
    });
    const wrongDeck = buildWrongWordsFlashcardDeck(getSortedWrongWords(wrongMap));
    assert.equal(wrongDeck.length, 1);
    assert.equal(wrongDeck[0].hanzi, '周末');
    assert.equal(wrongDeck[0].wrongCount, 1);
  });
});
