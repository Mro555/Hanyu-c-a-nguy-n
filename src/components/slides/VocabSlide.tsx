import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronsDown,
  ChevronUp,
  Volume2,
} from 'lucide-react';
import {
  DictionaryEntry,
  PinyinDisplayMode,
  VocabItem,
} from '../../types/lesson';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';
import { TonePinyin } from '../shared/TonePinyin';
import { HanziStrokeBox } from '../shared/HanziStrokeBox';
import { VocabVisualBadge } from '../shared/VocabVisualBadge';
import { formatPartOfSpeech } from '../../utils/chinese';
import {
  computeVocabDeckWindow,
  createInitialDeckWheelState,
  DeckWheelState,
  formatVocabStt,
  isDeckBodyAtBottom,
  isDeckBodyAtTop,
  stepDeckTouchSwipe,
  stepDeckWheelAccumulator,
  toggleDeckCard,
} from '../../utils/vocabAccordionDeck';
import { speakChinese } from '../../utils/speech';
import {
  shouldAutoSpeakVocabExpand,
  speakAutoChinese,
} from '../../utils/autoPronounce';
import { useSpotlightGrid } from '../../hooks/useSpotlightGrid';
import { useActiveSpeech } from '../../hooks/useActiveSpeech';
import { matchesActiveSpeechText } from '../../utils/uiBatch4Motion';
import { VoiceWaveBars } from '../shared/VoiceWaveBars';
import { ElasticEdgeGlow } from '../ElasticEdgeGlow';

interface VocabSlideProps {
  items: VocabItem[];
  groupLabel: string;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  showTranslation: boolean;
  speechRate: number;
  autoPronounce?: boolean;
  bookmarkedSet: Set<string>;
  wrongWordSet?: Set<string>;
  vocabNotes?: Record<string, string>;
  isAdmin?: boolean;
  showVisuals?: boolean;
  onToggleVisuals?: () => void;
  isMobileMode?: boolean;
  onToggleBookmark: (vocab: VocabItem) => void;
  onToggleWrongWord?: (vocab: VocabItem) => void;
  onSaveNote?: (hanzi: string, note: string) => void;
  onWordStudied?: (vocab: VocabItem) => void;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
}

const DESKTOP_GRID_COLS =
  'grid-cols-[2.75rem_minmax(5.5rem,1.08fr)_minmax(6.25rem,1.2fr)_minmax(5.75rem,1fr)_minmax(9rem,2.35fr)_5.75rem]';

interface VocabExpandedDetailProps {
  item: VocabItem;
  idx: number;
  compact: boolean;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  showTranslation: boolean;
  speechRate: number;
  showVisuals: boolean;
  activeSpeechText: string | null | undefined;
  activeBodyScrollRef: React.MutableRefObject<HTMLDivElement | null>;
  bodyScrollRefsRef: React.MutableRefObject<Record<number, HTMLDivElement | null>>;
  onScroll: () => void;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
}

function VocabExpandedDetail({
  item,
  idx,
  compact,
  dict,
  vocabSet,
  pinyinMode,
  showTranslation,
  speechRate,
  showVisuals,
  activeSpeechText,
  activeBodyScrollRef,
  bodyScrollRefsRef,
  onScroll,
  onWordClick,
}: VocabExpandedDetailProps) {
  const renderExamplesAndGrammar = () => (
    <div className="space-y-2.5">
      {/* 1. Câu ví dụ minh họa */}
      <div
        data-testid="vocab-detail-examples"
        className="rounded-xl border border-slate-200/85 dark:border-slate-700/70 bg-white/95 dark:bg-slate-900/65 p-3 space-y-2"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-[#2E7D32] dark:text-[#86EFAC] uppercase tracking-wide">
            Câu ví dụ minh họa
          </span>
          {showVisuals && (
            <VocabVisualBadge
              hanzi={item.hanzi}
              meaning={item.meaning}
              pos={item.pos}
              size="xs"
              showCategoryLabel={!compact}
              className="shrink-0"
            />
          )}
        </div>

        <ol className="space-y-2.5">
          {item.examples.map((ex, exIdx) => {
            const isExSpeaking = matchesActiveSpeechText(activeSpeechText, ex.cn);
            return (
              <li
                key={exIdx}
                data-voice-aura={isExSpeaking ? 'true' : 'false'}
                className={`flex items-start gap-2 rounded-lg transition-all ${
                  isExSpeaking
                    ? 'voice-aura-active px-2 py-1.5 border border-emerald-400/70 bg-emerald-50/55 dark:bg-emerald-950/35'
                    : ''
                }`}
              >
                <span className="mt-0.5 shrink-0 min-w-[1.55em] h-[1.55em] px-1 rounded-full bg-[#559E2D] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {exIdx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-1.5">
                    <div className="flex-1 min-w-0">
                      <InteractiveChineseText
                        text={ex.cn}
                        dict={dict}
                        vocabSet={vocabSet}
                        pinyinMode={pinyinMode}
                        highlight={ex.highlight ?? item.hanzi}
                        textSizeClass={
                          compact
                            ? 'text-[16px] leading-relaxed'
                            : 'text-[15px] sm:text-base leading-relaxed'
                        }
                        onWordClick={onWordClick}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakChinese(ex.cn, speechRate);
                      }}
                      aria-label={`Nghe câu ví dụ ${exIdx + 1}`}
                      className={`min-w-[32px] min-h-[32px] px-1.5 flex items-center justify-center gap-1 rounded-full cursor-pointer shrink-0 transition-colors ${
                        isExSpeaking
                          ? 'bg-emerald-500 text-white'
                          : 'text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-950/40'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      {isExSpeaking && <VoiceWaveBars tone="white" />}
                    </button>
                  </div>
                  {pinyinMode !== 'all' && ex.pinyin && (
                    <p className="text-[11.5px] sm:text-xs font-semibold mt-0.5">
                      <TonePinyin pinyin={ex.pinyin} colored={true} />
                    </p>
                  )}
                  {showTranslation && (
                    <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed mt-0.5">
                      {ex.vn}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* 2. Ghi chú ngữ pháp / cách dùng (nếu có) */}
      {item.xiaoyuNote && (
        <div
          data-testid="vocab-detail-grammar-note"
          className="rounded-xl bg-[#FFF8E1] dark:bg-amber-950/45 border border-[#FFC107]/80 dark:border-amber-600/50 px-3.5 py-2.5 text-xs sm:text-[13px]"
        >
          <p className="font-bold text-[#B45309] dark:text-amber-300 mb-0.5">
            {item.xiaoyuNote.title}
          </p>
          <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
            {item.xiaoyuNote.content}
          </p>
          {item.xiaoyuNote.formula && (
            <p className="mt-1 font-cn font-semibold text-[#D32F2F] dark:text-rose-300">
              {item.xiaoyuNote.formula}
            </p>
          )}
        </div>
      )}
    </div>
  );

  return (
    <motion.div
      key={`body-${item.stt}-${item.hanzi}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      onClick={(e) => e.stopPropagation()}
      className="relative flex-1 min-h-0 flex flex-col overflow-hidden"
    >
      <ElasticEdgeGlow
        scrollRef={activeBodyScrollRef}
        bindKey={`${compact ? 'mob' : 'desk'}-${item.stt}-${item.hanzi}`}
        testIdPrefix="vocab-elastic-glow"
      />
      <div
        ref={(el) => {
          if (el) {
            activeBodyScrollRef.current = el;
            bodyScrollRefsRef.current[idx] = el;
          } else {
            if (activeBodyScrollRef.current === bodyScrollRefsRef.current[idx]) {
              activeBodyScrollRef.current = null;
            }
            delete bodyScrollRefsRef.current[idx];
          }
        }}
        onScroll={onScroll}
        data-testid="vocab-deck-body"
        className={`vocab-deck-body flex-1 min-h-0 overflow-y-auto overscroll-y-contain slide-scroll border-t ${
          compact ? 'px-3 pt-2.5 pb-7 space-y-2.5' : 'px-3.5 pt-3 pb-6'
        }`}
      >
        {compact ? (
          <>
            {renderExamplesAndGrammar()}
            <div
              data-testid="vocab-detail-stroke-box"
              className="rounded-xl border border-slate-200/90 dark:border-slate-700/70 bg-white dark:bg-slate-900/70 p-2.5 flex flex-col items-center"
            >
              <p className="text-xs font-bold text-[#2E7D32] dark:text-[#86EFAC] mb-1.5 tracking-wide">
                Luyện viết chữ Hán (米字格) · {item.hanzi}
              </p>
              <HanziStrokeBox word={item.hanzi} size={138} />
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
            <div className="md:col-span-8">{renderExamplesAndGrammar()}</div>
            <div
              data-testid="vocab-detail-stroke-box"
              className="md:col-span-4 rounded-xl border border-slate-200/85 dark:border-slate-700/70 bg-white dark:bg-slate-900/70 p-3 flex flex-col items-center justify-center sticky top-0"
            >
              <p className="text-[11px] font-bold text-[#2E7D32] dark:text-[#86EFAC] mb-2 tracking-wide">
                Luyện viết chữ Hán (米字格)
              </p>
              <HanziStrokeBox word={item.hanzi} size={120} />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function VocabSlide({
  items,
  groupLabel,
  dict,
  vocabSet,
  pinyinMode,
  showTranslation,
  speechRate,
  autoPronounce = true,
  bookmarkedSet,
  isAdmin = false,
  showVisuals = false,
  onToggleVisuals,
  isMobileMode = false,
  onToggleBookmark,
  onWordStudied,
  onWordClick,
}: VocabSlideProps) {
  // -1 = initial stacked overview; 0..N-1 = card i expanded
  const [activeIdx, setActiveIdx] = useState<number>(-1);
  const [isNarrowViewport, setIsNarrowViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const activeSpeech = useActiveSpeech();
  const { containerRef: vocabSpotlightRef, spotlightEnabled } =
    useSpotlightGrid<HTMLDivElement>();

  const bodyScrollRefsRef = useRef<Record<number, HTMLDivElement | null>>({});
  const activeBodyScrollRef = useRef<HTMLDivElement | null>(null);
  const wheelStateRef = useRef<DeckWheelState>(createInitialDeckWheelState());
  const touchStartRef = useRef<{
    x: number;
    y: number;
    startScrollTop: number;
    wasAtTopAtStart: boolean;
    wasAtBottomAtStart: boolean;
    bodyReadyAtStart: boolean;
  } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsNarrowViewport(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const useCompactLayout = isMobileMode || isNarrowViewport;

  const itemsSignature = useMemo(
    () => items.map((item) => `${item.stt}:${item.hanzi}`).join('|'),
    [items]
  );

  const getActiveBodyEl = useCallback(
    (idx: number): HTMLDivElement | null => {
      if (idx < 0) return null;
      return bodyScrollRefsRef.current[idx] ?? null;
    },
    []
  );

  useEffect(() => {
    setActiveIdx(-1);
    bodyScrollRefsRef.current = {};
    wheelStateRef.current = createInitialDeckWheelState();
  }, [itemsSignature]);

  useEffect(() => {
    const bodyEl = getActiveBodyEl(activeIdx);
    if (bodyEl) {
      bodyEl.scrollTop = 0;
    }
  }, [activeIdx, getActiveBodyEl]);

  const handleBodyScroll = useCallback(() => {
    wheelStateRef.current.lastInnerScrollAtMs = performance.now();
    wheelStateRef.current.innerScrollLock = true;
  }, []);

  const handleToggleCard = useCallback(
    (clickedIdx: number) => {
      wheelStateRef.current = {
        ...wheelStateRef.current,
        accumulatedDeltaY: 0,
        lastStepAtMs: performance.now(),
        lastInnerScrollAtMs: -1000,
        innerScrollLock: false,
      };
      const nextIdx = toggleDeckCard(activeIdx, clickedIdx, items.length);
      if (nextIdx >= 0 && items[nextIdx]) {
        onWordStudied?.(items[nextIdx]);
        if (shouldAutoSpeakVocabExpand(autoPronounce, nextIdx, items[nextIdx].hanzi)) {
          speakAutoChinese(items[nextIdx].hanzi, speechRate);
        }
      }
      setActiveIdx(nextIdx);
    },
    [activeIdx, autoPronounce, items, onWordStudied, speechRate]
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      const bodyEl = getActiveBodyEl(activeIdx);
      const bodyReady = activeIdx < 0 || Boolean(bodyEl);
      const bodyAtTop = bodyEl ? isDeckBodyAtTop(bodyEl.scrollTop) : false;
      const bodyAtBottom = bodyEl
        ? isDeckBodyAtBottom(
            bodyEl.scrollTop,
            bodyEl.clientHeight,
            bodyEl.scrollHeight
          )
        : false;

      const result = stepDeckWheelAccumulator({
        activeIdx,
        itemCount: items.length,
        deltaY: e.deltaY,
        nowMs: performance.now(),
        bodyAtTop,
        bodyAtBottom,
        bodyReady,
        state: wheelStateRef.current,
      });

      wheelStateRef.current = result.nextState;
      if (result.didChange) {
        const nextItem = items[result.nextActiveIdx];
        if (
          result.nextActiveIdx >= 0 &&
          nextItem &&
          shouldAutoSpeakVocabExpand(autoPronounce, result.nextActiveIdx, nextItem.hanzi)
        ) {
          speakAutoChinese(nextItem.hanzi, speechRate);
        }
        setActiveIdx(result.nextActiveIdx);
      }
    },
    [activeIdx, autoPronounce, getActiveBodyEl, items, speechRate]
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (e.touches.length !== 1) return;
      const bodyEl = getActiveBodyEl(activeIdx);
      const bodyReadyAtStart = activeIdx < 0 || Boolean(bodyEl);
      const startScrollTop = bodyEl ? bodyEl.scrollTop : 0;
      const wasAtTopAtStart = bodyEl ? isDeckBodyAtTop(startScrollTop) : false;
      const wasAtBottomAtStart = bodyEl
        ? isDeckBodyAtBottom(
            startScrollTop,
            bodyEl.clientHeight,
            bodyEl.scrollHeight
          )
        : false;

      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        startScrollTop,
        wasAtTopAtStart,
        wasAtBottomAtStart,
        bodyReadyAtStart,
      };
    },
    [activeIdx, getActiveBodyEl]
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start || e.changedTouches.length === 0) return;

      const end = e.changedTouches[0];
      const bodyEl = getActiveBodyEl(activeIdx);
      const bodyReady =
        activeIdx < 0 || (start.bodyReadyAtStart && Boolean(bodyEl));
      const endScrollTop = bodyEl ? bodyEl.scrollTop : 0;
      const scrollDeltaPx = Math.abs(endScrollTop - start.startScrollTop);
      const bodyAtTop = bodyEl ? isDeckBodyAtTop(endScrollTop) : false;
      const bodyAtBottom = bodyEl
        ? isDeckBodyAtBottom(
            endScrollTop,
            bodyEl.clientHeight,
            bodyEl.scrollHeight
          )
        : false;

      const result = stepDeckTouchSwipe({
        activeIdx,
        itemCount: items.length,
        deltaX: end.clientX - start.x,
        deltaY: end.clientY - start.y,
        nowMs: performance.now(),
        lastStepAtMs: wheelStateRef.current.lastStepAtMs,
        bodyAtTop,
        bodyAtBottom,
        wasAtTopAtStart: start.wasAtTopAtStart,
        wasAtBottomAtStart: start.wasAtBottomAtStart,
        scrollDeltaPx,
        bodyReady,
      });

      wheelStateRef.current.lastStepAtMs = result.nextLastStepAtMs;
      if (result.didChange) {
        wheelStateRef.current.lastInnerScrollAtMs = -1000;
        wheelStateRef.current.innerScrollLock = false;
        const nextItem = items[result.nextActiveIdx];
        if (
          result.nextActiveIdx >= 0 &&
          nextItem &&
          shouldAutoSpeakVocabExpand(autoPronounce, result.nextActiveIdx, nextItem.hanzi)
        ) {
          speakAutoChinese(nextItem.hanzi, speechRate);
        }
        setActiveIdx(result.nextActiveIdx);
      }
    },
    [activeIdx, autoPronounce, getActiveBodyEl, items, speechRate]
  );

  const handleJumpCard = useCallback(
    (targetIdx: number) => {
      if (targetIdx < -1 || targetIdx >= items.length) return;
      wheelStateRef.current = {
        ...wheelStateRef.current,
        accumulatedDeltaY: 0,
        lastStepAtMs: performance.now(),
        lastInnerScrollAtMs: -1000,
        innerScrollLock: false,
      };
      if (
        targetIdx >= 0 &&
        targetIdx !== activeIdx &&
        items[targetIdx] &&
        shouldAutoSpeakVocabExpand(autoPronounce, targetIdx, items[targetIdx].hanzi)
      ) {
        speakAutoChinese(items[targetIdx].hanzi, speechRate);
      }
      setActiveIdx(targetIdx);
    },
    [activeIdx, autoPronounce, items, speechRate]
  );

  const handleHanziLookup = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>, item: VocabItem) => {
      e.stopPropagation();
      const rect = e.currentTarget.getBoundingClientRect();
      onWordClick(
        item.hanzi,
        dict[item.hanzi] ?? {
          hanzi: item.hanzi,
          pinyin: item.pinyin,
          meaning: item.meaning,
          hanViet: item.hanViet,
          pos: item.pos,
          hskLevel: item.hskLevel ?? 'HSK 3',
        },
        {
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        }
      );
    },
    [dict, onWordClick]
  );

  if (items.length === 0) return null;

  const firstItem = items[0];
  const deckWindow = computeVocabDeckWindow(activeIdx, items.length, useCompactLayout);
  const visibleEntries = items
    .slice(deckWindow.startIdx, deckWindow.endIdx + 1)
    .map((item, offset) => ({ item, idx: deckWindow.startIdx + offset, offset }));

  if (useCompactLayout) {
    return (
      <div
        data-testid="vocab-slide-root"
        data-active-card={String(activeIdx)}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="w-full h-full flex-1 min-h-0 flex flex-col px-3 pt-2 pb-1.5 overflow-hidden"
      >
        {/* Top Section Tag + Progress Badge */}
        <div className="flex items-center justify-between gap-2 pr-12 shrink-0 mb-1.5">
          <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-[#559E2D] text-white font-cn font-bold text-xs sm:text-sm truncate">
            {groupLabel}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            {isAdmin && onToggleVisuals && (
              <button
                type="button"
                data-testid="vocab-visuals-toggle"
                aria-pressed={showVisuals}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleVisuals();
                }}
                title="Bật/tắt icon minh họa từ vựng (Admin Pro)"
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  showVisuals
                    ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400/80 text-amber-900 dark:text-amber-200'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                }`}
              >
                <span aria-hidden="true">🖼️</span>
                <span>Minh họa</span>
              </button>
            )}
            <span
              data-testid="vocab-progress-badge"
              className="vocab-deck-progress shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums border"
            >
              {activeIdx >= 0 ? `Từ ${activeIdx + 1} / ${items.length}` : `${items.length} từ mới`}
            </span>
          </div>
        </div>

        {/* Stacked Accordion Deck (Mobile / Compact — Sliding Window) */}
        <div
          ref={vocabSpotlightRef}
          data-testid="vocab-accordion-deck"
          className={`flex-1 min-h-0 flex flex-col ${
            activeIdx >= 0 ? 'overflow-hidden' : 'overflow-y-auto slide-scroll'
          }`}
        >
          {deckWindow.hiddenBeforeCount > 0 && (
            <button
              type="button"
              data-testid="vocab-hidden-before"
              onClick={(e) => {
                e.stopPropagation();
                handleJumpCard(0);
              }}
              className="vocab-deck-edge-pill shrink-0 mb-1 flex items-center justify-between px-3 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors"
            >
              <span className="inline-flex items-center gap-1">
                <ChevronUp className="w-3 h-3 text-[#2E7D32]" />
                <span>Đã thu gọn {deckWindow.hiddenBeforeCount} từ phía trên</span>
              </span>
              <span className="text-[10px] font-bold text-[#2E7D32]">Quay về từ 01</span>
            </button>
          )}

          {visibleEntries.map(({ item, idx, offset }) => {
            const isActive = idx === activeIdx;
            const isSaved = bookmarkedSet.has(item.hanzi);
            const isCompressedSpine = activeIdx >= 0 && !isActive;
            const isWordSpeaking = matchesActiveSpeechText(activeSpeech.text, item.hanzi);

            return (
              <article
                key={`${item.stt}-${idx}`}
                data-testid={`vocab-deck-card-${idx}`}
                data-deck-active={isActive ? 'true' : 'false'}
                data-voice-aura={isWordSpeaking ? 'true' : 'false'}
                style={{
                  zIndex: isWordSpeaking ? offset + 20 : offset + 1,
                }}
                className={`vocab-deck-card relative flex flex-col overflow-hidden rounded-t-xl rounded-b-lg border ${
                  isActive ? 'flex-1 min-h-[240px]' : 'shrink-0'
                } ${spotlightEnabled ? 'spotlight-card' : ''} ${
                  isWordSpeaking ? 'voice-aura-active' : ''
                } ${offset > 0 ? '-mt-1' : ''}`}
              >
                {/* Card Header Spine — clicking row expands/toggles details; clicking Hanzi opens quick lookup */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-expanded={isActive}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleCard(idx);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      handleToggleCard(idx);
                    }
                  }}
                  className={`vocab-deck-header shrink-0 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    isCompressedSpine ? 'px-2.5 py-1.5' : 'px-3 py-2'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div
                      className={`flex items-baseline gap-1.5 ${
                        isCompressedSpine ? 'flex-nowrap overflow-hidden' : 'flex-wrap'
                      }`}
                    >
                      <span className="vocab-deck-stt text-[11px] font-extrabold tabular-nums shrink-0">
                        {formatVocabStt(item.stt)}
                      </span>
                      {showVisuals && (
                        <VocabVisualBadge
                          hanzi={item.hanzi}
                          meaning={item.meaning}
                          pos={item.pos}
                          size="xs"
                          className="self-center"
                        />
                      )}
                      <button
                        type="button"
                        data-lookup-trigger="true"
                        data-testid={`vocab-row-hanzi-${idx}`}
                        onClick={(e) => handleHanziLookup(e, item)}
                        title={`Tra nhanh, phát âm & lưu từ ${item.hanzi}`}
                        className={`vocab-deck-hanzi font-cn font-extrabold leading-tight shrink-0 hover:underline decoration-dotted underline-offset-4 cursor-pointer text-left ${
                          isCompressedSpine ? 'text-lg' : 'text-xl'
                        } ${isActive ? 'text-[#D32F2F]' : 'text-slate-900 dark:text-slate-100'}`}
                      >
                        {item.hanzi}
                      </button>
                      <span className="text-xs font-bold shrink-0">
                        <TonePinyin pinyin={item.pinyin} colored={true} />
                      </span>
                      <span className="text-[10px] font-bold text-[#2E7D32] dark:text-[#86EFAC] bg-[#E8F5E9] dark:bg-emerald-950/70 px-1.5 py-0.5 rounded truncate">
                        {formatPartOfSpeech(item.pos)}
                      </span>
                    </div>

                    {!isCompressedSpine && (
                      <p className="mt-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                        {item.meaning}
                        {item.hanViet && (
                          <span className="ml-1 text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                            ({item.hanViet})
                          </span>
                        )}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onWordStudied?.(item);
                        speakChinese(item.hanzi, speechRate);
                      }}
                      aria-label={`Phát âm ${item.hanzi}`}
                      className={`min-w-8 h-8 px-1.5 flex items-center justify-center gap-1 rounded-lg cursor-pointer transition-colors ${
                        isWordSpeaking
                          ? 'bg-emerald-500 text-white shadow-xs'
                          : 'text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-950/40'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      {isWordSpeaking && <VoiceWaveBars tone="white" />}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBookmark(item);
                      }}
                      aria-label={isSaved ? `Bỏ lưu ${item.hanzi}` : `Lưu ${item.hanzi} vào sổ từ`}
                      className={`w-8 h-8 flex items-center justify-center rounded-lg cursor-pointer ${
                        isSaved
                          ? 'text-[#2E7D32] bg-[#E8F5E9] dark:bg-emerald-950/70 dark:text-[#86EFAC]'
                          : 'text-slate-400 hover:text-[#2E7D32]'
                      }`}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-3.5 h-3.5" />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <span
                      aria-hidden="true"
                      className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-500"
                    >
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isActive ? 'rotate-180 text-[#2E7D32] dark:text-[#86EFAC]' : ''
                        }`}
                      />
                    </span>
                  </div>
                </div>

                {/* Expanded Detail Body (Streamlined: Examples + Grammar Note + 米字格) */}
                {isActive && (
                  <VocabExpandedDetail
                    item={item}
                    idx={idx}
                    compact={true}
                    dict={dict}
                    vocabSet={vocabSet}
                    pinyinMode={pinyinMode}
                    showTranslation={showTranslation}
                    speechRate={speechRate}
                    showVisuals={showVisuals}
                    activeSpeechText={activeSpeech.text}
                    activeBodyScrollRef={activeBodyScrollRef}
                    bodyScrollRefsRef={bodyScrollRefsRef}
                    onScroll={handleBodyScroll}
                    onWordClick={onWordClick}
                  />
                )}
              </article>
            );
          })}

          {deckWindow.hiddenAfterCount > 0 && (
            <button
              type="button"
              data-testid="vocab-hidden-after"
              onClick={(e) => {
                e.stopPropagation();
                handleJumpCard(Math.min(items.length - 1, deckWindow.endIdx + 1));
              }}
              className="vocab-deck-edge-pill shrink-0 mt-1 flex items-center justify-between px-3 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors"
            >
              <span className="inline-flex items-center gap-1">
                <ChevronsDown className="w-3 h-3 text-[#2E7D32]" />
                <span>Còn {deckWindow.hiddenAfterCount} từ kế tiếp trong bài</span>
              </span>
              <span className="text-[10px] font-bold text-[#2E7D32]">Cuộn tiếp ↓</span>
            </button>
          )}

          {activeIdx === -1 && (
            <div className="mt-auto pt-2 flex justify-center shrink-0">
              <button
                type="button"
                data-testid="vocab-deck-scroll-cue"
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleCard(0);
                }}
                className="vocab-deck-cue inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold cursor-pointer"
              >
                <ChevronsDown className="w-3.5 h-3.5 vocab-deck-cue-icon text-[#2E7D32]" />
                <span>
                  Bấm vào bất kỳ từ nào để mở chi tiết ·{' '}
                  <strong className="font-cn text-[#D32F2F]">{firstItem.hanzi}</strong>
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="vocab-slide-root"
      data-active-card={String(activeIdx)}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-full h-full flex-1 min-h-0 flex flex-col px-5 sm:px-7 pt-2 pb-1.5 overflow-hidden"
    >
      {/* Top Section Tag + Progress Badge */}
      <div className="flex items-center justify-between gap-3 pr-14 min-h-[34px] mb-1 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center px-3.5 py-0.5 rounded-full bg-[#559E2D] text-white font-cn font-bold text-sm shrink-0">
            {groupLabel}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline truncate">
            {activeIdx >= 0
              ? 'Bấm dòng từ khác để xem ví dụ & 米字格 · Bấm chữ Hán để tra nhanh'
              : 'Bấm vào dòng từ để mở ví dụ & 米字格 · Bấm trực tiếp chữ Hán để tra nhanh'}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isAdmin && onToggleVisuals && (
            <button
              type="button"
              data-testid="vocab-visuals-toggle"
              aria-pressed={showVisuals}
              onClick={(e) => {
                e.stopPropagation();
                onToggleVisuals();
              }}
              title="Bật/tắt icon minh họa từ vựng (Admin Pro)"
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold border transition-colors cursor-pointer whitespace-nowrap ${
                showVisuals
                  ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400/80 text-amber-900 dark:text-amber-200 hover:bg-amber-100/80'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <span aria-hidden="true">🖼️</span>
              <span>Minh họa</span>
            </button>
          )}
          <span
            data-testid="vocab-progress-badge"
            className="vocab-deck-progress shrink-0 inline-flex items-center px-3 py-0.5 rounded-full text-xs font-extrabold tabular-nums border"
          >
            {activeIdx >= 0 ? `Từ ${activeIdx + 1} / ${items.length}` : `${items.length} từ mới`}
          </span>
        </div>
      </div>

      {/* Subtle Aligned 6-Column Header Legend */}
      <div
        aria-hidden="true"
        className={`vocab-deck-legend shrink-0 grid ${DESKTOP_GRID_COLS} items-center px-3 py-1 mb-1 rounded-md text-[10px] sm:text-[11px] font-bold uppercase tracking-wider`}
      >
        <span className="text-center">STT</span>
        <span>Từ vựng</span>
        <span>Pinyin</span>
        <span className="text-center">Phân loại</span>
        <span>Định nghĩa</span>
        <span className="text-center">Thao tác</span>
      </div>

      {/* Scroll-Driven Stacked Accordion Deck (Desktop — Sliding Window) */}
      <div
        ref={vocabSpotlightRef}
        data-testid="vocab-accordion-deck"
        className={`flex-1 min-h-0 flex flex-col ${
          activeIdx >= 0 ? 'overflow-hidden' : 'overflow-y-auto slide-scroll'
        }`}
      >
        {deckWindow.hiddenBeforeCount > 0 && (
          <button
            type="button"
            data-testid="vocab-hidden-before"
            onClick={(e) => {
              e.stopPropagation();
              handleJumpCard(0);
            }}
            className="vocab-deck-edge-pill shrink-0 mb-1 flex items-center justify-between px-3 py-0.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors"
          >
            <span className="inline-flex items-center gap-1.5">
              <ChevronUp className="w-3.5 h-3.5 text-[#2E7D32]" />
              <span>Đã thu gọn {deckWindow.hiddenBeforeCount} từ phía trên</span>
            </span>
            <span className="text-[11px] font-bold text-[#2E7D32]">Quay về từ 01</span>
          </button>
        )}

        {visibleEntries.map(({ item, idx, offset }) => {
          const isActive = idx === activeIdx;
          const isSaved = bookmarkedSet.has(item.hanzi);
          const isWordSpeaking = matchesActiveSpeechText(activeSpeech.text, item.hanzi);

          return (
            <article
              key={`${item.stt}-${idx}`}
              data-testid={`vocab-deck-card-${idx}`}
              data-deck-active={isActive ? 'true' : 'false'}
              data-voice-aura={isWordSpeaking ? 'true' : 'false'}
              style={{
                zIndex: isWordSpeaking ? offset + 20 : offset + 1,
              }}
              className={`vocab-deck-card relative flex flex-col overflow-hidden rounded-t-xl rounded-b-lg border ${
                isActive ? 'flex-1 min-h-[260px]' : 'shrink-0'
              } ${spotlightEnabled ? 'spotlight-card' : ''} ${
                isWordSpeaking ? 'voice-aura-active' : ''
              } ${offset > 0 ? '-mt-1' : ''}`}
            >
              {/* A. Stacked Folder Spine Header Bar (Clicking row expands details; clicking Hanzi opens quick lookup) */}
              <div
                role="button"
                tabIndex={0}
                aria-expanded={isActive}
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleCard(idx);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    handleToggleCard(idx);
                  }
                }}
                className={`vocab-deck-header shrink-0 grid ${DESKTOP_GRID_COLS} items-center px-3 transition-colors cursor-pointer ${
                  isActive ? 'py-2' : 'py-1.5'
                }`}
              >
                {/* 1. STT */}
                <div className="text-center">
                  <span className="vocab-deck-stt text-xs font-extrabold tabular-nums">
                    {formatVocabStt(item.stt)}
                  </span>
                </div>

                {/* 2. Từ vựng (Clicking directly on Hanzi opens Quick Lookup Popup!) */}
                <div className="min-w-0 pr-1 flex items-center gap-1.5">
                  {showVisuals && (
                    <VocabVisualBadge
                      hanzi={item.hanzi}
                      meaning={item.meaning}
                      pos={item.pos}
                      size="xs"
                    />
                  )}
                  <button
                    type="button"
                    data-lookup-trigger="true"
                    data-testid={`vocab-row-hanzi-${idx}`}
                    onClick={(e) => handleHanziLookup(e, item)}
                    title={`Tra nhanh, phát âm & lưu từ ${item.hanzi}`}
                    className={`vocab-deck-hanzi font-cn text-base sm:text-lg font-extrabold truncate max-w-full block text-left hover:underline decoration-dotted underline-offset-4 cursor-pointer ${
                      isActive ? 'text-[#D32F2F]' : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {item.hanzi}
                  </button>
                </div>

                {/* 3. Pinyin */}
                <div className="min-w-0 pr-1 text-xs sm:text-[13px] font-semibold truncate">
                  <TonePinyin pinyin={item.pinyin} colored={true} />
                </div>

                {/* 4. Phân loại */}
                <div className="text-center px-1">
                  <span className="inline-block text-[11px] sm:text-xs font-bold text-[#2E7D32] dark:text-[#86EFAC] leading-tight">
                    {formatPartOfSpeech(item.pos)}
                  </span>
                </div>

                {/* 5. Định nghĩa (+ Hán-Việt) */}
                <div className="min-w-0 pr-2 text-xs sm:text-[13px] text-slate-800 dark:text-slate-200 font-medium truncate">
                  <span>{item.meaning}</span>
                  {item.hanViet && (
                    <span className="ml-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                      ({item.hanViet})
                    </span>
                  )}
                </div>

                {/* 6. Thao tác */}
                <div className="flex items-center justify-center gap-0.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onWordStudied?.(item);
                      speakChinese(item.hanzi, speechRate);
                    }}
                    aria-label={`Phát âm ${item.hanzi}`}
                    className={`p-1 rounded-md inline-flex items-center gap-0.5 cursor-pointer transition-colors ${
                      isWordSpeaking
                        ? 'bg-emerald-500 text-white'
                        : 'text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-950/40'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                    {isWordSpeaking && <VoiceWaveBars tone="white" />}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleBookmark(item);
                    }}
                    aria-label={isSaved ? `Bỏ lưu ${item.hanzi}` : `Lưu ${item.hanzi} vào sổ từ`}
                    className={`p-1 rounded-md cursor-pointer ${
                      isSaved
                        ? 'text-[#2E7D32] bg-[#E8F5E9] dark:bg-emerald-950/70 dark:text-[#86EFAC]'
                        : 'text-slate-400 hover:text-[#2E7D32]'
                    }`}
                  >
                    {isSaved ? (
                      <BookmarkCheck className="w-3.5 h-3.5" />
                    ) : (
                      <Bookmark className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <span
                    aria-hidden="true"
                    className="p-1 rounded-md text-slate-400"
                  >
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isActive ? 'rotate-180 text-[#2E7D32] dark:text-[#86EFAC]' : ''
                      }`}
                    />
                  </span>
                </div>
              </div>

              {/* B. Expanded Detail Body (Streamlined: Examples + Grammar Note + 米字格) */}
              {isActive && (
                <VocabExpandedDetail
                  item={item}
                  idx={idx}
                  compact={false}
                  dict={dict}
                  vocabSet={vocabSet}
                  pinyinMode={pinyinMode}
                  showTranslation={showTranslation}
                  speechRate={speechRate}
                  showVisuals={showVisuals}
                  activeSpeechText={activeSpeech.text}
                  activeBodyScrollRef={activeBodyScrollRef}
                  bodyScrollRefsRef={bodyScrollRefsRef}
                  onScroll={handleBodyScroll}
                  onWordClick={onWordClick}
                />
              )}
            </article>
          );
        })}

        {deckWindow.hiddenAfterCount > 0 && (
          <button
            type="button"
            data-testid="vocab-hidden-after"
            onClick={(e) => {
              e.stopPropagation();
              handleJumpCard(Math.min(items.length - 1, deckWindow.endIdx + 1));
            }}
            className="vocab-deck-edge-pill shrink-0 mt-1 flex items-center justify-between px-3 py-0.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors"
          >
            <span className="inline-flex items-center gap-1.5">
              <ChevronsDown className="w-3.5 h-3.5 text-[#2E7D32]" />
              <span>Còn {deckWindow.hiddenAfterCount} từ kế tiếp trong bài</span>
            </span>
            <span className="text-[11px] font-bold text-[#2E7D32]">Cuộn tiếp ↓</span>
          </button>
        )}

        {activeIdx === -1 && (
          <div className="mt-auto pt-2 pb-0.5 flex justify-center shrink-0">
            <button
              type="button"
              data-testid="vocab-deck-scroll-cue"
              onClick={(e) => {
                e.stopPropagation();
                handleToggleCard(0);
              }}
              className="vocab-deck-cue inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-semibold cursor-pointer"
            >
              <ChevronsDown className="w-3.5 h-3.5 vocab-deck-cue-icon text-[#2E7D32]" />
              <span>
                Bấm vào thẻ từ vựng để mở đầy đủ ví dụ, ghi chú &amp; 米字格 ·{' '}
                <strong className="font-cn text-[#D32F2F]">{firstItem.hanzi}</strong>{' '}
                (<TonePinyin pinyin={firstItem.pinyin} colored={true} />)
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
