import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CornerDownLeft,
  MessageSquareText,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { LessonData } from '../types/lesson';
import {
  buildGlobalSearchIndex,
  getHighlightSegments,
  GLOBAL_SEARCH_MAX_RESULTS,
  GlobalSearchEntry,
  searchGlobalIndex,
} from '../utils/globalSearchEngine';
import { speakChinese } from '../utils/speech';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  hsk3Lessons: Record<number, LessonData>;
  hsk4Lessons: Record<number, LessonData>;
  speechRate: number;
  onSelectResult: (entry: GlobalSearchEntry) => void;
}

const QUICK_SUGGESTIONS = [
  { label: 'qianzheng', hint: 'Pinyin không dấu' },
  { label: '以为', hint: 'Chữ Hán' },
  { label: 'bệnh viện', hint: 'Tiếng Việt' },
  { label: '护', hint: 'Từ vựng' },
];

function HighlightedText({ text, query }: { text: string; query: string }) {
  const segments = useMemo(() => getHighlightSegments(text, query), [text, query]);
  return (
    <>
      {segments.map((seg, idx) =>
        seg.match ? (
          <mark
            key={idx}
            className="rounded px-0.5 bg-amber-200/90 dark:bg-amber-400/30 text-slate-950 dark:text-amber-100 font-bold"
          >
            {seg.text}
          </mark>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
}

export function GlobalSearchModal({
  isOpen,
  onClose,
  hsk3Lessons,
  hsk4Lessons,
  speechRate,
  onSelectResult,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const searchIndex = useMemo(
    () => buildGlobalSearchIndex(hsk3Lessons, hsk4Lessons),
    [hsk3Lessons, hsk4Lessons]
  );

  const results = useMemo(
    () => searchGlobalIndex(searchIndex, query, GLOBAL_SEARCH_MAX_RESULTS),
    [searchIndex, query]
  );

  useEffect(() => {
    if (!isOpen) return;
    setActiveIndex(0);
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 30);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (results.flat.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % results.flat.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + results.flat.length) % results.flat.length);
      } else if (e.key === 'Enter') {
        const chosen = results.flat[activeIndex];
        if (chosen) {
          e.preventDefault();
          onSelectResult(chosen);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results.flat, activeIndex, onClose, onSelectResult]);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-search-flat-idx="${activeIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, isOpen]);

  if (!isOpen) return null;

  let runningFlatIdx = 0;

  const renderSection = (
    title: string,
    icon: React.ReactNode,
    items: GlobalSearchEntry[],
    badgeClass: string
  ) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-3 last:mb-0">
        <div className="sticky top-0 z-10 flex items-center justify-between px-3 py-1.5 bg-[#F8F6F1]/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200/70 dark:border-slate-800/80">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            {icon}
            <span>{title}</span>
          </div>
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">
            {items.length} kết quả
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
          {items.map((entry) => {
            const flatIdx = runningFlatIdx;
            runningFlatIdx += 1;
            const isSelected = flatIdx === activeIndex;
            const isVocab = entry.kind === 'vocab';

            return (
              <div
                key={entry.id}
                data-search-flat-idx={flatIdx}
                data-testid={`global-search-result-${entry.kind}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(flatIdx)}
                onClick={() => onSelectResult(entry)}
                className={`group flex items-start justify-between gap-2.5 px-3.5 py-2.5 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-emerald-50/90 dark:bg-emerald-950/50'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span
                      className={`font-chinese font-bold text-slate-900 dark:text-slate-100 ${
                        isVocab ? 'text-lg leading-snug' : 'text-[15px] leading-snug'
                      }`}
                    >
                      <HighlightedText text={entry.title} query={query} />
                    </span>

                    {entry.subtitle && (
                      <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300 truncate max-w-full">
                        <HighlightedText text={entry.subtitle} query={query} />
                      </span>
                    )}

                    {entry.pos && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                        {entry.pos}
                      </span>
                    )}
                  </div>

                  {entry.meaning && (
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      <HighlightedText text={entry.meaning} query={query} />
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold whitespace-nowrap border ${badgeClass}`}
                  >
                    {entry.lessonBadge}
                  </span>

                  {(isVocab || entry.kind === 'text') && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakChinese(entry.hanziForSpeech, speechRate);
                      }}
                      title={`Nghe phát âm: ${entry.hanziForSpeech}`}
                      aria-label={`Phát âm ${entry.hanziForSpeech}`}
                      className="w-7 h-7 rounded-lg flex items-center justify-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/50 transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      data-testid="global-search-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm toàn cục HSK 3 và HSK 4"
      className="fixed inset-0 z-[120] flex items-start justify-center bg-slate-950/55 backdrop-blur-xs p-3 sm:p-6 pt-[6vh] sm:pt-[10vh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#FCFBF8] dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/90 shadow-2xl overflow-hidden flex flex-col max-h-[82vh]">
        {/* Search Input Header */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <Search className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <input
            ref={inputRef}
            data-testid="global-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm chữ Hán, Pinyin không dấu (vd: qianzheng), hoặc nghĩa Việt..."
            className="flex-1 min-w-0 bg-transparent text-sm sm:text-[15px] font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Xóa từ khóa"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tìm kiếm"
            className="px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-700"
          >
            Esc
          </button>
        </div>

        {/* Results Body */}
        <div ref={listRef} className="overflow-y-auto flex-1 min-h-[220px]">
          {!query.trim() ? (
            <div className="p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Tra nhanh toàn bộ HSK 3 &amp; HSK 4 ({searchIndex.length.toLocaleString('vi-VN')} mục)
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                {QUICK_SUGGESTIONS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setQuery(item.label)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-400 dark:hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                  >
                    <span>{item.label}</span>
                    <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                      · {item.hint}
                    </span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Gõ trực tiếp chữ Hán, Pinyin có dấu hoặc không dấu (ví dụ{' '}
                <span className="font-semibold text-slate-700 dark:text-slate-200">qianzheng</span> →{' '}
                <span className="font-chinese font-bold text-slate-800 dark:text-slate-100">签证</span>),
                hoặc nghĩa tiếng Việt. Bấm vào bất kỳ kết quả nào để nhảy thẳng tới đúng Bài học và Slide tương ứng.
              </p>
            </div>
          ) : results.totalCount === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Không tìm thấy kết quả cho &ldquo;{query.trim()}&rdquo;
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Thử gõ ngắn hơn, dùng Pinyin không dấu (vd: qianzheng, yiyuan) hoặc nghĩa tiếng Việt.
              </p>
            </div>
          ) : (
            <div role="listbox" className="pb-2">
              {renderSection(
                'Từ vựng · 生词',
                <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
                results.vocab,
                'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/70'
              )}
              {renderSection(
                'Ngữ pháp · 语法',
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />,
                results.grammar,
                'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/70'
              )}
              {renderSection(
                'Câu Bài khóa · 课文',
                <MessageSquareText className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />,
                results.text,
                'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200/80 dark:border-sky-800/70'
              )}
            </div>
          )}
        </div>

        {/* Footer keyboard hints */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">
                ↑↓
              </kbd>
              Di chuyển
            </span>
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft className="w-3 h-3" />
              Nhảy thẳng tới slide
            </span>
          </div>
          <span className="font-semibold">
            {query.trim()
              ? `Hiển thị ${results.totalCount}/${GLOBAL_SEARCH_MAX_RESULTS} tối đa`
              : 'Ctrl + K'}
          </span>
        </div>
      </div>
    </div>
  );
}
