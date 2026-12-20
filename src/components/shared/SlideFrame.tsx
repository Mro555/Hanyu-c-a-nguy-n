import React, { useLayoutEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { NhatTamBadge } from './NhatTamBadge';
import { HskCurriculum, SlideFontSize } from '../../types/lesson';
import { SLIDE_FONT_SCALE_MAP } from '../../utils/layoutMode';
import {
  computeStaggerDelayMs,
  computeSwipeVelocityAndDecision,
  simulateSpringTrajectory,
  SPRING_PRESETS,
} from '../../utils/liquidPhysics';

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
      opacity: 0.72,
      x: dir === 'forward' ? 28 : -28,
      scale: 0.984,
    };
  },
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      type: 'spring' as const,
      stiffness: SPRING_PRESETS.slideMedium.stiffness,
      damping: SPRING_PRESETS.slideMedium.damping,
      mass: SPRING_PRESETS.slideMedium.mass,
    },
  },
  exit: (dir: 'forward' | 'backward' | 'none') => ({
    opacity: 0,
    x: dir === 'backward' ? 30 : -30,
    scale: 0.976,
    transition: {
      type: 'spring' as const,
      stiffness: 350,
      damping: 32,
      mass: 0.9,
    },
  }),
};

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
  onPrev,
  onNext,
  onSwipeNext,
  onSwipePrev,
  children,
}: SlideFrameProps) {
  const touchRef = useRef<{
    x: number;
    y: number;
    time: number;
    lockedAxis: 'horizontal' | 'vertical' | null;
  } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const activeSlideLayerRef = useRef<HTMLDivElement | null>(null);
  const parallaxBgRef = useRef<HTMLDivElement | null>(null);
  const childAnimsRef = useRef<Animation[]>([]);
  const bgAnimRef = useRef<Animation | null>(null);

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

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isMobileMode || e.touches.length !== 1) return;
    const t = e.touches[0];
    touchRef.current = {
      x: t.clientX,
      y: t.clientY,
      time: performance.now(),
      lockedAxis: null,
    };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isMobileMode || !touchRef.current || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - touchRef.current.x;
    const dy = t.clientY - touchRef.current.y;

    if (!touchRef.current.lockedAxis) {
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
        touchRef.current.lockedAxis =
          Math.abs(dx) > Math.abs(dy) * 1.1 ? 'horizontal' : 'vertical';
      }
    }

    if (touchRef.current.lockedAxis === 'horizontal' && stageRef.current) {
      const resisting = (dx > 0 && isFirst) || (dx < 0 && isLast);
      const dampedDx = resisting ? dx * 0.25 : dx * 0.55;
      const clampedDx = Math.max(-96, Math.min(96, dampedDx));
      stageRef.current.style.transform = `translate3d(${clampedDx.toFixed(1)}px, 0, 0)`;
      if (parallaxBgRef.current) {
        parallaxBgRef.current.style.transform = `translate3d(${(clampedDx * 0.35).toFixed(1)}px, 0, 0)`;
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isMobileMode || !touchRef.current || e.changedTouches.length === 0) {
      return;
    }
    const start = touchRef.current;
    touchRef.current = null;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const dtMs = performance.now() - start.time;
    const containerWidth = stageRef.current?.clientWidth || 390;

    const decision = computeSwipeVelocityAndDecision(dx, dy, dtMs, containerWidth);

    if (stageRef.current) {
      const prevTransform = stageRef.current.style.transform;
      stageRef.current.style.transform = '';
      if (parallaxBgRef.current) {
        parallaxBgRef.current.style.transform = '';
      }
      if (
        decision.action === 'cancel' &&
        prevTransform &&
        typeof stageRef.current.animate === 'function'
      ) {
        stageRef.current.animate(
          [{ transform: prevTransform }, { transform: 'translate3d(0, 0, 0)' }],
          {
            duration: 280,
            easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
          }
        );
      }
    }

    if (decision.action === 'next' && !isLast) {
      onSwipeNext?.();
    } else if (decision.action === 'prev' && !isFirst) {
      onSwipePrev?.();
    }
  };

  const integratedNavFooter = (
    <footer
      data-testid="slide-nav-footer"
      className={`${
        isMobileMode ? 'h-[52px] px-2.5 gap-2' : 'h-[50px] sm:h-[52px] px-3.5 sm:px-5 gap-3'
      } liquid-surface shrink-0 bg-[#F7FBF4] border-t border-[#8CC63F]/50 text-slate-800 flex items-center justify-between z-20 select-none`}
    >
      <button
        type="button"
        onClick={onPrev}
        disabled={isFirst}
        aria-label="Slide trước"
        className={`oppo-water-btn inline-flex items-center justify-center gap-1 ${
          isMobileMode ? 'min-h-[38px] px-2.5 text-xs' : 'min-h-[36px] px-3 text-xs sm:text-sm'
        } rounded-xl border text-slate-800 hover:text-[#2E7D32] font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0`}
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Trước</span>
      </button>

      {/* Center: Slide Label + Liquid Acrylic Progress Bar + Page Counter */}
      <div className="flex-1 min-w-0 flex flex-col gap-1 px-1 sm:px-2">
        <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-semibold text-slate-700">
          <span className="truncate">{slideLabel}</span>
          <span className="tabular-nums shrink-0 font-bold text-[#2E7D32]">
            {slideIndex + 1} / {totalSlides}
            {!isMobileMode && ` (${progressPercent}%)`}
          </span>
        </div>
        <div
          className="liquid-progress-track w-full h-1.5 sm:h-2 rounded-full bg-[#DCECD3]/90 overflow-hidden flex"
          role="progressbar"
          aria-valuenow={slideIndex + 1}
          aria-valuemin={1}
          aria-valuemax={totalSlides}
          aria-label="Tiến độ trình chiếu slide"
        >
          <div
            className="h-full bg-[#559E2D] ios-progress-fill rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={isLast}
        aria-label="Slide tiếp theo"
        className={`oppo-water-btn-green inline-flex items-center justify-center gap-1 ${
          isMobileMode ? 'min-h-[38px] px-3 text-xs' : 'min-h-[36px] px-3.5 text-xs sm:text-sm'
        } rounded-xl border text-white font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0`}
      >
        <span>Sau</span>
        <ChevronRight className="w-4 h-4" />
      </button>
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
      className="relative flex-1 min-h-0 overflow-hidden flex flex-col"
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
          className="absolute inset-0 z-10 flex flex-col min-h-0 overflow-hidden"
          style={{ willChange: 'transform, opacity' }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );

  if (isMobileMode) {
    return (
      <div
        data-testid="slide-canvas"
        data-view-mode="mobile"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="relative w-full max-w-[430px] mx-auto flex-1 min-h-0 md:flex-none md:h-[min(800px,calc(100dvh-84px))] md:min-h-[480px] md:aspect-[9/16] md:w-auto bg-white border-2 border-[#2E7D32] rounded-2xl shadow-lg overflow-hidden flex flex-col select-text touch-pan-y"
      >
        {/* Compact Logo Badge Top-Right */}
        <div className="absolute z-20 top-1.5 right-2 pointer-events-none">
          <div className="scale-90 origin-top-right">
            <NhatTamBadge size="xs" curriculum={curriculum} />
          </div>
        </div>

        {/* Scrollable Vertical Content Area */}
        {animatedSlideContent}

        {/* Integrated Navigation Footer */}
        {integratedNavFooter}
      </div>
    );
  }

  return (
    <div
      data-testid="slide-canvas"
      data-view-mode="desktop"
      className="relative w-[min(100%,1240px,calc((100dvh-76px)*16/9))] max-h-full aspect-video bg-white border-2 border-[#2E7D32] shadow-lg overflow-hidden flex flex-col select-text"
    >
      {/* Fixed Logo Badge */}
      <div
        className={`absolute z-20 ${
          badgePosition === 'top-left' ? 'top-2.5 left-3' : 'top-1.5 right-3'
        }`}
      >
        <NhatTamBadge
          size={badgePosition === 'top-left' ? 'sm' : 'xs'}
          curriculum={curriculum}
        />
      </div>

      {/* Slide Main Content Area */}
      {animatedSlideContent}

      {/* Integrated Navigation Footer */}
      {integratedNavFooter}
    </div>
  );
}
