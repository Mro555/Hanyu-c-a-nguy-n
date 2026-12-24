import React, { useEffect, useRef, useState } from 'react';
import {
  computeElasticEdgeGlow,
  detectScrollEdgeOverscroll,
  ELASTIC_GLOW_MAX_HEIGHT_PX,
  ELASTIC_GLOW_RELEASE_EASING,
  ELASTIC_GLOW_RELEASE_MS,
  prefersReducedMotion,
} from '../utils/uiBatch3Motion';

export interface ElasticEdgeGlowProps {
  /** Ref to the scrollable element (overflow-y-auto) being monitored */
  scrollRef: React.RefObject<HTMLElement | null>;
  /** Optional key to re-bind when scroll element remounts (e.g. tab/curriculum switch) */
  bindKey?: string | number;
  /** Optional rounded corners matching the scroll container */
  roundedClassName?: string;
  /** Optional testid prefix for automated verification */
  testIdPrefix?: string;
}

interface GlowState {
  edge: 'top' | 'bottom' | null;
  heightPx: number;
  opacity: number;
  scaleX: number;
  isReleasing: boolean;
}

const IDLE_GLOW: GlowState = {
  edge: null,
  heightPx: 0,
  opacity: 0,
  scaleX: 0.9,
  isReleasing: true,
};

/**
 * Effect #12 — Elastic Edge Glow
 * Renders a lightweight, pointer-events-none semi-circular liquid glass light dome
 * (max 26px bulge) at the top or bottom boundary of a scrollable container when
 * overscrolled via wheel or touch, springing smoothly back to 0 in 380ms on release.
 * All listeners use `{ passive: true }` so native scrolling is never delayed.
 */
export function ElasticEdgeGlow({
  scrollRef,
  bindKey,
  roundedClassName = '',
  testIdPrefix = 'elastic-edge-glow',
}: ElasticEdgeGlowProps) {
  const [glow, setGlow] = useState<GlowState>(IDLE_GLOW);

  const pullAccumRef = useRef<number>(0);
  const activeEdgeRef = useRef<'top' | 'bottom' | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const touchLastYRef = useRef<number | null>(null);
  const releaseTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    let boundEl: HTMLElement | null = null;
    let retryRaf: number | null = null;

    const clearReleaseTimer = () => {
      if (releaseTimerRef.current !== null) {
        window.clearTimeout(releaseTimerRef.current);
        releaseTimerRef.current = null;
      }
    };

    const scheduleSpringBack = (delayMs: number) => {
      clearReleaseTimer();
      releaseTimerRef.current = window.setTimeout(() => {
        pullAccumRef.current = 0;
        activeEdgeRef.current = null;
        setGlow((prev) =>
          prev.heightPx > 0 || prev.opacity > 0
            ? { ...prev, heightPx: 0, opacity: 0, scaleX: 0.9, isReleasing: true }
            : prev
        );
      }, delayMs);
    };

    const commitPullFrame = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const edge = activeEdgeRef.current;
        const pull = pullAccumRef.current;
        if (!edge || pull <= 0.5) {
          setGlow((prev) =>
            prev.heightPx > 0
              ? { ...prev, heightPx: 0, opacity: 0, scaleX: 0.9, isReleasing: true }
              : prev
          );
          return;
        }
        const metrics = computeElasticEdgeGlow(pull, ELASTIC_GLOW_MAX_HEIGHT_PX);
        setGlow({
          edge,
          heightPx: metrics.heightPx,
          opacity: metrics.opacity,
          scaleX: metrics.scaleX,
          isReleasing: false,
        });
      });
    };

    const handleWheel = (e: WheelEvent) => {
      if (!boundEl || prefersReducedMotion()) return;
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;

      const edge = detectScrollEdgeOverscroll(
        boundEl.scrollTop,
        boundEl.clientHeight,
        boundEl.scrollHeight,
        e.deltaY
      );
      if (!edge) {
        if (pullAccumRef.current > 0) {
          scheduleSpringBack(0);
        }
        return;
      }

      clearReleaseTimer();
      if (activeEdgeRef.current !== edge) {
        activeEdgeRef.current = edge;
        pullAccumRef.current = 0;
      }
      pullAccumRef.current = Math.min(260, pullAccumRef.current + Math.abs(e.deltaY) * 0.52);
      commitPullFrame();
      scheduleSpringBack(180);
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const y = e.touches[0].clientY;
      touchStartYRef.current = y;
      touchLastYRef.current = y;
      clearReleaseTimer();
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!boundEl || prefersReducedMotion()) return;
      if (e.touches.length !== 1 || touchLastYRef.current === null) return;
      const y = e.touches[0].clientY;
      const stepDy = y - touchLastYRef.current;
      touchLastYRef.current = y;

      // Pulling finger DOWN (stepDy > 0) pulls content toward top edge -> negative scroll delta
      // Pulling finger UP (stepDy < 0) pulls content toward bottom edge -> positive scroll delta
      const scrollDelta = -stepDy;
      const edge = detectScrollEdgeOverscroll(
        boundEl.scrollTop,
        boundEl.clientHeight,
        boundEl.scrollHeight,
        scrollDelta
      );

      if (!edge) {
        if (pullAccumRef.current > 0) {
          pullAccumRef.current = 0;
          activeEdgeRef.current = null;
          commitPullFrame();
        }
        return;
      }

      clearReleaseTimer();
      if (activeEdgeRef.current !== edge) {
        activeEdgeRef.current = edge;
        pullAccumRef.current = 0;
      }
      pullAccumRef.current = Math.min(260, pullAccumRef.current + Math.abs(stepDy) * 0.85);
      commitPullFrame();
    };

    const handleTouchEnd = () => {
      touchStartYRef.current = null;
      touchLastYRef.current = null;
      if (pullAccumRef.current > 0 || activeEdgeRef.current) {
        scheduleSpringBack(0);
      }
    };

    const attach = (el: HTMLElement) => {
      boundEl = el;
      el.addEventListener('wheel', handleWheel, { passive: true });
      el.addEventListener('touchstart', handleTouchStart, { passive: true });
      el.addEventListener('touchmove', handleTouchMove, { passive: true });
      el.addEventListener('touchend', handleTouchEnd, { passive: true });
      el.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    };

    if (scrollRef.current) {
      attach(scrollRef.current);
    } else {
      retryRaf = window.requestAnimationFrame(() => {
        retryRaf = null;
        if (scrollRef.current) {
          attach(scrollRef.current);
        }
      });
    }

    return () => {
      if (retryRaf !== null) {
        window.cancelAnimationFrame(retryRaf);
      }
      clearReleaseTimer();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (boundEl) {
        boundEl.removeEventListener('wheel', handleWheel);
        boundEl.removeEventListener('touchstart', handleTouchStart);
        boundEl.removeEventListener('touchmove', handleTouchMove);
        boundEl.removeEventListener('touchend', handleTouchEnd);
        boundEl.removeEventListener('touchcancel', handleTouchEnd);
        boundEl = null;
      }
    };
  }, [scrollRef, bindKey]);

  const topActive = glow.edge === 'top' && glow.heightPx > 0;
  const bottomActive = glow.edge === 'bottom' && glow.heightPx > 0;

  const transitionCss = glow.isReleasing
    ? `transform ${ELASTIC_GLOW_RELEASE_MS}ms ${ELASTIC_GLOW_RELEASE_EASING}, opacity ${ELASTIC_GLOW_RELEASE_MS}ms ease-out`
    : 'transform 45ms linear, opacity 60ms linear';

  const topScaleY = topActive
    ? Number((glow.heightPx / ELASTIC_GLOW_MAX_HEIGHT_PX).toFixed(3))
    : 0;
  const bottomScaleY = bottomActive
    ? Number((glow.heightPx / ELASTIC_GLOW_MAX_HEIGHT_PX).toFixed(3))
    : 0;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden z-30 ${roundedClassName}`}
    >
      {/* Top Semi-Circular Liquid Glass Dome */}
      <div
        data-testid={`${testIdPrefix}-top`}
        data-elastic-active={topActive ? 'true' : 'false'}
        data-elastic-height={topActive ? glow.heightPx.toFixed(1) : '0'}
        className="elastic-edge-glow-dome elastic-edge-glow-top"
        style={{
          opacity: topActive ? glow.opacity : 0,
          transform: `translate3d(-50%, 0, 0) scaleX(${topActive ? glow.scaleX : 0.9}) scaleY(${topScaleY})`,
          transition: transitionCss,
        }}
      />

      {/* Bottom Semi-Circular Liquid Glass Dome */}
      <div
        data-testid={`${testIdPrefix}-bottom`}
        data-elastic-active={bottomActive ? 'true' : 'false'}
        data-elastic-height={bottomActive ? glow.heightPx.toFixed(1) : '0'}
        className="elastic-edge-glow-dome elastic-edge-glow-bottom"
        style={{
          opacity: bottomActive ? glow.opacity : 0,
          transform: `translate3d(-50%, 0, 0) scaleX(${bottomActive ? glow.scaleX : 0.9}) scaleY(${bottomScaleY})`,
          transition: transitionCss,
        }}
      />
    </div>
  );
}
