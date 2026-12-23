import { useCallback, useRef } from 'react';
import {
  computeElasticDragState,
  WATER_DROP_RIPPLE_DURATION_MS,
} from '../utils/mobileElasticTouch';
import {
  computeSakuraPetals,
  getActiveTouchEffectMode,
  INK_FX_DURATION_MS,
  SAKURA_FX_DURATION_MS,
} from '../utils/touchEffects';
import { hapticTap } from '../utils/haptics';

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

const SAKURA_PETAL_PALETTE = [
  { fill: '#F9A8D4', highlight: '#FCE7F3', stroke: 'rgba(236, 72, 153, 0.28)' },
  { fill: '#FBCFE8', highlight: '#FFF1F2', stroke: 'rgba(244, 114, 182, 0.28)' },
  { fill: '#F472B6', highlight: '#FBCFE8', stroke: 'rgba(219, 39, 119, 0.24)' },
] as const;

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
 * Spawns 3–4 delicate pink SVG cherry blossom petals fluttering and fading in 650ms
 * right at the exact viewport coordinates (clientX, clientY).
 */
export function spawnSakuraPetalsAtPoint(
  clientX: number,
  clientY: number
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

  const petals = computeSakuraPetals();

  for (const petal of petals) {
    const colors = SAKURA_PETAL_PALETTE[petal.variant];
    const node = document.createElement('span');
    node.className = 'sakura-petal-fx';
    node.setAttribute('data-touch-fx', 'sakura');
    node.style.left = `${clientX - petal.sizePx / 2}px`;
    node.style.top = `${clientY - petal.sizePx / 2}px`;
    node.style.width = `${petal.sizePx}px`;
    node.style.height = `${petal.sizePx}px`;
    node.style.setProperty('--petal-dx', `${petal.dx}px`);
    node.style.setProperty('--petal-dy', `${petal.dy}px`);
    node.style.setProperty('--petal-rot-start', `${petal.rotStartDeg}deg`);
    node.style.setProperty('--petal-rot-end', `${petal.rotEndDeg}deg`);
    node.style.setProperty('--petal-delay', `${petal.delayMs}ms`);

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute(
      'd',
      'M12 21C12 21 4.5 16.2 4.5 9.6C4.5 5.6 7.4 3.2 10.1 4.4C11.1 4.8 11.7 5.8 12 6.7C12.3 5.8 12.9 4.8 13.9 4.4C16.6 3.2 19.5 5.6 19.5 9.6C19.5 16.2 12 21 12 21Z'
    );
    path.setAttribute('fill', colors.fill);
    path.setAttribute('stroke', colors.stroke);
    path.setAttribute('stroke-width', '0.9');

    const vein = document.createElementNS(svgNS, 'path');
    vein.setAttribute('d', 'M12 18.8C11.7 14.5 11.8 11.2 12 8.2');
    vein.setAttribute('stroke', colors.highlight);
    vein.setAttribute('stroke-width', '1.1');
    vein.setAttribute('stroke-linecap', 'round');
    vein.setAttribute('fill', 'none');

    svg.appendChild(path);
    svg.appendChild(vein);
    node.appendChild(svg);
    layer.appendChild(node);

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      node.remove();
    };

    node.addEventListener('animationend', cleanup, { once: true });
    window.setTimeout(cleanup, SAKURA_FX_DURATION_MS + petal.delayMs + 100);
  }
}

/**
 * Spawns a soft Chinese sumi-e ink-wash radial bleed right at (clientX, clientY),
 * adapting automatically to Light Mode (charcoal ink) and Dark Mode (silver-jade ink) in 550ms.
 */
export function spawnInkWashAtPoint(
  clientX: number,
  clientY: number,
  diameterPx = 88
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

  const node = document.createElement('span');
  node.className = 'ink-wash-fx';
  node.setAttribute('data-touch-fx', 'ink');
  node.style.width = `${diameterPx}px`;
  node.style.height = `${diameterPx}px`;
  node.style.left = `${clientX - diameterPx / 2}px`;
  node.style.top = `${clientY - diameterPx / 2}px`;
  node.style.setProperty('--ink-rot', `${Math.round(Math.random() * 360)}deg`);

  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.setAttribute('aria-hidden', 'true');

  // Outer soft sumi-e bleed halo
  const halo = document.createElementNS(svgNS, 'path');
  halo.setAttribute(
    'd',
    'M50 10C63 9 76 17 83 29C90 41 91 57 83 70C75 83 61 91 46 90C31 89 17 80 12 66C7 52 11 35 20 24C29 13 38 11 50 10Z'
  );
  halo.setAttribute('fill', 'currentColor');
  halo.setAttribute('fill-opacity', '0.28');

  // Inner organic brush blot
  const core = document.createElementNS(svgNS, 'path');
  core.setAttribute(
    'd',
    'M50 22C60 21 71 29 74 39C77 50 74 63 65 70C56 77 42 79 33 72C24 65 21 51 25 40C29 29 40 23 50 22Z'
  );
  core.setAttribute('fill', 'currentColor');
  core.setAttribute('fill-opacity', '0.52');

  // Delicate ink droplets around the edge
  const droplets: Array<[number, number, number]> = [
    [86, 22, 3.2],
    [16, 78, 2.8],
    [80, 79, 2.2],
    [22, 18, 2.0],
  ];
  for (const [cx, cy, r] of droplets) {
    const dot = document.createElementNS(svgNS, 'circle');
    dot.setAttribute('cx', String(cx));
    dot.setAttribute('cy', String(cy));
    dot.setAttribute('r', String(r));
    dot.setAttribute('fill', 'currentColor');
    dot.setAttribute('fill-opacity', '0.55');
    svg.appendChild(dot);
  }

  svg.appendChild(halo);
  svg.appendChild(core);
  node.appendChild(svg);
  layer.appendChild(node);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    node.remove();
  };

  node.addEventListener('animationend', cleanup, { once: true });
  window.setTimeout(cleanup, INK_FX_DURATION_MS + 100);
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
  ring.setAttribute('data-touch-fx', 'water');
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
 * Spawns the configured Touch Point Effect ('water' | 'sakura' | 'ink' | 'off')
 * at exact (clientX, clientY). Strictly pointer-events: none and self-cleaning from DOM.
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

  const fxMode = getActiveTouchEffectMode();
  if (fxMode === 'off') return;

  if (fxMode === 'sakura') {
    spawnSakuraPetalsAtPoint(clientX, clientY);
    return;
  }

  if (fxMode === 'ink') {
    spawnInkWashAtPoint(clientX, clientY);
    return;
  }

  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  // Water-drop mode: translucent liquid-glass fingertip ring right at (clientX, clientY)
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
 * Triggers the translucent liquid-glass overflow wave on pointerup around the button frame
 * (only when the active touch point mode is 'water').
 */
export function triggerWaterDropReleaseOverflow(
  el: HTMLElement,
  _variant: 'button' | 'card' = 'button'
): void {
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    getActiveTouchEffectMode() !== 'water'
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
      hapticTap();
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
