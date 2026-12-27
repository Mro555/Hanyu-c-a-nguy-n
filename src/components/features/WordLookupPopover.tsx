import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  PenTool,
  StickyNote,
  Volume2,
  X,
} from 'lucide-react';
import { ActiveWordLookup } from '../../types/lesson';
import { formatPartOfSpeech } from '../../utils/chinese';
import {
  computeStaggerDelayMs,
  SPRING_PRESETS,
} from '../../utils/liquidPhysics';
import {
  LIQUID_MODAL_CLOSE_DURATION_S,
  LIQUID_MODAL_CLOSE_EASE,
  LIQUID_MODAL_OPEN_DURATION_S,
  LIQUID_MODAL_OPEN_EASE,
} from '../../utils/uiBatch3Motion';
import { useLiquidModalOrigin } from '../../hooks/useLiquidModalOrigin';
import { speakChinese } from '../../utils/speech';
import { useIsSpeakingText } from '../../hooks/useActiveSpeech';
import { VoiceWaveBars } from '../shared/VoiceWaveBars';
import { TonePinyin } from '../shared/TonePinyin';
import { HanziStrokeBox } from '../shared/HanziStrokeBox';
import { VocabVisualBadge } from '../shared/VocabVisualBadge';
import { AdminNoteMeta, AdminNoteTagId } from '../../utils/adminAuthVault';
import { AdminNoteTagBadges, AdminNoteTagPicker } from './AdminNoteTagPicker';

interface WordLookupPopoverProps {
  lookup: ActiveWordLookup | null;
  speechRate: number;
  isBookmarked: boolean;
  note: string;
  noteMeta?: AdminNoteMeta;
  isAdmin?: boolean;
  showVocabVisuals?: boolean;
  isMobileMode?: boolean;
  onClose: () => void;
  onToggleBookmark: () => void;
  onSaveNote: (
    hanzi: string,
    note: string,
    meta?: { tags?: AdminNoteTagId[]; pinned?: boolean }
  ) => void;
}

function itemStagger(index: number) {
  const delaySec = computeStaggerDelayMs(index, 28, 160, 5) / 1000;
  return {
    initial: { opacity: 0, y: 12, scale: 0.98 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: 'spring' as const,
        stiffness: SPRING_PRESETS.panelItemOpen.stiffness,
        damping: SPRING_PRESETS.panelItemOpen.damping,
        mass: SPRING_PRESETS.panelItemOpen.mass,
        delay: delaySec,
      },
    },
  };
}

export function WordLookupPopover({
  lookup,
  speechRate,
  isBookmarked,
  note,
  noteMeta,
  isAdmin = false,
  showVocabVisuals = true,
  isMobileMode = false,
  onClose,
  onToggleBookmark,
  onSaveNote,
}: WordLookupPopoverProps) {
  const [showStrokes, setShowStrokes] = useState(false);
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [draftNote, setDraftNote] = useState('');
  const [draftTags, setDraftTags] = useState<AdminNoteTagId[]>([]);
  const [draftPinned, setDraftPinned] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const openedAtRef = useRef<number>(0);

  useEffect(() => {
    setShowStrokes(false);
    setIsEditingNote(false);
    setDraftNote(note);
    setDraftTags(noteMeta?.tags ?? []);
    setDraftPinned(noteMeta?.pinned === true);
  }, [lookup?.word, note, noteMeta?.pinned, noteMeta?.tags]);

  useEffect(() => {
    if (lookup) {
      openedAtRef.current = typeof performance !== 'undefined' ? performance.now() : Date.now();
    }
  }, [lookup]);

  useEffect(() => {
    if (isEditingNote && textareaRef.current) {
      textareaRef.current.focus();
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, [isEditingNote]);

  const handleSafeBackdropClose = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - openedAtRef.current < 180) return;
    onClose();
  };

  useEffect(() => {
    if (!lookup) return;
    const handleOutside = (e: MouseEvent) => {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - openedAtRef.current < 180) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('[data-cn-word], [data-lookup-trigger="true"]')) {
        return;
      }
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isEditingNote) {
          e.stopPropagation();
          setIsEditingNote(false);
          setDraftNote(note);
        } else {
          onClose();
        }
      }
    };
    let attached = false;
    const rafId = window.requestAnimationFrame(() => {
      attached = true;
      document.addEventListener('mousedown', handleOutside);
    });
    document.addEventListener('keydown', handleEsc);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (attached) {
        document.removeEventListener('mousedown', handleOutside);
      }
      document.removeEventListener('keydown', handleEsc);
    };
  }, [lookup, onClose, isEditingNote, note]);

  const entry = lookup?.entry;
  const rect = lookup?.rect;
  const formattedPos = entry ? formatPartOfSpeech(entry.pos) : '';
  const trimmedNote = note.trim();
  const hasNote = trimmedNote.length > 0;
  const modalOrigin = useLiquidModalOrigin({
    open: Boolean(lookup && entry),
    panelRef: popoverRef,
    anchorRect: rect ?? null,
    fallbackOrigin: isMobileMode ? '50% 100%' : '50% 0%',
  });
  const isWordSpeaking = useIsSpeakingText(entry?.hanzi);

  const openNoteEditor = () => {
    setDraftNote(note);
    setDraftTags(noteMeta?.tags ?? []);
    setDraftPinned(noteMeta?.pinned === true);
    setIsEditingNote(true);
  };

  const handleSaveNote = () => {
    if (!entry) return;
    if (isAdmin) {
      onSaveNote(entry.hanzi, draftNote, {
        tags: draftTags,
        pinned: draftPinned,
      });
    } else {
      onSaveNote(entry.hanzi, draftNote);
    }
    setIsEditingNote(false);
  };

  const handleCancelNote = () => {
    setDraftNote(note);
    setDraftTags(noteMeta?.tags ?? []);
    setDraftPinned(noteMeta?.pinned === true);
    setIsEditingNote(false);
  };

  const renderPersonalNoteSection = (compact: boolean) => {
    if (!entry) return null;
    if (isEditingNote) {
      return (
        <div
          className={`${
            compact ? 'mt-2.5' : 'mt-3'
          } rounded-lg border border-[#FFC107] bg-[#FFFDF2] p-2.5 space-y-2`}
        >
          <label
            htmlFor="vocab-note-textarea"
            className="flex items-center justify-between gap-1.5 flex-wrap text-[11px] font-bold text-[#B45309]"
          >
            <span className="inline-flex items-center gap-1.5">
              <StickyNote className="w-3.5 h-3.5 shrink-0" />
              <span>Ghi chú cá nhân cho “{entry.hanzi}”</span>
            </span>
            {isAdmin && (
              <span
                data-testid="admin-note-badge"
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-950 text-[10px] font-extrabold"
              >
                🔒 Ghi chú riêng của Admin
              </span>
            )}
          </label>
          {isAdmin && (
            <AdminNoteTagPicker
              selectedTags={draftTags}
              pinned={draftPinned}
              onChangeTags={setDraftTags}
              onChangePinned={setDraftPinned}
              compact={compact}
            />
          )}
          <textarea
            id="vocab-note-textarea"
            ref={textareaRef}
            rows={compact ? 3 : 4}
            value={draftNote}
            onChange={(e) => setDraftNote(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                handleSaveNote();
              }
            }}
            placeholder="Nhập câu chuyện gợi nhớ, mẹo nhớ chữ hoặc ví dụ riêng của bạn..."
            className="w-full resize-y rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#559E2D]"
          />
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={handleCancelNote}
              className={`oppo-water-btn ${
                compact ? 'px-2.5 py-1 text-xs' : 'min-h-[36px] px-3.5 py-1.5 text-xs'
              } rounded-lg border font-semibold text-slate-600 transition-colors cursor-pointer`}
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSaveNote}
              className={`oppo-water-btn-green ${
                compact ? 'px-3 py-1 text-xs' : 'min-h-[36px] px-4 py-1.5 text-xs'
              } inline-flex items-center gap-1 rounded-lg border text-white font-bold transition-colors cursor-pointer`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>Lưu</span>
            </button>
          </div>
        </div>
      );
    }

    if (hasNote) {
      return (
        <div
          data-testid="vocab-personal-note"
          className={`${
            compact ? 'mt-2' : 'mt-2.5'
          } rounded-lg border border-[#FFC107]/75 bg-[#FFFDF2] px-2.5 py-2 space-y-1.5`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 flex-wrap text-[11px] font-bold text-[#B45309]">
              <span aria-hidden="true">📝</span>
              <span>{isAdmin ? '🔒 Ghi chú riêng của Admin' : 'Ghi chú của bạn'}</span>
            </span>
            <button
              type="button"
              onClick={openNoteEditor}
              className="text-[11px] font-semibold text-[#2E7D32] hover:underline cursor-pointer"
            >
              Sửa
            </button>
          </div>
          {isAdmin && (noteMeta?.pinned || (noteMeta?.tags?.length ?? 0) > 0) && (
            <AdminNoteTagBadges
              tags={noteMeta?.tags}
              pinned={noteMeta?.pinned}
              compact={true}
            />
          )}
          <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap break-words max-h-28 overflow-y-auto slide-scroll">
            {trimmedNote}
          </p>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={openNoteEditor}
        className={`${
          compact ? 'mt-1.5 py-1' : 'mt-2 py-1.5'
        } w-full text-left text-[11px] text-slate-500 hover:text-[#2E7D32] italic transition-colors cursor-pointer`}
      >
        Bấm Ghi chú để thêm câu chuyện gợi nhớ...
      </button>
    );
  };

  // Desktop Floating Popover positioning
  let left = 12;
  let top = 12;
  const popWidth = 344;
  if (rect && !isMobileMode) {
    const approxHeight =
      230 + (isEditingNote ? 130 : hasNote ? 75 : 0) + (showStrokes ? 185 : 0);
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

    left = rect.left + rect.width / 2 - popWidth / 2;
    left = Math.max(12, Math.min(vw - popWidth - 12, left));

    top = rect.top + rect.height + 10;
    if (top + approxHeight > vh - 12) {
      top = Math.max(12, rect.top - approxHeight - 10);
    }
  }

  return (
    <AnimatePresence>
      {lookup && entry && isMobileMode && (
        <motion.div
          key="word-lookup-mobile-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.24, ease: 'easeOut' } }}
          exit={{ opacity: 0, transition: { duration: LIQUID_MODAL_CLOSE_DURATION_S, ease: 'easeIn' } }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 backdrop-blur-sm"
          onClick={handleSafeBackdropClose}
        >
          <motion.div
            key={entry.hanzi}
            ref={popoverRef}
            role="dialog"
            aria-label={`Tra từ ${entry.hanzi}`}
            data-testid="word-lookup-bottom-sheet"
            data-liquid-origin={modalOrigin}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            initial={{ y: 24, scale: 0.84, opacity: 0 }}
            animate={{
              y: 0,
              scale: 1,
              opacity: 1,
              transition: {
                duration: LIQUID_MODAL_OPEN_DURATION_S,
                ease: LIQUID_MODAL_OPEN_EASE,
              },
            }}
            exit={{
              y: 18,
              scale: 0.88,
              opacity: 0,
              transition: {
                duration: LIQUID_MODAL_CLOSE_DURATION_S,
                ease: LIQUID_MODAL_CLOSE_EASE,
              },
            }}
            style={{ transformOrigin: modalOrigin, willChange: 'transform, opacity' }}
            className="ios-glass w-full max-w-[430px] rounded-t-3xl bg-white border-t-2 border-x-2 border-[#559E2D] shadow-2xl px-5 pt-2.5 pb-5 max-h-[82dvh] overflow-y-auto slide-scroll"
          >
            {/* Grab Handle */}
            <div className="w-10 h-1.5 rounded-full bg-slate-300 mx-auto mb-3" />

            {/* Header: Large Hanzi + Tone Pinyin + Close */}
            <motion.div
              {...itemStagger(0)}
              className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {isAdmin && showVocabVisuals && (
                  <VocabVisualBadge
                    hanzi={entry.hanzi}
                    meaning={entry.meaning}
                    pos={entry.pos}
                    size="md"
                    className="mt-0.5"
                  />
                )}
                <div className="min-w-0">
                  <div
                    data-voice-aura={isWordSpeaking ? 'true' : 'false'}
                    className={`flex items-baseline gap-3 flex-wrap rounded-xl transition-all ${
                      isWordSpeaking ? 'voice-aura-active px-2 py-1 border border-emerald-400/70 bg-emerald-50/55' : ''
                    }`}
                  >
                    <span className="font-cn text-3xl font-extrabold text-slate-900 leading-none">
                      {entry.hanzi}
                    </span>
                    {entry.pinyin && (
                      <span className="text-lg font-bold">
                        <TonePinyin pinyin={entry.pinyin} colored={true} />
                      </span>
                    )}
                  </div>
                <div className="mt-1.5 flex items-center flex-wrap gap-1.5 text-xs text-slate-600">
                  <span className="font-bold text-[#2E7D32]">{formattedPos}</span>
                  <span aria-hidden="true">·</span>
                  <span>{entry.hskLevel}</span>
                  {entry.hanViet && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        Hán-Việt: <strong className="text-slate-800">{entry.hanViet}</strong>
                      </span>
                    </>
                  )}
                </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng thẻ tra từ"
                className="oppo-water-btn min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full border text-slate-500 hover:text-slate-900 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </motion.div>

            {/* Vietnamese Meaning */}
            <motion.p
              {...itemStagger(1)}
              className="mt-3 text-base font-bold text-slate-900 leading-snug"
            >
              {entry.meaning}
            </motion.p>

            {/* Optional Example */}
            {lookup.example && (
              <motion.div
                {...itemStagger(2)}
                className="mt-2.5 rounded-xl bg-[#FAFDF9] border border-[#8CC63F]/50 px-3 py-2"
              >
                <p className="font-cn text-sm font-semibold text-slate-900">
                  {lookup.example.cn}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">{lookup.example.vn}</p>
              </motion.div>
            )}

            {/* Personal Note Display / Editor */}
            <motion.div {...itemStagger(3)}>{renderPersonalNoteSection(false)}</motion.div>

            {/* Thumb-Friendly 2x2 OPPO Water-Drop Action Grid */}
            <motion.div {...itemStagger(4)} className="mt-3.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => speakChinese(entry.hanzi, speechRate)}
                className="oppo-water-btn-amber min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <Volume2 className="w-4 h-4 shrink-0" />
                {isWordSpeaking && <VoiceWaveBars tone="white" />}
                <span>Phát âm</span>
              </button>

              <button
                type="button"
                onClick={() => setShowStrokes((s) => !s)}
                className={`${
                  showStrokes ? 'oppo-water-btn-soft-green text-[#2E7D32]' : 'oppo-water-btn text-slate-700'
                } min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer`}
              >
                <PenTool className="w-4 h-4 shrink-0" />
                <span>Nét viết</span>
              </button>

              <button
                type="button"
                onClick={onToggleBookmark}
                className={`${
                  isBookmarked ? 'oppo-water-btn-green text-white' : 'oppo-water-btn text-slate-700'
                } min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer`}
              >
                {isBookmarked ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 shrink-0" />
                    <span>Đã lưu</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4 shrink-0" />
                    <span>Lưu sổ từ</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => (isEditingNote ? handleCancelNote() : openNoteEditor())}
                className={`${
                  isEditingNote || hasNote
                    ? 'oppo-water-btn-amber text-white'
                    : 'oppo-water-btn text-slate-700'
                } min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer`}
              >
                <span aria-hidden="true">📝</span>
                <span>{hasNote ? 'Sửa ghi chú' : 'Ghi chú'}</span>
              </button>
            </motion.div>

            {/* Inline Stroke Order Box */}
            {showStrokes && (
              <div className="mt-3 pt-3 border-t border-slate-200 flex justify-center">
                <HanziStrokeBox word={entry.hanzi} size={156} compact={true} />
              </div>
            )}
          </motion.div>
        </motion.div>
      )}

      {lookup && entry && !isMobileMode && (
        <motion.div
          key="word-lookup-desktop-backdrop"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.22, ease: 'easeOut' } }}
          exit={{ opacity: 0, transition: { duration: LIQUID_MODAL_CLOSE_DURATION_S, ease: 'easeIn' } }}
          onClick={handleSafeBackdropClose}
          className="fixed inset-0 z-40 bg-slate-900/12 dark:bg-slate-950/28 backdrop-blur-[1.5px]"
        />
      )}
      {lookup && entry && !isMobileMode && (
        <motion.div
          key={`desktop-${entry.hanzi}`}
          ref={popoverRef}
          role="dialog"
          aria-label={`Tra từ ${entry.hanzi}`}
          data-testid="word-lookup-popover"
          data-liquid-origin={modalOrigin}
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.84 }}
          animate={{
            opacity: 1,
            scale: 1,
            transition: {
              duration: LIQUID_MODAL_OPEN_DURATION_S,
              ease: LIQUID_MODAL_OPEN_EASE,
            },
          }}
          exit={{
            opacity: 0,
            scale: 0.88,
            transition: {
              duration: LIQUID_MODAL_CLOSE_DURATION_S,
              ease: LIQUID_MODAL_CLOSE_EASE,
            },
          }}
          style={{
            top,
            left,
            width: popWidth,
            transformOrigin: modalOrigin,
            willChange: 'transform, opacity',
          }}
          className="ios-glass fixed z-50 rounded-2xl bg-white border-2 border-[#559E2D] shadow-2xl p-3.5 text-left max-h-[85vh] overflow-y-auto slide-scroll"
        >
          {/* Top Row: Hanzi + Tone Pinyin + Close */}
          <motion.div
            {...itemStagger(0)}
            className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              {isAdmin && showVocabVisuals && (
                <VocabVisualBadge
                  hanzi={entry.hanzi}
                  meaning={entry.meaning}
                  pos={entry.pos}
                  size="md"
                  className="mt-0.5"
                />
              )}
              <div className="min-w-0">
                <div
                  data-voice-aura={isWordSpeaking ? 'true' : 'false'}
                  className={`flex items-baseline gap-2.5 flex-wrap rounded-xl transition-all ${
                    isWordSpeaking ? 'voice-aura-active px-2 py-1 border border-emerald-400/70 bg-emerald-50/55' : ''
                  }`}
                >
                  <span className="font-cn text-2xl font-extrabold text-slate-900 leading-none">
                    {entry.hanzi}
                  </span>
                  {entry.pinyin && (
                    <span className="text-base font-bold">
                      <TonePinyin pinyin={entry.pinyin} colored={true} />
                    </span>
                  )}
                </div>
              <div className="mt-1 flex items-center flex-wrap gap-1.5 text-[11px] text-slate-500">
                <span className="font-bold text-[#2E7D32]">{formattedPos}</span>
                <span aria-hidden="true">·</span>
                <span>{entry.hskLevel}</span>
                {entry.hanViet && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      Hán-Việt: <strong className="text-slate-700">{entry.hanViet}</strong>
                    </span>
                  </>
                )}
              </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng thẻ tra từ"
              className="oppo-water-btn p-1 rounded-lg border text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>

          {/* Vietnamese Meaning */}
          <motion.p
            {...itemStagger(1)}
            className="mt-2 text-sm font-semibold text-slate-800 leading-snug"
          >
            {entry.meaning}
          </motion.p>

          {/* Personal Note Display / Editor */}
          <motion.div {...itemStagger(2)}>{renderPersonalNoteSection(true)}</motion.div>

          {/* Balanced 2x2 OPPO Water-Drop Action Row */}
          <motion.div {...itemStagger(3)} className="mt-3 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => speakChinese(entry.hanzi, speechRate)}
              className="oppo-water-btn-amber inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              {isWordSpeaking && <VoiceWaveBars tone="white" />}
              <span>Phát âm</span>
            </button>

            <button
              type="button"
              onClick={() => setShowStrokes((s) => !s)}
              className={`${
                showStrokes ? 'oppo-water-btn-soft-green text-[#2E7D32]' : 'oppo-water-btn text-slate-700'
              } inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer`}
            >
              <PenTool className="w-3.5 h-3.5 shrink-0" />
              <span>Nét viết</span>
            </button>

            <button
              type="button"
              onClick={onToggleBookmark}
              className={`${
                isBookmarked ? 'oppo-water-btn-green text-white' : 'oppo-water-btn text-slate-700'
              } inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer`}
            >
              {isBookmarked ? (
                <>
                  <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Đã lưu</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5 shrink-0" />
                  <span>Lưu sổ từ</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => (isEditingNote ? handleCancelNote() : openNoteEditor())}
              className={`${
                isEditingNote || hasNote
                  ? 'oppo-water-btn-amber text-white'
                  : 'oppo-water-btn text-slate-700'
              } inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer`}
            >
              <span aria-hidden="true">📝</span>
              <span>{hasNote ? 'Sửa ghi chú' : 'Ghi chú'}</span>
            </button>
          </motion.div>

          {/* Inline Stroke Order Drawer */}
          {showStrokes && (
            <div className="mt-2.5 pt-2.5 border-t border-slate-200 flex justify-center">
              <HanziStrokeBox word={entry.hanzi} size={116} compact={true} />
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
