import React, { useMemo } from 'react';
import { DictionaryEntry, PinyinDisplayMode } from '../../types/lesson';
import { segmentChineseText, splitHighlightParts } from '../../utils/chinese';
import { TonePinyin } from './TonePinyin';

interface InteractiveChineseTextProps {
  text: string;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  highlight?: string;
  baseColorClass?: string;
  textSizeClass?: string;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
}

export function InteractiveChineseText({
  text,
  dict,
  vocabSet,
  pinyinMode,
  highlight,
  baseColorClass = 'text-slate-900',
  textSizeClass = 'text-base sm:text-lg',
  onWordClick,
}: InteractiveChineseTextProps) {
  const chunks = useMemo(() => {
    const highlightChunks = splitHighlightParts(text, highlight);
    return highlightChunks.map((chunk) => ({
      highlighted: chunk.highlighted,
      segments: segmentChineseText(chunk.text, dict, vocabSet),
    }));
  }, [text, highlight, dict, vocabSet]);

  const handleClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    word: string,
    entry: DictionaryEntry
  ) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    onWordClick(word, entry, {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });
  };

  return (
    <span className={`font-cn inline-flex flex-wrap items-end gap-y-1 leading-snug ${baseColorClass} ${textSizeClass}`}>
      {chunks.map((chunk, cIdx) =>
        chunk.segments.map((seg, sIdx) => {
          const key = `${cIdx}-${sIdx}-${seg.text}`;
          if (!seg.isChinese || !seg.entry) {
            return (
              <span
                key={key}
                className={chunk.highlighted ? 'text-[#D32F2F] font-bold' : ''}
              >
                {seg.text}
              </span>
            );
          }

          const showRuby =
            seg.entry.pinyin &&
            (pinyinMode === 'all' || (pinyinMode === 'vocab' && (seg.isNewVocab || chunk.highlighted)));

          const colorClass = chunk.highlighted
            ? 'text-[#D32F2F] font-bold'
            : seg.isNewVocab
              ? 'underline decoration-[#559E2D]/45 decoration-dotted underline-offset-4'
              : '';

          return (
            <button
              key={key}
              type="button"
              onClick={(e) => handleClick(e, seg.text, seg.entry!)}
              title={`Tra từ: ${seg.text} (${seg.entry.pinyin || '...'})`}
              className={`group inline-flex flex-col items-center rounded px-0.5 transition-colors hover:bg-[#E8F5E9] dark:hover:bg-emerald-900/45 focus-visible:outline-2 focus-visible:outline-[#2E7D32] cursor-pointer ${colorClass}`}
            >
              {showRuby && (
                <span className="text-[10px] sm:text-[11px] font-vn font-medium leading-none mb-0.5 select-none">
                  <TonePinyin pinyin={seg.entry.pinyin} colored={true} />
                </span>
              )}
              <span className="leading-tight group-hover:text-[#2E7D32] dark:group-hover:text-emerald-300">
                {seg.text}
              </span>
            </button>
          );
        })
      )}
    </span>
  );
}
