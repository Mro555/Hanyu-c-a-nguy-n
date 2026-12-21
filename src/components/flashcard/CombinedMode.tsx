import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookText,
  Brain,
  CheckCircle2,
  Headphones,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { DictionaryEntry, LessonData } from '../../types/lesson';
import { formatPartOfSpeech } from '../../utils/chinese';
import {
  buildCombinedPathSession,
  checkDictationAnswer,
  checkGrammarClozeAnswer,
  checkVietnameseMeaningAnswer,
  CombinedPathStep,
  evaluateSpeakingResponse,
  FlashcardItem,
} from '../../utils/flashcardEngine';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import {
  isSpeechRecognitionSupported,
  RecognitionController,
  startChineseRecognition,
} from '../../utils/speechPractice';
import { TonePinyin } from '../shared/TonePinyin';

interface CombinedModeProps {
  deck: FlashcardItem[];
  lesson: LessonData;
  dict: Record<string, DictionaryEntry>;
  speechRate: number;
  onWordStudied?: (card: FlashcardItem) => void;
  onWordWrong?: (card: FlashcardItem) => void;
  onWordCorrect?: (card: FlashcardItem) => void;
  onExit: () => void;
}

interface StepRecord {
  stepId: string;
  stage: CombinedPathStep['stage'];
  correct: boolean;
}

const STAGE_META: Record<
  CombinedPathStep['stage'],
  { label: string; shortLabel: string; icon: typeof Brain; badgeClass: string }
> = {
  learn: {
    label: 'Học · Gõ từ',
    shortLabel: 'Học',
    icon: Brain,
    badgeClass: 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60',
  },
  dictation: {
    label: 'Nghe Chép · Gõ tiếng Trung',
    shortLabel: 'Nghe Chép',
    icon: Headphones,
    badgeClass: 'text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/60',
  },
  grammar: {
    label: 'Ngữ pháp · Điền chỗ trống',
    shortLabel: 'Ngữ pháp',
    icon: BookText,
    badgeClass: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60',
  },
  speaking: {
    label: 'Speaking · Đọc / nói dùng từ',
    shortLabel: 'Speaking',
    icon: Mic,
    badgeClass: 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60',
  },
};

export function CombinedMode({
  deck,
  lesson,
  dict,
  speechRate,
  onWordStudied,
  onWordWrong,
  onWordCorrect,
  onExit,
}: CombinedModeProps) {
  const [sessionSeed, setSessionSeed] = useState(0);
  const steps = useMemo(
    () => buildCombinedPathSession(deck, lesson, dict, 3),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deck, lesson, dict, sessionSeed]
  );

  const [idx, setIdx] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [stepFeedback, setStepFeedback] = useState<
    null | { ok: boolean; detail: string; answerLine?: string }
  >(null);
  const [records, setRecords] = useState<StepRecord[]>([]);
  const [finished, setFinished] = useState(false);

  const [isListening, setIsListening] = useState(false);
  const [micNote, setMicNote] = useState('');
  const recRef = useRef<RecognitionController | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const current = steps[idx];

  const resetSession = () => {
    stopSpeaking();
    recRef.current?.stop();
    setIsListening(false);
    setMicNote('');
    setSessionSeed((s) => s + 1);
    setIdx(0);
    setInputVal('');
    setStepFeedback(null);
    setRecords([]);
    setFinished(false);
  };

  useEffect(() => {
    setIdx(0);
    setInputVal('');
    setStepFeedback(null);
    setRecords([]);
    setFinished(false);
  }, [lesson.id, deck.length]);

  useEffect(() => {
    recRef.current?.stop();
    setIsListening(false);
    setMicNote('');
    setInputVal('');
    setStepFeedback(null);

    if (current?.stage === 'dictation') {
      speakChinese(current.card.hanzi, Math.min(1, speechRate));
    }
    inputRef.current?.focus();

    return () => {
      recRef.current?.stop();
      stopSpeaking();
    };
  }, [current?.id, current?.stage, speechRate]);

  if (steps.length === 0) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 text-center space-y-3">
        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
          Chưa có đủ dữ liệu từ vựng trong phạm vi này để tạo lộ trình Kết hợp.
        </p>
        <button
          type="button"
          onClick={onExit}
          className="px-4 py-2 rounded-xl bg-[#559E2D] text-white text-xs font-bold hover:bg-[#2E7D32] cursor-pointer"
        >
          ← Quay lại Flashcard
        </button>
      </div>
    );
  }

  // Final Summary Screen
  if (finished || !current) {
    const totalDone = records.length;
    const totalCorrect = records.filter((r) => r.correct).length;
    const pct = totalDone > 0 ? Math.round((totalCorrect / totalDone) * 100) : 0;

    const stagesOrder: CombinedPathStep['stage'][] = [
      'learn',
      'dictation',
      'grammar',
      'speaking',
    ];

    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại</span>
        </button>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-7 text-center space-y-5 shadow-sm">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E8F5E9] dark:bg-emerald-950/60 flex items-center justify-center text-[#2E7D32] dark:text-emerald-400">
            <Sparkles className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <h3 className="text-2xl font-black text-slate-900 dark:text-slate-50">
              Hoàn thành lộ trình Kết hợp!
            </h3>
            <p className="text-sm font-bold text-slate-600 dark:text-slate-300 tabular-nums">
              Tổng điểm:{' '}
              <span className="text-[#2E7D32] dark:text-emerald-400 text-base">
                {totalCorrect} / {totalDone} ({pct}%)
              </span>
            </p>
          </div>

          {/* Per-Skill Breakdown Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-left tabular-nums">
            {stagesOrder.map((st) => {
              const subset = records.filter((r) => r.stage === st);
              const okCount = subset.filter((r) => r.correct).length;
              const meta = STAGE_META[st];
              const Icon = meta.icon;
              return (
                <div
                  key={st}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-3 space-y-1"
                >
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{meta.shortLabel}</span>
                  </div>
                  <p className="text-lg font-black text-[#2E7D32] dark:text-emerald-400">
                    {okCount}/{subset.length}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-2.5 flex-wrap pt-1">
            <button
              type="button"
              onClick={resetSession}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#559E2D] text-white text-sm font-extrabold hover:bg-[#2E7D32] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Luyện lộ trình kết hợp mới</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-sm font-bold hover:border-[#559E2D] cursor-pointer"
            >
              Về Flashcard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const stageMeta = STAGE_META[current.stage];
  const StageIcon = stageMeta.icon;

  const evaluateCurrentStep = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed || stepFeedback) return;

    if (current.stage === 'learn') {
      const ok =
        current.direction === 'hanzi_to_vn'
          ? checkVietnameseMeaningAnswer(trimmed, current.card.meaning)
          : checkDictationAnswer(trimmed, current.card.hanzi, current.card.pinyin);
      setStepFeedback({
        ok,
        detail: ok
          ? 'Chính xác! Bạn đã nắm vững từ vựng này.'
          : 'Chưa khớp — xem lại chữ Hán và nghĩa chuẩn nhé.',
        answerLine: `${current.card.hanzi} (${current.card.pinyin}) — ${current.card.meaning}`,
      });
      return;
    }

    if (current.stage === 'dictation') {
      const ok = checkDictationAnswer(trimmed, current.card.hanzi, current.card.pinyin);
      setStepFeedback({
        ok,
        detail: ok
          ? 'Nghe chép chính xác!'
          : 'Chưa khớp — hãy nghe lại phát âm và nhớ mặt chữ nhé.',
        answerLine: `${current.card.hanzi} (${current.card.pinyin}) — ${current.card.meaning}`,
      });
      return;
    }

    if (current.stage === 'grammar') {
      const ok = checkGrammarClozeAnswer(trimmed, current.grammarItem);
      setStepFeedback({
        ok,
        detail: ok
          ? `Chính xác! ${current.grammarItem.explanationVn}`
          : `Chưa đúng. ${current.grammarItem.explanationVn}`,
        answerLine: `${current.grammarItem.fullSentenceCn} (${current.grammarItem.answer})`,
      });
      return;
    }

    if (current.stage === 'speaking') {
      const ev = evaluateSpeakingResponse(
        trimmed,
        current.speakingItem.targetCard.hanzi,
        current.speakingItem.targetCard.pinyin
      );
      setStepFeedback({
        ok: ev.usedTargetWord,
        detail: ev.feedbackVn,
        answerLine: current.speakingItem.sampleReplies[0]
          ? `Câu mẫu: ${current.speakingItem.sampleReplies[0].cn}`
          : undefined,
      });
    }
  };

  const handleDontKnow = () => {
    if (stepFeedback) return;
    if (current.stage === 'learn' || current.stage === 'dictation') {
      speakChinese(current.card.hanzi, speechRate);
      setStepFeedback({
        ok: false,
        detail: 'Xem đáp án để ghi nhớ nhé!',
        answerLine: `${current.card.hanzi} (${current.card.pinyin}) — ${current.card.meaning}`,
      });
    } else if (current.stage === 'grammar') {
      speakChinese(current.grammarItem.fullSentenceCn, speechRate);
      setStepFeedback({
        ok: false,
        detail: current.grammarItem.explanationVn,
        answerLine: `Đáp án: ${current.grammarItem.answer} · ${current.grammarItem.fullSentenceCn}`,
      });
    } else if (current.stage === 'speaking') {
      const sample = current.speakingItem.sampleReplies[0];
      if (sample) speakChinese(sample.cn, speechRate);
      setStepFeedback({
        ok: false,
        detail: 'Tham khảo câu mẫu rồi thử lặp lại nhé!',
        answerLine: sample ? `${sample.cn} (${sample.vn})` : current.speakingItem.targetCard.hanzi,
      });
    }
  };

  const handleNext = () => {
    if (!stepFeedback) return;
    if (current.stage === 'learn' || current.stage === 'dictation') {
      onWordStudied?.(current.card);
      if (stepFeedback.ok) {
        onWordCorrect?.(current.card);
      } else {
        onWordWrong?.(current.card);
      }
    } else if (current.stage === 'speaking') {
      onWordStudied?.(current.speakingItem.targetCard);
    }
    const nextRecords: StepRecord[] = [
      ...records,
      { stepId: current.id, stage: current.stage, correct: stepFeedback.ok },
    ];
    setRecords(nextRecords);
    if (idx + 1 >= steps.length) {
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
    }
  };

  const handleToggleMic = () => {
    if (isListening) {
      recRef.current?.stop();
      setIsListening(false);
      return;
    }
    stopSpeaking();
    setMicNote('');
    if (!isSpeechRecognitionSupported()) {
      setMicNote('Trình duyệt không hỗ trợ nhận diện giọng nói. Hãy gõ câu trả lời trực tiếp.');
      return;
    }
    setIsListening(true);
    recRef.current = startChineseRecognition({
      onInterim: (t) => setInputVal(t),
      onFinal: (t) => {
        setInputVal(t);
        if (current.stage === 'speaking') {
          evaluateCurrentStep(t);
        }
      },
      onError: (msg) => setMicNote(msg),
      onEnd: () => setIsListening(false),
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Focused Mode Header */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              recRef.current?.stop();
              onExit();
            }}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại</span>
          </button>

          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-600 dark:text-slate-300 tabular-nums">
            <span>Lộ trình Kết hợp</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#2E7D32] dark:text-emerald-400">
              {idx + 1} / {steps.length}
            </span>
          </div>
        </div>

        {/* Segmented Progress Bar */}
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
          aria-label={`Tiến độ lộ trình Kết hợp ${idx + 1}/${steps.length}`}
        >
          {steps.map((st, sIdx) => {
            const rec = records[sIdx];
            const isCurr = sIdx === idx;
            return (
              <div
                key={st.id}
                className={`h-2 rounded-full transition-colors ${
                  rec
                    ? rec.correct
                      ? 'bg-[#559E2D]'
                      : 'bg-[#D32F2F]'
                    : isCurr
                      ? 'bg-[#FF8F00]'
                      : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Main Interleaved Step Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
        {/* Step Stage Header */}
        <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-700/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`w-7 h-7 rounded-lg flex items-center justify-center ${stageMeta.badgeClass}`}
            >
              <StageIcon className="w-4 h-4" />
            </span>
            <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
              {stageMeta.label}
            </span>
          </div>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
            Đúng: {records.filter((r) => r.correct).length}
          </span>
        </div>

        {/* Step Body */}
        <div className="px-5 sm:px-8 py-6 space-y-5">
          {/* STAGE 1: HỌC (GÕ TỪ) */}
          {current.stage === 'learn' && (
            <div className="text-center space-y-2">
              {current.direction === 'hanzi_to_vn' ? (
                <>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Gõ nghĩa tiếng Việt của từ sau:
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <span className="font-cn text-5xl font-black text-slate-900 dark:text-slate-50">
                      {current.card.hanzi}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakChinese(current.card.hanzi, speechRate)}
                      aria-label="Nghe phát âm"
                      className="p-2 rounded-xl text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-900/30 cursor-pointer"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-sm font-bold">
                    <span className="text-[#2E7D32] dark:text-emerald-300">
                      {formatPartOfSpeech(current.card.pos)}
                    </span>{' '}
                    - <TonePinyin pinyin={current.card.pinyin} colored={true} />
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Gõ chữ Hán (hoặc Pinyin) ứng với nghĩa tiếng Việt:
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50">
                    {current.card.meaning}
                  </p>
                  <p className="text-xs font-bold text-[#2E7D32] dark:text-emerald-300">
                    {formatPartOfSpeech(current.card.pos)}
                  </p>
                </>
              )}
            </div>
          )}

          {/* STAGE 2: NGHE CHÉP */}
          {current.stage === 'dictation' && (
            <div className="flex flex-col items-center text-center space-y-3">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Nghe phát âm tiếng Trung và gõ lại chữ Hán (hoặc Pinyin):
              </p>
              <button
                type="button"
                onClick={() => speakChinese(current.card.hanzi, speechRate)}
                aria-label="Nghe phát âm từ cần chép"
                className="w-18 h-18 rounded-full bg-[#FF8F00] hover:bg-[#E65100] text-white shadow-md flex items-center justify-center transition-colors cursor-pointer"
              >
                <Volume2 className="w-8 h-8" />
              </button>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gợi ý từ loại: <strong>{formatPartOfSpeech(current.card.pos)}</strong>
              </p>
            </div>
          )}

          {/* STAGE 3: NGỮ PHÁP (ĐIỀN CHỖ TRỐNG) */}
          {current.stage === 'grammar' && (
            <div className="text-center space-y-2.5">
              <p className="text-xs font-bold text-amber-700 dark:text-amber-300">
                {current.grammarItem.grammarTitleCn} · {current.grammarItem.grammarTitleVn}
              </p>
              <p className="font-cn text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-50 leading-relaxed">
                {current.grammarItem.before}
                <span className="inline-block mx-1.5 px-3 py-0.5 rounded-lg border-b-2 border-[#559E2D] bg-[#E8F5E9] dark:bg-emerald-950/60 text-[#2E7D32] dark:text-emerald-300 min-w-[72px]">
                  {stepFeedback ? current.grammarItem.answer : inputVal.trim() || '____'}
                </span>
                {current.grammarItem.after}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                ({current.grammarItem.sentenceVn})
              </p>
            </div>
          )}

          {/* STAGE 4: SPEAKING (ĐỌC / NÓI DÙNG TỪ) */}
          {current.stage === 'speaking' && (
            <div className="text-center space-y-2.5">
              <div className="flex items-center justify-center gap-2">
                <p className="font-cn text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-50 leading-snug">
                  {current.speakingItem.questionCn}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    speakChinese(current.speakingItem.questionCn, speechRate)
                  }
                  aria-label="Nghe câu hỏi Speaking"
                  className="p-2 rounded-xl bg-[#FF8F00] text-white hover:bg-[#E65100] shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {current.speakingItem.questionVn}
              </p>
              <div className="inline-block rounded-xl bg-[#F7FBF4] dark:bg-emerald-950/35 border border-[#8CC63F]/50 dark:border-emerald-800/60 px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200">
                Nói hoặc gõ câu trả lời có dùng từ{' '}
                <strong className="font-cn text-base text-[#D32F2F] dark:text-red-400">
                  {current.speakingItem.targetCard.hanzi}
                </strong>{' '}
                (
                <TonePinyin
                  pinyin={current.speakingItem.targetCard.pinyin}
                  colored={true}
                />{' '}
                — {current.speakingItem.targetCard.meaning})
              </div>
            </div>
          )}

          {/* Unified Input + Optional Mic + Check / Dont Know */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (stepFeedback) {
                handleNext();
              } else {
                evaluateCurrentStep(inputVal);
              }
            }}
            className="space-y-3"
          >
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                readOnly={Boolean(stepFeedback)}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder={
                  current.stage === 'speaking'
                    ? `Nói hoặc gõ câu có chứa “${current.speakingItem.targetCard.hanzi}”...`
                    : current.stage === 'dictation'
                      ? 'Nhập từ bạn nghe được...'
                      : current.stage === 'grammar'
                        ? 'Nhập từ điền vào chỗ trống...'
                        : 'Nhập câu trả lời của bạn...'
                }
                className="flex-1 rounded-2xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-4 py-3.5 font-cn text-base font-bold text-slate-900 dark:text-slate-50 placeholder:font-vn placeholder:text-sm placeholder:font-normal focus:outline-none focus:border-[#559E2D]"
              />

              {(current.stage === 'dictation' ||
                current.stage === 'speaking' ||
                current.stage === 'grammar') && (
                <button
                  type="button"
                  disabled={Boolean(stepFeedback)}
                  onClick={handleToggleMic}
                  aria-label={isListening ? 'Dừng thu giọng nói' : 'Nói tiếng Trung'}
                  className={`w-13 h-13 rounded-2xl border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50 ${
                    isListening
                      ? 'bg-[#D32F2F] border-[#D32F2F] text-white'
                      : 'bg-white dark:bg-slate-100 border-slate-300 dark:border-white text-slate-800 hover:border-[#559E2D]'
                  }`}
                >
                  {isListening ? (
                    <MicOff className="w-5 h-5" />
                  ) : (
                    <Mic className="w-5 h-5" />
                  )}
                </button>
              )}
            </div>

            {micNote && (
              <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                {micNote}
              </p>
            )}

            {stepFeedback && (
              <div
                className={`rounded-xl border p-3.5 text-xs space-y-1 ${
                  stepFeedback.ok
                    ? 'bg-[#F1F8E9] dark:bg-emerald-950/40 border-[#8CC63F]/70 dark:border-emerald-700'
                    : 'bg-red-50/90 dark:bg-red-950/30 border-red-300 dark:border-red-800/70'
                }`}
              >
                <div className="flex items-center gap-1.5 font-extrabold">
                  {stepFeedback.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-[#2E7D32] dark:text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#D32F2F] dark:text-red-400 shrink-0" />
                  )}
                  <span
                    className={
                      stepFeedback.ok
                        ? 'text-[#2E7D32] dark:text-emerald-300'
                        : 'text-[#D32F2F] dark:text-red-300'
                    }
                  >
                    {stepFeedback.detail}
                  </span>
                </div>
                {stepFeedback.answerLine && (
                  <p className="font-cn text-sm font-bold text-slate-900 dark:text-slate-100 pt-0.5">
                    {stepFeedback.answerLine}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <button
                type="submit"
                disabled={!stepFeedback && !inputVal.trim()}
                className="w-full min-h-[48px] rounded-2xl bg-[#559E2D] text-white text-sm font-extrabold hover:bg-[#2E7D32] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {stepFeedback
                  ? idx + 1 >= steps.length
                    ? 'Xem bảng tổng kết →'
                    : 'Chặng tiếp theo →'
                  : 'Kiểm tra'}
              </button>

              {!stepFeedback && (
                <button
                  type="button"
                  onClick={handleDontKnow}
                  className="w-full min-h-[44px] rounded-2xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 text-sm font-bold hover:border-amber-400 hover:text-amber-700 dark:hover:text-amber-300 cursor-pointer"
                >
                  Tôi không biết / Xem gợi ý
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
