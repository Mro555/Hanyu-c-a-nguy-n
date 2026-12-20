import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Volume2, X } from 'lucide-react';
import {
  DictionaryEntry,
  GrammarPoint,
  PinyinDisplayMode,
} from '../../types/lesson';
import { speakChinese } from '../../utils/speech';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';

interface TextGrammarPopupProps {
  open: boolean;
  lessonLabel: string;
  grammarPoints: GrammarPoint[];
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  showTranslation: boolean;
  speechRate: number;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
  onClose: () => void;
}

export function TextGrammarPopup({
  open,
  lessonLabel,
  grammarPoints,
  dict,
  vocabSet,
  pinyinMode,
  showTranslation,
  speechRate,
  onWordClick,
  onClose,
}: TextGrammarPopupProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Điểm ngữ pháp ${lessonLabel}`}
      data-testid="text-grammar-popup"
      data-no-slide-scale="true"
      onClick={onClose}
      className="fixed inset-0 z-[110] bg-slate-900/50 backdrop-blur-[3px] flex items-center justify-center p-3 sm:p-6 ios-backdrop-fade"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[84dvh] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] text-slate-900 dark:text-slate-100 shadow-2xl flex flex-col overflow-hidden ios-pop-in"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-200/90 dark:border-slate-700 bg-[#F7FBF4] dark:bg-[#162320]">
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-4 h-4 text-[#2E7D32] dark:text-[#86EFAC] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold truncate">
                Điểm ngữ pháp · {lessonLabel}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {grammarPoints.length} điểm ngữ pháp trọng tâm
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ ngữ pháp"
            className="oppo-water-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
          >
            <span>Đóng</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Grammar Points List */}
        <div className="flex-1 min-h-0 overflow-y-auto slide-scroll p-4 sm:p-5 space-y-4">
          {grammarPoints.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-6">
              Bài học này chưa có mục ngữ pháp chi tiết.
            </p>
          ) : (
            grammarPoints.map((gp) => (
              <section
                key={gp.number}
                className="rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0F172A]/60 p-3.5 sm:p-4 space-y-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 w-6 h-6 rounded-lg bg-[#559E2D] text-white text-xs font-extrabold flex items-center justify-center tabular-nums mt-0.5">
                    {gp.number}
                  </span>
                  <div className="min-w-0">
                    <h4 className="font-cn text-base font-extrabold text-[#D32F2F] dark:text-[#F87171]">
                      {gp.titleCn}
                    </h4>
                    <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                      {gp.titleVn}
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {gp.explanationVn}
                </p>

                {/* Formula table */}
                {gp.formulaHeaders.length > 0 && gp.formulaRows.length > 0 && (
                  <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B]">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#E8F5E9] dark:bg-[#1A2D23] text-[#2E7D32] dark:text-[#86EFAC]">
                          {gp.formulaHeaders.map((header, idx) => (
                            <th
                              key={idx}
                              className="px-2.5 py-1.5 font-bold border-b border-slate-200 dark:border-slate-700"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {gp.formulaRows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="border-t border-slate-100 dark:border-slate-800"
                          >
                            {row.cells.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className="px-2.5 py-1.5 font-cn text-slate-800 dark:text-slate-200"
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Examples */}
                {gp.examples.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {gp.examples.slice(0, 3).map((ex, eIdx) => (
                      <div
                        key={eIdx}
                        className="flex items-start justify-between gap-2 rounded-lg bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 px-3 py-2"
                      >
                        <div className="min-w-0 flex-1">
                          <InteractiveChineseText
                            text={ex.cn}
                            dict={dict}
                            vocabSet={vocabSet}
                            pinyinMode={pinyinMode}
                            highlight={ex.highlight}
                            textSizeClass="text-sm font-medium"
                            onWordClick={onWordClick}
                          />
                          {showTranslation && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {ex.vn}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => speakChinese(ex.cn, speechRate)}
                          aria-label={`Nghe ví dụ ngữ pháp ${gp.number}.${eIdx + 1}`}
                          className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-colors cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
