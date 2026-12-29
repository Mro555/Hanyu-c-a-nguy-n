import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SUPABASE_KEY,
  DEFAULT_SUPABASE_URL,
  STORAGE_SUPABASE_CONFIG_KEY,
  applyCloudSyncPayload,
  buildCloudSyncPayload,
  buildSupabaseHeaders,
  formatSyncClockHHmm,
  loadSupabaseConfig,
  maskSupabaseKey,
  pullFromCloud,
  pushToCloud,
  resolveCloudVaultId,
  saveSupabaseConfig,
  shouldAutoApplyCloudSnapshot,
  testCloudConnection,
} from './cloudSync';
import {
  ADMIN_DISPLAY_NAME,
  STORAGE_ADMIN_SESSION_KEY,
  STORAGE_ADMIN_VAULT_NOTES_KEY,
} from './adminAuthVault';
import { STORAGE_ADMIN_SRS_KEY } from './srsEngine';
import { STORAGE_ADMIN_MOCK_HISTORY_KEY } from './mockTestGenerator';
import { STORAGE_ADMIN_FOCUS_KEY } from './adminFocusEngine';
import { STORAGE_ADMIN_THEME_KEY } from './adminVipTheme';
import { STORAGE_SMOOTH_MODE_KEY } from './smoothMode';
import type { StorageLike } from './userProfileStorage';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial));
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

test('loadSupabaseConfig respects priority: localStorage > env > built-in defaults', () => {
  const emptyStorage = createMemoryStorage();

  // 1. Built-in defaults when neither storage nor env is set
  const defCfg = loadSupabaseConfig(emptyStorage, {});
  assert.equal(defCfg.url, DEFAULT_SUPABASE_URL);
  assert.equal(defCfg.key, DEFAULT_SUPABASE_KEY);
  assert.equal(defCfg.autoSync, true);

  // 2. Env overrides defaults when storage is empty
  const envCfg = loadSupabaseConfig(emptyStorage, {
    VITE_SUPABASE_URL: 'https://env-project.supabase.co/',
    VITE_SUPABASE_ANON_KEY: 'sb_publishable_env_key',
  });
  assert.equal(envCfg.url, 'https://env-project.supabase.co');
  assert.equal(envCfg.key, 'sb_publishable_env_key');

  // 3. localStorage overrides both env and defaults
  saveSupabaseConfig(
    {
      url: 'https://custom-local.supabase.co///',
      key: 'sb_publishable_local_override',
      autoSync: false,
    },
    emptyStorage
  );
  const localCfg = loadSupabaseConfig(emptyStorage, {
    VITE_SUPABASE_URL: 'https://env-project.supabase.co',
    VITE_SUPABASE_ANON_KEY: 'sb_publishable_env_key',
  });
  assert.equal(localCfg.url, 'https://custom-local.supabase.co');
  assert.equal(localCfg.key, 'sb_publishable_local_override');
  assert.equal(localCfg.autoSync, false);
  assert.ok(emptyStorage.getItem(STORAGE_SUPABASE_CONFIG_KEY));
});

test('buildSupabaseHeaders omits Authorization for sb_publishable_ keys and includes it for eyJ JWT keys', () => {
  const pubHeaders = buildSupabaseHeaders(DEFAULT_SUPABASE_KEY, {
    Prefer: 'resolution=merge-duplicates,return=minimal',
  });
  assert.equal(pubHeaders.apikey, DEFAULT_SUPABASE_KEY);
  assert.equal(pubHeaders['Content-Type'], 'application/json');
  assert.equal(pubHeaders.Prefer, 'resolution=merge-duplicates,return=minimal');
  assert.equal('Authorization' in pubHeaders, false);

  const jwtKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.payload.sig';
  const jwtHeaders = buildSupabaseHeaders(jwtKey);
  assert.equal(jwtHeaders.apikey, jwtKey);
  assert.equal(jwtHeaders.Authorization, `Bearer ${jwtKey}`);
});

test('resolveCloudVaultId gates Admin SHA-256 vault behind active Admin session and isolates regular users', async () => {
  const storageNoAdmin = createMemoryStorage();

  // Attempt to claim Admin without verified session -> rejected
  const blocked = await resolveCloudVaultId({
    isAdmin: true,
    activeProfile: null,
    storage: storageNoAdmin,
  });
  assert.equal(blocked, null);

  // Regular user gets deterministic user_<normalized> vault_id
  const regular = await resolveCloudVaultId({
    isAdmin: false,
    activeProfile: {
      id: 'minh-anh',
      name: 'Minh Anh',
      createdAt: 1,
      lastActiveAt: 1,
    },
    storage: storageNoAdmin,
  });
  assert.deepEqual(regular, {
    vaultId: 'user_minh-anh',
    role: 'regular',
    displayName: 'Minh Anh',
  });

  // Verified Admin session gets deterministic SHA-256 admin_<hex> vault_id
  const storageWithAdmin = createMemoryStorage({
    [STORAGE_ADMIN_SESSION_KEY]: JSON.stringify({
      active: true,
      role: 'admin',
      displayName: ADMIN_DISPLAY_NAME,
      loggedInAt: 1000,
    }),
  });
  const admin1 = await resolveCloudVaultId({
    isAdmin: true,
    activeProfile: null,
    storage: storageWithAdmin,
  });
  const admin2 = await resolveCloudVaultId({
    isAdmin: true,
    activeProfile: null,
    storage: storageWithAdmin,
  });
  assert.ok(admin1 && admin2);
  assert.equal(admin1.vaultId, admin2.vaultId);
  assert.match(admin1.vaultId, /^admin_[0-9a-f]{64}$/);
  assert.equal(admin1.role, 'admin');
  assert.notEqual(admin1.vaultId, regular?.vaultId);
});

test('buildCloudSyncPayload & applyCloudSyncPayload preserve all Admin data and isolate regular users', () => {
  const adminStorage = createMemoryStorage({
    [STORAGE_ADMIN_SESSION_KEY]: JSON.stringify({
      active: true,
      role: 'admin',
      displayName: ADMIN_DISPLAY_NAME,
      loggedInAt: 1000,
    }),
    [STORAGE_ADMIN_VAULT_NOTES_KEY]: JSON.stringify({
      hsk3: {
        '1': {
          vocab: {
            周末: {
              id: '周末',
              label: '周末',
              content: 'Cuối tuần — nhớ thanh 4',
              updatedAt: 1700000000000,
              tags: ['hay_nham', 'thi_hsk'],
              pinned: true,
            },
          },
        },
      },
      hsk4: {},
    }),
    [STORAGE_ADMIN_SRS_KEY]: JSON.stringify({ 'hsk3:1:周末': { reps: 3 } }),
    [STORAGE_ADMIN_MOCK_HISTORY_KEY]: JSON.stringify([{ id: 'exam-1', score100: 92 }]),
    [STORAGE_ADMIN_FOCUS_KEY]: JSON.stringify({ totalMinutes: 50 }),
    [STORAGE_ADMIN_THEME_KEY]: JSON.stringify({ themeId: 'jade_imperial' }),
    hsk3_completed_lessons_v1: JSON.stringify([1, 2, 3]),
    hsk4_completed_lessons_v1: JSON.stringify([1]),
    chinese_nguyen_daily_study_v1: JSON.stringify({ '2026-12-26': ['hsk3:1:周末'] }),
    chinese_nguyen_wrong_words_v1: JSON.stringify({ 'hsk3:1:打算': { wrongCount: 2 } }),
    bgm_youtube_favorites: JSON.stringify([{ id: 'yt1', title: 'Lo-fi', videoId: 'abc12345678' }]),
    hanyu_aviator_best_distance_v1: '420',
    hanyu_game_lantern_best: '880',
    hanyu_game_drift_best: '950',
    hanyu_game_meteor_best: '720',
    slideFontSize: 'large',
    hanyu_auto_pronounce_v1: 'true',
    hanyu_touch_fx_mode: 'ripple',
    [STORAGE_SMOOTH_MODE_KEY]: 'true',
  });

  const adminPayload = buildCloudSyncPayload({
    role: 'admin',
    displayName: ADMIN_DISPLAY_NAME,
    storage: adminStorage,
  });

  assert.equal(adminPayload.role, 'admin');
  assert.ok(adminPayload.adminData?.[STORAGE_ADMIN_VAULT_NOTES_KEY]);
  assert.ok(adminPayload.adminData?.[STORAGE_ADMIN_SRS_KEY]);
  assert.ok(adminPayload.adminData?.[STORAGE_ADMIN_MOCK_HISTORY_KEY]);
  assert.ok(adminPayload.adminData?.[STORAGE_ADMIN_FOCUS_KEY]);
  assert.ok(adminPayload.adminData?.[STORAGE_ADMIN_THEME_KEY]);
  assert.equal(adminPayload.managedData.hanyu_aviator_best_distance_v1, '420');
  assert.equal(adminPayload.managedData.hanyu_game_lantern_best, '880');
  assert.equal(adminPayload.managedData.hanyu_game_drift_best, '950');
  assert.equal(adminPayload.managedData.hanyu_game_meteor_best, '720');
  assert.equal(adminPayload.managedData[STORAGE_SMOOTH_MODE_KEY], 'true');

  // Apply to a second device logged in as Admin
  const phoneAdminStorage = createMemoryStorage({
    [STORAGE_ADMIN_SESSION_KEY]: JSON.stringify({
      active: true,
      role: 'admin',
      displayName: ADMIN_DISPLAY_NAME,
      loggedInAt: 2000,
    }),
  });
  const applyAdminRes = applyCloudSyncPayload({
    payload: adminPayload,
    role: 'admin',
    storage: phoneAdminStorage,
  });
  assert.equal(applyAdminRes.ok, true);
  assert.equal(
    phoneAdminStorage.getItem(STORAGE_ADMIN_VAULT_NOTES_KEY),
    adminStorage.getItem(STORAGE_ADMIN_VAULT_NOTES_KEY)
  );
  assert.equal(phoneAdminStorage.getItem(STORAGE_ADMIN_SRS_KEY), adminStorage.getItem(STORAGE_ADMIN_SRS_KEY));
  assert.equal(phoneAdminStorage.getItem('hanyu_game_drift_best'), '950');
  assert.equal(phoneAdminStorage.getItem(STORAGE_SMOOTH_MODE_KEY), 'true');

  // Security test: Regular user applying a tampered payload containing adminData MUST ignore all adminData
  const regularStorage = createMemoryStorage();
  const applyRegularRes = applyCloudSyncPayload({
    payload: adminPayload,
    role: 'regular',
    storage: regularStorage,
  });
  assert.equal(applyRegularRes.ok, true);
  assert.equal(regularStorage.getItem(STORAGE_ADMIN_VAULT_NOTES_KEY), null);
  assert.equal(regularStorage.getItem(STORAGE_ADMIN_SRS_KEY), null);
  assert.equal(regularStorage.getItem(STORAGE_ADMIN_MOCK_HISTORY_KEY), null);
  assert.equal(regularStorage.getItem(STORAGE_ADMIN_FOCUS_KEY), null);
  assert.equal(regularStorage.getItem(STORAGE_ADMIN_THEME_KEY), null);
});

test('pullFromCloud, pushToCloud, and testCloudConnection call exact Supabase REST URLs and headers', async () => {
  const calls: Array<{ url: string; init?: RequestInit }> = [];

  const mockFetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    calls.push({ url, init });

    if (url.includes('select=vault_id&limit=1')) {
      return new Response(JSON.stringify([{ vault_id: 'admin_abc' }]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.includes('on_conflict=vault_id')) {
      return new Response('', { status: 201 });
    }

    if (url.includes('vault_id=eq.user_minh-anh')) {
      return new Response(
        JSON.stringify([
          {
            updated_at: '2026-12-26T12:30:00.000Z',
            payload: {
              app: 'han-ngu-cua-nguyen',
              version: 1,
              role: 'regular',
              displayName: 'Minh Anh',
              exportedAt: '2026-12-26T12:30:00.000Z',
              managedData: { hsk3_completed_lessons_v1: '[1,2]' },
            },
          },
        ]),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        code: 'PGRST205',
        message: "Could not find the table 'public.hanyu_cloud_sync' in the schema cache",
      }),
      { status: 404, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  const cfg = { url: DEFAULT_SUPABASE_URL, key: DEFAULT_SUPABASE_KEY };

  const testRes = await testCloudConnection(cfg, mockFetch);
  assert.equal(testRes.ok, true);

  const pushRes = await pushToCloud(
    {
      config: cfg,
      vaultId: 'user_minh-anh',
      payload: {
        app: 'han-ngu-cua-nguyen',
        version: 1,
        role: 'regular',
        displayName: 'Minh Anh',
        exportedAt: '2026-12-26T12:00:00.000Z',
        managedData: { slideFontSize: 'large' },
      },
      updatedAt: '2026-12-26T12:00:00.000Z',
    },
    mockFetch
  );
  assert.equal(pushRes.ok, true);
  assert.equal(
    calls[1].url,
    `${DEFAULT_SUPABASE_URL}/rest/v1/hanyu_cloud_sync?on_conflict=vault_id`
  );
  const pushHeaders = calls[1].init?.headers as Record<string, string>;
  assert.equal(pushHeaders.Prefer, 'resolution=merge-duplicates,return=minimal');
  assert.equal(pushHeaders.apikey, DEFAULT_SUPABASE_KEY);
  assert.equal('Authorization' in pushHeaders, false);

  const pullRes = await pullFromCloud(
    { config: cfg, vaultId: 'user_minh-anh' },
    mockFetch
  );
  assert.equal(pullRes.ok, true);
  assert.equal(pullRes.found, true);
  assert.equal(pullRes.record?.updated_at, '2026-12-26T12:30:00.000Z');
  assert.equal(
    calls[2].url,
    `${DEFAULT_SUPABASE_URL}/rest/v1/hanyu_cloud_sync?vault_id=eq.user_minh-anh&select=payload,updated_at`
  );

  // Missing table diagnostic
  const missingTableFetch = (async () =>
    new Response(
      JSON.stringify({
        code: 'PGRST205',
        message: "Could not find the table 'public.hanyu_cloud_sync'",
      }),
      { status: 404 }
    )) as typeof fetch;
  const missingRes = await testCloudConnection(cfg, missingTableFetch);
  assert.equal(missingRes.ok, false);
  assert.equal(missingRes.tableMissing, true);
  assert.match(missingRes.message, /hanyu_cloud_sync/);
});

test('shouldAutoApplyCloudSnapshot compares cloud updated_at against local sync & pending edits', () => {
  // Never synced before -> cloud wins
  assert.equal(
    shouldAutoApplyCloudSnapshot({
      cloudUpdatedAt: '2026-12-26T10:00:00.000Z',
      localMeta: {
        lastSyncedAt: null,
        lastCloudUpdatedAt: null,
        lastLocalChangeAt: 0,
        pendingPush: false,
      },
    }),
    true
  );

  // Cloud same timestamp -> skip
  assert.equal(
    shouldAutoApplyCloudSnapshot({
      cloudUpdatedAt: '2026-12-26T10:00:00.000Z',
      localMeta: {
        lastSyncedAt: '2026-12-26T10:00:00.000Z',
        lastCloudUpdatedAt: '2026-12-26T10:00:00.000Z',
        lastLocalChangeAt: 0,
        pendingPush: false,
      },
    }),
    false
  );

  // Cloud newer by 5 minutes, no pending local edits -> cloud wins
  assert.equal(
    shouldAutoApplyCloudSnapshot({
      cloudUpdatedAt: '2026-12-26T10:05:00.000Z',
      localMeta: {
        lastSyncedAt: '2026-12-26T10:00:00.000Z',
        lastCloudUpdatedAt: '2026-12-26T10:00:00.000Z',
        lastLocalChangeAt: Date.parse('2026-12-26T09:59:00.000Z'),
        pendingPush: false,
      },
    }),
    true
  );

  // Local offline edit is newer than cloud -> do NOT overwrite local
  assert.equal(
    shouldAutoApplyCloudSnapshot({
      cloudUpdatedAt: '2026-12-26T10:05:00.000Z',
      localMeta: {
        lastSyncedAt: '2026-12-26T10:00:00.000Z',
        lastCloudUpdatedAt: '2026-12-26T10:00:00.000Z',
        lastLocalChangeAt: Date.parse('2026-12-26T10:10:00.000Z'),
        pendingPush: true,
      },
    }),
    false
  );
});

test('maskSupabaseKey and formatSyncClockHHmm produce readable display strings', () => {
  const masked = maskSupabaseKey(DEFAULT_SUPABASE_KEY);
  assert.ok(masked.startsWith('sb_publi'));
  assert.ok(masked.includes('••••••'));
  assert.ok(masked.endsWith('sExg'));
  assert.match(formatSyncClockHHmm('2026-12-26T08:05:00.000Z'), /^\d{2}:\d{2}$/);
});

test('buildCloudSyncPayload and applyCloudSyncPayload round-trip hanyu_autoscroll_lead_v1', () => {
  const sourceStorage = createMemoryStorage({
    hanyu_autoscroll_lead_v1: '1.15',
  });

  const payload = buildCloudSyncPayload({
    role: 'regular',
    displayName: 'Minh Anh',
    storage: sourceStorage,
  });
  assert.equal(payload.managedData.hanyu_autoscroll_lead_v1, '1.15');

  const targetStorage = createMemoryStorage();
  const applied = applyCloudSyncPayload({
    role: 'regular',
    payload,
    storage: targetStorage,
  });
  assert.equal(applied.ok, true);
  assert.equal(targetStorage.getItem('hanyu_autoscroll_lead_v1'), '1.15');
});


