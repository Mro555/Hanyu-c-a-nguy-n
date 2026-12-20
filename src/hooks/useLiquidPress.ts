import { useCallback, useRef } from 'react';
import { computeRubberBandOffset } from '../utils/liquidPhysics';

export interface UseLiquidPressOptions {
  /** Max rubber-band displacement in pixels when holding and dragging (default 6px) */
  maxPull?: number;
  /** Disable luminous touch ripple spawning */
  disableRipple?: boolean;
  /** Disable rubber-band pull physics */
  disablePull?: boolean;
  /** Optional custom press scale (default 0.93 for buttons, 0.97 for cards) */
  variant?: 'button' | 'card';
}

/**
 * Spawns a soft radial ColorOS 17 luminous glow ripple at the exact pointer coordinates,
 * clipped cleanly to the element's border-radius via an internal overlay host.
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

  // Ensure element establishes a positioning context for the ripple overlay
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
  const size = Math.max(48, maxDim * 1.9);

  const ripple = document.createElement('span');
  ripple.className = 'liquid-ripple';
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = `${localX - size / 2}px`;
  ripple.style.top = `${localY - size / 2}px`;

  host.appendChild(ripple);

  const cleanup = () => {
    ripple.remove();
    if (host && host.childElementCount === 0) {
      host.remove();
    }
  };

  ripple.addEventListener('animationend', cleanup, { once: true });
  window.setTimeout(cleanup, 650);
}

/**
 * Triggers the OPPO ColorOS Water-Drop Release Overflow effect on pointerup:
 * 1. Interruptible spring bloom on the button itself (0.93 -> 1.06 -> 0.992 -> 1.0,
 *    or 0.96 -> 1.028 -> 1.0 on larger cards).
 * 2. Outer translucent liquid glass wave expanding cleanly past the button border
 *    and dissipating within ~120ms via a non-clipping fixed overlay layer.
 */
const activeReleaseAnims = new WeakMap<HTMLElement, Animation>();

export function triggerWaterDropReleaseOverflow(
  el: HTMLElement,
  variant: 'button' | 'card' = 'button'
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

  // 1. Interruptible spring bloom on the released button/card
  const prevAnim = activeReleaseAnims.get(el);
  if (prevAnim) {
    try {
      prevAnim.cancel();
    } catch {
      // ignore cancel errors
    }
  }

  if (typeof el.animate === 'function') {
    const isCard = variant === 'card';
    const startScale = isCard ? 0.96 : 0.93;
    const peakScale = isCard ? 1.028 : 1.06;
    const settleUndershoot = isCard ? 0.996 : 0.991;

    const anim = el.animate(
      [
        { transform: `scale(${startScale})` },
        { offset: 0.36, transform: `scale(${peakScale})` },
        { offset: 0.72, transform: `scale(${settleUndershoot})` },
        { transform: 'scale(1)' },
      ],
      {
        duration: isCard ? 290 : 270,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'none',
      }
    );
    activeReleaseAnims.set(el, anim);
    anim.onfinish = () => {
      if (activeReleaseAnims.get(el) === anim) {
        activeReleaseAnims.delete(el);
      }
    };
  }

  // 2. Translucent frosted glass wave overflowing past the button frame (~120ms)
  let layer = document.querySelector<HTMLElement>('.oppo-drop-wave-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.className = 'oppo-drop-wave-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
  }

  const computed = window.getComputedStyle(el);
  const wave = document.createElement('span');
  wave.className = 'oppo-drop-wave';
  wave.style.left = `${rect.left}px`;
  wave.style.top = `${rect.top}px`;
  wave.style.width = `${rect.width}px`;
  wave.style.height = `${rect.height}px`;
  wave.style.borderRadius = computed.borderRadius || '12px';

  layer.appendChild(wave);
  const cleanup = () => wave.remove();
  wave.addEventListener('animationend', cleanup, { once: true });
  window.setTimeout(cleanup, 200);
}

/**
 * Reusable hook implementing OPPO Aquamorphic Water-Drop & Liquid Press physics:
 * - Elastic press-in (0.93) + release bloom overflow (1.06 + outer glass wave)
 * - Soft radial glow ripple from exact touch/click coordinates
 * - Asymptotic rubber-band pull stretch when holding and dragging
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

  const startRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const resetPull = useCallback((el: T) => {
    startRef.current.active = false;
    el.removeAttribute('data-liquid-pressed');
    el.style.setProperty('--pull-x', '0px');
    el.style.setProperty('--pull-y', '0px');
    el.style.setProperty('--pull-sx', '1');
    el.style.setProperty('--pull-sy', '1');
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<T>) => {
      const el = e.currentTarget;
      if ((el as unknown as HTMLButtonElement).disabled) return;
      startRef.current = { x: e.clientX, y: e.clientY, active: true };
      el.setAttribute('data-liquid-pressed', variant);
      if (!disableRipple) {
        spawnLuminousRipple(el, e.clientX, e.clientY);
      }
    },
    [disableRipple, variant]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<T>) => {
      if (!startRef.current.active || disablePull) return;
      const el = e.currentTarget;
      const dx = e.clientX - startRef.current.x;
      const dy = e.clientY - startRef.current.y;
      const { x, y, scaleX, scaleY } = computeRubberBandOffset(dx, dy, maxPull);
      el.style.setProperty('--pull-x', `${x}px`);
      el.style.setProperty('--pull-y', `${y}px`);
      el.style.setProperty('--pull-sx', String(scaleX));
      el.style.setProperty('--pull-sy', String(scaleY));
    },
    [disablePull, maxPull]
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
      if (startRef.current.active) {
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
