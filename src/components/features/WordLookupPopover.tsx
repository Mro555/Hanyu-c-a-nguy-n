import { useEffect, useRef, useState } from 'react';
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
import { speakChinese } from '../../utils/speech';
import { TonePinyin } from '../shared/TonePinyin';
import { HanziStrokeBox } from '../shared/HanziStrokeBox';

interface WordLookupPopoverProps {
  lookup: ActiveWordLookup | null;
  speechRate: number;
  isBookmarked: boolean;
  note: string;
  isMobileMode?: boolean;
  onClose: () => void;
  onToggleBookmark: () => void;
  onSaveNote: (hanzi: string, note: string) => void;
}

export function WordLookupPopover({
  lookup,
  speechRate,
  isBookmarked,
  note,
  isMobileMode = false,
  onClose,
  onToggleBookmark,
  onSaveNote,
}: WordLookupPopoverProps) {
  const [showStrokes, setShowStrokes] = useState(false);
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [draftNote, setDraftNote] = useState('');
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setShowStrokes(false);
    setIsEditingNote(false);
    setDraftNote(note);
  }, [lookup?.word, note]);

  useEffect(() => {
    if (isEditingNote && textareaRef.current) {
      textareaRef.current.focus();
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, [isEditingNote]);

  useEffect(() => {
    if (!lookup) return;
    const handleOutside = (e: MouseEvent) => {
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
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [lookup, onClose, isEditingNote, note]);

  if (!lookup) return null;

  const { entry, rect } = lookup;
  const formattedPos = formatPartOfSpeech(entry.pos);
  const trimmedNote = note.trim();
  const hasNote = trimmedNote.length > 0;

  const openNoteEditor = () => {
    setDraftNote(note);
    setIsEditingNote(true);
  };

  const handleSaveNote = () => {
    onSaveNote(entry.hanzi, draftNote);
    setIsEditingNote(false);
  };

  const handleCancelNote = () => {
    setDraftNote(note);
    setIsEditingNote(false);
  };

  const renderPersonalNoteSection = (compact: boolean) => {
    if (isEditingNote) {
      return (
        <div
          className={`${
            compact ? 'mt-2.5' : 'mt-3'
          } rounded-lg border border-[#FFC107] bg-[#FFFDF2] p-2.5 space-y-2`}
        >
          <label
            htmlFor="vocab-note-textarea"
            className="flex items-center gap-1.5 text-[11px] font-bold text-[#B45309]"
          >
            <StickyNote className="w-3.5 h-3.5 shrink-0" />
            <span>Ghi chú cá nhân cho “{entry.hanzi}”</span>
          </label>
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
              className={`${
                compact ? 'px-2.5 py-1 text-xs' : 'min-h-[36px] px-3.5 py-1.5 text-xs'
              } rounded-md border border-slate-300 bg-white font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer`}
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSaveNote}
              className={`${
                compact ? 'px-3 py-1 text-xs' : 'min-h-[36px] px-4 py-1.5 text-xs'
              } inline-flex items-center gap-1 rounded-md bg-[#559E2D] text-white font-bold hover:bg-[#2E7D32] transition-colors cursor-pointer`}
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
          } rounded-lg border border-[#FFC107]/75 bg-[#FFFDF2] px-2.5 py-2`}
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B45309]">
              <span aria-hidden="true">📝</span>
              <span>Ghi chú của bạn</span>
            </span>
            <button
              type="button"
              onClick={openNoteEditor}
              className="text-[11px] font-semibold text-[#2E7D32] hover:underline cursor-pointer"
            >
              Sửa
            </button>
          </div>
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

  // Mobile 9:16 Bottom Sheet for ergonomic one-handed thumb interaction
  if (isMobileMode) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 backdrop-blur-[1px]"
        onClick={onClose}
      >
        <div
          ref={popoverRef}
          role="dialog"
          aria-label={`Tra từ ${entry.hanzi}`}
          data-testid="word-lookup-bottom-sheet"
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-[430px] rounded-t-3xl bg-white border-t-2 border-x-2 border-[#559E2D] shadow-2xl px-5 pt-2.5 pb-5 max-h-[82dvh] overflow-y-auto slide-scroll"
        >
          {/* Grab Handle */}
          <div className="w-10 h-1.5 rounded-full bg-slate-300 mx-auto mb-3" />

          {/* Header: Large Hanzi + Tone Pinyin + Close */}
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="min-w-0">
              <div className="flex items-baseline gap-3 flex-wrap">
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

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng thẻ tra từ"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Vietnamese Meaning */}
          <p className="mt-3 text-base font-bold text-slate-900 leading-snug">
            {entry.meaning}
          </p>

          {/* Optional Example */}
          {lookup.example && (
            <div className="mt-2.5 rounded-xl bg-[#FAFDF9] border border-[#8CC63F]/50 px-3 py-2">
              <p className="font-cn text-sm font-semibold text-slate-900">
                {lookup.example.cn}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">{lookup.example.vn}</p>
            </div>
          )}

          {/* Personal Note Display / Editor (Replaces old tone color legend) */}
          {renderPersonalNoteSection(false)}

          {/* Thumb-Friendly 2x2 Action Grid (min 44px height) */}
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => speakChinese(entry.hanzi, speechRate)}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-[#FF8F00] text-white text-xs font-bold hover:bg-[#E65100] transition-colors cursor-pointer"
            >
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>Phát âm</span>
            </button>

            <button
              type="button"
              onClick={() => setShowStrokes((s) => !s)}
              className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                showStrokes
                  ? 'bg-[#E8F5E9] border-[#2E7D32] text-[#2E7D32]'
                  : 'bg-white border-slate-300 text-slate-700 hover:border-[#559E2D]'
              }`}
            >
              <PenTool className="w-4 h-4 shrink-0" />
              <span>Nét viết</span>
            </button>

            <button
              type="button"
              onClick={onToggleBookmark}
              className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-[#559E2D] border-[#2E7D32] text-white'
                  : 'bg-white border-slate-300 text-slate-700 hover:border-[#559E2D]'
              }`}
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
              className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                isEditingNote || hasNote
                  ? 'bg-[#FFF8E1] border-[#FFC107] text-[#B45309]'
                  : 'bg-white border-slate-300 text-slate-700 hover:border-[#559E2D]'
              }`}
            >
              <span aria-hidden="true">📝</span>
              <span>{hasNote ? 'Sửa ghi chú' : 'Ghi chú'}</span>
            </button>
          </div>

          {/* Inline Stroke Order Box */}
          {showStrokes && (
            <div className="mt-3 pt-3 border-t border-slate-200 flex justify-center">
              <HanziStrokeBox word={entry.hanzi} size={156} compact={true} />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Desktop 16:9 Floating Popover
  const popWidth = 344;
  const approxHeight =
    230 + (isEditingNote ? 130 : hasNote ? 75 : 0) + (showStrokes ? 185 : 0);

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  let left = rect.left + rect.width / 2 - popWidth / 2;
  left = Math.max(12, Math.min(vw - popWidth - 12, left));

  let top = rect.top + rect.height + 10;
  if (top + approxHeight > vh - 12) {
    top = Math.max(12, rect.top - approxHeight - 10);
  }

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={`Tra từ ${entry.hanzi}`}
      style={{ top, left, width: popWidth }}
      className="fixed z-50 rounded-xl bg-white border-2 border-[#559E2D] shadow-xl p-3.5 text-left max-h-[85vh] overflow-y-auto slide-scroll"
    >
      {/* Top Row: Hanzi + Tone Pinyin + Close */}
      <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2.5 flex-wrap">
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

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thẻ tra từ"
          className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Vietnamese Meaning */}
      <p className="mt-2 text-sm font-semibold text-slate-800 leading-snug">
        {entry.meaning}
      </p>

      {/* Personal Note Display / Editor (Replaces old tone color legend) */}
      {renderPersonalNoteSection(true)}

      {/* Balanced 2x2 Action Row */}
      <div className="mt-3 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => speakChinese(entry.hanzi, speechRate)}
          className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#FF8F00] text-white text-xs font-bold hover:bg-[#E65100] transition-colors cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5 shrink-0" />
          <span>Phát âm</span>
        </button>

        <button
          type="button"
          onClick={() => setShowStrokes((s) => !s)}
          className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-bold border transition-colors cursor-pointer ${
            showStrokes
              ? 'bg-[#E8F5E9] border-[#2E7D32] text-[#2E7D32]'
              : 'bg-white border-slate-300 text-slate-700 hover:border-[#559E2D]'
          }`}
        >
          <PenTool className="w-3.5 h-3.5 shrink-0" />
          <span>Nét viết</span>
        </button>

        <button
          type="button"
          onClick={onToggleBookmark}
          className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-bold border transition-colors cursor-pointer ${
            isBookmarked
              ? 'bg-[#559E2D] border-[#2E7D32] text-white'
              : 'bg-white border-slate-300 text-slate-700 hover:border-[#559E2D]'
          }`}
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
          className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-bold border transition-colors cursor-pointer ${
            isEditingNote || hasNote
              ? 'bg-[#FFF8E1] border-[#FFC107] text-[#B45309]'
              : 'bg-white border-slate-300 text-slate-700 hover:border-[#559E2D]'
          }`}
        >
          <span aria-hidden="true">📝</span>
          <span>{hasNote ? 'Sửa ghi chú' : 'Ghi chú'}</span>
        </button>
      </div>

      {/* Inline Stroke Order Drawer */}
      {showStrokes && (
        <div className="mt-2.5 pt-2.5 border-t border-slate-200 flex justify-center">
          <HanziStrokeBox word={entry.hanzi} size={116} compact={true} />
        </div>
      )}
    </div>
  );
}
