/**
 * Study Coin Economy & 4-Game Skin Shop Engine ("汉语 của Nguyên").
 *
 * Pure, storage-injectable logic persisted in `localStorage` under `hanyu_coins_skins_v1`
 * and synchronized across devices via Supabase Cloud Sync.
 *
 * Rewards:
 * - Complete 5-minute Quick Drill: +25 coins
 * - Complete an HSK 3/4 lesson (first completion per lesson): +40 coins
 * - Complete a Mock Exam: +30 coins (+20 bonus if score >= 80)
 * - Flashcard / SRS mastered or rated Good/Easy: +2 coins per card
 * - 4 Mini Games: +2 coins per correct answer (awarded at run end)
 * - Admin starter grant ("👑 A nguyên nè"): 300 coins if wallet starts at 0
 */

import type { StorageLike } from './userProfileStorage';

export const STORAGE_COINS_SKINS_KEY = 'hanyu_coins_skins_v1';
export const COINS_SKINS_CHANGED_EVENT = 'hanyu:coins-skins-changed';

export const COIN_REWARD_QUICK_DRILL = 25;
export const COIN_REWARD_LESSON_COMPLETE = 40;
export const COIN_REWARD_MOCK_TEST_BASE = 30;
export const COIN_REWARD_MOCK_TEST_HIGH_BONUS = 20;
export const COIN_REWARD_MOCK_TEST_HIGH_THRESHOLD = 80;
export const COIN_REWARD_FLASHCARD_GOOD = 2;
export const COIN_REWARD_GAME_CORRECT = 2;
export const ADMIN_STARTER_COINS = 300;

export type ArcadeGameId = 'aviator' | 'lantern' | 'drift' | 'meteor';

export type AviatorSkinId = 'classic' | 'dragon_fire' | 'golden_jet';
export type LanternSkinId = 'classic_gold' | 'ice_jade' | 'aurora_rainbow';
export type DriftSkinId = 'neon_cyan' | 'cyber_red' | 'gold_violet_nitro';
export type MeteorSkinId = 'emerald_laser' | 'crimson_plasma' | 'galaxy_violet';

export type AnyArcadeSkinId =
  | AviatorSkinId
  | LanternSkinId
  | DriftSkinId
  | MeteorSkinId;

export interface ArcadeSkinDefinition {
  id: AnyArcadeSkinId;
  gameId: ArcadeGameId;
  name: string;
  price: number;
  tagline: string;
  badgeText?: string;
  /** Primary & secondary swatch colors used for shop previews and Canvas 2D rendering */
  previewColors: [string, string, string];
}

export interface CoinSkinWalletState {
  version: 1;
  coins: number;
  totalEarned: number;
  unlockedSkins: Record<ArcadeGameId, string[]>;
  equippedSkins: Record<ArcadeGameId, string>;
  adminStarterGranted: boolean;
  /** Keys like `hsk3:1` so toggling a lesson on/off cannot farm infinite coins */
  rewardedLessons: string[];
}

export interface SkinUnlockResult {
  ok: boolean;
  next: CoinSkinWalletState;
  reason?: 'already_unlocked' | 'insufficient_coins' | 'unknown_skin';
  spentCoins?: number;
  skin?: ArcadeSkinDefinition;
}

export interface SkinEquipResult {
  ok: boolean;
  next: CoinSkinWalletState;
  reason?: 'not_unlocked' | 'unknown_skin';
  skin?: ArcadeSkinDefinition;
}

export const ARCADE_GAME_ORDER: readonly ArcadeGameId[] = [
  'aviator',
  'lantern',
  'drift',
  'meteor',
] as const;

export const ARCADE_GAME_META: Record<
  ArcadeGameId,
  { icon: string; title: string; subtitle: string; accentClass: string }
> = {
  aviator: {
    icon: '✈️',
    title: 'Máy bay Phi công',
    subtitle: 'Aviator Hán Ngữ · Đổi thân máy bay & vệt khói',
    accentClass: 'from-sky-500 to-amber-500',
  },
  lantern: {
    icon: '⚔️',
    title: 'Chém Đèn Lồng',
    subtitle: 'Lantern Ninja · Đổi vệt kiếm & tia sáng chém',
    accentClass: 'from-amber-500 to-rose-500',
  },
  drift: {
    icon: '🏎️',
    title: 'Đua Xe 3 Làn',
    subtitle: 'Neon Drift · Đổi vỏ siêu xe, đèn gầm & lửa Nitro',
    accentClass: 'from-cyan-500 to-violet-500',
  },
  meteor: {
    icon: '☄️',
    title: 'Phòng Thủ Thiên Thạch',
    subtitle: 'Meteor Defense · Đổi tháp pháo, tia Laser & vụ nổ',
    accentClass: 'from-emerald-500 to-fuchsia-500',
  },
};

export const DEFAULT_EQUIPPED_SKINS: Record<ArcadeGameId, AnyArcadeSkinId> = {
  aviator: 'classic',
  lantern: 'classic_gold',
  drift: 'neon_cyan',
  meteor: 'emerald_laser',
};

export const ARCADE_SKINS: readonly ArcadeSkinDefinition[] = [
  // 1. Aviator
  {
    id: 'classic',
    gameId: 'aviator',
    name: 'Cổ điển Cam-Xanh',
    price: 0,
    tagline: 'Phi cơ 2 tầng cánh sơn cam rực rỡ & khăn quàng cổ điển',
    previewColors: ['#FF6B35', '#0EA5E9', '#FFF8F0'],
  },
  {
    id: 'dragon_fire',
    gameId: 'aviator',
    name: 'Rồng Lửa Đỏ Đen',
    price: 100,
    tagline: 'Thân máy bay đỏ thẫm giáp đen obsidian & tia lửa phượng hoàng',
    badgeText: 'Hỏa Long',
    previewColors: ['#DC2626', '#111827', '#F97316'],
  },
  {
    id: 'golden_jet',
    gameId: 'aviator',
    name: 'Phi cơ Hoàng Kim',
    price: 200,
    tagline: 'Lớp mạ vàng hoàng kim bóng loáng kèm vệt khói ánh vàng lấp lánh',
    badgeText: 'Vệt khói vàng',
    previewColors: ['#F59E0B', '#FEF08A', '#B45309'],
  },

  // 2. Lantern Ninja
  {
    id: 'classic_gold',
    gameId: 'lantern',
    name: 'Kiếm Vàng Cổ Phong',
    price: 0,
    tagline: 'Ánh kiếm vàng cổ điển sắc bén cùng tia pháo hoa đỏ vàng',
    previewColors: ['#FBBF24', '#FEF08A', '#F97316'],
  },
  {
    id: 'ice_jade',
    gameId: 'lantern',
    name: 'Kiếm Băng Lam Ngọc',
    price: 100,
    tagline: 'Lưỡi kiếm băng lam ngọc phát sáng lạnh cùng tinh thể tuyết',
    badgeText: 'Băng Ngọc',
    previewColors: ['#22D3EE', '#67E8F9', '#0284C7'],
  },
  {
    id: 'aurora_rainbow',
    gameId: 'lantern',
    name: 'Kiếm Cực Quang 7 Sắc',
    price: 200,
    tagline: 'Vệt chém chuyển sắc cầu vồng 7 màu cực quang rực rỡ mọi nhát chém',
    badgeText: 'Cầu vồng 7 sắc',
    previewColors: ['#EC4899', '#22D3EE', '#FACC15'],
  },

  // 3. Neon Drift
  {
    id: 'neon_cyan',
    gameId: 'drift',
    name: 'Neon Cyan',
    price: 0,
    tagline: 'Siêu xe Cyberpunk xanh ngọc lam kinh điển & đèn gầm neon',
    previewColors: ['#22D3EE', '#0EA5E9', '#A855F7'],
  },
  {
    id: 'cyber_red',
    gameId: 'drift',
    name: 'Siêu xe Đỏ Cyber',
    price: 120,
    tagline: 'Khung gầm siêu xe đỏ rực carbon & vệt hậu đỏ cam rực cháy',
    badgeText: 'Đỏ Cyber',
    previewColors: ['#EF4444', '#F97316', '#1F2937'],
  },
  {
    id: 'gold_violet_nitro',
    gameId: 'drift',
    name: 'Siêu xe Vàng Gold Nitro Tím',
    price: 220,
    tagline: 'Thân xe vàng gold ánh kim kết hợp ngọn lửa Nitro tím huyền ảo',
    badgeText: 'Nitro Tím',
    previewColors: ['#FACC15', '#A855F7', '#F59E0B'],
  },

  // 4. Meteor Defense
  {
    id: 'emerald_laser',
    gameId: 'meteor',
    name: 'Laser Xanh Ngọc',
    price: 0,
    tagline: 'Pháo đài xanh ngọc lục bảo tiêu chuẩn & tia laser năng lượng xanh',
    previewColors: ['#34D399', '#22D3EE', '#059669'],
  },
  {
    id: 'crimson_plasma',
    gameId: 'meteor',
    name: 'Pháo Plasma Đỏ Rực',
    price: 120,
    tagline: 'Nòng pháo đỏ thẫm rực lửa bắn chùm Plasma cam đỏ áp suất cao',
    badgeText: 'Plasma Đỏ',
    previewColors: ['#F43F5E', '#FB923C', '#991B1B'],
  },
  {
    id: 'galaxy_violet',
    gameId: 'meteor',
    name: 'Pháo Thiên Hà Tím Sao',
    price: 220,
    tagline: 'Tháp pháo thiên hà tím ánh sao bắn tia tinh vân tím lấp lánh',
    badgeText: 'Thiên Hà',
    previewColors: ['#A855F7', '#E879F9', '#3B82F6'],
  },
] as const;

export function getSkinsForGame(gameId: ArcadeGameId): ArcadeSkinDefinition[] {
  return ARCADE_SKINS.filter((s) => s.gameId === gameId);
}

export function getSkinById(
  gameId: ArcadeGameId,
  skinId: string | undefined
): ArcadeSkinDefinition {
  const found = ARCADE_SKINS.find((s) => s.gameId === gameId && s.id === skinId);
  if (found) return found;
  const fallbackId = DEFAULT_EQUIPPED_SKINS[gameId];
  return (
    ARCADE_SKINS.find((s) => s.gameId === gameId && s.id === fallbackId) ??
    ARCADE_SKINS[0]
  );
}

export function createDefaultCoinSkinWallet(): CoinSkinWalletState {
  return {
    version: 1,
    coins: 0,
    totalEarned: 0,
    unlockedSkins: {
      aviator: [DEFAULT_EQUIPPED_SKINS.aviator],
      lantern: [DEFAULT_EQUIPPED_SKINS.lantern],
      drift: [DEFAULT_EQUIPPED_SKINS.drift],
      meteor: [DEFAULT_EQUIPPED_SKINS.meteor],
    },
    equippedSkins: {
      aviator: DEFAULT_EQUIPPED_SKINS.aviator,
      lantern: DEFAULT_EQUIPPED_SKINS.lantern,
      drift: DEFAULT_EQUIPPED_SKINS.drift,
      meteor: DEFAULT_EQUIPPED_SKINS.meteor,
    },
    adminStarterGranted: false,
    rewardedLessons: [],
  };
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function sanitizeCoinSkinWallet(raw: unknown): CoinSkinWalletState {
  const base = createDefaultCoinSkinWallet();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<CoinSkinWalletState>;

  const coins =
    typeof obj.coins === 'number' && Number.isFinite(obj.coins) && obj.coins >= 0
      ? Math.floor(obj.coins)
      : 0;
  const totalEarned =
    typeof obj.totalEarned === 'number' &&
    Number.isFinite(obj.totalEarned) &&
    obj.totalEarned >= coins
      ? Math.floor(obj.totalEarned)
      : coins;

  const unlockedSkins: Record<ArcadeGameId, string[]> = {
    aviator: [DEFAULT_EQUIPPED_SKINS.aviator],
    lantern: [DEFAULT_EQUIPPED_SKINS.lantern],
    drift: [DEFAULT_EQUIPPED_SKINS.drift],
    meteor: [DEFAULT_EQUIPPED_SKINS.meteor],
  };

  const equippedSkins: Record<ArcadeGameId, string> = {
    aviator: DEFAULT_EQUIPPED_SKINS.aviator,
    lantern: DEFAULT_EQUIPPED_SKINS.lantern,
    drift: DEFAULT_EQUIPPED_SKINS.drift,
    meteor: DEFAULT_EQUIPPED_SKINS.meteor,
  };

  for (const gameId of ARCADE_GAME_ORDER) {
    const validIds = new Set(getSkinsForGame(gameId).map((s) => s.id as string));
    const defaultId = DEFAULT_EQUIPPED_SKINS[gameId];
    const incomingUnlocked = Array.isArray(obj.unlockedSkins?.[gameId])
      ? obj.unlockedSkins![gameId]
      : [];
    const merged = new Set<string>([defaultId]);
    for (const id of incomingUnlocked) {
      if (typeof id === 'string' && validIds.has(id)) {
        merged.add(id);
      }
    }
    unlockedSkins[gameId] = Array.from(merged);

    const incomingEquipped = obj.equippedSkins?.[gameId];
    equippedSkins[gameId] =
      typeof incomingEquipped === 'string' && merged.has(incomingEquipped)
        ? incomingEquipped
        : defaultId;
  }

  const rewardedLessons = Array.isArray(obj.rewardedLessons)
    ? Array.from(
        new Set(
          obj.rewardedLessons.filter(
            (k): k is string => typeof k === 'string' && k.trim().length > 0
          )
        )
      )
    : [];

  return {
    version: 1,
    coins,
    totalEarned,
    unlockedSkins,
    equippedSkins,
    adminStarterGranted: Boolean(obj.adminStarterGranted),
    rewardedLessons,
  };
}

export function parseCoinSkinWallet(rawJson: string | null): CoinSkinWalletState {
  if (!rawJson) return createDefaultCoinSkinWallet();
  try {
    return sanitizeCoinSkinWallet(JSON.parse(rawJson));
  } catch {
    return createDefaultCoinSkinWallet();
  }
}

export function loadCoinSkinWallet(
  storage: StorageLike | null = getDefaultStorage()
): CoinSkinWalletState {
  if (!storage) return createDefaultCoinSkinWallet();
  try {
    return parseCoinSkinWallet(storage.getItem(STORAGE_COINS_SKINS_KEY));
  } catch {
    return createDefaultCoinSkinWallet();
  }
}

export function saveCoinSkinWallet(
  state: CoinSkinWalletState,
  storage: StorageLike | null = getDefaultStorage()
): CoinSkinWalletState {
  const clean = sanitizeCoinSkinWallet(state);
  if (storage) {
    try {
      storage.setItem(STORAGE_COINS_SKINS_KEY, JSON.stringify(clean));
    } catch {
      // ignore storage quota errors
    }
  }
  return clean;
}

/**
 * Grants 300 starter coins to the Admin account ("👑 A nguyên nè")
 * when their coin wallet is currently 0 and starter coins haven't been granted yet.
 */
export function ensureAdminStarterCoins(
  state: CoinSkinWalletState,
  isAdmin: boolean
): { next: CoinSkinWalletState; granted: boolean } {
  if (!isAdmin) return { next: state, granted: false };
  if (state.adminStarterGranted || state.coins > 0) {
    return { next: state, granted: false };
  }
  return {
    next: {
      ...state,
      coins: ADMIN_STARTER_COINS,
      totalEarned: Math.max(state.totalEarned, ADMIN_STARTER_COINS),
      adminStarterGranted: true,
    },
    granted: true,
  };
}

export function awardCoins(
  state: CoinSkinWalletState,
  amount: number
): { next: CoinSkinWalletState; delta: number } {
  const delta = Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0;
  if (delta <= 0) return { next: state, delta: 0 };
  return {
    next: {
      ...state,
      coins: state.coins + delta,
      totalEarned: state.totalEarned + delta,
    },
    delta,
  };
}

/**
 * Rewards +40 coins when a user marks an HSK 3/4 lesson completed for the first time.
 * Re-toggling an already rewarded lesson does not grant duplicate coins.
 */
export function awardLessonCompletionCoins(
  state: CoinSkinWalletState,
  curriculum: string,
  lessonId: number
): { next: CoinSkinWalletState; delta: number; alreadyRewarded: boolean } {
  const lessonKey = `${curriculum}:${lessonId}`;
  if (state.rewardedLessons.includes(lessonKey)) {
    return { next: state, delta: 0, alreadyRewarded: true };
  }
  const { next, delta } = awardCoins(state, COIN_REWARD_LESSON_COMPLETE);
  return {
    next: {
      ...next,
      rewardedLessons: [...next.rewardedLessons, lessonKey],
    },
    delta,
    alreadyRewarded: false,
  };
}

export function computeMockTestCoinReward(score100: number): {
  total: number;
  base: number;
  bonus: number;
} {
  const base = COIN_REWARD_MOCK_TEST_BASE;
  const bonus =
    Number.isFinite(score100) && score100 >= COIN_REWARD_MOCK_TEST_HIGH_THRESHOLD
      ? COIN_REWARD_MOCK_TEST_HIGH_BONUS
      : 0;
  return {
    total: base + bonus,
    base,
    bonus,
  };
}

export function computeGameCoinReward(correctCount: number): number {
  if (!Number.isFinite(correctCount) || correctCount <= 0) return 0;
  return Math.floor(correctCount) * COIN_REWARD_GAME_CORRECT;
}

export function isSkinUnlocked(
  state: CoinSkinWalletState,
  gameId: ArcadeGameId,
  skinId: string
): boolean {
  return state.unlockedSkins[gameId]?.includes(skinId) ?? false;
}

export function getEquippedSkinId(
  state: CoinSkinWalletState,
  gameId: ArcadeGameId
): AnyArcadeSkinId {
  const id = state.equippedSkins[gameId];
  return getSkinById(gameId, id).id;
}

export function unlockSkin(
  state: CoinSkinWalletState,
  gameId: ArcadeGameId,
  skinId: string
): SkinUnlockResult {
  const skin = ARCADE_SKINS.find((s) => s.gameId === gameId && s.id === skinId);
  if (!skin) {
    return { ok: false, next: state, reason: 'unknown_skin' };
  }
  if (isSkinUnlocked(state, gameId, skin.id)) {
    return { ok: false, next: state, reason: 'already_unlocked', skin };
  }
  if (state.coins < skin.price) {
    return { ok: false, next: state, reason: 'insufficient_coins', skin };
  }

  const nextUnlocked = [...(state.unlockedSkins[gameId] ?? []), skin.id];
  const next: CoinSkinWalletState = {
    ...state,
    coins: state.coins - skin.price,
    unlockedSkins: {
      ...state.unlockedSkins,
      [gameId]: nextUnlocked,
    },
  };
  return {
    ok: true,
    next,
    spentCoins: skin.price,
    skin,
  };
}

export function equipSkin(
  state: CoinSkinWalletState,
  gameId: ArcadeGameId,
  skinId: string
): SkinEquipResult {
  const skin = ARCADE_SKINS.find((s) => s.gameId === gameId && s.id === skinId);
  if (!skin) {
    return { ok: false, next: state, reason: 'unknown_skin' };
  }
  if (!isSkinUnlocked(state, gameId, skin.id)) {
    return { ok: false, next: state, reason: 'not_unlocked', skin };
  }
  return {
    ok: true,
    next: {
      ...state,
      equippedSkins: {
        ...state.equippedSkins,
        [gameId]: skin.id,
      },
    },
    skin,
  };
}
