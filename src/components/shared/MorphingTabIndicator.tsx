import { useLayoutEffect, useRef, useState } from 'react';
import { computeMorphIndicatorKeyframes, TabRect } from '../../utils/liquidPhysics';

interface MorphingTabIndicatorProps {
  /** Ref to the container wrapping the tab buttons */
  containerRef: React.RefObject<HTMLElement | null>;
  /** Key/identifier of the currently active tab (triggers re-measure & elastic morph) */
  activeKey: string | number | null;
  /** CSS selector to locate the active tab element inside containerRef */
  activeSelector?: string;
  /** Visual variant: 'pill' fills button height, 'underline' sits cleanly along bottom edge */
  variant?: 'pill' | 'underline';
  /** Extra Tailwind classes for background color, rounding, shadow, etc. */
  className?: string;
}

/**
 * Interruptible ColorOS 17 / iOS Morphing Tab Indicator.
 * Computes exact DOM `offsetLeft` & `offsetWidth` and runs a Web Animations API
 * elastic stretch-and-settle trajectory (`computeMorphIndicatorKeyframes`).
 * Rapid tab switching cleanly interrupts mid-flight from current visual position.
 */
export function MorphingTabIndicator({
  containerRef,
  activeKey,
  activeSelector = '[data-tab-active="true"]',
  variant = 'pill',
  className = '',
}: MorphingTabIndicatorProps) {
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const lastRectRef = useRef<TabRect | null>(null);
  const animRef = useRef<Animation | null>(null);
  const [settledRect, setSettledRect] = useState<TabRect | null>(null);

  useLayoutEffect(() => {
    const indicator = indicatorRef.current;
    // Parent ref objects attach bottom-up after child layout effects on initial mount,
    // while the DOM tree is already assembled — indicator.parentElement is always ready.
    const container = containerRef.current ?? indicator?.parentElement ?? null;
    if (!container || !indicator) return;

    const measureTarget = (): TabRect | null => {
      const targetEl = container.querySelector<HTMLElement>(activeSelector);
      if (!targetEl) return null;
      const width = targetEl.offsetWidth;
      if (width <= 0) return null;
      return {
        left: targetEl.offsetLeft,
        width,
      };
    };

    const applyRect = (rect: TabRect, animate: boolean) => {
      const prev = lastRectRef.current;
      // Avoid redundant work when ResizeObserver fires with identical dimensions
      if (
        !animate &&
        prev &&
        Math.abs(prev.left - rect.left) < 0.5 &&
        Math.abs(prev.width - rect.width) < 0.5
      ) {
        return;
      }

      // Cancel any in-flight morph animation and capture its current visual position
      let startRect = prev;
      if (animRef.current) {
        try {
          const indBounds = indicator.getBoundingClientRect();
          const conBounds = container.getBoundingClientRect();
          if (indBounds.width > 0) {
            startRect = {
              left: indBounds.left - conBounds.left + container.scrollLeft,
              width: indBounds.width,
            };
          }
          animRef.current.cancel();
        } catch {
          // ignore Web Animations API cancel errors
        }
        animRef.current = null;
      }

      // Apply immediately to DOM so Web Animations API settles cleanly without a frame flash
      indicator.style.opacity = '1';
      indicator.style.transform = `translate3d(${rect.left}px, 0, 0)`;
      indicator.style.width = `${rect.width}px`;

      // Persist in React state so unrelated parent re-renders preserve the settled pill
      setSettledRect((curr) =>
        curr &&
        Math.abs(curr.left - rect.left) < 0.5 &&
        Math.abs(curr.width - rect.width) < 0.5
          ? curr
          : rect,
      );

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (
        animate &&
        !reducedMotion &&
        startRect &&
        typeof indicator.animate === 'function' &&
        (Math.abs(startRect.left - rect.left) >= 1 ||
          Math.abs(startRect.width - rect.width) >= 1)
      ) {
        const steps = computeMorphIndicatorKeyframes(startRect, rect, 0.44);
        const keyframes: Keyframe[] = steps.map((s) => ({
          offset: s.offset,
          transform: `translate3d(${s.left}px, 0, 0)`,
          width: `${s.width}px`,
        }));

        const anim = indicator.animate(keyframes, {
          duration: 330,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'none',
        });
        animRef.current = anim;
        anim.onfinish = () => {
          if (animRef.current === anim) {
            animRef.current = null;
          }
        };
      }

      lastRectRef.current = rect;
    };

    const syncMeasurement = (animate: boolean) => {
      const target = measureTarget();
      if (!target) {
        indicator.style.opacity = '0';
        lastRectRef.current = null;
        setSettledRect(null);
        return;
      }
      applyRect(target, animate && lastRectRef.current !== null);
    };

    syncMeasurement(true);

    // Keep synced on container resize (including hidden->visible responsive transitions)
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        syncMeasurement(false);
      });
      ro.observe(container);
    }

    return () => {
      ro?.disconnect();
    };
  }, [containerRef, activeKey, activeSelector]);

  const basePositionClass =
    variant === 'underline'
      ? 'bottom-0 left-0 h-[2.5px] rounded-full'
      : 'top-1 bottom-1 left-0 rounded-lg';

  return (
    <span
      ref={indicatorRef}
      aria-hidden="true"
      data-testid="morphing-tab-indicator"
      style={
        settledRect
          ? {
              opacity: 1,
              width: `${settledRect.width}px`,
              transform: `translate3d(${settledRect.left}px, 0, 0)`,
            }
          : { opacity: 0, width: 0 }
      }
      className={`liquid-morph-indicator pointer-events-none absolute ${basePositionClass} ${className}`}
    />
  );
}
