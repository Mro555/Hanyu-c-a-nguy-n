/**
 * Safe Mobile Micro-Haptic Feedback utility (#6).
 * Uses `navigator.vibrate` with full feature detection so iOS Safari and desktop
 * browsers gracefully no-op without throwing any error.
 */

export const STORAGE_HAPTIC_ENABLED_KEY = 'hanyu_haptic_enabled';
export const HAPTIC_TAP_DEBOUNCE_MS = 35;

export const HAPTIC_PATTERNS = {
  tap: 10,
  success: [12, 40, 18] as readonly number[],
  error: [25, 35, 25] as readonly number[],
} as const;

export function resolveHapticEnabled(saved: string | null): boolean {
  if (saved === 'false' || saved === '0') return false;
  return true;
}

let cachedHapticEnabled: boolean | null = null;
let lastTapAtMs = -1;

export function loadHapticEnabled(): boolean {
  try {
    const enabled = resolveHapticEnabled(
      window.localStorage.getItem(STORAGE_HAPTIC_ENABLED_KEY)
    );
    cachedHapticEnabled = enabled;
    return enabled;
  } catch {
    cachedHapticEnabled = true;
    return true;
  }
}

export function saveHapticEnabled(enabled: boolean): void {
  cachedHapticEnabled = enabled;
  try {
    window.localStorage.setItem(STORAGE_HAPTIC_ENABLED_KEY, String(enabled));
  } catch {
    // ignore storage errors
  }
}

export function isHapticEnabled(): boolean {
  if (cachedHapticEnabled !== null) {
    return cachedHapticEnabled;
  }
  return loadHapticEnabled();
}

export function setHapticEnabled(enabled: boolean): void {
  cachedHapticEnabled = enabled;
}

export function resetHapticStateForTests(): void {
  cachedHapticEnabled = null;
  lastTapAtMs = -1;
}

function safeVibrate(pattern: number | readonly number[]): boolean {
  if (!isHapticEnabled()) return false;
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) {
    return false;
  }
  if (typeof navigator.vibrate !== 'function') {
    return false;
  }
  try {
    const arg = typeof pattern === 'number' ? pattern : [...pattern];
    return Boolean(navigator.vibrate(arg));
  } catch {
    return false;
  }
}

/** Ultra-short 10ms tactile tap on button press, flashcard flip, or opening a vocab word. */
export function hapticTap(): boolean {
  const nowMs =
    typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (lastTapAtMs >= 0 && nowMs - lastTapAtMs < HAPTIC_TAP_DEBOUNCE_MS) {
    return false;
  }
  lastTapAtMs = nowMs;
  return safeVibrate(HAPTIC_PATTERNS.tap);
}

/** Crisp double-pulse [12, 40, 18] on correct answers or scoring points. */
export function hapticSuccess(): boolean {
  return safeVibrate(HAPTIC_PATTERNS.success);
}

/** Distinct alert pulse [25, 35, 25] on wrong answers or losing a heart. */
export function hapticError(): boolean {
  return safeVibrate(HAPTIC_PATTERNS.error);
}
