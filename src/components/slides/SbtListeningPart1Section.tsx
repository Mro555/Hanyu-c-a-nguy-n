import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  XCircle,
} from 'lucide-react';
import {
  HomeworkChoiceKey,
  HomeworkGradeResult,
  SBT_PART1_QUESTION_NUMBERS,
  SbtListeningPart1LessonData,
  SbtPart1QuestionNum,
  getAssignedQuestionsForCard,
  getListeningPart1ItemId,
} from '../../data/homework';

const PART1_CHOICES: readonly HomeworkChoiceKey[] = ['A', 'B', 'C', 'D'] as const;

interface SbtListeningPart1SectionProps {
  lessonId: number;
  part1Data: SbtListeningPart1LessonData;
  sbtListening: Record<number, HomeworkChoiceKey>;
  submitted: boolean;
  grade: HomeworkGradeResult | null;
  isMobileMode: boolean;
  onSelect: (num: SbtPart1QuestionNum, key: HomeworkChoiceKey) => void;
}

export const SbtListeningPart1Section: React.FC<SbtListeningPart1SectionProps> = ({
  lessonId,
  part1Data,
  sbtListening,
  submitted,
  grade,
  isMobileMode,
  onSelect,
}) => {
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setRevealedHints({});
  }, [lessonId, submitted]);

  const toggleHint = (num: SbtPart1QuestionNum) => {
    setRevealedHints((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  return (
    <section
      data-testid="sbt-part1-section"
      aria-label="第一部分 Câu 1 đến 3: Nghe và chọn hình minh họa A B C D"
      className="space-y-2.5"
    >
      <div
        data-no-slide-scale="true"
        className="flex items-center justify-between gap-2 flex-wrap"
      >
        <h3 className="text-sm font-extrabold text-[#2E7D32] dark:text-[#86EFAC]">
          第一部分 · Câu 1–3
        </h3>
        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
          <Info className="w-3.5 h-3.5 shrink-0 text-[#0277BD] dark:text-[#7DD3FC]" />
          Nghe Audio SBT &amp; chọn thẻ hình A / B / C / D tương ứng
        </span>
      </div>

      {/* 4 Illustration Cards A / B / C / D */}
      <div
        data-testid="sbt-part1-cards-grid"
        className={
          isMobileMode
            ? 'grid grid-cols-2 gap-3 mb-4'
            : 'grid grid-cols-2 md:grid-cols-4 gap-3 mb-4'
        }
      >
        {part1Data.cards.map((card) => {
          const assignedNums = getAssignedQuestionsForCard(sbtListening, card.key);
          const isUsed = assignedNums.length > 0;
          const isExample = Boolean(card.isExample);

          return (
            <div
              key={card.key}
              data-testid={`sbt-part1-card-${card.key}`}
              data-assigned={isUsed ? assignedNums.join(',') : ''}
              className={`relative rounded-xl border p-3 flex flex-col justify-between transition-all ${
                isUsed
                  ? 'border-[#559E2D] bg-[#F3FAF0] ring-2 ring-[#559E2D]/20 shadow-xs dark:border-[#4ADE80] dark:bg-[#163024] dark:ring-[#4ADE80]/20'
                  : isExample
                    ? 'border-dashed border-amber-300/90 bg-[#FFFDF5] dark:border-amber-500/45 dark:bg-[#241F14]'
                    : 'border-slate-200/90 bg-white dark:border-slate-700 dark:bg-[#1B2634]'
              }`}
            >
              {/* Top Row: Circle Badge A/B/C/D + Example tag / Assigned Question Badge */}
              <div
                data-no-slide-scale="true"
                className="flex items-start justify-between gap-1.5"
              >
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 ${
                      isUsed
                        ? 'bg-[#559E2D] text-white shadow-2xs'
                        : isExample
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
                    }`}
                  >
                    {card.key}
                  </span>
                  {isExample && (
                    <span
                      data-testid="sbt-part1-card-D-example"
                      className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300/70 dark:bg-amber-900/50 dark:text-amber-200 dark:border-amber-500/40 whitespace-nowrap"
                    >
                      Ví dụ · 例如
                    </span>
                  )}
                </div>

                {isUsed && (
                  <span
                    data-testid={`sbt-part1-card-assigned-${card.key}`}
                    className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-[#559E2D] text-white shadow-2xs whitespace-nowrap shrink-0 tabular-nums"
                  >
                    {assignedNums.length === 1
                      ? `Câu ${assignedNums[0]}`
                      : `Câu ${assignedNums.join(', ')}`}
                  </span>
                )}
              </div>

              {/* Center: Large Emoji Icon */}
              <div
                aria-hidden="true"
                className="text-3xl leading-none text-center my-2.5 select-none"
              >
                {card.emoji}
              </div>

              {/* Bottom: Concise Vietnamese description + muted Chinese keywords */}
              <div className="text-center space-y-0.5">
                <p
                  data-no-slide-scale="true"
                  className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-snug"
                >
                  {card.titleVn}
                </p>
                {card.keywordsCn && (
                  <p
                    data-no-slide-scale="true"
                    className="font-cn text-xs opacity-75 text-slate-600 dark:text-slate-300 leading-snug"
                  >
                    {card.keywordsCn}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Câu 1, Câu 2, Câu 3 Answer Selection Row */}
      <div
        className={`grid gap-2.5 ${
          isMobileMode ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
        }`}
      >
        {SBT_PART1_QUESTION_NUMBERS.map((num) => {
          const picked = sbtListening[num];
          const correctKey = part1Data.answers[num];
          const itemId = getListeningPart1ItemId(lessonId, num);
          const itemGrade = grade?.itemResults[itemId];
          const isCorrect = submitted && Boolean(itemGrade?.correct);
          const isWrong = submitted && !itemGrade?.correct;
          const isHintOpen = Boolean(revealedHints[num]);

          return (
            <div
              key={num}
              data-testid={`sbt-listen-q-${num}`}
              className={`rounded-xl border p-3 transition-colors space-y-2 ${
                isCorrect
                  ? 'bg-[#E8F5E9]/70 border-[#4A7C29]/50 dark:bg-[#173324] dark:border-[#4ADE80]/45'
                  : isWrong
                    ? 'bg-red-50/70 border-red-300 dark:bg-[#3A1C22] dark:border-red-500/45'
                    : 'bg-white dark:bg-[#1B2634] border-slate-200/90 dark:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  data-no-slide-scale="true"
                  className="shrink-0 w-7 h-7 rounded-full bg-[#559E2D] text-white text-xs font-extrabold flex items-center justify-center tabular-nums"
                >
                  {num}
                </span>

                <div
                  data-no-slide-scale="true"
                  className="flex items-center gap-1.5 flex-1 justify-end"
                >
                  {PART1_CHOICES.map((key) => {
                    const isSelected = picked === key;
                    const isKeyCorrect = submitted && key === correctKey;
                    const isKeyWrongPick =
                      submitted && isSelected && key !== correctKey;

                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={isSelected}
                        aria-label={`Câu ${num}: chọn hình ${key}`}
                        data-testid={`sbt-listen-${num}-${key}`}
                        onClick={() => onSelect(num, key)}
                        className={`w-9 h-8 rounded-lg border text-xs font-extrabold transition-colors cursor-pointer ${
                          isKeyCorrect
                            ? 'answer-opt-correct-badge'
                            : isKeyWrongPick
                              ? 'answer-opt-wrong-badge'
                              : isSelected
                                ? 'bg-[#559E2D] border-[#4A8B26] text-white shadow-2xs'
                                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
                        }`}
                      >
                        {key}
                      </button>
                    );
                  })}
                </div>
              </div>

              {submitted && (
                <div
                  data-no-slide-scale="true"
                  className={`pt-2 border-t space-y-1.5 ${
                    isCorrect
                      ? 'border-[#8CC63F]/40'
                      : 'border-red-200 dark:border-red-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div
                      className={`text-xs inline-flex items-center gap-1 font-bold ${
                        isCorrect
                          ? 'text-[#2E7D32] dark:text-[#86EFAC]'
                          : 'text-[#C62828] dark:text-[#FCA5A5]'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Chính xác ({correctKey})</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Đáp án: {correctKey}
                            {picked ? ` (chọn ${picked})` : ' (chưa chọn)'}
                          </span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      aria-expanded={isHintOpen}
                      data-testid={`sbt-listen-hint-toggle-${num}`}
                      onClick={() => toggleHint(num)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold transition-colors cursor-pointer ${
                        isHintOpen
                          ? 'bg-[#E1F5FE] border-[#0288D1]/50 text-[#01579B] dark:bg-[#163042] dark:border-[#38BDF8]/45 dark:text-[#7DD3FC]'
                          : 'bg-white/90 border-slate-200 text-slate-600 hover:border-[#0288D1] hover:text-[#0277BD] dark:bg-slate-800/90 dark:border-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isHintOpen ? (
                        <>
                          <EyeOff className="w-3 h-3 shrink-0" />
                          <span>Ẩn gợi ý</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3 h-3 shrink-0" />
                          <span>Xem gợi ý nghe</span>
                        </>
                      )}
                    </button>
                  </div>

                  {isHintOpen && (
                    <p
                      data-testid={`sbt-listen-hint-box-${num}`}
                      className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-200 bg-white/85 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-700 rounded-lg px-2.5 py-1.5"
                    >
                      {part1Data.hintsVn[num]}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
