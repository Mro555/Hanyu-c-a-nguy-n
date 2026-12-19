import {
  PinyinDisplayMode,
  ReadingSettings,
  SlideViewMode,
  ThemeMode,
} from '../types/lesson';

export const STORAGE_VIEW_MODE_KEY = 'hsk3_slide_view_mode_v1';
export const STORAGE_THEME_KEY = 'hsk3_theme_mode_v1';
export const STORAGE_READING_SETTINGS_KEY = 'hsk3_reading_settings_v1';
export const MOBILE_AUTO_BREAKPOINT = 768;

export const DEFAULT_READING_SETTINGS: ReadingSettings = {
  pinyinMode: 'all',
  showTranslation: true,
  speechRate: 1.0,
  teacherMode: false,
  maskedSpeaker: null,
};

const VALID_PINYIN_MODES: readonly PinyinDisplayMode[] = ['all', 'vocab', 'none'];
const VALID_SPEECH_RATES = [0.75, 1.0, 1.25];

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
