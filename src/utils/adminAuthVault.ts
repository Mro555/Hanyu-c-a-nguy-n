/**
 * Exclusive Admin Authentication (Web Crypto SHA-256) & Isolated Admin Notes Vault.
 *
 * Security & Isolation Guarantees:
 * - Plaintext password NEVER exists anywhere in source code.
 * - Credentials are verified via Web Crypto API `crypto.subtle.digest('SHA-256', ...)`.
 * - Admin notes live strictly in `hanyu_admin_vault_notes_v1` + `hanyu_admin_vault_meta_v1`.
 * - One-time migration (`hanyu_admin_vault_migrated_v1 = "true"`) moves all legacy
 *   notes into the Admin Vault and strips them from public/guest keys.
 * - Regular users and guests can never read, display, edit, export, or delete Admin notes.
 */

import { HskCurriculum } from '../types/lesson';
import {
  PROFILE_VAULT_KEY_PREFIX,
  STORAGE_USER_PROFILES_INDEX_KEY,
  StorageLike,
} from './userProfileStorage';
import { stripPinyinTones, stripVietnameseAccents } from './globalSearchEngine';

export const ADMIN_DISPLAY_NAME = 'A nguyên nè';
export const ADMIN_PROFILE_VAULT_ID = '__admin_a_nguyen_ne__';

// Provided SHA-256 digests (hex lowercase). Plaintext password is never stored in code.
export const ADMIN_USERNAME_SHA256 =
  '80346cb007d535561beb04cf359b072ac94c2f7efe5c3b347506e402c5e281bc';
export const ADMIN_PASSWORD_SHA256 =
  'd3d50c4762a565af35331eb8e3d7c775e73240103801520316074ddbc5e13c80';

export const STORAGE_ADMIN_SESSION_KEY = 'hanyu_admin_session_v1';
export const STORAGE_ADMIN_VAULT_NOTES_KEY = 'hanyu_admin_vault_notes_v1';
export const STORAGE_ADMIN_VAULT_META_KEY = 'hanyu_admin_vault_meta_v1';
export const STORAGE_ADMIN_VAULT_MIGRATED_KEY = 'hanyu_admin_vault_migrated_v1';

export const ADMIN_VAULT_BACKUP_APP_ID = 'han-ngu-cua-nguyen-admin-vault';
export const ADMIN_VAULT_BACKUP_VERSION = 1;

export type AdminVaultCourse = HskCurriculum;
export type AdminNoteSlideType = 'vocab' | 'study_summary' | 'slide_note';

export type AdminNoteTagId =
  | 'hay_nham'
  | 'ngu_phap'
  | 'meo_nho'
  | 'thi_hsk'
  | 'quan_trong';

export interface AdminNoteTagOption {
  id: AdminNoteTagId;
  emoji: string;
  label: string;
  shortLabel: string;
  csvTag: string;
  searchKeywords: string;
  chipIdleClass: string;
  chipActiveClass: string;
  badgeClass: string;
  printBg: string;
  printColor: string;
  printBorder: string;
}

export const ADMIN_NOTE_TAG_OPTIONS: readonly AdminNoteTagOption[] = [
  {
    id: 'hay_nham',
    emoji: '🔴',
    label: '🔴 #hay_nhầm',
    shortLabel: '#hay_nhầm',
    csvTag: 'hay_nham',
    searchKeywords: 'hay nham hay_nham do nham lan',
    chipIdleClass:
      'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/70 text-rose-700 dark:text-rose-300 hover:bg-rose-100/80 dark:hover:bg-rose-900/50',
    chipActiveClass:
      'bg-rose-600 dark:bg-rose-500 border-rose-700 dark:border-rose-400 text-white shadow-2xs',
    badgeClass:
      'bg-rose-100 dark:bg-rose-950/70 border-rose-300 dark:border-rose-700/80 text-rose-800 dark:text-rose-200',
    printBg: '#FEE2E2',
    printColor: '#991B1B',
    printBorder: '#FCA5A5',
  },
  {
    id: 'ngu_phap',
    emoji: '🔵',
    label: '🔵 #ngữ_pháp',
    shortLabel: '#ngữ_pháp',
    csvTag: 'ngu_phap',
    searchKeywords: 'ngu phap ngu_phap cau truc grammar',
    chipIdleClass:
      'bg-sky-50/70 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800/70 text-sky-700 dark:text-sky-300 hover:bg-sky-100/80 dark:hover:bg-sky-900/50',
    chipActiveClass:
      'bg-sky-600 dark:bg-sky-500 border-sky-700 dark:border-sky-400 text-white shadow-2xs',
    badgeClass:
      'bg-sky-100 dark:bg-sky-950/70 border-sky-300 dark:border-sky-700/80 text-sky-800 dark:text-sky-200',
    printBg: '#DBEAFE',
    printColor: '#1E40AF',
    printBorder: '#93C5FD',
  },
  {
    id: 'meo_nho',
    emoji: '🟡',
    label: '🟡 #mẹo_nhớ',
    shortLabel: '#mẹo_nhớ',
    csvTag: 'meo_nho',
    searchKeywords: 'meo nho meo_nho chiet tu goi nho',
    chipIdleClass:
      'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/70 text-amber-800 dark:text-amber-300 hover:bg-amber-100/80 dark:hover:bg-amber-900/50',
    chipActiveClass:
      'bg-amber-500 dark:bg-amber-500 border-amber-600 dark:border-amber-400 text-slate-950 shadow-2xs',
    badgeClass:
      'bg-amber-100 dark:bg-amber-950/70 border-amber-300 dark:border-amber-700/80 text-amber-900 dark:text-amber-200',
    printBg: '#FEF3C7',
    printColor: '#92400E',
    printBorder: '#FCD34D',
  },
  {
    id: 'thi_hsk',
    emoji: '🟢',
    label: '🟢 #thi_HSK',
    shortLabel: '#thi_HSK',
    csvTag: 'thi_HSK',
    searchKeywords: 'thi hsk thi_hsk on thi de thi',
    chipIdleClass:
      'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50',
    chipActiveClass:
      'bg-emerald-600 dark:bg-emerald-500 border-emerald-700 dark:border-emerald-400 text-white shadow-2xs',
    badgeClass:
      'bg-emerald-100 dark:bg-emerald-950/70 border-emerald-300 dark:border-emerald-700/80 text-emerald-800 dark:text-emerald-200',
    printBg: '#DCFCE7',
    printColor: '#166534',
    printBorder: '#86EFAC',
  },
  {
    id: 'quan_trong',
    emoji: '🟣',
    label: '🟣 #quan_trọng',
    shortLabel: '#quan_trọng',
    csvTag: 'quan_trong',
    searchKeywords: 'quan trong quan_trong trong tam luu y',
    chipIdleClass:
      'bg-purple-50/80 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800/70 text-purple-800 dark:text-purple-300 hover:bg-purple-100/80 dark:hover:bg-purple-900/50',
    chipActiveClass:
      'bg-purple-600 dark:bg-purple-500 border-purple-700 dark:border-purple-400 text-white shadow-2xs',
    badgeClass:
      'bg-purple-100 dark:bg-purple-950/70 border-purple-300 dark:border-purple-700/80 text-purple-800 dark:text-purple-200',
    printBg: '#F3E8FF',
    printColor: '#6B21A8',
    printBorder: '#D8B4FE',
  },
] as const;

const VALID_ADMIN_NOTE_TAG_SET = new Set<string>(
  ADMIN_NOTE_TAG_OPTIONS.map((t) => t.id)
);

export function sanitizeAdminNoteTags(input: unknown): AdminNoteTagId[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<AdminNoteTagId>();
  const out: AdminNoteTagId[] = [];
  for (const item of input) {
    if (typeof item === 'string' && VALID_ADMIN_NOTE_TAG_SET.has(item)) {
      const id = item as AdminNoteTagId;
      if (!seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    }
  }
  return out;
}

export function getAdminNoteTagOption(tagId: AdminNoteTagId): AdminNoteTagOption {
  return (
    ADMIN_NOTE_TAG_OPTIONS.find((opt) => opt.id === tagId) ??
    ADMIN_NOTE_TAG_OPTIONS[0]
  );
}

export interface AdminNoteMeta {
  tags: AdminNoteTagId[];
  pinned: boolean;
}

export interface AdminSession {
  active: true;
  role: 'admin';
  displayName: string;
  loggedInAt: number;
}

export interface AdminVaultNoteEntry {
  id: string;
  label: string;
  content: string;
  updatedAt: number;
  tags?: AdminNoteTagId[];
  pinned?: boolean;
  migratedAt?: number;
  sourceKey?: string;
}

/**
 * Hierarchical Admin Notes Store:
 * course ('hsk3' | 'hsk4') -> lessonId (e.g. "1") -> slideType -> noteId -> entry
 */
export interface AdminVaultNotesStore {
  hsk3: Record<string, Record<string, Record<string, AdminVaultNoteEntry>>>;
  hsk4: Record<string, Record<string, Record<string, AdminVaultNoteEntry>>>;
}

export interface AdminVaultMeta {
  createdAt: number;
  updatedAt: number;
  totalNotes: number;
  lastBackupAt: number | null;
  migratedAt: number | null;
  migratedCount: number;
}

export interface FlattenedAdminNote {
  course: AdminVaultCourse;
  lessonId: number;
  slideType: AdminNoteSlideType;
  id: string;
  label: string;
  content: string;
  updatedAt: number;
  tags: AdminNoteTagId[];
  pinned: boolean;
  migratedAt?: number;
}

export interface AdminVaultBackupPayload {
  app: string;
  formatVersion: number;
  exportedAt: string;
  owner: string;
  notes: AdminVaultNotesStore;
  meta: AdminVaultMeta;
}

export interface AdminLoginVerifyOptions {
  expectedUsernameHash?: string;
  expectedPasswordHash?: string;
}

export interface AdminLoginResult {
  ok: boolean;
  session?: AdminSession;
  error?: string;
}

export interface AdminVaultMigrationResult {
  ran: boolean;
  migratedCount: number;
  cleanedKeys: string[];
}

export interface AdminVaultImportResult {
  ok: boolean;
  totalNotes?: number;
  error?: string;
}

export const ADMIN_IMPERSONATION_ERROR_MSG =
  'Tên này thuộc tài khoản Admin. Vui lòng chuyển sang tab 🔐 Đăng nhập Admin để xác thực mật khẩu.';

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function createEmptyAdminVaultNotes(): AdminVaultNotesStore {
  return { hsk3: {}, hsk4: {} };
}

export function createDefaultAdminVaultMeta(now: number = Date.now()): AdminVaultMeta {
  return {
    createdAt: now,
    updatedAt: now,
    totalNotes: 0,
    lastBackupAt: null,
    migratedAt: null,
    migratedCount: 0,
  };
}

/**
 * Computes lowercase hexadecimal SHA-256 digest using Web Crypto API.
 */
export async function sha256Hex(input: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('Trình duyệt không hỗ trợ Web Crypto API (SHA-256).');
  }
  const encoded = new TextEncoder().encode(input);
  const digestBuffer = await subtle.digest('SHA-256', encoded);
  const bytes = new Uint8Array(digestBuffer);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

/**
 * Constant-time hex string equality check.
 */
export function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Normalizes a candidate name for Admin impersonation detection
 * (case-insensitive, collapses extra whitespace, Unicode NFC).
 */
export function isReservedAdminUsername(rawName: string): boolean {
  const collapsed = rawName.trim().normalize('NFC').replace(/\s+/g, ' ').toLowerCase();
  if (!collapsed) return false;
  return collapsed === ADMIN_DISPLAY_NAME.normalize('NFC').toLowerCase();
}

/**
 * Verifies Admin login credentials via Web Crypto SHA-256.
 * - Username is normalized with `input.trim().toLowerCase()` (NFC).
 * - Password preserves exact casing and whitespace.
 */
export async function verifyAdminCredentials(
  username: string,
  password: string,
  options: AdminLoginVerifyOptions = {}
): Promise<boolean> {
  const normalizedUsername = username.trim().normalize('NFC').toLowerCase();
  if (!normalizedUsername || !password) return false;

  const expectedUserHash = (options.expectedUsernameHash ?? ADMIN_USERNAME_SHA256).toLowerCase();
  const expectedPassHash = (options.expectedPasswordHash ?? ADMIN_PASSWORD_SHA256).toLowerCase();

  const [userDigest, passDigest] = await Promise.all([
    sha256Hex(normalizedUsername),
    sha256Hex(password),
  ]);

  const userOk = timingSafeEqualHex(userDigest, expectedUserHash);
  const passOk = timingSafeEqualHex(passDigest, expectedPassHash);
  return userOk && passOk;
}

export function loadAdminSession(
  storage: StorageLike | null = getDefaultStorage()
): AdminSession | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(STORAGE_ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AdminSession>;
    if (
      parsed &&
      parsed.active === true &&
      parsed.role === 'admin' &&
      typeof parsed.displayName === 'string' &&
      parsed.displayName.trim().length > 0
    ) {
      return {
        active: true,
        role: 'admin',
        displayName: ADMIN_DISPLAY_NAME,
        loggedInAt:
          typeof parsed.loggedInAt === 'number' && Number.isFinite(parsed.loggedInAt)
            ? parsed.loggedInAt
            : Date.now(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveAdminSession(
  session: AdminSession,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_ADMIN_SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore storage quota errors
  }
}

export function clearAdminSession(
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_ADMIN_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}

export async function loginAdminAccount(
  username: string,
  password: string,
  storage: StorageLike | null = getDefaultStorage(),
  options: AdminLoginVerifyOptions = {}
): Promise<AdminLoginResult> {
  if (!username.trim() || !password) {
    return { ok: false, error: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu Admin.' };
  }

  try {
    const valid = await verifyAdminCredentials(username, password, options);
    if (!valid) {
      return {
        ok: false,
        error: 'Tên đăng nhập hoặc mật khẩu Admin không chính xác.',
      };
    }

    const session: AdminSession = {
      active: true,
      role: 'admin',
      displayName: ADMIN_DISPLAY_NAME,
      loggedInAt: Date.now(),
    };
    saveAdminSession(session, storage);
    return { ok: true, session };
  } catch {
    return {
      ok: false,
      error: 'Không thể xác thực mật khẩu trên trình duyệt này.',
    };
  }
}

function normalizeSlideType(raw: string): AdminNoteSlideType {
  if (raw === 'vocab' || raw === 'study_summary' || raw === 'slide_note') {
    return raw;
  }
  return 'slide_note';
}

export function countAdminVaultNotes(store: AdminVaultNotesStore): number {
  let count = 0;
  for (const course of ['hsk3', 'hsk4'] as const) {
    const lessons = store[course] ?? {};
    for (const slideTypes of Object.values(lessons)) {
      for (const entries of Object.values(slideTypes ?? {})) {
        count += Object.keys(entries ?? {}).length;
      }
    }
  }
  return count;
}

export function parseAdminVaultNotesStore(raw: string | null): AdminVaultNotesStore {
  const empty = createEmptyAdminVaultNotes();
  if (!raw) return empty;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;

    for (const course of ['hsk3', 'hsk4'] as const) {
      const courseObj = parsed[course];
      if (!courseObj || typeof courseObj !== 'object' || Array.isArray(courseObj)) continue;

      for (const [lessonKey, slideMapRaw] of Object.entries(
        courseObj as Record<string, unknown>
      )) {
        const lessonNum = Number(lessonKey);
        if (!Number.isFinite(lessonNum) || lessonNum < 0) continue;
        const cleanLessonKey = String(Math.floor(lessonNum));
        if (!slideMapRaw || typeof slideMapRaw !== 'object' || Array.isArray(slideMapRaw)) {
          continue;
        }

        for (const [slideTypeRaw, noteMapRaw] of Object.entries(
          slideMapRaw as Record<string, unknown>
        )) {
          const slideType = normalizeSlideType(slideTypeRaw);
          if (!noteMapRaw || typeof noteMapRaw !== 'object' || Array.isArray(noteMapRaw)) {
            continue;
          }

          for (const [noteKey, entryRaw] of Object.entries(
            noteMapRaw as Record<string, unknown>
          )) {
            const cleanId = noteKey.trim();
            if (!cleanId) continue;

            // Accept either full AdminVaultNoteEntry or legacy raw string
            if (typeof entryRaw === 'string') {
              const cleaned = entryRaw.replace(/\r\n/g, '\n').trim();
              if (!cleaned) continue;
              empty[course][cleanLessonKey] ??= {};
              empty[course][cleanLessonKey][slideType] ??= {};
              empty[course][cleanLessonKey][slideType][cleanId] = {
                id: cleanId,
                label: cleanId,
                content: cleaned,
                updatedAt: Date.now(),
                tags: [],
                pinned: false,
              };
            } else if (entryRaw && typeof entryRaw === 'object' && !Array.isArray(entryRaw)) {
              const rec = entryRaw as Partial<AdminVaultNoteEntry>;
              const content =
                typeof rec.content === 'string'
                  ? rec.content.replace(/\r\n/g, '\n').trim()
                  : '';
              if (!content) continue;
              empty[course][cleanLessonKey] ??= {};
              empty[course][cleanLessonKey][slideType] ??= {};
              empty[course][cleanLessonKey][slideType][cleanId] = {
                id: typeof rec.id === 'string' && rec.id.trim() ? rec.id.trim() : cleanId,
                label:
                  typeof rec.label === 'string' && rec.label.trim()
                    ? rec.label.trim()
                    : cleanId,
                content,
                updatedAt:
                  typeof rec.updatedAt === 'number' && Number.isFinite(rec.updatedAt)
                    ? rec.updatedAt
                    : Date.now(),
                tags: sanitizeAdminNoteTags(rec.tags),
                pinned: rec.pinned === true,
                ...(typeof rec.migratedAt === 'number' && Number.isFinite(rec.migratedAt)
                  ? { migratedAt: rec.migratedAt }
                  : {}),
                ...(typeof rec.sourceKey === 'string' && rec.sourceKey.trim()
                  ? { sourceKey: rec.sourceKey.trim() }
                  : {}),
              };
            }
          }
        }
      }
    }
    return empty;
  } catch {
    return empty;
  }
}

export function loadAdminVaultNotes(
  storage: StorageLike | null = getDefaultStorage(),
  requireAdminSession: boolean = true
): AdminVaultNotesStore {
  if (!storage) return createEmptyAdminVaultNotes();
  if (requireAdminSession && !loadAdminSession(storage)) {
    return createEmptyAdminVaultNotes();
  }
  try {
    return parseAdminVaultNotesStore(storage.getItem(STORAGE_ADMIN_VAULT_NOTES_KEY));
  } catch {
    return createEmptyAdminVaultNotes();
  }
}

export function loadAdminVaultMeta(
  storage: StorageLike | null = getDefaultStorage(),
  requireAdminSession: boolean = true
): AdminVaultMeta | null {
  if (!storage) return null;
  if (requireAdminSession && !loadAdminSession(storage)) {
    return null;
  }
  try {
    const raw = storage.getItem(STORAGE_ADMIN_VAULT_META_KEY);
    if (!raw) {
      const notes = parseAdminVaultNotesStore(storage.getItem(STORAGE_ADMIN_VAULT_NOTES_KEY));
      const now = Date.now();
      return {
        createdAt: now,
        updatedAt: now,
        totalNotes: countAdminVaultNotes(notes),
        lastBackupAt: null,
        migratedAt: null,
        migratedCount: 0,
      };
    }
    const parsed = JSON.parse(raw) as Partial<AdminVaultMeta>;
    const now = Date.now();
    return {
      createdAt:
        typeof parsed.createdAt === 'number' && Number.isFinite(parsed.createdAt)
          ? parsed.createdAt
          : now,
      updatedAt:
        typeof parsed.updatedAt === 'number' && Number.isFinite(parsed.updatedAt)
          ? parsed.updatedAt
          : now,
      totalNotes:
        typeof parsed.totalNotes === 'number' && Number.isFinite(parsed.totalNotes)
          ? Math.max(0, Math.floor(parsed.totalNotes))
          : 0,
      lastBackupAt:
        typeof parsed.lastBackupAt === 'number' && Number.isFinite(parsed.lastBackupAt)
          ? parsed.lastBackupAt
          : null,
      migratedAt:
        typeof parsed.migratedAt === 'number' && Number.isFinite(parsed.migratedAt)
          ? parsed.migratedAt
          : null,
      migratedCount:
        typeof parsed.migratedCount === 'number' && Number.isFinite(parsed.migratedCount)
          ? Math.max(0, Math.floor(parsed.migratedCount))
          : 0,
    };
  } catch {
    return null;
  }
}

export function saveAdminVault(
  notes: AdminVaultNotesStore,
  storage: StorageLike | null = getDefaultStorage(),
  metaOverrides?: Partial<AdminVaultMeta>,
  now: number = Date.now()
): AdminVaultMeta {
  const existingMeta = loadAdminVaultMeta(storage, false) ?? createDefaultAdminVaultMeta(now);
  const nextMeta: AdminVaultMeta = {
    createdAt: metaOverrides?.createdAt ?? existingMeta.createdAt,
    updatedAt: metaOverrides?.updatedAt ?? now,
    totalNotes: countAdminVaultNotes(notes),
    lastBackupAt:
      metaOverrides?.lastBackupAt !== undefined
        ? metaOverrides.lastBackupAt
        : existingMeta.lastBackupAt,
    migratedAt:
      metaOverrides?.migratedAt !== undefined
        ? metaOverrides.migratedAt
        : existingMeta.migratedAt,
    migratedCount:
      metaOverrides?.migratedCount !== undefined
        ? metaOverrides.migratedCount
        : existingMeta.migratedCount,
  };

  if (storage) {
    try {
      storage.setItem(STORAGE_ADMIN_VAULT_NOTES_KEY, JSON.stringify(notes));
      storage.setItem(STORAGE_ADMIN_VAULT_META_KEY, JSON.stringify(nextMeta));
    } catch {
      // ignore storage quota errors
    }
  }

  return nextMeta;
}

/**
 * Pure helper to upsert or delete a note inside the Admin Vault hierarchy.
 */
export function upsertAdminVaultNote(
  store: AdminVaultNotesStore,
  params: {
    course: AdminVaultCourse;
    lessonId: number;
    slideType: AdminNoteSlideType;
    id: string;
    label?: string;
    content: string;
    tags?: AdminNoteTagId[];
    pinned?: boolean;
    now?: number;
    migratedAt?: number;
    sourceKey?: string;
  }
): AdminVaultNotesStore {
  const cleanId = params.id.trim();
  if (!cleanId) return store;

  const lessonKey = String(Math.max(0, Math.floor(params.lessonId)));
  const slideType = params.slideType;
  const cleanedContent = params.content.replace(/\r\n/g, '\n').trim();
  const now = params.now ?? Date.now();

  const nextCourse = { ...store[params.course] };
  const nextLesson = { ...(nextCourse[lessonKey] ?? {}) };
  const nextSlideMap = { ...(nextLesson[slideType] ?? {}) };

  if (!cleanedContent) {
    delete nextSlideMap[cleanId];
    if (Object.keys(nextSlideMap).length === 0) {
      delete nextLesson[slideType];
    } else {
      nextLesson[slideType] = nextSlideMap;
    }
    if (Object.keys(nextLesson).length === 0) {
      delete nextCourse[lessonKey];
    } else {
      nextCourse[lessonKey] = nextLesson;
    }
  } else {
    const existing = nextSlideMap[cleanId];
    const resolvedTags =
      params.tags !== undefined
        ? sanitizeAdminNoteTags(params.tags)
        : sanitizeAdminNoteTags(existing?.tags);
    const resolvedPinned =
      params.pinned !== undefined
        ? params.pinned === true
        : existing?.pinned === true;

    nextSlideMap[cleanId] = {
      id: cleanId,
      label: (params.label ?? existing?.label ?? cleanId).trim() || cleanId,
      content: cleanedContent,
      updatedAt: now,
      tags: resolvedTags,
      pinned: resolvedPinned,
      ...(params.migratedAt ?? existing?.migratedAt
        ? { migratedAt: params.migratedAt ?? existing?.migratedAt }
        : {}),
      ...(params.sourceKey ?? existing?.sourceKey
        ? { sourceKey: params.sourceKey ?? existing?.sourceKey }
        : {}),
    };
    nextLesson[slideType] = nextSlideMap;
    nextCourse[lessonKey] = nextLesson;
  }

  return {
    ...store,
    [params.course]: nextCourse,
  };
}

/**
 * Finds the lessonId where a vocab note for `hanzi` already exists in the Admin Vault,
 * if any, so updates from Flashcards or cross-lesson lookups stay in sync cleanly.
 */
export function findExistingVocabNoteLessonId(
  store: AdminVaultNotesStore,
  course: AdminVaultCourse,
  hanzi: string
): number | null {
  const key = hanzi.trim();
  if (!key) return null;
  const courseMap = store[course] ?? {};
  for (const [lessonKey, slideTypes] of Object.entries(courseMap)) {
    if (slideTypes?.vocab?.[key]) {
      const num = Number(lessonKey);
      if (Number.isFinite(num) && num >= 0) return Math.floor(num);
    }
  }
  return null;
}

/**
 * Projects all Admin Vault vocabulary notes for a curriculum into the flat `hanzi -> note` map
 * consumed by WordLookupPopover, CentralFlashcard, and LearnMode.
 */
export function projectAdminVocabNotesMap(
  store: AdminVaultNotesStore,
  course: AdminVaultCourse
): Record<string, string> {
  const result: Record<string, string> = {};
  const timestamps: Record<string, number> = {};
  const courseMap = store[course] ?? {};

  for (const slideTypes of Object.values(courseMap)) {
    const vocabEntries = slideTypes?.vocab ?? {};
    for (const [hanzi, entry] of Object.entries(vocabEntries)) {
      if (!entry?.content) continue;
      if (!result[hanzi] || entry.updatedAt >= (timestamps[hanzi] ?? 0)) {
        result[hanzi] = entry.content;
        timestamps[hanzi] = entry.updatedAt;
      }
    }
  }
  return result;
}

/**
 * Projects Admin Vault vocabulary note metadata (`tags`, `pinned`) keyed by `hanzi` for a course.
 */
export function projectAdminVocabNoteMetaMap(
  store: AdminVaultNotesStore,
  course: AdminVaultCourse
): Record<string, AdminNoteMeta> {
  const result: Record<string, AdminNoteMeta> = {};
  const timestamps: Record<string, number> = {};
  const courseMap = store[course] ?? {};

  for (const slideTypes of Object.values(courseMap)) {
    const vocabEntries = slideTypes?.vocab ?? {};
    for (const [hanzi, entry] of Object.entries(vocabEntries)) {
      if (!entry?.content) continue;
      if (!result[hanzi] || entry.updatedAt >= (timestamps[hanzi] ?? 0)) {
        result[hanzi] = {
          tags: sanitizeAdminNoteTags(entry.tags),
          pinned: entry.pinned === true,
        };
        timestamps[hanzi] = entry.updatedAt;
      }
    }
  }
  return result;
}

/**
 * Reads Admin's Study Summary reflection note (`goalNote`) for a specific course + lesson.
 */
export function getAdminStudySummaryNote(
  store: AdminVaultNotesStore,
  course: AdminVaultCourse,
  lessonId: number
): string {
  const lessonKey = String(Math.max(0, Math.floor(lessonId)));
  return store[course]?.[lessonKey]?.study_summary?.goalNote?.content ?? '';
}

/**
 * Reads Admin's Study Summary reflection note metadata (`tags`, `pinned`).
 */
export function getAdminStudySummaryNoteMeta(
  store: AdminVaultNotesStore,
  course: AdminVaultCourse,
  lessonId: number
): AdminNoteMeta {
  const lessonKey = String(Math.max(0, Math.floor(lessonId)));
  const entry = store[course]?.[lessonKey]?.study_summary?.goalNote;
  return {
    tags: sanitizeAdminNoteTags(entry?.tags),
    pinned: entry?.pinned === true,
  };
}

function normalizeVaultSearchText(text: string): string {
  return stripVietnameseAccents(stripPinyinTones(text))
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Flattens all Admin Vault notes for search, filtering, and management UI.
 * Pinned notes always sort to the top, followed by most recently updated.
 */
export function flattenAdminVaultNotes(
  store: AdminVaultNotesStore,
  filters?: {
    course?: 'all' | AdminVaultCourse;
    lessonId?: number | null;
    tag?: 'all' | AdminNoteTagId;
    pinnedOnly?: boolean;
    query?: string;
  }
): FlattenedAdminNote[] {
  const items: FlattenedAdminNote[] = [];
  const courses: AdminVaultCourse[] =
    !filters?.course || filters.course === 'all' ? ['hsk3', 'hsk4'] : [filters.course];

  const rawQuery = (filters?.query ?? '').trim().toLowerCase();
  const normalizedQuery = normalizeVaultSearchText(rawQuery);
  const tagFilter = filters?.tag && filters.tag !== 'all' ? filters.tag : null;
  const pinnedOnly = filters?.pinnedOnly === true;

  for (const course of courses) {
    const lessons = store[course] ?? {};
    for (const [lessonKey, slideTypes] of Object.entries(lessons)) {
      const lessonId = Number(lessonKey);
      if (!Number.isFinite(lessonId)) continue;
      if (
        filters?.lessonId !== undefined &&
        filters.lessonId !== null &&
        lessonId !== filters.lessonId
      ) {
        continue;
      }
      for (const [slideTypeRaw, noteMap] of Object.entries(slideTypes ?? {})) {
        const slideType = normalizeSlideType(slideTypeRaw);
        for (const entry of Object.values(noteMap ?? {})) {
          if (!entry?.content) continue;
          const tags = sanitizeAdminNoteTags(entry.tags);
          const pinned = entry.pinned === true;

          if (pinnedOnly && !pinned) continue;
          if (tagFilter && !tags.includes(tagFilter)) continue;

          if (rawQuery) {
            const tagTokens = tags
              .map((t) => {
                const opt = getAdminNoteTagOption(t);
                return `${opt.shortLabel} ${opt.searchKeywords}`;
              })
              .join(' ');
            const rawHay = `${entry.label} ${entry.content} bài ${lessonId} ${course} ${tagTokens}`.toLowerCase();
            const normHay = normalizeVaultSearchText(rawHay);
            const rawMatchesWhole = rawHay.includes(rawQuery);
            const normTokens = normalizedQuery ? normalizedQuery.split(' ').filter(Boolean) : [];
            const allTokensMatch =
              normTokens.length > 0 &&
              normTokens.every((tok) => normHay.includes(tok) || rawHay.includes(tok));
            if (!rawMatchesWhole && !allTokensMatch) {
              continue;
            }
          }

          items.push({
            course,
            lessonId,
            slideType,
            id: entry.id,
            label: entry.label,
            content: entry.content,
            updatedAt: entry.updatedAt,
            tags,
            pinned,
            migratedAt: entry.migratedAt,
          });
        }
      }
    }
  }

  return items.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt - a.updatedAt;
  });
}

/**
 * Parses a legacy `Record<string, string>` vocabulary notes JSON string safely.
 */
function parseLegacyVocabMap(raw: string | null): Record<string, string> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof k === 'string' && k.trim() && typeof v === 'string' && v.trim()) {
        clean[k.trim()] = v.replace(/\r\n/g, '\n').trim();
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function parseStudySummaryKey(
  key: string
): { course: AdminVaultCourse; lessonId: number } | null {
  const m = /^(hsk3|hsk4)_study_summary_l(\d+)_v1$/i.exec(key);
  if (!m) return null;
  const course = m[1].toLowerCase() === 'hsk4' ? 'hsk4' : 'hsk3';
  const lessonId = Number(m[2]);
  if (!Number.isFinite(lessonId) || lessonId < 0) return null;
  return { course, lessonId };
}

function isLegacyVocabNotesKey(key: string): AdminVaultCourse | null {
  if (key === 'vocabNotes' || key === 'hsk3_vocab_notes_v1' || key === 'hsk3_vocabNotes') {
    return 'hsk3';
  }
  if (key === 'hsk4_vocabNotes' || key === 'hsk4_vocab_notes_v1') {
    return 'hsk4';
  }
  return null;
}

/**
 * Runs ONCE (guarded by `hanyu_admin_vault_migrated_v1 = "true"`):
 * 1. Scans all legacy note/annotation keys in `localStorage` (both unprefixed public/guest keys
 *    and any pre-existing default profile vaults).
 * 2. Moves all found notes into `hanyu_admin_vault_notes_v1` with migration timestamp.
 * 3. Scrubs legacy note entries from public/guest keys and pre-existing profile vaults so
 *    no regular user or guest can ever see those migrated notes.
 */
export function runOneTimeAdminVaultMigration(
  storage: StorageLike | null = getDefaultStorage(),
  resolveVocabLessonId?: (course: AdminVaultCourse, hanzi: string) => number,
  now: number = Date.now()
): AdminVaultMigrationResult {
  if (!storage) {
    return { ran: false, migratedCount: 0, cleanedKeys: [] };
  }

  try {
    if (storage.getItem(STORAGE_ADMIN_VAULT_MIGRATED_KEY) === 'true') {
      return { ran: false, migratedCount: 0, cleanedKeys: [] };
    }
  } catch {
    return { ran: false, migratedCount: 0, cleanedKeys: [] };
  }

  let vault = parseAdminVaultNotesStore(storage.getItem(STORAGE_ADMIN_VAULT_NOTES_KEY));
  let migratedCount = 0;
  const cleanedKeys: string[] = [];

  const absorbVocabMap = (
    course: AdminVaultCourse,
    map: Record<string, string>,
    sourceKey: string
  ) => {
    for (const [hanzi, noteText] of Object.entries(map)) {
      const lessonId = resolveVocabLessonId ? resolveVocabLessonId(course, hanzi) : 0;
      const existingLesson = findExistingVocabNoteLessonId(vault, course, hanzi);
      const targetLesson = existingLesson ?? lessonId;
      const alreadyExists = Boolean(
        vault[course]?.[String(targetLesson)]?.vocab?.[hanzi]?.content
      );
      if (!alreadyExists) {
        vault = upsertAdminVaultNote(vault, {
          course,
          lessonId: targetLesson,
          slideType: 'vocab',
          id: hanzi,
          label: hanzi,
          content: noteText,
          now,
          migratedAt: now,
          sourceKey,
        });
        migratedCount += 1;
      }
    }
  };

  const absorbStudySummaryRaw = (
    course: AdminVaultCourse,
    lessonId: number,
    raw: string,
    sourceKey: string
  ): string | null => {
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      const goalNote =
        typeof parsed.goalNote === 'string'
          ? parsed.goalNote.replace(/\r\n/g, '\n').trim()
          : '';
      if (!goalNote) return null;

      const existing = getAdminStudySummaryNote(vault, course, lessonId);
      if (!existing) {
        vault = upsertAdminVaultNote(vault, {
          course,
          lessonId,
          slideType: 'study_summary',
          id: 'goalNote',
          label: `Ghi chú ôn tập Bài ${lessonId}`,
          content: goalNote,
          now,
          migratedAt: now,
          sourceKey,
        });
        migratedCount += 1;
      }
      // Preserve grammar checklist flags (understood/canUse), clear only the migrated goalNote
      return JSON.stringify({ ...parsed, goalNote: '' });
    } catch {
      return null;
    }
  };

  // Snapshot all existing storage keys before mutating
  const allKeys: string[] = [];
  try {
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k) allKeys.push(k);
    }
  } catch {
    // ignore
  }

  // 1. Scan & clean unprefixed/public keys
  for (const key of allKeys) {
    if (
      key === STORAGE_ADMIN_VAULT_NOTES_KEY ||
      key === STORAGE_ADMIN_VAULT_META_KEY ||
      key === STORAGE_ADMIN_VAULT_MIGRATED_KEY ||
      key === STORAGE_ADMIN_SESSION_KEY ||
      key === STORAGE_USER_PROFILES_INDEX_KEY ||
      key.startsWith(PROFILE_VAULT_KEY_PREFIX)
    ) {
      continue;
    }

    const vocabCourse = isLegacyVocabNotesKey(key);
    if (vocabCourse) {
      const map = parseLegacyVocabMap(storage.getItem(key));
      absorbVocabMap(vocabCourse, map, key);
      try {
        storage.removeItem(key);
        cleanedKeys.push(key);
      } catch {
        // ignore
      }
      continue;
    }

    const summaryInfo = parseStudySummaryKey(key);
    if (summaryInfo) {
      const raw = storage.getItem(key);
      if (raw) {
        const cleanedJson = absorbStudySummaryRaw(
          summaryInfo.course,
          summaryInfo.lessonId,
          raw,
          key
        );
        if (cleanedJson !== null) {
          try {
            storage.setItem(key, cleanedJson);
            cleanedKeys.push(key);
          } catch {
            // ignore
          }
        }
      }
    }
  }

  // 2. Scan & clean any pre-existing default/legacy profile vaults created before Admin Vault existed
  for (const key of allKeys) {
    if (!key.startsWith(PROFILE_VAULT_KEY_PREFIX)) continue;
    const rawVault = storage.getItem(key);
    if (!rawVault) continue;
    try {
      const parsedVault = JSON.parse(rawVault) as {
        data?: Record<string, string>;
        [k: string]: unknown;
      };
      if (!parsedVault || typeof parsedVault !== 'object' || !parsedVault.data) continue;

      let vaultModified = false;
      const nextData: Record<string, string> = { ...parsedVault.data };

      for (const [dataKey, dataVal] of Object.entries(parsedVault.data)) {
        if (typeof dataVal !== 'string') continue;

        const vocabCourse = isLegacyVocabNotesKey(dataKey);
        if (vocabCourse) {
          const map = parseLegacyVocabMap(dataVal);
          if (Object.keys(map).length > 0) {
            absorbVocabMap(vocabCourse, map, `${key}:${dataKey}`);
          }
          delete nextData[dataKey];
          vaultModified = true;
          continue;
        }

        const summaryInfo = parseStudySummaryKey(dataKey);
        if (summaryInfo) {
          const cleanedJson = absorbStudySummaryRaw(
            summaryInfo.course,
            summaryInfo.lessonId,
            dataVal,
            `${key}:${dataKey}`
          );
          if (cleanedJson !== null) {
            nextData[dataKey] = cleanedJson;
            vaultModified = true;
          }
        }
      }

      if (vaultModified) {
        storage.setItem(key, JSON.stringify({ ...parsedVault, data: nextData }));
        cleanedKeys.push(key);
      }
    } catch {
      // ignore malformed vault
    }
  }

  // Persist vault + meta + one-time migration guard flag
  saveAdminVault(
    vault,
    storage,
    {
      updatedAt: now,
      migratedAt: now,
      migratedCount,
    },
    now
  );

  try {
    storage.setItem(STORAGE_ADMIN_VAULT_MIGRATED_KEY, 'true');
  } catch {
    // ignore storage quota errors
  }

  return { ran: true, migratedCount, cleanedKeys };
}

/**
 * Builds a dedicated Admin Vault `.json` backup payload (strictly requires Admin session).
 */
export function createAdminVaultBackupPayload(
  storage: StorageLike | null = getDefaultStorage(),
  now: Date = new Date()
): AdminVaultBackupPayload | null {
  if (!storage || !loadAdminSession(storage)) return null;
  const notes = loadAdminVaultNotes(storage, true);
  const meta = saveAdminVault(notes, storage, { lastBackupAt: now.getTime() }, now.getTime());
  return {
    app: ADMIN_VAULT_BACKUP_APP_ID,
    formatVersion: ADMIN_VAULT_BACKUP_VERSION,
    exportedAt: now.toISOString(),
    owner: ADMIN_DISPLAY_NAME,
    notes,
    meta,
  };
}

export function buildAdminVaultBackupFileName(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `hanyu-admin-vault-notes-${y}-${m}-${d}.json`;
}

/**
 * Validates and imports a dedicated Admin Vault `.json` backup (strictly requires Admin session).
 */
export function importAdminVaultBackupJson(
  rawJson: string,
  storage: StorageLike | null = getDefaultStorage(),
  now: number = Date.now()
): AdminVaultImportResult {
  if (!storage || !loadAdminSession(storage)) {
    return { ok: false, error: 'Chỉ tài khoản Admin mới có quyền khôi phục kho ghi chú này.' };
  }
  if (!rawJson || !rawJson.trim()) {
    return { ok: false, error: 'File sao lưu kho ghi chú trống.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'File không đúng định dạng JSON hợp lệ.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Cấu trúc file kho ghi chú Admin không hợp lệ.' };
  }

  const record = parsed as Record<string, unknown>;
  if (record.app !== ADMIN_VAULT_BACKUP_APP_ID) {
    return {
      ok: false,
      error: 'File này không phải bản sao lưu Kho ghi chú Admin hợp lệ.',
    };
  }

  if (!record.notes || typeof record.notes !== 'object' || Array.isArray(record.notes)) {
    return { ok: false, error: 'File sao lưu thiếu dữ liệu ghi chú.' };
  }

  const cleanNotes = parseAdminVaultNotesStore(JSON.stringify(record.notes));
  const meta = saveAdminVault(
    cleanNotes,
    storage,
    { updatedAt: now, lastBackupAt: now },
    now
  );

  return {
    ok: true,
    totalNotes: meta.totalNotes,
  };
}
