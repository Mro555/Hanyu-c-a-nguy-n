import { Award, BookMarked, CheckCircle2, Layers, RotateCcw } from 'lucide-react';
import { HskCurriculum, LessonData } from '../../types/lesson';
import { HomeworkLessonProgress } from '../../data/homework';
import { DIVIDER_INK_IMAGE } from '../../data/lessonsData';
import { CURRICULUM_META } from '../../utils/curriculum';

interface EndingSlideProps {
  curriculum?: HskCurriculum;
  lesson: LessonData;
  visitedCount: number;
  totalSlides: number;
  bookmarkedCount: number;
  exerciseScoreSummary: { correct: number; total: number };
  homeworkProgress?: HomeworkLessonProgress | null;
  onOpenFlashcards: () => void;
  onOpenHomework: () => void;
  onRestartLesson: () => void;
  isMobileMode?: boolean;
}

export function EndingSlide({
  curriculum,
  lesson,
  visitedCount,
  totalSlides,
  bookmarkedCount,
  exerciseScoreSummary,
  homeworkProgress = null,
  onOpenFlashcards,
  onOpenHomework,
  onRestartLesson,
  isMobileMode = false,
}: EndingSlideProps) {
  const activeCurriculum: HskCurriculum = curriculum ?? lesson.curriculum ?? 'hsk3';
  const curriculumLabel = CURRICULUM_META[activeCurriculum].shortLabel;
  const progressPct = Math.min(100, Math.round((visitedCount / Math.max(1, totalSlides)) * 100));

  if (isMobileMode) {
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center px-5 py-6 overflow-y-auto slide-scroll bg-white">
        <img
          src={DIVIDER_INK_IMAGE}
          alt="Nền thủy mặc trang kết thúc"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-60 pointer-events-none select-none"
        />

        <div className="relative z-10 w-full flex flex-col items-center text-center my-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#559E2D] text-white text-xs font-extrabold tracking-wide shadow-xs mb-3">
            <Award className="w-4 h-4 text-[#FFC107]" />
            <span>{curriculumLabel} (3.0) · {lesson.lessonNumberCn}</span>
          </div>

          <h2 className="font-kaiti text-4xl font-black text-[#D32F2F] tracking-wider mb-2">
            感谢观看！
          </h2>
          <p className="text-sm font-bold text-slate-800 leading-relaxed mb-4">
            Chúc mừng bạn đã hoàn thành bài học “{lesson.titleCn}” ({lesson.titleVn})
          </p>

          <div className="grid grid-cols-3 gap-2 w-full bg-white/95 border border-[#8CC63F] rounded-xl p-3 shadow-sm mb-4">
            <div className="text-center">
              <p className="text-[11px] font-medium text-slate-500">Tiến độ</p>
              <p className="text-xl font-extrabold text-[#2E7D32] tabular-nums">
                {progressPct}%
              </p>
              <p className="text-[10px] text-slate-500 tabular-nums">
                {visitedCount}/{totalSlides} slide
              </p>
            </div>
            <div className="text-center border-x border-slate-200 px-1.5">
              <p className="text-[11px] font-medium text-slate-500">Đã lưu</p>
              <p className="text-xl font-extrabold text-[#D97706] tabular-nums">
                {bookmarkedCount}
              </p>
              <p className="text-[10px] text-slate-500">từ vựng</p>
            </div>
            <div className="text-center">
              <p className="text-[11px] font-medium text-slate-500">BTVN</p>
              <p className="text-xl font-extrabold text-[#0277BD] tabular-nums">
                {homeworkProgress
                  ? `${homeworkProgress.bestCorrect}/${homeworkProgress.total}`
                  : exerciseScoreSummary.total > 0
                    ? `${exerciseScoreSummary.correct}/${exerciseScoreSummary.total}`
                    : `${lesson.vocabulary.length} từ`}
              </p>
              <p className="text-[10px] text-slate-500">
                {homeworkProgress
                  ? `đã làm (${homeworkProgress.bestPercentage}%)`
                  : exerciseScoreSummary.total > 0
                    ? 'đúng'
                    : 'sẵn sàng'}
              </p>
            </div>
          </div>

          <div className="w-full flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onOpenFlashcards}
              className="oppo-water-btn-green w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border text-white text-sm font-bold transition-colors cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>Ôn tập Flashcard ngay</span>
            </button>
            <button
              type="button"
              data-testid="ending-homework-btn"
              onClick={onOpenHomework}
              className="oppo-water-btn-amber w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border text-white text-sm font-extrabold transition-colors cursor-pointer"
            >
              <span aria-hidden="true">📝</span>
              <span>Bài tập về nhà</span>
              {homeworkProgress && (
                <span className="inline-flex items-center gap-0.5 text-xs font-bold tabular-nums opacity-95">
                  · {homeworkProgress.bestCorrect}/{homeworkProgress.total}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={onRestartLesson}
              className="oppo-water-btn w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Xem lại từ đầu</span>
            </button>
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-slate-500">
            <BookMarked className="w-3.5 h-3.5 text-[#559E2D]" />
            <span>Học chắc mỗi ngày cùng 汉语 của Nguyên</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex flex-col items-center px-6 py-6 overflow-y-auto slide-scroll bg-white">
      <img
        src={DIVIDER_INK_IMAGE}
        alt="Nền thủy mặc trang kết thúc"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-65 pointer-events-none select-none"
      />

      <div className="relative z-10 flex flex-col items-center text-center max-w-2xl my-auto">
        {/* HSK (3.0) Golden-Green Emblem */}
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#559E2D] text-white text-xs sm:text-sm font-extrabold tracking-wide shadow-xs mb-3">
          <Award className="w-4 h-4 text-[#FFC107]" />
          <span>{curriculumLabel} (3.0) · {lesson.lessonNumberCn}</span>
        </div>

        <h2 className="font-kaiti text-5xl sm:text-6xl font-black text-[#D32F2F] tracking-wider mb-2">
          感谢观看！
        </h2>
        <p className="text-sm sm:text-base font-bold text-slate-800 mb-4">
          Chúc mừng bạn đã hoàn thành bài học “{lesson.titleCn}” ({lesson.titleVn})
        </p>

        {/* Lesson Progress Summary Strip */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-xl bg-white/95 border border-[#8CC63F] rounded-xl p-3.5 shadow-sm mb-5">
          <div className="text-center">
            <p className="text-[11px] font-medium text-slate-500">Tiến độ xem slide</p>
            <p className="text-xl sm:text-2xl font-extrabold text-[#2E7D32] tabular-nums">
              {progressPct}%
            </p>
            <p className="text-[11px] text-slate-500 tabular-nums">
              {visitedCount}/{totalSlides} slide
            </p>
          </div>
          <div className="text-center border-x border-slate-200 px-2">
            <p className="text-[11px] font-medium text-slate-500">Sổ từ đã lưu</p>
            <p className="text-xl sm:text-2xl font-extrabold text-[#D97706] tabular-nums">
              {bookmarkedCount}
            </p>
            <p className="text-[11px] text-slate-500">từ vựng Flashcard</p>
          </div>
          <div className="text-center">
            <p className="text-[11px] font-medium text-slate-500">
              {homeworkProgress ? 'Bài tập về nhà' : 'Bài tập đã chấm'}
            </p>
            <p className="text-xl sm:text-2xl font-extrabold text-[#0277BD] tabular-nums">
              {homeworkProgress
                ? `${homeworkProgress.bestCorrect}/${homeworkProgress.total}`
                : exerciseScoreSummary.total > 0
                  ? `${exerciseScoreSummary.correct}/${exerciseScoreSummary.total}`
                  : `${lesson.vocabulary.length} từ`}
            </p>
            <p className="text-[11px] text-slate-500">
              {homeworkProgress ? (
                <span
                  data-testid="ending-homework-status"
                  className="inline-flex items-center gap-1 font-bold text-[#2E7D32]"
                >
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  Đã làm · {homeworkProgress.bestPercentage}%
                </span>
              ) : exerciseScoreSummary.total > 0 ? (
                'câu trả lời đúng'
              ) : (
                'sẵn sàng ôn tập'
              )}
            </p>
          </div>
        </div>

        {/* Action Buttons — Single Row with Flashcard, Bài tập về nhà, and Restart */}
        <div
          data-no-slide-scale="true"
          className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
        >
          <button
            type="button"
            onClick={onOpenFlashcards}
            className="oppo-water-btn-green inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl border text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>Ôn tập Flashcard ngay</span>
          </button>

          <button
            type="button"
            data-testid="ending-homework-btn"
            onClick={onOpenHomework}
            className="oppo-water-btn-amber inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl border text-white text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap"
          >
            <span aria-hidden="true">📝</span>
            <span>Bài tập về nhà</span>
            {homeworkProgress && (
              <span className="text-xs font-bold tabular-nums opacity-95">
                ({homeworkProgress.bestCorrect}/{homeworkProgress.total})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onRestartLesson}
            className="oppo-water-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-slate-700 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>Xem lại từ đầu</span>
          </button>
        </div>

        <div className="mt-3.5 inline-flex items-center gap-1.5 text-xs text-slate-500">
          <BookMarked className="w-3.5 h-3.5 text-[#559E2D]" />
          <span>Học chắc mỗi ngày cùng 汉语 của Nguyên</span>
        </div>
      </div>
    </div>
  );
}
