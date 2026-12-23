import test from 'node:test';
import assert from 'node:assert/strict';
import { AviatorVocabEntry } from './aviatorGameEngine';
import {
  applyLanternCorrectSlash,
  applyLanternMistake,
  computeLanternLevel,
  computeWaveLaunchKinematics,
  createInitialLanternCounters,
  generateLanternWaveQuestion,
  getLanternDifficultyForLevel,
  LANTERN_DEFAULT_LIVES,
  LANTERN_MAX_LIVES,
  LANTERN_SPEED_SCALE,
  loadLanternBestScore,
  recordLanternWrongWord,
  saveLanternBestScore,
  segmentIntersectsCircle,
  STORAGE_LANTERN_BEST_KEY,
} from './lanternNinjaEngine';
import { StorageLike } from './userProfileStorage';

function makeEntry(
  idx: number,
  curriculum: 'hsk3' | 'hsk4' = 'hsk3'
): AviatorVocabEntry {
  return {
    id: `${curriculum}_1_词${idx}`,
    curriculum,
    lessonId: 1,
    hanzi: `词${idx}`,
    pinyin: `cí ${idx}`,
    meaning: `Nghĩa số ${idx}`,
    promptMeaning: `Nghĩa số ${idx}`,
    capsuleMeaning: `Nghĩa ${idx}`,
  };
}

function makeMemoryStorage(): StorageLike & { data: Record<string, string> } {
  const data: Record<string, string> = {};
  return {
    data,
    get length() {
      return Object.keys(data).length;
    },
    key: (index: number) => Object.keys(data)[index] ?? null,
    getItem: (k: string) => (k in data ? data[k] : null),
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
    removeItem: (k: string) => {
      delete data[k];
    },
  };
}

test('Level calculation increases every 5 correct answers', () => {
  assert.equal(computeLanternLevel(0), 1);
  assert.equal(computeLanternLevel(4), 1);
  assert.equal(computeLanternLevel(5), 2);
  assert.equal(computeLanternLevel(10), 3);
  assert.equal(computeLanternLevel(14), 3);
  assert.equal(computeLanternLevel(15), 4);
});

test('Level 1 has 3 lanterns, zero bombs, and 0.80x gentle speed; Level 2+ ramps smoothly', () => {
  const l1 = getLanternDifficultyForLevel(1, () => 0.1);
  assert.equal(l1.lanternCount, 3);
  assert.equal(l1.bombChance, 0);
  assert.equal(l1.speedMultiplier, LANTERN_SPEED_SCALE);
  assert.ok(Math.abs(l1.gravityPxPerSec2 - 340 * 0.64) < 0.01);

  const l2 = getLanternDifficultyForLevel(2, () => 0.1);
  assert.equal(l2.lanternCount, 4);
  assert.ok(l2.bombChance > 0);
  assert.ok(l2.speedMultiplier > l1.speedMultiplier);
  assert.ok(l2.gravityPxPerSec2 > l1.gravityPxPerSec2);
});

test('Wave generation produces 1 correct target and unique distractors', () => {
  const pool = Array.from({ length: 10 }, (_, i) => makeEntry(i + 1));
  const waveL1 = generateLanternWaveQuestion(1, pool, pool, 1, [], () => 0.25);
  assert.ok(waveL1);
  assert.equal(waveL1.options.length, 3);
  assert.equal(waveL1.hasBomb, false);
  assert.equal(waveL1.options.filter((o) => o.isCorrect).length, 1);
  const hanziSet = new Set(waveL1.options.map((o) => o.entry.hanzi));
  assert.equal(hanziSet.size, 3);

  // Level 2 with low rng triggers bomb & 4 lanterns
  const waveL2 = generateLanternWaveQuestion(2, pool, pool, 2, [waveL1.target.hanzi], () => 0.1);
  assert.ok(waveL2);
  assert.equal(waveL2.options.length, 4);
  assert.equal(waveL2.hasBomb, true);
  assert.notEqual(waveL2.target.hanzi, waveL1.target.hanzi);
});

test('Wave generation handles single-word wrong pool by borrowing distractors', () => {
  const wrongPool = [makeEntry(1)];
  const combinedPool = Array.from({ length: 6 }, (_, i) => makeEntry(i + 1));
  const wave = generateLanternWaveQuestion(1, wrongPool, combinedPool, 1, [], () => 0.3);
  assert.ok(wave);
  assert.equal(wave.target.hanzi, '词1');
  assert.equal(wave.options.length, 3);
  assert.equal(wave.options.filter((o) => o.isCorrect).length, 1);
});

test('Parabolic launch kinematics stays within canvas width and reaches readable apex at 0.80x gravity', () => {
  const gravity = getLanternDifficultyForLevel(1).gravityPxPerSec2;
  const specs = computeWaveLaunchKinematics(4, 390, 844, gravity, () => 0.5);
  assert.equal(specs.length, 4);
  for (const s of specs) {
    assert.ok(s.x >= 40 && s.x <= 350, `Launch x out of bounds: ${s.x}`);
    assert.ok(s.y > 844, 'Lantern should launch from below bottom edge');
    assert.ok(s.vy < -320, 'Lantern must have sufficient upward velocity');
    const apexY = s.y - (s.vy * s.vy) / (2 * gravity);
    assert.ok(apexY >= 150 && apexY <= 420, `Apex Y should sit in readable sky: ${apexY}`);
  }
});

test('Segment-circle intersection detects fast diagonal swipes and rejects misses', () => {
  // Fast horizontal swipe directly through circle center (100, 100), r = 40
  assert.equal(segmentIntersectsCircle(0, 100, 220, 100, 100, 100, 40), true);
  // Diagonal grazing within radius
  assert.equal(segmentIntersectsCircle(50, 50, 150, 150, 100, 120, 35), true);
  // Segment misses far above circle
  assert.equal(segmentIntersectsCircle(0, 20, 220, 20, 100, 100, 40), false);
  // Segment stops short before circle
  assert.equal(segmentIntersectsCircle(0, 100, 40, 100, 100, 100, 40), false);
});

test('Scoring, combo, level-up, and configurable hearts (5 | 10 | 15) game over work accurately', () => {
  assert.equal(LANTERN_DEFAULT_LIVES, 5);
  assert.equal(createInitialLanternCounters(10).lives, 10);
  assert.equal(createInitialLanternCounters(15).lives, 15);

  let c = createInitialLanternCounters();
  assert.equal(c.lives, LANTERN_MAX_LIVES);
  assert.equal(c.lives, 5);
  assert.equal(c.score, 0);

  // 5 consecutive correct slashes scale combo bonus and reach Level 2 on the 5th
  let leveledUpOnFifth = false;
  for (let i = 1; i <= 5; i++) {
    const res = applyLanternCorrectSlash(c);
    c = res.next;
    assert.equal(c.combo, i);
    assert.equal(res.pointsEarned, 100 + (i - 1) * 25);
    if (i === 5) leveledUpOnFifth = res.leveledUp;
  }
  assert.equal(leveledUpOnFifth, true);
  assert.equal(c.level, 2);
  assert.equal(c.maxCombo, 5);

  // 5 mistakes deplete lives to 0 and reset combo
  for (let step = 1; step <= 5; step++) {
    const res = applyLanternMistake(c);
    c = res.next;
    assert.equal(c.combo, 0);
    assert.equal(c.lives, 5 - step);
    assert.equal(res.isGameOver, step === 5);
  }
});

test('Wrong-word recorder deduplicates and increments repeat count', () => {
  const e1 = makeEntry(1);
  const e2 = makeEntry(2);
  let list = recordLanternWrongWord([], e1, 'wrong_lantern');
  list = recordLanternWrongWord(list, e2, 'missed');
  list = recordLanternWrongWord(list, e1, 'bomb');
  assert.equal(list.length, 2);
  assert.equal(list[0].times, 2);
  assert.equal(list[0].reason, 'bomb');
});

test('BEST score persists strictly to hanyu_game_lantern_best and keeps maximum', () => {
  const storage = makeMemoryStorage();
  assert.equal(loadLanternBestScore(storage), 0);
  assert.equal(saveLanternBestScore(650, storage), 650);
  assert.equal(storage.data[STORAGE_LANTERN_BEST_KEY], '650');
  // Lower score must not overwrite BEST
  assert.equal(saveLanternBestScore(400, storage), 650);
  assert.equal(loadLanternBestScore(storage), 650);
  // Higher score updates BEST
  assert.equal(saveLanternBestScore(925, storage), 925);
  assert.equal(storage.data[STORAGE_LANTERN_BEST_KEY], '925');
});
