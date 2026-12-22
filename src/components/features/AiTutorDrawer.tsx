import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  BookMarked,
  Check,
  CheckCircle2,
  HelpCircle,
  Loader2,
  Pin,
  RefreshCw,
  Send,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import {
  AiTutorContext,
  AiTutorFollowUpMessage,
  AiTutorStructuredResult,
  formatTutorResultForAdminVault,
  requestAiTutorExplanation,
  requestAiTutorFollowUp,
} from '../../utils/aiTutorClient';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import { TonePinyin } from '../shared/TonePinyin';

interface AiTutorDrawerProps {
  open: boolean;
  selectedText: string;
  context: AiTutorContext;
  speechRate: number;
  isDark: boolean;
  onSaveToAdminVault: (noteId: string, label: string, content: string) => void;
  onClose: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function AiTutorDrawer({
  open,
  selectedText,
  context,
  speechRate,
  isDark,
  onSaveToAdminVault,
  onClose,
}: AiTutorDrawerProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiTutorStructuredResult | null>(null);
  const [selectedQuizIdx, setSelectedQuizIdx] = useState<number | null>(null);

  // Follow-up chat state
  const [followUps, setFollowUps] = useState<AiTutorFollowUpMessage[]>([]);
  const [followUpInput, setFollowUpInput] = useState('');
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [followUpError, setFollowUpError] = useState<string | null>(null);

  // Admin Vault 1-click save feedback
  const [savedToVault, setSavedToVault] = useState(false);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

  const { curriculum, lessonId, lessonTitleCn, lessonTitleVn, slideLabel } = context;

  const fetchExplanation = useCallback(
    async (text: string, signal?: AbortSignal) => {
      if (!text.trim()) return;
      setLoading(true);
      setError(null);
      setResult(null);
      setSelectedQuizIdx(null);
      setFollowUps([]);
      setFollowUpError(null);
      setSavedToVault(false);

      try {
        const data = await requestAiTutorExplanation(
          text,
          { curriculum, lessonId, lessonTitleCn, lessonTitleVn, slideLabel },
          signal
        );
        if (signal?.aborted) return;
        setResult(data);
      } catch (err) {
        if (signal?.aborted) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Không thể kết nối Gia sư AI. Vui lòng thử lại.'
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [curriculum, lessonId, lessonTitleCn, lessonTitleVn, slideLabel]
  );

  // Auto-fetch whenever drawer opens for a highlighted Chinese selection
  useEffect(() => {
    if (!open || !selectedText.trim()) return;
    const controller = new AbortController();
    fetchExplanation(selectedText, controller.signal);
    return () => {
      controller.abort();
      stopSpeaking();
    };
  }, [open, selectedText, fetchExplanation]);

  // Escape key closes drawer cleanly
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  const handleSendFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = followUpInput.trim();
    if (!q || followUpLoading || !result) return;

    const userMsg: AiTutorFollowUpMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
    };
    const nextHistory = [...followUps, userMsg];
    setFollowUps(nextHistory);
    setFollowUpInput('');
    setFollowUpError(null);
    setFollowUpLoading(true);
    setSavedToVault(false);

    try {
      const reply = await requestAiTutorFollowUp({
        selectedText,
        context,
        initialExplanationVn: result.explanationVn,
        history: nextHistory.map((m) => ({ role: m.role, content: m.content })),
        question: q,
      });

      setFollowUps((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: reply.answerVn,
          exampleCn: reply.exampleCn?.trim() || undefined,
          examplePinyin: reply.examplePinyin?.trim() || undefined,
          exampleVn: reply.exampleVn?.trim() || undefined,
        },
      ]);

      window.setTimeout(() => {
        scrollBodyRef.current?.scrollTo({
          top: scrollBodyRef.current.scrollHeight,
          behavior: 'smooth',
        });
      }, 60);
    } catch (err) {
      setFollowUpError(
        err instanceof Error
          ? err.message
          : 'Không thể gửi câu hỏi tiếp theo tới Gia sư AI.'
      );
    } finally {
      setFollowUpLoading(false);
    }
  };

  const handleSaveVault = () => {
    if (!result) return;
    const formatted = formatTutorResultForAdminVault(
      selectedText,
      context,
      result,
      followUps
    );
    const shortTerm =
      selectedText.length > 24 ? `${selectedText.slice(0, 24)}…` : selectedText;
    const noteId = `ai_tutor_${selectedText.slice(0, 40)}`;
    const label = `✨ Gia sư AI: ${shortTerm}`;
    onSaveToAdminVault(noteId, label, formatted);
    setSavedToVault(true);
  };

  if (!open || typeof document === 'undefined') {
    return null;
  }

  const courseLabel = context.curriculum === 'hsk4' ? 'HSK 4' : 'HSK 3';

  return createPortal(
    <div
      data-testid="ai-tutor-drawer-overlay"
      className="fixed inset-0 z-[80] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Gia sư AI giải thích ${selectedText}`}
    >
      {/* Subtle Backdrop (keeps current slide visible on the left) */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/35 backdrop-blur-[2px] transition-opacity"
        aria-hidden="true"
      />

      {/* Right Slide-Over Panel */}
      <aside
        data-testid="ai-tutor-drawer"
        className="relative z-10 w-full max-w-[470px] h-dvh flex flex-col border-l shadow-2xl transition-colors bg-white border-slate-200 text-slate-900 dark:bg-[#0F172A] dark:border-slate-700 dark:text-slate-100"
      >
        {/* Drawer Header */}
        <div className="shrink-0 px-4 py-3.5 border-b bg-[#F8FAFC] border-slate-200/90 dark:bg-[#131D2E] dark:border-slate-800">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-indigo-700 dark:text-indigo-300">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Gia sư AI · Admin Pro</span>
                </span>
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500">
                  ·
                </span>
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  {courseLabel} · Bài {context.lessonId}
                </span>
              </div>

              <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                <h2
                  data-testid="ai-tutor-selected-text"
                  className="font-cn text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white leading-snug break-words"
                >
                  {selectedText}
                </h2>
                <button
                  type="button"
                  onClick={() => speakChinese(selectedText, speechRate)}
                  aria-label={`Đọc mẫu ${selectedText}`}
                  className="p-1.5 rounded-lg bg-amber-100/80 dark:bg-amber-950/60 text-[#E65100] dark:text-amber-300 hover:bg-amber-200/80 dark:hover:bg-amber-900/70 transition-colors cursor-pointer shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {result?.pinyin && (
                <p className="mt-0.5 text-sm font-bold">
                  <TonePinyin pinyin={result.pinyin} colored={true} />
                </p>
              )}
            </div>

            <button
              type="button"
              data-testid="ai-tutor-close-btn"
              onClick={onClose}
              aria-label="Đóng bảng Gia sư AI"
              className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div
          ref={scrollBodyRef}
          className="flex-1 min-h-0 overflow-y-auto slide-scroll px-4 py-4 space-y-4"
        >
          {loading && (
            <div
              data-testid="ai-tutor-loading"
              className="space-y-3 py-2"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-300">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>
                  Gia sư AI đang phân tích ngữ cảnh {courseLabel} Bài {context.lessonId}...
                </span>
              </div>
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-3.5 space-y-2 animate-pulse ${
                    isDark
                      ? 'bg-slate-900/70 border-slate-800'
                      : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <div className="h-3.5 w-40 rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-3 w-full rounded bg-slate-200/80 dark:bg-slate-800" />
                  <div className="h-3 w-4/5 rounded bg-slate-200/80 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <div
              data-testid="ai-tutor-error"
              className="rounded-2xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/80 dark:bg-rose-950/40 p-4 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-extrabold text-rose-800 dark:text-rose-200">
                    Chưa thể nhận phản hồi từ Gia sư AI
                  </p>
                  <p className="text-xs leading-relaxed text-rose-700 dark:text-rose-300">
                    {error}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => fetchExplanation(selectedText)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Thử hỏi lại</span>
              </button>
            </div>
          )}

          {!loading && result && (
            <div data-testid="ai-tutor-result" className="space-y-3.5">
              {/* Section 1: Giải thích sắc thái & Cách dùng */}
              <section
                className={`rounded-2xl border p-3.5 space-y-1.5 ${
                  isDark
                    ? 'bg-[#131D2E] border-slate-800'
                    : 'bg-[#F8FAFC] border-slate-200/90'
                }`}
              >
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                  1. Giải thích sắc thái &amp; Cách dùng
                </h3>
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                  {result.explanationVn}
                </p>
              </section>

              {/* Section 2: Phân biệt từ / cấu trúc dễ nhầm */}
              {result.comparisons.length > 0 && (
                <section
                  className={`rounded-2xl border p-3.5 space-y-2.5 ${
                    isDark
                      ? 'bg-[#131D2E] border-slate-800'
                      : 'bg-amber-50/40 border-amber-200/80'
                  }`}
                >
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    2. Phân biệt từ / cấu trúc dễ nhầm
                  </h3>
                  <div className="space-y-2">
                    {result.comparisons.map((comp, i) => (
                      <div
                        key={`${comp.term}-${i}`}
                        className={`rounded-xl border px-3 py-2.5 ${
                          isDark
                            ? 'bg-slate-900/70 border-slate-800'
                            : 'bg-white border-amber-200/70'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <span className="font-cn text-base font-extrabold text-slate-900 dark:text-white">
                              {comp.term}
                            </span>
                            {comp.pinyin && (
                              <span className="text-xs font-bold">
                                <TonePinyin pinyin={comp.pinyin} colored={true} />
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => speakChinese(comp.term, speechRate)}
                            aria-label={`Đọc ${comp.term}`}
                            className="p-1 rounded-md text-[#FF8F00] hover:bg-amber-100/70 dark:hover:bg-amber-950/60 cursor-pointer shrink-0"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {comp.differenceVn}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Section 3: 3 câu ví dụ đời sống + nút loa từng câu */}
              {result.examples.length > 0 && (
                <section
                  className={`rounded-2xl border p-3.5 space-y-2.5 ${
                    isDark
                      ? 'bg-[#131D2E] border-slate-800'
                      : 'bg-emerald-50/40 border-emerald-200/80'
                  }`}
                >
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#2E7D32] dark:text-emerald-300">
                    3. Ví dụ đời sống ({result.examples.length} câu)
                  </h3>
                  <div className="space-y-2">
                    {result.examples.map((ex, i) => (
                      <div
                        key={i}
                        className={`rounded-xl border px-3 py-2.5 ${
                          isDark
                            ? 'bg-slate-900/70 border-slate-800'
                            : 'bg-white border-emerald-200/70'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-cn text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 leading-relaxed">
                            {ex.cn}
                          </p>
                          <button
                            type="button"
                            data-testid={`ai-tutor-example-speak-${i}`}
                            onClick={() => speakChinese(ex.cn, speechRate)}
                            aria-label={`Nghe câu ví dụ ${i + 1}`}
                            className="p-1.5 rounded-lg text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-900/40 transition-colors cursor-pointer shrink-0"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        {ex.pinyin && (
                          <p className="text-xs font-semibold mt-0.5">
                            <TonePinyin pinyin={ex.pinyin} colored={true} />
                          </p>
                        )}
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                          {ex.vn}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Section 4: 1 câu Mini-Quiz trắc nghiệm tương tác */}
              {result.miniQuiz && result.miniQuiz.options.length > 0 && (
                <section
                  data-testid="ai-tutor-miniquiz"
                  className={`rounded-2xl border p-3.5 space-y-2.5 ${
                    isDark
                      ? 'bg-[#141A31] border-indigo-800/70'
                      : 'bg-indigo-50/50 border-indigo-200/90'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-300 shrink-0" />
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                      4. Mini-Quiz kiểm tra nhanh
                    </h3>
                  </div>

                  <p className="text-sm font-bold text-slate-900 dark:text-slate-50 leading-snug">
                    {result.miniQuiz.question}
                  </p>

                  <div className="space-y-1.5">
                    {result.miniQuiz.options.map((opt, idx) => {
                      const answered = selectedQuizIdx !== null;
                      const isPicked = selectedQuizIdx === idx;
                      const isCorrect = idx === result.miniQuiz.correctIndex;

                      let btnStyle = isDark
                        ? 'bg-slate-900/70 border-slate-700 text-slate-200 hover:border-indigo-400'
                        : 'bg-white border-slate-200 text-slate-800 hover:border-indigo-400';

                      if (answered) {
                        if (isCorrect) {
                          btnStyle =
                            'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-[#1B5E20] dark:text-emerald-200';
                        } else if (isPicked) {
                          btnStyle =
                            'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-200';
                        } else {
                          btnStyle = isDark
                            ? 'bg-slate-900/40 border-slate-800 text-slate-500'
                            : 'bg-slate-50 border-slate-200 text-slate-400';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          data-testid={`ai-tutor-quiz-opt-${idx}`}
                          disabled={answered}
                          onClick={() => setSelectedQuizIdx(idx)}
                          className={`w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                            answered ? 'cursor-default' : 'cursor-pointer'
                          } ${btnStyle}`}
                        >
                          <span className="flex items-start gap-2 min-w-0">
                            <span className="font-extrabold shrink-0">
                              {OPTION_LETTERS[idx] ?? idx + 1}.
                            </span>
                            <span className="font-cn break-words">{opt}</span>
                          </span>
                          {answered && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-[#2E7D32] dark:text-emerald-400 shrink-0" />
                          )}
                          {answered && isPicked && !isCorrect && (
                            <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {selectedQuizIdx !== null && (
                    <div
                      data-testid="ai-tutor-quiz-feedback"
                      className={`rounded-xl px-3 py-2 text-xs leading-relaxed border ${
                        selectedQuizIdx === result.miniQuiz.correctIndex
                          ? 'bg-emerald-100/70 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-[#1B5E20] dark:text-emerald-200'
                          : 'bg-amber-100/70 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200'
                      }`}
                    >
                      <strong className="font-extrabold">
                        {selectedQuizIdx === result.miniQuiz.correctIndex
                          ? 'Chính xác! '
                          : `Đáp án đúng là ${OPTION_LETTERS[result.miniQuiz.correctIndex] ?? ''}. `}
                      </strong>
                      {result.miniQuiz.explanationVn}
                    </div>
                  )}
                </section>
              )}

              {/* Follow-up Q&A Thread */}
              {followUps.length > 0 && (
                <section className="space-y-2 pt-1">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Hỏi sâu thêm với Gia sư AI
                  </p>
                  {followUps.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed border ${
                        msg.role === 'user'
                          ? isDark
                            ? 'bg-indigo-950/60 border-indigo-800/70 text-indigo-100 ml-6'
                            : 'bg-indigo-50 border-indigo-200 text-indigo-950 ml-6'
                          : isDark
                            ? 'bg-[#131D2E] border-slate-800 text-slate-100 mr-4'
                            : 'bg-slate-50 border-slate-200 text-slate-800 mr-4'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      {msg.exampleCn && (
                        <div className="mt-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-cn font-bold text-slate-900 dark:text-white">
                              {msg.exampleCn}
                            </p>
                            {msg.examplePinyin && (
                              <p className="text-[11px] font-semibold">
                                <TonePinyin pinyin={msg.examplePinyin} colored={true} />
                              </p>
                            )}
                            {msg.exampleVn && (
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                {msg.exampleVn}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => speakChinese(msg.exampleCn!, speechRate)}
                            aria-label="Đọc câu ví dụ trả lời thêm"
                            className="p-1 rounded-md text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-900/40 shrink-0 cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </section>
              )}

              {followUpLoading && (
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Gia sư AI đang trả lời...</span>
                </div>
              )}

              {followUpError && (
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {followUpError}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Sticky Bottom Utility Dock: 1-Click Save to Admin Vault + Follow-up Question Input */}
        <div className="shrink-0 px-4 py-3 border-t space-y-2.5 bg-[#F8FAFC] border-slate-200/90 dark:bg-[#131D2E] dark:border-slate-800">
          {/* Utility 1: Save directly to hanyu_admin_vault_notes_v1 */}
          <button
            type="button"
            data-testid="ai-tutor-save-vault-btn"
            disabled={!result}
            onClick={handleSaveVault}
            className={`w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              savedToVault
                ? 'bg-[#E8F5E9] dark:bg-emerald-950/70 border-emerald-500 text-[#2E7D32] dark:text-emerald-300'
                : 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100/80 dark:bg-amber-950/50 dark:border-amber-600/70 dark:text-amber-200 dark:hover:bg-amber-900/60'
            }`}
          >
            {savedToVault ? (
              <>
                <Check className="w-4 h-4 shrink-0" />
                <span>Đã lưu vào Kho ghi chú Admin ({courseLabel} Bài {context.lessonId})</span>
              </>
            ) : (
              <>
                <Pin className="w-3.5 h-3.5 shrink-0" />
                <span>Lưu vào Kho ghi chú Admin</span>
                <BookMarked className="w-3.5 h-3.5 shrink-0 opacity-75" />
              </>
            )}
          </button>

          {/* Utility 2: Ask Follow-up Question */}
          <form onSubmit={handleSendFollowUp} className="flex items-center gap-2">
            <input
              type="text"
              data-testid="ai-tutor-followup-input"
              disabled={!result || followUpLoading}
              value={followUpInput}
              onChange={(e) => setFollowUpInput(e.target.value)}
              placeholder="Hỏi thêm về sắc thái, cách dùng hoặc đặt câu..."
              className="flex-1 min-w-0 rounded-xl border px-3 py-2 text-xs sm:text-sm focus:outline-none focus:border-indigo-500 disabled:opacity-50 bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <button
              type="submit"
              data-testid="ai-tutor-followup-send"
              disabled={!result || followUpLoading || followUpInput.trim().length < 2}
              aria-label="Gửi câu hỏi cho Gia sư AI"
              className="min-h-[38px] px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Gửi</span>
            </button>
          </form>
        </div>
      </aside>
    </div>,
    document.body
  );
}
