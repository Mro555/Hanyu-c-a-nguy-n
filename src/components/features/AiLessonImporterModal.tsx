import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Loader2, Sparkles, X } from 'lucide-react';
import { HskCurriculum, LessonData, LessonOutline } from '../../types/lesson';
import { validateAndNormalizeLesson } from '../../utils/chinese';
import { CURRICULUM_META } from '../../utils/curriculum';
import { SPRING_PRESETS } from '../../utils/liquidPhysics';

interface AiLessonImporterModalProps {
  open: boolean;
  curriculum?: HskCurriculum;
  defaultLessonId: number;
  outlines: LessonOutline[];
  onClose: () => void;
  onLessonCreated: (lesson: LessonData) => void;
}

const SAMPLE_LESSON_2_TEXT = `第二课 房间里又干净又安静 (Fángjiān lǐ yòu gānjìng yòu ānjìng)
生词：
1. 干净 (gānjìng) 形 - sạch sẽ
2. 安静 (ānjìng) 形 - yên tĩnh
3. 搬 (bān) 动 - chuyển (nhà, đồ đạc)
4. 方便 (fāngbiàn) 形 - thuận tiện
5. 附近 (fùjìn) 名 - gần đây, xung quanh
6. 环境 (huánjìng) 名 - môi trường

语法：
1. 又……又…… (Vừa... vừa...): Biểu thị hai đặc điểm cùng tồn tại. Ví dụ: 这个房间又干净又安静。

课文一：在宿舍楼下
王一雪：李文，你的新房间怎么样？
李文：非常好，房间里又干净又安静，而且附近有超市和地铁站，生活很方便。
王一雪：那太好了，周末我帮你一起搬行李吧！`;

export function AiLessonImporterModal({
  open,
  curriculum = 'hsk3',
  defaultLessonId,
  outlines,
  onClose,
  onLessonCreated,
}: AiLessonImporterModalProps) {
  const meta = CURRICULUM_META[curriculum];
  const [lessonNumber, setLessonNumber] = useState(defaultLessonId);
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setLessonNumber(defaultLessonId);
      setError(null);
    }
  }, [open, defaultLessonId, curriculum]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = rawText.trim();
    if (trimmed.length < 20) {
      setError(`Vui lòng dán nội dung từ file PDF New ${meta.shortLabel} (tối thiểu 20 ký tự).`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/parse-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: trimmed, lessonNumber }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Không thể chuyển đổi nội dung bài học.');
      }

      const normalized = validateAndNormalizeLesson(
        payload.lesson,
        lessonNumber,
        curriculum
      );
      onLessonCreated(normalized);
      setRawText('');
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Đã xảy ra lỗi khi gọi Gemini AI. Vui lòng thử lại.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="ai-importer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.22 } }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Nhập hoặc tạo bài học mới bằng AI Gemini"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: {
                type: 'spring',
                stiffness: SPRING_PRESETS.panelOpen.stiffness,
                damping: SPRING_PRESETS.panelOpen.damping,
                mass: SPRING_PRESETS.panelOpen.mass,
              },
            }}
            exit={{
              opacity: 0,
              scale: 0.96,
              y: 10,
              transition: {
                type: 'spring',
                stiffness: SPRING_PRESETS.panelClose.stiffness,
                damping: SPRING_PRESETS.panelClose.damping,
                mass: SPRING_PRESETS.panelClose.mass,
              },
            }}
            style={{ willChange: 'transform, opacity' }}
            className="ios-glass w-full max-w-2xl rounded-2xl bg-white border-2 border-[#2E7D32] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="bg-[#559E2D] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#FFC107]" />
                <div>
                  <h2 className="text-base font-extrabold">
                    Nhập / Tạo bài học mới bằng AI (Gemini)
                  </h2>
                  <p className="text-xs text-white/90">
                    Dán văn bản PDF New {meta.shortLabel} → Tự động dựng trọn bộ slide 16:9 chuẩn 汉语 của Nguyên
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng hộp thoại nhập bài bằng AI"
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto slide-scroll">
              <div className="flex items-end justify-between gap-3 flex-wrap">
                <div className="flex-1 min-w-[200px]">
                  <label
                    htmlFor="ai-lesson-select"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Chọn vị trí bài học trong giáo trình ({meta.rangeLabel})
                  </label>
                  <select
                    id="ai-lesson-select"
                    value={lessonNumber}
                    onChange={(e) => setLessonNumber(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 focus:border-[#559E2D] focus:outline-none"
                  >
                    {outlines.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.lessonNumberCn} · {o.titleCn} ({o.titleVn})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setLessonNumber(2);
                    setRawText(SAMPLE_LESSON_2_TEXT);
                    setError(null);
                  }}
                  className="oppo-water-btn-soft-green inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold text-[#2E7D32] cursor-pointer whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Dán mẫu Bài 2 để thử</span>
                </button>
              </div>

              <div>
                <label
                  htmlFor="ai-raw-text"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Nội dung văn bản giáo trình (Từ mới, Ngữ pháp, Bài khóa từ PDF New {meta.shortLabel})
                </label>
                <textarea
                  id="ai-raw-text"
                  rows={9}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder={`Dán đoạn chữ Hán từ file PDF New ${meta.shortLabel} (ví dụ: tiêu đề bài, danh sách 生词, mục 语法 và hội thoại 课文)...`}
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm font-cn text-slate-800 focus:border-[#559E2D] focus:outline-none resize-y"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-[#D32F2F]"
                >
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="oppo-water-btn px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="oppo-water-btn-green inline-flex items-center gap-2 px-5 py-2 rounded-xl border text-white text-xs sm:text-sm font-bold disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang chuyển đổi thành bộ slide...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Dựng bộ Slide tương tác ngay</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
