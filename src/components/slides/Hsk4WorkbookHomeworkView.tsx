import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Headphones,
  PenTool,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LessonData } from '../../types/lesson';
import {
  countHomeworkProgress,
  createEmptyHomeworkResponses,
  gradeHomework,
  HomeworkChoiceKey,
  HomeworkGradeResult,
  HomeworkLessonProgress,
  HomeworkResponses,
} from '../../data/homework';
import { Hsk4WorkbookHomework } from '../../data/hsk4/homeworkData';
import {
  AiListeningController,
  AiListeningSpeaker,
  AiListeningSpeed,
  AiPlaybackState,
  INITIAL_AI_PLAYBACK_STATE,
  isAiSpeechAvailable,
} from '../../utils/aiListeningPlayer';
import { AiListeningPlayerBar } from './AiListeningPlayerBar';
import { VoiceWaveBars } from '../shared/VoiceWaveBars';
import { StickyReferenceSection } from '../shared/StickyReferenceSection';

type Hsk4HwTab = 'listening' | 'reading' | 'writing';

interface Hsk4WorkbookHomeworkViewProps {
  lesson: LessonData;
  homework: Hsk4WorkbookHomework;
  isMobileMode: boolean;
  savedProgress?: HomeworkLessonProgress | null;
  onSaveResult: (lessonId: number, grade: HomeworkGradeResult) => void;
}

function getSpeakerBadge(speaker: AiListeningSpeaker): {
  label: string;
  className: string;
} {
  if (speaker === 'A') {
    return {
      label: 'Người A',
      className:
        'bg-[#E8F5E9] text-[#1B5E20] border-[#8CC63F]/50 dark:bg-[#173527] dark:text-[#86EFAC] dark:border-[#4ADE80]/30',
    };
  }
  if (speaker === 'B') {
    return {
      label: 'Người B',
      className:
        'bg-[#E1F5FE] text-[#01579B] border-[#4FC3F7]/50 dark:bg-[#162C3D] dark:text-[#7DD3FC] dark:border-[#38BDF8]/30',
    };
  }
  return {
    label: 'Câu hỏi / Dẫn',
    className:
      'bg-[#FFF8E1] text-[#B45309] border-[#F59E0B]/45 dark:bg-[#2F2513] dark:text-[#FCD34D] dark:border-[#FBBF24]/35',
  };
}

function countChineseChars(text: string): number {
  const matches = text.match(/[\u4e00-\u9fff]/g);
  return matches ? matches.length : 0;
}

export const Hsk4WorkbookHomeworkView: React.FC<Hsk4WorkbookHomeworkViewProps> = ({
  lesson,
  homework,
  isMobileMode,
  savedProgress,
  onSaveResult,
}) => {
  const [activeTab, setActiveTab] = useState<Hsk4HwTab>('listening');
  const [responses, setResponses] = useState<HomeworkResponses>(() =>
    createEmptyHomeworkResponses()
  );
  const [submitted, setSubmitted] = useState(false);
  const [grade, setGrade] = useState<HomeworkGradeResult | null>(null);
  const [showScripts, setShowScripts] = useState(false);
  const [revealedSamples, setRevealedSamples] = useState<Record<string, boolean>>({});
  const [speed, setSpeed] = useState<AiListeningSpeed>(1.0);
  const [playbackState, setPlaybackState] = useState<AiPlaybackState>(
    INITIAL_AI_PLAYBACK_STATE
  );

  const controllerRef = useRef<AiListeningController | null>(null);
  const speechSupported = useMemo(() => isAiSpeechAvailable(), []);

  // Create controller once and guarantee clean cancellation on unmount
  useEffect(() => {
    const controller = new AiListeningController((nextState) => {
      setPlaybackState(nextState);
    });
    controllerRef.current = controller;
    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, []);

  // Sync speed changes to active controller
  useEffect(() => {
    controllerRef.current?.setRate(speed);
  }, [speed]);

  // Reset attempt state and stop speech cleanly whenever lesson changes
  useEffect(() => {
    controllerRef.current?.stop();
    setActiveTab('listening');
    setResponses(createEmptyHomeworkResponses());
    setSubmitted(false);
    setGrade(null);
    setShowScripts(false);
    setRevealedSamples({});
  }, [lesson.id, homework]);

  // Stop AI speech cleanly when switching away from the Listening tab
  useEffect(() => {
    if (activeTab !== 'listening') {
      controllerRef.current?.stop();
    }
  }, [activeTab]);

  const progress = useMemo(
    () => countHomeworkProgress(homework, responses),
    [homework, responses]
  );

  const listeningQueueItems = useMemo(
    () =>
      homework.listening.map((q) => ({
        id: q.id,
        script: q.script,
        questionAudio: q.questionAudio,
      })),
    [homework.listening]
  );

  const clearGradeOnEdit = () => {
    if (submitted) {
      setSubmitted(false);
      setGrade(null);
    }
  };

  const handleSelectListening = (qId: string, key: HomeworkChoiceKey) => {
    clearGradeOnEdit();
    setResponses((prev) => ({
      ...prev,
      hsk4Listening: { ...prev.hsk4Listening, [qId]: key },
    }));
  };

  const handleSelectReading = (qId: string, key: HomeworkChoiceKey) => {
    clearGradeOnEdit();
    setResponses((prev) => ({
      ...prev,
      hsk4Reading: { ...prev.hsk4Reading, [qId]: key },
    }));
  };

  const handleChangeWriting = (qId: string, val: string) => {
    setResponses((prev) => ({
      ...prev,
      hsk4Writing: { ...prev.hsk4Writing, [qId]: val },
    }));
  };

  const handleSubmit = () => {
    controllerRef.current?.stop();
    const res = gradeHomework(homework, responses);
    setSubmitted(true);
    setGrade(res);
    onSaveResult(lesson.id, res);
  };

  const handleReset = () => {
    controllerRef.current?.stop();
    setResponses(createEmptyHomeworkResponses());
    setSubmitted(false);
    setGrade(null);
    setShowScripts(false);
    setRevealedSamples({});
  };

  const handlePlayAll = () => {
    controllerRef.current?.setRate(speed);
    controllerRef.current?.playAll(listeningQueueItems);
  };

  const handlePlaySingleQuestion = (idx: number) => {
    const item = listeningQueueItems[idx];
    if (!item) return;
    // If clicking the currently playing single question, stop it; otherwise switch cleanly
    if (
      playbackState.status === 'playing' &&
      playbackState.mode === 'single' &&
      playbackState.activeQuestionId === item.id
    ) {
      controllerRef.current?.stop();
      return;
    }
    controllerRef.current?.setRate(speed);
    controllerRef.current?.playSingleQuestion(idx, item);
  };

  const scriptsVisible = showScripts || submitted;

  return (
    <div
      data-testid="homework-slide"
      data-homework-kind="hsk4_workbook"
      className="w-full h-full flex flex-col overflow-hidden bg-white dark:bg-[#141C24]"
    >
      {/* Top Header Strip (pr-14/16 clears top-right badge) */}
      <div
        data-no-slide-scale="true"
        className={`shrink-0 border-b border-slate-200/90 dark:border-slate-700/80 bg-[#FAFDF9] dark:bg-[#18212C] ${
          isMobileMode ? 'px-3 pt-2.5 pb-2 pr-14' : 'px-5 pt-2.5 pb-2 pr-16'
        }`}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2 flex-wrap">
              <h2 className="font-kaiti text-lg sm:text-xl font-black text-[#D32F2F] dark:text-[#F87171] leading-tight">
                课后作业
              </h2>
              <span className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100">
                HSK 4 · Bài {lesson.id}
              </span>
              <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400">
                · {lesson.titleVn}
              </span>
            </div>
          </div>

          {savedProgress && (
            <div
              data-testid="homework-saved-badge"
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#2E7D32] dark:text-[#86EFAC] tabular-nums whitespace-nowrap shrink-0 mr-1"
            >
              <Award className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FCD34D] shrink-0" />
              <span>
                Cao nhất {savedProgress.bestCorrect}/{savedProgress.total} (
                {savedProgress.bestPercentage}%)
              </span>
            </div>
          )}
        </div>

        {/* 3-Tab Segmented Switcher (一、听力 | 二、阅读 | 三、书写) */}
        <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
          <div
            role="tablist"
            aria-label="Chọn kỹ năng Bài tập về nhà HSK 4"
            className="grid grid-cols-3 w-full sm:w-auto sm:inline-flex items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 gap-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'listening'}
              data-testid="hsk4-hw-tab-listening"
              onClick={() => setActiveTab('listening')}
              className={`min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'listening'
                  ? 'bg-[#559E2D] text-white shadow-2xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Headphones className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">一、听力 Nghe AI</span>
              <span className="tabular-nums opacity-85 shrink-0">
                ({progress.listeningAnswered}/{progress.listeningTotal})
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reading'}
              data-testid="hsk4-hw-tab-reading"
              onClick={() => setActiveTab('reading')}
              className={`min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'reading'
                  ? 'bg-[#559E2D] text-white shadow-2xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpenCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">二、阅读 Đọc hiểu</span>
              <span className="tabular-nums opacity-85 shrink-0">
                ({progress.readingAnswered}/{progress.readingTotal})
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'writing'}
              data-testid="hsk4-hw-tab-writing"
              onClick={() => setActiveTab('writing')}
              className={`min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'writing'
                  ? 'bg-[#559E2D] text-white shadow-2xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <PenTool className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">三、书写 Viết</span>
              <span className="tabular-nums opacity-85 shrink-0">
                ({progress.writingAnswered}/{progress.writingTotal})
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Scrollable Content Area */}
      <div
        className={`flex-1 min-h-0 overflow-y-auto slide-scroll ${
          isMobileMode ? 'px-3.5 py-3 space-y-3.5' : 'px-5 py-3.5 space-y-4'
        }`}
      >
        {/* ================= TAB 1: 一、听力 (AI LISTENING) ================= */}
        {activeTab === 'listening' && (
          <StickyReferenceSection
            reference={
              <AiListeningPlayerBar
                lessonId={lesson.id}
                totalQuestions={homework.listening.length}
                playbackState={playbackState}
                speed={speed}
                showScripts={scriptsVisible}
                isSpeechSupported={speechSupported}
                isMobileMode={isMobileMode}
                onPlayAll={handlePlayAll}
                onPause={() => controllerRef.current?.pause()}
                onResume={() => controllerRef.current?.resume()}
                onStop={() => controllerRef.current?.stop()}
                onSpeedChange={setSpeed}
                onToggleScripts={() => setShowScripts((prev) => !prev)}
              />
            }
          >
            <section aria-label="Phần Nghe hiểu bằng giọng AI" className="space-y-3 pb-2">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#2E7D32] dark:text-[#86EFAC]">
                  一、听力 · Nghe đoạn thoại/đoạn văn và chọn đáp án đúng (A / B / C / D)
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                  {homework.listening.length} câu
                </span>
              </div>

              <div className="space-y-3">
                {homework.listening.map((q, idx) => {
                  const picked = responses.hsk4Listening[q.id];
                  const itemGrade = grade?.itemResults[q.id];
                  const isCorrect = submitted && itemGrade?.correct;
                  const isWrong = submitted && !itemGrade?.correct;
                  const isActiveSpeaking =
                    playbackState.status === 'playing' &&
                    playbackState.activeQuestionId === q.id;
                  const isPausedHere =
                    playbackState.status === 'paused' &&
                    playbackState.activeQuestionId === q.id;

                  return (
                    <article
                      key={q.id}
                      data-testid={`hsk4-listen-card-${q.num}`}
                      data-speaking={isActiveSpeaking ? 'true' : 'false'}
                      className={`rounded-2xl border p-3.5 transition-all ${
                        isActiveSpeaking
                          ? 'bg-[#F4FBF1] border-[#559E2D] ring-2 ring-[#8CC63F]/40 dark:bg-[#162C22] dark:border-[#4ADE80]'
                          : isCorrect
                            ? 'bg-[#E8F5E9] border-[#559E2D] dark:bg-[#173527] dark:border-[#4ADE80]/60'
                            : isWrong
                              ? 'bg-red-50 border-[#D32F2F] dark:bg-[#351B22] dark:border-[#F87171]/60'
                              : isPausedHere
                                ? 'bg-[#FFFDF5] border-[#F59E0B]/70 dark:bg-[#272114] dark:border-[#FBBF24]/50'
                                : 'bg-white border-slate-200/90 dark:bg-[#1E293B] dark:border-slate-700/80'
                      }`}
                    >
                      {/* Card Top Bar: Question Badge + Audio Prompt Label + Per-question Listen Button */}
                      <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            data-no-slide-scale="true"
                            className={`shrink-0 w-7 h-7 rounded-full text-xs font-extrabold flex items-center justify-center tabular-nums ${
                              isActiveSpeaking
                                ? 'bg-[#2E7D32] text-white'
                                : 'bg-[#559E2D] text-white'
                            }`}
                          >
                            {q.num}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100">
                              Câu {q.num} · Nghe hội thoại & chọn A / B / C / D
                            </p>
                            {scriptsVisible && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {q.questionCn} — {q.questionVn}
                              </p>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={!speechSupported}
                          onClick={() => handlePlaySingleQuestion(idx)}
                          data-testid={`hsk4-listen-play-${q.num}`}
                          data-no-slide-scale="true"
                          data-voice-aura={isActiveSpeaking ? 'true' : 'false'}
                          aria-label={`Nghe câu ${q.num}`}
                          className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border text-xs font-bold transition-all active:scale-95 disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0 ${
                            isActiveSpeaking
                              ? 'voice-aura-active bg-[#2E7D32] border-[#1B5E20] text-white shadow-xs'
                              : 'bg-[#F3FAF0] border-[#8CC63F]/70 text-[#1B5E20] hover:bg-[#559E2D] hover:text-white hover:border-[#559E2D] dark:bg-[#173024] dark:border-[#4ADE80]/40 dark:text-[#86EFAC] dark:hover:bg-[#2E7D32] dark:hover:text-white'
                          }`}
                        >
                          <Volume2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isActiveSpeaking ? 'animate-pulse' : ''
                            }`}
                          />
                          <span>{isActiveSpeaking ? 'Đang đọc…' : 'Nghe câu này'}</span>
                          {isActiveSpeaking && <VoiceWaveBars tone="white" className="ml-0.5" />}
                        </button>
                      </div>

                      {/* Collapsible Script Box (听力原文) */}
                      {scriptsVisible && (
                        <div
                          data-testid={`hsk4-listen-script-${q.num}`}
                          className="mb-3 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-900/65 p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#0277BD] dark:text-[#7DD3FC]">
                              听力原文 · Lời thoại & Dịch nghĩa
                            </span>
                            {submitted && !showScripts && (
                              <span className="text-[10px] font-bold text-[#2E7D32] dark:text-[#86EFAC]">
                                Tự động mở sau khi nộp bài
                              </span>
                            )}
                          </div>

                          <div className="space-y-1.5">
                            {q.script.map((line, lineIdx) => {
                              const badge = getSpeakerBadge(line.speaker);
                              const isCurrentLine =
                                isActiveSpeaking &&
                                playbackState.activeLineIndex === lineIdx;
                              return (
                                <div
                                  key={`${q.id}-line-${lineIdx}`}
                                  data-voice-aura={isCurrentLine ? 'true' : 'false'}
                                  className={`rounded-lg px-2.5 py-1.5 transition-all ${
                                    isCurrentLine
                                      ? 'voice-aura-active bg-[#E8F5E9] dark:bg-[#193B2A] ring-1 ring-[#559E2D]/50'
                                      : 'bg-white/75 dark:bg-slate-800/60'
                                  }`}
                                >
                                  <div className="flex items-start gap-2">
                                    <span
                                      data-no-slide-scale="true"
                                      className={`mt-0.5 shrink-0 inline-flex items-center px-1.5 py-0.5 rounded-md border text-[10px] font-extrabold whitespace-nowrap ${badge.className}`}
                                    >
                                      {badge.label}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                      <p className="font-cn text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                                        {line.text}
                                      </p>
                                      {line.pinyin && (
                                        <p className="text-[11px] font-medium text-[#0277BD] dark:text-[#7DD3FC] mt-0.5">
                                          {line.pinyin}
                                        </p>
                                      )}
                                      {line.translation && (
                                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                                          {line.translation}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* 4 Answer Options (A / B / C / D) */}
                      <div
                        className={`grid gap-2 ${
                          isMobileMode ? 'grid-cols-1' : 'grid-cols-2'
                        }`}
                      >
                        {q.options.map((opt) => {
                          const isSelected = picked === opt.key;
                          const isOptCorrect = submitted && opt.key === q.correctKey;
                          const isOptWrongPick =
                            submitted && isSelected && opt.key !== q.correctKey;

                          return (
                            <button
                              key={opt.key}
                              type="button"
                              aria-pressed={isSelected}
                              data-testid={`hsk4-listen-${q.num}-${opt.key}`}
                              onClick={() => handleSelectListening(q.id, opt.key)}
                              className={`text-left rounded-xl border px-3 py-2 transition-colors cursor-pointer flex items-start gap-2.5 ${
                                isOptCorrect
                                  ? 'answer-opt-correct'
                                  : isOptWrongPick
                                    ? 'answer-opt-wrong'
                                    : isSelected
                                      ? 'bg-[#FFF8E1] border-[#F59E0B] text-slate-900 dark:bg-[#2F2513] dark:border-[#FBBF24] dark:text-slate-100'
                                      : 'bg-slate-50/75 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#559E2D]'
                              }`}
                            >
                              <span
                                data-no-slide-scale="true"
                                className={`shrink-0 w-6 h-6 rounded-lg text-xs font-extrabold flex items-center justify-center mt-0.5 ${
                                  isOptCorrect
                                    ? 'answer-opt-correct-badge'
                                    : isOptWrongPick
                                      ? 'answer-opt-wrong-badge'
                                      : isSelected
                                        ? 'bg-[#D97706] text-white'
                                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600'
                                }`}
                              >
                                {opt.key}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="font-cn text-sm sm:text-base font-bold leading-snug">
                                  {opt.cn}
                                </p>
                                {scriptsVisible && opt.pinyin && (
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                    {opt.pinyin}
                                    {opt.vn ? ` · ${opt.vn}` : ''}
                                  </p>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Graded Explanation */}
                      {submitted && (
                        <div
                          data-no-slide-scale="true"
                          className={`mt-2.5 pt-2.5 border-t text-xs flex items-start gap-1.5 ${
                            isCorrect
                              ? 'border-[#8CC63F]/45 text-[#2E7D32] dark:text-[#86EFAC]'
                              : 'border-red-200 dark:border-red-900/60 text-[#C62828] dark:text-[#FCA5A5]'
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          )}
                          <span>
                            <strong>
                              {isCorrect
                                ? 'Chính xác'
                                : `Chưa đúng (Đáp án chuẩn: ${q.correctKey})`}
                              :
                            </strong>{' '}
                            {q.explanationVn}
                          </span>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          </StickyReferenceSection>
        )}

        {/* ================= TAB 2: 二、阅读 (READING MCQ FILL-IN-BLANK) ================= */}
        {activeTab === 'reading' && (
          <section aria-label="Phần Đọc hiểu chọn từ thích hợp" className="space-y-3 pb-2">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#2E7D32] dark:text-[#86EFAC]">
                二、阅读 · Chọn từ/câu thích hợp điền vào chỗ trống (选词填空 · 完成短文)
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                {homework.reading.length} câu
              </span>
            </div>

            {(() => {
              const readingList = (
                <div className="space-y-3">
              {homework.reading.map((q) => {
                const picked = responses.hsk4Reading[q.id];
                const pickedOpt = q.options.find((o) => o.key === picked);
                const itemGrade = grade?.itemResults[q.id];
                const isCorrect = submitted && itemGrade?.correct;
                const isWrong = submitted && !itemGrade?.correct;

                return (
                  <article
                    key={q.id}
                    data-testid={`hsk4-read-card-${q.num}`}
                    className={`rounded-2xl border p-3.5 transition-colors ${
                      isCorrect
                        ? 'bg-[#E8F5E9] border-[#559E2D] dark:bg-[#173527] dark:border-[#4ADE80]/60'
                        : isWrong
                          ? 'bg-red-50 border-[#D32F2F] dark:bg-[#351B22] dark:border-[#F87171]/60'
                          : 'bg-white border-slate-200/90 dark:bg-[#1E293B] dark:border-slate-700/80'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 mb-3">
                      <span
                        data-no-slide-scale="true"
                        className="mt-0.5 shrink-0 w-7 h-7 rounded-full bg-[#0277BD] text-white text-xs font-extrabold flex items-center justify-center tabular-nums"
                      >
                        {q.num}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-cn text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                          <span>{q.before}</span>
                          <span
                            className={`inline-flex items-center justify-center min-w-[64px] mx-1 px-2.5 py-0.5 rounded-lg border-b-2 font-extrabold align-baseline ${
                              isCorrect
                                ? 'answer-opt-correct'
                                : isWrong
                                  ? 'answer-opt-wrong'
                                  : pickedOpt
                                    ? 'bg-[#FFF8E1] border-[#F59E0B] text-slate-900 dark:bg-[#3A2D15] dark:text-[#FDE68A]'
                                    : 'bg-slate-100 border-slate-400 text-slate-400 dark:bg-slate-800 dark:border-slate-500'
                            }`}
                          >
                            {pickedOpt ? pickedOpt.cn : '____'}
                          </span>
                          <span>{q.after}</span>
                        </p>
                        {submitted && (
                          <div className="mt-1 space-y-0.5">
                            <p className="text-xs text-[#0277BD] dark:text-[#7DD3FC]">
                              {q.pinyin}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                              {q.vn}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {(() => {
                      const hasLongOptions = q.options.some((o) => o.cn.length > 5);
                      const optGridClass = hasLongOptions
                        ? isMobileMode
                          ? 'grid-cols-1'
                          : 'grid-cols-1 sm:grid-cols-2'
                        : isMobileMode
                          ? 'grid-cols-2'
                          : 'grid-cols-2 md:grid-cols-4';
                      return (
                    <div className={`grid gap-2 ${optGridClass}`}>
                      {q.options.map((opt) => {
                        const isSelected = picked === opt.key;
                        const isOptCorrect = submitted && opt.key === q.correctKey;
                        const isOptWrongPick =
                          submitted && isSelected && opt.key !== q.correctKey;

                        return (
                          <button
                            key={opt.key}
                            type="button"
                            aria-pressed={isSelected}
                            data-testid={`hsk4-read-${q.num}-${opt.key}`}
                            onClick={() => handleSelectReading(q.id, opt.key)}
                            className={`text-left rounded-xl border px-3 py-2 transition-colors cursor-pointer flex items-center gap-2 ${
                              isOptCorrect
                                ? 'answer-opt-correct'
                                : isOptWrongPick
                                  ? 'answer-opt-wrong'
                                  : isSelected
                                    ? 'bg-[#FFF8E1] border-[#F59E0B] text-slate-900 dark:bg-[#2F2513] dark:border-[#FBBF24] dark:text-slate-100'
                                    : 'bg-slate-50/75 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#559E2D]'
                            }`}
                          >
                            <span
                              data-no-slide-scale="true"
                              className={`shrink-0 w-5 h-5 rounded-md text-xs font-extrabold flex items-center justify-center ${
                                isOptCorrect
                                  ? 'answer-opt-correct-badge'
                                  : isOptWrongPick
                                    ? 'answer-opt-wrong-badge'
                                    : isSelected
                                      ? 'bg-[#D97706] text-white'
                                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600'
                              }`}
                            >
                              {opt.key}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="font-cn text-sm sm:text-base font-bold leading-snug">
                                {opt.cn}
                              </p>
                              {submitted && opt.pinyin && (
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                  {opt.pinyin}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                      );
                    })()}

                    {submitted && (
                      <div
                        data-no-slide-scale="true"
                        className={`mt-2.5 pt-2.5 border-t text-xs flex items-start gap-1.5 ${
                          isCorrect
                            ? 'border-[#8CC63F]/45 text-[#2E7D32] dark:text-[#86EFAC]'
                            : 'border-red-200 dark:border-red-900/60 text-[#C62828] dark:text-[#FCA5A5]'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        )}
                        <span>
                          <strong>
                            {isCorrect
                              ? 'Chính xác'
                              : `Chưa đúng (Đáp án chuẩn: ${q.correctKey})`}
                            :
                          </strong>{' '}
                          {q.explanationVn}
                        </span>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
              );

              if (!homework.readingReference) return readingList;
              const refBox = homework.readingReference;
              return (
                <StickyReferenceSection
                  reference={
                    <div
                      data-testid="hsk4-reading-sticky-ref"
                      className="rounded-xl border border-[#81D4FA] dark:border-sky-700/70 bg-[#E1F5FE]/95 dark:bg-[#132638]/95 p-2.5 sm:p-3 shadow-2xs space-y-1.5 sm:space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-[#01579B] dark:text-[#7DD3FC] font-cn">
                          {refBox.titleCn}
                        </span>
                        <span className="hidden sm:inline text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          {refBox.titleVn}
                        </span>
                      </div>
                      <p className="font-cn text-xs sm:text-sm leading-relaxed text-slate-900 dark:text-slate-100 bg-white/80 dark:bg-slate-900/60 rounded-lg px-2.5 py-1.5 sm:py-2 border border-sky-200/80 dark:border-sky-800/60 max-h-20 sm:max-h-28 overflow-y-auto slide-scroll">
                        {refBox.passageCn}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-1.5">
                        {refBox.options.map((opt) => (
                          <div
                            key={opt.key}
                            className="flex items-center gap-1.5 rounded-lg bg-white/90 dark:bg-slate-900/70 border border-sky-200/80 dark:border-sky-800/60 px-2 py-1 text-xs"
                          >
                            <span className="shrink-0 w-5 h-5 rounded-md bg-[#0277BD] text-white font-extrabold text-[11px] flex items-center justify-center">
                              {opt.key}
                            </span>
                            <span className="font-cn font-bold text-slate-900 dark:text-slate-100 truncate">
                              {opt.cn}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  }
                >
                  {readingList}
                </StickyReferenceSection>
              );
            })()}
          </section>
        )}

        {/* ================= TAB 3: 三、书写 (WRITING SENTENCES & SHORT PARAGRAPH) ================= */}
        {activeTab === 'writing' && (
          <section aria-label="Phần Viết câu và đoạn văn ngắn" className="space-y-3 pb-2">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#2E7D32] dark:text-[#86EFAC]">
                三、书写 · Đặt câu & Viết đoạn ngắn vận dụng kiến thức bài học
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                {homework.writing.length} bài
              </span>
            </div>

            <div className="space-y-3">
              {homework.writing.map((item) => {
                const draft = responses.hsk4Writing[item.id] ?? '';
                const hanziCount = countChineseChars(draft);
                const isRevealed = Boolean(revealedSamples[item.id]) || submitted;

                return (
                  <article
                    key={item.id}
                    data-testid={`hsk4-write-card-${item.num}`}
                    className="rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#1E293B] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <span
                          data-no-slide-scale="true"
                          className="mt-0.5 shrink-0 w-7 h-7 rounded-full bg-[#D97706] text-white text-xs font-extrabold flex items-center justify-center tabular-nums"
                        >
                          {item.num}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100">
                              {item.titleVn}
                            </h4>
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#FFF8E1] dark:bg-[#2F2513] border border-[#F59E0B]/45 font-cn text-xs font-extrabold text-[#B45309] dark:text-[#FCD34D]">
                              {item.keywordCn}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                            {item.instructionVn}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        data-no-slide-scale="true"
                        data-testid={`hsk4-write-sample-toggle-${item.num}`}
                        onClick={() =>
                          setRevealedSamples((prev) => ({
                            ...prev,
                            [item.id]: !prev[item.id],
                          }))
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {isRevealed ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                        <span>{isRevealed ? 'Ẩn gợi ý' : 'Xem gợi ý mẫu'}</span>
                      </button>
                    </div>

                    {item.checklistVn && item.checklistVn.length > 0 && (
                      <ul className="text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50/90 dark:bg-slate-900/50 rounded-xl px-3 py-2 space-y-1 border border-slate-200/70 dark:border-slate-700/70">
                        {item.checklistVn.map((tip, tipIdx) => (
                          <li key={tipIdx} className="flex items-start gap-1.5">
                            <span className="text-[#559E2D] font-bold">•</span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div>
                      <textarea
                        rows={item.promptKind === 'paragraph' ? 5 : 2}
                        value={draft}
                        onChange={(e) => handleChangeWriting(item.id, e.target.value)}
                        data-testid={`hsk4-write-input-${item.num}`}
                        aria-label={`Ô viết bài ${item.num}: ${item.titleVn}`}
                        placeholder={
                          item.promptKind === 'paragraph'
                            ? 'Nhập đoạn văn tiếng Trung của bạn tại đây (mục tiêu khoảng 120 chữ Hán)...'
                            : `Nhập câu tiếng Trung sử dụng “${item.keywordCn}”...`
                        }
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50/70 dark:bg-slate-900/70 px-3 py-2 font-cn text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#559E2D]/50 focus:border-[#559E2D]"
                      />
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        <span>Tự chấm đối chiếu với gợi ý mẫu sau khi viết xong</span>
                        <span
                          className={
                            item.targetChars && hanziCount >= item.targetChars - 20
                              ? 'font-bold text-[#2E7D32] dark:text-[#86EFAC]'
                              : ''
                          }
                        >
                          {hanziCount} chữ Hán
                          {item.targetChars ? ` / ~${item.targetChars} chữ` : ''}
                        </span>
                      </div>
                    </div>

                    {isRevealed && (
                      <div
                        data-testid={`hsk4-write-sample-${item.num}`}
                        className="rounded-xl border border-[#8CC63F]/50 bg-[#F7FBF4] dark:bg-[#172C22] dark:border-[#4ADE80]/35 p-3 space-y-1"
                      >
                        <p className="text-[11px] font-extrabold text-[#2E7D32] dark:text-[#86EFAC]">
                          Gợi ý tham khảo:
                        </p>
                        <p className="font-cn text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                          {item.sampleCn}
                        </p>
                        <p className="text-xs text-[#0277BD] dark:text-[#7DD3FC]">
                          {item.samplePinyin}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {item.sampleVn}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Bottom Sticky Action & Grading Bar */}
      <div
        data-no-slide-scale="true"
        className={`shrink-0 border-t border-slate-200/90 dark:border-slate-700/80 bg-[#FAFDF9] dark:bg-[#18212C] flex items-center justify-between gap-2 flex-wrap ${
          isMobileMode ? 'px-3 py-2' : 'px-5 py-2.5'
        }`}
      >
        <div className="flex items-center gap-2.5 flex-wrap text-xs">
          {submitted && grade ? (
            <div
              data-testid="hsk4-hw-grade-summary"
              className="flex items-center gap-2 flex-wrap font-bold"
            >
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E8F5E9] text-[#1B5E20] dark:bg-[#173527] dark:text-[#86EFAC] tabular-nums">
                <Award className="w-3.5 h-3.5" />
                Điểm trắc nghiệm: {grade.correct}/{grade.total} ({grade.percentage}%)
              </span>
              <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                Nghe {grade.listeningCorrect}/{grade.listeningTotal} · Đọc{' '}
                {grade.readingCorrect}/{grade.readingTotal}
              </span>
            </div>
          ) : (
            <span className="font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
              Đã chọn {progress.autoGradedAnswered}/{progress.autoGradedTotal} câu chấm điểm ·
              Viết {progress.writingAnswered}/{progress.writingTotal}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            data-testid="hsk4-hw-reset-btn"
            className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#D32F2F] hover:text-[#D32F2F] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Làm lại</span>
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            data-testid="hsk4-hw-submit-btn"
            className="inline-flex items-center gap-1.5 h-8 px-4 rounded-lg bg-[#559E2D] hover:bg-[#2E7D32] text-white text-xs font-extrabold shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>{submitted ? 'Chấm lại' : 'Nộp bài & Chấm điểm'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
