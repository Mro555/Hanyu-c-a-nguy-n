import { useEffect, useRef } from 'react';
import { computeRubberBandOffset, lerpValue } from '../../utils/liquidPhysics';
import {
  spawnLuminousRipple,
  triggerWaterDropReleaseOverflow,
} from '../../hooks/useLiquidPress';

const LUMINOUS_SELECTOR =
  'button:not(:disabled):not([role="switch"]):not(.ios-no-press), .ios-card-press, .liquid-surface, [data-testid="settings-popover"], [data-testid="slide-nav-footer"]';

const PRESS_SELECTOR =
  'button:not(:disabled):not([role="switch"]):not(.ios-no-press):not([data-liquid-managed="true"]), .ios-card-press:not([data-liquid-managed="true"])';

/**
 * Global 60fps GPU-driven ColorOS 17 Luminous Glass & OPPO Aquamorphic controller:
 * 1. Ambient cursor glow spotlight (smooth rAF lerp damping, auto-sleeps when idle).
 * 2. Local --mouse-x / --mouse-y luminous border & surface reflections on hover/proximity.
 * 3. Unified press compression, rubber-band drag pull, radial touch glow ripple,
 *    and Water-Drop Release Overflow bloom + outer glass wave on pointerup.
 */
export function LiquidPhysicsLayer() {
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

    let rafId: number | null = null;
    let targetX = -999;
    let targetY = -999;
    let currentX = -999;
    let currentY = -999;
    let pointerVisible = false;
    let latestEventX = 0;
    let latestEventY = 0;
    let latestTarget: EventTarget | null = null;
    let activeLuminousEl: HTMLElement | null = null;
    let pointerMoveQueued = false;

    // Active press/rubber-band state for delegated buttons & cards
    let pressedEl: HTMLElement | null = null;
    let pressStartX = 0;
    let pressStartY = 0;

    const clearLuminousTarget = () => {
      if (activeLuminousEl) {
        activeLuminousEl.removeAttribute('data-luminous-hover');
        activeLuminousEl = null;
      }
    };

    const updateLocalLuminous = () => {
      pointerMoveQueued = false;
      if (!hasFinePointer || reducedMotion) return;

      const node = latestTarget instanceof Element ? latestTarget : null;
      const match = node?.closest<HTMLElement>(LUMINOUS_SELECTOR) ?? null;

      if (activeLuminousEl && activeLuminousEl !== match) {
        activeLuminousEl.removeAttribute('data-luminous-hover');
      }

      if (match) {
        const rect = match.getBoundingClientRect();
        const localX = latestEventX - rect.left;
        const localY = latestEventY - rect.top;
        match.style.setProperty('--mouse-x', `${localX.toFixed(1)}px`);
        match.style.setProperty('--mouse-y', `${localY.toFixed(1)}px`);
        match.setAttribute('data-luminous-hover', 'true');
        activeLuminousEl = match;
      } else {
        activeLuminousEl = null;
      }
    };

    const tickAmbient = () => {
      rafId = null;
      const glow = glowRef.current;
      if (!glow || !hasFinePointer || reducedMotion) return;

      if (currentX < -500) {
        currentX = targetX;
        currentY = targetY;
      } else {
        currentX = lerpValue(currentX, targetX, 0.16);
        currentY = lerpValue(currentY, targetY, 0.16);
      }

      glow.style.setProperty('--ambient-x', `${currentX.toFixed(1)}px`);
      glow.style.setProperty('--ambient-y', `${currentY.toFixed(1)}px`);
      glow.style.opacity = pointerVisible ? '1' : '0';

      const dist = Math.hypot(targetX - currentX, targetY - currentY);
      if (pointerVisible && dist > 0.35) {
        rafId = window.requestAnimationFrame(tickAmbient);
      }
    };

    const scheduleAmbient = () => {
      if (rafId === null && hasFinePointer && !reducedMotion) {
        rafId = window.requestAnimationFrame(tickAmbient);
      }
    };

    const resetPressed = (shouldTriggerReleaseWave = false) => {
      if (!pressedEl) return;
      const el = pressedEl;
      const isCard = el.classList.contains('ios-card-press');
      el.removeAttribute('data-liquid-pressed');
      el.style.setProperty('--pull-x', '0px');
      el.style.setProperty('--pull-y', '0px');
      el.style.setProperty('--pull-sx', '1');
      el.style.setProperty('--pull-sy', '1');
      pressedEl = null;

      if (
        shouldTriggerReleaseWave &&
        !reducedMotion &&
        !el.hasAttribute('data-no-ripple') &&
        !el.classList.contains('group')
      ) {
        triggerWaterDropReleaseOverflow(el, isCard ? 'card' : 'button');
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      // 1. Desktop ambient spotlight & local luminous reflection
      if (hasFinePointer && !reducedMotion && e.pointerType !== 'touch') {
        targetX = e.clientX;
        targetY = e.clientY;
        pointerVisible = true;
        scheduleAmbient();

        latestEventX = e.clientX;
        latestEventY = e.clientY;
        latestTarget = e.target;
        if (!pointerMoveQueued) {
          pointerMoveQueued = true;
          window.requestAnimationFrame(updateLocalLuminous);
        }
      }

      // 2. Active hold-drag rubber-band stretch
      if (pressedEl && !reducedMotion) {
        const dx = e.clientX - pressStartX;
        const dy = e.clientY - pressStartY;
        const maxPull = pressedEl.classList.contains('ios-card-press') ? 5 : 6;
        const { x, y, scaleX, scaleY } = computeRubberBandOffset(dx, dy, maxPull);
        pressedEl.style.setProperty('--pull-x', `${x}px`);
        pressedEl.style.setProperty('--pull-y', `${y}px`);
        pressedEl.style.setProperty('--pull-sx', String(scaleX));
        pressedEl.style.setProperty('--pull-sy', String(scaleY));
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const node = e.target instanceof Element ? e.target : null;
      const target = node?.closest<HTMLElement>(PRESS_SELECTOR) ?? null;
      if (!target) return;

      resetPressed(false);
      pressedEl = target;
      pressStartX = e.clientX;
      pressStartY = e.clientY;

      const isCard = target.classList.contains('ios-card-press');
      target.setAttribute('data-liquid-pressed', isCard ? 'card' : 'button');

      if (!target.hasAttribute('data-no-ripple')) {
        spawnLuminousRipple(target, e.clientX, e.clientY);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pressedEl) return;
      const rect = pressedEl.getBoundingClientRect();
      // Only bloom overflow if pointer released near/within the button bounds
      const withinBounds =
        e.clientX >= rect.left - 24 &&
        e.clientX <= rect.right + 24 &&
        e.clientY >= rect.top - 24 &&
        e.clientY <= rect.bottom + 24;
      resetPressed(withinBounds);
    };

    const onPointerCancel = () => {
      resetPressed(false);
    };

    const onMouseLeaveWindow = () => {
      pointerVisible = false;
      clearLuminousTarget();
      if (glowRef.current) {
        glowRef.current.style.opacity = '0';
      }
      resetPressed(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerCancel, { passive: true });
    document.addEventListener('mouseleave', onMouseLeaveWindow, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      clearLuminousTarget();
      resetPressed(false);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      document.removeEventListener('mouseleave', onMouseLeaveWindow);
    };
  }, []);

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      data-testid="ambient-cursor-glow"
      className="liquid-ambient-glow"
    />
  );
}
