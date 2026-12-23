import test from 'node:test';
import assert from 'node:assert/strict';
import { AviatorVocabEntry } from './aviatorGameEngine';
import { StorageLike } from './userProfileStorage';
import {
  applyMeteorCorrectHit,
  applyMeteorMistake,
  computeMeteorLevel,
  computeTurretAngle,
  createInitialMeteorCounters,
  findHitMeteor,
  generateMeteorWave,
  getMeteorDifficultyForLevel,
  loadMeteorBestScore,
  recordMeteorWrongWord,
  saveMeteorBestScore,
  STORAGE_METEOR_BEST_KEY,
} from './meteorDefenseEngine';

function makeVocab(idx: number, curriculum: 'hsk3' | 'hsk4' = 'hsk3'): AviatorVocabEntry {
  return {
    id: `${curriculum}_1_星${idx}`,
    curriculum,
    lessonId: 1,
    hanzi: `星${idx}`,
    pinyin: `xīng ${idx}`,
    meaning: `Nghĩa sao ${idx}`,
    promptMeaning: `Nghĩa sao ${idx}`,
    capsuleMeaning: `Sao ${idx}`,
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

test('Meteor difficulty spawns 3 meteors at Level 1, 4 meteors at Level 2+, and ramps speed every 5 correct hits', () => {
  assert.equal(computeMeteorLevel(0), 1);
  assert.equal(computeMeteorLevel(4), 1);
  assert.equal(computeMeteorLevel(5), 2);
  assert.equal(computeMeteorLevel(10), 3);

  const l1 = getMeteorDifficultyForLevel(1);
  const l2 = getMeteorDifficultyForLevel(2);
  const l4 = getMeteorDifficultyForLevel(4);
  assert.equal(l1.meteorCount, 3);
  assert.equal(l2.meteorCount, 4);
  assert.ok(l2.fallSpeedFracPerSec > l1.fallSpeedFracPerSec);
  assert.ok(l4.fallSpeedFracPerSec > l2.fallSpeedFracPerSec);
});

test('Meteor wave generates 1 correct + unique distractors ordered left-to-right with keys 1..4', () => {
  const pool = Array.from({ length: 14 }, (_, i) => makeVocab(i + 1));

  const w1 = generateMeteorWave(1, 1, pool, pool, [], () => 0.42);
  assert.ok(w1);
  assert.equal(w1.meteors.length, 3);
  assert.deepEqual(
    w1.meteors.map((m) => m.slotKey),
    [1, 2, 3]
  );
  assert.equal(w1.meteors.filter((m) => m.isCorrect).length, 1);
  assert.ok(w1.meteors[0].xFrac < w1.meteors[1].xFrac);
  assert.ok(w1.meteors[1].xFrac < w1.meteors[2].xFrac);

  const w2 = generateMeteorWave(2, 2, pool, pool, [w1.target.hanzi], () => 0.63);
  assert.ok(w2);
  assert.equal(w2.meteors.length, 4);
  assert.deepEqual(
    w2.meteors.map((m) => m.slotKey),
    [1, 2, 3, 4]
  );
  assert.equal(new Set(w2.meteors.map((m) => m.entry.hanzi)).size, 4);
  assert.ok(w2.meteors[0].xFrac < w2.meteors[1].xFrac);
  assert.ok(w2.meteors[2].xFrac < w2.meteors[3].xFrac);
});

test('Turret aiming angle points straight up, left, and right accurately', () => {
  const straightUp = computeTurretAngle(500, 820, 500, 300);
  const aimLeft = computeTurretAngle(500, 820, 200, 300);
  const aimRight = computeTurretAngle(500, 820, 800, 300);
  assert.ok(Math.abs(straightUp) < 0.001);
  assert.ok(aimLeft < -0.3);
  assert.ok(aimRight > 0.3);
});

test('Touch/click hit detection picks nearest alive meteor with touch-friendly padding', () => {
  const targets = [
    { id: 1, x: 120, y: 260, radius: 34, alive: true },
    { id: 2, x: 260, y: 260, radius: 34, alive: true },
    { id: 3, x: 340, y: 260, radius: 34, alive: false },
  ];
  assert.equal(findHitMeteor(128, 255, targets)?.id, 1);
  // Just outside visual radius (42px away) still hits thanks to 14px touch padding
  assert.equal(findHitMeteor(162, 260, targets, 14)?.id, 1);
  // Dead meteor ignored
  assert.equal(findHitMeteor(340, 260, targets), null);
  // Far empty sky returns null
  assert.equal(findHitMeteor(20, 20, targets), null);
});

test('Scoring tracks combo, levels up at 5 correct, and mistake drains hearts cleanly to Game Over', () => {
  let c = createInitialMeteorCounters(10);
  assert.equal(c.lives, 10);
  assert.equal(c.level, 1);

  for (let i = 0; i < 4; i++) {
    c = applyMeteorCorrectHit(c).next;
  }
  assert.equal(c.combo, 4);
  assert.equal(c.level, 1);

  const fifth = applyMeteorCorrectHit(c);
  c = fifth.next;
  assert.equal(c.level, 2);
  assert.equal(fifth.leveledUp, true);
  assert.ok(fifth.pointsEarned === 200);

  const miss = applyMeteorMistake(c);
  c = miss.next;
  assert.equal(c.combo, 0);
  assert.equal(c.lives, 9);
  assert.equal(miss.isGameOver, false);

  let small = createInitialMeteorCounters(1);
  const fatal = applyMeteorMistake(small);
  assert.equal(fatal.next.lives, 0);
  assert.equal(fatal.isGameOver, true);
});

test('Wrong-word recorder deduplicates and Meteor BEST score persists to hanyu_game_meteor_best', () => {
  const w1 = makeVocab(1);
  const w2 = makeVocab(2);
  let wrong = recordMeteorWrongWord([], w1);
  wrong = recordMeteorWrongWord(wrong, w2);
  wrong = recordMeteorWrongWord(wrong, w1);
  assert.equal(wrong.length, 2);
  assert.equal(wrong[0].times, 2);

  const storage = makeMemoryStorage();
  assert.equal(loadMeteorBestScore(storage), 0);
  assert.equal(saveMeteorBestScore(650, storage), 650);
  assert.equal(storage.data[STORAGE_METEOR_BEST_KEY], '650');
  assert.equal(saveMeteorBestScore(400, storage), 650);
  assert.equal(saveMeteorBestScore(1200, storage), 1200);
});
