import { useMemo } from 'react';
import { getVocabVisual } from '../../utils/vocabVisuals';

interface VocabVisualBadgeProps {
  hanzi: string;
  meaning?: string;
  pos?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showCategoryLabel?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<VocabVisualBadgeProps['size']>, string> = {
  xs: 'w-6 h-6 text-sm rounded-lg',
  sm: 'w-8 h-8 text-base rounded-xl',
  md: 'w-10 h-10 text-xl rounded-xl',
  lg: 'w-11 h-11 text-2xl rounded-2xl',
};

export function VocabVisualBadge({
  hanzi,
  meaning,
  pos,
  size = 'sm',
  showCategoryLabel = false,
  className = '',
}: VocabVisualBadgeProps) {
  const visual = useMemo(
    () => getVocabVisual({ hanzi, meaning, pos }),
    [hanzi, meaning, pos]
  );

  if (showCategoryLabel) {
    return (
      <div
        data-testid="vocab-visual-badge"
        data-visual-category={visual.category}
        title={`Minh họa chủ đề: ${visual.labelVn}`}
        className={`inline-flex items-center gap-2 rounded-2xl border px-2 py-1 shadow-xs select-none shrink-0 ${visual.lightClass} ${visual.darkClass} ${className}`}
      >
        <span
          aria-hidden="true"
          className="text-xl leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.08)]"
        >
          {visual.emoji}
        </span>
        <span
          className={`text-[10px] font-extrabold uppercase tracking-wide whitespace-nowrap ${visual.accentTextClass}`}
        >
          {visual.labelVn}
        </span>
      </div>
    );
  }

  return (
    <span
      data-testid="vocab-visual-badge"
      data-visual-category={visual.category}
      title={`Minh họa · ${visual.labelVn}`}
      aria-hidden="true"
      className={`inline-flex items-center justify-center border shadow-xs select-none shrink-0 ${SIZE_CLASSES[size]} ${visual.lightClass} ${visual.darkClass} ${className}`}
    >
      <span className="leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.08)]">
        {visual.emoji}
      </span>
    </span>
  );
}
