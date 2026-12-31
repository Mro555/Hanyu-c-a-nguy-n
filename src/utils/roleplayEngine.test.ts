import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_ROLEPLAY_NPCS,
  CORE_NPCS,
  CORE_NPC_REQUIRED_COUNT,
  EXPANDED_NPCS,
  LOCATION_BY_ID,
  NPC_BY_ID,
  ROLEPLAY_LOCATIONS,
} from '../data/roleplayCharactersAndLocations';
import { ALL_ROLEPLAY_SCENARIOS, SCENARIO_BY_ID } from '../data/roleplayScenarios';
import { HSK3_PART1_SCENARIOS } from '../data/roleplayScenarios/hsk3Part1';
import { HSK3_PART2_SCENARIOS } from '../data/roleplayScenarios/hsk3Part2';
import { HSK3_PART3_SCENARIOS } from '../data/roleplayScenarios/hsk3Part3';
import { HSK4_PART1_SCENARIOS } from '../data/roleplayScenarios/hsk4Part1';
import { HSK4_PART2_SCENARIOS } from '../data/roleplayScenarios/hsk4Part2';
import { EXPANDED_NPC_SCENARIOS } from '../data/roleplayScenarios/expandedNpcs';
import {
  COMBO_ZERO_ERROR_BONUS_EXP,
  HARD_HINT_EXP_PENALTY,
  ROLEPLAY_STORAGE_KEY,
  RoleplayStorageLike,
  calculateStars,
  calculateTurnExp,
  canUnlockExpandedNpc,
  completeRoleplayScenario,
  createDefaultRoleplayProgress,
  filterRoleplayScenarios,
  getCoreNpcProgress,
  isExpandedGroupEligible,
  isNpcUnlocked,
  isScenarioUnlocked,
  loadRoleplayProgress,
  saveRoleplayProgress,
  shuffleChoices,
  unlockExpandedNpc,
  unlockScenarioWithExp,
} from './roleplayEngine';
import { MANAGED_PROFILE_EXACT_KEYS } from './userProfileStorage';
import {
  applyCloudSyncPayload,
  buildCloudSyncPayload,
} from './cloudSync';
import {
  AMBIENT_GREETINGS,
  PLAYER_MAX_X,
  PLAYER_MIN_X,
  ROLEPLAY_WORLD_SCENES,
  clampPlayerX,
  countPlayableScenariosAtLocation,
  findNearestNpcInRange,
  getEffectiveSceneNpcs,
  getInitialLocationForLevel,
  getScenariosForNpcAtLocation,
  getSceneWorldNode,
} from '../data/roleplayWorldConfig';

class MemoryStorage implements RoleplayStorageLike {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
  key(index: number): string | null {
    return Array.from(this.map.keys())[index] ?? null;
  }
}

test('Roster & Locations integrity: 8 core NPCs, 6 expanded NPCs, 10 locations', () => {
  assert.equal(CORE_NPCS.length, 8);
  assert.equal(CORE_NPC_REQUIRED_COUNT, 8);
  assert.equal(EXPANDED_NPCS.length, 6);
  assert.equal(ALL_ROLEPLAY_NPCS.length, 14);
  assert.equal(ROLEPLAY_LOCATIONS.length, 10);

  // Unique IDs
  assert.equal(Object.keys(NPC_BY_ID).length, 14);
  assert.equal(Object.keys(LOCATION_BY_ID).length, 10);

  // All core NPCs cost 0 EXP; all expanded NPCs cost > 0 EXP
  for (const npc of CORE_NPCS) {
    assert.equal(npc.group, 'core');
    assert.equal(npc.unlockExpCost, 0);
  }
  for (const npc of EXPANDED_NPCS) {
    assert.equal(npc.group, 'expanded');
    assert.ok(npc.unlockExpCost > 0, `${npc.id} should require EXP`);
  }
});

test('Demo scenarios validity: 2 complete scenarios (HSK3 & HSK4), 3 turns x 3 choices with 1 correct choice each', () => {
  assert.ok(ALL_ROLEPLAY_SCENARIOS.length >= 2);
  const hsk3 = filterRoleplayScenarios(ALL_ROLEPLAY_SCENARIOS, { level: 'HSK3' });
  const hsk4 = filterRoleplayScenarios(ALL_ROLEPLAY_SCENARIOS, { level: 'HSK4' });
  assert.ok(hsk3.length >= 1, 'Must include HSK3 demo scenario');
  assert.ok(hsk4.length >= 1, 'Must include HSK4 demo scenario');

  for (const sc of ALL_ROLEPLAY_SCENARIOS) {
    assert.ok(NPC_BY_ID[sc.npcId], `Scenario ${sc.id} references unknown NPC ${sc.npcId}`);
    assert.ok(
      LOCATION_BY_ID[sc.locationId],
      `Scenario ${sc.id} references unknown location ${sc.locationId}`
    );
    assert.equal(sc.turns.length, 3, `Scenario ${sc.id} should have 3 turns`);
    for (const turn of sc.turns) {
      assert.equal(turn.choices.length, 3);
      const correctCount = turn.choices.filter((c) => c.isCorrect).length;
      assert.equal(correctCount, 1, `Turn ${turn.id} must have exactly 1 correct choice`);
    }
  }
});

test('Hard-locked Expanded NPC gate: strictly requires all 8/8 core NPCs before EXP unlock', () => {
  const grabNpc = NPC_BY_ID['tai_xe_grab'];
  assert.ok(grabNpc);

  // Even with 999 EXP, 0/8 core NPCs -> blocked
  let prog = { ...createDefaultRoleplayProgress(), exp: 999 };
  assert.equal(isExpandedGroupEligible(prog), false);
  assert.equal(isNpcUnlocked(prog, grabNpc), false);
  const check0 = canUnlockExpandedNpc(prog, grabNpc);
  assert.equal(check0.ok, false);
  assert.equal(check0.reason, 'need_all_core_npcs');
  assert.equal(check0.missingCoreCount, 8);

  // 7/8 core NPCs -> still strictly blocked
  prog = {
    ...prog,
    completedCoreNpcIds: CORE_NPCS.slice(0, 7).map((n) => n.id),
  };
  assert.equal(isExpandedGroupEligible(prog), false);
  const attempt7 = unlockExpandedNpc(prog, grabNpc);
  assert.equal(attempt7.ok, false);
  assert.equal(attempt7.reason, 'need_all_core_npcs');

  // 8/8 core NPCs but insufficient EXP -> blocked for insufficient_exp
  prog = {
    ...prog,
    exp: grabNpc.unlockExpCost - 10,
    completedCoreNpcIds: CORE_NPCS.map((n) => n.id),
  };
  assert.equal(isExpandedGroupEligible(prog), true);
  const attemptLowExp = unlockExpandedNpc(prog, grabNpc);
  assert.equal(attemptLowExp.ok, false);
  assert.equal(attemptLowExp.reason, 'insufficient_exp');

  // 8/8 core NPCs + enough EXP -> succeeds and deducts exact EXP
  prog = { ...prog, exp: 200 };
  const attemptOk = unlockExpandedNpc(prog, grabNpc);
  assert.equal(attemptOk.ok, true);
  assert.equal(attemptOk.progress.exp, 200 - grabNpc.unlockExpCost);
  assert.equal(isNpcUnlocked(attemptOk.progress, grabNpc), true);
});

test('Turn EXP, Star rating, and Scenario completion rules', () => {
  // Per-turn EXP
  assert.equal(calculateTurnExp('HSK3', false, false), 15);
  assert.equal(calculateTurnExp('HSK4', false, false), 20);
  assert.equal(calculateTurnExp('HSK3', true, false), 5);
  assert.equal(calculateTurnExp('HSK4', true, false), 5);
  assert.equal(calculateTurnExp('HSK4', false, true), 20 - HARD_HINT_EXP_PENALTY);
  assert.equal(calculateTurnExp('HSK3', true, true), 0); // clamped >= 0

  // Stars
  assert.equal(calculateStars(0), 3);
  assert.equal(calculateStars(1), 2);
  assert.equal(calculateStars(2), 2);
  assert.equal(calculateStars(3), 1);

  // Completing Demo 1 (Mẹ ở bếp) with 0 errors
  const demo1 = ALL_ROLEPLAY_SCENARIOS[0];
  const initial = createDefaultRoleplayProgress();
  const { nextProgress, summary } = completeRoleplayScenario(initial, demo1, {
    difficultyPlayed: 'easy',
    turnExpTotal: 45,
    totalWrongAttempts: 0,
    hintsUsedCount: 0,
  });

  assert.equal(summary.stars, 3);
  assert.equal(summary.zeroErrorBonusExp, COMBO_ZERO_ERROR_BONUS_EXP);
  assert.equal(summary.newlyBefriendedCoreNpc, true);
  assert.equal(summary.coreNpcCompletedCount, 1);
  assert.equal(nextProgress.exp, 45 + 30 + 20);
  assert.equal(nextProgress.bestStarsByScenario[demo1.id], 3);
  assert.deepEqual(nextProgress.completedCoreNpcIds, ['me']);
  assert.equal(getCoreNpcProgress(nextProgress).completedCount, 1);

  // Replaying Demo 1 should NOT duplicate core NPC or reduce best stars
  const replay = completeRoleplayScenario(nextProgress, demo1, {
    difficultyPlayed: 'easy',
    turnExpTotal: 25,
    totalWrongAttempts: 3,
    hintsUsedCount: 0,
  });
  assert.equal(replay.summary.newlyBefriendedCoreNpc, false);
  assert.equal(replay.summary.stars, 1);
  assert.equal(replay.nextProgress.bestStarsByScenario[demo1.id], 3);
  assert.deepEqual(replay.nextProgress.completedCoreNpcIds, ['me']);
});

test('Scenario EXP unlock works when unlockExpCost > 0', () => {
  const paidScenario = {
    ...ALL_ROLEPLAY_SCENARIOS[0],
    id: 'custom-paid-scenario',
    unlockExpCost: 50,
  };
  let prog = { ...createDefaultRoleplayProgress(), exp: 40 };
  assert.equal(isScenarioUnlocked(prog, paidScenario), false);
  assert.equal(unlockScenarioWithExp(prog, paidScenario).ok, false);

  prog = { ...prog, exp: 70 };
  const unlocked = unlockScenarioWithExp(prog, paidScenario);
  assert.equal(unlocked.ok, true);
  assert.equal(unlocked.progress.exp, 20);
  assert.equal(isScenarioUnlocked(unlocked.progress, paidScenario), true);
});

test('shuffleChoices returns a non-mutated permutation containing all 3 choices', () => {
  const original = ALL_ROLEPLAY_SCENARIOS[0].turns[0].choices;
  const originalIds = original.map((c) => c.id);
  const shuffled = shuffleChoices(original, () => 0.1);
  assert.equal(shuffled.length, 3);
  assert.deepEqual(
    [...shuffled.map((c) => c.id)].sort(),
    [...originalIds].sort()
  );
  // Original array untouched
  assert.deepEqual(
    original.map((c) => c.id),
    originalIds
  );
});

test('LocalStorage persistence & Supabase Cloud Sync round-trip for nguyen_hsk_roleplay_v1', () => {
  assert.ok(
    MANAGED_PROFILE_EXACT_KEYS.includes(ROLEPLAY_STORAGE_KEY),
    'nguyen_hsk_roleplay_v1 must be included in MANAGED_PROFILE_EXACT_KEYS'
  );

  const storageA = new MemoryStorage();
  const sample = {
    ...createDefaultRoleplayProgress(),
    exp: 135,
    totalEarnedExp: 135,
    completedScenarioIds: ['demo-hsk3-me-bep'],
    completedCoreNpcIds: ['me'],
    bestStarsByScenario: { 'demo-hsk3-me-bep': 3 },
  };
  saveRoleplayProgress(sample, storageA);
  const reloaded = loadRoleplayProgress(storageA);
  assert.deepEqual(reloaded, sample);

  // Cloud sync payload round-trip
  const payload = buildCloudSyncPayload({
    role: 'regular',
    displayName: 'Minh Anh',
    storage: storageA,
  });
  assert.ok(payload.managedData[ROLEPLAY_STORAGE_KEY]);

  const storageB = new MemoryStorage();
  const applied = applyCloudSyncPayload({
    role: 'regular',
    payload,
    storage: storageB,
  });
  assert.equal(applied.ok, true);
  const synced = loadRoleplayProgress(storageB);
  assert.deepEqual(synced, sample);
});

test('2D World Map integrity: all 10 scenes interconnected and all 14 NPCs placed with ambient greetings', () => {
  const placedNpcIds = new Set<string>();

  for (const loc of ROLEPLAY_LOCATIONS) {
    const node = ROLEPLAY_WORLD_SCENES[loc.id];
    assert.ok(node, `Missing 2D world node for location ${loc.id}`);
    assert.ok(LOCATION_BY_ID[node.prevLocationId], `Invalid prevLocationId for ${loc.id}`);
    assert.ok(LOCATION_BY_ID[node.nextLocationId], `Invalid nextLocationId for ${loc.id}`);
    assert.ok(node.npcs.length >= 1, `Location ${loc.id} must have at least 1 NPC`);
    for (const p of node.npcs) {
      assert.ok(NPC_BY_ID[p.npcId], `Unknown NPC ${p.npcId} placed in ${loc.id}`);
      assert.ok(p.xPct >= 10 && p.xPct <= 95, `NPC xPct out of range in ${loc.id}`);
      placedNpcIds.add(p.npcId);
    }
  }

  for (const npc of ALL_ROLEPLAY_NPCS) {
    assert.ok(placedNpcIds.has(npc.id), `NPC ${npc.id} is not placed in any 2D scene`);
    const greeting = AMBIENT_GREETINGS[npc.id];
    assert.ok(greeting, `NPC ${npc.id} is missing an ambient Chinese greeting`);
    assert.ok(greeting.lineZh.length > 0);
    assert.ok(greeting.pinyin.length > 0);
    assert.ok(greeting.lineVi.length > 0);
    assert.ok(npc.expressions[greeting.expression], `Invalid greeting expression for ${npc.id}`);
  }
});

test('2D Exploration helpers: clampPlayerX, proximity detection, and initial level locations', () => {
  assert.equal(clampPlayerX(-50), PLAYER_MIN_X);
  assert.equal(clampPlayerX(200), PLAYER_MAX_X);
  assert.equal(clampPlayerX(42), 42);
  assert.equal(clampPlayerX(Number.NaN), 20);

  const kitchen = getSceneWorldNode('o_bep');
  assert.equal(findNearestNpcInRange(20, kitchen.npcs), null);
  const nearMom = findNearestNpcInRange(64, kitchen.npcs);
  assert.ok(nearMom);
  assert.equal(nearMom.npcId, 'me');

  assert.equal(getInitialLocationForLevel('HSK3'), 'o_bep');
  assert.equal(getInitialLocationForLevel('HSK4'), 'phong_khach');
  assert.ok(countPlayableScenariosAtLocation(ALL_ROLEPLAY_SCENARIOS, 'o_bep', 'HSK3') >= 2);
  assert.ok(countPlayableScenariosAtLocation(ALL_ROLEPLAY_SCENARIOS, 'phong_khach', 'HSK4') >= 1);
  assert.ok(
    getScenariosForNpcAtLocation(ALL_ROLEPLAY_SCENARIOS, 'me', 'o_bep', 'HSK3').length >= 2
  );
  assert.ok(
    getScenariosForNpcAtLocation(ALL_ROLEPLAY_SCENARIOS, 'bo', 'phong_khach', 'HSK4').length >= 2
  );
});

test('Batch 2 HSK 3 (Lessons 1–9) Family Scenarios: 8 complete scenarios with unique IDs and 2D NPC placement', () => {
  assert.equal(HSK3_PART1_SCENARIOS.length, 8);
  assert.ok(ALL_ROLEPLAY_SCENARIOS.length >= 10);
  assert.equal(Object.keys(SCENARIO_BY_ID).length, ALL_ROLEPLAY_SCENARIOS.length);

  const expectedMeta: Array<{
    id: string;
    npcId: string;
    locationId: string;
    difficulty: 'easy' | 'medium' | 'hard';
    unlockExpCost: number;
    rewardExp: number;
  }> = [
    { id: 'hsk3_b1_anh_san_bay', npcId: 'anh', locationId: 'tren_xe', difficulty: 'easy', unlockExpCost: 0, rewardExp: 35 },
    { id: 'hsk3_b2_em_gai_mi_cay', npcId: 'em_gai', locationId: 'quan_mi_cay', difficulty: 'easy', unlockExpCost: 0, rewardExp: 35 },
    { id: 'hsk3_b3_bo_phong_khach', npcId: 'bo', locationId: 'phong_khach', difficulty: 'easy', unlockExpCost: 0, rewardExp: 35 },
    { id: 'hsk3_b4_5_anh_khu_vui_choi', npcId: 'anh', locationId: 'khu_vui_choi', difficulty: 'medium', unlockExpCost: 40, rewardExp: 50 },
    { id: 'hsk3_b6_bo_tren_xe', npcId: 'bo', locationId: 'tren_xe', difficulty: 'medium', unlockExpCost: 50, rewardExp: 50 },
    { id: 'hsk3_b7_me_o_nha', npcId: 'me', locationId: 'o_nha', difficulty: 'medium', unlockExpCost: 50, rewardExp: 50 },
    { id: 'hsk3_b8_me_o_bep', npcId: 'me', locationId: 'o_bep', difficulty: 'hard', unlockExpCost: 70, rewardExp: 80 },
    { id: 'hsk3_b9_em_gai_o_truong', npcId: 'em_gai', locationId: 'o_truong', difficulty: 'hard', unlockExpCost: 70, rewardExp: 80 },
  ];

  const validExpressions = new Set(['neutral', 'happy', 'love', 'confused', 'annoyed', 'surprised']);

  for (const exp of expectedMeta) {
    const sc = SCENARIO_BY_ID[exp.id];
    assert.ok(sc, `Missing scenario ${exp.id}`);
    assert.equal(sc.level, 'HSK3');
    assert.equal(sc.npcId, exp.npcId);
    assert.equal(sc.locationId, exp.locationId);
    assert.equal(sc.difficulty, exp.difficulty);
    assert.equal(sc.unlockExpCost, exp.unlockExpCost);
    assert.equal(sc.rewardExp, exp.rewardExp);
    assert.ok(sc.targetVocab.length >= 6, `${exp.id} should have >= 6 targetVocab items`);
    assert.equal(sc.turns.length, 3, `${exp.id} must have 3 turns`);

    // Every NPC must appear in their scenario's 2D location
    const effectiveNpcs = getEffectiveSceneNpcs(sc.locationId, ALL_ROLEPLAY_SCENARIOS, 'HSK3');
    assert.ok(
      effectiveNpcs.some((p) => p.npcId === sc.npcId),
      `NPC ${sc.npcId} must be placed in 2D location ${sc.locationId} for ${sc.id}`
    );

    for (const turn of sc.turns) {
      assert.ok(turn.npcLineZh.length > 0 && turn.npcLinePinyin.length > 0 && turn.npcLineVi.length > 0);
      assert.equal(turn.choices.length, 3);
      assert.equal(turn.choices.filter((c) => c.isCorrect).length, 1);
      for (const ch of turn.choices) {
        assert.ok(ch.textZh.length > 0 && ch.pinyin.length > 0 && ch.meaningVi.length > 0);
        assert.ok(ch.npcReplyZh.length > 0 && ch.npcReplyPinyin.length > 0 && ch.npcReplyVi.length > 0);
        assert.ok(ch.feedbackVi.length > 0);
        assert.ok(validExpressions.has(ch.npcExpression), `Invalid expression ${ch.npcExpression} in ${ch.id}`);
      }
    }
  }
});

test('Batch 3 HSK 3 (Lessons 10–18) Social Scenarios: 8 complete scenarios, 10/10 locations and 8/8 core NPCs covered', () => {
  assert.equal(HSK3_PART2_SCENARIOS.length, 8);
  assert.ok(ALL_ROLEPLAY_SCENARIOS.length >= 18);
  assert.equal(Object.keys(SCENARIO_BY_ID).length, ALL_ROLEPLAY_SCENARIOS.length);

  const expectedMeta: Array<{
    id: string;
    npcId: string;
    locationId: string;
    difficulty: 'easy' | 'medium' | 'hard';
    unlockExpCost: number;
    rewardExp: number;
  }> = [
    { id: 'hsk3_b12_ban_gai_cong_vien', npcId: 'ban_gai', locationId: 'cong_vien', difficulty: 'easy', unlockExpCost: 0, rewardExp: 35 },
    { id: 'hsk3_b13_hang_xom_o_nha', npcId: 'hang_xom', locationId: 'o_nha', difficulty: 'easy', unlockExpCost: 0, rewardExp: 35 },
    { id: 'hsk3_b15_taxi_tren_xe', npcId: 'tai_xe_taxi', locationId: 'tren_xe', difficulty: 'easy', unlockExpCost: 0, rewardExp: 35 },
    { id: 'hsk3_b16_18_co_ban_thit_o_cho', npcId: 'co_ban_thit', locationId: 'o_cho', difficulty: 'easy', unlockExpCost: 0, rewardExp: 35 },
    { id: 'hsk3_b10_14_ban_gai_quan_an', npcId: 'ban_gai', locationId: 'quan_an', difficulty: 'medium', unlockExpCost: 50, rewardExp: 50 },
    { id: 'hsk3_b11_taxi_tren_xe', npcId: 'tai_xe_taxi', locationId: 'tren_xe', difficulty: 'medium', unlockExpCost: 50, rewardExp: 50 },
    { id: 'hsk3_b17_ban_gai_khu_vui_choi', npcId: 'ban_gai', locationId: 'khu_vui_choi', difficulty: 'hard', unlockExpCost: 70, rewardExp: 80 },
    { id: 'hsk3_b18_hang_xom_o_cho', npcId: 'hang_xom', locationId: 'o_cho', difficulty: 'hard', unlockExpCost: 70, rewardExp: 80 },
  ];

  const validExpressions = new Set(['neutral', 'happy', 'love', 'confused', 'annoyed', 'surprised']);

  for (const exp of expectedMeta) {
    const sc = SCENARIO_BY_ID[exp.id];
    assert.ok(sc, `Missing scenario ${exp.id}`);
    assert.equal(sc.level, 'HSK3');
    assert.equal(sc.npcId, exp.npcId);
    assert.equal(sc.locationId, exp.locationId);
    assert.equal(sc.difficulty, exp.difficulty);
    assert.equal(sc.unlockExpCost, exp.unlockExpCost);
    assert.equal(sc.rewardExp, exp.rewardExp);
    assert.ok(sc.targetVocab.length >= 5, `${exp.id} should have >= 5 targetVocab items`);
    assert.equal(sc.turns.length, 3, `${exp.id} must have 3 turns`);

    const effectiveNpcs = getEffectiveSceneNpcs(sc.locationId, ALL_ROLEPLAY_SCENARIOS, 'HSK3');
    assert.ok(
      effectiveNpcs.some((p) => p.npcId === sc.npcId),
      `NPC ${sc.npcId} must be placed in 2D location ${sc.locationId} for ${sc.id}`
    );

    for (const turn of sc.turns) {
      assert.ok(turn.npcLineZh.length > 0 && turn.npcLinePinyin.length > 0 && turn.npcLineVi.length > 0);
      assert.equal(turn.choices.length, 3);
      assert.equal(turn.choices.filter((c) => c.isCorrect).length, 1);
      for (const ch of turn.choices) {
        assert.ok(ch.textZh.length > 0 && ch.pinyin.length > 0 && ch.meaningVi.length > 0);
        assert.ok(ch.npcReplyZh.length > 0 && ch.npcReplyPinyin.length > 0 && ch.npcReplyVi.length > 0);
        assert.ok(ch.feedbackVi.length > 0);
        assert.ok(validExpressions.has(ch.npcExpression), `Invalid expression ${ch.npcExpression} in ${ch.id}`);
      }
    }
  }

  // All 10/10 locations now have at least 1 playable HSK 3 scenario
  for (const loc of ROLEPLAY_LOCATIONS) {
    assert.ok(
      countPlayableScenariosAtLocation(ALL_ROLEPLAY_SCENARIOS, loc.id, 'HSK3') >= 1,
      `Location ${loc.id} must have at least 1 playable HSK3 scenario`
    );
  }

  // All 8/8 Core NPCs now have at least 1 free (unlockExpCost === 0) HSK 3 scenario
  for (const npc of CORE_NPCS) {
    const freeHsk3 = ALL_ROLEPLAY_SCENARIOS.filter(
      (s) => s.level === 'HSK3' && s.npcId === npc.id && s.unlockExpCost === 0
    );
    assert.ok(
      freeHsk3.length >= 1,
      `Core NPC ${npc.id} must have at least 1 free HSK3 scenario to allow reaching 8/8`
    );
  }
});

test('Batch 4 HSK 4 Thượng (Lessons 1–10) Core NPC Upgrades: 8 complete scenarios, all 8/8 core NPCs placed in HSK4', () => {
  assert.equal(HSK4_PART1_SCENARIOS.length, 8);
  assert.ok(ALL_ROLEPLAY_SCENARIOS.length >= 26);
  assert.equal(Object.keys(SCENARIO_BY_ID).length, ALL_ROLEPLAY_SCENARIOS.length);

  const expectedMeta: Array<{
    id: string;
    npcId: string;
    locationId: string;
    difficulty: 'easy' | 'medium' | 'hard';
    unlockExpCost: number;
    rewardExp: number;
  }> = [
    { id: 'hsk4_b1_em_gai_o_truong', npcId: 'em_gai', locationId: 'o_truong', difficulty: 'easy', unlockExpCost: 0, rewardExp: 45 },
    { id: 'hsk4_b2_anh_o_nha', npcId: 'anh', locationId: 'o_nha', difficulty: 'easy', unlockExpCost: 0, rewardExp: 45 },
    { id: 'hsk4_b3_co_ban_thit_o_cho', npcId: 'co_ban_thit', locationId: 'o_cho', difficulty: 'easy', unlockExpCost: 0, rewardExp: 45 },
    { id: 'hsk4_b4_hang_xom_cong_vien', npcId: 'hang_xom', locationId: 'cong_vien', difficulty: 'medium', unlockExpCost: 50, rewardExp: 60 },
    { id: 'hsk4_b5_ban_gai_mi_cay', npcId: 'ban_gai', locationId: 'quan_mi_cay', difficulty: 'medium', unlockExpCost: 50, rewardExp: 60 },
    { id: 'hsk4_b6_me_phong_khach', npcId: 'me', locationId: 'phong_khach', difficulty: 'medium', unlockExpCost: 60, rewardExp: 60 },
    { id: 'hsk4_b7_8_bo_quan_an', npcId: 'bo', locationId: 'quan_an', difficulty: 'hard', unlockExpCost: 80, rewardExp: 85 },
    { id: 'hsk4_b10_taxi_tren_xe', npcId: 'tai_xe_taxi', locationId: 'tren_xe', difficulty: 'hard', unlockExpCost: 80, rewardExp: 85 },
  ];

  const validExpressions = new Set(['neutral', 'happy', 'love', 'confused', 'annoyed', 'surprised']);

  for (const exp of expectedMeta) {
    const sc = SCENARIO_BY_ID[exp.id];
    assert.ok(sc, `Missing scenario ${exp.id}`);
    assert.equal(sc.level, 'HSK4');
    assert.equal(sc.npcId, exp.npcId);
    assert.equal(sc.locationId, exp.locationId);
    assert.equal(sc.difficulty, exp.difficulty);
    assert.equal(sc.unlockExpCost, exp.unlockExpCost);
    assert.equal(sc.rewardExp, exp.rewardExp);
    assert.ok(sc.targetVocab.length >= 5, `${exp.id} should have >= 5 targetVocab items`);
    assert.equal(sc.turns.length, 3, `${exp.id} must have 3 turns`);

    const effectiveNpcs = getEffectiveSceneNpcs(sc.locationId, ALL_ROLEPLAY_SCENARIOS, 'HSK4');
    assert.ok(
      effectiveNpcs.some((p) => p.npcId === sc.npcId),
      `NPC ${sc.npcId} must be placed in 2D location ${sc.locationId} for HSK4 (${sc.id})`
    );
    assert.ok(
      countPlayableScenariosAtLocation(ALL_ROLEPLAY_SCENARIOS, sc.locationId, 'HSK4') >= 1,
      `Location ${sc.locationId} must have >= 1 playable HSK4 scenario`
    );

    for (const turn of sc.turns) {
      assert.ok(turn.npcLineZh.length > 0 && turn.npcLinePinyin.length > 0 && turn.npcLineVi.length > 0);
      assert.equal(turn.choices.length, 3);
      assert.equal(turn.choices.filter((c) => c.isCorrect).length, 1);
      for (const ch of turn.choices) {
        assert.ok(ch.textZh.length > 0 && ch.pinyin.length > 0 && ch.meaningVi.length > 0);
        assert.ok(ch.npcReplyZh.length > 0 && ch.npcReplyPinyin.length > 0 && ch.npcReplyVi.length > 0);
        assert.ok(ch.feedbackVi.length > 0);
        assert.ok(validExpressions.has(ch.npcExpression), `Invalid expression ${ch.npcExpression} in ${ch.id}`);
      }
    }
  }

  // All 8/8 Core NPCs now have at least 1 playable HSK4 scenario
  for (const npc of CORE_NPCS) {
    const hsk4ForNpc = ALL_ROLEPLAY_SCENARIOS.filter(
      (s) => s.level === 'HSK4' && s.npcId === npc.id
    );
    assert.ok(
      hsk4ForNpc.length >= 1,
      `Core NPC ${npc.id} must have at least 1 HSK4 scenario in Batch 4`
    );
  }
});

test('Batch 5 HSK 4 Hạ (Lessons 11–20) Real-World Scenarios: 8 complete scenarios, 10/10 locations covered in HSK4', () => {
  assert.equal(HSK4_PART2_SCENARIOS.length, 8);
  assert.ok(ALL_ROLEPLAY_SCENARIOS.length >= 34);
  assert.equal(Object.keys(SCENARIO_BY_ID).length, ALL_ROLEPLAY_SCENARIOS.length);

  // Confirm Demo 2 and Batch 5 B15 coexist with distinct IDs
  assert.ok(SCENARIO_BY_ID['demo-hsk4-bo-phong-khach']);
  assert.ok(SCENARIO_BY_ID['hsk4_b15_bo_phong_khach']);

  const expectedMeta: Array<{
    id: string;
    npcId: string;
    locationId: string;
    difficulty: 'easy' | 'medium' | 'hard';
    unlockExpCost: number;
    rewardExp: number;
  }> = [
    { id: 'hsk4_b11_hang_xom_cong_vien', npcId: 'hang_xom', locationId: 'cong_vien', difficulty: 'easy', unlockExpCost: 0, rewardExp: 45 },
    { id: 'hsk4_b12_13_me_o_bep', npcId: 'me', locationId: 'o_bep', difficulty: 'easy', unlockExpCost: 0, rewardExp: 45 },
    { id: 'hsk4_b14_co_ban_thit_o_cho', npcId: 'co_ban_thit', locationId: 'o_cho', difficulty: 'medium', unlockExpCost: 50, rewardExp: 60 },
    { id: 'hsk4_b15_bo_phong_khach', npcId: 'bo', locationId: 'phong_khach', difficulty: 'medium', unlockExpCost: 60, rewardExp: 60 },
    { id: 'hsk4_b16_ban_gai_khu_vui_choi', npcId: 'ban_gai', locationId: 'khu_vui_choi', difficulty: 'medium', unlockExpCost: 60, rewardExp: 60 },
    { id: 'hsk4_b17_anh_cong_vien', npcId: 'anh', locationId: 'cong_vien', difficulty: 'medium', unlockExpCost: 60, rewardExp: 60 },
    { id: 'hsk4_b18_taxi_tren_xe', npcId: 'tai_xe_taxi', locationId: 'tren_xe', difficulty: 'hard', unlockExpCost: 80, rewardExp: 85 },
    { id: 'hsk4_b19_20_em_gai_quan_an', npcId: 'em_gai', locationId: 'quan_an', difficulty: 'hard', unlockExpCost: 80, rewardExp: 85 },
  ];

  const validExpressions = new Set(['neutral', 'happy', 'love', 'confused', 'annoyed', 'surprised']);

  for (const exp of expectedMeta) {
    const sc = SCENARIO_BY_ID[exp.id];
    assert.ok(sc, `Missing scenario ${exp.id}`);
    assert.equal(sc.level, 'HSK4');
    assert.equal(sc.npcId, exp.npcId);
    assert.equal(sc.locationId, exp.locationId);
    assert.equal(sc.difficulty, exp.difficulty);
    assert.equal(sc.unlockExpCost, exp.unlockExpCost);
    assert.equal(sc.rewardExp, exp.rewardExp);
    assert.ok(sc.targetVocab.length >= 5, `${exp.id} should have >= 5 targetVocab items`);
    assert.equal(sc.turns.length, 3, `${exp.id} must have 3 turns`);

    const effectiveNpcs = getEffectiveSceneNpcs(sc.locationId, ALL_ROLEPLAY_SCENARIOS, 'HSK4');
    assert.ok(
      effectiveNpcs.some((p) => p.npcId === sc.npcId),
      `NPC ${sc.npcId} must be placed in 2D location ${sc.locationId} for HSK4 (${sc.id})`
    );

    for (const turn of sc.turns) {
      assert.ok(turn.npcLineZh.length > 0 && turn.npcLinePinyin.length > 0 && turn.npcLineVi.length > 0);
      assert.equal(turn.choices.length, 3);
      assert.equal(turn.choices.filter((c) => c.isCorrect).length, 1);
      for (const ch of turn.choices) {
        assert.ok(ch.textZh.length > 0 && ch.pinyin.length > 0 && ch.meaningVi.length > 0);
        assert.ok(ch.npcReplyZh.length > 0 && ch.npcReplyPinyin.length > 0 && ch.npcReplyVi.length > 0);
        assert.ok(ch.feedbackVi.length > 0);
        assert.ok(validExpressions.has(ch.npcExpression), `Invalid expression ${ch.npcExpression} in ${ch.id}`);
      }
    }
  }

  // All 10/10 locations now have at least 1 playable HSK4 scenario
  for (const loc of ROLEPLAY_LOCATIONS) {
    assert.ok(
      countPlayableScenariosAtLocation(ALL_ROLEPLAY_SCENARIOS, loc.id, 'HSK4') >= 1,
      `Location ${loc.id} must have at least 1 playable HSK4 scenario`
    );
  }
});

test('Batch 6 VIP Expanded NPC Scenarios: 6 complete scenarios, 40 total, 14/14 NPCs covered, strict 8/8 lock + single EXP charge', () => {
  assert.equal(EXPANDED_NPC_SCENARIOS.length, 6);
  assert.ok(ALL_ROLEPLAY_SCENARIOS.length >= 40);
  assert.equal(Object.keys(SCENARIO_BY_ID).length, ALL_ROLEPLAY_SCENARIOS.length);

  const expectedMeta: Array<{
    id: string;
    level: 'HSK3' | 'HSK4';
    npcId: string;
    locationId: string;
    difficulty: 'easy' | 'medium' | 'hard';
    npcUnlockExpCost: number;
    unlockExpCost: number;
    rewardExp: number;
  }> = [
    { id: 'exp_grab_tren_xe_hsk3', level: 'HSK3', npcId: 'tai_xe_grab', locationId: 'tren_xe', difficulty: 'medium', npcUnlockExpCost: 80, unlockExpCost: 0, rewardExp: 65 },
    { id: 'exp_maxim_tren_xe_hsk3', level: 'HSK3', npcId: 'tai_xe_maxim', locationId: 'tren_xe', difficulty: 'medium', npcUnlockExpCost: 80, unlockExpCost: 0, rewardExp: 65 },
    { id: 'exp_co_ban_rau_o_cho_hsk3', level: 'HSK3', npcId: 'co_ban_rau', locationId: 'o_cho', difficulty: 'hard', npcUnlockExpCost: 100, unlockExpCost: 0, rewardExp: 85 },
    { id: 'exp_xanh_sm_tren_xe_hsk4', level: 'HSK4', npcId: 'tai_xe_xanh_sm', locationId: 'tren_xe', difficulty: 'medium', npcUnlockExpCost: 120, unlockExpCost: 0, rewardExp: 70 },
    { id: 'exp_co_ban_sach_o_truong_hsk4', level: 'HSK4', npcId: 'co_ban_sach', locationId: 'o_truong', difficulty: 'hard', npcUnlockExpCost: 120, unlockExpCost: 0, rewardExp: 90 },
    { id: 'exp_chu_ban_o_to_o_nha_hsk4', level: 'HSK4', npcId: 'chu_ban_o_to', locationId: 'o_nha', difficulty: 'hard', npcUnlockExpCost: 150, unlockExpCost: 0, rewardExp: 95 },
  ];

  const validExpressions = new Set(['neutral', 'happy', 'love', 'confused', 'annoyed', 'surprised']);

  // Progress with only 7/8 core NPCs and huge EXP -> must remain strictly locked
  const prog7Core = {
    ...createDefaultRoleplayProgress(),
    exp: 999,
    completedCoreNpcIds: CORE_NPCS.slice(0, 7).map((n) => n.id),
  };

  // Progress with 8/8 core NPCs and 500 EXP -> eligible to unlock each VIP NPC once
  const prog8Core = {
    ...createDefaultRoleplayProgress(),
    exp: 500,
    completedCoreNpcIds: CORE_NPCS.map((n) => n.id),
  };

  for (const exp of expectedMeta) {
    const sc = SCENARIO_BY_ID[exp.id];
    assert.ok(sc, `Missing VIP scenario ${exp.id}`);
    assert.equal(sc.level, exp.level);
    assert.equal(sc.npcId, exp.npcId);
    assert.equal(sc.locationId, exp.locationId);
    assert.equal(sc.difficulty, exp.difficulty);
    assert.equal(sc.unlockExpCost, 0, `${exp.id} must cost 0 EXP once VIP NPC is unlocked`);
    assert.equal(sc.rewardExp, exp.rewardExp);
    assert.ok(sc.targetVocab.length >= 5, `${exp.id} should have >= 5 targetVocab items`);
    assert.equal(sc.turns.length, 3, `${exp.id} must have 3 turns`);

    const npc = NPC_BY_ID[exp.npcId];
    assert.ok(npc, `Missing NPC ${exp.npcId}`);
    assert.equal(npc.group, 'expanded');
    assert.equal(npc.unlockExpCost, exp.npcUnlockExpCost);

    // Hard lock with 7/8 core NPCs
    assert.equal(isScenarioUnlocked(prog7Core, sc, npc), false);
    const blockedAttempt = unlockExpandedNpc(prog7Core, npc);
    assert.equal(blockedAttempt.ok, false);
    assert.equal(blockedAttempt.reason, 'need_all_core_npcs');

    // Unlock with 8/8 core NPCs -> single EXP deduction, scenario immediately playable
    assert.equal(isScenarioUnlocked(prog8Core, sc, npc), false);
    const unlockedAttempt = unlockExpandedNpc(prog8Core, npc);
    assert.equal(unlockedAttempt.ok, true);
    assert.equal(unlockedAttempt.progress.exp, 500 - exp.npcUnlockExpCost);
    assert.equal(isNpcUnlocked(unlockedAttempt.progress, npc), true);
    assert.equal(isScenarioUnlocked(unlockedAttempt.progress, sc, npc), true);

    // 2D World placement check
    const effectiveNpcs = getEffectiveSceneNpcs(sc.locationId, ALL_ROLEPLAY_SCENARIOS, sc.level);
    assert.ok(
      effectiveNpcs.some((p) => p.npcId === sc.npcId),
      `VIP NPC ${sc.npcId} must be placed in 2D location ${sc.locationId} for ${sc.level} (${sc.id})`
    );
    const npcScenarios = getScenariosForNpcAtLocation(ALL_ROLEPLAY_SCENARIOS, sc.npcId, sc.locationId, sc.level);
    assert.ok(
      npcScenarios.some((s) => s.id === sc.id),
      `VIP scenario ${sc.id} must be retrievable for ${sc.npcId} at ${sc.locationId} (${sc.level})`
    );

    for (const turn of sc.turns) {
      assert.ok(turn.npcLineZh.length > 0 && turn.npcLinePinyin.length > 0 && turn.npcLineVi.length > 0);
      assert.equal(turn.choices.length, 3);
      assert.equal(turn.choices.filter((c) => c.isCorrect).length, 1);
      for (const ch of turn.choices) {
        assert.ok(ch.textZh.length > 0 && ch.pinyin.length > 0 && ch.meaningVi.length > 0);
        assert.ok(ch.npcReplyZh.length > 0 && ch.npcReplyPinyin.length > 0 && ch.npcReplyVi.length > 0);
        assert.ok(ch.feedbackVi.length > 0);
        assert.ok(validExpressions.has(ch.npcExpression), `Invalid expression ${ch.npcExpression} in ${ch.id}`);
      }
    }
  }

  // Grand check: all 14/14 NPCs (8 Core + 6 VIP Expanded) now have at least 1 playable scenario
  for (const npc of ALL_ROLEPLAY_NPCS) {
    const scenariosForNpc = ALL_ROLEPLAY_SCENARIOS.filter((s) => s.npcId === npc.id);
    assert.ok(
      scenariosForNpc.length >= 1,
      `NPC ${npc.id} must have at least 1 playable scenario across ALL_ROLEPLAY_SCENARIOS`
    );
  }
});

test('HSK 3 Part 3 (10 new scenarios): covers all 10 locations & 8 core NPCs, total 50 unique scenarios', () => {
  assert.equal(HSK3_PART3_SCENARIOS.length, 10);
  assert.equal(ALL_ROLEPLAY_SCENARIOS.length, 50);
  assert.equal(Object.keys(SCENARIO_BY_ID).length, 50);

  const expectedMeta: Array<{
    id: string;
    npcId: string;
    locationId: string;
    difficulty: 'easy' | 'medium' | 'hard';
    unlockExpCost: number;
    rewardExp: number;
  }> = [
    { id: 'hsk3_extra_01_me_o_bep_jiaozi', npcId: 'me', locationId: 'o_bep', difficulty: 'easy', unlockExpCost: 0, rewardExp: 35 },
    { id: 'hsk3_extra_02_bo_cong_vien_sanbu', npcId: 'bo', locationId: 'cong_vien', difficulty: 'easy', unlockExpCost: 0, rewardExp: 35 },
    { id: 'hsk3_extra_03_em_gai_o_nha_zuoye', npcId: 'em_gai', locationId: 'o_nha', difficulty: 'easy', unlockExpCost: 0, rewardExp: 35 },
    { id: 'hsk3_extra_04_anh_quan_an_qingke', npcId: 'anh', locationId: 'quan_an', difficulty: 'medium', unlockExpCost: 40, rewardExp: 50 },
    { id: 'hsk3_extra_05_ban_gai_o_truong_tushuguan', npcId: 'ban_gai', locationId: 'o_truong', difficulty: 'medium', unlockExpCost: 40, rewardExp: 50 },
    { id: 'hsk3_extra_06_hang_xom_phong_khach_cha', npcId: 'hang_xom', locationId: 'phong_khach', difficulty: 'medium', unlockExpCost: 50, rewardExp: 50 },
    { id: 'hsk3_extra_07_co_ban_thit_o_cho_niunai', npcId: 'co_ban_thit', locationId: 'o_cho', difficulty: 'medium', unlockExpCost: 50, rewardExp: 50 },
    { id: 'hsk3_extra_08_taxi_tren_xe_qifei', npcId: 'tai_xe_taxi', locationId: 'tren_xe', difficulty: 'hard', unlockExpCost: 70, rewardExp: 80 },
    { id: 'hsk3_extra_09_ban_gai_mi_cay_paizhao', npcId: 'ban_gai', locationId: 'quan_mi_cay', difficulty: 'hard', unlockExpCost: 70, rewardExp: 80 },
    { id: 'hsk3_extra_10_anh_khu_vui_choi_xiongmao', npcId: 'anh', locationId: 'khu_vui_choi', difficulty: 'hard', unlockExpCost: 70, rewardExp: 80 },
  ];

  const validExpressions = new Set(['neutral', 'happy', 'love', 'confused', 'annoyed', 'surprised']);
  const coveredLocations = new Set<string>();
  const coveredCoreNpcs = new Set<string>();

  for (const exp of expectedMeta) {
    const sc = SCENARIO_BY_ID[exp.id];
    assert.ok(sc, `Missing scenario ${exp.id}`);
    assert.equal(sc.level, 'HSK3');
    assert.equal(sc.npcId, exp.npcId);
    assert.equal(sc.locationId, exp.locationId);
    assert.equal(sc.difficulty, exp.difficulty);
    assert.equal(sc.unlockExpCost, exp.unlockExpCost);
    assert.equal(sc.rewardExp, exp.rewardExp);
    assert.ok(sc.targetVocab.length >= 5, `${exp.id} should have >= 5 targetVocab items`);
    assert.equal(sc.turns.length, 3, `${exp.id} must have 3 turns`);

    coveredLocations.add(sc.locationId);
    coveredCoreNpcs.add(sc.npcId);

    const effectiveNpcs = getEffectiveSceneNpcs(sc.locationId, ALL_ROLEPLAY_SCENARIOS, 'HSK3');
    assert.ok(
      effectiveNpcs.some((p) => p.npcId === sc.npcId),
      `NPC ${sc.npcId} must be placed in 2D location ${sc.locationId} for HSK3 (${sc.id})`
    );
    const npcScenarios = getScenariosForNpcAtLocation(ALL_ROLEPLAY_SCENARIOS, sc.npcId, sc.locationId, 'HSK3');
    assert.ok(
      npcScenarios.some((s) => s.id === sc.id),
      `Scenario ${sc.id} must be retrievable for ${sc.npcId} at ${sc.locationId}`
    );

    for (const turn of sc.turns) {
      assert.ok(turn.npcLineZh.length > 0 && turn.npcLinePinyin.length > 0 && turn.npcLineVi.length > 0);
      assert.equal(turn.choices.length, 3);
      assert.equal(turn.choices.filter((c) => c.isCorrect).length, 1);
      for (const ch of turn.choices) {
        assert.ok(ch.textZh.length > 0 && ch.pinyin.length > 0 && ch.meaningVi.length > 0);
        assert.ok(ch.npcReplyZh.length > 0 && ch.npcReplyPinyin.length > 0 && ch.npcReplyVi.length > 0);
        assert.ok(ch.feedbackVi.length > 0);
        assert.ok(validExpressions.has(ch.npcExpression), `Invalid expression ${ch.npcExpression} in ${ch.id}`);
      }
    }
  }

  // HSK 3 Part 3 alone covers all 10/10 locations and all 8/8 core NPCs
  assert.equal(coveredLocations.size, 10, 'HSK 3 Part 3 must cover all 10 locations');
  assert.equal(coveredCoreNpcs.size, 8, 'HSK 3 Part 3 must cover all 8 core NPCs');
});




