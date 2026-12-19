import { BookOpen, CheckCircle2, Sparkles, X } from 'lucide-react';
import { LessonData, LessonOutline } from '../../types/lesson';

interface LessonSidebarProps {
  open: boolean;
  outlines: LessonOutline[];
  loadedLessons: Record<number, LessonData>;
  currentLessonId: number;
  onSelectLesson: (lessonId: number) => void;
  onOpenAiImporter: (targetLessonId: number) => void;
  onClose: () => void;
}

export function LessonSidebar({
  open,
  outlines,
  loadedLessons,
  currentLessonId,
  onSelectLesson,
  onOpenAiImporter,
  onClose,
}: LessonSidebarProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label="Danh mục 18 bài Giáo trình New HSK 3"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-sm bg-white h-full shadow-2xl border-r-2 border-[#2E7D32] flex flex-col">
        <div className="bg-[#559E2D] text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold">Giáo trình New HSK 3 (3.0)</h2>
            <p className="text-xs text-white/90">Danh mục 18 bài học · 新HSK教程3</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng danh mục bài học"
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AI Create/Import CTA */}
        <div className="p-3 bg-[#F7FBF4] border-b border-slate-200">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAiImporter(2);
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#FFC107] text-slate-900 text-xs sm:text-sm font-extrabold hover:bg-[#FFB300] shadow-xs transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Nhập / Tạo bài học mới bằng AI (Gemini)</span>
          </button>
        </div>

        {/* Lesson List 1..18 */}
        <div className="flex-1 overflow-y-auto slide-scroll divide-y divide-slate-100">
          {outlines.map((outline) => {
            const loaded = loadedLessons[outline.id];
            const isReady = Boolean(loaded);
            const isCurrent = outline.id === currentLessonId;

            return (
              <div
                key={outline.id}
                className={`px-4 py-3 transition-colors ${
                  isCurrent ? 'bg-[#E8F5E9]' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (isReady) {
                        onSelectLesson(outline.id);
                        onClose();
                      } else {
                        onClose();
                        onOpenAiImporter(outline.id);
                      }
                    }}
                    className="flex-1 text-left cursor-pointer min-w-0"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-cn text-xs font-extrabold text-[#2E7D32] shrink-0">
                        {outline.lessonNumberCn}
                      </span>
                      <span className="font-cn text-sm font-bold text-slate-900 truncate">
                        {loaded?.titleCn ?? outline.titleCn}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700 mt-0.5 truncate">
                      {loaded?.titleVn ?? outline.titleVn}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                      {outline.topicVn}
                    </p>
                  </button>

                  <div className="shrink-0 flex flex-col items-end gap-1">
                    {isReady ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2E7D32]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{loaded.isCustom ? 'AI tạo' : 'Đầy đủ'}</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAiImporter(outline.id);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0277BD] hover:underline cursor-pointer"
                      >
                        <BookOpen className="w-3 h-3" />
                        <span>Tạo bằng AI</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
