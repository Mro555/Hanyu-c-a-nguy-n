import { useEffect, useState } from 'react';
import { CheckCircle2, Square, Volume2, XCircle } from 'lucide-react';
import {
  DictionaryEntry,
  LessonText,
  PinyinDisplayMode,
} from '../../types/lesson';
import { gradeChoiceQuiz } from '../../utils/chinese';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import {
  getAnswerOptionClassName,
  resolveOptionFeedbackState,
} from '../../utils/answerFeedback';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';

interface TextComprehensionSlideProps {
  lessonText: LessonText;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  showTranslation: boolean;
  teacherMode: boolean;
  speechRate: number;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
  onRecordScore?: (key: string, correct: number, total: number) => void;
  isMobileMode?: boolean;
}

export function TextComprehensionSlide({
  lessonText,
  dict,
  vocabSet,
  pinyinMode,
  showTranslation,
  teacherMode,
  speechRate,
  onWordClick,
  onRecordScore,
  isMobileMode = false,
}: TextComprehensionSlideProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [revealedOpen, setRevealedOpen] = useState<Record<string, boolean>>({});
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  useEffect(() => {
    setAnswers({});
    setChecked(false);
    setRevealedOpen({});
    stopSpeaking();
    setIsPlayingAudio(false);
    return () => stopSpeaking();
  }, [lessonText.index]);

  const handlePlayAllText = () => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
      return;
    }
    const fullText = lessonText.lines.map((l) => l.cn).join('。');
    setIsPlayingAudio(true);
    speakChinese(fullText, speechRate, () => setIsPlayingAudio(false));
  };

  const handleCheck = () => {
    setChecked(true);
    const result = gradeChoiceQuiz(lessonText.choiceQuestions, answers);
    onRecordScore?.(`text-comp-${lessonText.index}`, result.correct, result.total);
  };

  const gradeResult = checked ? gradeChoiceQuiz(lessonText.choiceQuestions, answers) : null;

  if (isMobileMode) {
    return (
      <div className="w-full h-full flex flex-col overflow-hidden">
        {/* Horizontal Top Bar (Replaces left vertical sidebar on 9:16) */}
        <div className="shrink-0 bg-[#FAFDF9] border-b-2 border-[#8CC63F]/60 px-4 py-2.5 pr-12 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="font-kaiti text-xl font-extrabold text-[#D32F2F] tracking-widest">
              {lessonText.titleCn}
            </span>
            <p className="text-[11px] font-medium text-slate-500 truncate">
              {lessonText.subtitleCn} · {lessonText.subtitleVn}
            </p>
          </div>

          <button
            type="button"
            onClick={handlePlayAllText}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-full text-xs font-bold text-white shadow-xs transition-colors cursor-pointer whitespace-nowrap ${
              isPlayingAudio
                ? 'bg-[#D32F2F] hover:bg-red-700'
                : 'bg-[#FF8F00] hover:bg-[#E65100]'
            }`}
          >
            {isPlayingAudio ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Dừng nghe</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>Nghe bài</span>
              </>
            )}
          </button>
        </div>

        {/* Scrollable Vertical Quiz & Questions */}
        <div className="flex-1 min-h-0 overflow-y-auto slide-scroll px-4 py-3 space-y-3">
          <div>
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#4FC3F7] text-slate-900 font-cn text-xs font-extrabold">
              听课文 · 选择正确答案 & 回答问题
            </span>
          </div>

          <div className="space-y-3">
            {lessonText.choiceQuestions.map((q, qIdx) => {
              const selected = answers[q.id];
              const showResult = checked || teacherMode;

              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                >
                  <div className="flex items-start gap-2.5 mb-2.5">
                    <span className="mt-1 shrink-0 w-6 h-6 rounded-full bg-[#559E2D] text-white text-xs font-bold flex items-center justify-center tabular-nums">
                      {qIdx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <InteractiveChineseText
                        text={q.questionCn}
                        dict={dict}
                        vocabSet={vocabSet}
                        pinyinMode={pinyinMode}
                        textSizeClass="text-[17px] leading-relaxed font-bold"
                        onWordClick={onWordClick}
                      />
                      {showTranslation && (
                        <p className="text-xs text-slate-500 mt-1 leading-snug">
                          {q.questionVn}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {q.options.map((opt) => {
                      const isPicked = selected === opt.key;
                      const isCorrectOpt = opt.key === q.correctKey;
                      const feedbackState = resolveOptionFeedbackState({
                        revealed: showResult,
                        isCorrectOption: isCorrectOpt,
                        isSelected: isPicked,
                      });
                      const cardCls = getAnswerOptionClassName(
                        feedbackState,
                        'bg-slate-50 border-slate-200 hover:border-[#4FC3F7] text-slate-800',
                        'bg-[#E1F5FE] border-[#0288D1] text-[#01579B] ring-1 ring-[#0288D1]/30'
                      );

                      return (
                        <button
                          key={opt.key}
                          type="button"
                          data-answer-state={feedbackState}
                          onClick={() => {
                            setAnswers((prev) => ({ ...prev, [q.id]: opt.key }));
                            setChecked(false);
                          }}
                          className={`flex items-start gap-2.5 px-3.5 py-2.5 min-h-[44px] rounded-lg border text-left transition-all cursor-pointer ${cardCls}`}
                        >
                          <span className="font-bold text-sm mt-0.5 shrink-0">
                            {opt.key}.
                          </span>
                          <div className="min-w-0">
                            <div className="font-cn text-[16px] font-semibold leading-snug">
                              {opt.cn}
                            </div>
                            {pinyinMode !== 'none' && (
                              <div className="text-xs opacity-80 leading-tight mt-0.5">
                                {opt.pinyin}
                              </div>
                            )}
                            {showTranslation && (
                              <div className="text-xs opacity-80 leading-tight mt-0.5">
                                {opt.vn}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {lessonText.choiceQuestions.length > 0 && (
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleCheck}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#559E2D] text-white text-sm font-bold hover:bg-[#2E7D32] transition-colors cursor-pointer"
              >
                Kiểm tra đáp án
              </button>
              {gradeResult && (
                <div
                  className={`inline-flex items-center justify-center gap-1.5 text-sm font-bold tabular-nums py-1 ${
                    gradeResult.percentage === 100
                      ? 'text-[#2E7D32]'
                      : 'text-[#D32F2F]'
                  }`}
                >
                  {gradeResult.percentage === 100 ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <XCircle className="w-4 h-4" />
                  )}
                  Đúng {gradeResult.correct}/{gradeResult.total} câu ({gradeResult.percentage}%)
                </div>
              )}
            </div>
          )}

          {lessonText.openQuestions.length > 0 && (
            <div className="rounded-xl border border-[#FFC107]/70 bg-[#FFFDF5] p-3.5 space-y-2.5">
              <h3 className="text-sm font-bold text-[#B45309] font-cn">
                回答问题 <span className="font-vn font-medium text-slate-600">· Trả lời câu hỏi</span>
              </h3>
              {lessonText.openQuestions.map((oq, idx) => {
                const isShown = teacherMode || revealedOpen[oq.id];
                return (
                  <div key={oq.id} className="space-y-1.5 border-t border-amber-200/60 pt-2 first:border-t-0 first:pt-0">
                    <div className="flex items-start gap-2">
                      <span className="text-xs font-bold text-[#D32F2F] tabular-nums mt-1">
                        Q{idx + 1}.
                      </span>
                      <div className="flex-1 min-w-0">
                        <InteractiveChineseText
                          text={oq.questionCn}
                          dict={dict}
                          vocabSet={vocabSet}
                          pinyinMode={pinyinMode}
                          textSizeClass="text-[16px] leading-relaxed font-semibold"
                          onWordClick={onWordClick}
                        />
                        {showTranslation && (
                          <p className="text-xs text-slate-500 mt-0.5">{oq.questionVn}</p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedOpen((prev) => ({
                          ...prev,
                          [oq.id]: !prev[oq.id],
                        }))
                      }
                      className="inline-flex items-center px-3 py-1.5 min-h-[36px] rounded-lg bg-white border border-[#81D4FA] text-xs font-bold text-[#0277BD] hover:bg-[#E1F5FE] cursor-pointer"
                    >
                      {isShown ? 'Ẩn gợi ý' : 'Xem đáp án gợi ý'}
                    </button>
                    {isShown && (
                      <div className="rounded-lg border px-3 py-2 answer-opt-correct">
                        <p className="font-cn text-[16px] font-bold leading-relaxed answer-text-correct">
                          {oq.answerCn}
                        </p>
                        <p className="text-xs opacity-85 mt-0.5">{oq.answerVn}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex overflow-hidden">
      {/* Left Vertical Red Title Column (课文一..课文四) */}
      <div className="w-14 sm:w-18 shrink-0 bg-[#FAFDF9] border-r-2 border-[#8CC63F]/60 flex flex-col items-center justify-center py-4">
        <span className="writing-vertical font-kaiti text-2xl sm:text-3xl font-extrabold text-[#D32F2F] tracking-[0.25em] select-none">
          {lessonText.titleCn}
        </span>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col px-5 sm:px-7 pt-3 pb-2.5 overflow-y-auto slide-scroll">
        {/* Top Banner + Orange Speaker Button */}
        <div className="flex items-center justify-between gap-3 pr-16 mb-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-3.5 py-1 rounded-full bg-[#4FC3F7] text-slate-900 font-cn text-sm font-extrabold">
              听课文 · 选择正确答案 & 回答问题
            </span>
            <span className="text-xs font-medium text-slate-500">
              {lessonText.subtitleCn} ({lessonText.subtitleVn})
            </span>
          </div>

          <button
            type="button"
            onClick={handlePlayAllText}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white shadow-xs transition-colors cursor-pointer whitespace-nowrap ${
              isPlayingAudio
                ? 'bg-[#D32F2F] hover:bg-red-700'
                : 'bg-[#FF8F00] hover:bg-[#E65100]'
            }`}
          >
            {isPlayingAudio ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Dừng nghe</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>Nghe cả bài</span>
              </>
            )}
          </button>
        </div>

        {/* Multiple Choice Section (选择正确答案) */}
        <div className="space-y-2.5">
          {lessonText.choiceQuestions.map((q, qIdx) => {
            const selected = answers[q.id];
            const showResult = checked || teacherMode;

            return (
              <div
                key={q.id}
                className="rounded-lg border border-slate-200 bg-white p-3 shadow-2xs"
              >
                <div className="flex items-start gap-2 mb-2">
                  <span className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-[#559E2D] text-white text-xs font-bold flex items-center justify-center tabular-nums">
                    {qIdx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <InteractiveChineseText
                      text={q.questionCn}
                      dict={dict}
                      vocabSet={vocabSet}
                      pinyinMode={pinyinMode}
                      textSizeClass="text-sm sm:text-base font-bold"
                      onWordClick={onWordClick}
                    />
                    {showTranslation && (
                      <p className="text-xs text-slate-500 mt-0.5">{q.questionVn}</p>
                    )}
                  </div>
                </div>

                <div
                  className={`grid grid-cols-1 ${
                    q.options.length === 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
                  } gap-2 pl-7`}
                >
                  {q.options.map((opt) => {
                    const isPicked = selected === opt.key;
                    const isCorrectOpt = opt.key === q.correctKey;
                    const feedbackState = resolveOptionFeedbackState({
                      revealed: showResult,
                      isCorrectOption: isCorrectOpt,
                      isSelected: isPicked,
                    });
                    const cardCls = getAnswerOptionClassName(
                      feedbackState,
                      'bg-slate-50 border-slate-200 hover:border-[#4FC3F7] text-slate-800',
                      'bg-[#E1F5FE] border-[#0288D1] text-[#01579B] ring-1 ring-[#0288D1]/30'
                    );

                    return (
                      <button
                        key={opt.key}
                        type="button"
                        data-answer-state={feedbackState}
                        onClick={() => {
                          setAnswers((prev) => ({ ...prev, [q.id]: opt.key }));
                          setChecked(false);
                        }}
                        className={`flex items-start gap-2 px-3 py-2 rounded-md border text-left transition-all cursor-pointer ${cardCls}`}
                      >
                        <span className="font-bold text-xs mt-0.5 shrink-0">
                          {opt.key}.
                        </span>
                        <div className="min-w-0">
                          <div className="font-cn text-sm font-semibold leading-snug">
                            {opt.cn}
                          </div>
                          {pinyinMode !== 'none' && (
                            <div className="text-[11px] opacity-80 leading-tight mt-0.5">
                              {opt.pinyin}
                            </div>
                          )}
                          {showTranslation && (
                            <div className="text-[11px] opacity-80 leading-tight">
                              {opt.vn}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Action bar for checking MCQs */}
        {lessonText.choiceQuestions.length > 0 && (
          <div className="mt-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCheck}
                className="px-4 py-1.5 rounded-md bg-[#559E2D] text-white text-xs sm:text-sm font-bold hover:bg-[#2E7D32] transition-colors cursor-pointer"
              >
                Kiểm tra đáp án
              </button>
              {gradeResult && (
                <span
                  className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold tabular-nums ${
                    gradeResult.percentage === 100
                      ? 'text-[#2E7D32]'
                      : 'text-[#D32F2F]'
                  }`}
                >
                  {gradeResult.percentage === 100 ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <XCircle className="w-4 h-4" />
                  )}
                  Đúng {gradeResult.correct}/{gradeResult.total} câu ({gradeResult.percentage}%)
                </span>
              )}
            </div>
          </div>
        )}

        {/* Open Questions Section (回答问题) */}
        {lessonText.openQuestions.length > 0 && (
          <div className="mt-3 rounded-lg border border-[#FFC107]/70 bg-[#FFFDF5] p-3">
            <h3 className="text-xs sm:text-sm font-bold text-[#B45309] mb-1.5 font-cn">
              回答问题 <span className="font-vn font-medium text-slate-600">· Trả lời câu hỏi</span>
            </h3>
            <div className="space-y-2">
              {lessonText.openQuestions.map((oq, idx) => {
                const isShown = teacherMode || revealedOpen[oq.id];
                return (
                  <div key={oq.id} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#D32F2F] tabular-nums">
                          Q{idx + 1}.
                        </span>
                        <InteractiveChineseText
                          text={oq.questionCn}
                          dict={dict}
                          vocabSet={vocabSet}
                          pinyinMode={pinyinMode}
                          textSizeClass="text-sm font-semibold"
                          onWordClick={onWordClick}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedOpen((prev) => ({
                            ...prev,
                            [oq.id]: !prev[oq.id],
                          }))
                        }
                        className="text-xs font-semibold text-[#0277BD] hover:underline cursor-pointer whitespace-nowrap"
                      >
                        {isShown ? 'Ẩn gợi ý' : 'Xem đáp án gợi ý'}
                      </button>
                    </div>
                    {showTranslation && (
                      <p className="text-xs text-slate-500 pl-6">{oq.questionVn}</p>
                    )}
                    {isShown && (
                      <div className="ml-6 mt-1 rounded border px-3 py-1.5 answer-opt-correct">
                        <p className="font-cn text-sm font-bold answer-text-correct">
                          {oq.answerCn}
                        </p>
                        <p className="text-xs opacity-85 mt-0.5">{oq.answerVn}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
