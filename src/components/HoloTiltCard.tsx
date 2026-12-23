import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  computeHoloTilt,
  DEFAULT_HOLO_MAX_DEG,
  isCard3dFxEnabled,
  subscribeCard3dFxEnabled,
} from '../utils/card3dEffects';

export interface HoloTiltCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** Maximum 3D tilt angle in degrees (default 7deg) */
  maxDeg?: number;
  /** Also mark this card as a spotlight-border-glow target (Effect #3) */
  enableSpotlight?: boolean;
  /** Optional rounded class matching inner card so hologram foil clips cleanly (default rounded-2xl) */
  foilRoundedClass?: string;
  /** Optional disable flag (e.g., when an inner editor/write-pad is open) */
  disabled?: boolean;
  'data-testid'?: string;
}

/**
 * Reusable 3D Hologram Tilt wrapper (#2):
 * - Applies gentle ±7deg `perspective(900px) rotateX(...) rotateY(...)` ONLY to the outer
 *   wrapper so any inner 3D flip (`rotateY(180deg)`) on Flashcards stays 100% isolated.
 * - Sweeps a subtle pastel iridescent Hologram Foil band (`mix-blend-mode: soft-light`,
 *   `pointer-events: none`) synced to pointer tilt; springs smoothly back to 0deg on exit.
 * - Respects `prefers-reduced-motion` and the global `✨ Hiệu ứng 3D & Ánh sáng thẻ` toggle.
 */
export function HoloTiltCard({
  children,
  className = '',
  style,
  maxDeg = DEFAULT_HOLO_MAX_DEG,
  enableSpotlight = false,
  foilRoundedClass = 'rounded-2xl',
  disabled = false,
  'data-testid': dataTestId,
}: HoloTiltCardProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingCoordsRef = useRef<{ x: number; y: number } | null>(null);
  const [fxEnabled, setFxEnabled] = useState<boolean>(() => isCard3dFxEnabled());

  useEffect(() => {
    setFxEnabled(isCard3dFxEnabled());
    return subscribeCard3dFxEnabled(setFxEnabled);
  }, []);

  const resetTilt = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingCoordsRef.current = null;
    const el = outerRef.current;
    if (!el) return;
    el.removeAttribute('data-holo-active');
    el.style.setProperty('--holo-rx', '0deg');
    el.style.setProperty('--holo-ry', '0deg');
    el.style.setProperty('--holo-angle', '118deg');
    el.style.setProperty('--holo-x', '50%');
    el.style.setProperty('--holo-y', '50%');
    el.style.setProperty('--holo-opacity', '0');
  }, []);

  useEffect(() => {
    if (!fxEnabled || disabled) {
      resetTilt();
    }
  }, [fxEnabled, disabled, resetTilt]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const flushTilt = useCallback(() => {
    rafRef.current = null;
    const coords = pendingCoordsRef.current;
    const el = outerRef.current;
    if (!coords || !el) return;

    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const localX = coords.x - rect.left;
    const localY = coords.y - rect.top;
    const normX = (localX / rect.width) * 2 - 1;
    const normY = (localY / rect.height) * 2 - 1;
    const tilt = computeHoloTilt(normX, normY, maxDeg);

    el.setAttribute('data-holo-active', 'true');
    el.style.setProperty('--holo-rx', `${tilt.rotateXDeg}deg`);
    el.style.setProperty('--holo-ry', `${tilt.rotateYDeg}deg`);
    el.style.setProperty('--holo-angle', `${tilt.foilAngleDeg}deg`);
    el.style.setProperty('--holo-x', `${tilt.foilPosXPct}%`);
    el.style.setProperty('--holo-y', `${tilt.foilPosYPct}%`);
    el.style.setProperty('--holo-opacity', '1');

    if (enableSpotlight) {
      el.style.setProperty('--spot-x', `${localX.toFixed(1)}px`);
      el.style.setProperty('--spot-y', `${localY.toFixed(1)}px`);
    }
  }, [enableSpotlight, maxDeg]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!fxEnabled || disabled) return;
      if (
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
      pendingCoordsRef.current = { x: e.clientX, y: e.clientY };
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(flushTilt);
      }
    },
    [disabled, flushTilt, fxEnabled]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      // Allow subtle immediate tilt on touch press
      if (e.pointerType === 'touch') {
        handlePointerMove(e);
      }
    },
    [handlePointerMove]
  );

  return (
    <div
      ref={outerRef}
      data-testid={dataTestId}
      data-holo-tilt-card={fxEnabled && !disabled ? 'enabled' : 'disabled'}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerUp={resetTilt}
      onPointerCancel={resetTilt}
      className={`holo-tilt-card relative ${enableSpotlight && fxEnabled ? 'spotlight-card' : ''} ${foilRoundedClass} ${className}`}
      style={style}
    >
      {children}
      {fxEnabled && !disabled && (
        <span
          aria-hidden="true"
          data-testid="holo-foil-sheen"
          className={`holo-foil-sheen pointer-events-none absolute inset-0 z-20 ${foilRoundedClass}`}
        />
      )}
    </div>
  );
}
