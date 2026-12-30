import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Headphones,
  Info,
  PenTool,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { LessonData } from '../../types/lesson';
import {
  HomeworkChoiceKey,
  HomeworkGradeResult,
  HomeworkLessonProgress,
  HomeworkResponses,
  SBT_MATCH_KEYS,
  SbtMatchKey,
  SbtMockHomework,
  SbtThreeChoiceKey,
  countHomeworkProgress,
  createEmptyHomeworkResponses,
  getHsk3ListeningPart1Data,
  gradeHomework,
} from '../../data/homework';
import { HomeworkAudioPlayer } from './HomeworkAudioPlayer';
import { SbtListeningPart1Section } from './SbtListeningPart1Section';

type SbtTabKey = 'listening' | 'reading' | 'writing';

const PART1_CHOICES: readonly HomeworkChoiceKey[] = ['A', 'B', 'C', 'D'] as const;

interface SbtMockHomeworkViewProps {
  lesson: LessonData;
  homework: SbtMockHomework;
  isMobileMode: boolean;
  savedProgress?: HomeworkLessonProgress | null;
  onSaveResult: (lessonId: number, grade: HomeworkGradeResult) => void;
}

const SbtMockHomeworkView: React.FC<SbtMockHomeworkViewProps> = ({
  lesson,
  homework,
  isMobileMode,
  savedProgress,
  onSaveResult,
}) => {
  const [activeTab, setActiveTab] = useState<SbtTabKey>('listening');
  const [responses, setResponses] = useState<HomeworkResponses>(() =>
    createEmptyHomeworkResponses()
  );
  const [submitted, setSubmitted] = useState(false);
  const [grade, setGrade] = useState<HomeworkGradeResult | null>(null);
  const [revealedSamples, setRevealedSamples] = useState<Record<number, boolean>>({});

  // Reset local attempt state whenever lesson changes
  useEffect(() => {
    setActiveTab('listening');
    setResponses(createEmptyHomeworkResponses());
    setSubmitted(false);
    setGrade(null);
    setRevealedSamples({});
  }, [lesson.id]);

  const progress = useMemo(
    () => countHomeworkProgress(homework, responses),
    [homework, responses]
  );

  // Track used keys in Reading Part I & Part II so bank badges highlight subtly
  const usedMatchKeys = useMemo(
    () => new Set(Object.values(responses.sbtReadingMatch)),
    [responses.sbtReadingMatch]
  );

  const usedFillKeys = useMemo(
    () => new Set(Object.values(responses.sbtReadingFill)),
    [responses.sbtReadingFill]
  );

  const fillWordByKey = useMemo(() => {
    const map: Partial<Record<SbtMatchKey, string>> = {};
    for (const item of homework.reading.part2Bank) {
      map[item.key] = item.wordCn;
    }
    return map;
  }, [homework.reading.part2Bank]);

  const clearGradeOnEdit = () => {
    if (submitted) {
      setSubmitted(false);
      setGrade(null);
    }
  };

  const part1Data = useMemo(
    () => getHsk3ListeningPart1Data(lesson.id),
    [lesson.id]
  );

  const handleSelectListening = (num: number, key: HomeworkChoiceKey) => {
    if (num >= 1 && num <= 3) {
      clearGradeOnEdit();
    }
    setResponses((prev) => ({
      ...prev,
      sbtListening: { ...prev.sbtListening, [num]: key },
    }));
  };

  const handleSelectMatch = (num: number, key: SbtMatchKey) => {
    clearGradeOnEdit();
    setResponses((prev) => ({
      ...prev,
      sbtReadingMatch: { ...prev.sbtReadingMatch, [num]: key },
    }));
  };

  const handleSelectFill = (num: number, key: SbtMatchKey) => {
    clearGradeOnEdit();
    setResponses((prev) => ({
      ...prev,
      sbtReadingFill: { ...prev.sbtReadingFill, [num]: key },
    }));
  };

  const handleSelectReadingMcq = (num: number, key: SbtThreeChoiceKey) => {
    clearGradeOnEdit();
    setResponses((prev) => ({
      ...prev,
      sbtReadingMcq: { ...prev.sbtReadingMcq, [num]: key },
    }));
  };

  const handleChangePinyinChar = (num: number, value: string) => {
    clearGradeOnEdit();
    setResponses((prev) => ({
      ...prev,
      sbtWritingPinyin: { ...prev.sbtWritingPinyin, [num]: value },
    }));
  };

  const handleChangeSentence = (num: number, value: string) => {
    setResponses((prev) => ({
      ...prev,
      sbtWritingSentence: { ...prev.sbtWritingSentence, [num]: value },
    }));
  };

  const toggleSample = (num: number) => {
    setRevealedSamples((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  const handleSubmit = () => {
    const result = gradeHomework(homework, responses);
    setGrade(result);
    setSubmitted(true);
    onSaveResult(lesson.id, result);
  };

  const handleReset = () => {
    setResponses(createEmptyHomeworkResponses());
    setSubmitted(false);
    setGrade(null);
    setRevealedSamples({});
  };

  return (
    <div
      data-testid="homework-slide"
      data-homework-kind="sbt_mock"
      className="w-full h-full flex flex-col overflow-hidden bg-white dark:bg-[#141C24]"
    >
      {/* Top Header Strip (pr-14/16 clears top-right circular logo watermark) */}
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
                课后作业 · 模拟测练
              </h2>
              <span className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100">
                Bài {lesson.id} · SBT (30 câu)
              </span>
              <span className="hidden md:inline text-xs text-slate-500 dark:text-slate-400">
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
                Đã làm · Cao nhất {savedProgress.bestCorrect}/{savedProgress.total} (
                {savedProgress.bestPercentage}%)
              </span>
            </div>
          )}
        </div>

        {/* 3-Tab SBT Segmented Switcher */}
        <div className="mt-2">
          <div
            role="tablist"
            aria-label="Chọn phần đề Sách Bài Tập"
            className={`${
              isMobileMode
                ? 'grid grid-cols-3 w-full'
                : 'grid grid-cols-3 w-full sm:w-auto sm:inline-flex'
            } items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 gap-0.5`}
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'listening'}
              data-testid="homework-tab-listening"
              onClick={() => setActiveTab('listening')}
              className={`min-w-0 inline-flex items-center justify-center ${
                isMobileMode ? 'gap-0.5 px-1.5 text-[11px]' : 'gap-1 px-2 sm:px-3 text-[11px] sm:text-xs'
              } py-1.5 rounded-md font-bold transition-colors cursor-pointer ${
                activeTab === 'listening'
                  ? 'bg-[#559E2D] text-white shadow-2xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Headphones className={`${isMobileMode ? 'w-3 h-3' : 'w-3.5 h-3.5'} shrink-0`} />
              <span className="truncate">
                {isMobileMode ? '听力' : '一、听力 Nghe hiểu'}
              </span>
              <span className="tabular-nums opacity-85 shrink-0">
                ({progress.listeningAnswered}/10)
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reading'}
              data-testid="homework-tab-reading"
              onClick={() => setActiveTab('reading')}
              className={`min-w-0 inline-flex items-center justify-center ${
                isMobileMode ? 'gap-0.5 px-1.5 text-[11px]' : 'gap-1 px-2 sm:px-3 text-[11px] sm:text-xs'
              } py-1.5 rounded-md font-bold transition-colors cursor-pointer ${
                activeTab === 'reading'
                  ? 'bg-[#559E2D] text-white shadow-2xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpenCheck className={`${isMobileMode ? 'w-3 h-3' : 'w-3.5 h-3.5'} shrink-0`} />
              <span className="truncate">
                {isMobileMode ? '阅读' : '二、阅读 Đọc hiểu'}
              </span>
              <span className="tabular-nums opacity-85 shrink-0">
                ({progress.readingAnswered}/14)
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'writing'}
              data-testid="homework-tab-writing"
              onClick={() => setActiveTab('writing')}
              className={`min-w-0 inline-flex items-center justify-center ${
                isMobileMode ? 'gap-0.5 px-1.5 text-[11px]' : 'gap-1 px-2 sm:px-3 text-[11px] sm:text-xs'
              } py-1.5 rounded-md font-bold transition-colors cursor-pointer ${
                activeTab === 'writing'
                  ? 'bg-[#559E2D] text-white shadow-2xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <PenTool className={`${isMobileMode ? 'w-3 h-3' : 'w-3.5 h-3.5'} shrink-0`} />
              <span className="truncate">
                {isMobileMode ? '书写' : '三、书写 Viết'}
              </span>
              <span className="tabular-nums opacity-85 shrink-0">
                ({progress.writingAnswered}/6)
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Tab Body */}
      <div
        className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${
          isMobileMode ? 'px-3 py-3 space-y-4' : 'px-5 py-3.5 space-y-5'
        }`}
      >
        {/* ==================== TAB 1: 一、听力 (CÂU 1–10) ==================== */}
        {activeTab === 'listening' && (
          <div data-testid="sbt-panel-listening" className="space-y-4">
            <HomeworkAudioPlayer
              lessonId={lesson.id}
              primaryUrl={homework.audioPrimaryUrl}
              fallbackUrl={homework.audioFallbackUrl}
              isMobileMode={isMobileMode}
            />

            {/* Part I: Câu 1–3 (4 thẻ minh họa A / B / C / D + chấm tự động) */}
            {part1Data ? (
              <SbtListeningPart1Section
                lessonId={lesson.id}
                part1Data={part1Data}
                sbtListening={responses.sbtListening}
                submitted={submitted}
                grade={grade}
                isMobileMode={isMobileMode}
                onSelect={handleSelectListening}
              />
            ) : (
              <section className="space-y-2.5">
                <div
                  data-no-slide-scale="true"
                  className="flex items-center justify-between gap-2 flex-wrap"
                >
                  <h3 className="text-sm font-extrabold text-[#2E7D32] dark:text-[#86EFAC]">
                    第一部分 · Câu 1–3
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <Info className="w-3.5 h-3.5 shrink-0 text-[#0277BD] dark:text-[#7DD3FC]" />
                    Nghe file audio &amp; đối chiếu hình trong SBT
                  </span>
                </div>

                <div
                  className={`grid gap-2.5 ${
                    isMobileMode ? 'grid-cols-1' : 'grid-cols-3'
                  }`}
                >
                  {homework.listening.part1Numbers.map((num) => {
                    const picked = responses.sbtListening[num];
                    return (
                      <div
                        key={num}
                        data-testid={`sbt-listen-q-${num}`}
                        className="rounded-xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-[#1B2634] p-3 flex items-center justify-between gap-2"
                      >
                        <span
                          data-no-slide-scale="true"
                          className="shrink-0 w-7 h-7 rounded-full bg-[#559E2D] text-white text-xs font-extrabold flex items-center justify-center tabular-nums"
                        >
                          {num}
                        </span>
                        <div
                          data-no-slide-scale="true"
                          className="flex items-center gap-1.5 flex-1 justify-end"
                        >
                          {PART1_CHOICES.map((key) => {
                            const isSelected = picked === key;
                            return (
                              <button
                                key={key}
                                type="button"
                                aria-pressed={isSelected}
                                data-testid={`sbt-listen-${num}-${key}`}
                                onClick={() => handleSelectListening(num, key)}
                                className={`w-9 h-8 rounded-lg border text-xs font-extrabold transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#559E2D] border-[#4A8B26] text-white shadow-2xs'
                                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
                                }`}
                              >
                                {key}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Part II: Câu 4–6 */}
            <section className="space-y-2.5">
              <div
                data-no-slide-scale="true"
                className="flex items-center justify-between gap-2"
              >
                <h3 className="text-sm font-extrabold text-[#0277BD] dark:text-[#7DD3FC]">
                  第二部分 · Câu 4–6 (Nghe hội thoại ngắn chọn A / B / C)
                </h3>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  3 câu
                </span>
              </div>

              <div className="space-y-2.5">
                {homework.listening.part2.map((q) => {
                  const picked = responses.sbtListening[q.num];
                  return (
                    <div
                      key={q.id}
                      data-testid={`sbt-listen-q-${q.num}`}
                      className="rounded-xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-[#1B2634] p-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          data-no-slide-scale="true"
                          className="mt-0.5 shrink-0 w-7 h-7 rounded-full bg-[#0277BD] text-white text-xs font-extrabold flex items-center justify-center tabular-nums"
                        >
                          {q.num}
                        </span>
                        <div
                          className={`grid gap-2 flex-1 ${
                            isMobileMode ? 'grid-cols-1' : 'grid-cols-3'
                          }`}
                        >
                          {q.options.map((opt) => {
                            const isSelected = picked === opt.key;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                aria-pressed={isSelected}
                                data-testid={`sbt-listen-${q.num}-${opt.key}`}
                                onClick={() =>
                                  handleSelectListening(q.num, opt.key)
                                }
                                className={`text-left rounded-lg border px-3 py-2 transition-colors cursor-pointer flex items-center gap-2 ${
                                  isSelected
                                    ? 'bg-[#E8F5E9] border-[#559E2D] text-[#1B5E20] dark:bg-[#193D2C] dark:border-[#4ADE80] dark:text-[#86EFAC]'
                                    : 'bg-slate-50/70 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#559E2D]'
                                }`}
                              >
                                <span
                                  data-no-slide-scale="true"
                                  className={`shrink-0 w-5 h-5 rounded-md text-xs font-extrabold flex items-center justify-center ${
                                    isSelected
                                      ? 'bg-[#559E2D] text-white'
                                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600'
                                  }`}
                                >
                                  {opt.key}
                                </span>
                                <span className="font-cn text-sm sm:text-base font-bold leading-snug">
                                  {opt.textCn}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Part III: Câu 7–10 */}
            <section className="space-y-2.5">
              <div
                data-no-slide-scale="true"
                className="flex items-center justify-between gap-2"
              >
                <h3 className="text-sm font-extrabold text-[#B45309] dark:text-[#FCD34D]">
                  第三部分 · Câu 7–10 (Nghe đoạn hội thoại / bài ngắn chọn A / B / C)
                </h3>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  4 câu
                </span>
              </div>

              <div className="space-y-2.5">
                {homework.listening.part3.map((q) => {
                  const picked = responses.sbtListening[q.num];
                  return (
                    <div
                      key={q.id}
                      data-testid={`sbt-listen-q-${q.num}`}
                      className="rounded-xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-[#1B2634] p-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          data-no-slide-scale="true"
                          className="mt-0.5 shrink-0 w-7 h-7 rounded-full bg-[#D97706] text-white text-xs font-extrabold flex items-center justify-center tabular-nums"
                        >
                          {q.num}
                        </span>
                        <div
                          className={`grid gap-2 flex-1 ${
                            isMobileMode ? 'grid-cols-1' : 'grid-cols-3'
                          }`}
                        >
                          {q.options.map((opt) => {
                            const isSelected = picked === opt.key;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                aria-pressed={isSelected}
                                data-testid={`sbt-listen-${q.num}-${opt.key}`}
                                onClick={() =>
                                  handleSelectListening(q.num, opt.key)
                                }
                                className={`text-left rounded-lg border px-3 py-2 transition-colors cursor-pointer flex items-center gap-2 ${
                                  isSelected
                                    ? 'bg-[#E8F5E9] border-[#559E2D] text-[#1B5E20] dark:bg-[#193D2C] dark:border-[#4ADE80] dark:text-[#86EFAC]'
                                    : 'bg-slate-50/70 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#559E2D]'
                                }`}
                              >
                                <span
                                  data-no-slide-scale="true"
                                  className={`shrink-0 w-5 h-5 rounded-md text-xs font-extrabold flex items-center justify-center ${
                                    isSelected
                                      ? 'bg-[#559E2D] text-white'
                                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600'
                                  }`}
                                >
                                  {opt.key}
                                </span>
                                <span className="font-cn text-sm sm:text-base font-bold leading-snug">
                                  {opt.textCn}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <p
              data-no-slide-scale="true"
              className="text-xs text-slate-500 dark:text-slate-400 pt-1"
            >
              Ghi chú: Bấm{' '}
              <strong className="text-slate-700 dark:text-slate-200">Nộp bài &amp; Chấm điểm</strong>{' '}
              để chấm tự động {progress.autoGradedTotal} câu có đáp án chuẩn (Câu 1–3 &amp; Câu 11–27) và mở gợi ý nghe cho Câu 1–3.
            </p>
          </div>
        )}

        {/* ==================== TAB 2: 二、阅读 (CÂU 11–24) ==================== */}
        {activeTab === 'reading' && (
          <div data-testid="sbt-panel-reading" className="space-y-5">
            {/* Part I: Câu 11–15 (Nối câu) */}
            <section className="space-y-2.5">
              <div
                data-no-slide-scale="true"
                className="flex items-center justify-between gap-2 flex-wrap"
              >
                <h3 className="text-sm font-extrabold text-[#2E7D32] dark:text-[#86EFAC]">
                  第一部分 · Câu 11–15 (Nối câu hỏi với câu trả lời A / B / C / D / F)
                </h3>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  5 câu
                </span>
              </div>

              {/* Bank of 5 Replies A, B, C, D, F */}
              <div className="rounded-xl border border-[#8CC63F]/45 bg-[#F6FBF2] dark:bg-[#17261C] dark:border-[#4ADE80]/30 p-3 space-y-1.5">
                <div
                  data-no-slide-scale="true"
                  className="text-[11px] font-bold uppercase tracking-wider text-[#2E7D32] dark:text-[#86EFAC] mb-1"
                >
                  Các câu trả lời (A · B · C · D · F)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                  {homework.reading.part1Bank.map((item) => {
                    const isUsed = usedMatchKeys.has(item.key);
                    return (
                      <div
                        key={item.key}
                        className={`flex items-start gap-2 rounded-lg px-2.5 py-1.5 border transition-colors ${
                          isUsed
                            ? 'bg-white/60 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-700/60 opacity-75'
                            : 'bg-white dark:bg-slate-900/90 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <span
                          data-no-slide-scale="true"
                          className={`shrink-0 w-5 h-5 rounded-md text-xs font-extrabold flex items-center justify-center mt-0.5 ${
                            isUsed
                              ? 'bg-[#559E2D]/20 text-[#2E7D32] dark:bg-[#4ADE80]/20 dark:text-[#86EFAC]'
                              : 'bg-[#559E2D] text-white'
                          }`}
                        >
                          {item.key}
                        </span>
                        <span className="font-cn text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100 leading-snug">
                          {item.textCn}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 5 Matching Questions (11–15) */}
              <div className="space-y-2">
                {homework.reading.part1Items.map((q) => {
                  const picked = responses.sbtReadingMatch[q.num];
                  const itemGrade = grade?.itemResults[q.id];
                  const isCorrect = submitted && itemGrade?.correct;
                  const isWrong = submitted && !itemGrade?.correct;

                  return (
                    <div
                      key={q.id}
                      data-testid={`sbt-match-q-${q.num}`}
                      className={`rounded-xl border p-3 transition-colors ${
                        isCorrect
                          ? 'bg-[#E8F5E9]/70 border-[#4A7C29]/50 dark:bg-[#173324] dark:border-[#4ADE80]/45'
                          : isWrong
                            ? 'bg-red-50/70 border-red-300 dark:bg-[#3A1C22] dark:border-red-500/45'
                            : 'bg-white dark:bg-[#1B2634] border-slate-200/90 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <span
                            data-no-slide-scale="true"
                            className="mt-0.5 shrink-0 w-7 h-7 rounded-full bg-[#559E2D] text-white text-xs font-extrabold flex items-center justify-center tabular-nums"
                          >
                            {q.num}
                          </span>
                          <p className="font-cn text-base font-bold text-slate-900 dark:text-slate-100 leading-snug pt-0.5">
                            {q.textCn}
                          </p>
                        </div>

                        <div
                          data-no-slide-scale="true"
                          className="flex items-center gap-1 shrink-0"
                        >
                          {SBT_MATCH_KEYS.map((key) => {
                            const isSelected = picked === key;
                            const isKeyCorrect =
                              submitted && key === q.correctKey;
                            const isKeyWrongPick =
                              submitted && isSelected && key !== q.correctKey;

                            return (
                              <button
                                key={key}
                                type="button"
                                aria-pressed={isSelected}
                                data-testid={`sbt-match-${q.num}-${key}`}
                                onClick={() => handleSelectMatch(q.num, key)}
                                className={`w-8 h-8 rounded-lg border text-xs font-extrabold transition-colors cursor-pointer ${
                                  isKeyCorrect
                                    ? 'answer-opt-correct-badge'
                                    : isKeyWrongPick
                                      ? 'answer-opt-wrong-badge'
                                      : isSelected
                                        ? 'bg-[#D97706] border-[#B45309] text-white'
                                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
                                }`}
                              >
                                {key}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {submitted && (
                        <div
                          data-no-slide-scale="true"
                          className={`mt-2 pt-1.5 border-t text-xs flex items-center gap-1.5 ${
                            isCorrect
                              ? 'border-[#8CC63F]/40 text-[#2E7D32] dark:text-[#86EFAC]'
                              : 'border-red-200 dark:border-red-900/60 text-[#C62828] dark:text-[#FCA5A5]'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span className="font-bold">Chính xác ({q.correctKey})</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                <strong className="font-bold">
                                  Đáp án chuẩn: {q.correctKey}
                                </strong>
                                {picked ? ` (bạn chọn ${picked})` : ' (chưa chọn)'}
                              </span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Part II: Câu 16–20 (Chọn từ điền chỗ trống) */}
            <section className="space-y-2.5">
              <div
                data-no-slide-scale="true"
                className="flex items-center justify-between gap-2 flex-wrap"
              >
                <h3 className="text-sm font-extrabold text-[#B45309] dark:text-[#FCD34D]">
                  第二部分 · Câu 16–20 (Chọn từ thích hợp điền vào chỗ trống)
                </h3>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  5 câu
                </span>
              </div>

              {/* Word Bank A, B, C, D, F */}
              <div className="rounded-xl border border-[#F59E0B]/40 bg-[#FFFDF4] dark:bg-[#272013] dark:border-[#FBBF24]/30 p-3">
                <div
                  data-no-slide-scale="true"
                  className="text-[11px] font-bold uppercase tracking-wider text-[#B45309] dark:text-[#FCD34D] mb-2"
                >
                  Ngân hàng từ (A · B · C · D · F)
                </div>
                <div className="flex flex-wrap gap-2">
                  {homework.reading.part2Bank.map((item) => {
                    const isUsed = usedFillKeys.has(item.key);
                    return (
                      <div
                        key={item.key}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 transition-colors ${
                          isUsed
                            ? 'bg-white/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-700 opacity-70'
                            : 'bg-white dark:bg-slate-900 border-[#F59E0B]/40 dark:border-[#FBBF24]/35'
                        }`}
                      >
                        <span
                          data-no-slide-scale="true"
                          className="w-5 h-5 rounded-md bg-[#D97706] text-white text-xs font-extrabold flex items-center justify-center"
                        >
                          {item.key}
                        </span>
                        <span className="font-cn text-base font-bold text-slate-900 dark:text-slate-100">
                          {item.wordCn}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 5 Fill-in-the-blank Questions (16–20) */}
              <div className="space-y-2">
                {homework.reading.part2Items.map((q) => {
                  const picked = responses.sbtReadingFill[q.num];
                  const pickedWord = picked ? fillWordByKey[picked] : '';
                  const correctWord = fillWordByKey[q.correctKey] ?? '';
                  const itemGrade = grade?.itemResults[q.id];
                  const isCorrect = submitted && itemGrade?.correct;
                  const isWrong = submitted && !itemGrade?.correct;

                  return (
                    <div
                      key={q.id}
                      data-testid={`sbt-fill-q-${q.num}`}
                      className={`rounded-xl border p-3 transition-colors ${
                        isCorrect
                          ? 'bg-[#E8F5E9]/70 border-[#4A7C29]/50 dark:bg-[#173324] dark:border-[#4ADE80]/45'
                          : isWrong
                            ? 'bg-red-50/70 border-red-300 dark:bg-[#3A1C22] dark:border-red-500/45'
                            : 'bg-white dark:bg-[#1B2634] border-slate-200/90 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <span
                            data-no-slide-scale="true"
                            className="mt-0.5 shrink-0 w-7 h-7 rounded-full bg-[#D97706] text-white text-xs font-extrabold flex items-center justify-center tabular-nums"
                          >
                            {q.num}
                          </span>
                          <div className="min-w-0 flex-1 space-y-1 font-cn text-base font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                            {q.lines.map((line, lineIdx) => (
                              <p key={lineIdx}>
                                {line.speaker && (
                                  <span
                                    data-no-slide-scale="true"
                                    className="inline-block mr-1 text-xs font-extrabold text-[#0277BD] dark:text-[#7DD3FC]"
                                  >
                                    {line.speaker}：
                                  </span>
                                )}
                                <span>{line.before}</span>
                                {line.hasBlank && (
                                  <span
                                    className={`inline-flex items-center justify-center min-w-[4.5rem] px-2 py-0.5 mx-1 rounded-md border-b-2 text-center font-bold align-baseline ${
                                      isCorrect
                                        ? 'answer-opt-correct'
                                        : isWrong
                                          ? 'answer-opt-wrong'
                                          : picked
                                            ? 'bg-[#FFF8E1] border-[#D97706] text-[#92400E] dark:bg-[#2F2513] dark:border-[#FBBF24] dark:text-[#FCD34D]'
                                            : 'bg-slate-100 dark:bg-slate-800 border-slate-400 dark:border-slate-500 text-slate-400'
                                    }`}
                                  >
                                    {picked ? `${picked} · ${pickedWord}` : '（　　）'}
                                  </span>
                                )}
                                {line.after && <span>{line.after}</span>}
                              </p>
                            ))}
                          </div>
                        </div>

                        <div
                          data-no-slide-scale="true"
                          className="flex items-center gap-1 shrink-0"
                        >
                          {SBT_MATCH_KEYS.map((key) => {
                            const isSelected = picked === key;
                            const isKeyCorrect =
                              submitted && key === q.correctKey;
                            const isKeyWrongPick =
                              submitted && isSelected && key !== q.correctKey;

                            return (
                              <button
                                key={key}
                                type="button"
                                aria-pressed={isSelected}
                                data-testid={`sbt-fill-${q.num}-${key}`}
                                onClick={() => handleSelectFill(q.num, key)}
                                className={`w-8 h-8 rounded-lg border text-xs font-extrabold transition-colors cursor-pointer ${
                                  isKeyCorrect
                                    ? 'answer-opt-correct-badge'
                                    : isKeyWrongPick
                                      ? 'answer-opt-wrong-badge'
                                      : isSelected
                                        ? 'bg-[#D97706] border-[#B45309] text-white'
                                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-[#D97706]'
                                }`}
                              >
                                {key}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {submitted && (
                        <div
                          data-no-slide-scale="true"
                          className={`mt-2 pt-1.5 border-t text-xs flex items-center gap-1.5 ${
                            isCorrect
                              ? 'border-[#8CC63F]/40 text-[#2E7D32] dark:text-[#86EFAC]'
                              : 'border-red-200 dark:border-red-900/60 text-[#C62828] dark:text-[#FCA5A5]'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span className="font-bold">
                                Chính xác: {q.correctKey} ({correctWord})
                              </span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                <strong className="font-bold">
                                  Đáp án chuẩn: {q.correctKey} ({correctWord})
                                </strong>
                                {picked
                                  ? ` · bạn chọn ${picked} (${pickedWord})`
                                  : ' · chưa chọn'}
                              </span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Part III: Câu 21–24 (Đọc đoạn văn chọn A/B/C) */}
            <section className="space-y-2.5">
              <div
                data-no-slide-scale="true"
                className="flex items-center justify-between gap-2 flex-wrap"
              >
                <h3 className="text-sm font-extrabold text-[#0277BD] dark:text-[#7DD3FC]">
                  第三部分 · Câu 21–24 (Đọc đoạn văn chọn đáp án đúng A / B / C)
                </h3>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  4 câu
                </span>
              </div>

              <div className="space-y-3">
                {homework.reading.part3Groups.map((group) => {
                  const nums = group.questions.map((q) => q.num);
                  const groupLabel =
                    nums.length > 1
                      ? `Đoạn văn chung · Câu ${nums[0]}–${nums[nums.length - 1]}`
                      : `Đoạn văn · Câu ${nums[0]}`;

                  return (
                    <div
                      key={group.id}
                      data-testid={`sbt-passage-${group.id}`}
                      className="rounded-xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-[#1B2634] p-3.5 space-y-3"
                    >
                      <div className="rounded-lg bg-[#FAFDF8] dark:bg-slate-800/75 border-l-4 border-[#559E2D] px-3.5 py-2.5">
                        <div
                          data-no-slide-scale="true"
                          className="text-[11px] font-bold uppercase tracking-wider text-[#2E7D32] dark:text-[#86EFAC] mb-1"
                        >
                          {groupLabel}
                        </div>
                        <p className="font-cn text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                          {group.passageCn}
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        {group.questions.map((q) => {
                          const picked = responses.sbtReadingMcq[q.num];
                          const itemGrade = grade?.itemResults[q.id];
                          const isCorrect = submitted && itemGrade?.correct;
                          const isWrong = submitted && !itemGrade?.correct;

                          return (
                            <div
                              key={q.id}
                              data-testid={`sbt-rmcq-q-${q.num}`}
                              className={`rounded-lg border p-2.5 transition-colors ${
                                isCorrect
                                  ? 'bg-[#E8F5E9]/70 border-[#4A7C29]/50 dark:bg-[#173324] dark:border-[#4ADE80]/45'
                                  : isWrong
                                    ? 'bg-red-50/70 border-red-300 dark:bg-[#3A1C22] dark:border-red-500/45'
                                    : 'bg-slate-50/40 dark:bg-slate-900/35 border-slate-200/80 dark:border-slate-700/80'
                              }`}
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <span
                                  data-no-slide-scale="true"
                                  className="shrink-0 w-6 h-6 rounded-full bg-[#0277BD] text-white text-xs font-extrabold flex items-center justify-center tabular-nums"
                                >
                                  {q.num}
                                </span>
                                <p className="font-cn text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                                  {q.questionCn}
                                </p>
                              </div>

                              <div
                                className={`grid gap-2 ${
                                  isMobileMode ? 'grid-cols-1' : 'grid-cols-3'
                                }`}
                              >
                                {q.options.map((opt) => {
                                  const isSelected = picked === opt.key;
                                  const isOptCorrect =
                                    submitted && opt.key === q.correctKey;
                                  const isOptWrongPick =
                                    submitted &&
                                    isSelected &&
                                    opt.key !== q.correctKey;

                                  return (
                                    <button
                                      key={opt.key}
                                      type="button"
                                      aria-pressed={isSelected}
                                      data-testid={`sbt-rmcq-${q.num}-${opt.key}`}
                                      onClick={() =>
                                        handleSelectReadingMcq(q.num, opt.key)
                                      }
                                      className={`text-left rounded-lg border px-2.5 py-2 transition-colors cursor-pointer flex items-center gap-2 ${
                                        isOptCorrect
                                          ? 'answer-opt-correct'
                                          : isOptWrongPick
                                            ? 'answer-opt-wrong'
                                            : isSelected
                                              ? 'bg-[#FFF8E1] border-[#F59E0B] text-slate-900 dark:bg-[#2F2513] dark:border-[#FBBF24] dark:text-slate-100'
                                              : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#0277BD]'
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
                                                : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600'
                                        }`}
                                      >
                                        {opt.key}
                                      </span>
                                      <span className="font-cn text-sm font-bold leading-snug">
                                        {opt.textCn}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>

                              {submitted && (
                                <div
                                  data-no-slide-scale="true"
                                  className={`mt-2 pt-1.5 border-t text-xs flex items-center gap-1.5 ${
                                    isCorrect
                                      ? 'border-[#8CC63F]/40 text-[#2E7D32] dark:text-[#86EFAC]'
                                      : 'border-red-200 dark:border-red-900/60 text-[#C62828] dark:text-[#FCA5A5]'
                                  }`}
                                >
                                  {isCorrect ? (
                                    <>
                                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                      <span className="font-bold">Chính xác ({q.correctKey})</span>
                                    </>
                                  ) : (
                                    <>
                                      <XCircle className="w-3.5 h-3.5 shrink-0" />
                                      <span>
                                        <strong className="font-bold">
                                          Đáp án chuẩn: {q.correctKey}
                                        </strong>
                                        {picked ? ` (bạn chọn ${picked})` : ' (chưa chọn)'}
                                      </span>
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ==================== TAB 3: 三、书写 (CÂU 25–30) ==================== */}
        {activeTab === 'writing' && (
          <div data-testid="sbt-panel-writing" className="space-y-5">
            {/* Part I: Câu 25–27 (Nhìn Pinyin viết chữ Hán - Auto-graded) */}
            <section className="space-y-2.5">
              <div
                data-no-slide-scale="true"
                className="flex items-center justify-between gap-2 flex-wrap"
              >
                <h3 className="text-sm font-extrabold text-[#2E7D32] dark:text-[#86EFAC]">
                  第一部分 · Câu 25–27 (Nhìn Pinyin viết 1 chữ Hán — chấm tự động)
                </h3>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  3 câu
                </span>
              </div>

              <div className="space-y-2.5">
                {homework.writing.part1Pinyin.map((q) => {
                  const val = responses.sbtWritingPinyin[q.num] ?? '';
                  const itemGrade = grade?.itemResults[q.id];
                  const isCorrect = submitted && itemGrade?.correct;
                  const isWrong = submitted && !itemGrade?.correct;

                  return (
                    <div
                      key={q.id}
                      data-testid={`sbt-pinyin-q-${q.num}`}
                      className={`rounded-xl border p-3.5 transition-colors ${
                        isCorrect
                          ? 'bg-[#E8F5E9]/70 border-[#4A7C29]/50 dark:bg-[#173324] dark:border-[#4ADE80]/45'
                          : isWrong
                            ? 'bg-red-50/70 border-red-300 dark:bg-[#3A1C22] dark:border-red-500/45'
                            : 'bg-white dark:bg-[#1B2634] border-slate-200/90 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span
                            data-no-slide-scale="true"
                            className="shrink-0 w-7 h-7 rounded-full bg-[#559E2D] text-white text-xs font-extrabold flex items-center justify-center tabular-nums"
                          >
                            {q.num}
                          </span>
                          <div className="font-cn text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center flex-wrap gap-1">
                            <span>{q.before}</span>
                            <span className="inline-flex flex-col items-center mx-0.5">
                              <span
                                data-no-slide-scale="true"
                                className="text-[11px] font-bold text-[#0277BD] dark:text-[#7DD3FC] leading-none mb-1"
                              >
                                ({q.pinyin})
                              </span>
                              <input
                                type="text"
                                inputMode="text"
                                maxLength={4}
                                value={val}
                                aria-label={`Câu ${q.num}: viết chữ Hán cho phiên âm ${q.pinyin}`}
                                placeholder="汉字"
                                data-testid={`sbt-pinyin-input-${q.num}`}
                                onChange={(e) =>
                                  handleChangePinyinChar(q.num, e.target.value)
                                }
                                onKeyDown={(e) => e.stopPropagation()}
                                className={`w-16 h-9 rounded-lg border-2 text-center font-cn text-lg font-extrabold outline-none transition-colors ${
                                  isCorrect
                                    ? 'answer-opt-correct'
                                    : isWrong
                                      ? 'answer-opt-wrong'
                                      : 'bg-[#FAFDF8] dark:bg-slate-900 border-[#559E2D]/50 dark:border-slate-600 text-slate-900 dark:text-white focus:border-[#559E2D]'
                                }`}
                              />
                            </span>
                            <span>{q.after}</span>
                          </div>
                        </div>

                        {submitted && (
                          <div
                            data-no-slide-scale="true"
                            className={`inline-flex items-center gap-1.5 text-xs font-bold shrink-0 ${
                              isCorrect
                                ? 'text-[#2E7D32] dark:text-[#86EFAC]'
                                : 'text-[#C62828] dark:text-[#FCA5A5]'
                            }`}
                          >
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                <span>Chính xác ({q.answerChar})</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-4 h-4 shrink-0" />
                                <span>
                                  Đáp án chuẩn:{' '}
                                  <strong className="font-cn text-sm">
                                    {q.answerChar}
                                  </strong>
                                </span>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Part II: Câu 28–30 (Dùng từ đặt câu — self-practice + sample reveal after submit) */}
            <section className="space-y-2.5">
              <div
                data-no-slide-scale="true"
                className="flex items-center justify-between gap-2 flex-wrap"
              >
                <h3 className="text-sm font-extrabold text-[#B45309] dark:text-[#FCD34D]">
                  第二部分 · Câu 28–30 (Dùng từ cho sẵn đặt câu hoàn chỉnh)
                </h3>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Tự luyện · Xem câu mẫu sau khi nộp bài
                </span>
              </div>

              <div className="space-y-2.5">
                {homework.writing.part2Sentences.map((q) => {
                  const val = responses.sbtWritingSentence[q.num] ?? '';
                  const isSampleVisible = Boolean(revealedSamples[q.num]);

                  return (
                    <div
                      key={q.id}
                      data-testid={`sbt-sentence-q-${q.num}`}
                      className="rounded-xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-[#1B2634] p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span
                            data-no-slide-scale="true"
                            className="shrink-0 w-7 h-7 rounded-full bg-[#D97706] text-white text-xs font-extrabold flex items-center justify-center tabular-nums"
                          >
                            {q.num}
                          </span>
                          <span className="font-cn text-lg font-black text-[#D32F2F] dark:text-[#F87171]">
                            {q.keywordCn}
                          </span>
                          <span
                            data-no-slide-scale="true"
                            className="text-xs font-semibold text-[#0277BD] dark:text-[#7DD3FC]"
                          >
                            {q.keywordPinyin}
                          </span>
                          <span
                            data-no-slide-scale="true"
                            className="text-xs text-slate-500 dark:text-slate-400"
                          >
                            ({q.keywordVn})
                          </span>
                        </div>

                        {submitted && (
                          <button
                            type="button"
                            data-no-slide-scale="true"
                            data-testid={`sbt-sample-toggle-${q.num}`}
                            onClick={() => toggleSample(q.num)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                              isSampleVisible
                                ? 'bg-[#E8F5E9] border-[#559E2D]/50 text-[#2E7D32] dark:bg-[#193D2C] dark:border-[#4ADE80]/50 dark:text-[#86EFAC]'
                                : 'bg-[#FFF8E1] border-[#F59E0B]/50 text-[#B45309] dark:bg-[#2F2513] dark:border-[#FBBF24]/45 dark:text-[#FCD34D]'
                            }`}
                          >
                            {isSampleVisible ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5 shrink-0" />
                                <span>Ẩn câu mẫu</span>
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5 shrink-0" />
                                <span>Xem câu mẫu gợi ý</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      <textarea
                        rows={2}
                        value={val}
                        aria-label={`Câu ${q.num}: đặt câu với từ ${q.keywordCn}`}
                        placeholder={`Nhập câu tiếng Trung sử dụng từ “${q.keywordCn}”...`}
                        data-testid={`sbt-sentence-input-${q.num}`}
                        onChange={(e) =>
                          handleChangeSentence(q.num, e.target.value)
                        }
                        onKeyDown={(e) => e.stopPropagation()}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50/70 dark:bg-slate-900/70 px-3 py-2 font-cn text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#559E2D] resize-none"
                      />

                      {submitted && isSampleVisible && (
                        <div
                          data-testid={`sbt-sample-box-${q.num}`}
                          className="rounded-lg border border-[#8CC63F]/45 bg-[#F6FBF2] dark:bg-[#17261C] dark:border-[#4ADE80]/35 px-3 py-2 space-y-0.5"
                        >
                          <div
                            data-no-slide-scale="true"
                            className="text-[11px] font-bold text-[#2E7D32] dark:text-[#86EFAC]"
                          >
                            Câu mẫu gợi ý:
                          </div>
                          <p className="font-cn text-base font-bold text-slate-900 dark:text-slate-100">
                            {q.sampleCn}
                          </p>
                          <p
                            data-no-slide-scale="true"
                            className="text-xs text-[#0277BD] dark:text-[#7DD3FC]"
                          >
                            {q.samplePinyin}
                          </p>
                          <p
                            data-no-slide-scale="true"
                            className="text-xs text-slate-600 dark:text-slate-300"
                          >
                            {q.sampleVn}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Bottom Grading Action Bar */}
      <div
        data-no-slide-scale="true"
        data-testid="homework-action-bar"
        className={`shrink-0 border-t border-slate-200/90 dark:border-slate-700/80 bg-[#FAFDF9] dark:bg-[#18212C] flex items-center justify-between gap-2 flex-wrap ${
          isMobileMode ? 'px-3 py-2' : 'px-5 py-2.5'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {submitted && grade ? (
            <div
              data-testid="homework-score-display"
              className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold tabular-nums ${
                grade.percentage >= 80
                  ? 'text-[#2E7D32] dark:text-[#86EFAC]'
                  : grade.percentage >= 50
                    ? 'text-[#B45309] dark:text-[#FCD34D]'
                    : 'text-[#C62828] dark:text-[#FCA5A5]'
              }`}
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" />
              <span>
                Kết quả: {grade.correct}/{grade.total} ({grade.percentage}%)
              </span>
              <span className="hidden sm:inline text-xs font-semibold text-slate-500 dark:text-slate-400">
                {grade.listeningTotal > 0 && (
                  <>
                    · Nghe {grade.listeningCorrect}/{grade.listeningTotal}{' '}
                  </>
                )}
                · Đọc hiểu {grade.readingCorrect}/{grade.readingTotal} · Viết chữ{' '}
                {grade.writingCorrect}/{grade.writingTotal}
              </span>
            </div>
          ) : (
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
              Đã làm {progress.autoGradedAnswered}/{progress.autoGradedTotal} câu chấm điểm (1–3, 11–27)
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500">
                {' '}
                · Tổng {progress.totalAnswered}/{progress.totalQuestions} câu
              </span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="homework-reset-btn"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Làm lại</span>
          </button>

          <button
            type="button"
            data-testid="homework-submit-btn"
            onClick={handleSubmit}
            className="oppo-water-btn oppo-water-btn-green inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer"
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>Nộp bài &amp; Chấm điểm</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SbtMockHomeworkView;
