import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCorrectAnswer,
  applyOrbPickup,
  applyWrongOrMissedAnswer,
  buildAllAviatorVocabPools,
  checkRectOverlap,
  computeLaneCentersY,
  computeLevelFromCorrectCount,
  createInitialRunCounters,
  ENERGY_GAIN_CORRECT,
  ENERGY_LOSS_WRONG,
  ENERGY_MAX,
  formatMeaningForCapsule,
  formatMeaningForPrompt,
  generateAviatorQuestion,
  getDifficultyParamsForLevel,
  getWeatherStageForLevel,
  loadAviatorBestDistance,
  recordMissedWordInRun,
  saveAviatorBestDistance,
  selectVocabPoolForSource,
} from './aviatorGameEngine';
import { INITIAL_LESSONS } from '../data/index';
import { HSK4_INITIAL_LESSONS } from '../data/hsk4/index';
import { StorageLike } from './userProfileStorage';

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    getItem(k: string) {
      return store.has(k) ? store.get(k)! : null;
    },
    setItem(k: string, v: string) {
      store.set(k, v);
    },
    removeItem(k: string) {
      store.delete(k);
    },
    key(idx: number) {
      return Array.from(store.keys())[idx] ?? null;
    },
  };
}

test('builds real vocabulary pools from HSK 3, HSK 4, combined, and wrong words', () => {
  const pools = buildAllAviatorVocabPools(INITIAL_LESSONS, HSK4_INITIAL_LESSONS, [
    {
      key: 'hsk3_1_合适',
      curriculum: 'hsk3',
      lessonId: 1,
      hanzi: '合适',
      pinyin: 'héshì',
      pos: 'adj.',
      meaning: 'Phù hợp, thích hợp',
      wrongCount: 2,
      correctStreak: 0,
      lastWrongAt: 1000,
    },
  ]);

  assert.ok(pools.hsk3.length > 100, 'HSK 3 should have >100 real vocab words');
  assert.ok(pools.hsk4.length > 50, 'HSK 4 should have >50 real vocab words');
  assert.ok(pools.combined.length >= pools.hsk3.length);
  assert.equal(pools.wrong.length, 1);

  // Wrong-words source with 1 word still supplies distractors from combined pool
  const selectedWrong = selectVocabPoolForSource('wrong', pools);
  assert.equal(selectedWrong.primaryPool.length, 1);
  assert.ok(selectedWrong.distractorPool.length > 50);
});

test('generates 3-lane questions with 1 correct + 2 unique distractors in both modes', () => {
  const pools = buildAllAviatorVocabPools(INITIAL_LESSONS, HSK4_INITIAL_LESSONS, []);
  const { primaryPool, distractorPool } = selectVocabPoolForSource('hsk3', pools);

  const qVnToCn = generateAviatorQuestion(
    1,
    primaryPool,
    distractorPool,
    'vn_to_cn',
    true,
    []
  );
  assert.ok(qVnToCn);
  assert.equal(qVnToCn.options.length, 3);
  assert.deepEqual(
    qVnToCn.options.map((o) => o.laneIndex),
    [0, 1, 2]
  );
  assert.equal(qVnToCn.options.filter((o) => o.isCorrect).length, 1);
  const hanziSet = new Set(qVnToCn.options.map((o) => o.entry.hanzi));
  assert.equal(hanziSet.size, 3);
  assert.ok(qVnToCn.options.every((o) => Boolean(o.secondaryPinyin)));

  // Without Pinyin
  const qNoPinyin = generateAviatorQuestion(
    2,
    primaryPool,
    distractorPool,
    'vn_to_cn',
    false,
    [qVnToCn.target.hanzi]
  );
  assert.ok(qNoPinyin);
  assert.ok(qNoPinyin.options.every((o) => o.secondaryPinyin === undefined));

  // CN -> VN mode
  const qCnToVn = generateAviatorQuestion(
    3,
    primaryPool,
    distractorPool,
    'cn_to_vn',
    true,
    []
  );
  assert.ok(qCnToVn);
  assert.equal(qCnToVn.promptText, qCnToVn.target.hanzi);
  assert.equal(qCnToVn.promptSubtext, qCnToVn.target.pinyin);
});

test('energy, combo, level-up every 5 answers, and weather stages behave accurately', () => {
  let state = createInitialRunCounters();
  assert.equal(state.energy, ENERGY_MAX);
  assert.equal(state.level, 1);

  // Wrong answer subtracts 25% and resets combo
  state = { ...state, combo: 3 };
  const wrongRes = applyWrongOrMissedAnswer(state);
  assert.equal(wrongRes.next.energy, ENERGY_MAX - ENERGY_LOSS_WRONG);
  assert.equal(wrongRes.next.combo, 0);
  assert.equal(wrongRes.isDepleted, false);

  // Correct answer heals +18% (capped at 100) and builds combo
  const corr1 = applyCorrectAnswer(wrongRes.next);
  assert.equal(
    corr1.next.energy,
    Math.min(ENERGY_MAX, ENERGY_MAX - ENERGY_LOSS_WRONG + ENERGY_GAIN_CORRECT)
  );
  assert.equal(corr1.next.combo, 1);
  assert.equal(corr1.leveledUp, false);

  // Level transitions every 5 correct answers & weather stages map 1 -> 1, 2 -> 2, 3+ -> 3
  assert.equal(computeLevelFromCorrectCount(0), 1);
  assert.equal(computeLevelFromCorrectCount(4), 1);
  assert.equal(computeLevelFromCorrectCount(5), 2);
  assert.equal(computeLevelFromCorrectCount(10), 3);
  assert.equal(computeLevelFromCorrectCount(16), 4);

  assert.equal(getWeatherStageForLevel(1), 1);
  assert.equal(getWeatherStageForLevel(2), 2);
  assert.equal(getWeatherStageForLevel(3), 3);
  assert.equal(getWeatherStageForLevel(5), 3);

  // Difficulty ramps across levels
  const d1 = getDifficultyParamsForLevel(1);
  const d3 = getDifficultyParamsForLevel(3);
  assert.ok(d3.capsuleSpeedPxPerSec > d1.capsuleSpeedPxPerSec);
  assert.ok(d3.worldScrollSpeed > d1.worldScrollSpeed);

  // Orb pickup heals up to 100
  const afterOrb = applyOrbPickup({ ...wrongRes.next, energy: 97 });
  assert.equal(afterOrb.energy, 100);
});

test('collision overlap, lane spacing, meaning formatting, missed word list, and BEST storage', () => {
  assert.equal(
    checkRectOverlap({ x: 10, y: 10, w: 40, h: 30 }, { x: 45, y: 20, w: 60, h: 30 }),
    true
  );
  assert.equal(
    checkRectOverlap({ x: 10, y: 10, w: 40, h: 30 }, { x: 60, y: 20, w: 60, h: 30 }),
    false
  );

  const [y0, y1, y2] = computeLaneCentersY(900, 740);
  assert.ok(y0 < y1 && y1 < y2 && y2 < 740);

  assert.ok(formatMeaningForPrompt('Phù hợp; thích hợp (dùng cho quần áo hoặc thời gian)').length <= 52);
  assert.ok(formatMeaningForCapsule('Phù hợp (dùng cho quần áo)').length <= 26);

  const sampleEntry = {
    id: 'hsk3_1_合适',
    curriculum: 'hsk3' as const,
    lessonId: 1,
    hanzi: '合适',
    pinyin: 'héshì',
    meaning: 'Phù hợp',
    promptMeaning: 'Phù hợp',
    capsuleMeaning: 'Phù hợp',
  };
  const missed1 = recordMissedWordInRun([], sampleEntry, 'wrong');
  const missed2 = recordMissedWordInRun(missed1, sampleEntry, 'missed');
  assert.equal(missed2.length, 1);
  assert.equal(missed2[0].times, 2);

  const storage = createMemoryStorage();
  assert.equal(loadAviatorBestDistance(storage), 0);
  assert.equal(saveAviatorBestDistance(420, storage), 420);
  assert.equal(saveAviatorBestDistance(310, storage), 420);
  assert.equal(saveAviatorBestDistance(895, storage), 895);
  assert.equal(loadAviatorBestDistance(storage), 895);
});
