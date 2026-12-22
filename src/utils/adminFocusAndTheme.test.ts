import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_DISPLAY_NAME,
  STORAGE_ADMIN_SESSION_KEY,
} from './adminAuthVault';
import { StorageLike } from './userProfileStorage';
import {
  AMBIENT_DUCK_FACTOR,
  computeEffectiveAmbientGain,
  createEmptyAdminFocusStats,
  formatPomodoroTime,
  getLocalFocusDateKey,
  getPhaseDurationSeconds,
  getTodayFocusSummary,
  loadAdminFocusStats,
  recordAdminFocusSession,
  saveAdminFocusStats,
  STORAGE_ADMIN_FOCUS_KEY,
} from './adminFocusEngine';
import {
  ADMIN_VIP_THEME_OPTIONS,
  DEFAULT_ADMIN_VIP_THEME_CONFIG,
  loadAdminVipThemeConfig,
  sanitizeAdminVipThemeConfig,
  saveAdminVipThemeConfig,
  STORAGE_ADMIN_THEME_KEY,
} from './adminVipTheme';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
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
  };
}

function seedActiveAdminSession(storage: StorageLike) {
  storage.setItem(
    STORAGE_ADMIN_SESSION_KEY,
    JSON.stringify({
      active: true,
      role: 'admin',
      displayName: ADMIN_DISPLAY_NAME,
      loggedInAt: Date.now(),
    })
  );
}

test('Pomodoro presets and countdown formatting work accurately', () => {
  assert.equal(getPhaseDurationSeconds('25_5', 'focus'), 1500);
  assert.equal(getPhaseDurationSeconds('25_5', 'break'), 300);
  assert.equal(getPhaseDurationSeconds('50_10', 'focus'), 3000);
  assert.equal(getPhaseDurationSeconds('50_10', 'break'), 600);
  assert.equal(getPhaseDurationSeconds('15_3', 'focus'), 900);
  assert.equal(getPhaseDurationSeconds('15_3', 'break'), 180);

  assert.equal(formatPomodoroTime(1500), '25:00');
  assert.equal(formatPomodoroTime(65), '01:05');
  assert.equal(formatPomodoroTime(0), '00:00');
  assert.equal(formatPomodoroTime(-12), '00:00');
});

test('Ambient gain computation respects enabled toggle and auto-ducking factor', () => {
  assert.equal(computeEffectiveAmbientGain(0.8, false, false, 'rain'), 0);
  const fullGain = computeEffectiveAmbientGain(0.8, true, false, 'rain');
  const duckedGain = computeEffectiveAmbientGain(0.8, true, true, 'rain');
  assert.ok(fullGain > 0);
  assert.ok(Math.abs(duckedGain / fullGain - AMBIENT_DUCK_FACTOR) < 0.01);
});

test('Admin focus stats storage is strictly gated by active Admin session', () => {
  const storage = createMemoryStorage();
  const day1 = new Date(2026, 4, 10, 9, 30);
  const day2 = new Date(2026, 4, 11, 10, 0);

  let stats = createEmptyAdminFocusStats();
  stats = recordAdminFocusSession(stats, 25, '25_5', day1);
  stats = recordAdminFocusSession(stats, 50, '50_10', day1);
  stats = recordAdminFocusSession(stats, 15, '15_3', day2);

  // Guest cannot save or read focus stats
  assert.equal(saveAdminFocusStats(stats, storage), false);
  assert.equal(storage.getItem(STORAGE_ADMIN_FOCUS_KEY), null);

  // Active Admin can save and read focus stats
  seedActiveAdminSession(storage);
  assert.equal(saveAdminFocusStats(stats, storage), true);
  assert.ok(storage.getItem(STORAGE_ADMIN_FOCUS_KEY));

  const reloaded = loadAdminFocusStats(storage);
  const summaryDay1 = getTodayFocusSummary(reloaded, day1);
  const summaryDay2 = getTodayFocusSummary(reloaded, day2);

  assert.equal(summaryDay1.dateKey, getLocalFocusDateKey(day1));
  assert.equal(summaryDay1.sessionsToday, 2);
  assert.equal(summaryDay1.minutesToday, 75);
  assert.equal(summaryDay2.sessionsToday, 1);
  assert.equal(summaryDay2.minutesToday, 15);
  assert.equal(summaryDay2.totalSessions, 3);
  assert.equal(summaryDay2.totalMinutes, 90);

  // Once Admin session is cleared, guest load returns empty stats
  storage.removeItem(STORAGE_ADMIN_SESSION_KEY);
  const afterLogout = loadAdminFocusStats(storage);
  assert.equal(afterLogout.totalSessions, 0);
  assert.equal(afterLogout.totalMinutes, 0);
});

test('VIP theme config has 5 themes and strictly enforces Admin session gating', () => {
  assert.equal(ADMIN_VIP_THEME_OPTIONS.length, 5);
  const storage = createMemoryStorage();

  // Guest cannot save VIP theme
  assert.equal(
    saveAdminVipThemeConfig(
      { themeId: 'midnight', homeAmbientBg: true, vipCelebration: true },
      storage
    ),
    false
  );
  assert.equal(storage.getItem(STORAGE_ADMIN_THEME_KEY), null);

  // Active Admin can persist VIP theme and effects
  seedActiveAdminSession(storage);
  assert.equal(
    saveAdminVipThemeConfig(
      { themeId: 'ink', homeAmbientBg: true, vipCelebration: false },
      storage
    ),
    true
  );

  const loaded = loadAdminVipThemeConfig(storage);
  assert.equal(loaded.themeId, 'ink');
  assert.equal(loaded.homeAmbientBg, true);
  assert.equal(loaded.vipCelebration, false);

  // Invalid theme values fall back cleanly to default
  const sanitized = sanitizeAdminVipThemeConfig({
    themeId: 'nonexistent',
    homeAmbientBg: 1,
  });
  assert.equal(sanitized.themeId, 'default');
  assert.equal(sanitized.homeAmbientBg, true);
  assert.equal(sanitized.vipCelebration, DEFAULT_ADMIN_VIP_THEME_CONFIG.vipCelebration);

  // Clearing Admin session returns default config cleanly
  storage.removeItem(STORAGE_ADMIN_SESSION_KEY);
  const afterLogout = loadAdminVipThemeConfig(storage);
  assert.deepEqual(afterLogout, DEFAULT_ADMIN_VIP_THEME_CONFIG);
});
