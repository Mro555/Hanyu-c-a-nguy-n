/**
 * Circular View-Transition Theme Reveal utility (#1).
 * Expands the newly toggled Light/Dark theme outward in a smooth 550ms circle
 * originating from the exact coordinates of the clicked theme button.
 * Gracefully falls back to standard CSS theme transition when unsupported.
 */

import { flushSync } from 'react-dom';
import { ThemeMode } from '../types/lesson';

export const THEME_REVEAL_DURATION_MS = 550;
export const THEME_REVEAL_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

export interface ThemeRevealOrigin {
  x: number;
  y: number;
}

/**
 * Pure helper computing the exact circular radius from (originX, originY)
 * to the farthest corner of a viewport (viewportW x viewportH).
 */
export function computeMaxRevealRadius(
  originX: number,
  originY: number,
  viewportW: number,
  viewportH: number
): number {
  const safeW = Math.max(1, viewportW);
  const safeH = Math.max(1, viewportH);
  const clampedX = Math.max(0, Math.min(safeW, originX));
  const clampedY = Math.max(0, Math.min(safeH, originY));
  const maxDx = Math.max(clampedX, safeW - clampedX);
  const maxDy = Math.max(clampedY, safeH - clampedY);
  return Math.ceil(Math.hypot(maxDx, maxDy));
}

export function applyThemeClassesToRoot(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (mode === 'dark') {
    root.classList.add('dark');
    root.setAttribute('data-theme', 'dark');
  } else {
    root.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
  }
}

export function extractThemeRevealOrigin(
  event?: {
    clientX?: number;
    clientY?: number;
    currentTarget?: EventTarget | null;
  }
): ThemeRevealOrigin {
  if (typeof window === 'undefined') {
    return { x: 0, y: 0 };
  }

  if (
    event &&
    typeof event.clientX === 'number' &&
    typeof event.clientY === 'number' &&
    (event.clientX > 0 || event.clientY > 0)
  ) {
    return { x: event.clientX, y: event.clientY };
  }

  if (event?.currentTarget instanceof Element) {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return {
        x: Math.round(rect.left + rect.width / 2),
        y: Math.round(rect.top + rect.height / 2),
      };
    }
  }

  return {
    x: Math.round(window.innerWidth / 2),
    y: Math.round(window.innerHeight / 2),
  };
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void | Promise<void>) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

/**
 * Runs the circular View Transition reveal from `(origin.x, origin.y)` when
 * `document.startViewTransition` is supported and reduced motion is off.
 * Always commits `commitState()` cleanly even on fallback browsers.
 */
export function runCircularThemeTransition(
  nextMode: ThemeMode,
  origin: ThemeRevealOrigin,
  commitState: () => void
): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    commitState();
    return false;
  }

  const reducedMotion = window.matchMedia?.(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const doc = document as DocumentWithViewTransition;

  if (reducedMotion || typeof doc.startViewTransition !== 'function') {
    commitState();
    applyThemeClassesToRoot(nextMode);
    return false;
  }

  const x = Math.round(origin.x);
  const y = Math.round(origin.y);
  const endRadius = computeMaxRevealRadius(
    x,
    y,
    window.innerWidth,
    window.innerHeight
  );

  try {
    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        commitState();
      });
      applyThemeClassesToRoot(nextMode);
    });

    void transition.ready
      .then(() => {
        try {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: THEME_REVEAL_DURATION_MS,
              easing: THEME_REVEAL_EASING,
              pseudoElement: '::view-transition-new(root)',
            }
          );
        } catch {
          // Ignore pseudo-element animation errors on partial implementations
        }
      })
      .catch(() => {
        // ViewTransition skipped or interrupted — theme state is already applied
      });

    return true;
  } catch {
    commitState();
    applyThemeClassesToRoot(nextMode);
    return false;
  }
}
