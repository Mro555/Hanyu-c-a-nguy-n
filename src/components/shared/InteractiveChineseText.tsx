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
  immersionMode?: boolean;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
  onWordHover?: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
  onWordLeave?: () => void;
}

export function InteractiveChineseText({
  text,
  dict,
  vocabSet,
  pinyinMode,
  highlight,
  baseColorClass = 'text-slate-900',
  textSizeClass = 'text-base sm:text-lg',
  immersionMode = false,
  onWordClick,
  onWordHover,
  onWordLeave,
}: InteractiveChineseTextProps) {
  const chunks = useMemo(() => {
    const highlightChunks = splitHighlightParts(text, highlight);
    return highlightChunks.map((chunk) => ({
      highlighted: chunk.highlighted,
      segments: segmentChineseText(chunk.text, dict, vocabSet),
    }));
  }, [text, highlight, dict, vocabSet]);

  const toRectObj = (rect: DOMRect) => ({
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
  });

  const handleClick = (
    e: React.MouseEvent<HTMLSpanElement>,
    word: string,
    entry: DictionaryEntry
  ) => {
    const selected = window.getSelection?.()?.toString().trim();
    if (selected && selected.length > 0) {
      return;
    }
    e.stopPropagation();
    onWordClick(word, entry, toRectObj(e.currentTarget.getBoundingClientRect()));
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLSpanElement>,
    word: string,
    entry: DictionaryEntry
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      onWordClick(word, entry, toRectObj(e.currentTarget.getBoundingClientRect()));
    }
  };

  const handleMouseEnter = (
    e: React.MouseEvent<HTMLSpanElement>,
    word: string,
    entry: DictionaryEntry
  ) => {
    if (!onWordHover) return;
    onWordHover(word, entry, toRectObj(e.currentTarget.getBoundingClientRect()));
  };

  return (
    <span
      className={`font-cn select-text inline-flex flex-wrap items-end ${
        immersionMode ? 'gap-y-2.5 leading-[2.05]' : 'gap-y-1 leading-snug'
      } ${baseColorClass} ${textSizeClass}`}
    >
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
            !immersionMode &&
            Boolean(seg.entry.pinyin) &&
            (pinyinMode === 'all' ||
              (pinyinMode === 'vocab' && (seg.isNewVocab || chunk.highlighted)));

          const colorClass = immersionMode
            ? ''
            : chunk.highlighted
              ? 'text-[#D32F2F] font-bold'
              : seg.isNewVocab
                ? 'underline decoration-[#559E2D]/45 decoration-dotted underline-offset-4'
                : '';

          return (
            <span
              key={key}
              role="button"
              tabIndex={0}
              data-cn-word={seg.text}
              onClick={(e) => handleClick(e, seg.text, seg.entry!)}
              onKeyDown={(e) => handleKeyDown(e, seg.text, seg.entry!)}
              onMouseEnter={
                onWordHover
                  ? (e) => handleMouseEnter(e, seg.text, seg.entry!)
                  : undefined
              }
              onMouseLeave={onWordLeave}
              title={
                immersionMode
                  ? `Di chuột hoặc chạm để tra nhanh: ${seg.text}`
                  : `Tra từ: ${seg.text} (${seg.entry.pinyin || '...'})`
              }
              className={`group select-text inline-flex flex-col items-center rounded px-0.5 transition-colors hover:bg-[#E8F5E9] dark:hover:bg-emerald-900/45 focus-visible:outline-2 focus-visible:outline-[#2E7D32] cursor-pointer ${colorClass}`}
            >
              {showRuby && (
                <span className="text-[10px] sm:text-[11px] font-vn font-medium leading-none mb-0.5 select-none">
                  <TonePinyin pinyin={seg.entry.pinyin} colored={true} />
                </span>
              )}
              <span className="leading-tight group-hover:text-[#2E7D32] dark:group-hover:text-emerald-300">
                {seg.text}
              </span>
            </span>
          );
        })
      )}
    </span>
  );
}
