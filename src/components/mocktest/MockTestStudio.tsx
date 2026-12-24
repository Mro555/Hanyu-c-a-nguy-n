import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { hapticError, hapticSuccess } from '../../utils/haptics';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  Headphones,
  History,
  Play,
  Puzzle,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Trophy,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { LessonData } from '../../types/lesson';
import { AdminSrsSummary } from '../../utils/srsEngine';
import { loadAdminDictationHistory } from '../../utils/dictationEngine';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import { VoiceWaveBars } from '../shared/VoiceWaveBars';
import {
  MAX_LISTENING_PLAYS,
  MOCK_EXAM_MODE_SPECS,
  MOCK_SKILL_META,
  MockCourseScope,
  MockExamMode,
  MockExamPaper,
  MockExamResultRecord,
  MockLessonScope,
  MockRelatedVocab,
  MockSkillType,
  MockUserAnswers,
  SmartRecommendationAction,
  WARNING_TIME_THRESHOLD_SECONDS,
  computeAdminSkillAnalytics,
  formatMockDateTime,
  formatMockDuration,
  generateMockExamPaper,
  getLoadedScopedLessons,
  gradeMockExam,
  isQuestionAnswered,
} from '../../utils/mockTestGenerator';
import { SkillRadarChart, ScoreTrendLineChart } from './MockAnalyticsCharts';

export type MockStudioTab = 'exam' | 'analytics';
type ExamPhase = 'setup' | 'taking' | 'result';

interface MockTestStudioProps {
  open: boolean;
  initialTab?: MockStudioTab;
  onClose: () => void;
  hsk3LessonsMap: Record<number, LessonData>;
  hsk4LessonsMap: Record<number, LessonData>;
  completedHsk3: number[];
  completedHsk4: number[];
  history: MockExamResultRecord[];
  onSaveResult: (result: MockExamResultRecord) => void;
  onPushWrongItemsToSrs: (examId: string, items: MockRelatedVocab[]) => number;
  srsSummary: AdminSrsSummary | null;
  speechRate: number;
  isDark: boolean;
  onTriggerSmartAction: (action: SmartRecommendationAction) => void;
}

const SKILL_ICON: Record<MockSkillType, React.ReactNode> = {
  listening: <Headphones className="w-4 h-4 shrink-0" />,
  vocab: <BookOpen className="w-4 h-4 shrink-0" />,
  grammar: <Puzzle className="w-4 h-4 shrink-0" />,
  reorder: <Sparkles className="w-4 h-4 shrink-0" />,
};

export function MockTestStudio({
  open,
  initialTab = 'exam',
  onClose,
  hsk3LessonsMap,
  hsk4LessonsMap,
  completedHsk3,
  completedHsk4,
  history,
  onSaveResult,
  onPushWrongItemsToSrs,
  srsSummary,
  speechRate,
  isDark,
  onTriggerSmartAction,
}: MockTestStudioProps) {
  const [activeTab, setActiveTab] = useState<MockStudioTab>(initialTab);
  const [examPhase, setExamPhase] = useState<ExamPhase>('setup');

  // Setup configuration state
  const [courseScope, setCourseScope] = useState<MockCourseScope>('all');
  const [lessonScope, setLessonScope] = useState<MockLessonScope>('all_loaded');
  const [examMode, setExamMode] = useState<MockExamMode>('quick');
  const [customLessonKeys, setCustomLessonKeys] = useState<string[]>([]);

  // Active timed exam state
  const [paper, setPaper] = useState<MockExamPaper | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<MockUserAnswers>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [listeningPlays, setListeningPlays] = useState<Record<string, number>>({});
  const [speakingQuestionId, setSpeakingQuestionId] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

  // Result / History inspection state
  const [activeResult, setActiveResult] = useState<MockExamResultRecord | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'wrong' | 'all'>('wrong');
  const [pushFeedback, setPushFeedback] = useState<string | null>(null);

  const startedAtRef = useRef<number>(Date.now());
  const autoSubmittedRef = useRef<boolean>(false);

  // Sync initial tab whenever studio opens fresh
  useEffect(() => {
    if (!open) return;
    setActiveTab(initialTab);
    if (examPhase !== 'taking') {
      setPushFeedback(null);
    }
  }, [open, initialTab]);

  // Cleanup speech when closing
  useEffect(() => {
    if (!open) {
      stopSpeaking();
      setSpeakingQuestionId(null);
    }
  }, [open]);

  // All loaded lessons for current courseScope
  const scopedLessons = useMemo(
    () => getLoadedScopedLessons(hsk3LessonsMap, hsk4LessonsMap, courseScope),
    [hsk3LessonsMap, hsk4LessonsMap, courseScope]
  );

  const completedInScopeCount = useMemo(() => {
    const s3 = new Set(completedHsk3);
    const s4 = new Set(completedHsk4);
    return scopedLessons.filter((e) =>
      e.course === 'hsk3' ? s3.has(e.lesson.id) : s4.has(e.lesson.id)
    ).length;
  }, [scopedLessons, completedHsk3, completedHsk4]);

  // Keep customLessonKeys pruned when courseScope changes
  const validCustomKeys = useMemo(() => {
    const allowed = new Set(scopedLessons.map((e) => e.key));
    return customLessonKeys.filter((k) => allowed.has(k));
  }, [scopedLessons, customLessonKeys]);

  // Analytics computed from Admin mock history + SRS + Dictation Pro
  const analytics = useMemo(() => {
    if (!open) return null;
    const dictationHistory = loadAdminDictationHistory(undefined, true);
    return computeAdminSkillAnalytics(history, srsSummary, dictationHistory);
  }, [open, history, srsSummary]);

  const submitExam = useCallback(() => {
    if (!paper) return;
    stopSpeaking();
    setSpeakingQuestionId(null);
    setConfirmSubmitOpen(false);
    const elapsedSeconds = Math.max(
      1,
      Math.min(
        paper.timeLimitSeconds,
        Math.round((Date.now() - startedAtRef.current) / 1000)
      )
    );
    const graded = gradeMockExam(paper, answers, elapsedSeconds);
    if (graded.score100 >= 60) {
      hapticSuccess();
    } else {
      hapticError();
    }
    setActiveResult(graded);
    setReviewFilter(graded.reviews.some((r) => !r.isCorrect) ? 'wrong' : 'all');
    setPushFeedback(null);
    setExamPhase('result');
    onSaveResult(graded);
  }, [paper, answers, onSaveResult]);

  // Live countdown timer during active exam
  useEffect(() => {
    if (!open || examPhase !== 'taking' || !paper) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, examPhase, paper]);

  // Auto-submit when countdown hits 00:00
  useEffect(() => {
    if (
      open &&
      examPhase === 'taking' &&
      paper &&
      remainingSeconds === 0 &&
      !autoSubmittedRef.current
    ) {
      autoSubmittedRef.current = true;
      submitExam();
    }
  }, [open, examPhase, paper, remainingSeconds, submitExam]);

  const handleStartExam = () => {
    stopSpeaking();
    const generated = generateMockExamPaper(
      hsk3LessonsMap,
      hsk4LessonsMap,
      {
        courseScope,
        lessonScope,
        mode: examMode,
        customLessonKeys: lessonScope === 'custom' ? validCustomKeys : undefined,
      },
      completedHsk3,
      completedHsk4
    );
    if (generated.questions.length === 0) return;

    autoSubmittedRef.current = false;
    startedAtRef.current = Date.now();
    setPaper(generated);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setListeningPlays({});
    setSpeakingQuestionId(null);
    setRemainingSeconds(generated.timeLimitSeconds);
    setConfirmSubmitOpen(false);
    setActiveResult(null);
    setPushFeedback(null);
    setExamPhase('taking');
    setActiveTab('exam');
  };

  const handleSelectChoice = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleToggleReorderSegment = (questionId: string, segId: string) => {
    setAnswers((prev) => {
      const current = Array.isArray(prev[questionId]) ? [...(prev[questionId] as string[])] : [];
      const idx = current.indexOf(segId);
      if (idx >= 0) {
        current.splice(idx, 1);
      } else {
        current.push(segId);
      }
      return { ...prev, [questionId]: current };
    });
  };

  const handleClearReorder = (questionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: [] }));
  };

  const handleToggleFlag = (questionId: string) => {
    setFlagged((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handlePlayListeningAudio = (questionId: string, audioText: string) => {
    const used = listeningPlays[questionId] ?? 0;
    if (used >= MAX_LISTENING_PLAYS) return;
    setListeningPlays((prev) => ({ ...prev, [questionId]: used + 1 }));
    setSpeakingQuestionId(questionId);
    speakChinese(
      audioText,
      speechRate,
      () => setSpeakingQuestionId((cur) => (cur === questionId ? null : cur)),
      () => setSpeakingQuestionId((cur) => (cur === questionId ? null : cur))
    );
  };

  const handleOpenHistoryExam = (record: MockExamResultRecord) => {
    setActiveResult(record);
    setReviewFilter(record.reviews.some((r) => !r.isCorrect) ? 'wrong' : 'all');
    setPushFeedback(
      record.pushedWrongToSrs
        ? 'Các từ/câu sai của đề này đã được đẩy vào SRS & Danh sách hay sai.'
        : null
    );
    setExamPhase('result');
    setActiveTab('exam');
  };

  const handlePushWrongs = () => {
    if (!activeResult) return;
    const wrongVocabs: MockRelatedVocab[] = [];
    const seen = new Set<string>();
    for (const rev of activeResult.reviews) {
      if (rev.isCorrect || !rev.relatedVocab) continue;
      const k = `${rev.relatedVocab.course}_${rev.relatedVocab.lessonId}_${rev.relatedVocab.hanzi}`;
      if (seen.has(k)) continue;
      seen.add(k);
      wrongVocabs.push(rev.relatedVocab);
    }
    const pushedCount = onPushWrongItemsToSrs(activeResult.id, wrongVocabs);
    setActiveResult((prev) => (prev ? { ...prev, pushedWrongToSrs: true } : prev));
    setPushFeedback(
      pushedCount > 0
        ? `Đã đẩy ${pushedCount} từ/câu sai vào lịch ôn SRS (đến hạn ngay) & Danh sách hay sai!`
        : 'Không có từ sai mới cần đẩy thêm.'
    );
  };

  const handleCloseStudio = () => {
    stopSpeaking();
    setSpeakingQuestionId(null);
    setConfirmSubmitOpen(false);
    if (examPhase === 'taking') {
      // Allow clean exit after resetting taking phase
      setExamPhase('setup');
      setPaper(null);
    }
    onClose();
  };

  if (!open || typeof document === 'undefined') return null;

  const currentQuestion =
    examPhase === 'taking' && paper ? paper.questions[currentIdx] ?? null : null;

  const answeredCount =
    paper?.questions.reduce(
      (sum, q) => sum + (isQuestionAnswered(q, answers[q.id]) ? 1 : 0),
      0
    ) ?? 0;

  const flaggedCount =
    paper?.questions.reduce((sum, q) => sum + (flagged[q.id] ? 1 : 0), 0) ?? 0;

  const unansweredCount = (paper?.questions.length ?? 0) - answeredCount;
  const isTimeLow =
    examPhase === 'taking' && remainingSeconds <= WARNING_TIME_THRESHOLD_SECONDS;

  const wrongReviewsCount = activeResult
    ? activeResult.reviews.filter((r) => !r.isCorrect).length
    : 0;

  const displayedReviews = activeResult
    ? reviewFilter === 'wrong'
      ? activeResult.reviews.filter((r) => !r.isCorrect)
      : activeResult.reviews
    : [];

  return createPortal(
    <div
      data-testid="mock-test-studio-overlay"
      className="fixed inset-0 z-[85] flex flex-col bg-[#F5F7FA] dark:bg-[#0B1220] text-slate-900 dark:text-slate-100 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Phòng Thi thử HSK & Phân tích năng lực Admin Pro"
    >
      {/* Top Studio Header Bar */}
      <header className="shrink-0 h-14 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10192B] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
            <Trophy className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
              Phòng Thi thử HSK &amp; Phân tích năng lực
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate hidden sm:block">
              Admin Pro · Đề thi tổng hợp 4 kỹ năng từ giáo trình thật
            </p>
          </div>
        </div>

        {/* Center Segmented Tab Switcher (hidden during active timed exam to prevent distraction) */}
        {examPhase !== 'taking' ? (
          <div
            role="tablist"
            aria-label="Chuyển mục Phòng Thi thử và Phân tích"
            className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'exam'}
              data-testid="mock-tab-exam"
              onClick={() => setActiveTab('exam')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                activeTab === 'exam'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>Tạo đề &amp; Thi thử</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'analytics'}
              data-testid="mock-tab-analytics"
              onClick={() => setActiveTab('analytics')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                activeTab === 'analytics'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Phân tích năng lực</span>
            </button>
          </div>
        ) : (
          /* Live Countdown Timer + Early Submit in Exam Taking Phase */
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div
              data-testid="mock-countdown-timer"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-mono text-sm font-black tabular-nums ${
                isTimeLow
                  ? 'bg-rose-50 dark:bg-rose-950/70 border-rose-400 dark:border-rose-700 text-rose-700 dark:text-rose-300 animate-pulse'
                  : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>{formatMockDuration(remainingSeconds)}</span>
            </div>

            <span className="hidden md:inline text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
              Đã làm {answeredCount}/{paper?.questions.length ?? 0}
            </span>

            <button
              type="button"
              data-testid="mock-submit-early-btn"
              onClick={() => setConfirmSubmitOpen(true)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Nộp bài sớm</span>
            </button>
          </div>
        )}

        <button
          type="button"
          data-testid="mock-studio-close-btn"
          onClick={handleCloseStudio}
          aria-label="Đóng Phòng Thi thử"
          className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </header>

      {/* Main Scrollable Content Stage */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-5 sm:py-6">
        <div className="max-w-[1160px] mx-auto w-full">
          {/* ============================================================
              TAB 1A: EXAM SETUP CONFIGURATION
              ============================================================ */}
          {activeTab === 'exam' && examPhase === 'setup' && (
            <div data-testid="mock-setup-view" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left 8 cols: Configuration Controls */}
              <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10192B] p-5 sm:p-6 space-y-6">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                    Cấu hình đề thi thử bấm giờ
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Hệ thống tự động trích xuất câu hỏi 4 kỹ năng trực tiếp từ nội dung thật của giáo trình đã nạp.
                  </p>
                </div>

                {/* 1. Course Scope */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    1. Chọn giáo trình
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(
                      [
                        { id: 'hsk3', label: 'HSK 3', sub: '18 bài đã nạp' },
                        { id: 'hsk4', label: 'HSK 4', sub: 'Các bài đã nạp' },
                        { id: 'all', label: 'Tổng hợp HSK 3 + 4', sub: 'Toàn bộ kho bài' },
                      ] as const
                    ).map((opt) => {
                      const active = courseScope === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          data-testid={`mock-course-${opt.id}`}
                          onClick={() => setCourseScope(opt.id)}
                          className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-900 dark:text-indigo-200'
                              : 'bg-slate-50/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          <p className="text-xs sm:text-sm font-extrabold">{opt.label}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {opt.sub}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Lesson Scope */}
                <div className="space-y-2.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    2. Chọn phạm vi bài học
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        {
                          id: 'completed',
                          label: 'Các bài đã hoàn thành',
                          sub:
                            completedInScopeCount > 0
                              ? `${completedInScopeCount} bài đã đánh dấu xong`
                              : 'Tự dùng tất cả bài đã nạp nếu chưa đánh dấu',
                        },
                        {
                          id: 'all_loaded',
                          label: 'Tất cả bài đã nạp',
                          sub: `${scopedLessons.length} bài đầy đủ nội dung`,
                        },
                        {
                          id: 'custom',
                          label: 'Tự tích chọn bài',
                          sub:
                            validCustomKeys.length > 0
                              ? `Đã chọn ${validCustomKeys.length} bài`
                              : 'Tích chọn từng bài bên dưới',
                        },
                      ] as const
                    ).map((opt) => {
                      const active = lessonScope === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          data-testid={`mock-scope-${opt.id}`}
                          onClick={() => setLessonScope(opt.id)}
                          className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200'
                              : 'bg-slate-50/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          <p className="text-xs sm:text-sm font-extrabold">{opt.label}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {opt.sub}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Multi-Select Lesson Grid */}
                  {lessonScope === 'custom' && (
                    <div
                      data-testid="mock-custom-lessons-grid"
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 space-y-2.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700 dark:text-slate-300">
                          Chọn bài học ({validCustomKeys.length}/{scopedLessons.length} bài)
                        </span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setCustomLessonKeys(scopedLessons.map((e) => e.key))}
                            className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                          >
                            Chọn tất cả
                          </button>
                          <button
                            type="button"
                            onClick={() => setCustomLessonKeys([])}
                            className="font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                          >
                            Bỏ chọn
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto pr-1">
                        {scopedLessons.map((entry) => {
                          const checked = validCustomKeys.includes(entry.key);
                          return (
                            <button
                              key={entry.key}
                              type="button"
                              data-testid={`mock-custom-lesson-${entry.key}`}
                              onClick={() =>
                                setCustomLessonKeys((prev) =>
                                  prev.includes(entry.key)
                                    ? prev.filter((k) => k !== entry.key)
                                    : [...prev, entry.key]
                                )
                              }
                              className={`px-2.5 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer flex items-center gap-2 ${
                                checked
                                  ? 'bg-indigo-600 border-indigo-600 text-white'
                                  : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                              }`}
                            >
                              <span
                                className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                                  checked
                                    ? 'bg-white/20 border-white/50'
                                    : 'border-slate-300 dark:border-slate-700'
                                }`}
                              >
                                {checked && <Check className="w-3 h-3" />}
                              </span>
                              <span className="truncate font-bold">
                                {entry.course === 'hsk4' ? 'HSK4' : 'HSK3'} · B{entry.lesson.id}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Exam Mode */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    3. Chọn chế độ đề thi
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(['quick', 'standard'] as const).map((m) => {
                      const spec = MOCK_EXAM_MODE_SPECS[m];
                      const active = examMode === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          data-testid={`mock-mode-${m}`}
                          onClick={() => setExamMode(m)}
                          className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-950 dark:text-amber-200'
                              : 'bg-slate-50/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-extrabold">
                              {m === 'quick' ? '⚡ Đề nhanh' : '🎯 Đề chuẩn'}
                            </span>
                            <span className="text-xs font-black tabular-nums">
                              {spec.questionCount} câu · {spec.durationSeconds / 60} phút
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
                            Nghe {spec.quotas.listening} · Từ vựng {spec.quotas.vocab} · Ngữ pháp{' '}
                            {spec.quotas.grammar} · Sắp xếp {spec.quotas.reorder}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Nguồn đề hiện tại:{' '}
                    <strong className="text-slate-800 dark:text-slate-200">
                      {scopedLessons.length} bài đầy đủ
                    </strong>{' '}
                    · Nghe giới hạn tối đa 2 lần/câu như thi thật
                  </p>
                  <button
                    type="button"
                    data-testid="mock-start-exam-btn"
                    disabled={
                      scopedLessons.length === 0 ||
                      (lessonScope === 'custom' && validCustomKeys.length === 0)
                    }
                    onClick={handleStartExam}
                    className="min-h-[44px] px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 text-white text-sm font-extrabold shadow-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Bắt đầu làm bài thi</span>
                  </button>
                </div>
              </div>

              {/* Right 4 cols: Exam Structure & Quick Stats */}
              <div className="lg:col-span-4 space-y-4">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10192B] p-5 space-y-3.5">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Cấu trúc 4 kỹ năng chuẩn HSK
                  </h3>
                  <div className="space-y-2.5 text-xs">
                    {(
                      [
                        {
                          skill: 'listening' as const,
                          desc: 'Giọng đọc AI zh-CN (tối đa 2 lần/câu), tự động giảm nhỏ BGM.',
                        },
                        {
                          skill: 'vocab' as const,
                          desc: 'Trắc nghiệm Hán tự ↔ Nghĩa Việt / Pinyin kèm 3 phương án nhiễu cùng cấp.',
                        },
                        {
                          skill: 'grammar' as const,
                          desc: 'Đục lỗ từ khóa ngữ pháp & điền từ trọng tâm từ câu ví dụ thật.',
                        },
                        {
                          skill: 'reorder' as const,
                          desc: 'Ghép 4–6 mảnh cụm từ tiếng Trung xáo trộn thành câu chuẩn.',
                        },
                      ]
                    ).map((row) => (
                      <div
                        key={row.skill}
                        className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800"
                      >
                        <div className="mt-0.5 text-indigo-600 dark:text-indigo-400">
                          {SKILL_ICON[row.skill]}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 dark:text-slate-100">
                            {MOCK_SKILL_META[row.skill].labelVn}{' '}
                            <span className="font-cn font-normal text-slate-400">
                              ({MOCK_SKILL_META[row.skill].labelCn})
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                            {row.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {history.length > 0 && (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10192B] p-5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        Đề gần nhất
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('analytics')}
                        className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        Xem phân tích →
                      </button>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-black tabular-nums text-emerald-700 dark:text-emerald-400">
                        {history[0].score100}/100
                      </span>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        {history[0].rankLabelVn} · {history[0].courseScopeLabel}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {formatMockDateTime(history[0].createdAt)} · Hoàn thành trong{' '}
                      {formatMockDuration(history[0].durationSeconds)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============================================================
              TAB 1B: ACTIVE TIMED EXAM ROOM
              ============================================================ */}
          {activeTab === 'exam' && examPhase === 'taking' && paper && currentQuestion && (
            <div
              data-testid="mock-exam-room"
              className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
            >
              {/* Left 8 cols: Active Question Card */}
              <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10192B] p-5 sm:p-6 space-y-5">
                {/* Question Header */}
                <div className="flex items-center justify-between gap-3 flex-wrap pb-3.5 border-b border-slate-200/80 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                    <span className="text-sm font-black text-indigo-700 dark:text-indigo-300 tabular-nums">
                      Câu {currentQuestion.index}/{paper.questions.length}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-slate-800 dark:text-slate-100">
                      {SKILL_ICON[currentQuestion.skill]}
                      <span>
                        {MOCK_SKILL_META[currentQuestion.skill].labelVn} (
                        {MOCK_SKILL_META[currentQuestion.skill].labelCn})
                      </span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {currentQuestion.course === 'hsk4' ? 'HSK 4' : 'HSK 3'} Bài{' '}
                      {currentQuestion.lessonId}
                    </span>
                  </div>

                  <button
                    type="button"
                    data-testid="mock-flag-question-btn"
                    onClick={() => handleToggleFlag(currentQuestion.id)}
                    className={`min-h-[34px] px-3 py-1 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      flagged[currentQuestion.id]
                        ? 'bg-amber-100 dark:bg-amber-950/70 border-amber-400 dark:border-amber-600 text-amber-900 dark:text-amber-200'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>{flagged[currentQuestion.id] ? 'Đã gắn cờ xem lại' : 'Xem lại sau'}</span>
                  </button>
                </div>

                {/* Question Prompt */}
                <div className="space-y-3">
                  <p className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100 leading-relaxed">
                    {currentQuestion.promptVn}
                  </p>

                  {currentQuestion.promptCn && (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 text-center">
                      <p className="font-cn text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-snug">
                        {currentQuestion.promptCn}
                      </p>
                      {currentQuestion.pinyin && currentQuestion.skill === 'vocab' && (
                        <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-300 mt-1">
                          {currentQuestion.pinyin}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Skill 1: Listening Audio Player (Max 2 plays, zh-CN with BGM ducking) */}
                  {currentQuestion.skill === 'listening' && currentQuestion.audioText && (() => {
                    const isListeningPlaying = speakingQuestionId === currentQuestion.id;
                    return (
                    <div
                      data-voice-aura={isListeningPlaying ? 'true' : 'false'}
                      className={`p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                        isListeningPlaying ? 'voice-aura-active' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          data-testid="mock-listening-play-btn"
                          disabled={(listeningPlays[currentQuestion.id] ?? 0) >= MAX_LISTENING_PLAYS}
                          onClick={() =>
                            handlePlayListeningAudio(
                              currentQuestion.id,
                              currentQuestion.audioText!
                            )
                          }
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 dark:disabled:bg-slate-700 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4 shrink-0" />
                          {isListeningPlaying && <VoiceWaveBars tone="white" />}
                          <span>
                            {isListeningPlaying
                              ? 'Đang phát giọng đọc...'
                              : (listeningPlays[currentQuestion.id] ?? 0) >= MAX_LISTENING_PLAYS
                                ? 'Đã hết 2 lượt nghe'
                                : 'Nghe câu hỏi (zh-CN)'}
                          </span>
                        </button>
                      </div>
                      <span
                        data-testid="mock-listening-remaining"
                        className="text-xs font-extrabold tabular-nums text-indigo-800 dark:text-indigo-200"
                      >
                        Còn{' '}
                        {Math.max(
                          0,
                          MAX_LISTENING_PLAYS - (listeningPlays[currentQuestion.id] ?? 0)
                        )}
                        /{MAX_LISTENING_PLAYS} lượt nghe
                      </span>
                    </div>
                    );
                  })()}
                </div>

                {/* Choice Options (Listening / Vocab / Grammar) */}
                {currentQuestion.skill !== 'reorder' && currentQuestion.options && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentQuestion.options.map((opt) => {
                      const selected = answers[currentQuestion.id] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          data-testid={`mock-option-${opt.id}`}
                          onClick={() => handleSelectChoice(currentQuestion.id, opt.id)}
                          className={`min-h-[56px] p-3.5 rounded-xl border text-left transition-colors cursor-pointer flex items-start gap-3 ${
                            selected
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                              : 'bg-slate-50/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-indigo-400'
                          }`}
                        >
                          <span
                            className={`w-7 h-7 rounded-lg text-xs font-black flex items-center justify-center shrink-0 ${
                              selected
                                ? 'bg-white/20 text-white'
                                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {opt.id}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-bold leading-snug ${
                                /[\u4e00-\u9fff]/.test(opt.label) ? 'font-cn text-base' : ''
                              }`}
                            >
                              {opt.label}
                            </p>
                            {opt.subLabel && (
                              <p
                                className={`text-xs mt-0.5 ${
                                  selected
                                    ? 'text-indigo-100'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {opt.subLabel}
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Skill 4: Sentence Reorder Assembly UI */}
                {currentQuestion.skill === 'reorder' && currentQuestion.segments && (
                  <div data-testid="mock-reorder-area" className="space-y-4">
                    {/* Assembled Sentence Tray */}
                    <div className="p-4 rounded-xl border-2 border-dashed border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-indigo-950/25 min-h-[76px]">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                          Câu bạn đang ghép (bấm mảnh từ để tháo ra):
                        </span>
                        {Array.isArray(answers[currentQuestion.id]) &&
                          (answers[currentQuestion.id] as string[]).length > 0 && (
                            <button
                              type="button"
                              onClick={() => handleClearReorder(currentQuestion.id)}
                              className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Xóa ghép lại</span>
                            </button>
                          )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {(Array.isArray(answers[currentQuestion.id])
                          ? (answers[currentQuestion.id] as string[])
                          : []
                        ).length === 0 ? (
                          <span className="text-xs text-slate-400 dark:text-slate-500 italic">
                            Bấm lần lượt các mảnh từ bên dưới theo đúng thứ tự...
                          </span>
                        ) : (
                          (answers[currentQuestion.id] as string[]).map((segId, posIdx) => {
                            const seg = currentQuestion.segments?.find((s) => s.id === segId);
                            if (!seg) return null;
                            return (
                              <button
                                key={segId}
                                type="button"
                                data-testid={`mock-reorder-placed-${posIdx}`}
                                onClick={() =>
                                  handleToggleReorderSegment(currentQuestion.id, segId)
                                }
                                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-cn text-base font-bold shadow-sm transition-colors cursor-pointer"
                              >
                                {seg.text}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* Available Shuffled Phrase Tiles */}
                    <div className="flex flex-wrap gap-2.5">
                      {currentQuestion.segments.map((seg) => {
                        const placed =
                          Array.isArray(answers[currentQuestion.id]) &&
                          (answers[currentQuestion.id] as string[]).includes(seg.id);
                        return (
                          <button
                            key={seg.id}
                            type="button"
                            data-testid={`mock-reorder-tile-${seg.id}`}
                            disabled={placed}
                            onClick={() =>
                              handleToggleReorderSegment(currentQuestion.id, seg.id)
                            }
                            className={`min-h-[42px] px-4 py-2 rounded-xl border font-cn text-base font-bold transition-colors ${
                              placed
                                ? 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
                                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 cursor-pointer'
                            }`}
                          >
                            {seg.text}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Bottom Question Navigation */}
                <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    data-testid="mock-prev-question-btn"
                    disabled={currentIdx === 0}
                    onClick={() => {
                      stopSpeaking();
                      setCurrentIdx((i) => Math.max(0, i - 1));
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Câu trước</span>
                  </button>

                  {currentIdx < paper.questions.length - 1 ? (
                    <button
                      type="button"
                      data-testid="mock-next-question-btn"
                      onClick={() => {
                        stopSpeaking();
                        setCurrentIdx((i) => Math.min(paper.questions.length - 1, i + 1));
                      }}
                      className="min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Câu tiếp theo</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmSubmitOpen(true)}
                      className="min-h-[40px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Hoàn tất &amp; Nộp bài</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Right 4 cols: Question Map Navigator (1..N) */}
              <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10192B] p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Sơ đồ câu hỏi (1 – {paper.questions.length})
                  </h3>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                    {answeredCount}/{paper.questions.length}
                  </span>
                </div>

                <div
                  data-testid="mock-question-map"
                  className="grid grid-cols-5 gap-2"
                >
                  {paper.questions.map((q, idx) => {
                    const isCurrent = idx === currentIdx;
                    const answered = isQuestionAnswered(q, answers[q.id]);
                    const isFlag = Boolean(flagged[q.id]);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        data-testid={`mock-map-btn-${q.index}`}
                        onClick={() => {
                          stopSpeaking();
                          setCurrentIdx(idx);
                        }}
                        aria-label={`Câu ${q.index}${answered ? ' đã trả lời' : ''}${isFlag ? ' gắn cờ xem lại' : ''}`}
                        className={`relative h-10 rounded-xl border text-xs font-black tabular-nums transition-colors cursor-pointer flex items-center justify-center ${
                          isCurrent
                            ? 'bg-indigo-600 border-indigo-600 text-white ring-2 ring-indigo-300 dark:ring-indigo-500/50'
                            : answered
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                              : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                        }`}
                      >
                        <span>{q.index}</span>
                        {isFlag && (
                          <span
                            aria-hidden="true"
                            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-white text-[9px] flex items-center justify-center"
                          >
                            ⚑
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-indigo-600 shrink-0" />
                    <span>Đang làm</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-emerald-200 dark:bg-emerald-800 border border-emerald-500 shrink-0" />
                    <span>Đã trả lời ({answeredCount})</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-amber-500 shrink-0" />
                    <span>Gắn cờ ({flaggedCount})</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-slate-200 dark:bg-slate-800 shrink-0" />
                    <span>Chưa làm ({unansweredCount})</span>
                  </span>
                </div>
              </aside>
            </div>
          )}

          {/* ============================================================
              TAB 1C: GRADED RESULT & DETAILED MISTAKE REVIEW
              ============================================================ */}
          {activeTab === 'exam' && examPhase === 'result' && activeResult && (
            <div data-testid="mock-result-view" className="space-y-5">
              {/* Top Score Summary & 4-Skill Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Score Card */}
                <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10192B] p-6 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{activeResult.courseScopeLabel} · {activeResult.lessonScopeLabel}</span>
                      <span className="tabular-nums">{formatMockDateTime(activeResult.createdAt)}</span>
                    </div>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span
                        data-testid="mock-result-score"
                        className={`text-5xl font-black tabular-nums ${
                          activeResult.rank === 'excellent'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : activeResult.rank === 'pass'
                              ? 'text-indigo-600 dark:text-indigo-400'
                              : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {activeResult.score100}
                      </span>
                      <span className="text-lg font-bold text-slate-400">/ 100 điểm</span>
                    </div>

                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                      <span
                        data-testid="mock-result-rank"
                        className={`inline-flex items-center gap-1.5 text-sm font-extrabold ${
                          activeResult.rank === 'excellent'
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : activeResult.rank === 'pass'
                              ? 'text-indigo-700 dark:text-indigo-300'
                              : 'text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        <Award className="w-4 h-4" />
                        <span>Xếp loại: {activeResult.rankLabelVn}</span>
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                        Đúng {activeResult.correctCount}/{activeResult.totalQuestions} câu
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                        Thời gian: {formatMockDuration(activeResult.durationSeconds)}
                      </span>
                    </div>
                  </div>

                  {/* Primary Action Buttons */}
                  <div className="space-y-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                    {wrongReviewsCount > 0 && (
                      <button
                        type="button"
                        data-testid="mock-push-wrong-srs-btn"
                        disabled={Boolean(activeResult.pushedWrongToSrs)}
                        onClick={handlePushWrongs}
                        className={`w-full min-h-[42px] px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-default ${
                          activeResult.pushedWrongToSrs
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-500 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm'
                        }`}
                      >
                        {activeResult.pushedWrongToSrs ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Đã đẩy câu sai vào SRS &amp; Danh sách hay sai</span>
                          </>
                        ) : (
                          <>
                            <RefreshCw className="w-4 h-4" />
                            <span>Đẩy các từ/câu sai vào SRS &amp; Danh sách hay sai</span>
                          </>
                        )}
                      </button>
                    )}

                    {pushFeedback && (
                      <p
                        data-testid="mock-push-feedback"
                        className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300"
                      >
                        {pushFeedback}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        data-testid="mock-new-exam-btn"
                        onClick={() => {
                          setExamPhase('setup');
                          setPaper(null);
                        }}
                        className="min-h-[38px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold cursor-pointer"
                      >
                        Tạo đề mới
                      </button>
                      <button
                        type="button"
                        data-testid="mock-goto-analytics-btn"
                        onClick={() => setActiveTab('analytics')}
                        className="min-h-[38px] px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer"
                      >
                        Phân tích năng lực
                      </button>
                    </div>
                  </div>
                </div>

                {/* 4-Part Skill Breakdown Card */}
                <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10192B] p-6 space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Phân tích điểm từng kỹ năng
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {activeResult.skillBreakdown.map((part) => (
                      <div
                        key={part.skill}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                            {SKILL_ICON[part.skill]}
                            <span>
                              {part.labelVn}{' '}
                              <span className="font-cn font-normal text-slate-400">
                                {part.labelCn}
                              </span>
                            </span>
                          </span>
                          <span className="text-sm font-black tabular-nums text-indigo-700 dark:text-indigo-300">
                            {part.accuracy}%
                          </span>
                        </div>

                        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              part.accuracy >= 80
                                ? 'bg-emerald-500'
                                : part.accuracy >= 60
                                  ? 'bg-indigo-500'
                                  : 'bg-rose-500'
                            }`}
                            style={{ width: `${part.accuracy}%` }}
                          />
                        </div>

                        <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          Đúng {part.correct}/{part.total} câu
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Detailed Question-by-Question Review List */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10192B] p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                    Chữa bài chi tiết ({wrongReviewsCount} câu sai / {activeResult.totalQuestions} câu)
                  </h3>
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => setReviewFilter('wrong')}
                      className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                        reviewFilter === 'wrong'
                          ? 'bg-white dark:bg-slate-800 text-rose-700 dark:text-rose-300 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Chỉ câu sai ({wrongReviewsCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewFilter('all')}
                      className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                        reviewFilter === 'all'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Tất cả ({activeResult.totalQuestions})
                    </button>
                  </div>
                </div>

                {displayedReviews.length === 0 ? (
                  <div className="p-8 text-center rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto mb-2" />
                    <p className="text-sm font-extrabold text-emerald-800 dark:text-emerald-200">
                      Tuyệt vời! Bạn không làm sai câu nào trong đề này.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {displayedReviews.map((rev) => (
                      <div
                        key={rev.questionId}
                        className={`p-4 rounded-xl border space-y-2 ${
                          rev.isCorrect
                            ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-900/60'
                            : 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200/80 dark:border-rose-900/60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2 text-xs font-bold">
                            {rev.isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                            )}
                            <span className="text-slate-900 dark:text-white tabular-nums">
                              Câu {rev.index}
                            </span>
                            <span className="text-slate-400">·</span>
                            <span className="text-slate-600 dark:text-slate-300">
                              {MOCK_SKILL_META[rev.skill].labelVn} ·{' '}
                              {rev.course === 'hsk4' ? 'HSK 4' : 'HSK 3'} Bài {rev.lessonId}
                            </span>
                          </div>
                          {rev.audioText && (
                            <button
                              type="button"
                              onClick={() => speakChinese(rev.audioText!, speechRate)}
                              aria-label={`Nghe lại câu ${rev.index}`}
                              className="p-1.5 rounded-lg bg-amber-100/80 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 hover:bg-amber-200 cursor-pointer shrink-0"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                          {rev.promptDisplay}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div
                            className={`p-2.5 rounded-lg border ${
                              rev.isCorrect ? 'answer-opt-correct' : 'answer-opt-wrong'
                            }`}
                          >
                            <span className="text-[11px] font-bold opacity-80 block">
                              Bạn đã chọn:
                            </span>
                            <span
                              className={`font-bold ${
                                rev.isCorrect
                                  ? 'answer-text-correct'
                                  : 'answer-text-wrong'
                              }`}
                            >
                              {rev.userAnswerDisplay}
                            </span>
                          </div>
                          <div className="p-2.5 rounded-lg border answer-opt-correct">
                            <span className="text-[11px] font-bold opacity-80 block">
                              Đáp án đúng:
                            </span>
                            <span className="font-bold answer-text-correct">
                              {rev.correctAnswerDisplay}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {rev.explanationVn}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============================================================
              TAB 2: ADMIN ANALYTICS DASHBOARD (RADAR + TREND + SMART TIP + HISTORY)
              ============================================================ */}
          {activeTab === 'analytics' && analytics && (
            <div data-testid="mock-analytics-view" className="space-y-5">
              {/* Smart Study Recommendation Banner */}
              <div
                data-testid="mock-smart-recommendation-card"
                className="rounded-2xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/80 dark:bg-[#141C34] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                      Gợi ý ôn tập thông minh theo năng lực thực tế
                    </p>
                    <p
                      data-testid="mock-smart-recommendation-text"
                      className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white mt-0.5 leading-snug"
                    >
                      {analytics.recommendation.messageVn}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="mock-smart-action-btn"
                  onClick={() => {
                    if (analytics.recommendation.hasRealData) {
                      onTriggerSmartAction(analytics.recommendation.actionType);
                    } else {
                      setActiveTab('exam');
                      setExamPhase('setup');
                    }
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <span>
                    {analytics.recommendation.hasRealData
                      ? analytics.recommendation.actionButtonLabel
                      : 'Làm đề thi đầu tiên'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 4 KPI Summary Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: 'Tổng số đề đã thi', value: `${analytics.totalExams} đề` },
                  {
                    label: 'Điểm trung bình',
                    value: analytics.totalExams > 0 ? `${analytics.averageScore}/100` : '--',
                  },
                  {
                    label: 'Điểm cao nhất',
                    value: analytics.totalExams > 0 ? `${analytics.bestScore}/100` : '--',
                  },
                  {
                    label: 'Kỹ năng cần ưu tiên',
                    value: analytics.recommendation.hasRealData
                      ? `${analytics.recommendation.weakestLabelVn} (${analytics.recommendation.weakestScore}%)`
                      : 'Chưa xếp hạng',
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10192B] p-4"
                  >
                    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {kpi.label}
                    </p>
                    <p className="text-lg sm:text-xl font-black tabular-nums text-slate-900 dark:text-white mt-1">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* 2-Column Pure-SVG Charts: Radar + Line Trend */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10192B] p-5 flex flex-col justify-between">
                  <div className="mb-2">
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                      Biểu đồ Radar 4 kỹ năng HSK
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Tổng hợp từ lịch sử thi thử + độ thuộc Flashcard SRS + điểm Chép chính tả
                    </p>
                  </div>
                  <SkillRadarChart axes={analytics.radarAxes} isDark={isDark} />
                </div>

                <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10192B] p-5 flex flex-col justify-between">
                  <div className="mb-3">
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                      Xu hướng điểm số 10 lần thi gần nhất
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Bấm vào từng điểm trên đường biểu đồ để mở lại chi tiết câu sai
                    </p>
                  </div>
                  <ScoreTrendLineChart
                    points={analytics.trendPoints}
                    isDark={isDark}
                    onSelectExam={(examId) => {
                      const found = history.find((h) => h.id === examId);
                      if (found) handleOpenHistoryExam(found);
                    }}
                  />
                </div>
              </div>

              {/* Exam History List */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10192B] p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white inline-flex items-center gap-2">
                    <History className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Lịch sử đề thi của Admin ({history.length})</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('exam');
                      setExamPhase('setup');
                    }}
                    className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    + Tạo đề thi mới
                  </button>
                </div>

                {history.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
                    Chưa có bài thi thử nào được lưu. Chuyển sang tab Tạo đề &amp; Thi thử để bắt đầu!
                  </p>
                ) : (
                  <div
                    data-testid="mock-history-list"
                    className="divide-y divide-slate-200/80 dark:divide-slate-800"
                  >
                    {history.map((item) => (
                      <div
                        key={item.id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                              {item.courseScopeLabel}
                            </span>
                            <span className="text-slate-400">·</span>
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                              {item.lessonScopeLabel} ({item.totalQuestions} câu)
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                            {formatMockDateTime(item.createdAt)} · Thời gian:{' '}
                            {formatMockDuration(item.durationSeconds)} · Đúng {item.correctCount}/
                            {item.totalQuestions}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <p
                              className={`text-base font-black tabular-nums ${
                                item.rank === 'excellent'
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : item.rank === 'pass'
                                    ? 'text-indigo-600 dark:text-indigo-400'
                                    : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {item.score100}/100
                            </p>
                            <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                              {item.rankLabelVn}
                            </p>
                          </div>

                          <button
                            type="button"
                            data-testid={`mock-history-open-${item.id}`}
                            onClick={() => handleOpenHistoryExam(item)}
                            className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-indigo-400 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
                          >
                            Xem câu sai
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Early Submit Confirmation Dialog */}
      {confirmSubmitOpen && paper && (
        <div
          data-testid="mock-confirm-submit-dialog"
          className="fixed inset-0 z-[95] bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10192B] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Xác nhận nộp bài thi?
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  Bạn đã trả lời{' '}
                  <strong className="tabular-nums">
                    {answeredCount}/{paper.questions.length}
                  </strong>{' '}
                  câu.
                  {unansweredCount > 0 && (
                    <>
                      {' '}
                      Còn{' '}
                      <strong className="text-rose-600 dark:text-rose-400 tabular-nums">
                        {unansweredCount} câu chưa làm
                      </strong>
                    </>
                  )}
                  {flaggedCount > 0 && (
                    <>
                      {' '}
                      và{' '}
                      <strong className="text-amber-600 dark:text-amber-400 tabular-nums">
                        {flaggedCount} câu đang gắn cờ xem lại
                      </strong>
                    </>
                  )}
                  .
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                data-testid="mock-confirm-cancel-btn"
                onClick={() => setConfirmSubmitOpen(false)}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Quay lại làm tiếp
              </button>
              <button
                type="button"
                data-testid="mock-confirm-submit-btn"
                onClick={submitExam}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
              >
                Nộp bài &amp; Chấm điểm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
