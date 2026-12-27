import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  GraduationCap,
  Plus,
  RotateCcw,
  Settings,
  Star,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import {
  DictionaryEntry,
  PinyinDisplayMode,
} from '../../types/lesson';
import {
  formatPartOfSpeech,
  segmentChineseText,
  splitHighlightParts,
} from '../../utils/chinese';
import { FlashcardItem } from '../../utils/flashcardEngine';
import {
  advanceLearnSessionState,
  createLearnSessionState,
  getExpectedTotalQuestions,
  getLearnSegmentProgress,
  gradeLearnAnswer,
  LEARN_SEGMENT_SIZE,
  LearnGradeStatus,
  LearnSessionState,
} from '../../utils/learnEngine';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import { TonePinyin } from '../shared/TonePinyin';
import { AdminNoteMeta, AdminNoteTagId } from '../../utils/adminAuthVault';
import {
  AdminNoteTagBadges,
  AdminNoteTagPicker,
} from '../features/AdminNoteTagPicker';

interface LearnModeProps {
  deck: FlashcardItem[];
  speechRate: number;
  bookmarkedSet: Set<string>;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  vocabNotes: Record<string, string>;
  vocabNoteMetaMap?: Record<string, AdminNoteMeta>;
  isAdmin?: boolean;
  onSaveNote: (
    hanzi: string,
    note: string,
    meta?: { tags?: AdminNoteTagId[]; pinned?: boolean }
  ) => void;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
  onToggleBookmark: (card: FlashcardItem) => void;
  onWordStudied?: (card: FlashcardItem) => void;
  onWordWrong?: (card: FlashcardItem) => void;
  onWordCorrect?: (card: FlashcardItem) => void;
  onExit: () => void;
}

type LearnDirection = 'hanzi_to_vn' | 'vn_to_hanzi';

interface LearnFeedbackState {
  status: LearnGradeStatus;
  source: 'graded' | 'dont_know';
  initialCorrect: boolean;
  effectiveCorrect: boolean;
}

interface ExampleLookupSentenceProps {
  text: string;
  highlight?: string;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  onWordClick: LearnModeProps['onWordClick'];
}

/**
 * Clickable Chinese example sentence with subtle dotted underline on every Chinese token
 * so learners can immediately tap any word for dictionary lookup & personal notes.
 */
function ExampleLookupSentence({
  text,
  highlight,
  dict,
  vocabSet,
  pinyinMode,
  onWordClick,
}: ExampleLookupSentenceProps) {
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
    <span className="font-cn inline-flex flex-wrap items-end gap-y-1 leading-snug text-sm sm:text-[15px] text-slate-900 dark:text-slate-100">
      {chunks.map((chunk, cIdx) =>
        chunk.segments.map((seg, sIdx) => {
          const key = `${cIdx}-${sIdx}-${seg.text}`;
          if (!seg.isChinese || !seg.entry) {
            return (
              <span
                key={key}
                className={chunk.highlighted ? 'font-bold' : ''}
              >
                {seg.text}
              </span>
            );
          }

          const showRuby =
            seg.entry.pinyin &&
            (pinyinMode === 'all' ||
              (pinyinMode === 'vocab' && (seg.isNewVocab || chunk.highlighted)));

          return (
            <button
              key={key}
              type="button"
              onClick={(e) => handleClick(e, seg.text, seg.entry!)}
              title={`Tra từ: ${seg.text} (${seg.entry.pinyin || '...'})`}
              className={`group inline-flex flex-col items-center rounded px-0.5 transition-colors hover:bg-black/5 dark:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#2E7D32] cursor-pointer ${
                chunk.highlighted ? 'font-extrabold' : 'font-medium'
              }`}
            >
              {showRuby && (
                <span className="text-[10px] font-vn font-medium leading-none mb-0.5 select-none">
                  <TonePinyin pinyin={seg.entry.pinyin} colored={true} />
                </span>
              )}
              <span className="leading-tight underline decoration-dotted decoration-current/55 underline-offset-4 group-hover:decoration-solid">
                {seg.text}
              </span>
            </button>
          );
        })
      )}
    </span>
  );
}

export function LearnMode({
  deck,
  speechRate,
  bookmarkedSet,
  dict,
  vocabSet,
  pinyinMode,
  vocabNotes,
  vocabNoteMetaMap,
  isAdmin = false,
  onSaveNote,
  onWordClick,
  onToggleBookmark,
  onWordStudied,
  onWordWrong,
  onWordCorrect,
  onExit,
}: LearnModeProps) {
  const cardMap = useMemo(() => {
    const m = new Map<string, FlashcardItem>();
    for (const c of deck) m.set(c.hanzi, c);
    return m;
  }, [deck]);

  const [direction, setDirection] = useState<LearnDirection>('hanzi_to_vn');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  const [learnState, setLearnState] = useState<LearnSessionState>(() =>
    createLearnSessionState(deck)
  );
  const [inputVal, setInputVal] = useState('');
  const [feedback, setFeedback] = useState<LearnFeedbackState | null>(null);
  const [showExampleVn, setShowExampleVn] = useState(false);

  // Inline personal note editor (inside Wrong / Don't Know feedback state)
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [draftNote, setDraftNote] = useState('');
  const [draftTags, setDraftTags] = useState<AdminNoteTagId[]>([]);
  const [draftPinned, setDraftPinned] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const noteTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const deckKey = useMemo(() => deck.map((d) => d.hanzi).join('|'), [deck]);

  const resetSession = useCallback(() => {
    stopSpeaking();
    setLearnState(createLearnSessionState(deck));
    setInputVal('');
    setFeedback(null);
    setShowExampleVn(false);
    setIsEditingNote(false);
    setDraftNote('');
    setDraftTags([]);
    setDraftPinned(false);
  }, [deck]);

  useEffect(() => {
    resetSession();
  }, [deckKey, resetSession]);

  const activeHanzi = learnState.currentWord;
  const activeCard = activeHanzi ? cardMap.get(activeHanzi) : undefined;
  const savedNote = activeCard ? (vocabNotes[activeCard.hanzi] ?? '').trim() : '';
  const savedNoteMeta = activeCard ? vocabNoteMetaMap?.[activeCard.hanzi] : undefined;

  // Auto-pronounce & focus input when a new question card appears
  useEffect(() => {
    if (!activeCard) return;
    setShowExampleVn(false);
    setIsEditingNote(false);
    setDraftNote((vocabNotes[activeCard.hanzi] ?? '').trim());
    setDraftTags(vocabNoteMetaMap?.[activeCard.hanzi]?.tags ?? []);
    setDraftPinned(vocabNoteMetaMap?.[activeCard.hanzi]?.pinned === true);
    if (autoSpeak && direction === 'hanzi_to_vn') {
      speakChinese(activeCard.hanzi, speechRate);
    }
    inputRef.current?.focus();
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCard?.hanzi, learnState.answeredCount, autoSpeak, direction, speechRate]);

  // Focus textarea when opening inline personal note editor
  useEffect(() => {
    if (isEditingNote) {
      noteTextareaRef.current?.focus();
    }
  }, [isEditingNote]);

  const handleContinue = useCallback(() => {
    if (!feedback) return;
    stopSpeaking();
    if (activeCard) {
      onWordStudied?.(activeCard);
      if (feedback.effectiveCorrect) {
        onWordCorrect?.(activeCard);
      } else {
        onWordWrong?.(activeCard);
      }
    }
    setLearnState((prev) =>
      advanceLearnSessionState(prev, feedback.effectiveCorrect)
    );
    setInputVal('');
    setFeedback(null);
    setShowExampleVn(false);
    setIsEditingNote(false);
  }, [feedback, activeCard, onWordStudied, onWordCorrect, onWordWrong]);

  const handleToggleOverride = useCallback(() => {
    setFeedback((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        effectiveCorrect: !prev.effectiveCorrect,
      };
    });
  }, []);

  // Global keyboard shortcuts during feedback state: Enter = Tiếp tục, Tab = Ghi đè đúng/sai
  useEffect(() => {
    if (!feedback || isEditingNote || showSettings) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.tagName === 'TEXTAREA') return;

      if (e.key === 'Tab') {
        e.preventDefault();
        handleToggleOverride();
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        handleContinue();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [feedback, isEditingNote, showSettings, handleContinue, handleToggleOverride]);

  if (deck.length === 0) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 text-center space-y-3">
        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
          Chưa có từ vựng trong phạm vi này để bắt đầu chế độ Học.
        </p>
        <button
          type="button"
          onClick={onExit}
          className="px-4 py-2 rounded-xl bg-[#559E2D] text-white text-xs font-bold hover:bg-[#2E7D32] cursor-pointer"
        >
          ← Quay lại Flashcard
        </button>
      </div>
    );
  }

  const totalWords = learnState.allWords.length;
  const completedCount = learnState.masteredWords.length;
  const remainingWords = Math.max(0, totalWords - completedCount);
  const totalExpectedQuestions = getExpectedTotalQuestions(learnState);
  const currentQuestionNumber = activeCard
    ? Math.min(totalExpectedQuestions, learnState.answeredCount + 1)
    : learnState.answeredCount;

  const isFinished = !activeCard;
  const allSegments = getLearnSegmentProgress(
    learnState.answeredCount,
    totalExpectedQuestions,
    isFinished,
    LEARN_SEGMENT_SIZE
  );

  // If deck is huge (e.g. "Tất cả bài" > 12 segments), show a crisp 10-segment sliding window around current segment
  const MAX_VISIBLE_SEGMENTS = 12;
  const currentSegIdx = Math.max(
    0,
    allSegments.findIndex((s) => s.isCurrent)
  );
  const visibleSegments =
    allSegments.length <= MAX_VISIBLE_SEGMENTS
      ? allSegments
      : (() => {
          const half = 4;
          const start = Math.max(
            0,
            Math.min(allSegments.length - 10, currentSegIdx - half)
          );
          return allSegments.slice(start, start + 10);
        })();

  const renderProgressBar = () => (
    <div className="space-y-1">
      {allSegments.length > MAX_VISIBLE_SEGMENTS && (
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
          <span>
            Chặng {Math.min(allSegments.length, Math.floor(learnState.answeredCount / LEARN_SEGMENT_SIZE) + 1)} / {allSegments.length} (7 câu / chặng)
          </span>
          <span>
            {learnState.answeredCount} / {totalExpectedQuestions} câu
          </span>
        </div>
      )}
      <div className="flex items-center gap-3">
        <div
          data-testid="learn-progress-segments"
          className="flex-1 flex items-center gap-1.5"
          aria-label={`Tiến độ học: ${learnState.answeredCount} trên ${totalExpectedQuestions} câu hỏi, còn ${remainingWords} từ`}
        >
          {visibleSegments.map((seg) =>
            seg.isCompleted ? (
              <div
                key={seg.index}
                data-segment-index={seg.index}
                data-segment-state="completed"
                title={`Chặng ${seg.index + 1}: Hoàn thành 7/7 câu`}
                className="flex-1 h-2.5 rounded-full bg-[#559E2D] dark:bg-emerald-500 transition-colors duration-200"
              />
            ) : (
              <div
                key={seg.index}
                data-segment-index={seg.index}
                data-segment-state={seg.isCurrent ? 'current' : 'upcoming'}
                data-filled-slots={seg.filledSlots}
                title={`Chặng ${seg.index + 1}: ${seg.filledSlots}/${seg.totalSlots} câu`}
                className={`flex-1 grid grid-cols-7 gap-[2px] h-2.5 rounded-full overflow-hidden p-[1px] ${
                  seg.isCurrent
                    ? 'bg-slate-200/80 dark:bg-slate-700/70'
                    : 'bg-slate-200/60 dark:bg-slate-800/80'
                }`}
              >
                {Array.from({ length: seg.totalSlots }).map((_, slotIdx) => {
                  const isLit = slotIdx < seg.filledSlots;
                  return (
                    <span
                      key={slotIdx}
                      data-slot-lit={isLit ? 'true' : 'false'}
                      className={`h-full rounded-[2px] transition-colors duration-150 ${
                        isLit
                          ? 'bg-[#1B5E20] dark:bg-white shadow-[0_0_4px_rgba(255,255,255,0.35)]'
                          : 'bg-slate-300/65 dark:bg-slate-600/60'
                      }`}
                    />
                  );
                })}
              </div>
            )
          )}
        </div>
        <span
          data-testid="learn-remaining-words"
          className="text-xs font-extrabold text-slate-700 dark:text-slate-200 whitespace-nowrap tabular-nums"
        >
          Còn {remainingWords} từ
        </span>
      </div>
    </div>
  );

  // Completion Screen
  if (!activeCard) {
    const accuracy =
      learnState.answeredCount > 0
        ? Math.round((learnState.correctCount / learnState.answeredCount) * 100)
        : 100;

    return (
      <div className="max-w-xl mx-auto space-y-4">
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Thoát</span>
          </button>
          {renderProgressBar()}
        </div>

        <div
          data-testid="learn-complete-card"
          className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-7 sm:p-8 text-center space-y-5 shadow-sm"
        >
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E8F5E9] dark:bg-emerald-950/60 flex items-center justify-center text-[#2E7D32] dark:text-emerald-400">
            <GraduationCap className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-50">
              Chúc mừng! Bạn đã thuộc hoàn toàn {totalWords} / {totalWords} từ!
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Tất cả từ vựng đều đã vượt qua vòng kiểm tra và lặp lại thông minh không còn lỗi sai nào.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 px-3 py-3">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Độ chính xác
              </p>
              <p className="mt-1 text-xl font-black text-[#2E7D32] dark:text-emerald-400 tabular-nums">
                {accuracy}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 px-3 py-3">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Số câu đã làm
              </p>
              <p className="mt-1 text-xl font-black text-slate-900 dark:text-slate-50 tabular-nums">
                {learnState.answeredCount}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 px-3 py-3">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Từ đã thuộc
              </p>
              <p className="mt-1 text-xl font-black text-[#2E7D32] dark:text-emerald-400 tabular-nums">
                {completedCount}/{totalWords}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2.5 flex-wrap pt-1">
            <button
              type="button"
              onClick={resetSession}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#559E2D] text-white text-sm font-extrabold hover:bg-[#2E7D32] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Học lại vòng mới</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-sm font-bold hover:border-[#559E2D] cursor-pointer"
            >
              <span>Về Flashcard</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const wordProgress = learnState.progress[activeCard.hanzi] ?? {
    passedFirstRound: false,
    remainingStreak: 0,
    everWrong: false,
  };
  const isBookmarked = bookmarkedSet.has(activeCard.hanzi);
  const formattedPos = formatPartOfSpeech(activeCard.pos);

  const handleCheck = () => {
    if (!inputVal.trim() || feedback) return;
    const grade = gradeLearnAnswer(direction, inputVal, activeCard);
    setFeedback({
      status: grade.status,
      source: 'graded',
      initialCorrect: grade.isCorrect,
      effectiveCorrect: grade.isCorrect,
    });
    if (!grade.isCorrect) {
      speakChinese(activeCard.hanzi, speechRate);
    }
  };

  const handleDontKnow = () => {
    if (feedback) return;
    speakChinese(activeCard.hanzi, speechRate);
    setFeedback({
      status: 'wrong',
      source: 'dont_know',
      initialCorrect: false,
      effectiveCorrect: false,
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditingNote) return;
    if (feedback) {
      handleContinue();
    } else {
      handleCheck();
    }
  };

  const handleSaveInlineNote = () => {
    if (isAdmin) {
      onSaveNote(activeCard.hanzi, draftNote, {
        tags: draftTags,
        pinned: draftPinned,
      });
    } else {
      onSaveNote(activeCard.hanzi, draftNote);
    }
    setIsEditingNote(false);
  };

  const isOverridden =
    feedback !== null && feedback.effectiveCorrect !== feedback.initialCorrect;

  // Visual style classes for the 3 feedback states (Light + Dark mode tuned for high readability)
  const inputToneClass = !feedback
    ? 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-50 focus:border-[#559E2D]'
    : feedback.status === 'exact'
      ? 'answer-opt-correct'
      : feedback.status === 'partial'
        ? 'bg-amber-50 dark:bg-[#2E2110] border-amber-500 dark:border-amber-400 text-amber-950 dark:text-amber-100'
        : 'answer-opt-wrong';

  const feedbackBoxToneClass = !feedback
    ? ''
    : feedback.status === 'exact'
      ? 'bg-[#EDF7ED] dark:bg-[#10261A] border-[#559E2D]/70 dark:border-emerald-600/65'
      : feedback.status === 'partial'
        ? 'bg-amber-50/95 dark:bg-[#281E0F] border-amber-400/85 dark:border-amber-500/55'
        : 'bg-red-50/95 dark:bg-[#2F1317] border-red-300 dark:border-red-700/75';

  const fullAnswerText =
    direction === 'hanzi_to_vn'
      ? activeCard.meaning
      : `${activeCard.hanzi} (${activeCard.pinyin}) — ${activeCard.meaning}`;

  // Word mastery stage description on card header
  const wordStageText = !wordProgress.passedFirstRound
    ? 'Lượt đầu · Chưa kiểm tra'
    : wordProgress.remainingStreak === 1
      ? 'Ôn củng cố · Đúng thêm 1 lần để thuộc'
      : 'Ôn lặp lại · Cần đúng liên tiếp 2 lần';

  const filledMasteryPips = !wordProgress.passedFirstRound
    ? 0
    : wordProgress.remainingStreak === 1
      ? 1
      : 0;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Focused Mode Header */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onExit();
            }}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] hover:text-[#2E7D32] dark:hover:text-emerald-300 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Thoát</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSettings((v) => !v)}
              aria-expanded={showSettings}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                showSettings
                  ? 'bg-[#559E2D] border-[#559E2D] text-white'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Cài đặt</span>
            </button>

            {showSettings && (
              <div className="absolute right-0 top-11 z-30 w-72 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-800 dark:text-slate-100">
                    Chiều luyện gõ từ
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    aria-label="Đóng cài đặt Học"
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  {(
                    [
                      {
                        id: 'hanzi_to_vn',
                        label: 'Nhìn chữ Hán gõ nghĩa tiếng Việt',
                      },
                      {
                        id: 'vn_to_hanzi',
                        label: 'Nhìn nghĩa tiếng Việt gõ chữ Hán',
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setDirection(opt.id);
                        setInputVal('');
                        setFeedback(null);
                        setShowSettings(false);
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-xl border font-bold transition-colors cursor-pointer ${
                        direction === opt.id
                          ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Multi-Stage Progress Bar (7 mini-slots per stage) + Remaining Words */}
        {renderProgressBar()}
      </div>

      {/* Main Learn Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
        {/* Card Top Row: Mastery State + Auto-Speak, Audio, Star */}
        <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-700/80 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1" aria-hidden="true">
              {[0, 1].map((slot) => (
                <span
                  key={slot}
                  className={`w-4 h-1.5 rounded-full transition-colors ${
                    slot < filledMasteryPips
                      ? 'bg-[#559E2D] dark:bg-emerald-400'
                      : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              ))}
            </span>
            <span>{wordStageText}</span>
          </div>

          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoSpeak}
                onChange={(e) => setAutoSpeak(e.target.checked)}
                className="accent-[#559E2D] w-3.5 h-3.5 rounded cursor-pointer"
              />
              <span>Tự đọc</span>
            </label>

            <button
              type="button"
              onClick={() => speakChinese(activeCard.hanzi, speechRate)}
              aria-label={`Phát âm ${activeCard.hanzi}`}
              className="w-9 h-9 rounded-xl bg-[#FF8F00] text-white hover:bg-[#E65100] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(activeCard)}
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? 'Bỏ lưu khỏi sổ từ' : 'Lưu vào sổ từ'}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-amber-500'
                  : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-400 hover:border-amber-400 hover:text-amber-500'
              }`}
            >
              <Star className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Center Word Display + Input + 3-State Feedback + Stacked Buttons */}
        <div className="px-5 sm:px-8 py-6 sm:py-7 space-y-5">
          <div className="text-center space-y-2">
            {direction === 'hanzi_to_vn' ? (
              <>
                <div
                  data-testid="learn-prompt-hanzi"
                  className="font-cn text-5xl sm:text-6xl font-black text-slate-900 dark:text-slate-50 tracking-wide"
                >
                  {activeCard.hanzi}
                </div>
                <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                  <span className="text-[#2E7D32] dark:text-emerald-300">
                    {formattedPos}
                  </span>
                  <span className="mx-1.5 text-slate-400">-</span>
                  <TonePinyin pinyin={activeCard.pinyin} colored={true} />
                </p>
              </>
            ) : (
              <>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Gõ chữ Hán (hoặc Pinyin) tương ứng với nghĩa sau:
                </p>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50 leading-snug">
                  {activeCard.meaning}
                </div>
                <p className="text-xs font-bold text-[#2E7D32] dark:text-emerald-300">
                  {formattedPos}
                  {activeCard.hanViet ? ` · Hán-Việt: ${activeCard.hanViet}` : ''}
                </p>
              </>
            )}
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-3">
            {/* Answer Input with Right Status Icon */}
            <div className="relative">
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                readOnly={Boolean(feedback)}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder={
                  direction === 'hanzi_to_vn'
                    ? 'Nhập nghĩa tiếng Việt...'
                    : 'Nhập chữ Hán hoặc Pinyin...'
                }
                aria-label="Nhập câu trả lời của bạn"
                className={`w-full rounded-2xl border-2 px-4 py-3.5 text-base font-bold transition-colors focus:outline-none ${
                  feedback ? 'pr-12' : ''
                } ${direction === 'vn_to_hanzi' ? 'font-cn text-lg' : ''} ${inputToneClass}`}
              />

              {feedback && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center justify-center"
                >
                  {feedback.status === 'exact' ? (
                    <CheckCircle2 className="w-6 h-6 text-[#2E7D32] dark:text-emerald-400" />
                  ) : feedback.status === 'partial' ? (
                    <CheckCircle2 className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <XCircle className="w-6 h-6 text-[#D32F2F] dark:text-red-400" />
                  )}
                </span>
              )}
            </div>

            {/* 3-State Instant Answer Feedback Box */}
            {feedback && (
              <div
                data-testid="learn-feedback-box"
                data-feedback-status={feedback.status}
                data-effective-correct={feedback.effectiveCorrect ? 'true' : 'false'}
                className={`rounded-2xl border p-4 text-sm space-y-3 transition-colors ${feedbackBoxToneClass}`}
              >
                {/* Feedback Header */}
                {feedback.status === 'exact' && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-extrabold text-[#1B5E20] dark:text-emerald-300">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Chính xác!</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                      <span className="font-semibold text-slate-600 dark:text-slate-300">
                        Đáp án đầy đủ:{' '}
                      </span>
                      <strong className="font-extrabold">{fullAnswerText}</strong>
                    </p>
                  </div>
                )}

                {feedback.status === 'partial' && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-extrabold text-amber-800 dark:text-amber-300">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Câu trả lời của bạn đúng!</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                      <span className="font-semibold text-slate-600 dark:text-slate-300">
                        Đáp án đầy đủ:{' '}
                      </span>
                      <strong className="font-extrabold">{fullAnswerText}</strong>
                    </p>
                  </div>
                )}

                {feedback.status === 'wrong' && (
                  <div className="space-y-1">
                    <div className="flex items-start gap-2 text-[#991B1B] dark:text-red-200">
                      <XCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#D32F2F] dark:text-red-400" />
                      <p className="text-sm leading-snug">
                        <span className="font-extrabold">Đáp án đúng: </span>
                        <strong className="font-extrabold text-slate-900 dark:text-white">
                          {fullAnswerText}
                        </strong>
                      </p>
                    </div>
                  </div>
                )}

                {/* Example Sentence Row (all 3 states): Dotted-underline lookup + Speaker + 文A translate toggle */}
                {activeCard.exampleCn && (
                  <div className="pt-2 border-t border-black/10 dark:border-white/10 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-end flex-wrap gap-x-1.5 gap-y-1 min-w-0">
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300 shrink-0 pb-[2px]">
                          Ví dụ:
                        </span>
                        <ExampleLookupSentence
                          text={activeCard.exampleCn}
                          highlight={activeCard.hanzi}
                          dict={dict}
                          vocabSet={vocabSet}
                          pinyinMode={pinyinMode}
                          onWordClick={onWordClick}
                        />
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakChinese(activeCard.exampleCn!, speechRate)}
                          aria-label="Nghe câu ví dụ"
                          title="Nghe câu ví dụ"
                          className="w-8 h-8 rounded-lg border border-black/10 dark:border-white/15 bg-white/80 dark:bg-slate-900/55 text-slate-700 dark:text-slate-200 hover:border-[#559E2D] hover:text-[#2E7D32] dark:hover:text-emerald-300 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>

                        {activeCard.exampleVn && (
                          <button
                            type="button"
                            onClick={() => setShowExampleVn((v) => !v)}
                            aria-pressed={showExampleVn}
                            aria-label={
                              showExampleVn ? 'Ẩn dịch tiếng Việt ví dụ' : 'Xem dịch tiếng Việt ví dụ'
                            }
                            title="Bật/tắt dịch tiếng Việt"
                            className={`h-8 px-2 rounded-lg border text-xs font-extrabold transition-colors cursor-pointer ${
                              showExampleVn
                                ? 'bg-[#559E2D] border-[#2E7D32] text-white'
                                : 'border-black/10 dark:border-white/15 bg-white/80 dark:bg-slate-900/55 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
                            }`}
                          >
                            文A
                          </button>
                        )}
                      </div>
                    </div>

                    {showExampleVn && activeCard.exampleVn && (
                      <div
                        data-testid="learn-example-vn"
                        className="pl-1 text-xs text-slate-700 dark:text-slate-200 space-y-0.5 leading-relaxed"
                      >
                        {activeCard.examplePinyin && (
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {activeCard.examplePinyin}
                          </p>
                        )}
                        <p className="font-medium">{activeCard.exampleVn}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Personal Note Row — Shown right below Example on Wrong / Don't Know (State 3) */}
                {feedback.status === 'wrong' && (
                  <div
                    data-testid="learn-personal-note-section"
                    className="pt-2 border-t border-black/10 dark:border-white/10"
                  >
                    {isEditingNote ? (
                      <div className="space-y-2">
                        <label
                          htmlFor="learn-inline-note-textarea"
                          className="flex items-center justify-between gap-1.5 flex-wrap text-xs font-bold text-slate-800 dark:text-amber-200"
                        >
                          <span>📝 Ghi chú gợi nhớ cho “{activeCard.hanzi}”</span>
                          {isAdmin && (
                            <span
                              data-testid="admin-note-badge"
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-200/80 dark:bg-amber-900/70 text-amber-950 dark:text-amber-200 text-[10px] font-extrabold"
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
                            compact={true}
                          />
                        )}
                        <textarea
                          ref={noteTextareaRef}
                          id="learn-inline-note-textarea"
                          rows={2}
                          value={draftNote}
                          onChange={(e) => setDraftNote(e.target.value)}
                          placeholder="Nhập mẹo nhớ, câu chuyện chiết tự hoặc lưu ý của riêng bạn..."
                          className="w-full rounded-xl border border-red-300 dark:border-red-700/70 bg-white dark:bg-slate-900/80 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#559E2D]"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setDraftNote(savedNote);
                              setDraftTags(savedNoteMeta?.tags ?? []);
                              setDraftPinned(savedNoteMeta?.pinned === true);
                              setIsEditingNote(false);
                            }}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white/80 dark:bg-slate-900/60 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            Hủy
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveInlineNote}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#559E2D] text-white text-xs font-bold hover:bg-[#2E7D32] cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Lưu ghi chú</span>
                          </button>
                        </div>
                      </div>
                    ) : savedNote ? (
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs leading-relaxed text-slate-800 dark:text-amber-100 whitespace-pre-wrap break-words">
                            <span className="font-bold text-amber-800 dark:text-amber-300">
                              {isAdmin ? '🔒 Ghi chú riêng của Admin: ' : '📝 Ghi chú của bạn: '}
                            </span>
                            {savedNote}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setDraftNote(savedNote);
                              setDraftTags(savedNoteMeta?.tags ?? []);
                              setDraftPinned(savedNoteMeta?.pinned === true);
                              setIsEditingNote(true);
                            }}
                            className="shrink-0 text-[11px] font-bold text-[#991B1B] dark:text-red-300 hover:underline cursor-pointer"
                          >
                            Sửa
                          </button>
                        </div>
                        {isAdmin &&
                          (savedNoteMeta?.pinned || (savedNoteMeta?.tags?.length ?? 0) > 0) && (
                            <AdminNoteTagBadges
                              tags={savedNoteMeta?.tags}
                              pinned={savedNoteMeta?.pinned}
                              compact={true}
                            />
                          )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setDraftNote('');
                          setDraftTags([]);
                          setDraftPinned(false);
                          setIsEditingNote(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-dashed border-red-300 dark:border-red-500/50 bg-white/60 dark:bg-black/20 text-xs font-bold text-[#991B1B] dark:text-red-200 hover:border-red-500 hover:bg-white dark:hover:bg-black/35 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Thêm ghi chú gợi nhớ</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Override Status Notice (only visible if learner pressed Tab / clicked override) */}
                {isOverridden && (
                  <div
                    data-testid="learn-override-notice"
                    className={`pt-2 border-t border-black/10 dark:border-white/10 text-xs font-bold flex items-center gap-1.5 ${
                      feedback.effectiveCorrect
                        ? 'text-[#1B5E20] dark:text-emerald-300'
                        : 'text-[#991B1B] dark:text-red-300'
                    }`}
                  >
                    {feedback.effectiveCorrect ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Đã ghi đè: Câu này sẽ được tính là Đúng khi bấm Tiếp tục.</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>Đã ghi đè: Câu này sẽ được tính là Sai và lặp lại 2 lần sau đó.</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 2 Full-Width Vertically Stacked Buttons */}
            <div className="space-y-2.5 pt-1">
              {!feedback ? (
                <>
                  <button
                    type="submit"
                    disabled={!inputVal.trim()}
                    className="w-full min-h-[48px] rounded-2xl bg-[#559E2D] text-white text-sm font-extrabold hover:bg-[#2E7D32] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    Kiểm tra
                  </button>
                  <button
                    type="button"
                    onClick={handleDontKnow}
                    className="w-full min-h-[46px] rounded-2xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 text-sm font-bold hover:border-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors cursor-pointer"
                  >
                    Tôi không biết
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    data-learn-continue="true"
                    onClick={handleContinue}
                    className="w-full min-h-[48px] rounded-2xl bg-[#559E2D] text-white text-sm font-extrabold hover:bg-[#2E7D32] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Tiếp tục</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-black/15 text-[11px] font-bold font-mono">
                      Enter
                    </kbd>
                  </button>

                  <button
                    type="button"
                    data-testid="learn-override-btn"
                    onClick={handleToggleOverride}
                    className={`w-full min-h-[44px] rounded-2xl border text-xs sm:text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer ${
                      feedback.effectiveCorrect
                        ? 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-red-400 hover:text-[#C62828] dark:hover:text-red-300'
                        : 'border-emerald-400/70 dark:border-emerald-600/70 bg-white dark:bg-slate-900/70 text-[#2E7D32] dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                    }`}
                  >
                    <span>
                      {feedback.effectiveCorrect
                        ? 'Tôi trả lời sai'
                        : 'Tôi trả lời đúng'}
                    </span>
                    <kbd className="px-1.5 py-0.5 rounded border border-current/25 text-[11px] font-bold font-mono">
                      Tab
                    </kbd>
                  </button>
                </>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Bottom Stats Line */}
      <div
        data-testid="learn-bottom-stats"
        className="text-center text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums"
      >
        Đã hoàn thành:{' '}
        <strong className="text-[#2E7D32] dark:text-emerald-400">
          {completedCount} / {totalWords}
        </strong>
        <span className="mx-2" aria-hidden="true">
          ·
        </span>
        Câu hỏi:{' '}
        <strong>
          {currentQuestionNumber} / {totalExpectedQuestions}
        </strong>
      </div>
    </div>
  );
}
