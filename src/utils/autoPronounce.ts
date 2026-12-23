import { speakChinese } from './speech';

/**
 * Per-account localStorage key for the global "🔊 Auto phát âm" switch.
 * Registered in MANAGED_PROFILE_EXACT_KEYS so every user & Admin profile persists independently.
 */
export const STORAGE_AUTO_PRONOUNCE_KEY = 'hanyu_auto_pronounce_v1';

/**
 * Default state for "🔊 Auto phát âm" (enabled by default).
 */
export const DEFAULT_AUTO_PRONOUNCE = true;

/**
 * Resolve persisted Auto-Pronounce boolean from localStorage (defaults to true).
 */
export function resolveInitialAutoPronounce(saved: string | null): boolean {
  if (saved === 'false' || saved === '0') return false;
  if (saved === 'true' || saved === '1') return true;
  return DEFAULT_AUTO_PRONOUNCE;
}

function hasSpeakableChinese(text: string | null | undefined): boolean {
  if (!text) return false;
  return text.trim().length > 0;
}

/**
 * Trigger 1: Clicking/selecting a Chinese word to view its meaning
 * (Word Lookup Popover OR Native Reading / Đọc bản xứ tooltip).
 */
export function shouldAutoSpeakWordLookup(
  autoPronounce: boolean,
  hanzi: string | null | undefined
): boolean {
  return autoPronounce && hasSpeakableChinese(hanzi);
}

/**
 * Trigger 2: Expanding a vocabulary accordion card on the "Từ mới" (VocabSlide) page.
 * Strictly returns false when collapsing a card back to closed (-1).
 */
export function shouldAutoSpeakVocabExpand(
  autoPronounce: boolean,
  nextActiveIndex: number,
  hanzi: string | null | undefined
): boolean {
  if (!autoPronounce) return false;
  if (!Number.isInteger(nextActiveIndex) || nextActiveIndex < 0) return false;
  return hasSpeakableChinese(hanzi);
}

/**
 * Trigger 3A (Flashcard Normal & SRS Pro):
 * Auto-pronounce when switching to a new card ONLY IF the front face displays Hanzi
 * (`reverseSides === false`). When front face displays Vietnamese (`reverseSides === true`),
 * keep silent until the user flips the card so it doesn't spoil the answer.
 */
export function shouldAutoSpeakFlashcardOnCardChange(
  autoPronounce: boolean,
  reverseSides: boolean,
  hanzi: string | null | undefined
): boolean {
  if (!autoPronounce || reverseSides) return false;
  return hasSpeakableChinese(hanzi);
}

/**
 * Trigger 3B (Flashcard Normal & SRS Pro):
 * Auto-pronounce when flipping a card ONLY IF flipping reveals the Hanzi face
 * (`reverseSides === true` and `prevFlipped === false && nextFlipped === true`).
 */
export function shouldAutoSpeakFlashcardOnFlip(
  autoPronounce: boolean,
  reverseSides: boolean,
  prevFlipped: boolean,
  nextFlipped: boolean,
  hanzi: string | null | undefined
): boolean {
  if (!autoPronounce || !reverseSides) return false;
  if (prevFlipped || !nextFlipped) return false;
  return hasSpeakableChinese(hanzi);
}

/**
 * Shared instant Chinese auto-pronunciation helper.
 * Cancels any currently queued utterance immediately before speaking (handled inside speakChinese)
 * and automatically ducks BGM + Focus Mixer white noise via bgmPlayer ducking hooks.
 */
export function speakAutoChinese(text: string, rate = 1.0): void {
  const clean = text.trim();
  if (!clean) return;
  speakChinese(clean, rate);
}
