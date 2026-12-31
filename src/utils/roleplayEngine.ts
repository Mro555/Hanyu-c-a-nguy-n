import {
  CORE_NPCS,
  CORE_NPC_REQUIRED_COUNT,
  NPC_BY_ID,
} from '../data/roleplayCharactersAndLocations';
import {
  DialogueChoice,
  NpcCharacter,
  RoleplayDifficulty,
  RoleplayLevel,
  RoleplayProgress,
  RoleplayScenario,
} from '../types/roleplayGame';

export const ROLEPLAY_STORAGE_KEY = 'nguyen_hsk_roleplay_v1';
export const COMBO_ZERO_ERROR_BONUS_EXP = 20;
export const HARD_HINT_EXP_PENALTY = 5;

export const DIFFICULTY_META: Record<
  RoleplayDifficulty,
  {
    labelVi: string;
    labelZh: string;
    shortVi: string;
    descriptionVi: string;
    minCompletionBonusExp: number;
  }
> = {
  easy: {
    labelVi: 'Dễ (简单)',
    labelZh: '简单',
    shortVi: 'Dễ',
    descriptionVi: 'Hiện đầy đủ Chữ Hán + Pinyin + Nghĩa tiếng Việt.',
    minCompletionBonusExp: 25,
  },
  medium: {
    labelVi: 'Vừa (中等)',
    labelZh: '中等',
    shortVi: 'Vừa',
    descriptionVi: 'Hiện Chữ Hán + Pinyin; ẩn nghĩa Việt (bấm 👁 Hiện dịch khi cần).',
    minCompletionBonusExp: 40,
  },
  hard: {
    labelVi: 'Khó (困难)',
    labelZh: '困难',
    shortVi: 'Khó',
    descriptionVi: 'Chỉ hiện Chữ Hán + nút loa; ẩn Pinyin & Dịch (gợi ý -5 EXP/lượt).',
    minCompletionBonusExp: 60,
  },
};

export interface RoleplayStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const CORE_NPC_ID_SET = new Set(CORE_NPCS.map((npc) => npc.id));

export function createDefaultRoleplayProgress(): RoleplayProgress {
  return {
    exp: 0,
    totalEarnedExp: 0,
    completedScenarioIds: [],
    completedCoreNpcIds: [],
    unlockedNpcIds: [],
    unlockedScenarioIds: [],
    bestStarsByScenario: {},
  };
}

function dedupeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    if (typeof item === 'string' && item.trim() && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

export function normalizeRoleplayProgress(raw: unknown): RoleplayProgress {
  const defaults = createDefaultRoleplayProgress();
  if (!raw || typeof raw !== 'object') return defaults;
  const obj = raw as Record<string, unknown>;

  const exp =
    typeof obj.exp === 'number' && Number.isFinite(obj.exp) && obj.exp >= 0
      ? Math.floor(obj.exp)
      : 0;
  const totalEarnedExp =
    typeof obj.totalEarnedExp === 'number' &&
    Number.isFinite(obj.totalEarnedExp) &&
    obj.totalEarnedExp >= 0
      ? Math.max(exp, Math.floor(obj.totalEarnedExp))
      : exp;

  const completedCoreNpcIds = dedupeStringArray(obj.completedCoreNpcIds).filter(
    (id) => CORE_NPC_ID_SET.has(id)
  );

  const bestStarsByScenario: Record<string, number> = {};
  if (obj.bestStarsByScenario && typeof obj.bestStarsByScenario === 'object') {
    for (const [k, v] of Object.entries(
      obj.bestStarsByScenario as Record<string, unknown>
    )) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        bestStarsByScenario[k] = Math.max(1, Math.min(3, Math.floor(v)));
      }
    }
  }

  return {
    exp,
    totalEarnedExp,
    completedScenarioIds: dedupeStringArray(obj.completedScenarioIds),
    completedCoreNpcIds,
    unlockedNpcIds: dedupeStringArray(obj.unlockedNpcIds),
    unlockedScenarioIds: dedupeStringArray(obj.unlockedScenarioIds),
    bestStarsByScenario,
  };
}

function resolveStorage(storage?: RoleplayStorageLike | null): RoleplayStorageLike | null {
  if (storage !== undefined) return storage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function loadRoleplayProgress(
  storage?: RoleplayStorageLike | null
): RoleplayProgress {
  const store = resolveStorage(storage);
  if (!store) return createDefaultRoleplayProgress();
  try {
    const raw = store.getItem(ROLEPLAY_STORAGE_KEY);
    if (!raw) return createDefaultRoleplayProgress();
    return normalizeRoleplayProgress(JSON.parse(raw));
  } catch {
    return createDefaultRoleplayProgress();
  }
}

export function saveRoleplayProgress(
  progress: RoleplayProgress,
  storage?: RoleplayStorageLike | null
): RoleplayProgress {
  const normalized = normalizeRoleplayProgress(progress);
  const store = resolveStorage(storage);
  if (store) {
    try {
      store.setItem(ROLEPLAY_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore quota / private browsing errors
    }
  }
  return normalized;
}

export interface CoreNpcProgressInfo {
  completedCount: number;
  totalRequired: number;
  isAllCoreCompleted: boolean;
  percent: number;
}

export function getCoreNpcProgress(progress: RoleplayProgress): CoreNpcProgressInfo {
  const validCoreIds = progress.completedCoreNpcIds.filter((id) =>
    CORE_NPC_ID_SET.has(id)
  );
  const completedCount = Math.min(CORE_NPC_REQUIRED_COUNT, validCoreIds.length);
  return {
    completedCount,
    totalRequired: CORE_NPC_REQUIRED_COUNT,
    isAllCoreCompleted: completedCount >= CORE_NPC_REQUIRED_COUNT,
    percent: Math.round((completedCount / CORE_NPC_REQUIRED_COUNT) * 100),
  };
}

/**
 * HARD-LOCKED RULE:
 * Expanded NPCs (6 nhân vật mở rộng) can ONLY be unlocked after completing dialogues
 * with ALL 8 Core NPCs.
 */
export function isExpandedGroupEligible(progress: RoleplayProgress): boolean {
  return getCoreNpcProgress(progress).isAllCoreCompleted;
}

export function isNpcUnlocked(
  progress: RoleplayProgress,
  npc: NpcCharacter
): boolean {
  if (npc.group === 'core' || npc.unlockExpCost <= 0) return true;
  return (
    isExpandedGroupEligible(progress) &&
    progress.unlockedNpcIds.includes(npc.id)
  );
}

export interface NpcUnlockCheck {
  ok: boolean;
  reason?: 'already_unlocked' | 'need_all_core_npcs' | 'insufficient_exp';
  missingCoreCount: number;
  missingExp: number;
}

export function canUnlockExpandedNpc(
  progress: RoleplayProgress,
  npc: NpcCharacter
): NpcUnlockCheck {
  if (npc.group === 'core' || npc.unlockExpCost <= 0) {
    return { ok: false, reason: 'already_unlocked', missingCoreCount: 0, missingExp: 0 };
  }
  const core = getCoreNpcProgress(progress);
  if (!core.isAllCoreCompleted) {
    return {
      ok: false,
      reason: 'need_all_core_npcs',
      missingCoreCount: core.totalRequired - core.completedCount,
      missingExp: Math.max(0, npc.unlockExpCost - progress.exp),
    };
  }
  if (progress.unlockedNpcIds.includes(npc.id)) {
    return { ok: false, reason: 'already_unlocked', missingCoreCount: 0, missingExp: 0 };
  }
  if (progress.exp < npc.unlockExpCost) {
    return {
      ok: false,
      reason: 'insufficient_exp',
      missingCoreCount: 0,
      missingExp: npc.unlockExpCost - progress.exp,
    };
  }
  return { ok: true, missingCoreCount: 0, missingExp: 0 };
}

export function unlockExpandedNpc(
  progress: RoleplayProgress,
  npc: NpcCharacter
): { ok: boolean; progress: RoleplayProgress; reason?: NpcUnlockCheck['reason'] } {
  const check = canUnlockExpandedNpc(progress, npc);
  if (!check.ok) {
    return { ok: false, progress, reason: check.reason };
  }
  return {
    ok: true,
    progress: {
      ...progress,
      exp: progress.exp - npc.unlockExpCost,
      unlockedNpcIds: [...progress.unlockedNpcIds, npc.id],
    },
  };
}

export function isScenarioUnlocked(
  progress: RoleplayProgress,
  scenario: RoleplayScenario,
  npcOverride?: NpcCharacter
): boolean {
  const npc = npcOverride ?? NPC_BY_ID[scenario.npcId];
  if (npc && !isNpcUnlocked(progress, npc)) {
    return false;
  }
  if (scenario.unlockExpCost <= 0) return true;
  return progress.unlockedScenarioIds.includes(scenario.id);
}

export function canUnlockScenario(
  progress: RoleplayProgress,
  scenario: RoleplayScenario,
  npcOverride?: NpcCharacter
): {
  ok: boolean;
  reason?: 'npc_locked' | 'already_unlocked' | 'insufficient_exp';
  missingExp: number;
} {
  const npc = npcOverride ?? NPC_BY_ID[scenario.npcId];
  if (npc && !isNpcUnlocked(progress, npc)) {
    return { ok: false, reason: 'npc_locked', missingExp: scenario.unlockExpCost };
  }
  if (
    scenario.unlockExpCost <= 0 ||
    progress.unlockedScenarioIds.includes(scenario.id)
  ) {
    return { ok: false, reason: 'already_unlocked', missingExp: 0 };
  }
  if (progress.exp < scenario.unlockExpCost) {
    return {
      ok: false,
      reason: 'insufficient_exp',
      missingExp: scenario.unlockExpCost - progress.exp,
    };
  }
  return { ok: true, missingExp: 0 };
}

export function unlockScenarioWithExp(
  progress: RoleplayProgress,
  scenario: RoleplayScenario,
  npcOverride?: NpcCharacter
): {
  ok: boolean;
  progress: RoleplayProgress;
  reason?: 'npc_locked' | 'already_unlocked' | 'insufficient_exp';
} {
  const check = canUnlockScenario(progress, scenario, npcOverride);
  if (!check.ok) {
    return { ok: false, progress, reason: check.reason };
  }
  return {
    ok: true,
    progress: {
      ...progress,
      exp: progress.exp - scenario.unlockExpCost,
      unlockedScenarioIds: [...progress.unlockedScenarioIds, scenario.id],
    },
  };
}

/**
 * Per-turn EXP calculation:
 * - Correct on 1st attempt: +15 EXP (HSK 3) / +20 EXP (HSK 4)
 * - Correct after >= 1 wrong attempt on that turn: +5 EXP
 * - Hard-mode hint used on that turn: -5 EXP (clamped >= 0)
 */
export function calculateTurnExp(
  level: RoleplayLevel,
  hadWrongOnTurn: boolean,
  usedHardHint: boolean
): number {
  const baseExp = hadWrongOnTurn ? 5 : level === 'HSK4' ? 20 : 15;
  const penalty = usedHardHint ? HARD_HINT_EXP_PENALTY : 0;
  return Math.max(0, baseExp - penalty);
}

/**
 * Star rating:
 * - 0 wrong attempts => 3 stars
 * - 1–2 wrong attempts => 2 stars
 * - >= 3 wrong attempts => 1 star
 */
export function calculateStars(totalWrongAttempts: number): 1 | 2 | 3 {
  if (totalWrongAttempts <= 0) return 3;
  if (totalWrongAttempts <= 2) return 2;
  return 1;
}

export function getCompletionBonusExp(
  scenario: RoleplayScenario,
  difficultyPlayed: RoleplayDifficulty
): number {
  const diffMin = DIFFICULTY_META[difficultyPlayed].minCompletionBonusExp;
  return Math.max(scenario.rewardExp, diffMin);
}

export interface ScenarioRunStats {
  difficultyPlayed: RoleplayDifficulty;
  turnExpTotal: number;
  totalWrongAttempts: number;
  hintsUsedCount: number;
}

export interface ScenarioCompletionSummary {
  stars: 1 | 2 | 3;
  turnExpTotal: number;
  completionBonusExp: number;
  zeroErrorBonusExp: number;
  totalEarnedExp: number;
  newlyBefriendedCoreNpc: boolean;
  coreNpcCompletedCount: number;
  coreNpcTotalRequired: number;
  isFirstScenarioCompletion: boolean;
}

export function completeRoleplayScenario(
  progress: RoleplayProgress,
  scenario: RoleplayScenario,
  runStats: ScenarioRunStats,
  npcOverride?: NpcCharacter
): { nextProgress: RoleplayProgress; summary: ScenarioCompletionSummary } {
  const npc = npcOverride ?? NPC_BY_ID[scenario.npcId];
  const stars = calculateStars(runStats.totalWrongAttempts);
  const completionBonusExp = getCompletionBonusExp(
    scenario,
    runStats.difficultyPlayed
  );
  const zeroErrorBonusExp =
    runStats.totalWrongAttempts === 0 ? COMBO_ZERO_ERROR_BONUS_EXP : 0;
  const totalEarnedExp =
    Math.max(0, runStats.turnExpTotal) + completionBonusExp + zeroErrorBonusExp;

  const isFirstScenarioCompletion = !progress.completedScenarioIds.includes(
    scenario.id
  );
  const completedScenarioIds = isFirstScenarioCompletion
    ? [...progress.completedScenarioIds, scenario.id]
    : progress.completedScenarioIds;

  const isCoreNpc = npc?.group === 'core' && CORE_NPC_ID_SET.has(npc.id);
  const newlyBefriendedCoreNpc = Boolean(
    isCoreNpc && !progress.completedCoreNpcIds.includes(npc.id)
  );
  const completedCoreNpcIds = newlyBefriendedCoreNpc
    ? [...progress.completedCoreNpcIds, npc.id]
    : progress.completedCoreNpcIds;

  const prevBestStars = progress.bestStarsByScenario[scenario.id] ?? 0;
  const bestStarsByScenario = {
    ...progress.bestStarsByScenario,
    [scenario.id]: Math.max(prevBestStars, stars),
  };

  const nextProgress: RoleplayProgress = {
    ...progress,
    exp: progress.exp + totalEarnedExp,
    totalEarnedExp: progress.totalEarnedExp + totalEarnedExp,
    completedScenarioIds,
    completedCoreNpcIds,
    bestStarsByScenario,
  };

  const coreInfo = getCoreNpcProgress(nextProgress);

  return {
    nextProgress,
    summary: {
      stars,
      turnExpTotal: Math.max(0, runStats.turnExpTotal),
      completionBonusExp,
      zeroErrorBonusExp,
      totalEarnedExp,
      newlyBefriendedCoreNpc,
      coreNpcCompletedCount: coreInfo.completedCount,
      coreNpcTotalRequired: coreInfo.totalRequired,
      isFirstScenarioCompletion,
    },
  };
}

/**
 * Fisher-Yates shuffle returning a new array of choices so A/B/C positions
 * vary across playthroughs while keeping the original scenario immutable.
 */
export function shuffleChoices(
  choices: readonly DialogueChoice[],
  rng: () => number = Math.random
): DialogueChoice[] {
  const copy = [...choices];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export interface ScenarioFilterCriteria {
  level: RoleplayLevel;
  npcId?: string | null;
  locationId?: string | null;
}

export function filterRoleplayScenarios(
  scenarios: readonly RoleplayScenario[],
  criteria: ScenarioFilterCriteria
): RoleplayScenario[] {
  return scenarios.filter((scenario) => {
    if (scenario.level !== criteria.level) return false;
    if (criteria.npcId && scenario.npcId !== criteria.npcId) return false;
    if (criteria.locationId && scenario.locationId !== criteria.locationId) {
      return false;
    }
    return true;
  });
}

export function pickRandomUnlockedScenario(
  scenarios: readonly RoleplayScenario[],
  progress: RoleplayProgress,
  rng: () => number = Math.random
): RoleplayScenario | null {
  const unlocked = scenarios.filter((s) => isScenarioUnlocked(progress, s));
  if (unlocked.length === 0) return null;
  const idx = Math.floor(rng() * unlocked.length);
  return unlocked[idx] ?? unlocked[0];
}
