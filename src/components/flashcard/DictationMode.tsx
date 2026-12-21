import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Headphones,
  Mic,
  MicOff,
  RotateCcw,
  Settings,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { LessonData } from '../../types/lesson';
import {
  checkDictationWithMode,
  FlashcardItem,
  shuffleArray,
} from '../../utils/flashcardEngine';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import {
  isSpeechRecognitionSupported,
  RecognitionController,
  startChineseRecognition,
} from '../../utils/speechPractice';
import { TonePinyin } from '../shared/TonePinyin';

interface DictationModeProps {
  deck: FlashcardItem[];
  lesson: LessonData;
  onWordStudied?: (card: FlashcardItem) => void;
  onWordWrong?: (card: FlashcardItem) => void;
  onWordCorrect?: (card: FlashcardItem) => void;
  onExit: () => void;
}

interface DictationEntry {
  id: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  exampleCn?: string;
  examplePinyin?: string;
  exampleVn?: string;
}

const SPEED_CYCLE = [0.75, 0.9, 1, 1.25] as const;

export function DictationMode({
  deck,
  lesson,
  onWordStudied,
  onWordWrong,
  onWordCorrect,
  onExit,
}: DictationModeProps) {
  const [acceptPinyin, setAcceptPinyin] = useState(true);
  const [dictateExample, setDictateExample] = useState(false);
  const [speedIdx, setSpeedIdx] = useState<number>(1); // default 0.9x
  const [showSettings, setShowSettings] = useState(false);

  const itemsMap = useMemo(() => {
    const map = new Map<string, DictationEntry>();
    for (const c of deck) {
      // Find fallback sentence from lesson texts if card has no exampleCn
      const fallbackLine =
        !c.exampleCn
          ? lesson.texts.flatMap((t) => t.lines).find((l) => l.cn.includes(c.hanzi))
          : undefined;
      map.set(c.hanzi, {
        id: c.hanzi,
        hanzi: c.hanzi,
        pinyin: c.pinyin,
        meaning: c.meaning,
        exampleCn: c.exampleCn ?? fallbackLine?.cn,
        examplePinyin: c.examplePinyin ?? fallbackLine?.pinyin,
        exampleVn: c.exampleVn ?? fallbackLine?.vn,
      });
    }
    return map;
  }, [deck, lesson.texts]);

  const [queue, setQueue] = useState<string[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [inputVal, setInputVal] = useState('');
  const [feedback, setFeedback] = useState<null | 'correct' | 'wrong' | 'dont_know'>(
    null
  );

  // Mic recognition
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState('');
  const recRef = useRef<RecognitionController | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const currentRate = SPEED_CYCLE[speedIdx];

  const deckKey = useMemo(() => deck.map((d) => d.hanzi).join('|'), [deck]);

  const resetSession = () => {
    stopSpeaking();
    recRef.current?.stop();
    setIsListening(false);
    setMicError('');
    setQueue(shuffleArray(deck).map((c) => c.hanzi));
    setCompletedIds([]);
    setInputVal('');
    setFeedback(null);
  };

  useEffect(() => {
    resetSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckKey]);

  const activeKey = queue[0];
  const activeEntry = activeKey ? itemsMap.get(activeKey) : undefined;

  const targetCn = activeEntry
    ? dictateExample && activeEntry.exampleCn
      ? activeEntry.exampleCn
      : activeEntry.hanzi
    : '';
  const targetPinyin = activeEntry
    ? dictateExample && activeEntry.exampleCn
      ? activeEntry.examplePinyin ?? activeEntry.pinyin
      : activeEntry.pinyin
    : '';
  const targetMeaning = activeEntry
    ? dictateExample && activeEntry.exampleCn
      ? activeEntry.exampleVn ?? activeEntry.meaning
      : activeEntry.meaning
    : '';

  // Auto-play audio when active entry or mode changes
  useEffect(() => {
    recRef.current?.stop();
    setIsListening(false);
    setMicError('');
    if (!targetCn) return;
    speakChinese(targetCn, currentRate);
    inputRef.current?.focus();
    return () => {
      stopSpeaking();
      recRef.current?.stop();
    };
  }, [activeKey, dictateExample, currentRate, targetCn]);

  if (deck.length === 0) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 text-center space-y-3">
        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
          Chưa có từ vựng trong phạm vi này để luyện Nghe Chép.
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

  const totalCount = deck.length;
  const remainingCount = Math.max(0, totalCount - completedIds.length);
  const totalSegments = Math.min(Math.max(1, totalCount), 16);
  const doneSegments = Math.round((completedIds.length / totalCount) * totalSegments);

  if (!activeEntry) {
    return (
      <div className="max-w-xl mx-auto space-y-4">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại</span>
        </button>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-cyan-50 dark:bg-cyan-950/60 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
            <Headphones className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-50">
            Hoàn thành phiên Nghe Chép!
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Bạn đã nghe và chép chính xác toàn bộ <strong className="tabular-nums">{totalCount}</strong> từ trong bộ từ vựng này.
          </p>
          <div className="flex items-center justify-center gap-2.5 flex-wrap pt-1">
            <button
              type="button"
              onClick={resetSession}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#559E2D] text-white text-sm font-extrabold hover:bg-[#2E7D32] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Nghe chép vòng mới</span>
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

  const handleCycleSpeed = () => {
    const nextIdx = (speedIdx + 1) % SPEED_CYCLE.length;
    setSpeedIdx(nextIdx);
    speakChinese(targetCn, SPEED_CYCLE[nextIdx]);
  };

  const handleToggleMic = () => {
    if (isListening) {
      recRef.current?.stop();
      setIsListening(false);
      return;
    }

    stopSpeaking();
    setMicError('');
    if (!isSpeechRecognitionSupported()) {
      setMicError(
        'Trình duyệt hiện tại không hỗ trợ nhận diện giọng nói. Hãy gõ trực tiếp từ bạn nghe được.'
      );
      return;
    }

    setIsListening(true);
    recRef.current = startChineseRecognition({
      onInterim: (t) => setInputVal(t),
      onFinal: (t) => {
        setInputVal(t);
      },
      onError: (msg) => setMicError(msg),
      onEnd: () => setIsListening(false),
    });
  };

  const handleCheck = () => {
    if (!inputVal.trim() || feedback) return;
    const ok = checkDictationWithMode(inputVal, targetCn, targetPinyin, acceptPinyin);
    setFeedback(ok ? 'correct' : 'wrong');
  };

  const handleDontKnow = () => {
    if (feedback) return;
    speakChinese(targetCn, currentRate);
    setFeedback('dont_know');
  };

  const handleContinue = () => {
    if (!feedback) return;
    const ok = feedback === 'correct';
    const matchedCard = deck.find((c) => c.hanzi === activeEntry.hanzi);
    if (matchedCard) {
      onWordStudied?.(matchedCard);
      if (ok) {
        onWordCorrect?.(matchedCard);
      } else {
        onWordWrong?.(matchedCard);
      }
    }
    setQueue((prev) => {
      const [head, ...rest] = prev;
      if (!head) return [];
      if (ok) {
        return rest;
      }
      const insertAt = Math.min(rest.length, 2);
      return [...rest.slice(0, insertAt), head, ...rest.slice(insertAt)];
    });
    if (ok) {
      setCompletedIds((prev) =>
        prev.includes(activeEntry.id) ? prev : [...prev, activeEntry.id]
      );
    }
    setInputVal('');
    setFeedback(null);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback) {
      handleContinue();
    } else {
      handleCheck();
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Focused Mode Header */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              recRef.current?.stop();
              onExit();
            }}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] hover:text-[#2E7D32] dark:hover:text-emerald-300 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSettings((v) => !v)}
              aria-expanded={showSettings}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                showSettings
                  ? 'bg-[#559E2D] border-[#559E2D] text-white'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Cài đặt</span>
            </button>

            {showSettings && (
              <div className="absolute right-0 top-11 z-30 w-72 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-800 dark:text-slate-100">
                    Tiêu chuẩn chấm chính tả
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    aria-label="Đóng cài đặt Nghe Chép"
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAcceptPinyin(false);
                      setShowSettings(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border font-bold transition-colors cursor-pointer ${
                      !acceptPinyin
                        ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
                    }`}
                  >
                    Chấm chính xác chữ Hán (严格汉字)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAcceptPinyin(true);
                      setShowSettings(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border font-bold transition-colors cursor-pointer ${
                      acceptPinyin
                        ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
                    }`}
                  >
                    Chấp nhận cả chữ Hán và Pinyin
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Segmented Progress Bar + Remaining Count */}
        <div className="flex items-center gap-3">
          <div
            className="flex-1 grid gap-1"
            style={{ gridTemplateColumns: `repeat(${totalSegments}, minmax(0, 1fr))` }}
            aria-label={`Đã nghe chép đúng ${completedIds.length}/${totalCount} từ`}
          >
            {Array.from({ length: totalSegments }).map((_, sIdx) => {
              const isDone = sIdx < doneSegments;
              const isCurr = sIdx === Math.min(totalSegments - 1, doneSegments);
              return (
                <div
                  key={sIdx}
                  className={`h-2 rounded-full transition-colors ${
                    isDone
                      ? 'bg-[#559E2D]'
                      : isCurr
                        ? 'bg-[#FF8F00]'
                        : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              );
            })}
          </div>
          <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200 whitespace-nowrap tabular-nums">
            Còn {remainingCount} từ
          </span>
        </div>
      </div>

      {/* Main Dictation Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
        {/* Top Right Switch: Nghe chép ví dụ */}
        <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-700/80 flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {acceptPinyin ? 'Chấm: Chữ Hán hoặc Pinyin' : 'Chấm: Chính xác chữ Hán'}
          </span>

          <label className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-700 dark:text-slate-200 cursor-pointer select-none">
            <span>Nghe chép ví dụ</span>
            <input
              type="checkbox"
              checked={dictateExample}
              onChange={(e) => {
                setDictateExample(e.target.checked);
                setInputVal('');
                setFeedback(null);
              }}
              className="accent-[#559E2D] w-4 h-4 rounded cursor-pointer"
            />
          </label>
        </div>

        {/* Center Stage: Label + Big Circular Audio Button + Speed Cycle Button */}
        <div className="px-5 sm:px-8 py-7 space-y-6">
          <div className="flex flex-col items-center text-center space-y-3.5">
            <p className="text-sm font-extrabold text-slate-700 dark:text-slate-200">
              {dictateExample && activeEntry.exampleCn
                ? 'Nghe và viết câu ví dụ'
                : 'Nghe và viết từ'}
            </p>

            {/* Large Circular Audio Button */}
            <button
              type="button"
              onClick={() => speakChinese(targetCn, currentRate)}
              aria-label="Phát lại âm thanh tiếng Trung"
              className="w-20 h-20 rounded-full bg-[#FF8F00] hover:bg-[#E65100] active:scale-95 text-white shadow-lg shadow-amber-500/25 flex items-center justify-center transition-all cursor-pointer"
            >
              <Volume2 className="w-9 h-9" />
            </button>

            {/* Speed Cycle Button: 0.75x / 0.9x / 1x / 1.25x */}
            <button
              type="button"
              onClick={handleCycleSpeed}
              aria-label={`Đổi tốc độ phát âm (hiện tại ${currentRate}x)`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-xs font-extrabold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] tabular-nums cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-[#FF8F00]" />
              <span>{currentRate}x</span>
            </button>
          </div>

          {/* Input + Prominent White Mic Button + 2 Full-Width Stacked Buttons */}
          <form onSubmit={handleFormSubmit} className="space-y-3">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                readOnly={Boolean(feedback)}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Nhập từ bạn nghe được..."
                aria-label="Nhập từ bạn nghe được"
                className={`flex-1 rounded-2xl border-2 px-4 py-3.5 font-cn text-base sm:text-lg font-bold transition-colors placeholder:font-vn placeholder:text-sm placeholder:font-normal focus:outline-none ${
                  feedback === 'correct'
                    ? 'bg-[#E8F5E9] dark:bg-emerald-950/50 border-[#2E7D32] text-[#2E7D32] dark:text-emerald-300'
                    : feedback
                      ? 'bg-red-50 dark:bg-red-950/40 border-[#D32F2F] text-[#D32F2F] dark:text-red-300'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-50 focus:border-[#559E2D]'
                }`}
              />

              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={handleToggleMic}
                aria-label={isListening ? 'Dừng thu giọng nói' : 'Nói tiếng Trung vào ô nghe chép'}
                className={`w-13 h-13 rounded-2xl border-2 flex items-center justify-center shrink-0 shadow-xs transition-colors cursor-pointer disabled:opacity-50 ${
                  isListening
                    ? 'bg-[#D32F2F] border-[#D32F2F] text-white'
                    : 'bg-white dark:bg-slate-100 border-slate-300 dark:border-white text-slate-800 hover:border-[#559E2D] hover:text-[#2E7D32]'
                }`}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            </div>

            {micError && (
              <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                {micError}
              </p>
            )}

            {/* Answer Feedback Box */}
            {feedback && (
              <div
                className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
                  feedback === 'correct'
                    ? 'bg-[#F1F8E9] dark:bg-emerald-950/40 border-[#8CC63F]/70 dark:border-emerald-700'
                    : 'bg-red-50/90 dark:bg-red-950/30 border-red-300 dark:border-red-800/70'
                }`}
              >
                <div className="flex items-center gap-1.5 font-extrabold">
                  {feedback === 'correct' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#2E7D32] dark:text-emerald-400 shrink-0" />
                      <span className="text-[#2E7D32] dark:text-emerald-300">
                        Chính xác tuyệt đối!
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-[#D32F2F] dark:text-red-400 shrink-0" />
                      <span className="text-[#D32F2F] dark:text-red-300">
                        {feedback === 'dont_know'
                          ? 'Đáp án chuẩn — từ này sẽ được đẩy lại vòng lặp để bạn nghe chép lại!'
                          : 'Chưa khớp — từ này sẽ quay lại vòng lặp để bạn luyện lại!'}
                      </span>
                    </>
                  )}
                </div>

                <div className="space-y-0.5 pt-1 text-slate-900 dark:text-slate-100">
                  <p className="font-cn text-lg font-black">{targetCn}</p>
                  <p className="font-bold">
                    <TonePinyin pinyin={targetPinyin} colored={true} />
                  </p>
                  <p className="text-slate-600 dark:text-slate-300 font-semibold">
                    Nghĩa: {targetMeaning}
                  </p>
                </div>
              </div>
            )}

            {/* 2 Stacked Full-Width Action Buttons */}
            <div className="space-y-2.5 pt-1">
              <button
                type="submit"
                disabled={!feedback && !inputVal.trim()}
                className="w-full min-h-[48px] rounded-2xl bg-[#559E2D] text-white text-sm font-extrabold hover:bg-[#2E7D32] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {feedback ? 'Tiếp tục (Enter) →' : 'Kiểm tra'}
              </button>

              {!feedback && (
                <button
                  type="button"
                  onClick={handleDontKnow}
                  className="w-full min-h-[46px] rounded-2xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 text-sm font-bold hover:border-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors cursor-pointer"
                >
                  Tôi không biết
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Bottom Progress Summary */}
      <div className="text-center text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
        Đã hoàn thành: <strong className="text-[#2E7D32] dark:text-emerald-400">{completedIds.length} / {totalCount}</strong> từ
      </div>
    </div>
  );
}
