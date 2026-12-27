import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Lock,
  X,
} from 'lucide-react';
import { HskCurriculum, LessonData } from '../../types/lesson';
import { WrongWordRecord } from '../../utils/studyProgress';
import {
  ADMIN_NOTE_TAG_OPTIONS,
  AdminNoteTagId,
  AdminVaultNotesStore,
} from '../../utils/adminAuthVault';
import {
  buildAnkiCsvContent,
  buildPrintableNotebookHtml,
  collectStudyNotebookData,
  formatExportFilenameDate,
  StudyNotebookExportSelection,
  triggerCsvDownload,
  triggerPrintableHtmlPrint,
} from '../../utils/studyNotebookExport';
import {
  LIQUID_MODAL_CLOSE_DURATION_S,
  LIQUID_MODAL_CLOSE_EASE,
  LIQUID_MODAL_OPEN_DURATION_S,
  LIQUID_MODAL_OPEN_EASE,
} from '../../utils/uiBatch3Motion';
import { useLiquidModalOrigin } from '../../hooks/useLiquidModalOrigin';

export interface StudyNotebookExportPreset {
  includeAdminNotes?: boolean;
  adminNoteTagFilter?: 'all' | AdminNoteTagId;
  adminPinnedOnly?: boolean;
  vocabCourse?: 'hsk3' | 'hsk4' | 'both';
  currentLessonId?: number;
}

interface StudyNotebookExportModalProps {
  open: boolean;
  isDark: boolean;
  isAdmin: boolean;
  currentCurriculum: HskCurriculum;
  currentLessonId: number;
  adminVaultNotes: AdminVaultNotesStore;
  wrongWords: WrongWordRecord[];
  hsk3Lessons: Record<number, LessonData>;
  hsk4Lessons: Record<number, LessonData>;
  preset?: StudyNotebookExportPreset | null;
  onClose: () => void;
}

export function StudyNotebookExportModal({
  open,
  isDark,
  isAdmin,
  currentCurriculum,
  currentLessonId,
  adminVaultNotes,
  wrongWords,
  hsk3Lessons,
  hsk4Lessons,
  preset,
  onClose,
}: StudyNotebookExportModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const modalOrigin = useLiquidModalOrigin({
    open,
    panelRef,
    fallbackOrigin: '50% 42%',
  });

  const [includeAdminNotes, setIncludeAdminNotes] = useState<boolean>(isAdmin);
  const [adminNoteTagFilter, setAdminNoteTagFilter] = useState<'all' | AdminNoteTagId>('all');
  const [adminPinnedOnly, setAdminPinnedOnly] = useState<boolean>(false);
  const [includeWrongWords, setIncludeWrongWords] = useState<boolean>(true);
  const [includeCourseVocab, setIncludeCourseVocab] = useState<boolean>(true);
  const [vocabCourse, setVocabCourse] = useState<'hsk3' | 'hsk4' | 'both'>(currentCurriculum);
  const [lessonScopeMode, setLessonScopeMode] = useState<'current' | 'all' | 'custom'>('current');
  const [selectedLessonIds, setSelectedLessonIds] = useState<number[]>([currentLessonId]);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Sync defaults & presets whenever modal opens
  useEffect(() => {
    if (!open) return;
    setStatusMessage(null);
    setIncludeAdminNotes(isAdmin ? (preset?.includeAdminNotes ?? true) : false);
    setAdminNoteTagFilter(preset?.adminNoteTagFilter ?? 'all');
    setAdminPinnedOnly(preset?.adminPinnedOnly ?? false);
    setIncludeWrongWords(wrongWords.length > 0);
    setIncludeCourseVocab(true);
    const defaultCourse = preset?.vocabCourse ?? currentCurriculum;
    setVocabCourse(defaultCourse);
    const defaultLesson = preset?.currentLessonId ?? currentLessonId;
    setLessonScopeMode('current');
    setSelectedLessonIds(defaultLesson > 0 ? [defaultLesson] : []);
  }, [open, isAdmin, preset, currentCurriculum, currentLessonId, wrongWords.length]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  const availableLessonIds = useMemo(() => {
    const map =
      vocabCourse === 'hsk4'
        ? hsk4Lessons
        : vocabCourse === 'hsk3'
          ? hsk3Lessons
          : { ...hsk3Lessons, ...hsk4Lessons };
    return Object.keys(map)
      .map(Number)
      .filter((n) => Number.isFinite(n) && n > 0)
      .sort((a, b) => a - b);
  }, [vocabCourse, hsk3Lessons, hsk4Lessons]);

  const resolvedSelectedLessons = useMemo(() => {
    if (lessonScopeMode === 'all') return [];
    if (lessonScopeMode === 'current') {
      return availableLessonIds.includes(currentLessonId)
        ? [currentLessonId]
        : availableLessonIds.slice(0, 1);
    }
    return selectedLessonIds;
  }, [lessonScopeMode, selectedLessonIds, availableLessonIds, currentLessonId]);

  const selection: StudyNotebookExportSelection = useMemo(
    () => ({
      includeAdminNotes: isAdmin && includeAdminNotes,
      adminNoteTagFilter,
      adminPinnedOnly,
      includeWrongWords,
      includeCourseVocab,
      vocabCourse,
      selectedLessonIds: resolvedSelectedLessons,
    }),
    [
      isAdmin,
      includeAdminNotes,
      adminNoteTagFilter,
      adminPinnedOnly,
      includeWrongWords,
      includeCourseVocab,
      vocabCourse,
      resolvedSelectedLessons,
    ]
  );

  const collected = useMemo(
    () =>
      collectStudyNotebookData({
        isAdmin,
        selection,
        adminVaultNotes,
        wrongWords,
        hsk3Lessons,
        hsk4Lessons,
      }),
    [isAdmin, selection, adminVaultNotes, wrongWords, hsk3Lessons, hsk4Lessons]
  );

  const toggleCustomLesson = (lid: number) => {
    setLessonScopeMode('custom');
    setSelectedLessonIds((prev) =>
      prev.includes(lid) ? prev.filter((id) => id !== lid) : [...prev, lid].sort((a, b) => a - b)
    );
  };

  const handlePrintPdf = () => {
    if (collected.totalExportItems === 0) {
      setStatusMessage({
        type: 'error',
        text: 'Chưa có mục nào được chọn để xuất. Hãy chọn ít nhất 1 nguồn dữ liệu có nội dung.',
      });
      return;
    }
    const html = buildPrintableNotebookHtml(collected, new Date());
    const ok = triggerPrintableHtmlPrint(html);
    if (ok) {
      setStatusMessage({
        type: 'success',
        text: `Đã mở bản in chuẩn A4 (${collected.totalVocabCount} từ vựng · ${collected.totalNoteCount} ghi chú). Chọn "Lưu dưới dạng PDF" để lưu file.`,
      });
    } else {
      setStatusMessage({
        type: 'error',
        text: 'Trình duyệt không hỗ trợ mở hộp thoại in trực tiếp. Bạn có thể xuất file Anki/Quizlet (.csv).',
      });
    }
  };

  const handleDownloadCsv = () => {
    if (collected.totalExportItems === 0) {
      setStatusMessage({
        type: 'error',
        text: 'Chưa có mục nào được chọn để xuất. Hãy chọn ít nhất 1 nguồn dữ liệu có nội dung.',
      });
      return;
    }
    const csv = buildAnkiCsvContent(collected);
    const filename = `so-tay-on-thi-hanyu-${formatExportFilenameDate(new Date())}.csv`;
    const ok = triggerCsvDownload(csv, filename);
    if (ok) {
      setStatusMessage({
        type: 'success',
        text: `Đã tải file ${filename} (UTF-8 BOM chuẩn tiếng Trung & tiếng Việt cho Anki / Quizlet).`,
      });
    } else {
      setStatusMessage({
        type: 'error',
        text: 'Không thể tạo tệp tải về trên trình duyệt này.',
      });
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="study-notebook-export-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.2 } }}
          exit={{
            opacity: 0,
            transition: { duration: LIQUID_MODAL_CLOSE_DURATION_S, ease: 'easeIn' },
          }}
          onClick={onClose}
          className="fixed inset-0 z-[72] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Xuất Sổ tay Ôn thi"
            data-testid="study-notebook-export-modal"
            data-liquid-origin={modalOrigin}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{
              opacity: 1,
              scale: 1,
              transition: {
                duration: LIQUID_MODAL_OPEN_DURATION_S,
                ease: LIQUID_MODAL_OPEN_EASE,
              },
            }}
            exit={{
              opacity: 0,
              scale: 0.9,
              transition: {
                duration: LIQUID_MODAL_CLOSE_DURATION_S,
                ease: LIQUID_MODAL_CLOSE_EASE,
              },
            }}
            style={{ transformOrigin: modalOrigin, willChange: 'transform, opacity' }}
            className={`w-full max-w-xl rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[90dvh] ${
              isDark
                ? 'bg-[#0F172A] border-slate-700 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            {/* Header */}
            <div
              className={`px-4 sm:px-5 py-3.5 border-b flex items-center justify-between gap-3 ${
                isDark
                  ? 'border-slate-800 bg-slate-900/90'
                  : 'border-slate-200 bg-[#F7FBF4]'
              }`}
            >
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-extrabold flex items-center gap-2">
                  <span aria-hidden="true">📤</span>
                  <span>Xuất Sổ tay Ôn thi</span>
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Tạo bản in chuẩn A4 (Lưu PDF) hoặc file thẻ Anki / Quizlet (.csv) ngay trên máy.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng hộp thoại xuất sổ tay"
                className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body: Selectable Sources */}
            <div className="p-4 sm:p-5 space-y-3 min-w-0 overflow-y-auto overflow-x-hidden slide-scroll">
              {/* Source 1: Admin Vault Notes (STRICTLY ADMIN-ONLY) */}
              {isAdmin && (
                <div
                  data-testid="notebook-source-admin-notes"
                  className={`rounded-xl border p-3 space-y-2.5 ${
                    includeAdminNotes
                      ? isDark
                        ? 'bg-amber-950/30 border-amber-600/60'
                        : 'bg-amber-50/75 border-amber-300'
                      : isDark
                        ? 'bg-slate-800/50 border-slate-700'
                        : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      data-testid="notebook-checkbox-admin-notes"
                      checked={includeAdminNotes}
                      onChange={(e) => setIncludeAdminNotes(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#559E2D] cursor-pointer shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-extrabold inline-flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          <span>Kho ghi chú Admin</span>
                        </span>
                        <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                          {collected.adminNotes.length} ghi chú
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Xuất tất cả ghi chú hoặc lọc riêng theo thẻ màu / mục đã ghim.
                      </p>
                    </div>
                  </label>

                  {includeAdminNotes && (
                    <div className="pl-6 space-y-2">
                      <div className="flex items-center flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => setAdminNoteTagFilter('all')}
                          className={`px-2 py-0.5 rounded-full border text-[10px] font-bold cursor-pointer ${
                            adminNoteTagFilter === 'all'
                              ? 'bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-white'
                              : isDark
                                ? 'bg-slate-800 border-slate-700 text-slate-300'
                                : 'bg-white border-slate-300 text-slate-600'
                          }`}
                        >
                          Tất cả ghi chú
                        </button>
                        {ADMIN_NOTE_TAG_OPTIONS.map((opt) => {
                          const active = adminNoteTagFilter === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setAdminNoteTagFilter(active ? 'all' : opt.id)}
                              className={`px-2 py-0.5 rounded-full border text-[10px] font-bold cursor-pointer ${
                                active ? opt.chipActiveClass : opt.chipIdleClass
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>

                      <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 dark:text-amber-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={adminPinnedOnly}
                          onChange={(e) => setAdminPinnedOnly(e.target.checked)}
                          className="w-3.5 h-3.5 accent-amber-500 cursor-pointer"
                        />
                        <span>📌 Chỉ xuất ghi chú đã ghim</span>
                      </label>
                    </div>
                  )}
                </div>
              )}

              {/* Source 2: Wrong Words List */}
              <div
                data-testid="notebook-source-wrong-words"
                className={`rounded-xl border p-3 ${
                  includeWrongWords
                    ? isDark
                      ? 'bg-rose-950/25 border-rose-700/60'
                      : 'bg-rose-50/70 border-rose-200'
                    : isDark
                      ? 'bg-slate-800/50 border-slate-700'
                      : 'bg-slate-50 border-slate-200'
                }`}
              >
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    data-testid="notebook-checkbox-wrong-words"
                    checked={includeWrongWords}
                    onChange={(e) => setIncludeWrongWords(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#559E2D] cursor-pointer shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold">
                        Danh sách Từ vựng hay sai
                      </span>
                      <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300 tabular-nums">
                        {wrongWords.length} từ
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Tổng hợp các từ hay trả lời sai từ Flashcard, Trò chơi và Thi thử.
                    </p>
                  </div>
                </label>
              </div>

              {/* Source 3: Course / Lesson Vocab Table */}
              <div
                data-testid="notebook-source-course-vocab"
                className={`rounded-xl border p-3 space-y-2.5 ${
                  includeCourseVocab
                    ? isDark
                      ? 'bg-emerald-950/25 border-emerald-700/60'
                      : 'bg-emerald-50/60 border-emerald-200'
                    : isDark
                      ? 'bg-slate-800/50 border-slate-700'
                      : 'bg-slate-50 border-slate-200'
                }`}
              >
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    data-testid="notebook-checkbox-course-vocab"
                    checked={includeCourseVocab}
                    onChange={(e) => setIncludeCourseVocab(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#559E2D] cursor-pointer shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold">
                        Bảng Từ vựng theo khóa / bài
                      </span>
                      <span className="text-[11px] font-bold text-[#2E7D32] dark:text-emerald-300 tabular-nums">
                        {collected.courseVocab.length} từ
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Chọn nhanh khóa HSK 3, HSK 4 hoặc từng bài cụ thể để in ôn tập.
                    </p>
                  </div>
                </label>

                {includeCourseVocab && (
                  <div className="pl-6 space-y-2">
                    {/* Course Selector */}
                    <div className="flex items-center flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'hsk3', label: 'HSK 3' },
                          { id: 'hsk4', label: 'HSK 4' },
                          { id: 'both', label: 'Cả HSK 3 + 4' },
                        ] as const
                      ).map((c) => {
                        const active = vocabCourse === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            data-testid={`notebook-course-${c.id}`}
                            onClick={() => {
                              setVocabCourse(c.id);
                              if (c.id === 'both') {
                                setLessonScopeMode('all');
                              }
                            }}
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                              active
                                ? 'bg-[#559E2D] border-[#2E7D32] text-white'
                                : isDark
                                  ? 'bg-slate-800 border-slate-700 text-slate-300'
                                  : 'bg-white border-slate-300 text-slate-700'
                            }`}
                          >
                            {c.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Lesson Scope Mode */}
                    <div className="flex items-center flex-wrap gap-1.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          setLessonScopeMode('current');
                          setSelectedLessonIds([currentLessonId]);
                        }}
                        className={`px-2 py-0.5 rounded-md border font-bold cursor-pointer ${
                          lessonScopeMode === 'current'
                            ? 'bg-emerald-600 border-emerald-700 text-white'
                            : isDark
                              ? 'bg-slate-800 border-slate-700 text-slate-300'
                              : 'bg-white border-slate-300 text-slate-600'
                        }`}
                      >
                        Bài đang học (Bài {currentLessonId})
                      </button>
                      <button
                        type="button"
                        onClick={() => setLessonScopeMode('all')}
                        className={`px-2 py-0.5 rounded-md border font-bold cursor-pointer ${
                          lessonScopeMode === 'all'
                            ? 'bg-emerald-600 border-emerald-700 text-white'
                            : isDark
                              ? 'bg-slate-800 border-slate-700 text-slate-300'
                              : 'bg-white border-slate-300 text-slate-600'
                        }`}
                      >
                        Tất cả các bài ({availableLessonIds.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setLessonScopeMode('custom')}
                        className={`px-2 py-0.5 rounded-md border font-bold cursor-pointer ${
                          lessonScopeMode === 'custom'
                            ? 'bg-emerald-600 border-emerald-700 text-white'
                            : isDark
                              ? 'bg-slate-800 border-slate-700 text-slate-300'
                              : 'bg-white border-slate-300 text-slate-600'
                        }`}
                      >
                        Chọn từng bài
                      </button>
                    </div>

                    {lessonScopeMode === 'custom' && (
                      <div className="flex items-center flex-wrap gap-1 max-h-24 overflow-y-auto slide-scroll pt-0.5">
                        {availableLessonIds.map((lid) => {
                          const picked = selectedLessonIds.includes(lid);
                          return (
                            <button
                              key={lid}
                              type="button"
                              onClick={() => toggleCustomLesson(lid)}
                              className={`px-2 py-0.5 rounded border text-[10px] font-bold tabular-nums cursor-pointer ${
                                picked
                                  ? 'bg-[#559E2D] border-[#2E7D32] text-white'
                                  : isDark
                                    ? 'bg-slate-900 border-slate-700 text-slate-300'
                                    : 'bg-white border-slate-300 text-slate-700'
                              }`}
                            >
                              Bài {lid}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Live Count Summary */}
              <div
                data-testid="notebook-export-summary"
                className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-bold ${
                  isDark
                    ? 'bg-slate-900/90 border-slate-700 text-slate-200'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <span>Tổng dữ liệu sẽ xuất:</span>
                <span className="tabular-nums text-[#2E7D32] dark:text-emerald-300">
                  {collected.totalVocabCount} từ vựng
                  {isAdmin ? ` · ${collected.totalNoteCount} ghi chú` : ''}
                </span>
              </div>

              {/* Status Feedback */}
              {statusMessage && (
                <div
                  data-testid="notebook-export-status"
                  role="status"
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold flex items-start gap-2 ${
                    statusMessage.type === 'success'
                      ? isDark
                        ? 'bg-emerald-950/50 border-emerald-700/70 text-emerald-300'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : isDark
                        ? 'bg-rose-950/50 border-rose-700/70 text-rose-300'
                        : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  {statusMessage.type === 'success' && (
                    <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{statusMessage.text}</span>
                </div>
              )}
            </div>

            {/* Footer: 2 Export Buttons */}
            <div
              className={`px-4 sm:px-5 py-3.5 border-t grid grid-cols-1 sm:grid-cols-2 gap-2.5 ${
                isDark
                  ? 'border-slate-800 bg-slate-900/90'
                  : 'border-slate-200 bg-slate-50/80'
              }`}
            >
              <button
                type="button"
                data-testid="notebook-export-print-btn"
                disabled={collected.totalExportItems === 0}
                onClick={handlePrintPdf}
                className="min-h-[42px] inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[#559E2D] hover:bg-[#2E7D32] disabled:opacity-50 text-white text-xs font-extrabold shadow-xs transition-colors cursor-pointer"
              >
                <span>🖨️ Xuất Bản In / Lưu PDF (A4)</span>
              </button>

              <button
                type="button"
                data-testid="notebook-export-csv-btn"
                disabled={collected.totalExportItems === 0}
                onClick={handleDownloadCsv}
                className={`min-h-[42px] inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-extrabold disabled:opacity-50 transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-sky-300'
                    : 'bg-white hover:bg-sky-50 border-sky-300 text-sky-800'
                }`}
              >
                <span>🗂️ Xuất File Anki / Quizlet (.csv)</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
