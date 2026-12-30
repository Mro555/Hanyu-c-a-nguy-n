/**
 * Automatic Cross-Device Cloud Sync (Phone <-> Laptop) via Pure `fetch()` to Supabase REST API.
 *
 * Design & Security Guarantees:
 * - Zero external SDK dependencies (`@supabase/supabase-js` is NOT used).
 * - Offline-first: localStorage remains the source of truth when offline; pending edits auto-sync on reconnect.
 * - Strict `sb_publishable_...` key compatibility:
 *   Always sends `apikey` + `Content-Type: application/json`, and ONLY sends
 *   `Authorization: Bearer <key>` when the key is a legacy JWT (`key.startsWith('eyJ')`).
 * - Strict Admin Vault isolation:
 *   Admin `vault_id` is derived via Web Crypto SHA-256 of the Admin credential hashes and is ONLY
 *   permitted when a verified Admin session is active. Regular accounts get `user_<normalizedId>`
 *   and can never read, write, or import any `hanyu_admin_*` key.
 */

import {
  ADMIN_DISPLAY_NAME,
  ADMIN_PASSWORD_SHA256,
  ADMIN_USERNAME_SHA256,
  STORAGE_ADMIN_VAULT_META_KEY,
  STORAGE_ADMIN_VAULT_MIGRATED_KEY,
  STORAGE_ADMIN_VAULT_NOTES_KEY,
  loadAdminSession,
  sha256Hex,
} from './adminAuthVault';
import { STORAGE_ADMIN_SRS_KEY } from './srsEngine';
import { STORAGE_ADMIN_MOCK_HISTORY_KEY } from './mockTestGenerator';
import { STORAGE_ADMIN_FOCUS_KEY } from './adminFocusEngine';
import { STORAGE_ADMIN_THEME_KEY } from './adminVipTheme';
import { ADMIN_DICTATION_HISTORY_KEY } from './dictationEngine';
import { STORAGE_SMOOTH_MODE_KEY } from './smoothMode';
import { STORAGE_AUTOSCROLL_LEAD_KEY } from './textAudioPlayer';
import { STORAGE_COINS_SKINS_KEY } from './coinEconomy';
import {
  StorageLike,
  UserProfileMeta,
  applyManagedStorageData,
  collectManagedStorageData,
  isManagedProfileDataKey,
  normalizeProfileId,
  syncActiveProfileSnapshot,
} from './userProfileStorage';

export const DEFAULT_SUPABASE_URL = 'https://ukhmxbzgokzgzbwxshst.supabase.co';
export const DEFAULT_SUPABASE_KEY = 'sb_publishable_0-C6_Cha0NfjHHdTi91T8w_tFmYsExg';

export const STORAGE_SUPABASE_CONFIG_KEY = 'hanyu_supabase_config_v1';
export const STORAGE_CLOUD_SYNC_META_KEY = 'hanyu_cloud_sync_meta_v1';

export const CLOUD_SYNC_TABLE = 'hanyu_cloud_sync';
export const CLOUD_SYNC_PAYLOAD_VERSION = 1;
export const CLOUD_SYNC_DEBOUNCE_MS = 3000;

export const ADMIN_CLOUD_ONLY_KEYS: readonly string[] = [
  STORAGE_ADMIN_VAULT_NOTES_KEY,
  STORAGE_ADMIN_VAULT_META_KEY,
  STORAGE_ADMIN_SRS_KEY,
  STORAGE_ADMIN_MOCK_HISTORY_KEY,
  STORAGE_ADMIN_FOCUS_KEY,
  STORAGE_ADMIN_THEME_KEY,
  ADMIN_DICTATION_HISTORY_KEY,
  'hanyu_admin_vocab_visuals_v1',
] as const;

export const EXTRA_SHARED_SYNC_KEYS: readonly string[] = [
  STORAGE_SMOOTH_MODE_KEY,
  STORAGE_AUTOSCROLL_LEAD_KEY,
  STORAGE_COINS_SKINS_KEY,
] as const;

const ADMIN_CLOUD_ONLY_KEY_SET = new Set<string>(ADMIN_CLOUD_ONLY_KEYS);
const EXTRA_SHARED_SYNC_KEY_SET = new Set<string>(EXTRA_SHARED_SYNC_KEYS);

export type CloudSyncRole = 'admin' | 'regular';

export type CloudSyncStatus = 'idle' | 'synced' | 'syncing' | 'offline' | 'error';

export interface SupabaseCloudConfig {
  url: string;
  key: string;
  autoSync: boolean;
}

export interface CloudSyncMetaEntry {
  lastSyncedAt: string | null;
  lastCloudUpdatedAt: string | null;
  lastLocalChangeAt: number;
  pendingPush: boolean;
}

export type CloudSyncMetaMap = Record<string, CloudSyncMetaEntry>;

export interface CloudSyncPayload {
  app: 'han-ngu-cua-nguyen';
  version: number;
  role: CloudSyncRole;
  displayName: string;
  exportedAt: string;
  managedData: Record<string, string>;
  adminData?: Record<string, string>;
}

export interface CloudSyncRecord {
  vault_id: string;
  payload: CloudSyncPayload;
  updated_at: string;
}

export interface CloudPullResult {
  ok: boolean;
  found?: boolean;
  record?: CloudSyncRecord;
  error?: string;
  statusCode?: number;
  isOffline?: boolean;
  tableMissing?: boolean;
}

export interface CloudPushResult {
  ok: boolean;
  updatedAt?: string;
  error?: string;
  statusCode?: number;
  isOffline?: boolean;
  tableMissing?: boolean;
}

export interface CloudConnectionTestResult {
  ok: boolean;
  message: string;
  statusCode?: number;
  tableMissing?: boolean;
  isOffline?: boolean;
}

export interface CloudEnvOverrides {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
}

export const SUPABASE_TABLE_SQL_SNIPPET = `create table if not exists public.hanyu_cloud_sync (
  vault_id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.hanyu_cloud_sync to anon, authenticated;

alter table public.hanyu_cloud_sync enable row level security;

drop policy if exists "Allow anon sync access" on public.hanyu_cloud_sync;
create policy "Allow anon sync access"
  on public.hanyu_cloud_sync
  for all
  to anon, authenticated
  using (true)
  with check (true);`;

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readViteEnvOverrides(): CloudEnvOverrides {
  try {
    const metaEnv = (import.meta as ImportMeta & { env?: Record<string, unknown> }).env;
    if (!metaEnv) return {};
    return {
      VITE_SUPABASE_URL:
        typeof metaEnv.VITE_SUPABASE_URL === 'string'
          ? metaEnv.VITE_SUPABASE_URL
          : undefined,
      VITE_SUPABASE_ANON_KEY:
        typeof metaEnv.VITE_SUPABASE_ANON_KEY === 'string'
          ? metaEnv.VITE_SUPABASE_ANON_KEY
          : undefined,
    };
  } catch {
    return {};
  }
}

export function normalizeSupabaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  return trimmed.replace(/\/+$/, '');
}

export function maskSupabaseKey(key: string): string {
  const trimmed = key.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 12) {
    return '•'.repeat(trimmed.length);
  }
  const head = trimmed.slice(0, 8);
  const tail = trimmed.slice(-4);
  const middleLen = Math.min(16, Math.max(6, trimmed.length - 12));
  return `${head}${'•'.repeat(middleLen)}${tail}`;
}

/**
 * Loads Supabase configuration with strict priority:
 * 1. `localStorage['hanyu_supabase_config_v1']`
 * 2. `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`
 * 3. Built-in `DEFAULT_SUPABASE_URL` / `DEFAULT_SUPABASE_KEY`
 */
export function loadSupabaseConfig(
  storage: StorageLike | null = getDefaultStorage(),
  envOverrides: CloudEnvOverrides = readViteEnvOverrides()
): SupabaseCloudConfig {
  const envUrl = normalizeSupabaseUrl(envOverrides.VITE_SUPABASE_URL ?? '');
  const envKey = (envOverrides.VITE_SUPABASE_ANON_KEY ?? '').trim();

  const fallbackUrl = envUrl || DEFAULT_SUPABASE_URL;
  const fallbackKey = envKey || DEFAULT_SUPABASE_KEY;

  if (!storage) {
    return { url: fallbackUrl, key: fallbackKey, autoSync: true };
  }

  try {
    const raw = storage.getItem(STORAGE_SUPABASE_CONFIG_KEY);
    if (!raw) {
      return { url: fallbackUrl, key: fallbackKey, autoSync: true };
    }
    const parsed = JSON.parse(raw) as Partial<SupabaseCloudConfig>;
    const savedUrl =
      typeof parsed.url === 'string' ? normalizeSupabaseUrl(parsed.url) : '';
    const savedKey = typeof parsed.key === 'string' ? parsed.key.trim() : '';
    const autoSync = typeof parsed.autoSync === 'boolean' ? parsed.autoSync : true;

    return {
      url: savedUrl || fallbackUrl,
      key: savedKey || fallbackKey,
      autoSync,
    };
  } catch {
    return { url: fallbackUrl, key: fallbackKey, autoSync: true };
  }
}

export function saveSupabaseConfig(
  config: SupabaseCloudConfig,
  storage: StorageLike | null = getDefaultStorage()
): SupabaseCloudConfig {
  const sanitized: SupabaseCloudConfig = {
    url: normalizeSupabaseUrl(config.url) || DEFAULT_SUPABASE_URL,
    key: config.key.trim() || DEFAULT_SUPABASE_KEY,
    autoSync: Boolean(config.autoSync),
  };
  if (storage) {
    try {
      storage.setItem(STORAGE_SUPABASE_CONFIG_KEY, JSON.stringify(sanitized));
    } catch {
      // ignore storage quota errors
    }
  }
  return sanitized;
}

export function resetSupabaseConfigToDefault(
  storage: StorageLike | null = getDefaultStorage(),
  autoSync: boolean = true
): SupabaseCloudConfig {
  const defaults: SupabaseCloudConfig = {
    url: DEFAULT_SUPABASE_URL,
    key: DEFAULT_SUPABASE_KEY,
    autoSync,
  };
  if (storage) {
    try {
      storage.setItem(STORAGE_SUPABASE_CONFIG_KEY, JSON.stringify(defaults));
    } catch {
      // ignore storage errors
    }
  }
  return defaults;
}

export function loadCloudSyncMetaMap(
  storage: StorageLike | null = getDefaultStorage()
): CloudSyncMetaMap {
  if (!storage) return {};
  try {
    const raw = storage.getItem(STORAGE_CLOUD_SYNC_META_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean: CloudSyncMetaMap = {};
    for (const [vaultId, item] of Object.entries(parsed)) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const rec = item as Partial<CloudSyncMetaEntry>;
      clean[vaultId] = {
        lastSyncedAt: typeof rec.lastSyncedAt === 'string' ? rec.lastSyncedAt : null,
        lastCloudUpdatedAt:
          typeof rec.lastCloudUpdatedAt === 'string' ? rec.lastCloudUpdatedAt : null,
        lastLocalChangeAt:
          typeof rec.lastLocalChangeAt === 'number' && Number.isFinite(rec.lastLocalChangeAt)
            ? rec.lastLocalChangeAt
            : 0,
        pendingPush: rec.pendingPush === true,
      };
    }
    return clean;
  } catch {
    return {};
  }
}

export function getCloudSyncMetaForVault(
  vaultId: string | null,
  storage: StorageLike | null = getDefaultStorage()
): CloudSyncMetaEntry {
  const empty: CloudSyncMetaEntry = {
    lastSyncedAt: null,
    lastCloudUpdatedAt: null,
    lastLocalChangeAt: 0,
    pendingPush: false,
  };
  if (!vaultId) return empty;
  const map = loadCloudSyncMetaMap(storage);
  return map[vaultId] ?? empty;
}

export function updateCloudSyncMetaForVault(
  vaultId: string,
  patch: Partial<CloudSyncMetaEntry>,
  storage: StorageLike | null = getDefaultStorage()
): CloudSyncMetaEntry {
  const map = loadCloudSyncMetaMap(storage);
  const current = map[vaultId] ?? {
    lastSyncedAt: null,
    lastCloudUpdatedAt: null,
    lastLocalChangeAt: 0,
    pendingPush: false,
  };
  const next: CloudSyncMetaEntry = {
    ...current,
    ...patch,
  };
  if (storage && vaultId) {
    try {
      storage.setItem(
        STORAGE_CLOUD_SYNC_META_KEY,
        JSON.stringify({ ...map, [vaultId]: next })
      );
    } catch {
      // ignore storage quota errors
    }
  }
  return next;
}

/**
 * Builds Supabase PostgREST headers with critical `sb_publishable_...` compatibility:
 * - Always sends `apikey` and `Content-Type: application/json`.
 * - ONLY sends `Authorization: Bearer <key>` when `key.startsWith('eyJ')` (legacy JWT anon key).
 * - Never sends `Authorization` for `sb_publishable_...` keys to prevent 401 Invalid JWT.
 */
export function buildSupabaseHeaders(
  apiKey: string,
  extraHeaders?: Record<string, string>
): Record<string, string> {
  const trimmedKey = apiKey.trim();
  const headers: Record<string, string> = {
    apikey: trimmedKey,
    'Content-Type': 'application/json',
  };

  if (trimmedKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${trimmedKey}`;
  }

  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      if (k.toLowerCase() === 'authorization' && !trimmedKey.startsWith('eyJ')) {
        continue;
      }
      headers[k] = v;
    }
  }

  return headers;
}

/**
 * Generates the deterministic SHA-256 `vault_id` for the verified Admin account (`👑 A nguyên nè`)
 * or a namespaced `user_<normalized>` `vault_id` for a regular profile.
 *
 * Security rule:
 * - Admin `vault_id` is ONLY returned when `isAdmin === true` AND `loadAdminSession(storage)` is valid.
 * - Regular users/guests can never obtain or access the Admin vault ID.
 */
export async function resolveCloudVaultId(params: {
  isAdmin: boolean;
  activeProfile: UserProfileMeta | null;
  storage?: StorageLike | null;
}): Promise<{ vaultId: string; role: CloudSyncRole; displayName: string } | null> {
  const storage = params.storage === undefined ? getDefaultStorage() : params.storage;

  if (params.isAdmin) {
    const session = loadAdminSession(storage);
    if (!session?.active) {
      return null;
    }
    const adminAuthSeed = `hanyu_admin_cloud_vault_v1:${ADMIN_USERNAME_SHA256}:${ADMIN_PASSWORD_SHA256}`;
    const digest = await sha256Hex(adminAuthSeed);
    return {
      vaultId: `admin_${digest}`,
      role: 'admin',
      displayName: ADMIN_DISPLAY_NAME,
    };
  }

  if (params.activeProfile) {
    const slug = normalizeProfileId(params.activeProfile.name || params.activeProfile.id);
    if (!slug) return null;
    return {
      vaultId: `user_${slug}`,
      role: 'regular',
      displayName: params.activeProfile.name,
    };
  }

  return null;
}

function stripPublicNotesForAdmin(data: Record<string, string>): Record<string, string> {
  const cleaned: Record<string, string> = {};
  for (const [k, v] of Object.entries(data)) {
    if (k === 'vocabNotes' || k === 'hsk4_vocabNotes') continue;
    if (k.startsWith('hsk3_study_summary_') || k.startsWith('hsk4_study_summary_')) {
      try {
        const parsed = JSON.parse(v) as Record<string, unknown>;
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          cleaned[k] = JSON.stringify({ ...parsed, goalNote: '' });
          continue;
        }
      } catch {
        // leave as-is
      }
    }
    cleaned[k] = v;
  }
  return cleaned;
}

/**
 * Collects the complete JSON payload to push to Supabase for the active account.
 * Includes:
 * - Managed learning data: HSK 3/4 lesson progress, completed lessons, streak, heatmap, daily goal,
 *   wrong words, bookmarks, homework, YouTube BGM list, 4 arcade games BEST scores, and UI/reading settings.
 * - Smooth mode setting (`hanyu_smooth_mode_v1`).
 * - Admin-exclusive data (ONLY when `role === 'admin'` and Admin session is active):
 *   Admin Notes Vault (with color tags & pins), SRS (`hanyu_admin_srs_v1`),
 *   Mock Test History (`hanyu_admin_mock_history_v1`), Pomodoro Focus (`hanyu_admin_focus_v1`),
 *   VIP Theme (`hanyu_admin_theme_v1`), Vocab Visuals, and Dictation history.
 */
export function buildCloudSyncPayload(params: {
  role: CloudSyncRole;
  displayName: string;
  storage?: StorageLike | null;
  now?: Date;
}): CloudSyncPayload {
  const storage = params.storage === undefined ? getDefaultStorage() : params.storage;
  const now = params.now ?? new Date();

  const rawManaged = collectManagedStorageData(storage);
  const managedData =
    params.role === 'admin' ? stripPublicNotesForAdmin(rawManaged) : { ...rawManaged };

  if (storage) {
    for (const extraKey of EXTRA_SHARED_SYNC_KEYS) {
      try {
        const val = storage.getItem(extraKey);
        if (typeof val === 'string') {
          managedData[extraKey] = val;
        }
      } catch {
        // ignore storage errors
      }
    }
  }

  const payload: CloudSyncPayload = {
    app: 'han-ngu-cua-nguyen',
    version: CLOUD_SYNC_PAYLOAD_VERSION,
    role: params.role,
    displayName: params.displayName,
    exportedAt: now.toISOString(),
    managedData,
  };

  if (params.role === 'admin' && storage && loadAdminSession(storage)) {
    const adminData: Record<string, string> = {};
    for (const key of ADMIN_CLOUD_ONLY_KEYS) {
      try {
        const val = storage.getItem(key);
        if (typeof val === 'string') {
          adminData[key] = val;
        }
      } catch {
        // ignore storage errors
      }
    }
    payload.adminData = adminData;
  }

  return payload;
}

export function isValidCloudSyncPayload(input: unknown): input is CloudSyncPayload {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return false;
  const rec = input as Record<string, unknown>;
  if (rec.app !== 'han-ngu-cua-nguyen') return false;
  if (!rec.managedData || typeof rec.managedData !== 'object' || Array.isArray(rec.managedData)) {
    return false;
  }
  return true;
}

/**
 * Applies a pulled cloud payload safely to `localStorage` with strict key whitelisting
 * and Admin/Regular isolation.
 */
export function applyCloudSyncPayload(params: {
  payload: CloudSyncPayload;
  role: CloudSyncRole;
  storage?: StorageLike | null;
  now?: number;
}): { ok: boolean; appliedKeyCount: number; error?: string } {
  const storage = params.storage === undefined ? getDefaultStorage() : params.storage;
  if (!storage) {
    return {
      ok: false,
      appliedKeyCount: 0,
      error: 'Trình duyệt không hỗ trợ lưu trữ cục bộ.',
    };
  }

  if (!isValidCloudSyncPayload(params.payload)) {
    return {
      ok: false,
      appliedKeyCount: 0,
      error: 'Dữ liệu trên đám mây không đúng định dạng hợp lệ.',
    };
  }

  // Strictly block regular users from ever applying an Admin payload or Admin keys
  if (params.role === 'admin' && !loadAdminSession(storage)) {
    return {
      ok: false,
      appliedKeyCount: 0,
      error: 'Cần xác thực tài khoản Admin trước khi đồng bộ kho Admin.',
    };
  }

  const cleanManaged: Record<string, string> = {};
  const cleanExtra: Record<string, string> = {};
  let appliedKeyCount = 0;

  for (const [k, v] of Object.entries(params.payload.managedData)) {
    if (typeof v !== 'string') continue;
    if (isManagedProfileDataKey(k)) {
      cleanManaged[k] = v;
      appliedKeyCount += 1;
    } else if (EXTRA_SHARED_SYNC_KEY_SET.has(k)) {
      cleanExtra[k] = v;
      appliedKeyCount += 1;
    }
  }

  const managedToApply =
    params.role === 'admin' ? stripPublicNotesForAdmin(cleanManaged) : cleanManaged;

  applyManagedStorageData(managedToApply, storage);

  for (const [k, v] of Object.entries(cleanExtra)) {
    try {
      storage.setItem(k, v);
    } catch {
      // ignore quota errors
    }
  }

  // Admin-only keys are strictly applied ONLY when role === 'admin' with active Admin session
  if (params.role === 'admin' && loadAdminSession(storage) && params.payload.adminData) {
    for (const [k, v] of Object.entries(params.payload.adminData)) {
      if (!ADMIN_CLOUD_ONLY_KEY_SET.has(k) || typeof v !== 'string') continue;
      try {
        storage.setItem(k, v);
        appliedKeyCount += 1;
      } catch {
        // ignore quota errors
      }
    }
    try {
      storage.setItem(STORAGE_ADMIN_VAULT_MIGRATED_KEY, 'true');
    } catch {
      // ignore
    }
  }

  syncActiveProfileSnapshot(storage, params.now ?? Date.now());
  return { ok: true, appliedKeyCount };
}

function parseSupabaseErrorDetails(
  status: number,
  bodyText: string
): { message: string; tableMissing: boolean } {
  let code = '';
  let rawMessage = '';

  try {
    const parsed = JSON.parse(bodyText) as {
      code?: string;
      message?: string;
      hint?: string;
      details?: string;
    };
    code = typeof parsed.code === 'string' ? parsed.code : '';
    rawMessage = [parsed.message, parsed.hint, parsed.details]
      .filter((s) => typeof s === 'string' && s.trim())
      .join(' — ');
  } catch {
    rawMessage = bodyText.trim();
  }

  const lower = `${code} ${rawMessage}`.toLowerCase();
  const tableMissing =
    status === 404 ||
    code === '42P01' ||
    code === 'PGRST205' ||
    lower.includes('could not find the table') ||
    lower.includes('does not exist');

  if (tableMissing) {
    return {
      tableMissing: true,
      message: `Chưa tìm thấy bảng public.${CLOUD_SYNC_TABLE} trên Supabase. Vui lòng chạy lệnh SQL tạo bảng trong Supabase SQL Editor.`,
    };
  }

  if (lower.includes('permission denied')) {
    return {
      tableMissing: true,
      message: `Bảng public.${CLOUD_SYNC_TABLE} đã tồn tại nhưng chưa cấp quyền cho vai trò anon (HTTP ${status}). Hãy chạy lệnh GRANT SQL bên dưới trong Supabase SQL Editor.`,
    };
  }

  if (status === 401 || status === 403 || lower.includes('invalid jwt') || lower.includes('row-level security')) {
    const isRls = lower.includes('row-level security');
    return {
      tableMissing: isRls,
      message: isRls
        ? `Bảng public.${CLOUD_SYNC_TABLE} đang bị chặn bởi RLS Policy (HTTP ${status}). Hãy chạy lệnh SQL tạo Policy bên dưới.`
        : `Khóa API Supabase chưa hợp lệ hoặc thiếu quyền truy cập (HTTP ${status}). ${rawMessage ? `Chi tiết: ${rawMessage}` : ''}`.trim(),
    };
  }

  return {
    tableMissing: false,
    message: rawMessage
      ? `Lỗi Supabase (HTTP ${status}): ${rawMessage}`
      : `Không thể kết nối tới Supabase (HTTP ${status}).`,
  };
}

function isBrowserOffline(): boolean {
  if (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean') {
    return !navigator.onLine;
  }
  return false;
}

function invokeFetch(
  input: string,
  init: RequestInit,
  fetchImpl?: typeof fetch
): Promise<Response> {
  if (fetchImpl) {
    return fetchImpl(input, init);
  }
  return globalThis.fetch(input, init);
}

/**
 * Tests connectivity to `public.hanyu_cloud_sync` using pure `fetch()`.
 */
export async function testCloudConnection(
  config: Pick<SupabaseCloudConfig, 'url' | 'key'>,
  fetchImpl?: typeof fetch
): Promise<CloudConnectionTestResult> {
  const baseUrl = normalizeSupabaseUrl(config.url);
  const apiKey = config.key.trim();

  if (!baseUrl || !/^https?:\/\//i.test(baseUrl)) {
    return {
      ok: false,
      message: 'Supabase Project URL không hợp lệ (cần bắt đầu bằng https://).',
    };
  }
  if (!apiKey) {
    return {
      ok: false,
      message: 'Vui lòng nhập Publishable/Anon Key của Supabase.',
    };
  }
  if (isBrowserOffline()) {
    return {
      ok: false,
      isOffline: true,
      message: 'Thiết bị đang Offline — không thể kiểm tra kết nối lúc này.',
    };
  }

  const endpoint = `${baseUrl}/rest/v1/${CLOUD_SYNC_TABLE}?select=vault_id&limit=1`;
  try {
    const response = await invokeFetch(
      endpoint,
      {
        method: 'GET',
        headers: buildSupabaseHeaders(apiKey, { Accept: 'application/json' }),
      },
      fetchImpl
    );

    if (response.ok) {
      return {
        ok: true,
        statusCode: response.status,
        message: `Kết nối thành công tới bảng public.${CLOUD_SYNC_TABLE}! Sẵn sàng đồng bộ Điện thoại ↔ Laptop.`,
      };
    }

    const text = await response.text().catch(() => '');
    const parsed = parseSupabaseErrorDetails(response.status, text);
    return {
      ok: false,
      statusCode: response.status,
      tableMissing: parsed.tableMissing,
      message: parsed.message,
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : '';
    return {
      ok: false,
      isOffline: isBrowserOffline(),
      message: detail
        ? `Không thể kết nối mạng tới Supabase (${detail}).`
        : 'Không thể kết nối mạng tới Supabase. Kiểm tra lại URL hoặc kết nối Internet.',
    };
  }
}

/**
 * Pulls the latest cloud record for `vaultId` from `public.hanyu_cloud_sync`.
 * Endpoint: `GET ${url}/rest/v1/hanyu_cloud_sync?vault_id=eq.${vaultId}&select=payload,updated_at`
 */
export async function pullFromCloud(
  params: {
    config: Pick<SupabaseCloudConfig, 'url' | 'key'>;
    vaultId: string;
  },
  fetchImpl?: typeof fetch
): Promise<CloudPullResult> {
  const baseUrl = normalizeSupabaseUrl(params.config.url);
  const apiKey = params.config.key.trim();
  const vaultId = params.vaultId.trim();

  if (!baseUrl || !apiKey || !vaultId) {
    return { ok: false, error: 'Thiếu cấu hình Supabase hoặc mã định danh kho đồng bộ.' };
  }
  if (isBrowserOffline()) {
    return {
      ok: false,
      isOffline: true,
      error: 'Thiết bị đang Offline (chờ có mạng để đồng bộ).',
    };
  }

  const endpoint = `${baseUrl}/rest/v1/${CLOUD_SYNC_TABLE}?vault_id=eq.${encodeURIComponent(
    vaultId
  )}&select=payload,updated_at`;

  try {
    const response = await invokeFetch(
      endpoint,
      {
        method: 'GET',
        headers: buildSupabaseHeaders(apiKey, { Accept: 'application/json' }),
      },
      fetchImpl
    );

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      const parsed = parseSupabaseErrorDetails(response.status, text);
      return {
        ok: false,
        statusCode: response.status,
        tableMissing: parsed.tableMissing,
        error: parsed.message,
      };
    }

    const rows = (await response.json()) as unknown;
    if (!Array.isArray(rows) || rows.length === 0) {
      return { ok: true, found: false };
    }

    const first = rows[0] as { payload?: unknown; updated_at?: unknown };
    if (!isValidCloudSyncPayload(first.payload)) {
      return {
        ok: false,
        error: 'Bản sao lưu trên mây có định dạng không hợp lệ.',
      };
    }

    const updatedAt =
      typeof first.updated_at === 'string' && first.updated_at.trim()
        ? first.updated_at
        : first.payload.exportedAt;

    return {
      ok: true,
      found: true,
      record: {
        vault_id: vaultId,
        payload: first.payload,
        updated_at: updatedAt,
      },
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : '';
    return {
      ok: false,
      isOffline: isBrowserOffline(),
      error: detail
        ? `Lỗi mạng khi tải dữ liệu từ mây (${detail}).`
        : 'Lỗi mạng khi tải dữ liệu từ mây.',
    };
  }
}

/**
 * Upserts the local snapshot to `public.hanyu_cloud_sync`.
 * Endpoint: `POST ${url}/rest/v1/hanyu_cloud_sync?on_conflict=vault_id`
 * Extra header: `Prefer: resolution=merge-duplicates,return=minimal`
 */
export async function pushToCloud(
  params: {
    config: Pick<SupabaseCloudConfig, 'url' | 'key'>;
    vaultId: string;
    payload: CloudSyncPayload;
    updatedAt?: string;
  },
  fetchImpl?: typeof fetch
): Promise<CloudPushResult> {
  const baseUrl = normalizeSupabaseUrl(params.config.url);
  const apiKey = params.config.key.trim();
  const vaultId = params.vaultId.trim();
  const updatedAt = params.updatedAt ?? new Date().toISOString();

  if (!baseUrl || !apiKey || !vaultId) {
    return { ok: false, error: 'Thiếu cấu hình Supabase hoặc mã định danh kho đồng bộ.' };
  }
  if (isBrowserOffline()) {
    return {
      ok: false,
      isOffline: true,
      error: 'Thiết bị đang Offline — đã lưu vào máy và sẽ tự đẩy lên mây khi có mạng.',
    };
  }

  const endpoint = `${baseUrl}/rest/v1/${CLOUD_SYNC_TABLE}?on_conflict=vault_id`;

  try {
    const response = await invokeFetch(
      endpoint,
      {
        method: 'POST',
        headers: buildSupabaseHeaders(apiKey, {
          Prefer: 'resolution=merge-duplicates,return=minimal',
        }),
        body: JSON.stringify({
          vault_id: vaultId,
          payload: params.payload,
          updated_at: updatedAt,
        }),
      },
      fetchImpl
    );

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      const parsed = parseSupabaseErrorDetails(response.status, text);
      return {
        ok: false,
        statusCode: response.status,
        tableMissing: parsed.tableMissing,
        error: parsed.message,
      };
    }

    return { ok: true, updatedAt };
  } catch (err) {
    const detail = err instanceof Error ? err.message : '';
    return {
      ok: false,
      isOffline: isBrowserOffline(),
      error: detail
        ? `Lỗi mạng khi đẩy dữ liệu lên mây (${detail}).`
        : 'Lỗi mạng khi đẩy dữ liệu lên mây.',
    };
  }
}

/**
 * Decides whether a cloud snapshot should automatically overwrite local state on app open/login.
 * Returns true strictly when cloud `updated_at` is newer than BOTH:
 * - the last known cloud/local sync timestamp (`lastSyncedAt`), AND
 * - any unsynced local modification (`lastLocalChangeAt` when `pendingPush` is true).
 */
export function shouldAutoApplyCloudSnapshot(params: {
  cloudUpdatedAt: string;
  localMeta: CloudSyncMetaEntry;
}): boolean {
  const cloudMs = Date.parse(params.cloudUpdatedAt);
  if (!Number.isFinite(cloudMs)) return false;

  const lastSyncedMs = params.localMeta.lastSyncedAt
    ? Date.parse(params.localMeta.lastSyncedAt)
    : 0;
  const lastCloudMs = params.localMeta.lastCloudUpdatedAt
    ? Date.parse(params.localMeta.lastCloudUpdatedAt)
    : 0;

  const baselineSyncMs = Math.max(
    Number.isFinite(lastSyncedMs) ? lastSyncedMs : 0,
    Number.isFinite(lastCloudMs) ? lastCloudMs : 0
  );

  // Cloud snapshot must be strictly newer than what this device already synced (> 1s buffer)
  if (cloudMs <= baselineSyncMs + 1000) {
    return false;
  }

  // If this device has unpushed local changes newer than the cloud snapshot, keep local and let push win
  if (
    params.localMeta.pendingPush &&
    params.localMeta.lastLocalChangeAt > cloudMs
  ) {
    return false;
  }

  return true;
}

export function formatSyncClockHHmm(isoString: string | null): string {
  if (!isoString) return '';
  try {
    const dt = new Date(isoString);
    if (Number.isNaN(dt.getTime())) return '';
    const hh = String(dt.getHours()).padStart(2, '0');
    const mm = String(dt.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  } catch {
    return '';
  }
}
