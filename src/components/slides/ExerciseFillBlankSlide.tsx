import { useState } from 'react';
import { hapticError, hapticSuccess } from '../../utils/haptics';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import {
  DictionaryEntry,
  FillBlankItem,
  PinyinDisplayMode,
} from '../../types/lesson';
import { gradeFillBlank } from '../../utils/chinese';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';
import { StickyReferenceSection } from '../shared/StickyReferenceSection';

interface ExerciseFillBlankSlideProps {
  wordBank: string[];
  items: FillBlankItem[];
  pageLabel: string;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  showTranslation: boolean;
  teacherMode: boolean;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
  onRecordScore?: (key: string, correct: number, total: number) => void;
  isMobileMode?: boolean;
}

export function ExerciseFillBlankSlide({
  wordBank,
  items,
  pageLabel,
  dict,
  vocabSet,
  pinyinMode,
  showTranslation,
  teacherMode,
  onWordClick,
  onRecordScore,
  isMobileMode = false,
}: ExerciseFillBlankSlideProps) {
  const [selectedBlankId, setSelectedBlankId] = useState<number | null>(
    items[0]?.id ?? null
  );
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);

  const usedWords = new Set(Object.values(answers).filter(Boolean));
  const grade = checked ? gradeFillBlank(items, answers) : null;

  const handleSelectWord = (word: string) => {
    const targetId =
      selectedBlankId ?? items.find((i) => !answers[i.id])?.id ?? items[0]?.id;
    if (!targetId) return;

    const nextAnswers = { ...answers, [targetId]: word };
    setAnswers(nextAnswers);
    setChecked(false);

    // Advance focus automatically to the next empty blank
    const nextEmpty = items.find((i) => i.id !== targetId && !nextAnswers[i.id]);
    if (nextEmpty) {
      setSelectedBlankId(nextEmpty.id);
    }
  };

  const handleCheck = () => {
    setChecked(true);
    const res = gradeFillBlank(items, answers);
    if (res.total > 0 && res.correct === res.total) {
      hapticSuccess();
    } else {
      hapticError();
    }
    onRecordScore?.(`fillblank-${pageLabel}`, res.correct, res.total);
  };

  const handleReset = () => {
    setAnswers({});
    setChecked(false);
    setSelectedBlankId(items[0]?.id ?? null);
  };

  if (isMobileMode) {
    return (
      <div className="w-full h-full flex flex-col px-4 py-3 overflow-y-auto slide-scroll gap-3">
        {/* Top Banner */}
        <div className="pr-11 flex flex-col gap-1 shrink-0">
          <span className="self-start px-3.5 py-1 rounded-full bg-[#4FC3F7] text-slate-900 font-cn text-sm font-extrabold shadow-2xs">
            综合练习 · 选词填空
          </span>
          <span className="text-xs font-semibold text-slate-600">
            Chọn từ điền vào chỗ trống ({pageLabel})
          </span>
        </div>

        {/* Touch-friendly Sticky Word Bank + Vertical Cards */}
        <StickyReferenceSection
          reference={
            <div className="rounded-xl bg-[#E1F5FE] border border-[#81D4FA] p-3 shadow-2xs">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-[#01579B]">
                  Chọn ô trống rồi chạm từ để điền:
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/80 text-xs font-bold text-[#0277BD] cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Xóa hết</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {wordBank.map((word) => {
                  const isUsed = usedWords.has(word);
                  return (
                    <button
                      key={word}
                      type="button"
                      onClick={() => handleSelectWord(word)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-lg font-cn text-base font-bold border transition-all cursor-pointer ${
                        isUsed
                          ? 'bg-white/60 border-slate-300 text-slate-400 line-through'
                          : 'bg-white border-[#4FC3F7] text-slate-900 hover:bg-[#FFF8E1] hover:border-[#FFC107] shadow-2xs'
                      }`}
                    >
                      {word}
                    </button>
                  );
                })}
              </div>
            </div>
          }
        >
        <div className="space-y-2.5">
          {items.map((item) => {
            const userVal = answers[item.id] ?? '';
            const isFocused = selectedBlankId === item.id;
            const isCorrect = checked && userVal === item.answer;
            const isWrong = checked && userVal !== item.answer;

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-3.5 transition-colors ${
                  isFocused
                    ? 'border-[#0288D1] bg-[#F5FBFF]'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span className="mt-1 shrink-0 w-6 h-6 rounded-full bg-[#559E2D] text-white text-xs font-bold flex items-center justify-center tabular-nums">
                    {item.id}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5">
                      {item.before && (
                        <InteractiveChineseText
                          text={item.before}
                          dict={dict}
                          vocabSet={vocabSet}
                          pinyinMode={pinyinMode}
                          textSizeClass="text-[18px] leading-relaxed"
                          onWordClick={onWordClick}
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedBlankId(item.id)}
                        aria-label={`Ô trống câu ${item.id}`}
                        className={`inline-flex items-center justify-center min-w-[78px] min-h-[38px] px-3 py-1 rounded-md border-b-2 font-cn text-base font-extrabold transition-all cursor-pointer ${
                          teacherMode || isCorrect
                            ? 'answer-opt-correct'
                            : isWrong
                              ? 'answer-opt-wrong'
                              : isFocused
                                ? 'bg-[#FFF8E1] border-[#FFC107] text-slate-900'
                                : 'bg-slate-100 border-slate-400 text-slate-800'
                        }`}
                      >
                        {teacherMode ? item.answer : userVal || '______'}
                      </button>

                      {item.after && (
                        <InteractiveChineseText
                          text={item.after}
                          dict={dict}
                          vocabSet={vocabSet}
                          pinyinMode={pinyinMode}
                          textSizeClass="text-[18px] leading-relaxed"
                          onWordClick={onWordClick}
                        />
                      )}
                    </div>

                    {isWrong && !teacherMode && (
                      <p className="mt-1.5 text-sm font-extrabold answer-text-correct font-cn">
                        Đáp án đúng: {item.answer}
                      </p>
                    )}

                    {showTranslation && (
                      <p className="text-xs text-slate-500 mt-1.5 leading-snug">
                        {item.vn}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        </StickyReferenceSection>

        {/* Full-Width Check Button & Score */}
        <div className="flex flex-col gap-2 pt-1 pb-2 shrink-0">
          <button
            type="button"
            onClick={handleCheck}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#559E2D] text-white text-sm font-bold hover:bg-[#2E7D32] transition-colors cursor-pointer"
          >
            Kiểm tra đáp án
          </button>
          {grade && (
            <div
              className={`inline-flex items-center justify-center gap-1.5 text-sm font-bold tabular-nums ${
                grade.percentage === 100 ? 'text-[#2E7D32]' : 'text-[#D32F2F]'
              }`}
            >
              {grade.percentage === 100 ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <XCircle className="w-4 h-4" />
              )}
              Đạt {grade.correct}/{grade.total} câu ({grade.percentage}%)
            </div>
          )}
          {teacherMode && (
            <p className="text-center text-xs font-bold answer-text-correct">
              Chế độ Giáo viên: Đang hiện đáp án chuẩn
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col px-5 sm:px-7 pt-2.5 pb-2 overflow-y-auto slide-scroll">
      {/* Top Sky-Blue Exercise Banner */}
      <div className="flex items-center justify-between gap-2 pr-14 min-h-[38px] mb-1.5 shrink-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="px-4 py-1 rounded-full bg-[#4FC3F7] text-slate-900 font-cn text-sm sm:text-base font-extrabold shadow-2xs">
            综合练习 · 选词填空
          </span>
          <span className="text-xs font-semibold text-slate-600">
            Chọn từ điền vào chỗ trống ({pageLabel})
          </span>
        </div>
      </div>

      {/* Sticky Word Bank Box + Fill-in-the-blank Sentences */}
      <StickyReferenceSection
        className="flex-1"
        reference={
          <div className="rounded-lg bg-[#E1F5FE] border border-[#81D4FA] px-3 py-2 shadow-2xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold text-[#01579B]">
                Ngân hàng từ (nhấn chọn ô trống rồi nhấn vào từ để điền):
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0277BD] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Xóa hết</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {wordBank.map((word) => {
                const isUsed = usedWords.has(word);
                return (
                  <button
                    key={word}
                    type="button"
                    onClick={() => handleSelectWord(word)}
                    className={`px-2.5 py-1 rounded font-cn text-sm font-bold border transition-all cursor-pointer ${
                      isUsed
                        ? 'bg-white/60 border-slate-300 text-slate-400 line-through'
                        : 'bg-white border-[#4FC3F7] text-slate-900 hover:bg-[#FFF8E1] hover:border-[#FFC107] shadow-2xs'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          </div>
        }
      >
      <div className="space-y-2">
        {items.map((item) => {
          const userVal = answers[item.id] ?? '';
          const isFocused = selectedBlankId === item.id;
          const isCorrect = checked && userVal === item.answer;
          const isWrong = checked && userVal !== item.answer;

          return (
            <div
              key={item.id}
              className={`rounded-md border px-3 py-2 transition-colors ${
                isFocused
                  ? 'border-[#0288D1] bg-[#F5FBFF]'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-start gap-2">
                <span className="mt-1 shrink-0 w-5 h-5 rounded-full bg-[#559E2D] text-white text-xs font-bold flex items-center justify-center tabular-nums">
                  {item.id}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
                    {item.before && (
                      <InteractiveChineseText
                        text={item.before}
                        dict={dict}
                        vocabSet={vocabSet}
                        pinyinMode={pinyinMode}
                        textSizeClass="text-sm sm:text-base"
                        onWordClick={onWordClick}
                      />
                    )}

                    {/* Blank Slot Button */}
                    <button
                      type="button"
                      onClick={() => setSelectedBlankId(item.id)}
                      aria-label={`Ô trống câu ${item.id}`}
                      className={`inline-flex items-center justify-center min-w-[74px] px-2.5 py-0.5 rounded border-b-2 font-cn text-sm sm:text-base font-extrabold transition-all cursor-pointer ${
                        teacherMode || isCorrect
                          ? 'answer-opt-correct'
                          : isWrong
                            ? 'answer-opt-wrong'
                            : isFocused
                              ? 'bg-[#FFF8E1] border-[#FFC107] text-slate-900'
                              : 'bg-slate-100 border-slate-400 text-slate-800'
                      }`}
                    >
                      {teacherMode ? item.answer : userVal || '______'}
                    </button>

                    {item.after && (
                      <InteractiveChineseText
                        text={item.after}
                        dict={dict}
                        vocabSet={vocabSet}
                        pinyinMode={pinyinMode}
                        textSizeClass="text-sm sm:text-base"
                        onWordClick={onWordClick}
                      />
                    )}

                    {isWrong && !teacherMode && (
                      <span className="ml-1 text-xs font-bold answer-text-correct font-cn">
                        (Đáp án đúng: {item.answer})
                      </span>
                    )}
                  </div>

                  {showTranslation && (
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                      {item.vn}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      </StickyReferenceSection>

      {/* Bottom Check Bar */}
      <div className="mt-2 flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCheck}
            className="px-4 py-1.5 rounded-md bg-[#559E2D] text-white text-xs sm:text-sm font-bold hover:bg-[#2E7D32] transition-colors cursor-pointer"
          >
            Kiểm tra đáp án
          </button>
          {grade && (
            <span
              className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold tabular-nums ${
                grade.percentage === 100 ? 'text-[#2E7D32]' : 'text-[#D32F2F]'
              }`}
            >
              {grade.percentage === 100 ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <XCircle className="w-4 h-4" />
              )}
              Đạt {grade.correct}/{grade.total} câu ({grade.percentage}%)
            </span>
          )}
        </div>
        {teacherMode && (
          <span className="text-xs font-bold text-[#D32F2F]">
            Chế độ Giáo viên: Đang hiện đáp án đỏ
          </span>
        )}
      </div>
    </div>
  );
}
