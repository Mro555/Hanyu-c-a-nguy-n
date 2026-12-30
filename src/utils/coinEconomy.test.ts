import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_STARTER_COINS,
  ARCADE_GAME_ORDER,
  ARCADE_SKINS,
  COIN_REWARD_FLASHCARD_GOOD,
  COIN_REWARD_GAME_CORRECT,
  COIN_REWARD_LESSON_COMPLETE,
  COIN_REWARD_MOCK_TEST_BASE,
  COIN_REWARD_MOCK_TEST_HIGH_BONUS,
  COIN_REWARD_QUICK_DRILL,
  STORAGE_COINS_SKINS_KEY,
  awardCoins,
  awardLessonCompletionCoins,
  computeGameCoinReward,
  computeMockTestCoinReward,
  createDefaultCoinSkinWallet,
  ensureAdminStarterCoins,
  equipSkin,
  getEquippedSkinId,
  getSkinsForGame,
  isSkinUnlocked,
  loadCoinSkinWallet,
  saveCoinSkinWallet,
  unlockSkin,
} from './coinEconomy';
import {
  makeSrsCardKey,
  pushWrongWordsToAdminSrs,
  summarizeAdminSrsProgress,
} from './srsEngine';
import {
  EXTRA_SHARED_SYNC_KEYS,
  applyCloudSyncPayload,
  buildCloudSyncPayload,
} from './cloudSync';
import { MANAGED_PROFILE_EXACT_KEYS, StorageLike } from './userProfileStorage';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
    removeItem(key: string) {
      map.delete(key);
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
  };
}

describe('Study Coin Economy & 4-Game Skin Shop (hanyu_coins_skins_v1)', () => {
  it('defines exactly 3 visual skins per game across all 4 games (12 total)', () => {
    assert.equal(ARCADE_GAME_ORDER.length, 4);
    assert.equal(ARCADE_SKINS.length, 12);

    for (const gameId of ARCADE_GAME_ORDER) {
      const skins = getSkinsForGame(gameId);
      assert.equal(skins.length, 3, `Expected 3 skins for ${gameId}`);
      assert.equal(skins[0].price, 0, `Default skin for ${gameId} must be free`);
      assert.ok(skins[1].price > 0 && skins[2].price > skins[1].price);
    }
  });

  it('grants 300 starter coins to Admin only once when wallet is 0', () => {
    const initial = createDefaultCoinSkinWallet();
    assert.equal(initial.coins, 0);

    // Regular user gets 0
    const nonAdmin = ensureAdminStarterCoins(initial, false);
    assert.equal(nonAdmin.granted, false);
    assert.equal(nonAdmin.next.coins, 0);

    // Admin gets 300 starter coins
    const adminFirst = ensureAdminStarterCoins(initial, true);
    assert.equal(adminFirst.granted, true);
    assert.equal(adminFirst.next.coins, ADMIN_STARTER_COINS);
    assert.equal(adminFirst.next.adminStarterGranted, true);

    // Calling again after spending down to 0 does not re-grant
    const spent = { ...adminFirst.next, coins: 0 };
    const adminSecond = ensureAdminStarterCoins(spent, true);
    assert.equal(adminSecond.granted, false);
    assert.equal(adminSecond.next.coins, 0);
  });

  it('computes all 5 reward sources accurately and prevents duplicate lesson coin farming', () => {
    let wallet = createDefaultCoinSkinWallet();

    // 1. Quick Drill +25
    const qd = awardCoins(wallet, COIN_REWARD_QUICK_DRILL);
    assert.equal(qd.delta, 25);
    wallet = qd.next;
    assert.equal(wallet.coins, 25);

    // 2. Lesson completion +40 (only once per curriculum:lessonId)
    const l1 = awardLessonCompletionCoins(wallet, 'hsk3', 1);
    assert.equal(l1.delta, COIN_REWARD_LESSON_COMPLETE);
    assert.equal(l1.alreadyRewarded, false);
    wallet = l1.next;
    assert.equal(wallet.coins, 65);

    const l1Repeat = awardLessonCompletionCoins(wallet, 'hsk3', 1);
    assert.equal(l1Repeat.delta, 0);
    assert.equal(l1Repeat.alreadyRewarded, true);
    assert.equal(l1Repeat.next.coins, 65);

    // Different curriculum same lesson number still rewards +40
    const l4_1 = awardLessonCompletionCoins(wallet, 'hsk4', 1);
    assert.equal(l4_1.delta, 40);
    wallet = l4_1.next;
    assert.equal(wallet.coins, 105);

    // 3. Mock Test +30 (<80) and +50 (>=80)
    const mockLow = computeMockTestCoinReward(75);
    assert.equal(mockLow.total, COIN_REWARD_MOCK_TEST_BASE);
    assert.equal(mockLow.bonus, 0);

    const mockHigh = computeMockTestCoinReward(80);
    assert.equal(
      mockHigh.total,
      COIN_REWARD_MOCK_TEST_BASE + COIN_REWARD_MOCK_TEST_HIGH_BONUS
    );
    assert.equal(mockHigh.total, 50);

    // 4. Flashcard / SRS +2
    assert.equal(COIN_REWARD_FLASHCARD_GOOD, 2);

    // 5. Mini Games +2 per correct answer
    assert.equal(COIN_REWARD_GAME_CORRECT, 2);
    assert.equal(computeGameCoinReward(7), 14);
    assert.equal(computeGameCoinReward(0), 0);
    assert.equal(computeGameCoinReward(-3), 0);
  });

  it('enforces skin unlock balance checks, deducts coins, equips skin, and persists cleanly', () => {
    const storage = createMemoryStorage();
    let wallet = ensureAdminStarterCoins(createDefaultCoinSkinWallet(), true).next;
    assert.equal(wallet.coins, 300);

    // Cannot equip locked skin
    const badEquip = equipSkin(wallet, 'aviator', 'dragon_fire');
    assert.equal(badEquip.ok, false);
    assert.equal(badEquip.reason, 'not_unlocked');

    // Unlock Dragon Fire (100 coins)
    const unlock1 = unlockSkin(wallet, 'aviator', 'dragon_fire');
    assert.equal(unlock1.ok, true);
    assert.equal(unlock1.spentCoins, 100);
    wallet = unlock1.next;
    assert.equal(wallet.coins, 200);
    assert.equal(isSkinUnlocked(wallet, 'aviator', 'dragon_fire'), true);

    // Equip Dragon Fire
    const equip1 = equipSkin(wallet, 'aviator', 'dragon_fire');
    assert.equal(equip1.ok, true);
    wallet = equip1.next;
    assert.equal(getEquippedSkinId(wallet, 'aviator'), 'dragon_fire');

    // Unlock Galaxy Violet (220 coins) fails with only 200 coins remaining
    const insufficient = unlockSkin(wallet, 'meteor', 'galaxy_violet');
    assert.equal(insufficient.ok, false);
    assert.equal(insufficient.reason, 'insufficient_coins');

    // Save & reload round-trip
    saveCoinSkinWallet(wallet, storage);
    const reloaded = loadCoinSkinWallet(storage);
    assert.equal(reloaded.coins, 200);
    assert.equal(getEquippedSkinId(reloaded, 'aviator'), 'dragon_fire');
    assert.equal(isSkinUnlocked(reloaded, 'aviator', 'dragon_fire'), true);
    assert.equal(getEquippedSkinId(reloaded, 'lantern'), 'classic_gold');
  });

  it('pushes game wrong words into Admin SRS due immediately (nextReviewAt <= now)', () => {
    const now = 1_750_000_000_000;
    const pushed = pushWrongWordsToAdminSrs(
      {},
      [
        { curriculum: 'hsk3', lessonId: 1, hanzi: '周末' },
        { curriculum: 'hsk4', lessonId: 2, hanzi: '浪漫' },
        { curriculum: 'hsk3', lessonId: 1, hanzi: '周末' }, // duplicate deduplicated
      ],
      now
    );

    assert.equal(pushed.totalProcessed, 2);
    assert.equal(pushed.addedCount, 2);

    const k1 = makeSrsCardKey('hsk3', 1, '周末');
    const k2 = makeSrsCardKey('hsk4', 2, '浪漫');
    assert.equal(pushed.nextMap[k1].nextReviewAt, now);
    assert.equal(pushed.nextMap[k2].nextReviewAt, now);
    assert.equal(pushed.nextMap[k1].lapses, 1);

    const summary = summarizeAdminSrsProgress(
      [
        {
          hanzi: '周末',
          pinyin: 'zhōumò',
          pos: 'n.',
          meaning: 'cuối tuần',
          curriculum: 'hsk3',
          lessonId: 1,
        },
        {
          hanzi: '浪漫',
          pinyin: 'làngmàn',
          pos: 'adj.',
          meaning: 'lãng mạn',
          curriculum: 'hsk4',
          lessonId: 2,
        },
      ],
      pushed.nextMap,
      now
    );
    assert.equal(summary.dueCount, 2);
  });

  it('includes hanyu_coins_skins_v1 in profile isolation and Supabase Cloud Sync payload round-trip', () => {
    assert.ok(MANAGED_PROFILE_EXACT_KEYS.includes(STORAGE_COINS_SKINS_KEY));
    assert.ok(EXTRA_SHARED_SYNC_KEYS.includes(STORAGE_COINS_SKINS_KEY));

    const sourceStorage = createMemoryStorage();
    let wallet = ensureAdminStarterCoins(createDefaultCoinSkinWallet(), true).next;
    wallet = unlockSkin(wallet, 'lantern', 'aurora_rainbow').next;
    wallet = equipSkin(wallet, 'lantern', 'aurora_rainbow').next;
    saveCoinSkinWallet(wallet, sourceStorage);

    const payload = buildCloudSyncPayload({
      role: 'regular',
      displayName: 'Test User',
      storage: sourceStorage,
    });
    assert.ok(payload.managedData[STORAGE_COINS_SKINS_KEY]);

    const targetStorage = createMemoryStorage();
    applyCloudSyncPayload({
      payload,
      role: 'regular',
      storage: targetStorage,
    });

    const restored = loadCoinSkinWallet(targetStorage);
    assert.equal(restored.coins, 100);
    assert.equal(getEquippedSkinId(restored, 'lantern'), 'aurora_rainbow');
  });
});
