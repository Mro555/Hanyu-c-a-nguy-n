/**
 * Safe cross-browser Fullscreen API helpers (including Safari webkit fallbacks).
 * Strictly user-initiated — never auto-triggers on app boot so mobile standalone
 * PWA keeps the real system status bar visible until the user taps the toggle.
 */

export interface FullscreenDocumentLike {
  fullscreenElement?: Element | null;
  webkitFullscreenElement?: Element | null;
  fullscreenEnabled?: boolean;
  webkitFullscreenEnabled?: boolean;
  exitFullscreen?: () => Promise<void> | void;
  webkitExitFullscreen?: () => Promise<void> | void;
  documentElement?: {
    requestFullscreen?: () => Promise<void> | void;
    webkitRequestFullscreen?: () => Promise<void> | void;
  } | null;
  addEventListener?: (type: string, listener: EventListenerOrEventListenerObject) => void;
  removeEventListener?: (type: string, listener: EventListenerOrEventListenerObject) => void;
}

export interface FullscreenToggleResult {
  ok: boolean;
  isFullscreen: boolean;
  message?: string;
}

export const FULLSCREEN_UNSUPPORTED_MESSAGE =
  'Trình duyệt này không hỗ trợ ẩn thanh trạng thái';

export function getFullscreenElement(
  doc: FullscreenDocumentLike | null | undefined = typeof document !== 'undefined'
    ? (document as unknown as FullscreenDocumentLike)
    : null
): Element | null {
  if (!doc) return null;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

export function isFullscreenActive(
  doc: FullscreenDocumentLike | null | undefined = typeof document !== 'undefined'
    ? (document as unknown as FullscreenDocumentLike)
    : null
): boolean {
  return Boolean(getFullscreenElement(doc));
}

export function isFullscreenSupported(
  doc: FullscreenDocumentLike | null | undefined = typeof document !== 'undefined'
    ? (document as unknown as FullscreenDocumentLike)
    : null
): boolean {
  if (!doc || !doc.documentElement) return false;
  const hasRequest =
    typeof doc.documentElement.requestFullscreen === 'function' ||
    typeof doc.documentElement.webkitRequestFullscreen === 'function';
  if (!hasRequest) return false;
  if (doc.fullscreenEnabled === false && doc.webkitFullscreenEnabled !== true) {
    return false;
  }
  return true;
}

export async function toggleDocumentFullscreen(
  doc: FullscreenDocumentLike | null | undefined = typeof document !== 'undefined'
    ? (document as unknown as FullscreenDocumentLike)
    : null
): Promise<FullscreenToggleResult> {
  if (!doc) {
    return {
      ok: false,
      isFullscreen: false,
      message: FULLSCREEN_UNSUPPORTED_MESSAGE,
    };
  }

  try {
    if (isFullscreenActive(doc)) {
      if (typeof doc.exitFullscreen === 'function') {
        await doc.exitFullscreen();
        return { ok: true, isFullscreen: false };
      }
      if (typeof doc.webkitExitFullscreen === 'function') {
        await doc.webkitExitFullscreen();
        return { ok: true, isFullscreen: false };
      }
      return {
        ok: false,
        isFullscreen: isFullscreenActive(doc),
        message: FULLSCREEN_UNSUPPORTED_MESSAGE,
      };
    }

    if (!isFullscreenSupported(doc)) {
      return {
        ok: false,
        isFullscreen: false,
        message: FULLSCREEN_UNSUPPORTED_MESSAGE,
      };
    }

    const root = doc.documentElement!;
    if (typeof root.requestFullscreen === 'function') {
      await root.requestFullscreen();
      return { ok: true, isFullscreen: true };
    }
    if (typeof root.webkitRequestFullscreen === 'function') {
      await root.webkitRequestFullscreen();
      return { ok: true, isFullscreen: true };
    }

    return {
      ok: false,
      isFullscreen: false,
      message: FULLSCREEN_UNSUPPORTED_MESSAGE,
    };
  } catch {
    return {
      ok: false,
      isFullscreen: isFullscreenActive(doc),
      message: FULLSCREEN_UNSUPPORTED_MESSAGE,
    };
  }
}

export function subscribeFullscreenChange(
  onChange: (active: boolean) => void,
  doc: FullscreenDocumentLike | null | undefined = typeof document !== 'undefined'
    ? (document as unknown as FullscreenDocumentLike)
    : null
): () => void {
  if (!doc || typeof doc.addEventListener !== 'function' || typeof doc.removeEventListener !== 'function') {
    return () => {};
  }

  const handler = () => {
    onChange(isFullscreenActive(doc));
  };

  doc.addEventListener('fullscreenchange', handler);
  doc.addEventListener('webkitfullscreenchange', handler);

  return () => {
    doc.removeEventListener?.('fullscreenchange', handler);
    doc.removeEventListener?.('webkitfullscreenchange', handler);
  };
}
