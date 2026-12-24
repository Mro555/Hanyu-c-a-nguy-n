import { useState } from 'react';
import { CheckCircle2, Volume2, XCircle } from 'lucide-react';
import {
  DictionaryEntry,
  GrammarPoint,
  PinyinDisplayMode,
} from '../../types/lesson';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';
import { speakChinese } from '../../utils/speech';
import {
  getAnswerOptionClassName,
  resolveOptionFeedbackState,
} from '../../utils/answerFeedback';

interface GrammarSlideProps {
  grammar: GrammarPoint;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  showTranslation: boolean;
  teacherMode: boolean;
  speechRate: number;
  isMobileMode?: boolean;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
}

export function GrammarSlide({
  grammar,
  dict,
  vocabSet,
  pinyinMode,
  showTranslation,
  teacherMode,
  speechRate,
  isMobileMode = false,
  onWordClick,
}: GrammarSlideProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);

  return (
    <div
      className={`w-full h-full flex flex-col overflow-y-auto slide-scroll ${
        isMobileMode ? 'px-4 pt-3 pb-5' : 'px-6 sm:px-8 pt-3.5 pb-2.5'
      }`}
    >
      {/* Header: Yellow Octagon Badge + Rounded Title Box */}
      <div className={`flex items-center justify-between gap-2.5 ${isMobileMode ? 'pr-12 mb-2.5' : 'pr-16 mb-2.5'}`}>
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 bg-[#FFC107] clip-octagon flex items-center justify-center shadow-xs">
            <span className="text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums">
              {grammar.number}
            </span>
          </div>
          <div className="px-3.5 py-1.5 rounded-xl bg-[#E8F5E9] border-2 border-[#559E2D] min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-bold text-[#2E7D32] font-cn">小语讲堂</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <h2
                className={`font-cn font-extrabold text-[#D32F2F] ${
                  isMobileMode ? 'text-base leading-snug' : 'text-base sm:text-lg truncate'
                }`}
              >
                {grammar.titleCn}
              </h2>
            </div>
            <p
              className={`text-xs font-semibold text-slate-700 ${
                isMobileMode ? 'leading-snug mt-0.5' : 'truncate'
              }`}
            >
              {grammar.titleVn}
            </p>
          </div>
        </div>
      </div>

      {/* Vietnamese explanation */}
      <p
        className={`text-slate-700 leading-relaxed mb-3 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 ${
          isMobileMode ? 'text-[13px]' : 'text-xs sm:text-[13px]'
        }`}
      >
        {grammar.explanationVn}
      </p>

      {/* Formula Table */}
      <div className="rounded-lg border border-[#81D4FA] overflow-x-auto mb-3 shrink-0">
        <table className="w-full border-collapse text-left text-xs sm:text-[13px]">
          <thead>
            <tr className="bg-[#B3E5FC] text-slate-900 font-bold">
              {grammar.formulaHeaders.map((head, idx) => (
                <th
                  key={idx}
                  className="py-1.5 px-2.5 border-r last:border-r-0 border-[#81D4FA] whitespace-nowrap"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {grammar.formulaRows.map((row, rIdx) => (
              <tr key={rIdx} className="bg-white">
                {row.cells.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`py-2 px-2.5 border-r last:border-r-0 border-slate-200 font-cn ${
                      isMobileMode ? 'text-sm' : ''
                    } ${
                      cIdx === 1 && grammar.formulaHeaders.length === 3
                        ? 'font-bold text-[#D32F2F]'
                        : 'text-slate-800'
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bottom Split: 1 column in 9:16, 2 columns in 16:9 */}
      <div
        className={`grid gap-3 ${
          isMobileMode ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12 flex-1 min-h-0'
        }`}
      >
        {/* Examples */}
        <div
          className={`${
            isMobileMode ? '' : 'lg:col-span-7'
          } rounded-lg border border-slate-200 bg-[#FAFDF9] p-3`}
        >
          <h3 className="font-cn text-sm font-extrabold text-[#D32F2F] mb-2">
            例如：<span className="font-vn text-xs font-semibold text-slate-500">Ví dụ tiêu biểu</span>
          </h3>
          <ol className="space-y-2">
            {grammar.examples.map((ex, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 w-4 h-4 rounded-full bg-[#559E2D] text-white text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <InteractiveChineseText
                      text={ex.cn}
                      dict={dict}
                      vocabSet={vocabSet}
                      pinyinMode={pinyinMode}
                      highlight={ex.highlight}
                      textSizeClass={isMobileMode ? 'text-[18px] leading-relaxed' : 'text-sm sm:text-[15px]'}
                      onWordClick={onWordClick}
                    />
                    <button
                      type="button"
                      onClick={() => speakChinese(ex.cn, speechRate)}
                      aria-label={`Nghe ví dụ ngữ pháp ${idx + 1}`}
                      className="p-1 rounded text-[#FF8F00] hover:bg-amber-50 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {showTranslation && (
                    <p className="text-xs text-slate-600 mt-0.5">
                      {ex.vn}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Interactive Sentence Completion */}
        <div
          className={`${
            isMobileMode ? '' : 'lg:col-span-5'
          } rounded-lg border border-[#B3E5FC] bg-[#F5FBFF] p-3 flex flex-col justify-between`}
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs sm:text-sm font-bold text-[#0277BD]">
                Luyện nhanh (完成句子)
              </h3>
              <button
                type="button"
                onClick={() => setChecked(true)}
                className={`rounded bg-[#0288D1] text-white font-bold hover:bg-[#01579B] cursor-pointer ${
                  isMobileMode ? 'px-3.5 min-h-[36px] text-xs' : 'px-2.5 py-0.5 text-[11px]'
                }`}
              >
                Kiểm tra
              </button>
            </div>

            <div className="space-y-2.5">
              {grammar.practice.map((item, idx) => {
                const chosen = selectedAnswers[idx];
                const isCorrect = chosen === item.answer;
                const revealAnswer = teacherMode || checked;

                return (
                  <div key={idx} className="bg-white rounded border border-slate-200 p-2">
                    <p className="font-cn text-xs sm:text-[13px] font-medium text-slate-900 leading-snug">
                      {idx + 1}. {item.prompt}
                    </p>
                    {showTranslation && (
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.promptVn}</p>
                    )}

                    {item.options && item.options.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {item.options.map((opt) => {
                          const isOptSelected = chosen === opt;
                          const isOptCorrect = opt === item.answer;
                          const feedbackState = resolveOptionFeedbackState({
                            revealed: revealAnswer,
                            isCorrectOption: isOptCorrect,
                            isSelected: isOptSelected,
                          });
                          const style = getAnswerOptionClassName(
                            feedbackState,
                            'bg-slate-50 border-slate-300 text-slate-700 hover:border-[#0288D1]',
                            'bg-[#E1F5FE] border-[#0288D1] text-[#01579B] font-semibold'
                          );
                          return (
                            <button
                              key={opt}
                              type="button"
                              data-answer-state={feedbackState}
                              onClick={() => {
                                setSelectedAnswers((prev) => ({ ...prev, [idx]: opt }));
                                setChecked(false);
                              }}
                              className={`px-2 py-0.5 rounded border text-xs font-cn transition-colors cursor-pointer ${style} ${
                                feedbackState === 'wrong' ? 'line-through' : ''
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {(checked || teacherMode) && (
                      <div className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold">
                        {teacherMode ? (
                          <span className="answer-text-correct">
                            Đáp án đúng: {item.answer}
                          </span>
                        ) : isCorrect ? (
                          <span className="inline-flex items-center gap-1 answer-text-correct">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Chính xác!
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 flex-wrap">
                            <span className="inline-flex items-center gap-1 answer-text-wrong">
                              <XCircle className="w-3.5 h-3.5" /> Chưa đúng ·
                            </span>
                            <span className="answer-text-correct">
                              Đáp án đúng: {item.answer}
                            </span>
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
