import { AdminVipThemeId } from './adminVipTheme';

export type ThemeMode = 'light' | 'dark';

export const DEFAULT_DARK_THEME_COLOR = '#0b1120';
export const DEFAULT_LIGHT_THEME_COLOR = '#ffffff';

const DARK_VIP_THEME_COLORS: Record<AdminVipThemeId, string> = {
  default: DEFAULT_DARK_THEME_COLOR,
  ink: '#141311',
  matcha: '#0f1914',
  aurora: '#081224',
  midnight: '#090c14',
};

const LIGHT_VIP_THEME_COLORS: Record<AdminVipThemeId, string> = {
  default: DEFAULT_LIGHT_THEME_COLOR,
  ink: '#faf7f0',
  matcha: '#f6faf2',
  aurora: '#eaf3fb',
  midnight: '#fffdf8',
};

/**
 * Resolves the exact browser/PWA system bar color (`meta[name="theme-color"]`)
 * so Android/iOS top & bottom system bars blend seamlessly into the active
 * Dark/Light mode and VIP Theme without ever showing an unwanted green strip.
 */
export function resolveSystemThemeColor(
  themeMode: ThemeMode,
  vipThemeId: AdminVipThemeId = 'default'
): string {
  const palette =
    themeMode === 'dark' ? DARK_VIP_THEME_COLORS : LIGHT_VIP_THEME_COLORS;
  return palette[vipThemeId] ?? (themeMode === 'dark' ? DEFAULT_DARK_THEME_COLOR : DEFAULT_LIGHT_THEME_COLOR);
}

/**
 * Synchronizes all `<meta name="theme-color">` tags (creating one if missing)
 * and aligns root html/body background colors with the resolved theme color.
 */
export function applySystemThemeColor(
  themeMode: ThemeMode,
  vipThemeId: AdminVipThemeId = 'default',
  doc: Document | null = typeof document !== 'undefined' ? document : null
): string {
  const color = resolveSystemThemeColor(themeMode, vipThemeId);
  if (!doc) return color;

  const existingMetas = doc.querySelectorAll('meta[name="theme-color"]');
  if (existingMetas.length > 0) {
    existingMetas.forEach((meta) => {
      meta.setAttribute('content', color);
    });
  } else if (doc.head) {
    const meta = doc.createElement('meta');
    meta.setAttribute('name', 'theme-color');
    meta.setAttribute('content', color);
    doc.head.appendChild(meta);
  }

  if (doc.documentElement) {
    doc.documentElement.style.backgroundColor = color;
  }

  return color;
}
