import { useEffect, useRef, useState } from 'react';
import {
  isCard3dFxEnabled,
  subscribeCard3dFxEnabled,
} from '../utils/card3dEffects';

/**
 * Shared Spotlight Border Glow grid controller (#3):
 * Attach the returned ref to any grid/list container whose cards carry `.spotlight-card`.
 * Updates `--spot-x` and `--spot-y` on every `.spotlight-card` relative to each card's bounds
 * using passive pointer listeners + rAF throttling so nearby borders softly catch the light too.
 */
export function useSpotlightGrid<T extends HTMLElement = HTMLDivElement>() {
  const containerRef = useRef<T | null>(null);
  const [fxEnabled, setFxEnabled] = useState<boolean>(() => isCard3dFxEnabled());

  useEffect(() => {
    setFxEnabled(isCard3dFxEnabled());
    return subscribeCard3dFxEnabled(setFxEnabled);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const clearAll = () => {
      const cards = container.querySelectorAll<HTMLElement>('.spotlight-card');
      cards.forEach((card) => {
        card.style.removeProperty('--spot-x');
        card.style.removeProperty('--spot-y');
        card.removeAttribute('data-spot-active');
      });
    };

    if (!fxEnabled) {
      clearAll();
      return;
    }

    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      clearAll();
      return;
    }

    let rafId: number | null = null;
    let lastX = -9999;
    let lastY = -9999;

    const flush = () => {
      rafId = null;
      const cards = container.querySelectorAll<HTMLElement>('.spotlight-card');
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const localX = lastX - rect.left;
        const localY = lastY - rect.top;
        // Only mark active if cursor/finger is within 240px of this card's bounds
        const nearX = localX >= -240 && localX <= rect.width + 240;
        const nearY = localY >= -240 && localY <= rect.height + 240;
        if (nearX && nearY) {
          card.style.setProperty('--spot-x', `${localX.toFixed(1)}px`);
          card.style.setProperty('--spot-y', `${localY.toFixed(1)}px`);
          card.setAttribute('data-spot-active', 'true');
        } else if (card.hasAttribute('data-spot-active')) {
          card.removeAttribute('data-spot-active');
          card.style.removeProperty('--spot-x');
          card.style.removeProperty('--spot-y');
        }
      });
    };

    const onPointer = (e: PointerEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    const onLeave = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      clearAll();
    };

    container.addEventListener('pointermove', onPointer, { passive: true });
    container.addEventListener('pointerdown', onPointer, { passive: true });
    container.addEventListener('pointerleave', onLeave, { passive: true });
    container.addEventListener('pointercancel', onLeave, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      container.removeEventListener('pointermove', onPointer);
      container.removeEventListener('pointerdown', onPointer);
      container.removeEventListener('pointerleave', onLeave);
      container.removeEventListener('pointercancel', onLeave);
      clearAll();
    };
  }, [fxEnabled]);

  return { containerRef, spotlightEnabled: fxEnabled };
}
