import { useEffect, useRef } from 'react';
import { lerpValue } from '../../utils/liquidPhysics';
import {
  computeElasticDragState,
  ElasticPressVariant,
  findElasticPressTarget,
} from '../../utils/mobileElasticTouch';
import {
  spawnLuminousRipple,
  triggerWaterDropReleaseOverflow,
} from '../../hooks/useLiquidPress';
import { hapticTap } from '../../utils/haptics';

const LUMINOUS_SELECTOR =
  'button:not(:disabled):not([role="switch"]):not(.ios-no-press), [role="button"]:not([aria-disabled="true"]):not(.ios-no-press), .ios-card-press, .liquid-surface, [data-testid="settings-popover"], [data-testid="slide-nav-footer"]';

/**
 * Global 60fps GPU-driven ColorOS 17 Luminous Glass & Touch/Pointer Elastic controller:
 * 1. Desktop ambient cursor spotlight & hover border specular reflection (fine pointer only).
 * 2. Universal Mobile + Desktop elastic jelly press (scale 0.95 / 1.04), directional drag
 *    rubber-band pull (±6px via translate3d), 450ms translucent liquid-glass water-drop ring
 *    at exact (clientX, clientY), and 0.42s spring rebound on release.
 * 3. Strictly `{ passive: true }` listeners + auto-release on vertical scroll/pointercancel
 *    so mobile scrolling and Canvas games are never impeded.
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

    // Active press & directional pull state for touch + mouse buttons/cards
    let pressedEl: HTMLElement | null = null;
    let pressedVariant: ElasticPressVariant = 'button';
    let activePointerId: number | null = null;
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
      const variant = pressedVariant;
      el.removeAttribute('data-liquid-pressed');
      el.style.setProperty('--pull-x', '0px');
      el.style.setProperty('--pull-y', '0px');
      el.style.setProperty('--pull-sx', '1');
      el.style.setProperty('--pull-sy', '1');
      pressedEl = null;
      activePointerId = null;

      if (
        shouldTriggerReleaseWave &&
        !reducedMotion &&
        !el.hasAttribute('data-no-ripple') &&
        !el.classList.contains('group')
      ) {
        triggerWaterDropReleaseOverflow(el, variant);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      // 1. Desktop ambient spotlight & local luminous reflection (hover-capable fine pointers)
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

      // 2. Universal Touch + Mouse directional elastic rubber-band stretch
      if (pressedEl && !reducedMotion) {
        if (activePointerId !== null && e.pointerId !== activePointerId) {
          return;
        }
        const dx = e.clientX - pressStartX;
        const dy = e.clientY - pressStartY;
        const drag = computeElasticDragState(
          dx,
          dy,
          pressedVariant,
          e.pointerType
        );

        // If user starts a vertical mobile scroll, release immediately so scroll stays 100% native
        if (drag.shouldCancelForScroll) {
          resetPressed(false);
          return;
        }

        pressedEl.style.setProperty('--pull-x', `${drag.x}px`);
        pressedEl.style.setProperty('--pull-y', `${drag.y}px`);
        pressedEl.style.setProperty('--pull-sx', String(drag.pullScaleX));
        pressedEl.style.setProperty('--pull-sy', String(drag.pullScaleY));
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const target = findElasticPressTarget(e.target);
      if (!target) return;

      resetPressed(false);
      pressedEl = target;
      pressedVariant = target.classList.contains('ios-card-press')
        ? 'card'
        : 'button';
      activePointerId = e.pointerId;
      pressStartX = e.clientX;
      pressStartY = e.clientY;

      target.style.setProperty('--pull-x', '0px');
      target.style.setProperty('--pull-y', '0px');
      target.style.setProperty('--pull-sx', '1');
      target.style.setProperty('--pull-sy', '1');
      target.setAttribute('data-liquid-pressed', pressedVariant);
      hapticTap();

      if (!target.hasAttribute('data-no-ripple')) {
        spawnLuminousRipple(target, e.clientX, e.clientY);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pressedEl) return;
      if (activePointerId !== null && e.pointerId !== activePointerId) return;
      const rect = pressedEl.getBoundingClientRect();
      // Only emit outer water-drop overflow wave if released near/within button bounds
      const withinBounds =
        e.clientX >= rect.left - 28 &&
        e.clientX <= rect.right + 28 &&
        e.clientY >= rect.top - 28 &&
        e.clientY <= rect.bottom + 28;
      resetPressed(withinBounds);
    };

    const onPointerCancel = () => {
      resetPressed(false);
    };

    const onPassiveScrollOrBlur = () => {
      if (pressedEl) {
        resetPressed(false);
      }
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
    window.addEventListener('scroll', onPassiveScrollOrBlur, {
      passive: true,
      capture: true,
    });
    window.addEventListener('blur', onPassiveScrollOrBlur, { passive: true });
    document.addEventListener('mouseleave', onMouseLeaveWindow, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      clearLuminousTarget();
      resetPressed(false);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('scroll', onPassiveScrollOrBlur, {
        capture: true,
      });
      window.removeEventListener('blur', onPassiveScrollOrBlur);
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
