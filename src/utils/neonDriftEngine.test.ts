import test from 'node:test';
import assert from 'node:assert/strict';
import { AviatorVocabEntry } from './aviatorGameEngine';
import { StorageLike } from './userProfileStorage';
import {
  applyDriftCorrectGate,
  applyDriftWrongGate,
  clampLaneIndex,
  computeDriftLevel,
  computePerspectiveFactor,
  createInitialDriftCounters,
  DEFAULT_ARCADE_LIVES,
  detectSwipeLaneDelta,
  DRIFT_GATE_SPEED_SCALE,
  DRIFT_HORIZON_Y_FRAC,
  DRIFT_NITRO_COMBO_THRESHOLD,
  generateDriftGateQuestion,
  getDriftDifficultyForLevel,
  getRoadSliceAtZ,
  loadArcadeLives,
  loadDriftBestScore,
  mapPointerXToLane,
  recordDriftWrongWord,
  saveArcadeLives,
  saveDriftBestScore,
  STORAGE_ARCADE_LIVES_KEY,
  STORAGE_DRIFT_BEST_KEY,
} from './neonDriftEngine';

function makeVocab(idx: number, curriculum: 'hsk3' | 'hsk4' = 'hsk3'): AviatorVocabEntry {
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

test('Drift level scales every 5 correct answers and ramps speed gently', () => {
  assert.equal(computeDriftLevel(0), 1);
  assert.equal(computeDriftLevel(4), 1);
  assert.equal(computeDriftLevel(5), 2);
  assert.equal(computeDriftLevel(10), 3);

  const l1 = getDriftDifficultyForLevel(1);
  const l3 = getDriftDifficultyForLevel(3);
  assert.equal(DRIFT_GATE_SPEED_SCALE, 0.8);
  assert.ok(Math.abs(l1.gateZSpeed - 0.255 * 0.8) < 0.001);
  assert.ok(l3.gateZSpeed > l1.gateZSpeed);
  assert.ok(l3.roadScrollSpeed > l1.roadScrollSpeed);
});

test('3-lane gate question has exactly 1 correct gate and 2 unique distractors across lanes 0, 1, 2', () => {
  const pool = Array.from({ length: 12 }, (_, i) => makeVocab(i + 1));
  const q = generateDriftGateQuestion(1, pool, pool, [], () => 0.37);
  assert.ok(q);
  assert.equal(q.gates.length, 3);
  assert.deepEqual(
    q.gates.map((g) => g.lane),
    [0, 1, 2]
  );
  assert.equal(q.gates.filter((g) => g.isCorrect).length, 1);
  const uniqueHanzi = new Set(q.gates.map((g) => g.entry.hanzi));
  assert.equal(uniqueHanzi.size, 3);
});

test('Perspective road projection starts at far 31% horizon (scale ~0.22) and grows smoothly to bumper (scale ~1.15)', () => {
  assert.ok(computePerspectiveFactor(0) === 0);
  assert.ok(computePerspectiveFactor(0.5) < computePerspectiveFactor(0.9));

  const horizon = getRoadSliceAtZ(0, 1440, 900);
  const far = getRoadSliceAtZ(0.15, 1440, 900);
  const bumper = getRoadSliceAtZ(1, 1440, 900);

  assert.equal(horizon.y, 900 * DRIFT_HORIZON_Y_FRAC);
  assert.ok(Math.abs(horizon.scale - 0.22) < 0.001);
  assert.ok(Math.abs(bumper.scale - 1.15) < 0.001);
  assert.ok(horizon.roadHalfWidth <= 70);
  assert.ok(bumper.y > far.y && far.y > horizon.y);
  assert.ok(bumper.roadHalfWidth > far.roadHalfWidth * 2);
  assert.ok(bumper.laneCenters[0] < bumper.laneCenters[1]);
  assert.ok(bumper.laneCenters[1] < bumper.laneCenters[2]);
});

test('Pointer lane mapping and horizontal swipe detection work accurately', () => {
  assert.equal(mapPointerXToLane(60, 0, 390), 0);
  assert.equal(mapPointerXToLane(195, 0, 390), 1);
  assert.equal(mapPointerXToLane(330, 0, 390), 2);

  assert.equal(detectSwipeLaneDelta(-45, 8), -1);
  assert.equal(detectSwipeLaneDelta(52, -10), 1);
  assert.equal(detectSwipeLaneDelta(12, 5), 0);
  assert.equal(detectSwipeLaneDelta(40, 80), 0); // mostly vertical ignored
  assert.equal(clampLaneIndex(-2), 0);
  assert.equal(clampLaneIndex(5), 2);
});

test('Scoring activates Nitro at Combo >= 3, resets on mistake, and ends game at 0 hearts', () => {
  let c = createInitialDriftCounters(5);
  assert.equal(c.lives, 5);
  assert.equal(c.nitroActive, false);

  for (let i = 1; i < DRIFT_NITRO_COMBO_THRESHOLD; i++) {
    const res = applyDriftCorrectGate(c);
    c = res.next;
    assert.equal(c.nitroActive, false);
  }
  const nitroStep = applyDriftCorrectGate(c);
  c = nitroStep.next;
  assert.equal(c.combo, 3);
  assert.equal(c.nitroActive, true);
  assert.equal(nitroStep.triggeredNitro, true);
  assert.ok(nitroStep.pointsEarned > 150);

  // Wrong gate resets combo & nitro and costs 1 life
  const miss = applyDriftWrongGate(c);
  c = miss.next;
  assert.equal(c.combo, 0);
  assert.equal(c.nitroActive, false);
  assert.equal(c.lives, 4);
  assert.equal(miss.isGameOver, false);

  // Drain remaining 4 lives
  for (let i = 0; i < 3; i++) {
    c = applyDriftWrongGate(c).next;
  }
  const finalMiss = applyDriftWrongGate(c);
  assert.equal(finalMiss.next.lives, 0);
  assert.equal(finalMiss.isGameOver, true);
});

test('Wrong-word recorder deduplicates and increments repeat count', () => {
  const w1 = makeVocab(1);
  const w2 = makeVocab(2);
  let list = recordDriftWrongWord([], w1);
  list = recordDriftWrongWord(list, w2);
  list = recordDriftWrongWord(list, w1);
  assert.equal(list.length, 2);
  assert.equal(list[0].times, 2);
  assert.equal(list[1].times, 1);
});

test('Arcade lives (5 | 10 | 15) and Drift BEST score persist safely to localStorage', () => {
  const storage = makeMemoryStorage();
  assert.equal(loadArcadeLives(storage), DEFAULT_ARCADE_LIVES);
  assert.equal(saveArcadeLives(10, storage), 10);
  assert.equal(storage.data[STORAGE_ARCADE_LIVES_KEY], '10');
  assert.equal(loadArcadeLives(storage), 10);
  assert.equal(saveArcadeLives(15, storage), 15);
  assert.equal(loadArcadeLives(storage), 15);

  assert.equal(loadDriftBestScore(storage), 0);
  assert.equal(saveDriftBestScore(450, storage), 450);
  assert.equal(storage.data[STORAGE_DRIFT_BEST_KEY], '450');
  assert.equal(saveDriftBestScore(300, storage), 450);
  assert.equal(saveDriftBestScore(880, storage), 880);
});
