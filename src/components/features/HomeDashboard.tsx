import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  Flame,
  Layers,
  Play,
  RotateCcw,
  Snowflake,
  Sparkles,
  Trophy,
  User,
  Volume2,
  Zap,
} from 'lucide-react';
import { HskCurriculum, LessonData, LessonOutline } from '../../types/lesson';
import { CURRICULUM_META } from '../../utils/curriculum';
import { NEW_HSK3_OUTLINES } from '../../data/index';
import { NEW_HSK4_OUTLINES } from '../../data/hsk4/index';
import {
  buildActivityHeatmap,
  computeStreakStats,
  DAILY_GOAL_OPTIONS,
  DailyGoalOption,
  DailyStudyLog,
  formatVietnameseFullDate,
  getGreetingForHour,
  HeatmapCell,
  STREAK_MIN_WORDS_PER_DAY,
  WrongWordRecord,
} from '../../utils/studyProgress';
import { AdminSrsSummary } from '../../utils/srsEngine';
import { MockExamResultRecord } from '../../utils/mockTestGenerator';
import { TodayFocusSummary } from '../../utils/adminFocusEngine';
import { AdminVipThemeId } from '../../utils/adminVipTheme';
import { speakChinese } from '../../utils/speech';
import { TonePinyin } from '../shared/TonePinyin';
import { AirplaneWindowHero } from '../AirplaneWindowHero';
import { HoloTiltCard } from '../HoloTiltCard';
import { useSpotlightGrid } from '../../hooks/useSpotlightGrid';

interface HomeDashboardProps {
  curriculum: HskCurriculum;
  onChangeCurriculum: (next: HskCurriculum) => void;
  lessonsMap: Record<number, LessonData>;
  currentLessonId: number;
  dailyStudyLog: DailyStudyLog;
  dailyGoal: DailyGoalOption;
  onChangeDailyGoal: (goal: DailyGoalOption) => void;
  completedLessons: number[];
  onToggleLessonCompleted: (lessonId: number) => void;
  wrongWords: WrongWordRecord[];
  onMarkWrongWordMastered: (key: string) => void;
  onOpenLesson: (lessonId: number) => void;
  onStartCustomFlashcards: (lessonIds: number[]) => void;
  onStartWrongWordsFlashcards: () => void;
  srsSummary?: AdminSrsSummary | null;
  onStartSrsReview?: () => void;
  mockHistory?: MockExamResultRecord[];
  onOpenMockTestStudio?: (tab: 'exam' | 'analytics') => void;
  focusSummary?: TodayFocusSummary | null;
  onOpenFocusPanel?: () => void;
  homeAmbientBg?: boolean;
  vipThemeId?: AdminVipThemeId;
  speechRate: number;
  isDark: boolean;
  isMobileMode?: boolean;
  activeProfileName?: string | null;
  isAdmin?: boolean;
  onOpenProfileModal?: () => void;
  onOpenAviatorGame?: () => void;
  onOpenQuickDrill?: () => void;
}

const HEATMAP_DAY_LABELS: Record<number, string> = {
  0: 'T2',
  2: 'T4',
  4: 'T6',
};

function getHeatmapCellColorClass(
  cell: HeatmapCell,
  isDark: boolean
): string {
  if (cell.isFuture) {
    return isDark ? 'bg-slate-800/35' : 'bg-slate-100/70';
  }
  if (cell.isFrozen && cell.count < STREAK_MIN_WORDS_PER_DAY) {
    return isDark
      ? 'bg-sky-500/45 ring-1 ring-sky-400/70'
      : 'bg-sky-200 ring-1 ring-sky-400';
  }
  switch (cell.level) {
    case 0:
      return isDark ? 'bg-slate-800/90' : 'bg-slate-200/75';
    case 1:
      return isDark ? 'bg-emerald-900/90' : 'bg-[#D7F0C8]';
    case 2:
      return isDark ? 'bg-emerald-700/90' : 'bg-[#9BD976]';
    case 3:
      return isDark ? 'bg-emerald-500' : 'bg-[#559E2D]';
    case 4:
    default:
      return isDark ? 'bg-emerald-300' : 'bg-[#1F6A28]';
  }
}

export function HomeDashboard({
  curriculum,
  onChangeCurriculum,
  lessonsMap,
  currentLessonId,
  dailyStudyLog,
  dailyGoal,
  onChangeDailyGoal,
  completedLessons,
  onToggleLessonCompleted,
  wrongWords,
  onMarkWrongWordMastered,
  onOpenLesson,
  onStartCustomFlashcards,
  onStartWrongWordsFlashcards,
  srsSummary = null,
  onStartSrsReview,
  mockHistory = [],
  onOpenMockTestStudio,
  focusSummary = null,
  onOpenFocusPanel,
  homeAmbientBg = false,
  vipThemeId = 'default',
  speechRate,
  isDark,
  isMobileMode = false,
  activeProfileName = null,
  isAdmin = false,
  onOpenProfileModal,
  onOpenAviatorGame,
  onOpenQuickDrill,
}: HomeDashboardProps) {
  const [selectedLessonIds, setSelectedLessonIds] = useState<number[]>([]);
  const [hoveredCell, setHoveredCell] = useState<HeatmapCell | null>(null);
  const [showAllWrongWords, setShowAllWrongWords] = useState(false);
  const { containerRef: lessonSpotlightRef, spotlightEnabled } =
    useSpotlightGrid<HTMLDivElement>();

  const now = useMemo(() => new Date(), []);
  const formattedToday = useMemo(() => formatVietnameseFullDate(now), [now]);
  const greeting = useMemo(() => getGreetingForHour(now.getHours()), [now]);

  const streakStats = useMemo(
    () => computeStreakStats(dailyStudyLog, now),
    [dailyStudyLog, now]
  );

  const heatmap = useMemo(
    () =>
      buildActivityHeatmap(
        dailyStudyLog,
        now,
        isMobileMode ? 14 : 22,
        streakStats.frozenDateKeys
      ),
    [dailyStudyLog, now, isMobileMode, streakStats.frozenDateKeys]
  );

  const activeMeta = CURRICULUM_META[curriculum];
  const outlines: LessonOutline[] =
    curriculum === 'hsk4' ? NEW_HSK4_OUTLINES : NEW_HSK3_OUTLINES;

  const completedSet = useMemo(
    () => new Set(completedLessons),
    [completedLessons]
  );

  // Filter selectedLessonIds to only valid loaded lessons for the current curriculum
  const validSelectedIds = useMemo(
    () =>
      selectedLessonIds.filter((id) => {
        const l = lessonsMap[id];
        return Boolean(l && l.vocabulary.length > 0);
      }),
    [selectedLessonIds, lessonsMap]
  );

  const selectedVocabCount = useMemo(() => {
    const seen = new Set<string>();
    for (const id of validSelectedIds) {
      const l = lessonsMap[id];
      if (!l) continue;
      for (const v of l.vocabulary) {
        seen.add(v.hanzi);
      }
    }
    return seen.size;
  }, [validSelectedIds, lessonsMap]);

  const completedInCurriculumCount = outlines.filter((o) =>
    completedSet.has(o.id)
  ).length;
  const curriculumProgressPct =
    outlines.length > 0
      ? Math.round((completedInCurriculumCount / outlines.length) * 100)
      : 0;

  // Circular Progress Ring geometry
  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const todayProgressRatio = Math.min(1, streakStats.todayCount / dailyGoal);
  const ringDashOffset = ringCircumference * (1 - todayProgressRatio);
  const goalReached = streakStats.todayCount >= dailyGoal;

  const handleCurriculumSwitch = (next: HskCurriculum) => {
    if (next === curriculum) return;
    setSelectedLessonIds([]);
    onChangeCurriculum(next);
  };

  const handleToggleSelectLesson = (
    e: React.MouseEvent | React.ChangeEvent,
    lessonId: number
  ) => {
    e.stopPropagation();
    const l = lessonsMap[lessonId];
    if (!l || l.vocabulary.length === 0) return;
    setSelectedLessonIds((prev) =>
      prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId].sort((a, b) => a - b)
    );
  };

  const handleSelectAllCompleted = () => {
    const completedWithVocab = outlines
      .filter((o) => completedSet.has(o.id) && (lessonsMap[o.id]?.vocabulary.length ?? 0) > 0)
      .map((o) => o.id);

    if (completedWithVocab.length > 0) {
      setSelectedLessonIds(completedWithVocab);
      return;
    }

    // Fallback: if learner hasn't marked any completed lessons yet, select all loaded lessons with vocab
    const allLoaded = outlines
      .filter((o) => (lessonsMap[o.id]?.vocabulary.length ?? 0) > 0)
      .map((o) => o.id);
    setSelectedLessonIds(allLoaded);
  };

  const handleClearSelection = () => {
    setSelectedLessonIds([]);
  };

  const visibleWrongWords = showAllWrongWords
    ? wrongWords
    : wrongWords.slice(0, 6);

  const currentLessonData = lessonsMap[currentLessonId];

  const renderLessonCard = (outline: LessonOutline) => {
    const loaded = lessonsMap[outline.id];
    const vocabCount = loaded?.vocabulary.length ?? 0;
    const textCount = loaded?.texts.length ?? 0;
    const isLoaded = vocabCount > 0;
    const isCompleted = completedSet.has(outline.id);
    const isSelected = validSelectedIds.includes(outline.id);
    const isCurrent = outline.id === currentLessonId;

    return (
      <div
        key={`${curriculum}-lesson-${outline.id}`}
        data-testid={`home-lesson-card-${outline.id}`}
        role="button"
        tabIndex={0}
        onClick={() => onOpenLesson(outline.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenLesson(outline.id);
          }
        }}
        className={`group relative rounded-xl border p-3.5 text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
          spotlightEnabled ? 'spotlight-card' : ''
        } ${
          isSelected
            ? isDark
              ? 'bg-emerald-950/35 border-emerald-500/75'
              : 'bg-[#F2FAF0] border-[#559E2D]'
            : isCompleted
              ? isDark
                ? 'bg-[#152235] border-emerald-800/70 hover:border-emerald-500/70'
                : 'bg-white border-emerald-200 hover:border-[#559E2D]'
              : isDark
                ? 'bg-[#152033] border-slate-800 hover:border-slate-600'
                : 'bg-white border-slate-200/90 hover:border-[#8CC63F]'
        }`}
      >
        {/* Top Row: Selection Checkbox + Lesson Number + Completion Toggle */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <label
              onClick={(e) => e.stopPropagation()}
              title={
                isLoaded
                  ? 'Tích chọn để gộp luyện Flashcard'
                  : 'Bài chưa nạp từ vựng'
              }
              className={`inline-flex items-center justify-center shrink-0 ${
                isLoaded ? 'cursor-pointer' : 'opacity-40 cursor-not-allowed'
              }`}
            >
              <input
                type="checkbox"
                data-testid={`home-lesson-checkbox-${outline.id}`}
                checked={isSelected}
                disabled={!isLoaded}
                onChange={(e) => handleToggleSelectLesson(e, outline.id)}
                aria-label={`Chọn Bài ${outline.id} để luyện Flashcard`}
                className="w-4 h-4 rounded accent-[#559E2D] cursor-pointer disabled:cursor-not-allowed"
              />
            </label>
            <span className="text-xs font-extrabold tabular-nums text-[#2E7D32] dark:text-emerald-400 whitespace-nowrap">
              Bài {String(outline.id).padStart(2, '0')}
            </span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="font-cn text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
              {outline.lessonNumberCn}
            </span>
            {isCurrent && (
              <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 whitespace-nowrap">
                · Đang học
              </span>
            )}
          </div>

          <button
            type="button"
            data-testid={`home-lesson-complete-toggle-${outline.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleLessonCompleted(outline.id);
            }}
            aria-pressed={isCompleted}
            aria-label={
              isCompleted
                ? `Bỏ đánh dấu đã hoàn thành Bài ${outline.id}`
                : `Đánh dấu đã hoàn thành Bài ${outline.id}`
            }
            title={
              isCompleted
                ? 'Đã hoàn thành (bấm để bỏ đánh dấu)'
                : 'Đánh dấu đã hoàn thành'
            }
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer shrink-0 ${
              isCompleted
                ? 'bg-[#E8F5E9] dark:bg-emerald-950/70 text-[#2E7D32] dark:text-emerald-300 border border-[#8CC63F]/60 dark:border-emerald-700/60'
                : 'text-slate-400 dark:text-slate-500 hover:text-[#2E7D32] dark:hover:text-emerald-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>{isCompleted ? 'Đã xong' : 'Xong?'}</span>
          </button>
        </div>

        {/* Center: Chinese Title + Vietnamese Title */}
        <div className="min-w-0">
          <h3 className="font-cn text-base sm:text-[17px] font-extrabold text-slate-900 dark:text-slate-50 leading-snug truncate group-hover:text-[#2E7D32] dark:group-hover:text-emerald-300 transition-colors">
            {outline.titleCn}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">
            {outline.titleVn}
          </p>
        </div>

        {/* Footer: Clean Unboxed Metadata + Enter Cue */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/90 text-[11px]">
          <span className="text-slate-500 dark:text-slate-400 tabular-nums truncate">
            {isLoaded ? (
              <>
                <strong className="font-bold text-slate-700 dark:text-slate-200">
                  {vocabCount}
                </strong>{' '}
                từ mới · {textCount} bài khóa
              </>
            ) : (
              <span className="text-slate-400 dark:text-slate-500">
                Khung giáo trình · Chưa nạp từ
              </span>
            )}
          </span>
          <span className="inline-flex items-center gap-0.5 font-bold text-[#2E7D32] dark:text-emerald-400 shrink-0 group-hover:translate-x-0.5 transition-transform">
            <span>Vào học</span>
            <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    );
  };

  const hsk4PartA = curriculum === 'hsk4' ? outlines.filter((o) => o.id <= 10) : [];
  const hsk4PartB = curriculum === 'hsk4' ? outlines.filter((o) => o.id > 10) : [];

  const ambientOrbs = useMemo(() => {
    switch (vipThemeId) {
      case 'ink':
        return {
          a: isDark ? 'bg-red-500/18' : 'bg-red-700/12',
          b: isDark ? 'bg-amber-400/14' : 'bg-stone-500/14',
          spark: isDark ? 'bg-amber-200/70' : 'bg-red-700/45',
        };
      case 'matcha':
        return {
          a: isDark ? 'bg-emerald-400/18' : 'bg-emerald-600/14',
          b: isDark ? 'bg-lime-300/14' : 'bg-lime-500/18',
          spark: isDark ? 'bg-emerald-200/70' : 'bg-emerald-700/45',
        };
      case 'aurora':
        return {
          a: isDark ? 'bg-sky-400/24' : 'bg-sky-400/22',
          b: isDark ? 'bg-violet-500/22' : 'bg-indigo-400/20',
          spark: isDark ? 'bg-cyan-200/80' : 'bg-sky-500/55',
        };
      case 'midnight':
        return {
          a: isDark ? 'bg-amber-400/20' : 'bg-amber-400/18',
          b: isDark ? 'bg-yellow-500/15' : 'bg-amber-600/14',
          spark: isDark ? 'bg-amber-200/85' : 'bg-amber-600/55',
        };
      case 'default':
      default:
        return {
          a: isDark ? 'bg-emerald-400/20' : 'bg-[#8CC63F]/22',
          b: isDark ? 'bg-sky-400/16' : 'bg-teal-400/18',
          spark: isDark ? 'bg-emerald-200/75' : 'bg-[#559E2D]/50',
        };
    }
  }, [vipThemeId, isDark]);

  return (
    <div
      data-testid="home-dashboard"
      className={`relative w-full h-full overflow-y-auto slide-scroll transition-colors ${
        isDark ? 'bg-[#0B1220] text-slate-100' : 'bg-[#F4F7F2] text-slate-900'
      }`}
    >
      {/* Admin Pro #10: Optional Lightweight Compositor-Only Home Ambient Backdrop */}
      {isAdmin && homeAmbientBg && (
        <div
          data-testid="home-vip-ambient-bg"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden z-0"
        >
          <div
            className={`vip-ambient-orb-a absolute -top-24 -left-16 w-[380px] h-[380px] rounded-full blur-3xl ${ambientOrbs.a}`}
          />
          <div
            className={`vip-ambient-orb-b absolute top-1/3 -right-24 w-[420px] h-[420px] rounded-full blur-3xl ${ambientOrbs.b}`}
          />
          <div
            className={`vip-ambient-spark absolute top-[18%] left-[22%] w-2 h-2 rounded-full ${ambientOrbs.spark}`}
            style={{ animationDelay: '0s' }}
          />
          <div
            className={`vip-ambient-spark absolute top-[32%] right-[24%] w-1.5 h-1.5 rounded-full ${ambientOrbs.spark}`}
            style={{ animationDelay: '1.8s' }}
          />
          <div
            className={`vip-ambient-spark absolute top-[58%] left-[12%] w-2 h-2 rounded-full ${ambientOrbs.spark}`}
            style={{ animationDelay: '3.1s' }}
          />
          <div
            className={`vip-ambient-spark absolute top-[72%] right-[16%] w-2 h-2 rounded-full ${ambientOrbs.spark}`}
            style={{ animationDelay: '4.4s' }}
          />
        </div>
      )}

      <div
        className={`relative z-10 mx-auto space-y-5 sm:space-y-6 pb-10 ${
          isMobileMode
            ? 'max-w-[460px] px-3.5 py-4'
            : 'max-w-[1260px] px-4 sm:px-6 lg:px-8 py-5 sm:py-6'
        }`}
      >
        {/* Hero Banner tương tác: Cửa sổ máy bay kéo rèm đổi 6 khung cảnh bầu trời */}
        <AirplaneWindowHero
          curriculum={curriculum}
          isDark={isDark}
          isMobileMode={isMobileMode}
        />

        {/* Top Greeting & Resume Strip */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p
              data-testid="home-date-label"
              className="text-xs font-bold uppercase tracking-wider text-[#2E7D32] dark:text-emerald-400 tabular-nums"
            >
              {formattedToday} · {greeting}, {activeProfileName || 'Nguyên'}
            </p>
            <h1 className="text-2xl sm:text-[28px] font-black tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
              Sảnh chờ học tập{' '}
              <span className="font-cn text-[#2E7D32] dark:text-emerald-400">
                汉语 của Nguyên
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto shrink-0">
            {isAdmin && focusSummary && (
              <button
                type="button"
                data-testid="home-pomodoro-badge"
                onClick={onOpenFocusPanel}
                title={`Tổng cộng ${focusSummary.totalSessions} phiên tập trung (${focusSummary.totalMinutes} phút). Bấm để mở Phòng tập trung Pomodoro.`}
                className={`oppo-water-btn inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-extrabold tabular-nums cursor-pointer whitespace-nowrap ${
                  isDark
                    ? 'border-amber-500/45 bg-amber-950/40 text-amber-200 hover:bg-amber-900/50'
                    : 'border-amber-300/90 bg-amber-50/90 text-amber-900 hover:bg-amber-100/80'
                }`}
              >
                <span aria-hidden="true">🍅</span>
                <span>Hôm nay: {focusSummary.sessionsToday} phiên</span>
              </button>
            )}

            {onOpenProfileModal && (
              <button
                type="button"
                data-testid="home-profile-btn"
                onClick={onOpenProfileModal}
                aria-label={
                  isAdmin
                    ? `Quản lý tài khoản Admin ${activeProfileName || 'A nguyên nè'}`
                    : activeProfileName
                      ? `Quản lý tài khoản ${activeProfileName}`
                      : 'Nhập tên để lưu dữ liệu riêng'
                }
                className={`oppo-water-btn inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap max-w-[210px] ${
                  isAdmin
                    ? isDark
                      ? 'border-amber-500/60 bg-amber-950/50 text-amber-200'
                      : 'border-amber-400/80 bg-amber-50 text-amber-900'
                    : activeProfileName
                      ? isDark
                        ? 'text-[#86EFAC]'
                        : 'text-[#2E7D32]'
                      : isDark
                        ? 'text-slate-100'
                        : 'text-slate-800'
                }`}
              >
                {isAdmin ? (
                  <span aria-hidden="true">👑</span>
                ) : (
                  <User className="w-4 h-4 shrink-0" />
                )}
                <span className="truncate">
                  {activeProfileName || 'Nhập tên'}
                </span>
              </button>
            )}

            {onOpenQuickDrill && (
              <button
                type="button"
                data-testid="home-quick-drill-btn"
                onClick={onOpenQuickDrill}
                title="Sprint 10 câu hỏi ngắn từ SRS đến hạn, từ hay sai & bài đã học để giữ Streak hôm nay"
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-black transition-all cursor-pointer shrink-0 whitespace-nowrap shadow-sm ${
                  isDark
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 border-amber-300/60 text-slate-950 shadow-amber-950/40'
                    : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 border-amber-600/30 text-white shadow-amber-600/20'
                }`}
              >
                <Zap className="w-4 h-4 fill-current shrink-0" />
                <span>Luyện nhanh 5 phút hôm nay</span>
              </button>
            )}

            {onOpenAviatorGame && (
              <button
                type="button"
                data-testid="home-aviator-game-btn"
                onClick={onOpenAviatorGame}
                title="Mở game lái máy bay luyện phản xạ từ vựng tiếng Trung"
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-black transition-all cursor-pointer shrink-0 whitespace-nowrap shadow-sm ${
                  isDark
                    ? 'bg-sky-600 hover:bg-sky-500 border-sky-400/60 text-white shadow-sky-900/40'
                    : 'bg-[#0284C7] hover:bg-[#0369A1] border-sky-700/30 text-white shadow-sky-600/20'
                }`}
              >
                <span aria-hidden="true">🎮</span>
                <span>Giải trí cùng Nguyên</span>
              </button>
            )}

            {currentLessonData && (
              <button
                type="button"
                data-testid="home-resume-lesson-btn"
                onClick={() => onOpenLesson(currentLessonId)}
                className="oppo-water-btn-green inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-white text-xs sm:text-sm font-extrabold cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                <span>
                  Tiếp tục {activeMeta.shortLabel} · Bài {currentLessonId}
                </span>
              </button>
            )}
          </div>
        </section>

        {/* ============================================================
            KHỐI A: HOẠT ĐỘNG HỌC TẬP & THỐNG KÊ HÔM NAY + HEATMAP
            ============================================================ */}
        <section
          aria-label="Hoạt động học tập và thống kê hôm nay"
          className={`grid gap-4 ${
            isMobileMode ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
          }`}
        >
          {/* Left 5 Cols: Streak Card + Circular Daily Goal Ring */}
          <div
            className={`grid gap-4 ${
              isMobileMode
                ? 'grid-cols-1'
                : 'lg:col-span-5 grid-cols-1 sm:grid-cols-2'
            }`}
          >
            {/* Card A1: Streak + Auto Streak Freeze */}
            <HoloTiltCard
              foilRoundedClass="rounded-2xl"
              className="h-full"
              data-testid="home-holo-streak"
            >
            <div
              data-testid="home-streak-card"
              title="Học từ 10 từ trở lên mỗi ngày để giữ chuỗi nha"
              className={`group relative h-full rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors ${
                isDark
                  ? 'bg-[#131D2E] border-slate-800'
                  : 'bg-white border-slate-200/90'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Chuỗi hiện tại
                  </p>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span
                      data-testid="home-streak-value"
                      className="text-4xl font-black tracking-tight tabular-nums text-slate-900 dark:text-white"
                    >
                      {streakStats.currentStreak}
                    </span>
                    <span className="text-sm font-bold text-slate-500 dark:text-slate-400">
                      ngày
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                    {streakStats.todayQualified ? (
                      <span className="text-[#2E7D32] dark:text-emerald-400">
                        ✓ Đã đạt mốc hôm nay ({streakStats.todayCount} từ)
                      </span>
                    ) : (
                      <span>
                        Cần thêm{' '}
                        <strong className="text-slate-700 dark:text-slate-200">
                          {Math.max(0, STREAK_MIN_WORDS_PER_DAY - streakStats.todayCount)}
                        </strong>{' '}
                        từ hôm nay
                      </span>
                    )}
                  </p>
                </div>

                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    streakStats.currentStreak > 0 || streakStats.todayQualified
                      ? 'bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                  }`}
                >
                  <Flame className="w-6 h-6" />
                </div>
              </div>

              {/* Hover helper tooltip + Auto Freeze Status */}
              <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                  {streakStats.todayQualified
                    ? 'Hôm nay bạn đã đạt mốc giữ chuỗi (≥ 10 từ)!'
                    : 'Học từ 10 từ trở lên mỗi ngày để giữ chuỗi nha.'}
                </p>

                <div
                  data-testid="home-streak-freeze"
                  title="Tự động đóng băng bảo vệ chuỗi nếu bạn lỡ bỏ học tối đa 2 ngày mỗi tháng"
                  className="flex items-center justify-between gap-2 text-xs pt-1"
                >
                  <span className="inline-flex items-center gap-1.5 font-semibold text-sky-700 dark:text-sky-300">
                    <Snowflake className="w-3.5 h-3.5 shrink-0" />
                    <span>Đóng băng chuỗi</span>
                  </span>
                  <span className="font-extrabold tabular-nums text-sky-700 dark:text-sky-300">
                    {streakStats.freezeRemainingThisMonth}/
                    {streakStats.maxFreezesPerMonth} lượt
                  </span>
                </div>
              </div>
            </div>
            </HoloTiltCard>

            {/* Card A2: Circular Progress Ring — Today's Words + Goal Switcher */}
            <HoloTiltCard
              foilRoundedClass="rounded-2xl"
              className="h-full"
              data-testid="home-holo-daily-goal"
            >
            <div
              data-testid="home-daily-goal-card"
              title={`Bạn đã học ${streakStats.todayCount} từ trong số ${dailyGoal} từ mục tiêu hôm nay`}
              className={`h-full rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors ${
                isDark
                  ? 'bg-[#131D2E] border-slate-800'
                  : 'bg-white border-slate-200/90'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Hôm nay
                </p>
                <span className="text-[11px] font-bold tabular-nums text-[#2E7D32] dark:text-emerald-400">
                  {Math.round(todayProgressRatio * 100)}%
                </span>
              </div>

              {/* Circular Progress Ring */}
              <div className="flex items-center justify-center py-0.5">
                <div className="relative w-26 h-26 flex items-center justify-center">
                  <svg
                    viewBox="0 0 100 100"
                    className="w-full h-full -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r={ringRadius}
                      fill="none"
                      strokeWidth="9"
                      className={
                        isDark ? 'stroke-slate-800' : 'stroke-slate-100'
                      }
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r={ringRadius}
                      fill="none"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringDashOffset}
                      className={`transition-all duration-500 ${
                        goalReached
                          ? 'stroke-[#2E7D32] dark:stroke-emerald-400'
                          : 'stroke-[#559E2D] dark:stroke-emerald-500'
                      }`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span
                      data-testid="home-today-word-count"
                      className="text-xl font-black tabular-nums leading-none text-slate-900 dark:text-white"
                    >
                      {streakStats.todayCount}
                      <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                        /{dailyGoal}
                      </span>
                    </span>
                    <span className="mt-1 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      từ đã học
                    </span>
                  </div>
                </div>
              </div>

              {/* Goal Selector: 10 / 20 / 30 từ */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Mục tiêu
                </span>
                <div
                  role="group"
                  aria-label="Chọn mục tiêu số từ học mỗi ngày"
                  className="inline-flex items-center gap-1"
                >
                  {DAILY_GOAL_OPTIONS.map((opt) => {
                    const active = dailyGoal === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        data-testid={`home-goal-btn-${opt}`}
                        aria-pressed={active}
                        onClick={() => onChangeDailyGoal(opt)}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold tabular-nums transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#559E2D] text-white'
                            : isDark
                              ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            </HoloTiltCard>
          </div>

          {/* Right 7 Cols: GitHub-Style Activity Heatmap */}
          <div
            data-testid="home-heatmap-card"
            className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors ${
              isMobileMode ? '' : 'lg:col-span-7'
            } ${
              isDark
                ? 'bg-[#131D2E] border-slate-800'
                : 'bg-white border-slate-200/90'
            }`}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-50">
                  Biểu đồ hoạt động học tập
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  <strong className="font-bold text-slate-700 dark:text-slate-200">
                    {heatmap.totalWordsInRange}
                  </strong>{' '}
                  lượt từ trong {heatmap.activeDaysInRange} ngày gần đây
                </p>
              </div>

              {/* Live Hovered Cell Readout (guaranteed legible without clipping) */}
              <div
                data-testid="home-heatmap-tooltip"
                className={`text-xs font-semibold tabular-nums px-2.5 py-1 rounded-lg border transition-colors ${
                  hoveredCell
                    ? isDark
                      ? 'bg-slate-900 border-emerald-700/70 text-emerald-300'
                      : 'bg-[#F2FAF0] border-[#8CC63F]/70 text-[#2E7D32]'
                    : isDark
                      ? 'bg-slate-900/50 border-slate-800 text-slate-400'
                      : 'bg-slate-50 border-slate-200/80 text-slate-500'
                }`}
              >
                {hoveredCell ? (
                  <>
                    <span>{hoveredCell.formattedDate}</span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <strong className="font-extrabold">
                      {hoveredCell.isFuture
                        ? 'Chưa tới'
                        : `${hoveredCell.count} từ đã học`}
                    </strong>
                    {hoveredCell.isFrozen && hoveredCell.count < STREAK_MIN_WORDS_PER_DAY && (
                      <span className="ml-1.5 text-sky-500 dark:text-sky-300">
                        · ❄️ Đóng băng
                      </span>
                    )}
                  </>
                ) : (
                  <span>Di chuột vào ô ngày để xem chi tiết</span>
                )}
              </div>
            </div>

            {/* Heatmap Grid */}
            <div className="overflow-x-auto no-scrollbar py-1">
              <div className="inline-flex flex-col gap-1.5 min-w-full">
                {/* Month labels row */}
                <div className="flex items-center pl-7">
                  <div
                    className="grid flex-1 gap-[4px]"
                    style={{
                      gridTemplateColumns: `repeat(${heatmap.weeks.length}, minmax(12px, 1fr))`,
                    }}
                  >
                    {heatmap.weeks.map((_, wIdx) => {
                      const lbl = heatmap.monthLabels.find(
                        (m) => m.colIndex === wIdx
                      );
                      return (
                        <span
                          key={`m-${wIdx}`}
                          className="text-[10px] font-bold text-slate-400 dark:text-slate-500 whitespace-nowrap leading-none"
                        >
                          {lbl ? lbl.label : ''}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Weekday labels + 7xN square grid */}
                <div className="flex items-stretch gap-1.5">
                  <div className="w-5 shrink-0 grid grid-rows-7 gap-[4px] text-[10px] font-bold text-slate-400 dark:text-slate-500">
                    {[0, 1, 2, 3, 4, 5, 6].map((dow) => (
                      <span
                        key={`dow-${dow}`}
                        className="flex items-center justify-end leading-none"
                      >
                        {HEATMAP_DAY_LABELS[dow] ?? ''}
                      </span>
                    ))}
                  </div>

                  <div
                    className="grid flex-1 gap-[4px]"
                    style={{
                      gridTemplateColumns: `repeat(${heatmap.weeks.length}, minmax(12px, 1fr))`,
                    }}
                  >
                    {heatmap.weeks.map((week, wIdx) => (
                      <div key={`w-${wIdx}`} className="grid grid-rows-7 gap-[4px]">
                        {week.map((cell) => (
                          <button
                            key={cell.dateKey}
                            type="button"
                            data-testid={`heatmap-cell-${cell.dateKey}`}
                            onMouseEnter={() => setHoveredCell(cell)}
                            onFocus={() => setHoveredCell(cell)}
                            onMouseLeave={() => setHoveredCell(null)}
                            aria-label={`${cell.formattedDate}: ${cell.count} từ đã học`}
                            title={`${cell.formattedDate} — ${cell.count} từ đã học`}
                            className={`aspect-square w-full min-w-[11px] max-w-[16px] rounded-[3px] transition-transform hover:scale-125 focus:outline-none focus:ring-2 focus:ring-[#559E2D] cursor-pointer ${getHeatmapCellColorClass(
                              cell,
                              isDark
                            )} ${
                              cell.isToday
                                ? 'ring-1.5 ring-offset-1 ring-[#2E7D32] dark:ring-emerald-300 dark:ring-offset-[#131D2E]'
                                : ''
                            }`}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Legend: Ít ... Nhiều */}
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              <span>
                Tự động ghi nhận khi lật Flashcard hoặc học từ vựng trên Slide
              </span>
              <div className="inline-flex items-center gap-1.5 shrink-0">
                <span>Ít</span>
                {([0, 1, 2, 3, 4] as const).map((lvl) => (
                  <span
                    key={`lg-${lvl}`}
                    className={`w-3 h-3 rounded-[3px] ${getHeatmapCellColorClass(
                      {
                        dateKey: '',
                        formattedDate: '',
                        count: lvl === 0 ? 0 : lvl * 5,
                        level: lvl,
                        isFuture: false,
                        isToday: false,
                        isFrozen: false,
                        dayOfWeek: 0,
                      },
                      isDark
                    )}`}
                  />
                ))}
                <span>Nhiều</span>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            KHỐI PRO ADMIN #4: LỊCH ÔN TẬP SRS CHUẨN ANKI (HSK 3 + HSK 4)
            ============================================================ */}
        {isAdmin && srsSummary && (
          <HoloTiltCard foilRoundedClass="rounded-2xl" data-testid="home-holo-srs">
          <section
            data-testid="home-admin-srs-card"
            aria-label="Lịch ôn tập SRS chuẩn Anki dành cho Admin"
            className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
              isDark
                ? 'bg-[#141A31] border-indigo-700/60'
                : 'bg-[#F5F7FF] border-indigo-200/90'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300">
                  <Brain className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                      🧠 Đến hạn ôn SRS hôm nay:{' '}
                      <span
                        data-testid="home-srs-due-count"
                        className="text-indigo-700 dark:text-indigo-300 tabular-nums"
                      >
                        {srsSummary.dueCount} từ
                      </span>
                    </h2>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300">
                      👑 Admin Pro · SM-2
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Tổng hợp tự động toàn bộ từ vựng đã nạp của cả HSK 3 &amp; HSK 4
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap justify-between md:justify-end">
                {/* 3 Mini Counters: Chưa học | Đang ôn | Đã thuộc lâu */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div
                    className={`px-3 py-1.5 rounded-xl border ${
                      isDark
                        ? 'bg-slate-900/70 border-slate-800'
                        : 'bg-white border-slate-200/80'
                    }`}
                  >
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      Chưa học
                    </p>
                    <p
                      data-testid="home-srs-new-count"
                      className="text-sm font-black tabular-nums text-slate-800 dark:text-slate-100"
                    >
                      {srsSummary.newCount}
                    </p>
                  </div>
                  <div
                    className={`px-3 py-1.5 rounded-xl border ${
                      isDark
                        ? 'bg-slate-900/70 border-slate-800'
                        : 'bg-white border-slate-200/80'
                    }`}
                  >
                    <p className="text-[10px] font-bold text-amber-600 dark:text-amber-400 whitespace-nowrap">
                      Đang ôn
                    </p>
                    <p
                      data-testid="home-srs-learning-count"
                      className="text-sm font-black tabular-nums text-amber-700 dark:text-amber-300"
                    >
                      {srsSummary.learningCount}
                    </p>
                  </div>
                  <div
                    className={`px-3 py-1.5 rounded-xl border ${
                      isDark
                        ? 'bg-slate-900/70 border-slate-800'
                        : 'bg-white border-slate-200/80'
                    }`}
                  >
                    <p className="text-[10px] font-bold text-[#2E7D32] dark:text-emerald-400 whitespace-nowrap">
                      Đã thuộc lâu
                    </p>
                    <p
                      data-testid="home-srs-mastered-count"
                      className="text-sm font-black tabular-nums text-[#2E7D32] dark:text-emerald-300"
                    >
                      {srsSummary.masteredCount}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="home-admin-srs-start-btn"
                  disabled={srsSummary.suggestedSessionDeck.length === 0}
                  onClick={() => onStartSrsReview?.()}
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-extrabold shadow-sm transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{srsSummary.dueCount > 0 ? 'Ôn ngay' : 'Học SRS mới'}</span>
                </button>
              </div>
            </div>
          </section>
          </HoloTiltCard>
        )}

        {/* ============================================================
            KHỐI PRO ADMIN #9: PHÒNG THI THỬ HSK BẤM GIỜ & PHÂN TÍCH NĂNG LỰC
            ============================================================ */}
        {isAdmin && onOpenMockTestStudio && (
          <HoloTiltCard foilRoundedClass="rounded-2xl" data-testid="home-holo-mock">
          <section
            data-testid="home-admin-mock-card"
            aria-label="Phòng Thi thử HSK bấm giờ và Phân tích năng lực dành cho Admin"
            className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
              isDark
                ? 'bg-[#121D2E] border-amber-700/50'
                : 'bg-[#FFFDF5] border-amber-300/80'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300">
                  <Trophy className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                      🏆 Phòng Thi thử &amp; Phân tích (Pro)
                    </h2>
                    <span className="text-xs font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                      {mockHistory.length > 0
                        ? `· Đã thi ${mockHistory.length} đề · Gần nhất ${mockHistory[0].score100}/100`
                        : '· 4 kỹ năng chuẩn HSK 3 & 4'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Thi bấm giờ 15/30 câu (Nghe AI, Từ vựng, Ngữ pháp, Sắp xếp câu) · Biểu đồ Radar &amp; Xu hướng điểm
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap justify-end shrink-0">
                <button
                  type="button"
                  data-testid="home-admin-mock-analytics-btn"
                  onClick={() => onOpenMockTestStudio('analytics')}
                  className={`min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                    isDark
                      ? 'bg-slate-900/80 border-slate-700 text-slate-200 hover:border-amber-500'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-amber-400'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Phân tích</span>
                </button>
                <button
                  type="button"
                  data-testid="home-admin-mock-start-btn"
                  onClick={() => onOpenMockTestStudio('exam')}
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Vào phòng thi</span>
                </button>
              </div>
            </div>
          </section>
          </HoloTiltCard>
        )}

        {/* ============================================================
            KHỐI D: TỪ VỰNG HAY SAI — YÊU CẦU HỌC LẠI NGAY
            ============================================================ */}
        <section
          data-testid="home-wrong-words-section"
          aria-label="Từ vựng hay sai cần học lại ngay"
          className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
            wrongWords.length > 0
              ? isDark
                ? 'bg-[#1D1720] border-amber-800/60'
                : 'bg-[#FFFBF5] border-amber-300/80'
              : isDark
                ? 'bg-[#131D2E] border-slate-800'
                : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  wrongWords.length > 0
                    ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300'
                    : 'bg-[#E8F5E9] dark:bg-emerald-950/60 text-[#2E7D32] dark:text-emerald-400'
                }`}
              >
                {wrongWords.length > 0 ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-50">
                    Từ vựng hay sai — Cần học lại ngay
                  </h2>
                  {wrongWords.length > 0 && (
                    <span className="text-xs font-extrabold tabular-nums text-red-600 dark:text-red-400">
                      {wrongWords.length} từ cần ôn
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {wrongWords.length > 0
                    ? 'Trả lời đúng liên tiếp 2 lần trong Flashcard hoặc bấm “Đã thuộc” để xóa khỏi danh sách này.'
                    : 'Tuyệt vời! Bạn chưa có từ nào bị sai cần ôn lại.'}
                </p>
              </div>
            </div>

            {wrongWords.length > 0 && (
              <button
                type="button"
                data-testid="home-review-wrong-words-btn"
                onClick={onStartWrongWordsFlashcards}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>Học lại ngay {wrongWords.length} từ hay sai</span>
              </button>
            )}
          </div>

          {wrongWords.length > 0 && (
            <div className="mt-4 space-y-3">
              <div
                className={`grid gap-2.5 ${
                  isMobileMode
                    ? 'grid-cols-1'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {visibleWrongWords.map((w) => (
                  <div
                    key={w.key}
                    data-testid={`wrong-word-item-${w.hanzi}`}
                    className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                      isDark
                        ? 'bg-[#131B2B] border-amber-900/50'
                        : 'bg-white border-amber-200/80'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="font-cn text-lg font-black text-slate-900 dark:text-slate-50">
                          {w.hanzi}
                        </span>
                        <span className="text-xs font-bold">
                          <TonePinyin pinyin={w.pinyin} colored={true} />
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate mt-0.5">
                        {w.meaning}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                        <span>
                          {w.curriculum === 'hsk4' ? 'HSK 4' : 'HSK 3'} · Bài{' '}
                          {w.lessonId}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <strong className="text-red-600 dark:text-red-400">
                          Sai {w.wrongCount} lần
                        </strong>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-amber-700 dark:text-amber-300 font-semibold">
                          Yêu cầu học lại
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakChinese(w.hanzi, speechRate)}
                        aria-label={`Nghe phát âm ${w.hanzi}`}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMarkWrongWordMastered(w.key)}
                        title="Đánh dấu đã thuộc chắc từ này"
                        aria-label={`Đã thuộc chắc ${w.hanzi}`}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-[#2E7D32] dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {wrongWords.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowAllWrongWords((v) => !v)}
                  className="text-xs font-bold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
                >
                  {showAllWrongWords
                    ? 'Thu gọn danh sách'
                    : `Xem tất cả ${wrongWords.length} từ hay sai`}
                </button>
              )}
            </div>
          )}
        </section>

        {/* ============================================================
            KHỐI B + KHỐI C: CHỌN GIÁO TRÌNH, LUYỆN FLASHCARD TÙY CHỌN & DANH SÁCH BÀI HỌC
            ============================================================ */}
        <section
          aria-label="Chọn giáo trình và danh sách bài học"
          className="space-y-4"
        >
          {/* Curriculum Switcher + Overall Progress */}
          <div
            className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition-colors ${
              isDark
                ? 'bg-[#131D2E] border-slate-800'
                : 'bg-white border-slate-200/90'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              {/* HSK 3 | HSK 4 Switcher */}
              <div
                role="tablist"
                aria-label="Chọn giáo trình trên Sảnh chờ"
                className={`inline-flex rounded-xl p-1 border self-start ${
                  isDark
                    ? 'bg-[#0B1220] border-slate-800'
                    : 'bg-slate-100/90 border-slate-200/90'
                }`}
              >
                {(
                  [
                    {
                      id: 'hsk3' as HskCurriculum,
                      title: 'HSK 3 (3.0)',
                      sub: '18 bài',
                    },
                    {
                      id: 'hsk4' as HskCurriculum,
                      title: 'HSK 4 (3.0)',
                      sub: '20 bài · Thượng & Hạ',
                    },
                  ] as const
                ).map((tab) => {
                  const active = curriculum === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      data-testid={`home-curriculum-tab-${tab.id}`}
                      aria-selected={active}
                      onClick={() => handleCurriculumSwitch(tab.id)}
                      className={`px-4 py-2 rounded-lg text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#559E2D] text-white shadow-xs'
                          : isDark
                            ? 'text-slate-300 hover:text-white'
                            : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span className="block text-xs sm:text-sm font-extrabold leading-tight">
                        {tab.title}
                      </span>
                      <span
                        className={`block text-[10px] font-semibold mt-0.5 ${
                          active
                            ? 'text-emerald-100'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {tab.sub}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Overall Progress Bar */}
              <div className="flex-1 max-w-lg space-y-2">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap">
                    <BookOpen className="w-3.5 h-3.5 text-[#559E2D] dark:text-emerald-400 shrink-0" />
                    <span>Tiến độ {activeMeta.shortLabel} (3.0)</span>
                  </span>
                  <span
                    data-testid="home-curriculum-progress-text"
                    className="font-extrabold tabular-nums text-[#2E7D32] dark:text-emerald-400 whitespace-nowrap"
                  >
                    Đã hoàn thành {completedInCurriculumCount}/{outlines.length}{' '}
                    bài ({curriculumProgressPct}%)
                  </span>
                </div>
                <div
                  className={`h-2 rounded-full overflow-hidden ${
                    isDark ? 'bg-slate-800' : 'bg-slate-100'
                  }`}
                >
                  <div
                    className="h-full rounded-full bg-[#559E2D] dark:bg-emerald-500 transition-all duration-300"
                    style={{ width: `${curriculumProgressPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* KHỐI C: Multi-Lesson Flashcard Selection Toolbar */}
            <div
              data-testid="home-custom-flashcard-bar"
              className={`rounded-xl border px-3.5 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors ${
                validSelectedIds.length > 0
                  ? isDark
                    ? 'bg-emerald-950/30 border-emerald-700/70'
                    : 'bg-[#F2FAF0] border-[#8CC63F]/80'
                  : isDark
                    ? 'bg-[#0E1625] border-slate-800'
                    : 'bg-slate-50/90 border-slate-200/80'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-[#E8F5E9] dark:bg-emerald-950/80 text-[#2E7D32] dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Layers className="w-4.5 h-4.5" />
                </span>
                <div className="min-w-0">
                  <p
                    data-testid="home-flashcard-selection-summary"
                    className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-50 tabular-nums"
                  >
                    {validSelectedIds.length > 0 ? (
                      <>
                        Đã chọn{' '}
                        <span className="text-[#2E7D32] dark:text-emerald-400">
                          {validSelectedIds.length} bài
                        </span>{' '}
                        ({selectedVocabCount} từ vựng)
                      </>
                    ) : (
                      'Luyện Flashcard tùy chọn (Đơn lẻ hoặc Gộp nhiều bài)'
                    )}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {validSelectedIds.length > 0
                      ? `Bài đã chọn: ${validSelectedIds.map((id) => `Bài ${id}`).join(', ')}`
                      : 'Tích vào ô vuông trên từng thẻ bài học bên dưới để trộn bộ thẻ theo ý muốn.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap shrink-0">
                <button
                  type="button"
                  data-testid="home-select-completed-btn"
                  onClick={handleSelectAllCompleted}
                  className={`px-3 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-slate-900 border-slate-700 text-slate-200 hover:border-emerald-500'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-[#559E2D]'
                  }`}
                >
                  Chọn tất cả bài đã học
                </button>

                {validSelectedIds.length > 0 && (
                  <button
                    type="button"
                    data-testid="home-clear-selection-btn"
                    onClick={handleClearSelection}
                    className={`px-3 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      isDark
                        ? 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                        : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Bỏ chọn hết
                  </button>
                )}

                <button
                  type="button"
                  data-testid="home-start-custom-flashcard-btn"
                  disabled={selectedVocabCount === 0}
                  onClick={() => onStartCustomFlashcards(validSelectedIds)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#559E2D] hover:bg-[#2E7D32] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Bắt đầu luyện Flashcard</span>
                </button>
              </div>
            </div>
          </div>

          {/* Lesson Cards Grid — Wrapped with passive Spotlight Border Glow tracker (#3) */}
          <div ref={lessonSpotlightRef} data-testid="home-lessons-spotlight-grid">
          {curriculum === 'hsk3' ? (
            <div
              className={`grid gap-3 ${
                isMobileMode
                  ? 'grid-cols-1'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {outlines.map(renderLessonCard)}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Tập Thượng (Bài 1–10) */}
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                    HSK 4 · Tập Thượng{' '}
                    <span className="font-cn text-[#2E7D32] dark:text-emerald-400">
                      (四级上 · Bài 1–10)
                    </span>
                  </h3>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                    {hsk4PartA.filter((o) => completedSet.has(o.id)).length}/10
                    bài xong
                  </span>
                </div>
                <div
                  className={`grid gap-3 ${
                    isMobileMode
                      ? 'grid-cols-1'
                      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  }`}
                >
                  {hsk4PartA.map(renderLessonCard)}
                </div>
              </div>

              {/* Tập Hạ (Bài 11–20) */}
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                    HSK 4 · Tập Hạ{' '}
                    <span className="font-cn text-[#2E7D32] dark:text-emerald-400">
                      (四级下 · Bài 11–20)
                    </span>
                  </h3>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                    {hsk4PartB.filter((o) => completedSet.has(o.id)).length}/10
                    bài xong
                  </span>
                </div>
                <div
                  className={`grid gap-3 ${
                    isMobileMode
                      ? 'grid-cols-1'
                      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  }`}
                >
                  {hsk4PartB.map(renderLessonCard)}
                </div>
              </div>
            </div>
          )}
          </div>
        </section>
      </div>
    </div>
  );
}
