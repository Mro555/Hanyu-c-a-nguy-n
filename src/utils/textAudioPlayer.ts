import { DialogueLine, HskCurriculum, LessonText, VocabItem } from '../types/lesson';

export const PLAYBACK_SPEED_OPTIONS = [0.5, 0.75, 0.9, 1.0, 1.1, 1.25, 1.5] as const;

export const STORAGE_AUTOSCROLL_LEAD_KEY = 'hanyu_autoscroll_lead_v1';
export const AUTOSCROLL_LEAD_CHANGED_EVENT = 'hanyu:autoscroll-lead-changed';
export const DEFAULT_AUTOSCROLL_LEAD_SEC = 0.8;
export const MIN_AUTOSCROLL_LEAD_SEC = 0.5;
export const MAX_AUTOSCROLL_LEAD_SEC = 1.5;
export const AUTOSCROLL_LEAD_STEP_SEC = 0.05;

export interface LineTiming {
  id: string;
  index: number;
  startTime: number;
  endTime: number;
}

/**
 * Curriculum-aware textbook MP3 URL mapper.
 * HSK 3: lessonId 1..18, textIndex 0..3 -> /audio/hsk3/${lessonId}-${trackNum}.mp3
 * HSK 4: lessonId 1..20, textIndex 0..3 -> /audio/hsk4/${lessonId}-${trackNum}.mp3
 * Formula: trackNum = textIndex * 2 + 1 (1, 3, 5, 7 for Bài khóa 1–4).
 */
export function getTextAudioUrl(
  lessonId: number,
  textIndex: number,
  curriculum: HskCurriculum = 'hsk3'
): string {
  const trackNum = textIndex * 2 + 1;
  const folder = curriculum === 'hsk4' ? 'hsk4' : 'hsk3';
  return `/audio/${folder}/${lessonId}-${trackNum}.mp3`;
}

/**
 * Prefer explicit audioUrl on LessonText when provided; otherwise derive textbook MP3 URL.
 */
export function resolveTextAudioUrl(
  lessonId: number,
  textIndex: number,
  audioUrl?: string,
  curriculum: HskCurriculum = 'hsk3'
): string {
  const trimmed = audioUrl?.trim();
  if (trimmed) return trimmed;
  return getTextAudioUrl(lessonId, textIndex, curriculum);
}

/**
 * Count CJK Hanzi characters in a Chinese sentence for weighted timing estimation.
 */
export function countHanziChars(text: string): number {
  const matches = text.match(/[\u4e00-\u9fff]/g);
  return matches ? matches.length : 0;
}

/**
 * Estimate canonical 1.0x duration (in seconds) for Web Speech TTS fallback playback.
 */
export function estimateTtsDuration(lines: DialogueLine[]): number {
  if (lines.length === 0) return 0;
  const totalWeight = lines.reduce(
    (sum, line) => sum + countHanziChars(line.cn) + 4,
    0
  );
  const estimated = 0.6 + totalWeight * 0.24;
  return Math.max(3, Math.round(estimated * 10) / 10);
}

/**
 * Compute per-line startTime / endTime intervals from actual audio duration.
 * Subtracts introOffset = Math.min(1.5, duration * 0.05) and distributes remaining
 * duration proportionally by (hanziCount + 4). Manual line timestamps take precedence.
 */
export function computeLineTimings(
  lines: DialogueLine[],
  duration: number
): LineTiming[] {
  if (lines.length === 0 || !Number.isFinite(duration) || duration <= 0) {
    return lines.map((line, index) => ({
      id: line.id,
      index,
      startTime: line.startTime ?? 0,
      endTime: line.endTime ?? 0,
    }));
  }

  const introOffset = Math.min(1.5, duration * 0.05);
  const usable = Math.max(0, duration - introOffset);
  const weights = lines.map((line) => countHanziChars(line.cn) + 4);
  const totalWeight = weights.reduce((acc, w) => acc + w, 0) || 1;

  let accWeight = 0;
  return lines.map((line, index) => {
    const estStart = introOffset + (accWeight / totalWeight) * usable;
    accWeight += weights[index];
    const estEnd = introOffset + (accWeight / totalWeight) * usable;

    const startTime =
      typeof line.startTime === 'number' && Number.isFinite(line.startTime)
        ? line.startTime
        : estStart;
    const endTime =
      typeof line.endTime === 'number' && Number.isFinite(line.endTime)
        ? line.endTime
        : estEnd;

    return {
      id: line.id,
      index,
      startTime,
      endTime: Math.max(startTime, endTime),
    };
  });
}

/**
 * Resolve the active line index for a given playback timestamp.
 */
export function findActiveLineIndex(
  timings: LineTiming[],
  currentTime: number
): number {
  if (timings.length === 0) return -1;
  if (!Number.isFinite(currentTime) || currentTime < 0) return 0;

  if (currentTime < timings[0].startTime) {
    return 0;
  }

  for (let i = 0; i < timings.length; i++) {
    const item = timings[i];
    if (currentTime >= item.startTime && currentTime < item.endTime) {
      return i;
    }
  }

  // Handle gaps between manual timestamps by finding the last started line
  for (let i = timings.length - 1; i >= 0; i--) {
    if (currentTime >= timings[i].startTime) {
      return i;
    }
  }

  return 0;
}

/**
 * Clamp seek timestamp within [0, duration].
 */
export function clampSeekTime(
  currentTime: number,
  deltaSeconds: number,
  duration: number
): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  const safeCurrent = Number.isFinite(currentTime) ? currentTime : 0;
  return Math.max(0, Math.min(duration, safeCurrent + deltaSeconds));
}

/**
 * Format seconds as mm:ss.
 */
export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const totalSec = Math.floor(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Extract vocabulary items belonging to or appearing in the active LessonText.
 * Items assigned to this textGroup appear first (by stt), followed by other
 * lesson vocabulary words that also appear in the text.
 */
export function extractTextVocabulary(
  lessonText: LessonText,
  lessonVocabulary: VocabItem[]
): VocabItem[] {
  const fullCn = lessonText.lines.map((line) => line.cn).join('\n');
  const primary: VocabItem[] = [];
  const reused: VocabItem[] = [];

  for (const item of lessonVocabulary) {
    const appearsInText = fullCn.includes(item.hanzi);
    if (item.textGroup === lessonText.index && appearsInText) {
      primary.push(item);
    } else if (appearsInText) {
      reused.push(item);
    }
  }

  // Fallback: if a custom/imported lesson has textGroup items not matched verbatim, include them
  if (primary.length === 0 && reused.length === 0) {
    return lessonVocabulary.filter((item) => item.textGroup === lessonText.index);
  }

  return [...primary, ...reused];
}

/**
 * Find the set of vocab hanzi appearing inside a specific dialogue line.
 */
export function getVocabInLine(
  lineCn: string,
  textVocab: VocabItem[]
): Set<string> {
  const matched = new Set<string>();
  if (!lineCn) return matched;
  for (const item of textVocab) {
    if (item.hanzi && lineCn.includes(item.hanzi)) {
      matched.add(item.hanzi);
    }
  }
  return matched;
}

/**
 * Clamp auto-scroll lead offset strictly within [0.5, 1.5] seconds (2-decimal clean rounding).
 */
export function clampAutoScrollLeadSec(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_AUTOSCROLL_LEAD_SEC;
  const clamped = Math.max(
    MIN_AUTOSCROLL_LEAD_SEC,
    Math.min(MAX_AUTOSCROLL_LEAD_SEC, value)
  );
  return Math.round(clamped * 100) / 100;
}

/**
 * Load persisted auto-scroll lead offset from localStorage (`hanyu_autoscroll_lead_v1`).
 * Defaults to 0.8s and always returns a clamped value in [0.5, 1.5].
 */
export function loadAutoScrollLeadSec(
  storage?: Pick<Storage, 'getItem'> | null
): number {
  try {
    const store =
      storage !== undefined
        ? storage
        : typeof window !== 'undefined'
          ? window.localStorage
          : null;
    if (!store) return DEFAULT_AUTOSCROLL_LEAD_SEC;
    const raw = store.getItem(STORAGE_AUTOSCROLL_LEAD_KEY);
    if (raw === null || raw.trim() === '') return DEFAULT_AUTOSCROLL_LEAD_SEC;
    const parsed = Number.parseFloat(raw);
    return clampAutoScrollLeadSec(parsed);
  } catch {
    return DEFAULT_AUTOSCROLL_LEAD_SEC;
  }
}

/**
 * Save auto-scroll lead offset to localStorage (`hanyu_autoscroll_lead_v1`)
 * and broadcast a window event so Cloud Sync & any mounted listeners stay in sync.
 */
export function saveAutoScrollLeadSec(
  seconds: number,
  storage?: Pick<Storage, 'setItem'> | null,
  options?: { silent?: boolean }
): number {
  const clamped = clampAutoScrollLeadSec(seconds);
  try {
    const store =
      storage !== undefined
        ? storage
        : typeof window !== 'undefined'
          ? window.localStorage
          : null;
    store?.setItem(STORAGE_AUTOSCROLL_LEAD_KEY, String(clamped));
  } catch {
    // ignore quota / restricted storage errors
  }

  if (!options?.silent && typeof window !== 'undefined') {
    try {
      window.dispatchEvent(
        new CustomEvent(AUTOSCROLL_LEAD_CHANGED_EVENT, {
          detail: { seconds: clamped, source: 'local' },
        })
      );
    } catch {
      // ignore if CustomEvent unavailable
    }
  }

  return clamped;
}

/**
 * Format lead offset for live analog slider readout (e.g. "+0.80s").
 */
export function formatAutoScrollLeadLabel(seconds: number): string {
  return `+${clampAutoScrollLeadSec(seconds).toFixed(2)}s`;
}

/**
 * Compute lead-adjusted effective time for early dialogue highlight & Auto-scroll:
 * effectiveTime = Math.min(duration || Infinity, currentTime + autoScrollLeadSec)
 */
export function computeEffectiveSyncTime(
  currentTime: number,
  duration: number,
  leadSec: number
): number {
  const safeCurrent =
    Number.isFinite(currentTime) && currentTime > 0 ? currentTime : 0;
  const safeDuration =
    Number.isFinite(duration) && duration > 0 ? duration : Infinity;
  const safeLead = clampAutoScrollLeadSec(leadSec);
  return Math.min(safeDuration, safeCurrent + safeLead);
}

