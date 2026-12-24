import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { NhatTamBadge } from './NhatTamBadge';
import { HskCurriculum, SlideFontSize } from '../../types/lesson';
import { SLIDE_FONT_SCALE_MAP } from '../../utils/layoutMode';
import {
  computeStaggerDelayMs,
  simulateSpringTrajectory,
  SPRING_PRESETS,
} from '../../utils/liquidPhysics';
import {
  evaluateSlideHorizontalSwipe,
  prefersReducedMotion,
  SLIDE_SPRING_DURATION_S,
  SLIDE_SPRING_EASE,
} from '../../utils/uiBatch3Motion';
import { hapticTap } from '../../utils/haptics';

interface SlideFrameProps {
  badgePosition?: 'top-left' | 'top-right';
  curriculum?: HskCurriculum;
  slideIndex: number;
  totalSlides: number;
  slideLabel?: string;
  slideKey?: string;
  slideDirection?: 'forward' | 'backward' | 'none';
  slideFontSize?: SlideFontSize;
  isMobileMode?: boolean;
  hideCornerBadgeOnMobile?: boolean;
  swipeDisabled?: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSwipeNext?: () => void;
  onSwipePrev?: () => void;
  children: React.ReactNode;
}

/**
 * Discovers semantic foreground tiers inside an incoming slide (headings, content panels,
 * card grids, rows) and orders them from nearest entering edge to farthest so the staggered
 * spring cascade flows naturally along the slide travel direction.
 */
function collectStaggerTargets(
  root: HTMLElement,
  direction: 'forward' | 'backward'
): HTMLElement[] {
  const slideRoot = root.firstElementChild as HTMLElement | null;
  if (!slideRoot) return [];

  const candidates: HTMLElement[] = [];
  const pushChildren = (parent: HTMLElement) => {
    for (const child of Array.from(parent.children)) {
      if (!(child instanceof HTMLElement)) continue;
      const style = window.getComputedStyle(child);
      if (
        style.display === 'none' ||
        style.visibility === 'hidden' ||
        style.position === 'absolute' ||
        style.position === 'fixed'
      ) {
        continue;
      }
      candidates.push(child);
    }
  };

  pushChildren(slideRoot);

  // If the slide wraps everything in 1-2 layout shells, unwrap one level to stagger inner cards/columns
  if (candidates.length <= 2) {
    const expanded: HTMLElement[] = [];
    for (const el of candidates) {
      const innerKids = Array.from(el.children).filter(
        (c): c is HTMLElement =>
          c instanceof HTMLElement &&
          window.getComputedStyle(c).position !== 'absolute'
      );
      if (innerKids.length >= 2) {
        expanded.push(...innerKids);
      } else {
        expanded.push(el);
      }
    }
    if (expanded.length > candidates.length) {
      candidates.length = 0;
      candidates.push(...expanded);
    }
  }

  // Sort by proximity to the entering edge (right edge for forward, left edge for backward)
  const sorted = candidates.slice(0, 10).sort((a, b) => {
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    const rowDiff = Math.round((ra.top - rb.top) / 48);
    if (rowDiff !== 0) return rowDiff;
    return direction === 'forward' ? rb.left - ra.left : ra.left - rb.left;
  });

  return sorted;
}

const slideShellVariants = {
  enter: (dir: 'forward' | 'backward' | 'none') => {
    if (dir === 'none') {
      return { opacity: 1, x: 0, scale: 1 };
    }
    return {
      opacity: 0,
      x: dir === 'forward' ? 28 : -28,
      scale: 0.985,
    };
  },
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      duration: SLIDE_SPRING_DURATION_S,
      ease: SLIDE_SPRING_EASE,
    },
  },
  exit: (dir: 'forward' | 'backward' | 'none') => ({
    opacity: 0,
    x: dir === 'backward' ? 28 : -28,
    scale: 0.985,
    transition: {
      duration: 0.2,
      ease: [0.4, 0, 1, 1] as const,
    },
  }),
};

function isIgnoredSwipeOrigin(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (
    target.closest(
      'input, textarea, select, canvas, [contenteditable="true"], [data-testid="airplane-window-hero"], [data-no-slide-swipe="true"]'
    )
  ) {
    return true;
  }
  return false;
}

export function SlideFrame({
  curriculum = 'hsk3',
  badgePosition = 'top-right',
  slideIndex,
  totalSlides,
  slideLabel = '',
  slideKey,
  slideDirection = 'none',
  slideFontSize = 'medium',
  isMobileMode = false,
  hideCornerBadgeOnMobile = false,
  swipeDisabled = false,
  onPrev,
  onNext,
  onSwipeNext,
  onSwipePrev,
  children,
}: SlideFrameProps) {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const touchRef = useRef<{
    x: number;
    y: number;
    lockedAxis: 'horizontal' | 'vertical' | null;
  } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const activeSlideLayerRef = useRef<HTMLDivElement | null>(null);
  const parallaxBgRef = useRef<HTMLDivElement | null>(null);
  const childAnimsRef = useRef<Animation[]>([]);
  const bgAnimRef = useRef<Animation | null>(null);
  const [swipeHint, setSwipeHint] = useState<{
    direction: 'prev' | 'next' | null;
    progress: number;
    ready: boolean;
  }>({ direction: null, progress: 0, ready: false });

  const progressPercent = Math.round(((slideIndex + 1) / Math.max(1, totalSlides)) * 100);
  const isFirst = slideIndex <= 0;
  const isLast = slideIndex >= totalSlides - 1;

  // Staggered RK4 Spring Physics for incoming slide children + slower Background Parallax
  useLayoutEffect(() => {
    const cancelAll = () => {
      for (const anim of childAnimsRef.current) {
        try {
          anim.cancel();
        } catch {
          // ignore
        }
      }
      childAnimsRef.current = [];
      if (bgAnimRef.current) {
        try {
          bgAnimRef.current.cancel();
        } catch {
          // ignore
        }
        bgAnimRef.current = null;
      }
    };

    cancelAll();
    if (slideDirection === 'none') return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const dirSign = slideDirection === 'forward' ? 1 : -1;

    // 1. Subtle parallax background layer moving ~18% slower & heavier than foreground
    const bgEl = parallaxBgRef.current;
    if (bgEl && typeof bgEl.animate === 'function') {
      const bgSpring = simulateSpringTrajectory(
        dirSign * 20,
        0,
        SPRING_PRESETS.slideParallaxBg,
        16
      );
      const bgFrames: Keyframe[] = bgSpring.samples.map((s) => ({
        offset: s.offset,
        transform: `translate3d(${s.value}px, 0, 0)`,
      }));
      bgAnimRef.current = bgEl.animate(bgFrames, {
        duration: Math.round(bgSpring.durationMs * 1.18),
        easing: 'linear',
        fill: 'none',
      });
    }

    // 2. Staggered underdamped spring cascade for semantic foreground elements (30-40ms/element)
    const layer = activeSlideLayerRef.current;
    if (!layer) return;

    const targets = collectStaggerTargets(layer, slideDirection);
    const total = targets.length;
    const heavySpring = simulateSpringTrajectory(
      dirSign * 56,
      0,
      SPRING_PRESETS.slideHeavy,
      18
    );
    const lightSpring = simulateSpringTrajectory(
      dirSign * 62,
      0,
      SPRING_PRESETS.slideLight,
      18
    );

    targets.forEach((el, idx) => {
      if (typeof el.animate !== 'function') return;
      const rect = el.getBoundingClientRect();
      // Larger headers/panels feel slightly heavier (mass 1.08), compact cards lighter (mass 0.88)
      const isHeavy = idx === 0 || rect.width * rect.height > 120000;
      const spring = isHeavy ? heavySpring : lightSpring;
      const delayMs = computeStaggerDelayMs(idx, 34, 240, total);

      const keyframes: Keyframe[] = spring.samples.map((s) => {
        const progress = s.offset;
        const opacity = Number((0.72 + Math.min(1, progress * 2.1) * 0.28).toFixed(3));
        const scale = Number((0.962 + Math.min(1, progress * 1.55) * 0.038).toFixed(4));
        return {
          offset: s.offset,
          opacity,
          transform: `translate3d(${s.value}px, 0, 0) scale(${scale})`,
        };
      });

      const anim = el.animate(keyframes, {
        duration: spring.durationMs,
        delay: delayMs,
        easing: 'linear',
        fill: 'backwards',
      });
      childAnimsRef.current.push(anim);
    });

    return cancelAll;
  }, [slideKey, slideDirection]);

  // Effect #8: Strictly passive horizontal touch swipe (|dx| > 60px & |dx| > |dy| * 1.8)
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;

    const resetVisualDrag = (animateBack: boolean) => {
      setSwipeHint({ direction: null, progress: 0, ready: false });
      const stage = stageRef.current;
      if (!stage) return;
      const prevTransform = stage.style.transform;
      stage.style.transform = '';
      if (parallaxBgRef.current) {
        parallaxBgRef.current.style.transform = '';
      }
      if (
        animateBack &&
        prevTransform &&
        !prefersReducedMotion() &&
        typeof stage.animate === 'function'
      ) {
        stage.animate(
          [{ transform: prevTransform }, { transform: 'translate3d(0, 0, 0)' }],
          {
            duration: 280,
            easing: 'cubic-bezier(0.22, 1.08, 0.36, 1)',
          }
        );
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (swipeDisabled || e.touches.length !== 1) return;
      if (isIgnoredSwipeOrigin(e.target)) return;
      const t = e.touches[0];
      touchRef.current = {
        x: t.clientX,
        y: t.clientY,
        lockedAxis: null,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      if (swipeDisabled || !touchRef.current || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - touchRef.current.x;
      const dy = t.clientY - touchRef.current.y;

      if (!touchRef.current.lockedAxis) {
        if (Math.abs(dx) > 12 || Math.abs(dy) > 12) {
          // Strict 1.8x horizontal preference so vertical scroll never feels sticky
          touchRef.current.lockedAxis =
            Math.abs(dx) > Math.abs(dy) * 1.5 ? 'horizontal' : 'vertical';
        }
      }

      if (touchRef.current.lockedAxis !== 'horizontal') {
        return;
      }

      const evalRes = evaluateSlideHorizontalSwipe(dx, dy);
      if (!evalRes.isHorizontalIntent || !evalRes.direction) {
        return;
      }

      const canTravel =
        (evalRes.direction === 'next' && !isLast) ||
        (evalRes.direction === 'prev' && !isFirst);

      if (stageRef.current && !prefersReducedMotion()) {
        const dampedDx = canTravel ? dx * 0.36 : dx * 0.14;
        const clampedDx = Math.max(-72, Math.min(72, dampedDx));
        stageRef.current.style.transform = `translate3d(${clampedDx.toFixed(1)}px, 0, 0)`;
        if (parallaxBgRef.current) {
          parallaxBgRef.current.style.transform = `translate3d(${(clampedDx * 0.35).toFixed(1)}px, 0, 0)`;
        }
      }

      if (canTravel) {
        setSwipeHint({
          direction: evalRes.direction,
          progress: evalRes.progress,
          ready: evalRes.shouldCommit,
        });
      } else {
        setSwipeHint({ direction: null, progress: 0, ready: false });
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!touchRef.current) return;
      const start = touchRef.current;
      touchRef.current = null;

      if (swipeDisabled || e.changedTouches.length === 0 || start.lockedAxis !== 'horizontal') {
        resetVisualDrag(true);
        return;
      }

      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      const evalRes = evaluateSlideHorizontalSwipe(dx, dy);

      if (evalRes.shouldCommit && evalRes.direction === 'next' && !isLast) {
        resetVisualDrag(false);
        hapticTap();
        onSwipeNext?.();
      } else if (evalRes.shouldCommit && evalRes.direction === 'prev' && !isFirst) {
        resetVisualDrag(false);
        hapticTap();
        onSwipePrev?.();
      } else {
        resetVisualDrag(true);
      }
    };

    const onTouchCancel = () => {
      touchRef.current = null;
      resetVisualDrag(true);
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchCancel, { passive: true });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchCancel);
    };
  }, [swipeDisabled, isFirst, isLast, onSwipeNext, onSwipePrev, isMobileMode]);

  const integratedNavFooter = (
    <footer
      data-testid="slide-nav-footer"
      className="liquid-surface shrink-0 mt-auto w-full z-20 select-none bg-[#F7FBF4] dark:bg-[#0b1120] border-t border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 pt-1.5 pb-[max(6px,env(safe-area-inset-bottom))] px-2 md:h-[52px] md:py-0 md:px-5 flex items-center justify-center"
    >
      <div className="w-full md:max-w-5xl xl:max-w-[1200px] flex items-center justify-between gap-2 md:gap-3">
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst}
          aria-label="Slide trước"
          className={`oppo-water-btn inline-flex items-center justify-center gap-0.5 md:gap-1 ${
            isMobileMode
              ? 'min-h-[30px] px-2.5 text-[11px] rounded-lg'
              : 'max-md:min-h-[30px] max-md:px-2.5 max-md:text-[11px] max-md:rounded-lg md:min-h-[36px] md:px-3 md:text-xs lg:text-sm md:rounded-xl'
          } border text-slate-800 dark:text-slate-100 hover:text-[#2E7D32] dark:hover:text-[#86EFAC] font-bold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0`}
        >
          <ChevronLeft className="w-3.5 h-3.5 md:w-4 md:h-4" />
          <span>Trước</span>
        </button>

        {/* Center: Slide Label + Liquid Acrylic Progress Bar + Page Counter */}
        <div className="flex-1 min-w-0 flex flex-col gap-0.5 md:gap-1 px-1 sm:px-2">
          <div className="flex items-center justify-between gap-2 text-[10px] md:text-xs font-semibold text-slate-700 dark:text-slate-200 leading-tight">
            <span className="truncate">{slideLabel}</span>
            <span className="tabular-nums shrink-0 font-bold text-[#2E7D32] dark:text-[#86EFAC]">
              {slideIndex + 1} / {totalSlides}
              {!isMobileMode && ` (${progressPercent}%)`}
            </span>
          </div>
          <div
            className="liquid-progress-track w-full h-1.5 md:h-2 rounded-full bg-[#DCECD3]/90 dark:bg-slate-800 overflow-hidden flex"
            role="progressbar"
            aria-valuenow={slideIndex + 1}
            aria-valuemin={1}
            aria-valuemax={totalSlides}
            aria-label="Tiến độ trình chiếu slide"
          >
            <div
              className="h-full bg-[#559E2D] dark:bg-[#4ADE80] ios-progress-fill rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onNext}
          disabled={isLast}
          aria-label="Slide tiếp theo"
          className={`oppo-water-btn-green inline-flex items-center justify-center gap-0.5 md:gap-1 ${
            isMobileMode
              ? 'min-h-[30px] px-2.5 text-[11px] rounded-lg'
              : 'max-md:min-h-[30px] max-md:px-2.5 max-md:text-[11px] max-md:rounded-lg md:min-h-[36px] md:px-3.5 md:text-xs lg:text-sm md:rounded-xl'
          } border text-white font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0`}
        >
          <span>Sau</span>
          <ChevronRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
        </button>
      </div>
    </footer>
  );

  const animatedSlideContent = (
    <div
      ref={stageRef}
      data-testid="slide-transition-stage"
      data-direction={slideDirection}
      data-slide-font-size={slideFontSize}
      style={
        {
          '--slide-font-scale': String(SLIDE_FONT_SCALE_MAP[slideFontSize]),
        } as React.CSSProperties
      }
      className="relative flex-1 min-h-0 md:min-h-[380px] w-full overflow-hidden flex flex-col"
    >
      {/* Parallax Ambient Depth Layer (trails ~18% slower behind foreground slide) */}
      <div
        ref={parallaxBgRef}
        aria-hidden="true"
        data-testid="slide-parallax-bg"
        className="pointer-events-none absolute -inset-4 z-0 opacity-60 dark:opacity-40"
        style={{
          background:
            'radial-gradient(circle at 18% 22%, rgba(140, 198, 63, 0.08), transparent 46%), radial-gradient(circle at 82% 76%, rgba(56, 189, 248, 0.07), transparent 44%)',
          willChange: 'transform',
        }}
      />

      <AnimatePresence mode="popLayout" initial={false} custom={slideDirection}>
        <motion.div
          key={slideKey ?? String(slideIndex)}
          ref={activeSlideLayerRef}
          custom={slideDirection}
          variants={slideShellVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="relative w-full h-full flex-1 min-h-0 z-10 flex flex-col overflow-hidden"
          style={{ willChange: 'transform, opacity' }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
      {/* Translucent Edge Swipe Feedback Arrows (Effect #8) */}
      {swipeHint.direction === 'prev' && !isFirst && (
        <div
          aria-hidden="true"
          data-testid="slide-swipe-hint-prev"
          data-swipe-ready={swipeHint.ready ? 'true' : 'false'}
          style={{
            opacity: Math.min(0.95, 0.25 + swipeHint.progress * 0.7),
            transform: `translate3d(${Math.round(swipeHint.progress * 12)}px, -50%, 0) scale(${(
              0.88 +
              swipeHint.progress * 0.14
            ).toFixed(3)})`,
          }}
          className={`pointer-events-none absolute left-2 top-1/2 z-30 inline-flex items-center gap-0.5 px-2.5 py-1.5 rounded-full border backdrop-blur-md text-xs font-extrabold shadow-lg transition-colors ${
            swipeHint.ready
              ? 'bg-[#559E2D]/90 border-[#8CC63F] text-white'
              : 'bg-slate-900/55 border-white/25 text-white/95'
          }`}
        >
          <span>‹ Trước</span>
        </div>
      )}

      {swipeHint.direction === 'next' && !isLast && (
        <div
          aria-hidden="true"
          data-testid="slide-swipe-hint-next"
          data-swipe-ready={swipeHint.ready ? 'true' : 'false'}
          style={{
            opacity: Math.min(0.95, 0.25 + swipeHint.progress * 0.7),
            transform: `translate3d(${-Math.round(swipeHint.progress * 12)}px, -50%, 0) scale(${(
              0.88 +
              swipeHint.progress * 0.14
            ).toFixed(3)})`,
          }}
          className={`pointer-events-none absolute right-2 top-1/2 z-30 inline-flex items-center gap-0.5 px-2.5 py-1.5 rounded-full border backdrop-blur-md text-xs font-extrabold shadow-lg transition-colors ${
            swipeHint.ready
              ? 'bg-[#559E2D]/90 border-[#8CC63F] text-white'
              : 'bg-slate-900/55 border-white/25 text-white/95'
          }`}
        >
          <span>Sau ›</span>
        </div>
      )}
    </div>
  );

  if (isMobileMode) {
    return (
      <div className="w-full h-full flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="flex-1 min-h-0 w-full flex flex-col md:items-center md:justify-center md:overflow-y-auto p-0 md:px-4 md:py-2.5">
          <div
            ref={canvasRef}
            data-testid="slide-canvas"
            data-view-mode="mobile"
            className="relative w-full max-w-none md:max-w-[430px] mx-auto flex-1 min-h-0 md:min-h-[420px] md:max-h-[820px] bg-white border-0 rounded-none shadow-none md:border-2 md:border-[#2E7D32] md:rounded-2xl md:shadow-lg overflow-hidden flex flex-col select-text touch-pan-y"
          >
            {/* Compact Logo Badge Top-Right (hidden when slide embeds interactive circular logo) */}
            {!hideCornerBadgeOnMobile && (
              <div className="absolute z-20 top-1.5 right-2 pointer-events-none">
                <div className="scale-90 origin-top-right">
                  <NhatTamBadge size="xs" curriculum={curriculum} />
                </div>
              </div>
            )}

            {/* Scrollable Vertical Content Area */}
            {animatedSlideContent}
          </div>
        </div>

        {/* Bottom Navigation Footer pinned flush to screen bottom */}
        {integratedNavFooter}
      </div>
    );
  }

  return (
    <div className="w-full h-full flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 w-full flex flex-col md:items-center md:justify-center md:overflow-y-auto p-0 md:px-4 md:py-2.5">
        <div
          ref={canvasRef}
          data-testid="slide-canvas"
          data-view-mode="desktop"
          className="relative w-full flex-1 min-h-0 md:max-w-5xl xl:max-w-[1200px] md:min-h-[420px] bg-white border-0 rounded-none shadow-none md:border-2 md:border-[#2E7D32] md:rounded-xl md:shadow-lg overflow-hidden flex flex-col select-text touch-pan-y"
        >
          {/* Fixed Logo Badge */}
          <div
            className={`absolute z-20 ${
              badgePosition === 'top-left' ? 'top-2.5 left-3' : 'top-1.5 right-3'
            } ${hideCornerBadgeOnMobile ? 'hidden md:block' : ''}`}
          >
            <NhatTamBadge
              size={badgePosition === 'top-left' ? 'sm' : 'xs'}
              curriculum={curriculum}
            />
          </div>

          {/* Slide Main Content Area */}
          {animatedSlideContent}
        </div>
      </div>

      {/* Bottom Navigation Footer pinned flush to screen bottom */}
      {integratedNavFooter}
    </div>
  );
}
