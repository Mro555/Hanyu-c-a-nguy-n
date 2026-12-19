export const VOCAB_NOTES_STORAGE_KEY = 'vocabNotes';

/**
 * Safely parse persisted personal vocabulary notes (hanzi -> note text) from localStorage JSON.
 */
export function parseVocabNotes(raw: string | null): Record<string, string> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const clean: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof key === 'string' && key.trim() && typeof value === 'string') {
        const normalized = value.trim();
        if (normalized) {
          clean[key] = value.replace(/\r\n/g, '\n').trim();
        }
      }
    }
    return clean;
  } catch {
    return {};
  }
}

/**
 * Load all saved personal vocabulary notes from localStorage.
 */
export function loadVocabNotes(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    return parseVocabNotes(window.localStorage.getItem(VOCAB_NOTES_STORAGE_KEY));
  } catch {
    return {};
  }
}

/**
 * Pure helper to set or clear a personal note for a Hanzi entry.
 * Preserves internal line breaks for multi-line mnemonic stories; removes the entry if empty.
 */
export function updateVocabNoteMap(
  current: Record<string, string>,
  hanzi: string,
  rawNote: string
): Record<string, string> {
  const key = hanzi.trim();
  if (!key) return current;

  const cleaned = rawNote.replace(/\r\n/g, '\n').trim();
  const next = { ...current };
  if (!cleaned) {
    delete next[key];
  } else {
    next[key] = cleaned;
  }
  return next;
}

/**
 * Persist personal vocabulary notes map to localStorage under `vocabNotes`.
 */
export function saveVocabNotesToStorage(notes: Record<string, string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VOCAB_NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // ignore storage quota / privacy mode errors
  }
}
