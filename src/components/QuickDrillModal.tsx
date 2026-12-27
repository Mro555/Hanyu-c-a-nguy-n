import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Headphones,
  PenTool,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { LessonData } from '../types/lesson';
import {
  getAnswerBadgeClassName,
  getAnswerOptionClassName,
  resolveOptionFeedbackState,
} from '../utils/answerFeedback';
import { FlashcardItem } from '../utils/flashcardEngine';
import { hapticError, hapticSuccess } from '../utils/haptics';
import {
  buildQuickDrillSession,
  checkShortFillAnswer,
  QuickDrillOption,
  QuickDrillQuestion,
  QuickDrillSource,
  QuickDrillWord,
} from '../utils/quickDrillEngine';
import { speakChinese, stopSpeaking } from '../utils/speech';
import { WrongWordRecord } from '../utils/studyProgress';

export interface QuickDrillCompletionPayload {
  results: { word: QuickDrillWord; isCorrect: boolean }[];
  correctCount: number;
  totalCount: number;
  durationSec: number;
}

interface QuickDrillModalProps {
  isOpen: boolean;
  onClose: () => void;
  hsk3Lessons: Record<number, LessonData>;
  hsk4Lessons: Record<number, LessonData>;
  srsDueCards?: FlashcardItem[];
  wrongWords?: WrongWordRecord[];
  completedHsk3?: number[];
  completedHsk4?: number[];
  speechRate: number;
  onCompleteSession: (payload: QuickDrillCompletionPayload) => void;
}

const SOURCE_LABELS: Record<QuickDrillSource, { label: string; className: string }> = {
  srs_due: {
    label: 'SRS đến hạn',
    className:
      'bg-amber-100/90 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300/70 dark:border-amber-700/60',
  },
  wrong_word: {
    label: 'Từ hay sai',
    className:
      'bg-rose-100/90 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300/70 dark:border-rose-700/60',
  },
  completed_lesson: {
    label: 'Từ đã học',
    className:
      'bg-emerald-100/90 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300/70 dark:border-emerald-700/60',
  },
  curriculum_pool: {
    label: 'Ôn tổng hợp',
    className:
      'bg-sky-100/90 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border-sky-300/70 dark:border-sky-700/60',
  },
};

function formatDuration(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function QuickDrillModal({
  isOpen,
  onClose,
  hsk3Lessons,
  hsk4Lessons,
  srsDueCards,
  wrongWords,
  completedHsk3,
  completedHsk4,
  speechRate,
  onCompleteSession,
}: QuickDrillModalProps) {
  const [sessionSeed, setSessionSeed] = useState<number>(() => Date.now());
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [fillInput, setFillInput] = useState('');
  const [answered, setAnswered] = useState(false);
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState<boolean | null>(null);
  const [answersLog, setAnswersLog] = useState<{ word: QuickDrillWord; isCorrect: boolean }[]>([]);
  const [finished, setFinished] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const startTimeRef = useRef<number>(Date.now());
  const completionReportedRef = useRef(false);
  const fillInputRef = useRef<HTMLInputElement | null>(null);

  const session = useMemo(() => {
    if (!isOpen) return { questions: [] as QuickDrillQuestion[], sourceCounts: { srs_due: 0, wrong_word: 0, completed_lesson: 0, curriculum_pool: 0 } };
    return buildQuickDrillSession({
      hsk3Lessons,
      hsk4Lessons,
      srsDueCards,
      wrongWords,
      completedHsk3,
      completedHsk4,
      seed: sessionSeed,
    });
  }, [isOpen, sessionSeed, hsk3Lessons, hsk4Lessons, srsDueCards, wrongWords, completedHsk3, completedHsk4]);

  const questions = session.questions;
  const currentQuestion = questions[currentIdx];

  const resetSprint = useCallback((newSeed?: number) => {
    stopSpeaking();
    setSessionSeed(newSeed ?? Date.now());
    setCurrentIdx(0);
    setSelectedOptionId(null);
    setFillInput('');
    setAnswered(false);
    setLastAnswerCorrect(null);
    setAnswersLog([]);
    setFinished(false);
    setElapsedSec(0);
    startTimeRef.current = Date.now();
    completionReportedRef.current = false;
  }, []);

  // Start fresh when modal opens
  useEffect(() => {
    if (isOpen) {
      resetSprint(Date.now());
    } else {
      stopSpeaking();
    }
  }, [isOpen, resetSprint]);

  // Live elapsed timer
  useEffect(() => {
    if (!isOpen || finished) return;
    const interval = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isOpen, finished]);

  // Auto-speak listening questions when displayed
  useEffect(() => {
    if (!isOpen || finished || !currentQuestion) return;
    if (currentQuestion.type === 'listening_mc') {
      const timer = window.setTimeout(() => {
        speakChinese(currentQuestion.word.hanzi, speechRate);
      }, 140);
      return () => window.clearTimeout(timer);
    }
    if (currentQuestion.type === 'short_fill') {
      const timer = window.setTimeout(() => {
        fillInputRef.current?.focus();
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, finished, currentQuestion, speechRate]);

  const recordAnswer = useCallback(
    (isCorrect: boolean, chosenOptionId: string | null) => {
      if (!currentQuestion || answered) return;
      setSelectedOptionId(chosenOptionId);
      setAnswered(true);
      setLastAnswerCorrect(isCorrect);
      setAnswersLog((prev) => [...prev, { word: currentQuestion.word, isCorrect }]);

      if (isCorrect) {
        hapticSuccess();
      } else {
        hapticError();
      }

      // Always pronounce target word in zh-CN after answering
      speakChinese(currentQuestion.word.hanzi, speechRate);
    },
    [currentQuestion, answered, speechRate]
  );

  const handleOptionSelect = useCallback(
    (opt: QuickDrillOption) => {
      if (answered) return;
      if (currentQuestion?.type === 'short_fill') {
        setFillInput(opt.label);
      }
      recordAnswer(opt.isCorrect, opt.id);
    },
    [answered, currentQuestion?.type, recordAnswer]
  );

  const handleFillSubmit = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!currentQuestion || answered || !fillInput.trim()) return;
      const isCorrect = checkShortFillAnswer(
        fillInput,
        currentQuestion.word.hanzi,
        currentQuestion.word.pinyin
      );
      const matchedChip = currentQuestion.options.find(
        (o) => o.label === fillInput.trim() || (isCorrect && o.isCorrect)
      );
      recordAnswer(isCorrect, matchedChip?.id ?? null);
    },
    [currentQuestion, answered, fillInput, recordAnswer]
  );

  const handleNext = useCallback(() => {
    if (!answered) return;
    stopSpeaking();
    if (currentIdx + 1 >= questions.length) {
      const durationSec = Math.max(1, Math.floor((Date.now() - startTimeRef.current) / 1000));
      setElapsedSec(durationSec);
      setFinished(true);
      if (!completionReportedRef.current) {
        completionReportedRef.current = true;
        const correctCount = answersLog.filter((item) => item.isCorrect).length;
        onCompleteSession({
          results: answersLog,
          correctCount,
          totalCount: answersLog.length,
          durationSec,
        });
      }
      return;
    }

    setCurrentIdx((prev) => prev + 1);
    setSelectedOptionId(null);
    setFillInput('');
    setAnswered(false);
    setLastAnswerCorrect(null);
  }, [answered, currentIdx, questions.length, answersLog, onCompleteSession]);

  // Keyboard shortcuts: Esc to close, Enter to advance once answered
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Enter' && answered && !finished) {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, answered, finished, onClose, handleNext]);

  if (!isOpen) return null;

  const totalCount = questions.length;
  const progressPct =
    totalCount > 0
      ? Math.round((((finished ? totalCount : currentIdx + (answered ? 1 : 0)) / totalCount) * 100))
      : 0;
  const correctCount = answersLog.filter((a) => a.isCorrect).length;
  const accuracyPct =
    answersLog.length > 0 ? Math.round((correctCount / answersLog.length) * 100) : 0;
  const missedWords = answersLog.filter((a) => !a.isCorrect);

  return (
    <div
      data-testid="quick-drill-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Luyện nhanh 5 phút hôm nay"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-2.5 sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-3xl bg-[#FCFBF8] dark:bg-slate-900 border border-slate-200 dark:border-slate-700/90 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header + Progress */}
        <div className="px-4 sm:px-5 pt-3.5 pb-3 border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <Zap className="w-4 h-4 fill-current" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                  Luyện nhanh 5 phút hôm nay
                </h2>
                <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <span data-testid="quick-drill-progress-label">
                    {finished
                      ? `Hoàn thành ${totalCount}/${totalCount}`
                      : `Câu ${Math.min(currentIdx + 1, totalCount)}/${totalCount}`}
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDuration(elapsedSec)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng Luyện nhanh"
              className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-2.5 h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4">
          {finished ? (
            <div data-testid="quick-drill-summary" className="space-y-4">
              <div className="rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-amber-50 dark:from-emerald-950/40 dark:via-slate-900 dark:to-amber-950/30 border border-emerald-200/80 dark:border-emerald-800/60 p-5 text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-emerald-500 text-white flex items-center justify-center shadow-lg mb-3">
                  <Trophy className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Xuất sắc! Hoàn thành sprint 10 câu
                </h3>
                <p className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/80 dark:bg-emerald-900/50">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  +{answersLog.length} từ đã ghi nhận hôm nay · Giữ vững Streak
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl bg-white/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 p-2.5">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Điểm số
                    </div>
                    <div
                      data-testid="quick-drill-final-score"
                      className="text-lg font-extrabold text-emerald-700 dark:text-emerald-300"
                    >
                      {correctCount}/{answersLog.length}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 p-2.5">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Chính xác
                    </div>
                    <div className="text-lg font-extrabold text-amber-600 dark:text-amber-300">
                      {accuracyPct}%
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 p-2.5">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Thời gian
                    </div>
                    <div className="text-lg font-extrabold text-slate-800 dark:text-slate-100">
                      {formatDuration(elapsedSec)}
                    </div>
                  </div>
                </div>
              </div>

              {missedWords.length > 0 && (
                <div className="rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/60 dark:bg-rose-950/20 p-3.5">
                  <div className="text-xs font-extrabold text-rose-700 dark:text-rose-300 mb-2">
                    Từ cần ôn lại ({missedWords.length}) — đã tự động lưu vào Sổ từ hay sai:
                  </div>
                  <div className="space-y-1.5">
                    {missedWords.map(({ word }, idx) => (
                      <div
                        key={`${word.hanzi}-${idx}`}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-rose-200/60 dark:border-rose-900/50"
                      >
                        <div className="min-w-0">
                          <span className="font-chinese font-bold text-slate-900 dark:text-white mr-2">
                            {word.hanzi}
                          </span>
                          <span className="text-xs text-emerald-700 dark:text-emerald-300 mr-2">
                            {word.pinyin}
                          </span>
                          <span className="text-xs text-slate-600 dark:text-slate-300">
                            {word.meaning}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakChinese(word.hanzi, speechRate)}
                          aria-label={`Nghe ${word.hanzi}`}
                          className="p-1.5 rounded-lg text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 shrink-0"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => resetSprint(Date.now())}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Luyện thêm 10 câu
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition-colors"
                >
                  Quay lại Sảnh chờ
                </button>
              </div>
            </div>
          ) : currentQuestion ? (
            <div className="space-y-4">
              {/* Top question badges */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  {currentQuestion.type === 'meaning_mc' && (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Chọn nghĩa tiếng Việt đúng</span>
                    </>
                  )}
                  {currentQuestion.type === 'listening_mc' && (
                    <>
                      <Headphones className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                      <span>Nghe giọng AI chọn chữ Hán</span>
                    </>
                  )}
                  {currentQuestion.type === 'short_fill' && (
                    <>
                      <PenTool className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Điền từ thích hợp vào chỗ trống</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      SOURCE_LABELS[currentQuestion.word.source].className
                    }`}
                  >
                    {SOURCE_LABELS[currentQuestion.word.source].label}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    {currentQuestion.word.curriculum === 'hsk4' ? 'HSK 4' : 'HSK 3'} · Bài{' '}
                    {currentQuestion.word.lessonId}
                  </span>
                </div>
              </div>

              {/* Prompt Card */}
              <div className="rounded-2xl bg-white dark:bg-slate-800/70 border border-slate-200/90 dark:border-slate-700/80 p-4 sm:p-5 text-center shadow-xs">
                {currentQuestion.type === 'meaning_mc' && (
                  <div className="flex flex-col items-center gap-2">
                    <div className="font-chinese text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-wide">
                      {currentQuestion.word.hanzi}
                    </div>
                    <div className="flex items-center gap-2">
                      {answered && (
                        <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                          {currentQuestion.word.pinyin}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => speakChinese(currentQuestion.word.hanzi, speechRate)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200/70 dark:border-emerald-800/60"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Nghe phát âm
                      </button>
                    </div>
                  </div>
                )}

                {currentQuestion.type === 'listening_mc' && (
                  <div className="flex flex-col items-center gap-3 py-1">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => speakChinese(currentQuestion.word.hanzi, speechRate)}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-sm shadow-md transition-transform active:scale-95"
                      >
                        <Volume2 className="w-5 h-5" />
                        Nghe lại (zh-CN)
                      </button>
                      <button
                        type="button"
                        onClick={() => speakChinese(currentQuestion.word.hanzi, 0.72)}
                        className="inline-flex items-center gap-1.5 px-3 py-3 rounded-2xl bg-slate-100 dark:bg-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs"
                      >
                        0.75×
                      </button>
                    </div>
                    {answered ? (
                      <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        {currentQuestion.word.pinyin} · {currentQuestion.word.meaning}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Bấm nghe và chọn đúng chữ Hán bên dưới
                      </p>
                    )}
                  </div>
                )}

                {currentQuestion.type === 'short_fill' && (
                  <div className="space-y-2.5">
                    <div className="font-chinese text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-relaxed">
                      {answered ? (
                        <>
                          {currentQuestion.fillSentenceCn?.split('____')[0]}
                          <span className="inline-block px-2 py-0.5 mx-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-200 border border-emerald-400/70">
                            {currentQuestion.word.hanzi}
                          </span>
                          {currentQuestion.fillSentenceCn?.split('____')[1] ?? ''}
                        </>
                      ) : (
                        currentQuestion.fillSentenceCn
                      )}
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
                      Gợi ý: <span className="font-semibold">{currentQuestion.fillSentenceVn}</span>
                    </p>
                  </div>
                )}
              </div>

              {/* Options or Short Fill Input + Quick Chips */}
              {currentQuestion.type === 'short_fill' ? (
                <div className="space-y-3">
                  <form onSubmit={handleFillSubmit} className="flex gap-2">
                    <input
                      ref={fillInputRef}
                      data-testid="quick-drill-fill-input"
                      type="text"
                      value={fillInput}
                      disabled={answered}
                      onChange={(e) => setFillInput(e.target.value)}
                      placeholder="Gõ chữ Hán hoặc Pinyin không dấu..."
                      className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-70"
                    />
                    <button
                      type="submit"
                      disabled={answered || !fillInput.trim()}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm shrink-0 transition-colors"
                    >
                      Kiểm tra
                    </button>
                  </form>

                  <div>
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      Hoặc chạm nhanh chọn từ:
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {currentQuestion.options.map((opt, oIdx) => {
                        const state = resolveOptionFeedbackState({
                          revealed: answered,
                          isCorrectOption: opt.isCorrect,
                          isSelected: selectedOptionId === opt.id,
                        });
                        const optionClass = getAnswerOptionClassName(
                          state,
                          'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-emerald-400 dark:hover:border-emerald-500'
                        );
                        const badgeClass = getAnswerBadgeClassName(
                          state,
                          'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        );
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={answered}
                            data-testid={`quick-drill-option-${oIdx}`}
                            data-correct={opt.isCorrect ? 'true' : 'false'}
                            onClick={() => handleOptionSelect(opt)}
                            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border-2 text-left transition-all ${optionClass}`}
                          >
                            <span
                              className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${badgeClass}`}
                            >
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <span className="font-chinese text-lg font-bold truncate">
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className={
                    currentQuestion.type === 'listening_mc'
                      ? 'grid grid-cols-2 gap-2.5'
                      : 'grid grid-cols-1 gap-2'
                  }
                >
                  {currentQuestion.options.map((opt, oIdx) => {
                    const state = resolveOptionFeedbackState({
                      revealed: answered,
                      isCorrectOption: opt.isCorrect,
                      isSelected: selectedOptionId === opt.id,
                    });
                    const optionClass = getAnswerOptionClassName(
                      state,
                      'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-emerald-400 dark:hover:border-emerald-500'
                    );
                    const badgeClass = getAnswerBadgeClassName(
                      state,
                      'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    );

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={answered}
                        data-testid={`quick-drill-option-${oIdx}`}
                        data-correct={opt.isCorrect ? 'true' : 'false'}
                        onClick={() => handleOptionSelect(opt)}
                        className={`flex items-center gap-3 px-3.5 py-3 rounded-xl border-2 text-left transition-all ${optionClass}`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${badgeClass}`}
                        >
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div
                            className={
                              currentQuestion.type === 'listening_mc'
                                ? 'font-chinese text-xl font-bold'
                                : 'text-sm font-semibold leading-snug'
                            }
                          >
                            {opt.label}
                          </div>
                          {answered && opt.sublabel && (
                            <div className="text-[11px] opacity-85 mt-0.5">{opt.sublabel}</div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Answer feedback banner + Next button */}
              {answered && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                  <div className="flex items-start gap-2 min-w-0">
                    {lastAnswerCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 text-xs leading-relaxed">
                      <span
                        className={`font-extrabold mr-1.5 ${
                          lastAnswerCorrect
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {lastAnswerCorrect ? 'Chính xác!' : 'Chưa đúng:'}
                      </span>
                      <span className="font-chinese font-bold text-slate-900 dark:text-white mr-1.5">
                        {currentQuestion.word.hanzi}
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-300 mr-1.5">
                        ({currentQuestion.word.pinyin})
                      </span>
                      <span className="text-slate-600 dark:text-slate-300">
                        — {currentQuestion.word.meaning}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    data-testid="quick-drill-next-btn"
                    onClick={handleNext}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shrink-0 shadow-sm transition-colors"
                  >
                    <span>
                      {currentIdx + 1 >= totalCount ? 'Xem kết quả' : 'Câu tiếp theo'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="py-10 text-center text-sm text-slate-500">
              Không đủ dữ liệu từ vựng để tạo bài luyện nhanh.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
