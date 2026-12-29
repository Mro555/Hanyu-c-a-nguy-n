import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_AUTOSCROLL_LEAD_SEC,
  MAX_AUTOSCROLL_LEAD_SEC,
  MIN_AUTOSCROLL_LEAD_SEC,
  STORAGE_AUTOSCROLL_LEAD_KEY,
  clampAutoScrollLeadSec,
  clampSeekTime,
  computeEffectiveSyncTime,
  computeLineTimings,
  countHanziChars,
  estimateTtsDuration,
  extractTextVocabulary,
  findActiveLineIndex,
  formatAudioTime,
  formatAutoScrollLeadLabel,
  getTextAudioUrl,
  getVocabInLine,
  loadAutoScrollLeadSec,
  resolveTextAudioUrl,
  saveAutoScrollLeadSec,
} from './textAudioPlayer';
import { LESSON_1 } from '../data/lessonsData';
import { INITIAL_LESSONS } from '../data/index';

test('getTextAudioUrl maps lessonId and textIndex to exact New HSK 3 MP3 tracks', () => {
  assert.equal(getTextAudioUrl(1, 0), '/audio/hsk3/1-1.mp3');
  assert.equal(getTextAudioUrl(1, 1), '/audio/hsk3/1-3.mp3');
  assert.equal(getTextAudioUrl(1, 2), '/audio/hsk3/1-5.mp3');
  assert.equal(getTextAudioUrl(1, 3), '/audio/hsk3/1-7.mp3');
  assert.equal(getTextAudioUrl(18, 3), '/audio/hsk3/18-7.mp3');
});

test('resolveTextAudioUrl prefers explicit audioUrl override when provided', () => {
  assert.equal(
    resolveTextAudioUrl(1, 0, '/custom/track.mp3'),
    '/custom/track.mp3'
  );
  assert.equal(
    resolveTextAudioUrl(1, 2, '   '),
    '/audio/hsk3/1-5.mp3'
  );
  assert.equal(
    resolveTextAudioUrl(18, 3, undefined),
    '/audio/hsk3/18-7.mp3'
  );
});

test('computeLineTimings subtracts introOffset and weights by hanziCount + 4', () => {
  const lines = [
    { id: 'l1', cn: '昨天我到北京了。', pinyin: '', vn: '' }, // 7 hanzi -> weight 11
    { id: 'l2', cn: '晚上，一雪姐带我们去吃了一家很好吃的中国菜。', pinyin: '', vn: '' }, // 20 hanzi -> weight 24
  ];
  assert.equal(countHanziChars(lines[0].cn), 7);
  assert.equal(countHanziChars(lines[1].cn), 20);

  // duration = 40 -> introOffset = min(1.5, 2.0) = 1.5, usable = 38.5
  const timings = computeLineTimings(lines, 40);
  assert.equal(timings.length, 2);
  assert.ok(Math.abs(timings[0].startTime - 1.5) < 0.001);
  const expectedSplit = 1.5 + (11 / 35) * 38.5;
  assert.ok(Math.abs(timings[0].endTime - expectedSplit) < 0.001);
  assert.ok(Math.abs(timings[1].startTime - expectedSplit) < 0.001);
  assert.ok(Math.abs(timings[1].endTime - 40) < 0.001);

  // Short audio uses 5% introOffset
  const shortTimings = computeLineTimings(lines, 10);
  assert.ok(Math.abs(shortTimings[0].startTime - 0.5) < 0.001);
});

test('computeLineTimings respects manual startTime and endTime overrides', () => {
  const lines = [
    { id: 'l1', cn: '你好。', pinyin: '', vn: '', startTime: 2, endTime: 6 },
    { id: 'l2', cn: '再见。', pinyin: '', vn: '', startTime: 6.5, endTime: 10 },
  ];
  const timings = computeLineTimings(lines, 12);
  assert.equal(timings[0].startTime, 2);
  assert.equal(timings[0].endTime, 6);
  assert.equal(timings[1].startTime, 6.5);
  assert.equal(timings[1].endTime, 10);

  assert.equal(findActiveLineIndex(timings, 0), 0);
  assert.equal(findActiveLineIndex(timings, 4), 0);
  assert.equal(findActiveLineIndex(timings, 7), 1);
  assert.equal(findActiveLineIndex(timings, 11), 1);
});

test('clampSeekTime and formatAudioTime handle bounds and edge inputs cleanly', () => {
  assert.equal(clampSeekTime(3, -5, 30), 0);
  assert.equal(clampSeekTime(27, 5, 30), 30);
  assert.equal(clampSeekTime(12, 5, 30), 17);
  assert.equal(clampSeekTime(10, 5, 0), 0);

  assert.equal(formatAudioTime(0), '00:00');
  assert.equal(formatAudioTime(65.9), '01:05');
  assert.equal(formatAudioTime(NaN), '00:00');
  assert.equal(formatAudioTime(-5), '00:00');
});

test('extractTextVocabulary and getVocabInLine match Lesson 1 verbatim texts accurately', () => {
  const text1 = LESSON_1.texts[0];
  const vocab1 = extractTextVocabulary(text1, LESSON_1.vocabulary);
  const hanziList1 = vocab1.map((v) => v.hanzi);

  for (const expected of ['以为', '像', '长', '身高', '米', '瘦', '接']) {
    assert.ok(hanziList1.includes(expected), `Expected ${expected} in text 1 vocab`);
  }

  const line4Vocab = getVocabInLine(text1.lines[3].cn, vocab1);
  assert.equal(line4Vocab.has('长'), true);
  assert.equal(line4Vocab.has('像'), true);
  assert.equal(line4Vocab.has('身高'), true);
  assert.equal(line4Vocab.has('米'), true);
  assert.equal(line4Vocab.has('接'), false);

  assert.ok(estimateTtsDuration(text1.lines) > 10);
});

test('Lesson 1-18 data has zero 白嘉月 typos and Lesson 1 matches verbatim New HSK 3 (3.0) texts', () => {
  for (const lesson of Object.values(INITIAL_LESSONS)) {
    const serialized = JSON.stringify(lesson);
    assert.equal(
      serialized.includes('白嘉月'),
      false,
      `Lesson ${lesson.id} still contains 白嘉月`
    );
  }

  assert.equal(LESSON_1.texts.length, 4);
  assert.equal(LESSON_1.texts[0].subtitleCn, '在家里，刘明和王一雪在沙发上聊天儿。');
  assert.equal(LESSON_1.texts[0].lines.length, 7);
  assert.equal(LESSON_1.texts[0].lines[0].cn, '这是杨同乐吗？他怎么跟白家月在一起？');

  assert.equal(LESSON_1.texts[1].subtitleCn, '在机场，李文和白家月在行李领取处。');
  assert.equal(LESSON_1.texts[1].lines.length, 6);
  assert.equal(LESSON_1.texts[1].lines[0].cn, '我的行李怎么还没出来？是不是丢了？');

  assert.equal(LESSON_1.texts[2].subtitleCn, '在机场大厅，刘明和王一雪接机。');
  assert.equal(LESSON_1.texts[2].lines.length, 6);
  assert.equal(LESSON_1.texts[2].lines[0].cn, '飞机早就到了，你看见白家月他们了吗？');

  assert.equal(LESSON_1.texts[3].subtitleCn, '在宾馆房间，李文在写日记。');
  assert.equal(LESSON_1.texts[3].lines.length, 5);
  assert.equal(LESSON_1.texts[3].lines[0].cn, '昨天我到北京了。');
  assert.equal(
    LESSON_1.texts[3].lines[4].cn,
    '晚上，一雪姐带我们去吃了一家很好吃的中国菜。'
  );
});

test('autoScrollLeadSec clamps within [0.5, 1.5], formats label, and persists cleanly', () => {
  assert.equal(DEFAULT_AUTOSCROLL_LEAD_SEC, 0.8);
  assert.equal(MIN_AUTOSCROLL_LEAD_SEC, 0.5);
  assert.equal(MAX_AUTOSCROLL_LEAD_SEC, 1.5);

  assert.equal(clampAutoScrollLeadSec(0.1), 0.5);
  assert.equal(clampAutoScrollLeadSec(0.8), 0.8);
  assert.equal(clampAutoScrollLeadSec(1.25), 1.25);
  assert.equal(clampAutoScrollLeadSec(3.2), 1.5);
  assert.equal(clampAutoScrollLeadSec(Number.NaN), 0.8);
  assert.equal(clampAutoScrollLeadSec(Number.POSITIVE_INFINITY), 0.8);

  assert.equal(formatAutoScrollLeadLabel(0.8), '+0.80s');
  assert.equal(formatAutoScrollLeadLabel(1.25), '+1.25s');
  assert.equal(formatAutoScrollLeadLabel(0.2), '+0.50s');
  assert.equal(formatAutoScrollLeadLabel(2.0), '+1.50s');

  const backing = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => backing.get(k) ?? null,
    setItem: (k: string, v: string) => {
      backing.set(k, v);
    },
  };

  assert.equal(loadAutoScrollLeadSec(mockStorage), 0.8);
  const saved = saveAutoScrollLeadSec(1.2, mockStorage, { silent: true });
  assert.equal(saved, 1.2);
  assert.equal(backing.get(STORAGE_AUTOSCROLL_LEAD_KEY), '1.2');
  assert.equal(loadAutoScrollLeadSec(mockStorage), 1.2);

  // Corrupted or out-of-range storage values recover safely
  backing.set(STORAGE_AUTOSCROLL_LEAD_KEY, '9.99');
  assert.equal(loadAutoScrollLeadSec(mockStorage), 1.5);
  backing.set(STORAGE_AUTOSCROLL_LEAD_KEY, 'not-a-number');
  assert.equal(loadAutoScrollLeadSec(mockStorage), 0.8);
});

test('computeEffectiveSyncTime activates upcoming dialogue lines early by autoScrollLeadSec', () => {
  const lines = [
    { id: 'l1', cn: '第一句。', pinyin: '', vn: '', startTime: 0, endTime: 5 },
    { id: 'l2', cn: '第二句。', pinyin: '', vn: '', startTime: 5, endTime: 10 },
    { id: 'l3', cn: '第三句。', pinyin: '', vn: '', startTime: 10, endTime: 15 },
  ];
  const timings = computeLineTimings(lines, 15);

  // At currentTime = 4.3s: without lead -> line 0; with +0.8s lead -> effectiveTime = 5.1s -> line 1!
  assert.equal(findActiveLineIndex(timings, 4.3), 0);
  const eff08 = computeEffectiveSyncTime(4.3, 15, 0.8);
  assert.ok(Math.abs(eff08 - 5.1) < 1e-6);
  assert.equal(findActiveLineIndex(timings, eff08), 1);

  // Increasing slider live to +1.2s at currentTime = 8.9s advances immediately to line 2 (10.1s)
  const eff05 = computeEffectiveSyncTime(8.9, 15, 0.5);
  assert.equal(findActiveLineIndex(timings, eff05), 1);
  const eff12 = computeEffectiveSyncTime(8.9, 15, 1.2);
  assert.ok(Math.abs(eff12 - 10.1) < 1e-6);
  assert.equal(findActiveLineIndex(timings, eff12), 2);

  // Caps at audio duration and gracefully falls back to Infinity when duration is 0
  assert.equal(computeEffectiveSyncTime(14.6, 15, 1.0), 15);
  assert.ok(Math.abs(computeEffectiveSyncTime(4.0, 0, 0.8) - 4.8) < 1e-6);
});

