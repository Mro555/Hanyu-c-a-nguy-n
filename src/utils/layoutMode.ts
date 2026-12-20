import {
  PinyinDisplayMode,
  ReadingSettings,
  SlideFontSize,
  SlideViewMode,
  ThemeMode,
} from '../types/lesson';

export const STORAGE_VIEW_MODE_KEY = 'hsk3_slide_view_mode_v1';
export const STORAGE_THEME_KEY = 'hsk3_theme_mode_v1';
export const STORAGE_READING_SETTINGS_KEY = 'hsk3_reading_settings_v1';
export const STORAGE_SLIDE_FONT_SIZE_KEY = 'slideFontSize';
export const STORAGE_PRISM_CURSOR_KEY = 'prismCursorEnabled';
export const MOBILE_AUTO_BREAKPOINT = 768;

export const SLIDE_FONT_SCALE_MAP: Record<SlideFontSize, number> = {
  small: 1.15,
  medium: 1.4,
  large: 1.65,
};

export const DEFAULT_READING_SETTINGS: ReadingSettings = {
  pinyinMode: 'all',
  showTranslation: true,
  speechRate: 1.0,
  teacherMode: false,
  maskedSpeaker: null,
};

const VALID_PINYIN_MODES: readonly PinyinDisplayMode[] = ['all', 'vocab', 'none'];
const VALID_SPEECH_RATES = [0.5, 0.75, 0.9, 1.0, 1.1, 1.25, 1.5];

/**
 * Determine initial slide layout mode from saved localStorage preference
 * or automatic viewport width detection (< 768px defaults to 9:16 phone mode).
 */
export function resolveInitialViewMode(
  saved: string | null,
  viewportWidth: number
): SlideViewMode {
  if (saved === 'desktop' || saved === 'mobile') {
    return saved;
  }
  return viewportWidth < MOBILE_AUTO_BREAKPOINT ? 'mobile' : 'desktop';
}

/**
 * Resolve initial Light/Dark theme mode (defaults to 'light').
 */
export function resolveInitialTheme(saved: string | null): ThemeMode {
  return saved === 'dark' ? 'dark' : 'light';
}

/**
 * Resolve initial slide font size from localStorage ('slideFontSize'),
 * defaulting to 'medium' (Vừa · 1.40x) so slide content fills whitespace comfortably.
 */
export function resolveInitialSlideFontSize(saved: string | null): SlideFontSize {
  if (saved === 'small' || saved === 'medium' || saved === 'large') {
    return saved;
  }
  return 'medium';
}

/**
 * Resolve initial Liquid Glass Prism Cursor toggle from localStorage (defaults to true).
 */
export function resolveInitialPrismCursor(saved: string | null): boolean {
  if (saved === 'false') return false;
  return true;
}

/**
 * Safely parse and validate persisted reading settings from localStorage JSON.
 */
export function parsePersistedReadingSettings(
  raw: string | null
): ReadingSettings {
  if (!raw) return { ...DEFAULT_READING_SETTINGS };
  try {
    const parsed = JSON.parse(raw) as Partial<ReadingSettings>;
    const pinyinMode = VALID_PINYIN_MODES.includes(
      parsed.pinyinMode as PinyinDisplayMode
    )
      ? (parsed.pinyinMode as PinyinDisplayMode)
      : DEFAULT_READING_SETTINGS.pinyinMode;
    const showTranslation =
      typeof parsed.showTranslation === 'boolean'
        ? parsed.showTranslation
        : DEFAULT_READING_SETTINGS.showTranslation;
    const speechRate =
      typeof parsed.speechRate === 'number' &&
      VALID_SPEECH_RATES.includes(parsed.speechRate)
        ? parsed.speechRate
        : DEFAULT_READING_SETTINGS.speechRate;
    const teacherMode =
      typeof parsed.teacherMode === 'boolean'
        ? parsed.teacherMode
        : DEFAULT_READING_SETTINGS.teacherMode;
    return {
      pinyinMode,
      showTranslation,
      speechRate,
      teacherMode,
      maskedSpeaker: null,
    };
  } catch {
    return { ...DEFAULT_READING_SETTINGS };
  }
}

/**
 * Classify a touch gesture into a horizontal slide swipe ('next' | 'prev')
 * while ignoring vertical scrolls and accidental taps.
 */
export function detectSwipeDirection(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  minDistance = 48
): 'next' | 'prev' | null {
  const dx = endX - startX;
  const dy = endY - startY;
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);

  if (absX < minDistance) return null;
  if (absX <= absY * 1.25) return null;

  return dx < 0 ? 'next' : 'prev';
}
