import { useEffect, useMemo, useRef, useState } from 'react';
import { lerpValue } from '../../utils/liquidPhysics';
import {
  buildWaterPillMagnifierMapDataUrl,
  classifyPrismCursorTarget,
  computePrismTargetScale,
  computeVelocityStretch,
  PRISM_CURSOR_CONFIG,
  PrismCursorContext,
  stepSpringScale,
} from '../../utils/prismCursor';

interface LiquidPrismCursorProps {
  enabled: boolean;
}

/**
 * 60fps GPU-accelerated Crystal-Clear Water-Drop Pill Magnifier Cursor:
 * - Horizontal capsule (78x36px, border-radius: 9999px) with ZERO blur (blur: 0px)
 * - SVG <filter id="water-pill-magnifier"> optical convex magnifier (~1.15x crystal zoom)
 * - Smooth lerp inertia (0.15), horizontal-preserving liquid squash/stretch, interactive
 *   hover expand, click spring squash/rebound, and subtle 3px micro-center dot that never
 *   obscures Hanzi strokes.
 * - Desktop fine-pointer only; completely hidden on touch devices or reduced-motion.
 */
export function LiquidPrismCursor({ enabled }: LiquidPrismCursorProps) {
  const lensRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [canRender, setCanRender] = useState(false);

  const lensMapUrl = useMemo(() => {
    if (!canRender) return null;
    return buildWaterPillMagnifierMapDataUrl(156, 72);
  }, [canRender]);

  // Observe media capabilities + enabled flag
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fineMq = window.matchMedia?.('(hover: hover) and (pointer: fine)');
    const reduceMq = window.matchMedia?.('(prefers-reduced-motion: reduce)');

    const syncCapability = () => {
      const fine = fineMq ? fineMq.matches : false;
      const reduced = reduceMq ? reduceMq.matches : false;
      const active = enabled && fine && !reduced;
      setCanRender(active);
      document.documentElement.classList.toggle('prism-cursor-active', active);
    };

    syncCapability();
    fineMq?.addEventListener?.('change', syncCapability);
    reduceMq?.addEventListener?.('change', syncCapability);

    return () => {
      fineMq?.removeEventListener?.('change', syncCapability);
      reduceMq?.removeEventListener?.('change', syncCapability);
      document.documentElement.classList.remove('prism-cursor-active');
    };
  }, [enabled]);

  // 60fps requestAnimationFrame physics & DOM transform loop
  useEffect(() => {
    if (!canRender || typeof window === 'undefined') return;

    const halfWidth = PRISM_CURSOR_CONFIG.lensWidthPx / 2;
    const halfHeight = PRISM_CURSOR_CONFIG.lensHeightPx / 2;
    const halfDot = PRISM_CURSOR_CONFIG.dotDiameterPx / 2;

    let rafId: number | null = null;
    let lastTime = performance.now();

    let mouseX = -200;
    let mouseY = -200;
    let lensX = -200;
    let lensY = -200;
    let prevLensX = -200;
    let prevLensY = -200;
    let smoothVx = 0;
    let smoothVy = 0;

    let visible = false;
    let initialized = false;
    let isPressed = false;
    let context: PrismCursorContext = 'default';

    let currentScale = 1.0;
    let scaleVelocity = 0;

    const syncDataAttrs = () => {
      const lens = lensRef.current;
      const dot = dotRef.current;
      if (lens) {
        lens.setAttribute('data-cursor-context', context);
        lens.setAttribute('data-cursor-pressed', isPressed ? 'true' : 'false');
        lens.setAttribute('data-cursor-visible', visible ? 'true' : 'false');
      }
      if (dot) {
        dot.setAttribute('data-cursor-context', context);
        dot.setAttribute('data-cursor-pressed', isPressed ? 'true' : 'false');
        dot.setAttribute('data-cursor-visible', visible ? 'true' : 'false');
      }
    };

    const renderImmediateDot = () => {
      const dot = dotRef.current;
      if (!dot) return;
      const dotScale =
        context === 'text'
          ? 0.3
          : isPressed
            ? 0.75
            : context === 'interactive'
              ? 0.65
              : 1;
      // Whisper-subtle 3px center dot so Hanzi strokes underneath stay 100% unobstructed
      const dotOpacity = !visible
        ? 0
        : context === 'text'
          ? 0
          : context === 'interactive'
            ? 0.22
            : 0.36;

      dot.style.transform = `translate3d(${(mouseX - halfDot).toFixed(2)}px, ${(mouseY - halfDot).toFixed(2)}px, 0) scale(${dotScale})`;
      dot.style.opacity = String(dotOpacity);
    };

    const tick = (now: number) => {
      rafId = null;
      const lens = lensRef.current;
      if (!lens) return;

      const dtSec = Math.max(0.004, Math.min(0.04, (now - lastTime) / 1000));
      lastTime = now;

      // Frame-rate normalized lerp (~0.15 at 60fps)
      const frameFactor = 1 - Math.pow(1 - PRISM_CURSOR_CONFIG.lerpFactor, dtSec * 60);

      if (!initialized) {
        lensX = mouseX;
        lensY = mouseY;
        prevLensX = mouseX;
        prevLensY = mouseY;
        initialized = true;
      } else {
        prevLensX = lensX;
        prevLensY = lensY;
        lensX = lerpValue(lensX, mouseX, frameFactor);
        lensY = lerpValue(lensY, mouseY, frameFactor);
      }

      const rawVx = lensX - prevLensX;
      const rawVy = lensY - prevLensY;
      smoothVx = lerpValue(smoothVx, rawVx, 0.35);
      smoothVy = lerpValue(smoothVy, rawVy, 0.35);

      const targetScale = computePrismTargetScale(context, isPressed);
      const spring = stepSpringScale(currentScale, scaleVelocity, targetScale, dtSec);
      currentScale = spring.scale;
      scaleVelocity = spring.velocity;

      const stretch =
        context === 'text'
          ? { tiltDeg: 0, scaleX: 1, scaleY: 1, speed: 0 }
          : computeVelocityStretch(smoothVx * 2.2, smoothVy * 2.2);

      const finalScaleX = (currentScale * stretch.scaleX).toFixed(4);
      const finalScaleY = (currentScale * stretch.scaleY).toFixed(4);

      lens.style.transform = `translate3d(${(lensX - halfWidth).toFixed(2)}px, ${(lensY - halfHeight).toFixed(2)}px, 0) rotate(${stretch.tiltDeg}deg) scale(${finalScaleX}, ${finalScaleY})`;
      lens.style.opacity = !visible
        ? '0'
        : context === 'text'
          ? String(PRISM_CURSOR_CONFIG.textOpacity)
          : '1';

      // Auto-sleep once lens position, velocity stretch, and spring scale have all settled
      const posDist = Math.hypot(mouseX - lensX, mouseY - lensY);
      const velMag = Math.hypot(smoothVx, smoothVy);
      if (visible && (posDist > 0.25 || velMag > 0.12 || !spring.settled)) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      visible = true;
      context = classifyPrismCursorTarget(e.target);
      syncDataAttrs();
      renderImmediateDot();
      scheduleTick();
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      isPressed = true;
      context = classifyPrismCursorTarget(e.target);
      syncDataAttrs();
      renderImmediateDot();
      scheduleTick();
    };

    const onMouseUp = (e: MouseEvent) => {
      if (!isPressed) return;
      isPressed = false;
      context = classifyPrismCursorTarget(e.target);
      syncDataAttrs();
      renderImmediateDot();
      scheduleTick();
    };

    const hideCursor = () => {
      visible = false;
      isPressed = false;
      syncDataAttrs();
      renderImmediateDot();
      if (lensRef.current) {
        lensRef.current.style.opacity = '0';
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    window.addEventListener('blur', hideCursor, { passive: true });
    document.addEventListener('mouseleave', hideCursor, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('blur', hideCursor);
      document.removeEventListener('mouseleave', hideCursor);
    };
  }, [canRender]);

  if (!canRender) return null;

  return (
    <>
      {/* Hidden SVG Crystal-Clear Convex Water-Drop Pill Magnifier Filter (blur: 0px, ~1.15x optical zoom) */}
      <svg
        aria-hidden="true"
        className="fixed w-0 h-0 pointer-events-none overflow-hidden"
        style={{ position: 'fixed', width: 0, height: 0 }}
      >
        <defs>
          <filter
            id="water-pill-magnifier"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            {lensMapUrl && (
              <>
                <feImage
                  href={lensMapUrl}
                  result="waterPillMap"
                  x="0%"
                  y="0%"
                  width="100%"
                  height="100%"
                  preserveAspectRatio="none"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="waterPillMap"
                  scale={String(PRISM_CURSOR_CONFIG.displacementScalePx)}
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </>
            )}
          </filter>
        </defs>
      </svg>

      {/* Trailing Crystal-Clear Water-Drop Pill Magnifier (78x36px capsule, zero blur) */}
      <div
        ref={lensRef}
        aria-hidden="true"
        data-testid="prism-cursor-lens"
        data-cursor-context="default"
        data-cursor-pressed="false"
        data-cursor-visible="false"
        className="prism-cursor-lens"
      />

      {/* Whisper-Thin 3px Micro Center Dot (low opacity so Hanzi strokes stay 100% unobstructed) */}
      <div
        ref={dotRef}
        aria-hidden="true"
        data-testid="prism-cursor-dot"
        data-cursor-context="default"
        data-cursor-pressed="false"
        data-cursor-visible="false"
        className="prism-cursor-dot"
      />
    </>
  );
}
