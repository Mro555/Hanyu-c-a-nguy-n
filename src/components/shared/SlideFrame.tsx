import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { NhatTamBadge } from './NhatTamBadge';
import { detectSwipeDirection } from '../../utils/layoutMode';

interface SlideFrameProps {
  badgePosition?: 'top-left' | 'top-right';
  slideIndex: number;
  totalSlides: number;
  slideLabel?: string;
  isMobileMode?: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSwipeNext?: () => void;
  onSwipePrev?: () => void;
  children: React.ReactNode;
}

export function SlideFrame({
  badgePosition = 'top-right',
  slideIndex,
  totalSlides,
  slideLabel = '',
  isMobileMode = false,
  onPrev,
  onNext,
  onSwipeNext,
  onSwipePrev,
  children,
}: SlideFrameProps) {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const progressPercent = Math.round(((slideIndex + 1) / Math.max(1, totalSlides)) * 100);
  const isFirst = slideIndex <= 0;
  const isLast = slideIndex >= totalSlides - 1;

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isMobileMode || e.touches.length !== 1) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isMobileMode || !touchStartRef.current || e.changedTouches.length === 0) {
      return;
    }
    const t = e.changedTouches[0];
    const dir = detectSwipeDirection(
      touchStartRef.current.x,
      touchStartRef.current.y,
      t.clientX,
      t.clientY
    );
    touchStartRef.current = null;
    if (dir === 'next') onSwipeNext?.();
    else if (dir === 'prev') onSwipePrev?.();
  };

  const integratedNavFooter = (
    <footer
      data-testid="slide-nav-footer"
      className={`${
        isMobileMode ? 'h-[52px] px-2.5 gap-2' : 'h-[50px] sm:h-[52px] px-3.5 sm:px-5 gap-3'
      } shrink-0 bg-[#F7FBF4] border-t border-[#8CC63F]/50 text-slate-800 flex items-center justify-between z-20 select-none`}
    >
      <button
        type="button"
        onClick={onPrev}
        disabled={isFirst}
        aria-label="Slide trước"
        className={`inline-flex items-center justify-center gap-1 ${
          isMobileMode ? 'min-h-[38px] px-2.5 text-xs' : 'min-h-[36px] px-3 text-xs sm:text-sm'
        } rounded-lg bg-white border border-slate-200/90 hover:bg-[#E8F5E9] hover:border-[#8CC63F] text-slate-800 hover:text-[#2E7D32] font-bold shadow-2xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0`}
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Trước</span>
      </button>

      {/* Center: Slide Label + Progress Bar + Page Counter */}
      <div className="flex-1 min-w-0 flex flex-col gap-1 px-1 sm:px-2">
        <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-semibold text-slate-700">
          <span className="truncate">{slideLabel}</span>
          <span className="tabular-nums shrink-0 font-bold text-[#2E7D32]">
            {slideIndex + 1} / {totalSlides}
            {!isMobileMode && ` (${progressPercent}%)`}
          </span>
        </div>
        <div
          className="w-full h-1.5 sm:h-2 rounded-full bg-[#DCECD3] overflow-hidden flex"
          role="progressbar"
          aria-valuenow={slideIndex + 1}
          aria-valuemin={1}
          aria-valuemax={totalSlides}
          aria-label="Tiến độ trình chiếu slide"
        >
          <div
            className="h-full bg-[#559E2D] transition-all duration-200 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={isLast}
        aria-label="Slide tiếp theo"
        className={`inline-flex items-center justify-center gap-1 ${
          isMobileMode ? 'min-h-[38px] px-3 text-xs' : 'min-h-[36px] px-3.5 text-xs sm:text-sm'
        } rounded-lg bg-[#559E2D] text-white font-bold hover:bg-[#2E7D32] shadow-2xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0`}
      >
        <span>Sau</span>
        <ChevronRight className="w-4 h-4" />
      </button>
    </footer>
  );

  if (isMobileMode) {
    return (
      <div
        data-testid="slide-canvas"
        data-view-mode="mobile"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full max-w-[430px] mx-auto flex-1 min-h-0 md:flex-none md:h-[min(800px,calc(100dvh-84px))] md:min-h-[480px] md:aspect-[9/16] md:w-auto bg-white border-2 border-[#2E7D32] rounded-2xl shadow-lg overflow-hidden flex flex-col select-text touch-pan-y"
      >
        {/* Compact Logo Badge Top-Right */}
        <div className="absolute z-20 top-1.5 right-2 pointer-events-none">
          <div className="scale-90 origin-top-right">
            <NhatTamBadge size="xs" />
          </div>
        </div>

        {/* Scrollable Vertical Content Area */}
        <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col">
          {children}
        </div>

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
        <NhatTamBadge size={badgePosition === 'top-left' ? 'sm' : 'xs'} />
      </div>

      {/* Slide Main Content Area */}
      <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col">
        {children}
      </div>

      {/* Integrated Navigation Footer */}
      {integratedNavFooter}
    </div>
  );
}
