import { useCallback, useRef } from 'react';
import {
  computeElasticDragState,
  WATER_DROP_RIPPLE_DURATION_MS,
} from '../utils/mobileElasticTouch';

export interface UseLiquidPressOptions {
  /** Max rubber-band displacement in pixels when holding and dragging (default 6px) */
  maxPull?: number;
  /** Disable luminous touch ripple spawning */
  disableRipple?: boolean;
  /** Disable rubber-band pull physics */
  disablePull?: boolean;
  /** Optional custom press scale variant */
  variant?: 'button' | 'card';
}

function getOrCreateWaveLayer(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  let layer = document.querySelector<HTMLElement>('.oppo-drop-wave-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.className = 'oppo-drop-wave-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
  }
  return layer;
}

/**
 * Spawns a crystal-clear translucent liquid-glass water-drop ring at the exact
 * fingertip / cursor viewport coordinates (clientX, clientY), fading cleanly in 450ms.
 */
export function spawnWaterDropRingAtPoint(
  clientX: number,
  clientY: number,
  diameterPx = 76
): void {
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return;
  const layer = getOrCreateWaveLayer();
  if (!layer) return;

  const ring = document.createElement('span');
  ring.className = 'water-drop-touch-ring';
  ring.setAttribute('data-water-drop-ripple', 'true');
  ring.style.width = `${diameterPx}px`;
  ring.style.height = `${diameterPx}px`;
  ring.style.left = `${clientX - diameterPx / 2}px`;
  ring.style.top = `${clientY - diameterPx / 2}px`;

  layer.appendChild(ring);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    ring.remove();
  };

  ring.addEventListener('animationend', cleanup, { once: true });
  window.setTimeout(cleanup, WATER_DROP_RIPPLE_DURATION_MS + 90);
}

/**
 * Spawns both:
 * 1. An internal clipped liquid-glass ripple inside the pressed button/card at (clientX, clientY),
 * 2. A translucent liquid-glass water-drop ring right at the fingertip coordinates (450ms).
 * Strictly pointer-events: none and self-cleaning from DOM.
 */
export function spawnLuminousRipple(
  el: HTMLElement,
  clientX: number,
  clientY: number
): void {
  if (
    typeof window === 'undefined' ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  // Always emit the translucent liquid-glass fingertip ring right at (clientX, clientY)
  const ringDiameter = Math.max(58, Math.min(92, Math.max(rect.width, rect.height) * 0.95));
  spawnWaterDropRingAtPoint(clientX, clientY, ringDiameter);

  // Ensure element establishes a positioning context for the clipped internal ripple overlay
  const computed = window.getComputedStyle(el);
  if (computed.position === 'static') {
    el.style.position = 'relative';
  }

  let host = el.querySelector<HTMLElement>(':scope > .liquid-ripple-host');
  if (!host) {
    host = document.createElement('span');
    host.className = 'liquid-ripple-host';
    host.setAttribute('aria-hidden', 'true');
    el.appendChild(host);
  }

  const localX = clientX - rect.left;
  const localY = clientY - rect.top;
  const maxDim = Math.max(rect.width, rect.height);
  const size = Math.max(52, maxDim * 1.85);

  const ripple = document.createElement('span');
  ripple.className = 'liquid-ripple';
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = `${localX - size / 2}px`;
  ripple.style.top = `${localY - size / 2}px`;

  host.appendChild(ripple);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    ripple.remove();
    if (host && host.childElementCount === 0) {
      host.remove();
    }
  };

  ripple.addEventListener('animationend', cleanup, { once: true });
  window.setTimeout(cleanup, WATER_DROP_RIPPLE_DURATION_MS + 100);
}

/**
 * Triggers the translucent liquid-glass overflow wave on pointerup around the button frame.
 * The button itself springs smoothly back via CSS transition
 * `transform 0.42s cubic-bezier(0.34, 1.56, 0.64, 1)` without snapping directional drag offsets.
 */
export function triggerWaterDropReleaseOverflow(
  el: HTMLElement,
  _variant: 'button' | 'card' = 'button'
): void {
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const layer = getOrCreateWaveLayer();
  if (!layer) return;

  const computed = window.getComputedStyle(el);
  const wave = document.createElement('span');
  wave.className = 'oppo-drop-wave';
  wave.style.left = `${rect.left}px`;
  wave.style.top = `${rect.top}px`;
  wave.style.width = `${rect.width}px`;
  wave.style.height = `${rect.height}px`;
  wave.style.borderRadius = computed.borderRadius || '12px';

  layer.appendChild(wave);
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    wave.remove();
  };
  wave.addEventListener('animationend', cleanup, { once: true });
  window.setTimeout(cleanup, 240);
}

/**
 * Reusable hook implementing Touch + Desktop Jelly-Elastic & Water-Drop Press physics:
 * - Instant jelly squash scale(0.95, 1.04) on pointerdown
 * - Directional rubber-band pull (±6px) on pointermove (auto-releases on vertical scroll)
 * - 450ms translucent liquid-glass water-drop ring at exact (clientX, clientY)
 * - Smooth 0.42s spring rebound on pointerup/pointercancel
 */
export function useLiquidPress<T extends HTMLElement = HTMLButtonElement>(
  options: UseLiquidPressOptions = {}
) {
  const {
    maxPull = 6,
    disableRipple = false,
    disablePull = false,
    variant = 'button',
  } = options;

  const startRef = useRef<{
    x: number;
    y: number;
    pointerId: number | null;
    active: boolean;
  }>({
    x: 0,
    y: 0,
    pointerId: null,
    active: false,
  });

  const resetPull = useCallback((el: T) => {
    startRef.current.active = false;
    startRef.current.pointerId = null;
    el.removeAttribute('data-liquid-pressed');
    el.style.setProperty('--pull-x', '0px');
    el.style.setProperty('--pull-y', '0px');
    el.style.setProperty('--pull-sx', '1');
    el.style.setProperty('--pull-sy', '1');
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<T>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const el = e.currentTarget;
      if ((el as unknown as HTMLButtonElement).disabled) return;
      startRef.current = {
        x: e.clientX,
        y: e.clientY,
        pointerId: e.pointerId,
        active: true,
      };
      el.setAttribute('data-liquid-pressed', variant);
      el.style.setProperty('--pull-x', '0px');
      el.style.setProperty('--pull-y', '0px');
      el.style.setProperty('--pull-sx', '1');
      el.style.setProperty('--pull-sy', '1');
      if (!disableRipple) {
        spawnLuminousRipple(el, e.clientX, e.clientY);
      }
    },
    [disableRipple, variant]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<T>) => {
      if (!startRef.current.active || disablePull) return;
      if (
        startRef.current.pointerId !== null &&
        e.pointerId !== startRef.current.pointerId
      ) {
        return;
      }
      const el = e.currentTarget;
      const dx = e.clientX - startRef.current.x;
      const dy = e.clientY - startRef.current.y;
      const drag = computeElasticDragState(dx, dy, variant, e.pointerType);

      if (drag.shouldCancelForScroll) {
        resetPull(el);
        return;
      }

      const clampRatio = variant === 'card' ? maxPull / 5 : maxPull / 6;
      el.style.setProperty('--pull-x', `${(drag.x * clampRatio).toFixed(2)}px`);
      el.style.setProperty('--pull-y', `${(drag.y * clampRatio).toFixed(2)}px`);
      el.style.setProperty('--pull-sx', String(drag.pullScaleX));
      el.style.setProperty('--pull-sy', String(drag.pullScaleY));
    },
    [disablePull, maxPull, resetPull, variant]
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent<T>) => {
      const wasActive = startRef.current.active;
      const el = e.currentTarget;
      resetPull(el);
      if (wasActive && !disableRipple) {
        triggerWaterDropReleaseOverflow(el, variant);
      }
    },
    [resetPull, disableRipple, variant]
  );

  const onPointerCancel = useCallback(
    (e: React.PointerEvent<T>) => {
      resetPull(e.currentTarget);
    },
    [resetPull]
  );

  const onPointerLeave = useCallback(
    (e: React.PointerEvent<T>) => {
      if (startRef.current.active && e.pointerType === 'mouse') {
        resetPull(e.currentTarget);
      }
    },
    [resetPull]
  );

  return {
    bind: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onPointerLeave,
    },
  };
}
