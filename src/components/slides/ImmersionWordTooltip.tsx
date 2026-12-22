import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, X } from 'lucide-react';
import { DictionaryEntry } from '../../types/lesson';
import { formatPartOfSpeech } from '../../utils/chinese';
import { speakChinese } from '../../utils/speech';
import { TonePinyin } from '../shared/TonePinyin';
import { VocabVisualBadge } from '../shared/VocabVisualBadge';

export interface ImmersionHoveredWord {
  word: string;
  entry: DictionaryEntry;
  rect: { top: number; left: number; width: number; height: number };
}

interface ImmersionWordTooltipProps {
  activeWord: ImmersionHoveredWord | null;
  speechRate: number;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onClose: () => void;
}

export function ImmersionWordTooltip({
  activeWord,
  speechRate,
  onMouseEnter,
  onMouseLeave,
  onClose,
}: ImmersionWordTooltipProps) {
  if (!activeWord || typeof document === 'undefined') return null;

  const { entry, rect } = activeWord;
  const formattedPos = formatPartOfSpeech(entry.pos);

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const tooltipWidth = Math.min(292, vw - 24);

  let left = rect.left + rect.width / 2 - tooltipWidth / 2;
  left = Math.max(12, Math.min(vw - tooltipWidth - 12, left));

  // Prefer anchoring cleanly above the word unless near top of viewport
  const placeBelow = rect.top < 190;
  const positionStyle: CSSProperties = placeBelow
    ? { top: Math.min(vh - 140, rect.top + rect.height + 10), left, width: tooltipWidth }
    : { bottom: Math.max(12, vh - rect.top + 10), left, width: tooltipWidth };

  return createPortal(
    <div
      role="tooltip"
      data-testid="immersion-word-tooltip"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={positionStyle}
      className="fixed z-50 rounded-2xl border-2 border-[#559E2D]/70 dark:border-emerald-500/60 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md shadow-xl p-3 text-left transition-opacity"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <VocabVisualBadge
            hanzi={entry.hanzi}
            meaning={entry.meaning}
            pos={entry.pos}
            size="sm"
          />
          <div className="min-w-0">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-cn text-xl font-extrabold text-slate-900 dark:text-slate-100 leading-none">
                {entry.hanzi}
              </span>
              {entry.pinyin && (
                <span className="text-sm font-bold leading-none">
                  <TonePinyin pinyin={entry.pinyin} colored={true} />
                </span>
              )}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-bold text-[#2E7D32] dark:text-emerald-400">
                {formattedPos}
              </span>
              {entry.hskLevel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{entry.hskLevel}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            data-testid="immersion-tooltip-speak"
            onClick={(e) => {
              e.stopPropagation();
              speakChinese(entry.hanzi, speechRate);
            }}
            aria-label={`Phát âm ${entry.hanzi}`}
            title="Phát âm từ này"
            className="w-7 h-7 rounded-lg bg-[#FFF8E1] dark:bg-amber-950/60 border border-[#FFC107]/70 text-[#E65100] dark:text-amber-300 hover:bg-[#FFC107] hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Đóng tra nhanh"
            className="w-6 h-6 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <p className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug">
        {entry.meaning}
      </p>
    </div>,
    document.body
  );
}
