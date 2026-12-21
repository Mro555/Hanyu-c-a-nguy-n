import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Mic,
  MicOff,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  StickyNote,
  Volume2,
  X,
} from 'lucide-react';
import { formatPartOfSpeech } from '../../utils/chinese';
import {
  diffSpokenChinese,
  FlashcardItem,
  shuffleArray,
  SpokenEvalResult,
} from '../../utils/flashcardEngine';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import {
  RecognitionController,
  startChineseRecognition,
} from '../../utils/speechPractice';
import { TonePinyin } from '../shared/TonePinyin';
import { HanziStrokeBox } from '../shared/HanziStrokeBox';

interface CentralFlashcardProps {
  deck: FlashcardItem[];
  speechRate: number;
  vocabNotes: Record<string, string>;
  onSaveNote: (hanzi: string, note: string) => void;
  onWordStudied?: (card: FlashcardItem) => void;
  onWordWrong?: (card: FlashcardItem) => void;
  onWordCorrect?: (card: FlashcardItem) => void;
  onWordMastered?: (card: FlashcardItem) => void;
  isMobileMode?: boolean;
}

export function CentralFlashcard({
  deck,
  speechRate,
  vocabNotes,
  onSaveNote,
  onWordStudied,
  onWordWrong,
  onWordCorrect,
  onWordMastered,
  isMobileMode = false,
}: CentralFlashcardProps) {
  const [shuffledIndices, setShuffledIndices] = useState<number[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reverseSides, setReverseSides] = useState(false);
  const [showPinyin, setShowPinyin] = useState(true);
  const [autoSpeak, setAutoSpeak] = useState(false);

  // Overlays inside card
  const [showCustomize, setShowCustomize] = useState(false);
  const [showWritePad, setShowWritePad] = useState(false);
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [draftNote, setDraftNote] = useState('');

  // Quick mic check on card
  const [isListening, setIsListening] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [spokenEval, setSpokenEval] = useState<SpokenEvalResult | null>(null);
  const [micError, setMicError] = useState('');
  const recognitionRef = useRef<RecognitionController | null>(null);

  // Progress tracking
  const [cardStatus, setCardStatus] = useState<Record<string, 'known' | 'review'>>({});

  const orderedDeck = useMemo(() => {
    if (shuffledIndices && shuffledIndices.length === deck.length) {
      return shuffledIndices.map((idx) => deck[idx]).filter(Boolean);
    }
    return deck;
  }, [deck, shuffledIndices]);

  // Reset index when deck scope/lesson changes
  useEffect(() => {
    setShuffledIndices(null);
    setCurrentIndex(0);
    setFlipped(false);
    setShowWritePad(false);
    setShowNoteEditor(false);
    setSpokenText('');
    setSpokenEval(null);
    setMicError('');
  }, [deck]);

  const activeCard = orderedDeck[currentIndex] ?? orderedDeck[0];
  const savedNote = activeCard ? (vocabNotes[activeCard.hanzi] ?? '').trim() : '';

  // Auto-speak on card change when enabled
  useEffect(() => {
    if (autoSpeak && activeCard) {
      speakChinese(activeCard.hanzi, speechRate);
    }
  }, [autoSpeak, activeCard?.hanzi, currentIndex, speechRate]);

  // Stop speech/recognition on unmount or card switch
  useEffect(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
    setSpokenText('');
    setSpokenEval(null);
    setMicError('');
    setShowNoteEditor(false);
    setDraftNote(savedNote);
    return () => {
      recognitionRef.current?.stop();
    };
  }, [activeCard?.hanzi]);

  // Space to flip, ArrowLeft / ArrowRight to navigate
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (showNoteEditor || showWritePad) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => {
          if (!f && activeCard) onWordStudied?.(activeCard);
          return !f;
        });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (orderedDeck.length > 0) {
          stopSpeaking();
          setFlipped(false);
          setCurrentIndex((prev) => (prev + 1) % orderedDeck.length);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (orderedDeck.length > 0) {
          stopSpeaking();
          setFlipped(false);
          setCurrentIndex((prev) => (prev - 1 + orderedDeck.length) % orderedDeck.length);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [orderedDeck.length, showNoteEditor, showWritePad]);

  if (!activeCard) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 p-10 text-center">
        <p className="text-base font-bold text-slate-800 dark:text-slate-100">
          Chưa có từ vựng nào trong phạm vi này
        </p>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          Hãy lưu từ vào Sổ từ khi học Slide hoặc chuyển sang “Bài hiện tại” / “Tất cả các bài đã nạp”.
        </p>
      </div>
    );
  }

  const formattedPos = formatPartOfSpeech(activeCard.pos);
  const knownCount = orderedDeck.filter((c) => cardStatus[c.hanzi] === 'known').length;
  const reviewCount = orderedDeck.filter((c) => cardStatus[c.hanzi] === 'review').length;
  const currentMark = cardStatus[activeCard.hanzi];

  const handlePrev = () => {
    stopSpeaking();
    setFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + orderedDeck.length) % orderedDeck.length);
  };

  const handleNext = () => {
    stopSpeaking();
    setFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % orderedDeck.length);
  };

  const handleShuffle = () => {
    const indices = deck.map((_, i) => i);
    setShuffledIndices(shuffleArray(indices));
    setCurrentIndex(0);
    setFlipped(false);
    setShowCustomize(false);
  };

  const handleMarkStatus = (status: 'known' | 'review') => {
    setCardStatus((prev) => ({ ...prev, [activeCard.hanzi]: status }));
    onWordStudied?.(activeCard);
    if (status === 'review') {
      onWordWrong?.(activeCard);
    } else {
      onWordCorrect?.(activeCard);
    }
    if (orderedDeck.length > 1) {
      setTimeout(() => {
        setFlipped(false);
        setCurrentIndex((prev) => (prev + 1) % orderedDeck.length);
      }, 160);
    }
  };

  const handleToggleMic = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    stopSpeaking();
    setMicError('');
    setSpokenText('');
    setSpokenEval(null);
    setIsListening(true);

    recognitionRef.current = startChineseRecognition({
      onInterim: (t) => setSpokenText(t),
      onFinal: (t) => {
        setSpokenText(t);
        setSpokenEval(diffSpokenChinese(activeCard.hanzi, t));
      },
      onError: (msg) => setMicError(msg),
      onEnd: () => setIsListening(false),
    });
  };

  const handleSaveCardNote = () => {
    onSaveNote(activeCard.hanzi, draftNote);
    setShowNoteEditor(false);
  };

  // Front vs Back content respects `reverseSides`
  const renderFrontFace = () => {
    if (reverseSides) {
      return (
        <div className="flex flex-col items-center justify-center text-center px-4">
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-400 mb-2">
            Mặt trước · Nghĩa tiếng Việt
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50 leading-snug max-w-lg">
            {activeCard.meaning}
          </p>
          <p className="mt-2 text-sm font-semibold text-[#2E7D32] dark:text-emerald-300">
            {formattedPos}
            {activeCard.hanViet ? ` · Hán-Việt: ${activeCard.hanViet}` : ''}
          </p>
          <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
            Nhấn vào thẻ hoặc phím Space để xem chữ Hán
          </p>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center text-center px-4">
        <div
          className={`font-cn font-black text-slate-900 dark:text-slate-50 leading-tight tracking-tight ${
            isMobileMode ? 'text-5xl' : 'text-5xl sm:text-7xl'
          }`}
        >
          {activeCard.hanzi}
        </div>
        <div className="mt-3 flex items-center justify-center gap-2 flex-wrap text-base sm:text-lg font-semibold text-slate-600 dark:text-slate-300">
          <span className="text-[#2E7D32] dark:text-emerald-300 font-bold">
            {formattedPos}
          </span>
          {showPinyin && activeCard.pinyin && (
            <>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                –
              </span>
              <span className="font-bold">
                <TonePinyin pinyin={activeCard.pinyin} colored={true} />
              </span>
            </>
          )}
        </div>
        {savedNote && (
          <div className="mt-3 max-w-md text-xs text-amber-700 dark:text-amber-300/90 line-clamp-1">
            📝 {savedNote}
          </div>
        )}
        <p className="mt-5 text-xs text-slate-400 dark:text-slate-500">
          Nhấn vào thẻ hoặc phím Space để lật xem nghĩa
        </p>
      </div>
    );
  };

  const renderBackFace = () => (
    <div className="flex flex-col items-center justify-center text-center px-4 w-full max-w-xl mx-auto">
      <div className="flex items-baseline justify-center gap-2.5 flex-wrap">
        <span className="font-cn text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50">
          {activeCard.hanzi}
        </span>
        {activeCard.pinyin && (
          <span className="text-base sm:text-lg font-bold">
            <TonePinyin pinyin={activeCard.pinyin} colored={true} />
          </span>
        )}
      </div>

      <p className="mt-1 text-xs font-semibold text-[#2E7D32] dark:text-emerald-300">
        {formattedPos}
        {activeCard.hanViet ? ` · Hán-Việt: ${activeCard.hanViet}` : ''}
      </p>

      <p className="mt-2.5 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50 leading-snug">
        {activeCard.meaning}
      </p>

      {activeCard.exampleCn && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-3.5 w-full rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-left"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="font-cn text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
              {activeCard.exampleCn}
            </p>
            <button
              type="button"
              onClick={() => speakChinese(activeCard.exampleCn!, speechRate)}
              aria-label="Nghe câu ví dụ"
              className="p-1.5 rounded-lg text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-900/30 shrink-0 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
          {activeCard.exampleVn && (
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {activeCard.exampleVn}
            </p>
          )}
        </div>
      )}

      {savedNote && (
        <div
          onClick={(e) => e.stopPropagation()}
          data-testid="flashcard-saved-note"
          className="mt-2.5 w-full rounded-xl bg-[#FFFDF2] dark:bg-amber-950/40 border border-amber-300/80 dark:border-amber-600/40 px-3.5 py-2 text-left"
        >
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <span className="text-[11px] font-bold text-[#B45309] dark:text-amber-300">
              📝 Ghi chú gợi nhớ của bạn
            </span>
            <button
              type="button"
              onClick={() => {
                setDraftNote(savedNote);
                setShowNoteEditor(true);
              }}
              className="text-[11px] font-semibold text-[#2E7D32] dark:text-emerald-300 hover:underline cursor-pointer"
            >
              Sửa
            </button>
          </div>
          <p className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words leading-relaxed max-h-20 overflow-y-auto slide-scroll">
            {savedNote}
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Main Central Flashcard Frame */}
      <div className="relative rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm transition-colors">
        {/* Card Top Bar: Left Customize + Personal Note | Right Write Pad */}
        <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2 border-b border-slate-100 dark:border-slate-700/70">
          <div className="relative flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setShowCustomize((v) => !v)}
              aria-expanded={showCustomize}
              aria-label="Tùy chỉnh thẻ Flashcard"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                showCustomize
                  ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                  : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span>Tùy chỉnh</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowWritePad(false);
                setDraftNote(savedNote);
                setShowNoteEditor((v) => !v);
              }}
              aria-label={savedNote ? 'Sửa ghi chú cá nhân' : 'Thêm ghi chú cá nhân'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                showNoteEditor || savedNote
                  ? 'bg-[#FFF8E1] dark:bg-amber-950/50 border-[#FFC107] dark:border-amber-500/50 text-[#B45309] dark:text-amber-300'
                  : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
              }`}
            >
              <StickyNote className="w-3.5 h-3.5 shrink-0" />
              <span>{savedNote ? 'Ghi chú (1)' : 'Ghi chú'}</span>
            </button>

            {/* Customize Popover Menu */}
            {showCustomize && (
              <div className="ios-pop-in ios-glass absolute left-0 top-10 z-20 w-56 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-2 space-y-1 origin-top-left">
                <button
                  type="button"
                  onClick={handleShuffle}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5 text-[#559E2D]" />
                  <span>Trộn ngẫu nhiên thẻ</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReverseSides((r) => !r);
                    setFlipped(false);
                    setShowCustomize(false);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <ArrowLeftRight className="w-3.5 h-3.5 text-[#559E2D]" />
                    <span>Đảo mặt trước/sau</span>
                  </span>
                  <span className="text-[10px] font-bold text-[#2E7D32] dark:text-emerald-300">
                    {reverseSides ? 'Việt→Hán' : 'Hán→Việt'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPinyin((p) => !p);
                    setShowCustomize(false);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    {showPinyin ? (
                      <Eye className="w-3.5 h-3.5 text-[#559E2D]" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    <span>Pinyin mặt trước</span>
                  </span>
                  <span className="text-[10px] font-bold text-[#2E7D32] dark:text-emerald-300">
                    {showPinyin ? 'Hiện' : 'Ẩn'}
                  </span>
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            {activeCard.lessonId && (
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                {activeCard.curriculum === 'hsk4'
                  ? 'HSK 4'
                  : activeCard.curriculum === 'hsk3'
                    ? 'HSK 3'
                    : ''}
                {activeCard.curriculum ? ' · ' : ''}
                Bài {activeCard.lessonId}
                {activeCard.wrongCount && activeCard.wrongCount > 0
                  ? ` · Sai ${activeCard.wrongCount} lần`
                  : ''}
              </span>
            )}
            {currentMark && (
              <span
                className={`text-[11px] font-bold ${
                  currentMark === 'known'
                    ? 'text-[#2E7D32] dark:text-emerald-300'
                    : 'text-amber-700 dark:text-amber-300'
                }`}
              >
                {currentMark === 'known' ? '✓ Đã thuộc' : '↻ Cần ôn lại'}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setShowNoteEditor(false);
                setShowWritePad((w) => !w);
              }}
              aria-pressed={showWritePad}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                showWritePad
                  ? 'bg-[#559E2D] border-[#2E7D32] text-white'
                  : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
              }`}
            >
              <span aria-hidden="true">✏️</span>
              <span>Viết</span>
            </button>
          </div>
        </div>

        {/* Center Stage: Either Write Pad, Note Editor, or 3D Flippable Flashcard */}
        {showWritePad ? (
          <div className="min-h-[250px] sm:min-h-[270px] p-4 flex flex-col items-center justify-center gap-3">
            <div className="flex items-center justify-between w-full max-w-md">
              <div className="flex items-baseline gap-2">
                <span className="font-cn text-xl font-extrabold text-slate-900 dark:text-slate-50">
                  {activeCard.hanzi}
                </span>
                <span className="text-sm font-bold">
                  <TonePinyin pinyin={activeCard.pinyin} colored={true} />
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  · Tập viết ô 米字格
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowWritePad(false)}
                aria-label="Đóng khung tập viết"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <HanziStrokeBox word={activeCard.hanzi} size={isMobileMode ? 152 : 168} />
          </div>
        ) : showNoteEditor ? (
          <div className="min-h-[250px] sm:min-h-[270px] p-4 sm:p-5 flex flex-col justify-center max-w-lg mx-auto">
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="central-card-note-textarea"
                className="text-sm font-bold text-[#B45309] dark:text-amber-300 flex items-center gap-1.5"
              >
                <span>📝</span>
                <span>Ghi chú cá nhân cho “{activeCard.hanzi}”</span>
              </label>
              <button
                type="button"
                onClick={() => setShowNoteEditor(false)}
                aria-label="Đóng khung ghi chú"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              Đồng bộ tự động với khung tra từ trên Slide (lưu theo chữ Hán).
            </p>
            <textarea
              id="central-card-note-textarea"
              rows={4}
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder="Nhập câu chuyện gợi nhớ, cách phân biệt bộ thủ hoặc ví dụ của riêng bạn..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#559E2D]"
            />
            <div className="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraftNote(savedNote);
                  setShowNoteEditor(false);
                }}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSaveCardNote}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#559E2D] text-white text-xs font-bold hover:bg-[#2E7D32] cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Lưu ghi chú</span>
              </button>
            </div>
          </div>
        ) : (
          <div
            role="button"
            tabIndex={0}
            aria-label={flipped ? 'Lật lại mặt trước thẻ' : 'Lật xem mặt sau thẻ'}
            onClick={() => {
              setFlipped((f) => {
                if (!f) onWordStudied?.(activeCard);
                return !f;
              });
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                setFlipped((f) => {
                  if (!f) onWordStudied?.(activeCard);
                  return !f;
                });
              }
            }}
            className="perspective-1000 w-full min-h-[250px] sm:min-h-[270px] cursor-pointer select-none focus:outline-none"
          >
            <div
              className={`relative w-full min-h-[250px] sm:min-h-[270px] transition-transform duration-500 preserve-3d ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front Face */}
              <div className="absolute inset-0 backface-hidden flex flex-col items-center justify-center py-4">
                {renderFrontFace()}
              </div>

              {/* Back Face */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 flex flex-col items-center justify-center py-4 overflow-y-auto slide-scroll">
                {renderBackFace()}
              </div>
            </div>
          </div>
        )}

        {/* Quick Mic Feedback Strip (when user tests pronunciation right on card) */}
        {(isListening || spokenEval || micError) && (
          <div className="mx-4 mb-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 px-3.5 py-2 flex items-center justify-between gap-2 flex-wrap text-xs">
            {isListening ? (
              <span className="font-semibold text-[#D32F2F] dark:text-red-400">
                🎤 Đang nghe bạn đọc “{activeCard.hanzi}”... {spokenText && `(${spokenText})`}
              </span>
            ) : micError ? (
              <span className="text-amber-700 dark:text-amber-300 font-medium">{micError}</span>
            ) : spokenEval ? (
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Kết quả đọc:
                </span>
                <span className="font-cn text-base font-extrabold tracking-wide">
                  {spokenEval.diffs.map((d, i) => (
                    <span
                      key={i}
                      className={
                        d.matched
                          ? 'text-[#2E7D32] dark:text-emerald-400'
                          : 'text-[#D32F2F] dark:text-red-400 underline decoration-wavy'
                      }
                    >
                      {d.char}
                    </span>
                  ))}
                </span>
                <span className="font-bold tabular-nums text-slate-700 dark:text-slate-200">
                  ({spokenEval.accuracy}% khớp)
                </span>
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setSpokenEval(null);
                setSpokenText('');
                setMicError('');
              }}
              aria-label="Ẩn kết quả phát âm"
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Card Bottom Bar: Right Micro + Auto-Read Switch + Speaker */}
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-t border-slate-100 dark:border-slate-700/70">
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Đã thuộc: <strong className="text-[#2E7D32] dark:text-emerald-400">{knownCount}</strong>
            <span className="mx-1.5" aria-hidden="true">·</span>
            Cần ôn: <strong className="text-amber-600 dark:text-amber-400">{reviewCount}</strong>
          </span>

          <div className="flex items-center gap-2 flex-wrap">
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoSpeak}
                onChange={(e) => setAutoSpeak(e.target.checked)}
                className="accent-[#559E2D] rounded cursor-pointer"
              />
              <span>Tự đọc</span>
            </label>

            <button
              type="button"
              onClick={handleToggleMic}
              aria-label={isListening ? 'Dừng thu âm phát âm' : 'Thử đọc phát âm bằng Micro'}
              className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                isListening
                  ? 'bg-[#D32F2F] border-[#B71C1C] text-white'
                  : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
              }`}
            >
              {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              <span>{isListening ? 'Đang nghe' : 'Đọc thử'}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onWordStudied?.(activeCard);
                speakChinese(activeCard.hanzi, speechRate);
              }}
              aria-label={`Phát âm ${activeCard.hanzi}`}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF8F00] text-white text-xs font-bold hover:bg-[#E65100] transition-colors cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Nghe</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation & Self-Rating Bar Below Card */}
      <div className="mt-3.5 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Thẻ trước"
            className="min-h-[42px] inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Trước</span>
          </button>

          <span className="px-2.5 text-sm font-extrabold text-slate-700 dark:text-slate-200 tabular-nums">
            {currentIndex + 1} / {orderedDeck.length}
          </span>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Thẻ tiếp theo"
            className="min-h-[42px] inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer"
          >
            <span>Sau</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            data-testid="flashcard-mark-review"
            onClick={() => handleMarkStatus('review')}
            className={`min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              currentMark === 'review'
                ? 'bg-amber-500 border-amber-600 text-white'
                : 'bg-white dark:bg-slate-800 border-amber-300 dark:border-amber-600/60 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Chưa nhớ / Cần ôn</span>
          </button>

          {activeCard.wrongCount && activeCard.wrongCount > 0 && onWordMastered && (
            <button
              type="button"
              data-testid="flashcard-mark-mastered"
              onClick={() => {
                onWordStudied?.(activeCard);
                onWordMastered(activeCard);
                if (orderedDeck.length > 1) {
                  setFlipped(false);
                  setCurrentIndex((prev) => prev % Math.max(1, orderedDeck.length - 1));
                }
              }}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/50 text-[#2E7D32] dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Đã thuộc chắc</span>
            </button>
          )}

          <button
            type="button"
            data-testid="flashcard-mark-known"
            onClick={() => handleMarkStatus('known')}
            className={`min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              currentMark === 'known'
                ? 'bg-[#2E7D32] border-[#1B5E20] text-white'
                : 'bg-[#559E2D] border-[#2E7D32] text-white hover:bg-[#2E7D32]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Đã thuộc</span>
          </button>
        </div>
      </div>
    </div>
  );
}
