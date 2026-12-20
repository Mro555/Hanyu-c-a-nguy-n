import { useRef } from 'react';
import { HskCurriculum } from '../../types/lesson';
import { MorphingTabIndicator } from './MorphingTabIndicator';

interface CurriculumSwitcherProps {
  curriculum: HskCurriculum;
  onChange: (next: HskCurriculum) => void;
  variant?: 'header' | 'sidebar';
  isDark?: boolean;
  isFullscreen?: boolean;
}

const OPTIONS: readonly { id: HskCurriculum; label: string; ariaLabel: string }[] = [
  { id: 'hsk3', label: 'HSK 3', ariaLabel: 'Chọn giáo trình New HSK 3 (18 bài)' },
  { id: 'hsk4', label: 'HSK 4', ariaLabel: 'Chọn giáo trình New HSK 4 (20 bài)' },
] as const;

/**
 * Liquid-glass segmented pill switcher for HSK 3 ↔ HSK 4.
 * Reuses the app's MorphingTabIndicator sliding capsule for smooth spring transitions.
 */
export function CurriculumSwitcher({
  curriculum,
  onChange,
  variant = 'header',
  isDark = false,
  isFullscreen = false,
}: CurriculumSwitcherProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isSidebar = variant === 'sidebar';

  const shellClass = isSidebar
    ? 'grid grid-cols-2 w-full p-1 rounded-full bg-white/18 backdrop-blur-md border border-white/30 shadow-inner'
    : isDark
      ? 'inline-flex p-0.5 rounded-full bg-[#0F172A]/85 backdrop-blur-md border border-[#334155] shadow-inner'
      : isFullscreen
        ? 'inline-flex p-0.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25'
        : 'inline-flex p-0.5 rounded-full bg-[#EFF7EB]/90 backdrop-blur-md border border-[#8CC63F]/45 shadow-2xs';

  const indicatorClass = isSidebar
    ? 'rounded-full bg-white shadow-sm'
    : isDark
      ? 'rounded-full bg-[#559E2D] shadow-xs'
      : isFullscreen
        ? 'rounded-full bg-[#FFC107] shadow-xs'
        : 'rounded-full bg-[#559E2D] shadow-xs';

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label="Chọn cấp độ giáo trình HSK"
      data-testid={
        isSidebar ? 'sidebar-curriculum-switcher' : 'header-curriculum-switcher'
      }
      data-curriculum={curriculum}
      className={`relative items-center shrink-0 select-none ${shellClass}`}
    >
      <MorphingTabIndicator
        containerRef={containerRef}
        activeKey={curriculum}
        variant="pill"
        className={indicatorClass}
      />

      {OPTIONS.map((opt) => {
        const isActive = curriculum === opt.id;
        const textClass = isSidebar
          ? isActive
            ? 'text-[#2E7D32]'
            : 'text-white/90 hover:text-white'
          : isActive
            ? isFullscreen
              ? 'text-slate-900'
              : 'text-white'
            : isDark
              ? 'text-slate-300 hover:text-white'
              : isFullscreen
                ? 'text-white/80 hover:text-white'
                : 'text-[#2E7D32]/85 hover:text-[#1B5E20]';

        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={isActive}
            aria-label={opt.ariaLabel}
            data-tab-active={isActive ? 'true' : 'false'}
            data-testid={
              isSidebar
                ? `sidebar-curriculum-${opt.id}`
                : `header-curriculum-${opt.id}`
            }
            onClick={() => {
              if (!isActive) onChange(opt.id);
            }}
            className={`ios-no-press relative z-10 inline-flex items-center justify-center rounded-full font-extrabold tracking-tight transition-colors duration-200 cursor-pointer whitespace-nowrap ${
              isSidebar
                ? 'py-1.5 px-3 text-xs'
                : 'px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs'
            } ${textClass}`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
