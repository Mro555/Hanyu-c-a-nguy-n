/**
 * Pro Admin #10 — Exclusive VIP Themes & Visual Effects Configuration.
 *
 * - Strictly persisted under `hanyu_admin_theme_v1` only while Admin session is active
 * - Applies `data-vip-theme` onto `document.documentElement` with zero impact when set to `default`
 * - Automatically reverts to `default` on Admin logout or profile switch
 */

import { loadAdminSession } from './adminAuthVault';
import { StorageLike } from './userProfileStorage';

export const STORAGE_ADMIN_THEME_KEY = 'hanyu_admin_theme_v1';

export type AdminVipThemeId = 'default' | 'ink' | 'matcha' | 'aurora' | 'midnight';

export interface AdminVipThemeConfig {
  themeId: AdminVipThemeId;
  homeAmbientBg: boolean;
  vipCelebration: boolean;
}

export interface AdminVipThemeOption {
  id: AdminVipThemeId;
  emoji: string;
  name: string;
  subtitle: string;
  previewLight: [string, string, string]; // [bg, surface, accent]
  previewDark: [string, string, string];
}

export const DEFAULT_ADMIN_VIP_THEME_CONFIG: AdminVipThemeConfig = {
  themeId: 'default',
  homeAmbientBg: false,
  vipCelebration: true,
};

export const ADMIN_VIP_THEME_OPTIONS: AdminVipThemeOption[] = [
  {
    id: 'default',
    emoji: '🌿',
    name: 'Mặc định',
    subtitle: 'Giao diện tiêu chuẩn nguyên bản của 汉语 của Nguyên',
    previewLight: ['#F4F7F2', '#FFFFFF', '#559E2D'],
    previewDark: ['#0B1220', '#131D2E', '#10B981'],
  },
  {
    id: 'ink',
    emoji: '🖋️',
    name: 'Thủy mặc cổ phong',
    subtitle: 'Giấy tuyên, mực tàu & điểm nhấn đỏ chu sa cổ điển',
    previewLight: ['#F3EFE6', '#FAF7F0', '#B83227'],
    previewDark: ['#141311', '#1E1C19', '#D9534F'],
  },
  {
    id: 'matcha',
    emoji: '🍵',
    name: 'Matcha Zen',
    subtitle: 'Tông trà đạo dịu mắt, thư giãn khi học buổi tối',
    previewLight: ['#EDF2E8', '#F8FBF5', '#4D7C57'],
    previewDark: ['#0F1914', '#17261E', '#6EA87B'],
  },
  {
    id: 'aurora',
    emoji: '🌌',
    name: 'Liquid Glass Aurora',
    subtitle: 'Cực quang mượt mà kết hợp thẻ kính mờ sang trọng',
    previewLight: ['#ECF4FA', '#FFFFFF', '#0284C7'],
    previewDark: ['#091224', '#101F38', '#38BDF8'],
  },
  {
    id: 'midnight',
    emoji: '✨',
    name: 'Midnight Gold',
    subtitle: 'Nền đêm sâu cao cấp với viền vàng ánh kim tinh tế',
    previewLight: ['#F8F5EE', '#FFFDF8', '#B8891E'],
    previewDark: ['#0A0D16', '#131826', '#D4AF37'],
  },
];

const VALID_THEME_IDS = new Set<AdminVipThemeId>([
  'default',
  'ink',
  'matcha',
  'aurora',
  'midnight',
]);

function getDefaultStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

function isAdminAuthorized(storage: StorageLike | null, allowBypass?: boolean): boolean {
  if (allowBypass) return true;
  if (!storage) return false;
  return Boolean(loadAdminSession(storage)?.active);
}

export function sanitizeAdminVipThemeConfig(raw: unknown): AdminVipThemeConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_ADMIN_VIP_THEME_CONFIG };
  }
  const obj = raw as Record<string, unknown>;
  const themeId =
    typeof obj.themeId === 'string' && VALID_THEME_IDS.has(obj.themeId as AdminVipThemeId)
      ? (obj.themeId as AdminVipThemeId)
      : 'default';

  return {
    themeId,
    homeAmbientBg: Boolean(obj.homeAmbientBg),
    vipCelebration:
      typeof obj.vipCelebration === 'boolean'
        ? obj.vipCelebration
        : DEFAULT_ADMIN_VIP_THEME_CONFIG.vipCelebration,
  };
}

export function loadAdminVipThemeConfig(
  storage: StorageLike | null = getDefaultStorage(),
  allowBypass?: boolean
): AdminVipThemeConfig {
  if (!storage || !isAdminAuthorized(storage, allowBypass)) {
    return { ...DEFAULT_ADMIN_VIP_THEME_CONFIG };
  }
  try {
    const raw = storage.getItem(STORAGE_ADMIN_THEME_KEY);
    if (!raw) return { ...DEFAULT_ADMIN_VIP_THEME_CONFIG };
    return sanitizeAdminVipThemeConfig(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_ADMIN_VIP_THEME_CONFIG };
  }
}

export function saveAdminVipThemeConfig(
  config: AdminVipThemeConfig,
  storage: StorageLike | null = getDefaultStorage(),
  allowBypass?: boolean
): boolean {
  if (!storage || !isAdminAuthorized(storage, allowBypass)) {
    return false;
  }
  try {
    storage.setItem(
      STORAGE_ADMIN_THEME_KEY,
      JSON.stringify(sanitizeAdminVipThemeConfig(config))
    );
    return true;
  } catch {
    return false;
  }
}

export function applyVipThemeToDocument(themeId: AdminVipThemeId | null): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (!themeId || themeId === 'default') {
    root.removeAttribute('data-vip-theme');
  } else {
    root.setAttribute('data-vip-theme', themeId);
  }
}
