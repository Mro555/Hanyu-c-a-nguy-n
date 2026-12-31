/**
 * Per-Account Isolated LocalStorage Vault System ("汉语 của Nguyên").
 *
 * Guarantees 100% data separation across user profiles stored on the device:
 * - Lesson progress (liquid water % furthest slide + last slide in HSK 3 & HSK 4)
 * - Completed lessons lists (HSK 3 & HSK 4)
 * - Personal vocabulary notes & study summary notes/checklists
 * - Daily study log, streak, streak freeze, daily goal, & heatmap data
 * - Bookmarks, Flashcard wrong words (`wrongCount`), & mini-game best scores
 * - Homework progress & scores (HSK 3 & HSK 4)
 * - Personal settings (click sound type, YouTube BGM favorites & settings, font size, Dark/Light mode)
 *
 * Also supports automatic first-time migration of existing guest data,
 * instant 1-click account switching, F5 auto-login via `active_user_profile`,
 * and portable `.json` backup export/import.
 */

import {
  ADMIN_DISPLAY_NAME,
  ADMIN_IMPERSONATION_ERROR_MSG,
  ADMIN_PROFILE_VAULT_ID,
  clearAdminSession,
  isReservedAdminUsername,
  loadAdminSession,
} from './adminAuthVault';

export const STORAGE_ACTIVE_USER_PROFILE_KEY = 'active_user_profile';
export const STORAGE_USER_PROFILES_INDEX_KEY = 'chinese_nguyen_profiles_index_v1';
export const PROFILE_VAULT_KEY_PREFIX = 'chinese_nguyen_profile_vault_v1_';

export const BACKUP_APP_ID = 'han-ngu-cua-nguyen';
export const BACKUP_FORMAT_VERSION = 1;

export interface StorageLike {
  readonly length: number;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
}

export interface UserProfileMeta {
  id: string;
  name: string;
  createdAt: number;
  lastActiveAt: number;
}

export interface UserProfileVault {
  version: number;
  profileId: string;
  displayName: string;
  updatedAt: number;
  data: Record<string, string>;
}

export interface ProfileBackupPayload {
  app: string;
  formatVersion: number;
  exportedAt: string;
  profile: {
    id: string;
    name: string;
  } | null;
  data: Record<string, string>;
}

export interface ProfileSwitchResult {
  ok: boolean;
  profile?: UserProfileMeta;
  migratedGuestData?: boolean;
  isNewProfile?: boolean;
  error?: string;
}

export interface ProfileImportResult {
  ok: boolean;
  profile?: UserProfileMeta | null;
  restoredKeyCount?: number;
  error?: string;
}

/**
 * Exhaustive list of all user-scoped localStorage keys across the application.
 */
export const MANAGED_PROFILE_EXACT_KEYS: readonly string[] = [
  // Curriculum, last lesson, & granular slide/liquid progress (HSK 3 & HSK 4)
  'nhattam_active_curriculum_v1',
  'nhattam_hsk3_last_lesson_v1',
  'nhattam_hsk3_slide_progress_v1',
  'hsk3_lesson_furthest_slide_v1',
  'hsk4_last_lesson_v1',
  'hsk4_slide_progress_v1',
  'hsk4_lesson_furthest_slide_v1',

  // Completed lessons
  'hsk3_completed_lessons_v1',
  'hsk4_completed_lessons_v1',

  // Notes, bookmarks, & custom AI lessons
  'vocabNotes',
  'hsk4_vocabNotes',
  'nhattam_hsk3_bookmarks_v1',
  'hsk4_nhattam_bookmarks_v1',
  'nhattam_hsk3_custom_lessons_v1',
  'hsk4_nhattam_custom_lessons_v1',

  // Daily study log, streak, heatmap, daily goal, & wrong words
  'chinese_nguyen_daily_study_v1',
  'chinese_nguyen_daily_goal_v1',
  'chinese_nguyen_wrong_words_v1',

  // Homework scores & progress (HSK 3 & HSK 4)
  'nhattam_hsk3_homework_progress_v1',
  'hsk4_nhattam_homework_progress_v1',

  // Flashcard grammar bookmarks, mini-game best scores, & coin/skin wallet
  'hsk3_saved_grammar_cloze_v1',
  'hsk3_match_best_ms_v1',
  'hsk3_gate_smash_best_v1',
  'hanyu_coins_skins_v1',
  'hsk3_desert_best_score_v1',
  'hanyu_aviator_best_distance_v1',
  'hanyu_game_lantern_best',
  'hanyu_game_drift_best',
  'hanyu_game_meteor_best',
  'hanyu_arcade_lives_v1',
  'nguyen_hsk_roleplay_v1',

  // Personal UI, reading, sound, & YouTube/MP3 BGM settings
  'click_sound_type',
  'water_drop_sound_enabled',
  'bgm_volume',
  'bgm_loop_mode',
  'bgm_track_id',
  'bgm_source_mode',
  'bgm_youtube_favorites',
  'bgm_youtube_active_id',
  'slideFontSize',
  'hsk3_theme_mode_v1',
  'hsk3_slide_view_mode_v1',
  'hsk3_reading_settings_v1',
  'prismCursorEnabled',
  'prismCursorMode',
  'hanyu_auto_pronounce_v1',
  'hanyu_autoscroll_lead_v1',
  'hanyu_touch_fx_mode',
  'hanyu_haptic_enabled',
  'hanyu_card_3d_fx_enabled',
] as const;

export const MANAGED_PROFILE_KEY_PREFIXES: readonly string[] = [
  'hsk3_study_summary_',
  'hsk4_study_summary_',
] as const;

const MANAGED_EXACT_KEY_SET = new Set<string>(MANAGED_PROFILE_EXACT_KEYS);

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function isManagedProfileDataKey(key: string): boolean {
  if (!key) return false;
  if (MANAGED_EXACT_KEY_SET.has(key)) return true;
  return MANAGED_PROFILE_KEY_PREFIXES.some((prefix) => key.startsWith(prefix));
}

export function getProfileVaultStorageKey(profileId: string): string {
  return `${PROFILE_VAULT_KEY_PREFIX}${profileId}`;
}

/**
 * Normalizes a human display name (Vietnamese, Latin, or Chinese) into a stable,
 * collision-resistant storage key identifier.
 */
export function normalizeProfileId(rawName: string): string {
  const trimmed = rawName.trim().normalize('NFC');
  if (!trimmed) return '';

  const vietnameseFolded = trimmed
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  const asciiSlug = vietnameseFolded
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  if (asciiSlug.length > 0) {
    return asciiSlug;
  }

  // Fallback for pure CJK / non-Latin names (e.g. "小明")
  const codeSlug = Array.from(trimmed)
    .filter((ch) => !/\s/.test(ch))
    .slice(0, 12)
    .map((ch) => `u${(ch.codePointAt(0) ?? 0).toString(16)}`)
    .join('-');

  return codeSlug;
}

export function sanitizeDisplayName(rawName: string): string {
  return rawName.trim().replace(/\s+/g, ' ').slice(0, 32);
}

/**
 * Reads all managed application keys currently live in localStorage.
 */
export function collectManagedStorageData(
  storage: StorageLike | null = getDefaultStorage()
): Record<string, string> {
  if (!storage) return {};
  const snapshot: Record<string, string> = {};
  try {
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (!k || !isManagedProfileDataKey(k)) continue;
      const val = storage.getItem(k);
      if (typeof val === 'string') {
        snapshot[k] = val;
      }
    }
  } catch {
    // ignore storage access errors
  }
  return snapshot;
}

/**
 * Removes every managed application key from live localStorage without touching
 * profile vaults or the profile index.
 */
export function clearManagedStorageData(
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k && isManagedProfileDataKey(k)) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      storage.removeItem(k);
    }
  } catch {
    // ignore storage errors
  }
}

/**
 * Replaces all live managed localStorage keys with the supplied profile data map.
 */
export function applyManagedStorageData(
  data: Record<string, string>,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  clearManagedStorageData(storage);
  try {
    for (const [k, v] of Object.entries(data)) {
      if (!isManagedProfileDataKey(k) || typeof v !== 'string') continue;
      storage.setItem(k, v);
    }
  } catch {
    // ignore storage quota errors
  }
}

export function loadProfilesIndex(
  storage: StorageLike | null = getDefaultStorage()
): UserProfileMeta[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_USER_PROFILES_INDEX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const clean: UserProfileMeta[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Partial<UserProfileMeta>;
      const id = typeof rec.id === 'string' ? rec.id.trim() : '';
      const name = typeof rec.name === 'string' ? sanitizeDisplayName(rec.name) : '';
      if (!id || !name || seen.has(id)) continue;
      seen.add(id);
      clean.push({
        id,
        name,
        createdAt: typeof rec.createdAt === 'number' && Number.isFinite(rec.createdAt) ? rec.createdAt : Date.now(),
        lastActiveAt: typeof rec.lastActiveAt === 'number' && Number.isFinite(rec.lastActiveAt) ? rec.lastActiveAt : Date.now(),
      });
    }
    return clean.sort((a, b) => b.lastActiveAt - a.lastActiveAt);
  } catch {
    return [];
  }
}

export function saveProfilesIndex(
  profiles: UserProfileMeta[],
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_USER_PROFILES_INDEX_KEY, JSON.stringify(profiles));
  } catch {
    // ignore storage quota errors
  }
}

export function loadProfileVault(
  profileId: string,
  storage: StorageLike | null = getDefaultStorage()
): UserProfileVault | null {
  if (!storage || !profileId) return null;
  try {
    const raw = storage.getItem(getProfileVaultStorageKey(profileId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserProfileVault>;
    if (!parsed || typeof parsed !== 'object' || !parsed.data || typeof parsed.data !== 'object') {
      return null;
    }
    const cleanData: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed.data as Record<string, unknown>)) {
      if (isManagedProfileDataKey(k) && typeof v === 'string') {
        cleanData[k] = v;
      }
    }
    return {
      version: typeof parsed.version === 'number' ? parsed.version : 1,
      profileId: typeof parsed.profileId === 'string' ? parsed.profileId : profileId,
      displayName: typeof parsed.displayName === 'string' ? parsed.displayName : profileId,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      data: cleanData,
    };
  } catch {
    return null;
  }
}

export function saveProfileVault(
  vault: UserProfileVault,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage || !vault.profileId) return;
  try {
    storage.setItem(getProfileVaultStorageKey(vault.profileId), JSON.stringify(vault));
  } catch {
    // ignore storage quota errors
  }
}

export function getActiveProfileId(
  storage: StorageLike | null = getDefaultStorage()
): string | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(STORAGE_ACTIVE_USER_PROFILE_KEY);
    return raw && raw.trim() ? raw.trim() : null;
  } catch {
    return null;
  }
}

export function getActiveProfileMeta(
  storage: StorageLike | null = getDefaultStorage()
): UserProfileMeta | null {
  const activeId = getActiveProfileId(storage);
  if (!activeId) return null;
  const profiles = loadProfilesIndex(storage);
  const found = profiles.find((p) => p.id === activeId);
  if (found) return found;
  const vault = loadProfileVault(activeId, storage);
  if (vault) {
    return {
      id: vault.profileId,
      name: vault.displayName,
      createdAt: vault.updatedAt,
      lastActiveAt: vault.updatedAt,
    };
  }
  return null;
}

function stripNoteKeysFromData(data: Record<string, string>): Record<string, string> {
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
        // keep as-is if non-JSON
      }
    }
    cleaned[k] = v;
  }
  return cleaned;
}

/**
 * Persists the currently active live localStorage data into the active profile's vault
 * (or Admin's isolated non-note vault when an Admin session is active).
 */
export function syncActiveProfileSnapshot(
  storage: StorageLike | null = getDefaultStorage(),
  now: number = Date.now()
): boolean {
  if (!storage) return false;
  if (loadAdminSession(storage)) {
    const data = stripNoteKeysFromData(collectManagedStorageData(storage));
    saveProfileVault(
      {
        version: 1,
        profileId: ADMIN_PROFILE_VAULT_ID,
        displayName: ADMIN_DISPLAY_NAME,
        updatedAt: now,
        data,
      },
      storage
    );
    return true;
  }
  const active = getActiveProfileMeta(storage);
  if (!active) return false;
  const data = collectManagedStorageData(storage);
  saveProfileVault(
    {
      version: 1,
      profileId: active.id,
      displayName: active.name,
      updatedAt: now,
      data,
    },
    storage
  );
  return true;
}

/**
 * Switches live non-note learning storage to Admin's isolated vault after SHA-256 auth succeeds.
 * Flushes any outgoing regular profile first so regular user data is never lost.
 */
export function activateAdminProfileStorage(
  storage: StorageLike | null = getDefaultStorage(),
  now: number = Date.now()
): void {
  if (!storage) return;
  const currentActiveId = getActiveProfileId(storage);
  if (currentActiveId) {
    const existingProfiles = loadProfilesIndex(storage);
    const outgoingMeta = existingProfiles.find((p) => p.id === currentActiveId);
    const liveData = collectManagedStorageData(storage);
    saveProfileVault(
      {
        version: 1,
        profileId: currentActiveId,
        displayName: outgoingMeta?.name ?? currentActiveId,
        updatedAt: now,
        data: liveData,
      },
      storage
    );
  }

  const adminVault = loadProfileVault(ADMIN_PROFILE_VAULT_ID, storage);
  if (adminVault) {
    applyManagedStorageData(stripNoteKeysFromData(adminVault.data), storage);
  } else if (!currentActiveId) {
    // First-time Admin login from Guest mode: carry over non-note progress/settings
    const carried = stripNoteKeysFromData(collectManagedStorageData(storage));
    applyManagedStorageData(carried, storage);
    saveProfileVault(
      {
        version: 1,
        profileId: ADMIN_PROFILE_VAULT_ID,
        displayName: ADMIN_DISPLAY_NAME,
        updatedAt: now,
        data: carried,
      },
      storage
    );
  } else {
    clearManagedStorageData(storage);
    saveProfileVault(
      {
        version: 1,
        profileId: ADMIN_PROFILE_VAULT_ID,
        displayName: ADMIN_DISPLAY_NAME,
        updatedAt: now,
        data: {},
      },
      storage
    );
  }
}

/**
 * Logs out of Admin mode cleanly: saves Admin's non-note progress to Admin's isolated vault,
 * clears live managed storage + Admin session, and restores the previous regular profile (if any)
 * or clean guest mode with zero Admin notes.
 */
export function deactivateAdminProfileStorage(
  storage: StorageLike | null = getDefaultStorage(),
  now: number = Date.now()
): UserProfileMeta | null {
  if (!storage) return null;
  const adminNonNoteData = stripNoteKeysFromData(collectManagedStorageData(storage));
  saveProfileVault(
    {
      version: 1,
      profileId: ADMIN_PROFILE_VAULT_ID,
      displayName: ADMIN_DISPLAY_NAME,
      updatedAt: now,
      data: adminNonNoteData,
    },
    storage
  );

  clearAdminSession(storage);
  clearManagedStorageData(storage);

  const regularProfile = getActiveProfileMeta(storage);
  if (regularProfile) {
    const regularVault = loadProfileVault(regularProfile.id, storage);
    if (regularVault) {
      applyManagedStorageData(regularVault.data, storage);
    }
    return regularProfile;
  }
  return null;
}

/**
 * Ensures on page boot (F5 / browser reopen) that if an Admin session OR `active_user_profile`
 * exists and has a saved vault, the live storage reflects that session cleanly.
 */
export function restoreActiveProfileOnBoot(
  storage: StorageLike | null = getDefaultStorage()
): UserProfileMeta | null {
  if (!storage) return null;
  if (loadAdminSession(storage)) {
    const adminVault = loadProfileVault(ADMIN_PROFILE_VAULT_ID, storage);
    const liveData = stripNoteKeysFromData(collectManagedStorageData(storage));
    if (adminVault && Object.keys(liveData).length === 0 && Object.keys(adminVault.data).length > 0) {
      applyManagedStorageData(stripNoteKeysFromData(adminVault.data), storage);
    } else {
      // Ensure no public note keys linger during an Admin session
      try {
        storage.removeItem('vocabNotes');
        storage.removeItem('hsk4_vocabNotes');
      } catch {
        // ignore
      }
      saveProfileVault(
        {
          version: 1,
          profileId: ADMIN_PROFILE_VAULT_ID,
          displayName: ADMIN_DISPLAY_NAME,
          updatedAt: Date.now(),
          data: liveData,
        },
        storage
      );
    }
    return getActiveProfileMeta(storage);
  }

  const active = getActiveProfileMeta(storage);
  if (!active) return null;
  const vault = loadProfileVault(active.id, storage);
  const liveData = collectManagedStorageData(storage);
  // If live storage is empty (e.g. cleared or out of sync) while vault has data, restore vault
  if (vault && Object.keys(liveData).length === 0 && Object.keys(vault.data).length > 0) {
    applyManagedStorageData(vault.data, storage);
  } else {
    // Keep vault aligned with live storage on boot
    saveProfileVault(
      {
        version: 1,
        profileId: active.id,
        displayName: active.name,
        updatedAt: Date.now(),
        data: liveData,
      },
      storage
    );
  }
  return active;
}

/**
 * Signs into or creates a regular profile by display name, guaranteeing 100% isolated data:
 * 0. Blocks Admin username impersonation (`A nguyên nè`, case/whitespace-insensitive).
 * 1. If Admin session or another profile is active, saves outgoing vault cleanly first.
 * 2. If switching from Guest mode for the very first time (no active profile & target is new
 *    & no existing profiles yet), auto-migrates all existing guest browser data into this profile!
 * 3. If switching to an existing profile, clears live managed keys and loads that profile's vault.
 * 4. If creating a brand-new profile (after another profile already exists), clears live managed
 *    keys so the new profile starts with a 100% clean, blank slate!
 */
export function signInOrSwitchProfile(
  rawName: string,
  storage: StorageLike | null = getDefaultStorage(),
  now: number = Date.now()
): ProfileSwitchResult {
  if (!storage) {
    return { ok: false, error: 'Trình duyệt không hỗ trợ lưu trữ cục bộ.' };
  }

  if (isReservedAdminUsername(rawName)) {
    return {
      ok: false,
      error: ADMIN_IMPERSONATION_ERROR_MSG,
    };
  }

  const displayName = sanitizeDisplayName(rawName);
  const profileId = normalizeProfileId(displayName);
  if (!displayName || !profileId) {
    return { ok: false, error: 'Vui lòng nhập tên tài khoản hợp lệ (ít nhất 1 ký tự).' };
  }

  // If currently signed in as Admin, flush Admin's non-note vault & end Admin session cleanly
  if (loadAdminSession(storage)) {
    deactivateAdminProfileStorage(storage, now);
  }

  const currentActiveId = getActiveProfileId(storage);
  const existingProfiles = loadProfilesIndex(storage);

  // 1. Flush outgoing active profile data into its vault before switching
  if (currentActiveId) {
    const outgoingMeta = existingProfiles.find((p) => p.id === currentActiveId);
    const liveData = collectManagedStorageData(storage);
    saveProfileVault(
      {
        version: 1,
        profileId: currentActiveId,
        displayName: outgoingMeta?.name ?? currentActiveId,
        updatedAt: now,
        data: liveData,
      },
      storage
    );

    // Same account: update displayName if casing/accents refined, keep live data untouched
    if (currentActiveId === profileId) {
      const updatedMeta: UserProfileMeta = {
        id: profileId,
        name: displayName,
        createdAt: outgoingMeta?.createdAt ?? now,
        lastActiveAt: now,
      };
      const nextIndex = [
        updatedMeta,
        ...existingProfiles.filter((p) => p.id !== profileId),
      ];
      saveProfilesIndex(nextIndex, storage);
      saveProfileVault(
        {
          version: 1,
          profileId,
          displayName,
          updatedAt: now,
          data: liveData,
        },
        storage
      );
      return {
        ok: true,
        profile: updatedMeta,
        migratedGuestData: false,
        isNewProfile: false,
      };
    }
  }

  const existingMeta = existingProfiles.find((p) => p.id === profileId);
  const existingVault = loadProfileVault(profileId, storage);

  // 2. Determine whether to auto-migrate existing guest data on first-ever profile creation
  const isFirstTimeGuestMigration =
    !currentActiveId && existingProfiles.length === 0 && !existingVault;

  let targetData: Record<string, string> = {};
  let migratedGuestData = false;
  let isNewProfile = false;

  if (existingVault) {
    targetData = existingVault.data;
    applyManagedStorageData(targetData, storage);
  } else if (isFirstTimeGuestMigration) {
    targetData = collectManagedStorageData(storage);
    migratedGuestData = Object.keys(targetData).length > 0;
    isNewProfile = true;
    // Live storage already holds guest data; persist it straight into the new profile's vault
  } else {
    // Brand-new profile created while switching from an existing profile (or subsequent guest):
    // Start 100% clean & empty!
    targetData = {};
    isNewProfile = true;
    clearManagedStorageData(storage);
  }

  const nextMeta: UserProfileMeta = {
    id: profileId,
    name: displayName,
    createdAt: existingMeta?.createdAt ?? now,
    lastActiveAt: now,
  };

  saveProfileVault(
    {
      version: 1,
      profileId,
      displayName,
      updatedAt: now,
      data: targetData,
    },
    storage
  );

  const nextIndex = [
    nextMeta,
    ...existingProfiles.filter((p) => p.id !== profileId),
  ];
  saveProfilesIndex(nextIndex, storage);
  try {
    storage.setItem(STORAGE_ACTIVE_USER_PROFILE_KEY, profileId);
  } catch {
    // ignore storage quota errors
  }

  return {
    ok: true,
    profile: nextMeta,
    migratedGuestData,
    isNewProfile,
  };
}

/**
 * Deletes a non-active profile from the device (and removes its vault).
 */
export function deleteSavedProfile(
  profileId: string,
  storage: StorageLike | null = getDefaultStorage()
): boolean {
  if (!storage || !profileId) return false;
  const activeId = getActiveProfileId(storage);
  if (activeId === profileId) return false; // Never silently wipe the currently active account

  const remaining = loadProfilesIndex(storage).filter((p) => p.id !== profileId);
  saveProfilesIndex(remaining, storage);
  try {
    storage.removeItem(getProfileVaultStorageKey(profileId));
  } catch {
    // ignore
  }
  return true;
}

/**
 * Builds a portable JSON backup object of the active account (or guest session).
 */
export function createProfileBackupPayload(
  storage: StorageLike | null = getDefaultStorage(),
  now: Date = new Date()
): ProfileBackupPayload {
  const active = getActiveProfileMeta(storage);
  if (active) {
    syncActiveProfileSnapshot(storage, now.getTime());
  }
  const data = collectManagedStorageData(storage);
  return {
    app: BACKUP_APP_ID,
    formatVersion: BACKUP_FORMAT_VERSION,
    exportedAt: now.toISOString(),
    profile: active ? { id: active.id, name: active.name } : null,
    data,
  };
}

export function buildBackupFileName(
  profile: UserProfileMeta | null,
  now: Date = new Date()
): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const slug = profile?.id ? profile.id : 'khach';
  return `han-ngu-cua-nguyen-${slug}-${y}-${m}-${d}.json`;
}

/**
 * Validates and parses a JSON backup file safely, accepting only known managed keys.
 */
export function parseProfileBackupJson(
  rawJson: string
): { ok: true; payload: ProfileBackupPayload } | { ok: false; error: string } {
  if (!rawJson || !rawJson.trim()) {
    return { ok: false, error: 'File sao lưu trống.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'File không đúng định dạng JSON hợp lệ.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Cấu trúc file sao lưu không hợp lệ.' };
  }

  const record = parsed as Record<string, unknown>;
  if (record.app !== BACKUP_APP_ID) {
    return {
      ok: false,
      error: 'File sao lưu này không thuộc ứng dụng "汉语 của Nguyên".',
    };
  }

  if (!record.data || typeof record.data !== 'object' || Array.isArray(record.data)) {
    return { ok: false, error: 'File sao lưu thiếu dữ liệu học tập.' };
  }

  const cleanData: Record<string, string> = {};
  for (const [k, v] of Object.entries(record.data as Record<string, unknown>)) {
    if (isManagedProfileDataKey(k) && typeof v === 'string') {
      cleanData[k] = v;
    }
  }

  let profileInfo: { id: string; name: string } | null = null;
  if (record.profile && typeof record.profile === 'object' && !Array.isArray(record.profile)) {
    const p = record.profile as Record<string, unknown>;
    const rawName = typeof p.name === 'string' ? sanitizeDisplayName(p.name) : '';
    const normId = rawName ? normalizeProfileId(rawName) : '';
    if (rawName && normId) {
      profileInfo = { id: normId, name: rawName };
    }
  }

  return {
    ok: true,
    payload: {
      app: BACKUP_APP_ID,
      formatVersion:
        typeof record.formatVersion === 'number'
          ? record.formatVersion
          : BACKUP_FORMAT_VERSION,
      exportedAt:
        typeof record.exportedAt === 'string'
          ? record.exportedAt
          : new Date().toISOString(),
      profile: profileInfo,
      data: cleanData,
    },
  };
}

/**
 * Restores a validated backup JSON into the active profile (or creates/activates the
 * profile embedded in the backup when no profile is currently logged in).
 */
export function importProfileBackupJson(
  rawJson: string,
  storage: StorageLike | null = getDefaultStorage(),
  now: number = Date.now()
): ProfileImportResult {
  if (!storage) {
    return { ok: false, error: 'Trình duyệt không hỗ trợ lưu trữ cục bộ.' };
  }

  const validation = parseProfileBackupJson(rawJson);
  if (!validation.ok) {
    return { ok: false, error: validation.error };
  }

  const { payload } = validation;
  const currentActive = getActiveProfileMeta(storage);
  const existingProfiles = loadProfilesIndex(storage);

  // Flush outgoing active profile if we are switching to a different profile from backup
  const targetProfile: UserProfileMeta | null = currentActive
    ? { ...currentActive, lastActiveAt: now }
    : payload.profile
      ? {
          id: payload.profile.id,
          name: payload.profile.name,
          createdAt:
            existingProfiles.find((p) => p.id === payload.profile!.id)?.createdAt ??
            now,
          lastActiveAt: now,
        }
      : null;

  applyManagedStorageData(payload.data, storage);

  if (targetProfile) {
    saveProfileVault(
      {
        version: 1,
        profileId: targetProfile.id,
        displayName: targetProfile.name,
        updatedAt: now,
        data: payload.data,
      },
      storage
    );
    const nextIndex = [
      targetProfile,
      ...existingProfiles.filter((p) => p.id !== targetProfile.id),
    ];
    saveProfilesIndex(nextIndex, storage);
    try {
      storage.setItem(STORAGE_ACTIVE_USER_PROFILE_KEY, targetProfile.id);
    } catch {
      // ignore
    }
  }

  return {
    ok: true,
    profile: targetProfile,
    restoredKeyCount: Object.keys(payload.data).length,
  };
}
