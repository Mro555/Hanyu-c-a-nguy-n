import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Brain,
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
import { HskCurriculum } from '../../types/lesson';
import { formatPartOfSpeech } from '../../utils/chinese';
import {
  diffSpokenChinese,
  FlashcardItem,
  shuffleArray,
  SpokenEvalResult,
} from '../../utils/flashcardEngine';
import {
  AdminSrsMap,
  makeSrsCardKey,
  previewSrsRatingIntervals,
  SrsRating,
} from '../../utils/srsEngine';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import {
  shouldAutoSpeakFlashcardOnCardChange,
  shouldAutoSpeakFlashcardOnFlip,
  speakAutoChinese,
} from '../../utils/autoPronounce';
import {
  RecognitionController,
  startChineseRecognition,
} from '../../utils/speechPractice';
import { TonePinyin } from '../shared/TonePinyin';
import { HanziStrokeBox } from '../shared/HanziStrokeBox';
import { HoloTiltCard } from '../HoloTiltCard';
import { hapticSuccess } from '../../utils/haptics';
import { useIsSpeakingText } from '../../hooks/useActiveSpeech';
import { VoiceWaveBars } from '../shared/VoiceWaveBars';
import {
  MasteredParticles,
  MasteredParticlesHandle,
} from '../MasteredParticles';
import { AdminNoteMeta, AdminNoteTagId } from '../../utils/adminAuthVault';
import {
  AdminNoteTagBadges,
  AdminNoteTagPicker,
} from '../features/AdminNoteTagPicker';

interface CentralFlashcardProps {
  deck: FlashcardItem[];
  speechRate: number;
  autoPronounce?: boolean;
  onSetAutoPronounce?: (enabled: boolean) => void;
  vocabNotes: Record<string, string>;
  vocabNoteMetaMap?: Record<string, AdminNoteMeta>;
  curriculum?: HskCurriculum;
  lessonId?: number;
  isAdmin?: boolean;
  srsEnabled?: boolean;
  srsMap?: AdminSrsMap;
  onRateSrsCard?: (card: FlashcardItem, rating: SrsRating) => void;
  onSaveNote: (
    hanzi: string,
    note: string,
    meta?: { tags?: AdminNoteTagId[]; pinned?: boolean }
  ) => void;
  onWordStudied?: (card: FlashcardItem) => void;
  onWordWrong?: (card: FlashcardItem) => void;
  onWordCorrect?: (card: FlashcardItem) => void;
  onWordMastered?: (card: FlashcardItem) => void;
  isMobileMode?: boolean;
}

export function CentralFlashcard({
  deck,
  speechRate,
  autoPronounce = true,
  onSetAutoPronounce,
  vocabNotes,
  vocabNoteMetaMap,
  curriculum = 'hsk3',
  lessonId = 1,
  isAdmin = false,
  srsEnabled = false,
  srsMap,
  onRateSrsCard,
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
  const [localAutoSpeak, setLocalAutoSpeak] = useState(autoPronounce);
  const prevFlippedRef = useRef<boolean>(false);
  const prevCardKeyRef = useRef<string | null>(null);

  useEffect(() => {
    setLocalAutoSpeak(autoPronounce);
  }, [autoPronounce]);

  const autoSpeak = onSetAutoPronounce ? autoPronounce : localAutoSpeak;
  const handleToggleAutoSpeak = (checked: boolean) => {
    setLocalAutoSpeak(checked);
    onSetAutoPronounce?.(checked);
  };

  // Overlays inside card
  const [showCustomize, setShowCustomize] = useState(false);
  const [showWritePad, setShowWritePad] = useState(false);
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [draftNote, setDraftNote] = useState('');
  const [draftTags, setDraftTags] = useState<AdminNoteTagId[]>([]);
  const [draftPinned, setDraftPinned] = useState(false);

  // Quick mic check on card
  const [isListening, setIsListening] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [spokenEval, setSpokenEval] = useState<SpokenEvalResult | null>(null);
  const [micError, setMicError] = useState('');
  const recognitionRef = useRef<RecognitionController | null>(null);

  // Progress tracking (Normal mode)
  const [cardStatus, setCardStatus] = useState<Record<string, 'known' | 'review'>>({});

  // SRS Session Queue (Admin Pro #4)
  const [srsQueue, setSrsQueue] = useState<FlashcardItem[]>(() => [...deck]);
  const [srsSessionCounts, setSrsSessionCounts] = useState({
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  });
  const [srsLastFeedback, setSrsLastFeedback] = useState<string | null>(null);

  const isSrsActive = Boolean(isAdmin && srsEnabled);

  const orderedDeck = useMemo(() => {
    if (shuffledIndices && shuffledIndices.length === deck.length) {
      return shuffledIndices.map((idx) => deck[idx]).filter(Boolean);
    }
    return deck;
  }, [deck, shuffledIndices]);

  // Reset index & SRS queue when deck scope/lesson or SRS mode toggles
  useEffect(() => {
    setShuffledIndices(null);
    setCurrentIndex(0);
    setFlipped(false);
    setShowWritePad(false);
    setShowNoteEditor(false);
    setSpokenText('');
    setSpokenEval(null);
    setMicError('');
    setSrsQueue([...deck]);
    setSrsSessionCounts({ again: 0, hard: 0, good: 0, easy: 0 });
    setSrsLastFeedback(null);
  }, [deck, isSrsActive]);

  const activeCard = isSrsActive
    ? srsQueue[0]
    : (orderedDeck[currentIndex] ?? orderedDeck[0]);
  const savedNote = activeCard ? (vocabNotes[activeCard.hanzi] ?? '').trim() : '';
  const savedNoteMeta = activeCard ? vocabNoteMetaMap?.[activeCard.hanzi] : undefined;

  const activeSrsMeta = useMemo(() => {
    if (!activeCard) return null;
    const cardCourse = activeCard.curriculum ?? curriculum;
    const cardLesson = activeCard.lessonId ?? lessonId;
    const key = makeSrsCardKey(cardCourse, cardLesson, activeCard.hanzi);
    const state = srsMap?.[key];
    const preview = previewSrsRatingIntervals(state, {
      course: cardCourse,
      lessonId: cardLesson,
      hanzi: activeCard.hanzi,
    });
    return { key, state, preview };
  }, [activeCard, curriculum, lessonId, srsMap]);

  // Effect #11 — Mastered Particle Dissolve refs & trigger
  const cardShellRef = useRef<HTMLDivElement | null>(null);
  const particlesRef = useRef<MasteredParticlesHandle | null>(null);

  const fireMasteredParticles = useCallback(() => {
    hapticSuccess();
    const shellRect = cardShellRef.current?.getBoundingClientRect();
    const fallbackWidth = typeof window !== 'undefined' ? Math.min(540, window.innerWidth - 32) : 480;
    const fallbackHeight = 320;
    const originRect = shellRect
      ? {
          left: shellRect.left,
          top: shellRect.top,
          width: shellRect.width,
          height: shellRect.height,
        }
      : {
          left: typeof window !== 'undefined' ? (window.innerWidth - fallbackWidth) / 2 : 120,
          top: typeof window !== 'undefined' ? Math.max(96, window.innerHeight * 0.24) : 140,
          width: fallbackWidth,
          height: fallbackHeight,
        };

    // Aim toward the top-right progress/goal indicator in the header if present
    const goalEl =
      typeof document !== 'undefined'
        ? (document.querySelector(
            '[data-testid="flashcard-progress-badge"], [data-testid="daily-goal-bar"], [data-testid="navbar-streak-pill"]'
          ) as HTMLElement | null)
        : null;
    const goalRect = goalEl?.getBoundingClientRect();
    const targetPoint =
      goalRect && goalRect.width > 0 && goalRect.height > 0
        ? {
            x: goalRect.left + goalRect.width * 0.5,
            y: goalRect.top + goalRect.height * 0.5,
          }
        : {
            x: typeof window !== 'undefined' ? Math.max(72, window.innerWidth - 96) : 900,
            y: 48,
          };

    particlesRef.current?.triggerBurst(originRect, targetPoint, 28);
  }, []);

  const handleSrsRate = useCallback(
    (rating: SrsRating) => {
      if (!isSrsActive || !activeCard) return;
      stopSpeaking();
      onWordStudied?.(activeCard);
      onRateSrsCard?.(activeCard, rating);

      if (rating === 'again') {
        onWordWrong?.(activeCard);
      } else if (rating === 'good' || rating === 'easy') {
        fireMasteredParticles();
        onWordCorrect?.(activeCard);
      }

      const labelMap: Record<SrsRating, string> = {
        again: `Quên · Ôn lại sau 10 phút (+Từ hay sai)`,
        hard: `Khó · Hẹn ôn lại sau ${activeSrsMeta?.preview.hard ?? '1 ngày'}`,
        good: `Tốt · Hẹn ôn lại sau ${activeSrsMeta?.preview.good ?? '1 ngày'}`,
        easy: `Dễ · Hẹn ôn lại sau ${activeSrsMeta?.preview.easy ?? '4 ngày'}`,
      };
      setSrsLastFeedback(`${activeCard.hanzi} — ${labelMap[rating]}`);
      setSrsSessionCounts((prev) => ({
        ...prev,
        [rating]: prev[rating] + 1,
      }));

      setFlipped(false);
      setSrsQueue((prev) => {
        if (prev.length === 0) return prev;
        const [head, ...rest] = prev;
        if (rating === 'again') {
          // Re-insert forgotten card a few cards later for immediate reinforcement
          const insertAt = Math.min(2, rest.length);
          const next = [...rest];
          next.splice(insertAt, 0, head);
          return next;
        }
        return rest;
      });
    },
    [
      isSrsActive,
      activeCard,
      activeSrsMeta?.preview,
      onWordStudied,
      onRateSrsCard,
      onWordWrong,
      onWordCorrect,
      fireMasteredParticles,
    ]
  );

  // Auto-speak on card arrival when front face displays Hanzi (Normal & SRS Pro)
  useEffect(() => {
    if (!activeCard) return;
    if (shouldAutoSpeakFlashcardOnCardChange(autoSpeak, reverseSides, activeCard.hanzi)) {
      speakAutoChinese(activeCard.hanzi, speechRate);
    }
  }, [
    autoSpeak,
    reverseSides,
    activeCard?.hanzi,
    currentIndex,
    srsQueue.length,
    isSrsActive,
    speechRate,
  ]);

  // Auto-speak immediately when flipping a Vietnamese-front card to reveal Hanzi
  useEffect(() => {
    const cardKey = activeCard
      ? `${isSrsActive ? 'srs' : 'normal'}:${currentIndex}:${srsQueue.length}:${activeCard.hanzi}`
      : null;

    if (prevCardKeyRef.current !== cardKey) {
      prevCardKeyRef.current = cardKey;
      prevFlippedRef.current = flipped;
      return;
    }

    const prevFlipped = prevFlippedRef.current;
    prevFlippedRef.current = flipped;

    if (
      activeCard &&
      shouldAutoSpeakFlashcardOnFlip(
        autoSpeak,
        reverseSides,
        prevFlipped,
        flipped,
        activeCard.hanzi
      )
    ) {
      speakAutoChinese(activeCard.hanzi, speechRate);
    }
  }, [
    flipped,
    autoSpeak,
    reverseSides,
    activeCard,
    currentIndex,
    srsQueue.length,
    isSrsActive,
    speechRate,
  ]);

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

  // Space to flip, 1/2/3/4 to rate in SRS Pro mode, ArrowLeft / ArrowRight in Normal mode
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
        if (!flipped && activeCard) onWordStudied?.(activeCard);
        setFlipped((f) => !f);
        return;
      }

      if (isSrsActive) {
        if (flipped && activeCard) {
          if (e.key === '1') {
            e.preventDefault();
            handleSrsRate('again');
          } else if (e.key === '2') {
            e.preventDefault();
            handleSrsRate('hard');
          } else if (e.key === '3') {
            e.preventDefault();
            handleSrsRate('good');
          } else if (e.key === '4') {
            e.preventDefault();
            handleSrsRate('easy');
          }
        }
        return;
      }

      if (e.key === 'ArrowRight') {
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
  }, [
    orderedDeck.length,
    showNoteEditor,
    showWritePad,
    isSrsActive,
    flipped,
    activeCard,
    handleSrsRate,
    onWordStudied,
  ]);

  const isCardSpeaking = useIsSpeakingText(activeCard?.hanzi);

  if (isSrsActive && deck.length > 0 && !activeCard) {
    const totalRated =
      srsSessionCounts.again +
      srsSessionCounts.hard +
      srsSessionCounts.good +
      srsSessionCounts.easy;
    return (
      <div
        data-testid="srs-session-complete"
        className="w-full max-w-2xl mx-auto rounded-2xl border-2 border-emerald-300/80 dark:border-emerald-700/60 bg-white dark:bg-slate-800/90 p-6 sm:p-8 text-center shadow-sm space-y-4"
      >
        <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 text-[#2E7D32] dark:text-emerald-300 flex items-center justify-center mx-auto">
          <Brain className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-50">
            Hoàn thành phiên ôn tập SRS!
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Lịch lặp lại ngắt quãng SM-2 đã được cập nhật cho {totalRated} lượt đánh giá.
          </p>
        </div>

        <div className="grid grid-cols-4 gap-2 max-w-md mx-auto pt-1">
          <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/40 px-2 py-2">
            <p className="text-[11px] font-bold text-rose-600 dark:text-rose-300">Quên</p>
            <p className="text-lg font-black tabular-nums text-rose-700 dark:text-rose-200">
              {srsSessionCounts.again}
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/40 px-2 py-2">
            <p className="text-[11px] font-bold text-amber-600 dark:text-amber-300">Khó</p>
            <p className="text-lg font-black tabular-nums text-amber-700 dark:text-amber-200">
              {srsSessionCounts.hard}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/40 px-2 py-2">
            <p className="text-[11px] font-bold text-[#2E7D32] dark:text-emerald-300">Tốt</p>
            <p className="text-lg font-black tabular-nums text-[#2E7D32] dark:text-emerald-200">
              {srsSessionCounts.good}
            </p>
          </div>
          <div className="rounded-xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/70 dark:bg-sky-950/40 px-2 py-2">
            <p className="text-[11px] font-bold text-sky-600 dark:text-sky-300">Dễ</p>
            <p className="text-lg font-black tabular-nums text-sky-700 dark:text-sky-200">
              {srsSessionCounts.easy}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setSrsQueue([...deck]);
            setSrsSessionCounts({ again: 0, hard: 0, good: 0, easy: 0 });
            setSrsLastFeedback(null);
            setFlipped(false);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#559E2D] hover:bg-[#2E7D32] text-white text-xs font-extrabold transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Ôn lại bộ thẻ này</span>
        </button>
      </div>
    );
  }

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
      fireMasteredParticles();
      onWordCorrect?.(activeCard);
    }
    if (orderedDeck.length > 1) {
      if (status === 'known') {
        // Advance immediately without blocking on the 700ms golden particle dissolve
        setFlipped(false);
        setCurrentIndex((prev) => (prev + 1) % orderedDeck.length);
      } else {
        setTimeout(() => {
          setFlipped(false);
          setCurrentIndex((prev) => (prev + 1) % orderedDeck.length);
        }, 160);
      }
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
    if (isAdmin) {
      onSaveNote(activeCard.hanzi, draftNote, {
        tags: draftTags,
        pinned: draftPinned,
      });
    } else {
      onSaveNote(activeCard.hanzi, draftNote);
    }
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
          data-voice-aura={isCardSpeaking ? 'true' : 'false'}
          className={`font-cn font-black text-slate-900 dark:text-slate-50 leading-tight tracking-tight rounded-2xl px-4 py-1.5 transition-all ${
            isMobileMode ? 'text-5xl' : 'text-5xl sm:text-7xl'
          } ${
            isCardSpeaking
              ? 'voice-aura-active border border-emerald-400/70 bg-emerald-50/45 dark:bg-emerald-950/35'
              : ''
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
      <div
        data-voice-aura={isCardSpeaking ? 'true' : 'false'}
        className={`flex items-baseline justify-center gap-2.5 flex-wrap rounded-2xl px-3 py-1 transition-all ${
          isCardSpeaking
            ? 'voice-aura-active border border-emerald-400/70 bg-emerald-50/45 dark:bg-emerald-950/35'
            : ''
        }`}
      >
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
              {isAdmin ? '🔒 Ghi chú riêng của Admin' : '📝 Ghi chú gợi nhớ của bạn'}
            </span>
            <button
              type="button"
              onClick={() => {
                setDraftNote(savedNote);
                setDraftTags(savedNoteMeta?.tags ?? []);
                setDraftPinned(savedNoteMeta?.pinned === true);
                setShowNoteEditor(true);
              }}
              className="text-[11px] font-semibold text-[#2E7D32] dark:text-emerald-300 hover:underline cursor-pointer"
            >
              Sửa
            </button>
          </div>
          {isAdmin &&
            (savedNoteMeta?.pinned || (savedNoteMeta?.tags?.length ?? 0) > 0) && (
              <div className="mb-1">
                <AdminNoteTagBadges
                  tags={savedNoteMeta?.tags}
                  pinned={savedNoteMeta?.pinned}
                  compact={true}
                />
              </div>
            )}
          <p className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words leading-relaxed max-h-20 overflow-y-auto slide-scroll">
            {savedNote}
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className="w-full max-w-3xl mx-auto">
      <MasteredParticles ref={particlesRef} />
      {/* Main Central Flashcard Frame — Outer 3D Holo Tilt wrapper isolated from inner rotateY(180deg) flip */}
      <HoloTiltCard
        data-testid="flashcard-holo-tilt"
        disabled={showWritePad || showNoteEditor || showCustomize}
        foilRoundedClass="rounded-2xl"
      >
      <div
        ref={cardShellRef}
        className="relative rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm transition-colors"
      >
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
                setDraftTags(savedNoteMeta?.tags ?? []);
                setDraftPinned(savedNoteMeta?.pinned === true);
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
            {isSrsActive && (
              <span
                data-testid="srs-card-meta-status"
                className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 tabular-nums"
              >
                {activeSrsMeta?.state
                  ? `SM-2 · Quãng ${activeSrsMeta.state.interval} ngày · Lần ${activeSrsMeta.state.repetitions}`
                  : 'SM-2 · Thẻ mới'}
              </span>
            )}
            {!isSrsActive && currentMark && (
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
                className="text-sm font-bold text-[#B45309] dark:text-amber-300 flex items-center gap-1.5 flex-wrap"
              >
                <span>📝</span>
                <span>Ghi chú cá nhân cho “{activeCard.hanzi}”</span>
                {isAdmin && (
                  <span
                    data-testid="admin-note-badge"
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-200/80 dark:bg-amber-900/70 text-amber-950 dark:text-amber-200 text-[10px] font-extrabold"
                  >
                    🔒 Ghi chú riêng của Admin
                  </span>
                )}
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
            {isAdmin && (
              <div className="mb-2">
                <AdminNoteTagPicker
                  selectedTags={draftTags}
                  pinned={draftPinned}
                  onChangeTags={setDraftTags}
                  onChangePinned={setDraftPinned}
                  compact={true}
                />
              </div>
            )}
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
                  setDraftTags(savedNoteMeta?.tags ?? []);
                  setDraftPinned(savedNoteMeta?.pinned === true);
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
              if (!flipped) onWordStudied?.(activeCard);
              setFlipped((f) => !f);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (!flipped) onWordStudied?.(activeCard);
                setFlipped((f) => !f);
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
          {isSrsActive ? (
            <span
              data-testid="srs-queue-counter"
              className="text-xs text-slate-500 dark:text-slate-400 tabular-nums"
            >
              Còn lại:{' '}
              <strong className="text-indigo-600 dark:text-indigo-300">
                {srsQueue.length}
              </strong>{' '}
              thẻ
              {srsLastFeedback && (
                <span className="hidden sm:inline ml-2 text-[11px] font-semibold text-[#2E7D32] dark:text-emerald-300">
                  · {srsLastFeedback}
                </span>
              )}
            </span>
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Đã thuộc: <strong className="text-[#2E7D32] dark:text-emerald-400">{knownCount}</strong>
              <span className="mx-1.5" aria-hidden="true">·</span>
              Cần ôn: <strong className="text-amber-600 dark:text-amber-400">{reviewCount}</strong>
            </span>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                data-testid="flashcard-auto-speak-checkbox"
                checked={autoSpeak}
                onChange={(e) => handleToggleAutoSpeak(e.target.checked)}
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
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              {isCardSpeaking && <VoiceWaveBars tone="white" />}
              <span>Nghe</span>
            </button>
          </div>
        </div>
      </div>
      </HoloTiltCard>

      {/* Navigation & Self-Rating Bar Below Card (Standard vs Anki SM-2 SRS Pro) */}
      {isSrsActive ? (
        <div className="mt-3.5 space-y-2" data-testid="srs-rating-dock">
          {!flipped ? (
            <div className="flex items-center justify-center">
              <button
                type="button"
                data-testid="srs-flip-btn"
                onClick={() => {
                  onWordStudied?.(activeCard);
                  setFlipped(true);
                }}
                className="w-full sm:w-auto min-w-[240px] min-h-[46px] px-6 py-2.5 rounded-xl bg-[#559E2D] hover:bg-[#2E7D32] text-white text-sm font-extrabold shadow-sm transition-colors cursor-pointer"
              >
                Hiện đáp án & Đánh giá SRS (Space)
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div
                role="group"
                aria-label="Đánh giá mức độ ghi nhớ SM-2"
                className="grid grid-cols-2 sm:grid-cols-4 gap-2"
              >
                <button
                  type="button"
                  data-testid="srs-rate-again"
                  onClick={() => handleSrsRate('again')}
                  className="min-h-[54px] flex flex-col items-center justify-center rounded-xl border-2 border-rose-300 dark:border-rose-700/80 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-200 px-3 py-2 transition-colors cursor-pointer"
                >
                  <span className="text-xs font-extrabold">1 · Quên</span>
                  <span className="text-[11px] font-bold opacity-85 tabular-nums mt-0.5">
                    {activeSrsMeta?.preview.again ?? '10 phút'}
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="srs-rate-hard"
                  onClick={() => handleSrsRate('hard')}
                  className="min-h-[54px] flex flex-col items-center justify-center rounded-xl border-2 border-amber-300 dark:border-amber-700/80 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-200 px-3 py-2 transition-colors cursor-pointer"
                >
                  <span className="text-xs font-extrabold">2 · Khó</span>
                  <span className="text-[11px] font-bold opacity-85 tabular-nums mt-0.5">
                    {activeSrsMeta?.preview.hard ?? '1 ngày'}
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="srs-rate-good"
                  onClick={() => handleSrsRate('good')}
                  className="min-h-[54px] flex flex-col items-center justify-center rounded-xl border-2 border-emerald-400 dark:border-emerald-700/80 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-[#2E7D32] dark:text-emerald-200 px-3 py-2 transition-colors cursor-pointer"
                >
                  <span className="text-xs font-extrabold">3 · Tốt</span>
                  <span className="text-[11px] font-bold opacity-85 tabular-nums mt-0.5">
                    {activeSrsMeta?.preview.good ?? '1 ngày'}
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="srs-rate-easy"
                  onClick={() => handleSrsRate('easy')}
                  className="min-h-[54px] flex flex-col items-center justify-center rounded-xl border-2 border-sky-300 dark:border-sky-700/80 bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-200 px-3 py-2 transition-colors cursor-pointer"
                >
                  <span className="text-xs font-extrabold">4 · Dễ</span>
                  <span className="text-[11px] font-bold opacity-85 tabular-nums mt-0.5">
                    {activeSrsMeta?.preview.easy ?? '4 ngày'}
                  </span>
                </button>
              </div>
              <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
                Phím tắt: <strong className="font-bold">Space</strong> lật thẻ ·{' '}
                <strong className="font-bold">1 / 2 / 3 / 4</strong> chọn Quên / Khó / Tốt / Dễ
              </p>
            </div>
          )}
        </div>
      ) : (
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
                  fireMasteredParticles();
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
      )}
    </div>
  );
}
