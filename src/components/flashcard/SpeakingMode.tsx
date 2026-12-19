import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  History,
  Keyboard,
  Languages,
  Lightbulb,
  Mic,
  MicOff,
  RefreshCw,
  Send,
  Settings,
  SkipForward,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  DictionaryEntry,
  LessonData,
  PinyinDisplayMode,
} from '../../types/lesson';
import { formatPartOfSpeech } from '../../utils/chinese';
import {
  buildSpeakingPrompts,
  evaluateSpeakingResponse,
  FlashcardItem,
  SpeakingEvalFeedback,
} from '../../utils/flashcardEngine';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import {
  isSpeechRecognitionSupported,
  RecognitionController,
  startChineseRecognition,
} from '../../utils/speechPractice';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';
import { TonePinyin } from '../shared/TonePinyin';

interface SpeakingModeProps {
  deck: FlashcardItem[];
  lesson: LessonData;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  speechRate: number;
  vocabNotes: Record<string, string>;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
  onExit: () => void;
}

interface SpeakingHistoryEntry {
  id: string;
  questionCn: string;
  targetHanzi: string;
  targetPinyin: string;
  userAnswer: string;
  evalResult: SpeakingEvalFeedback;
  timestamp: string;
}

type HelperPanel = 'none' | 'hint' | 'ideas' | 'definition';

export function SpeakingMode({
  deck,
  lesson,
  dict,
  vocabSet,
  pinyinMode,
  speechRate,
  vocabNotes,
  onWordClick,
  onExit,
}: SpeakingModeProps) {
  const basePrompts = useMemo(
    () => buildSpeakingPrompts(deck, lesson),
    [deck, lesson]
  );

  const [orderOffset, setOrderOffset] = useState(0);
  const [idx, setIdx] = useState(0);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());

  // Header overlays
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [history, setHistory] = useState<SpeakingHistoryEntry[]>([]);

  // Card settings
  const [showTranslation, setShowTranslation] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [localRate, setLocalRate] = useState<0.75 | 1 | 1.25>(
    speechRate === 0.75 || speechRate === 1.25 ? speechRate : 1
  );
  const [localPinyinMode, setLocalPinyinMode] = useState<PinyinDisplayMode>(pinyinMode);

  // Helper panels & input modes
  const [activeHelper, setActiveHelper] = useState<HelperPanel>('none');
  const [showTypeBox, setShowTypeBox] = useState(false);
  const [typedInput, setTypedInput] = useState('');

  // Speech recognition & evaluation
  const [isListening, setIsListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [lastAnswer, setLastAnswer] = useState('');
  const [evalResult, setEvalResult] = useState<SpeakingEvalFeedback | null>(null);
  const [micMessage, setMicMessage] = useState('');
  const recRef = useRef<RecognitionController | null>(null);

  const prompts = useMemo(() => {
    if (basePrompts.length === 0) return [];
    const shift = orderOffset % basePrompts.length;
    return [...basePrompts.slice(shift), ...basePrompts.slice(0, shift)];
  }, [basePrompts, orderOffset]);

  useEffect(() => {
    setIdx(0);
    setOrderOffset(0);
    setCompletedIds(new Set());
  }, [lesson.id, deck.length]);

  const active = prompts[idx] ?? prompts[0];

  // Reset per-question UI state when prompt changes
  useEffect(() => {
    recRef.current?.stop();
    setIsListening(false);
    setLiveTranscript('');
    setLastAnswer('');
    setEvalResult(null);
    setMicMessage('');
    setActiveHelper('none');
    setShowTypeBox(false);
    setTypedInput('');
    return () => {
      recRef.current?.stop();
    };
  }, [active?.id]);

  // Auto-read prompt when enabled
  useEffect(() => {
    if (!autoSpeak || !active) return;
    speakChinese(active.questionCn, localRate);
    return () => stopSpeaking();
  }, [active?.id, autoSpeak, localRate]);

  if (!active) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 text-center space-y-3">
        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
          Chưa có từ vựng trong phạm vi này để luyện Speaking.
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

  const remainingCount = Math.max(0, prompts.length - completedIds.size);
  const formattedPos = formatPartOfSpeech(active.targetCard.pos);
  const personalNote = vocabNotes[active.targetCard.hanzi] ?? '';
  const hasSpeechRec = isSpeechRecognitionSupported();

  const submitAnswer = (answerText: string) => {
    const cleaned = answerText.trim();
    if (!cleaned) return;
    const result = evaluateSpeakingResponse(
      cleaned,
      active.targetCard.hanzi,
      active.targetCard.pinyin
    );
    setLastAnswer(cleaned);
    setEvalResult(result);
    setMicMessage('');
    if (result.usedTargetWord) {
      setCompletedIds((prev) => new Set(prev).add(active.id));
    }
    setHistory((prev) => [
      {
        id: `${Date.now()}-${active.id}`,
        questionCn: active.questionCn,
        targetHanzi: active.targetCard.hanzi,
        targetPinyin: active.targetCard.pinyin,
        userAnswer: cleaned,
        evalResult: result,
        timestamp: new Date().toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
      ...prev,
    ]);
  };

  const handleToggleMic = () => {
    if (isListening) {
      recRef.current?.stop();
      setIsListening(false);
      return;
    }

    stopSpeaking();
    setMicMessage('');
    setLiveTranscript('');
    setEvalResult(null);

    if (!hasSpeechRec) {
      setMicMessage(
        'Trình duyệt hiện tại không hỗ trợ nhận diện giọng nói. Bạn có thể bấm nút "Nhập" để gõ câu trả lời tiếng Trung.'
      );
      setShowTypeBox(true);
      return;
    }

    setIsListening(true);
    recRef.current = startChineseRecognition({
      onInterim: (t) => setLiveTranscript(t),
      onFinal: (t) => {
        setLiveTranscript(t);
        submitAnswer(t);
      },
      onError: (msg) => setMicMessage(msg),
      onEnd: () => setIsListening(false),
    });
  };

  const handleNext = () => {
    stopSpeaking();
    setIdx((prev) => (prev + 1) % prompts.length);
  };

  const handleSwapQuestion = () => {
    stopSpeaking();
    if (prompts.length <= 1) return;
    setOrderOffset((prev) => (prev + 1) % prompts.length);
  };

  const toggleHelper = (panel: HelperPanel) => {
    setActiveHelper((prev) => (prev === panel ? 'none' : panel));
  };

  // Segmented progress bar segments (cap visually at 16 segments for crisp proportions)
  const totalSegments = Math.min(prompts.length, 16);
  const completedSegments = Math.round(
    (completedIds.size / Math.max(1, prompts.length)) * totalSegments
  );

  return (
    <div className="max-w-3xl mx-auto space-y-4">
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
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] hover:text-[#2E7D32] dark:hover:text-emerald-300 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Thoát</span>
          </button>

          <div className="flex items-center gap-2 relative">
            <button
              type="button"
              onClick={() => {
                setShowSettings(false);
                setShowHistory((v) => !v);
              }}
              aria-pressed={showHistory}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                showHistory
                  ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Lịch sử{history.length > 0 ? ` (${history.length})` : ''}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowHistory(false);
                setShowSettings((v) => !v);
              }}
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

            {/* Speaking Settings Popover */}
            {showSettings && (
              <div className="absolute right-0 top-11 z-30 w-64 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-3.5 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-800 dark:text-slate-100">
                    Cài đặt Speaking
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    aria-label="Đóng cài đặt Speaking"
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Tốc độ giọng mẫu
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {([0.75, 1, 1.25] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setLocalRate(r)}
                        className={`py-1.5 rounded-lg font-bold cursor-pointer ${
                          localRate === r
                            ? 'bg-[#FF8F00] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {r}x
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Hiển thị Pinyin câu hỏi
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: 'all', label: 'Hiện hết' },
                        { id: 'vocab', label: 'Từ mới' },
                        { id: 'none', label: 'Ẩn' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setLocalPinyinMode(opt.id)}
                        className={`py-1.5 rounded-lg font-bold cursor-pointer ${
                          localPinyinMode === opt.id
                            ? 'bg-[#559E2D] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Segmented Progress Bar + Remaining Count */}
        <div className="flex items-center gap-3">
          <div
            className="flex-1 grid gap-1"
            style={{ gridTemplateColumns: `repeat(${Math.max(1, totalSegments)}, minmax(0, 1fr))` }}
            aria-label={`Tiến độ hoàn thành ${completedIds.size}/${prompts.length}`}
          >
            {Array.from({ length: totalSegments }).map((_, sIdx) => {
              const isDone = sIdx < completedSegments;
              const isCurrent =
                sIdx === Math.min(totalSegments - 1, Math.floor((idx / Math.max(1, prompts.length)) * totalSegments));
              return (
                <div
                  key={sIdx}
                  className={`h-2 rounded-full transition-colors ${
                    isDone
                      ? 'bg-[#559E2D]'
                      : isCurrent
                        ? 'bg-[#FF8F00]'
                        : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              );
            })}
          </div>
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
            Còn {remainingCount} câu
          </span>
        </div>
      </div>

      {/* History Drawer Panel */}
      {showHistory && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
              Lịch sử luyện nói ({history.length})
            </h3>
            <button
              type="button"
              onClick={() => setShowHistory(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
              Bạn chưa ghi nhận lượt trả lời nào trong phiên này.
            </p>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto slide-scroll pr-1">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      Từ mục tiêu:{' '}
                      <span className="font-cn text-[#2E7D32] dark:text-emerald-300">
                        {item.targetHanzi}
                      </span>{' '}
                      ({item.targetPinyin})
                    </span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {item.timestamp} · {item.evalResult.score}đ
                    </span>
                  </div>
                  <p className="font-cn text-sm font-bold text-slate-900 dark:text-slate-50">
                    “{item.userAnswer}”
                  </p>
                  <p
                    className={
                      item.evalResult.usedTargetWord
                        ? 'text-[#2E7D32] dark:text-emerald-400 font-medium'
                        : 'text-amber-700 dark:text-amber-300 font-medium'
                    }
                  >
                    {item.evalResult.feedbackVn}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Speaking Reflection Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
        {/* Card Top Toolbar */}
        <div className="px-4 sm:px-5 py-3 border-b border-slate-100 dark:border-slate-700/80 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSwapQuestion}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Đổi câu hỏi</span>
            </button>
            <span className="px-2 py-1 rounded-md bg-[#E8F5E9] dark:bg-emerald-950/60 text-[#2E7D32] dark:text-emerald-300 text-[11px] font-extrabold">
              {active.levelLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTranslation((v) => !v)}
              aria-pressed={showTranslation}
              title="Bật/tắt dịch tiếng Việt"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                showTranslation
                  ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                  : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>文A</span>
            </button>

            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer select-none px-1">
              <input
                type="checkbox"
                checked={autoSpeak}
                onChange={(e) => setAutoSpeak(e.target.checked)}
                className="accent-[#559E2D] w-3.5 h-3.5 rounded cursor-pointer"
              />
              <span>Tự đọc</span>
            </label>

            <button
              type="button"
              onClick={() => speakChinese(active.questionCn, localRate)}
              aria-label="Nghe câu hỏi tiếng Trung"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#FF8F00] text-white hover:bg-[#E65100] transition-colors cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center Question Stage */}
        <div className="px-5 sm:px-8 py-7 text-center space-y-5">
          {/* Interactive Chinese Question (dotted underline, click any word to lookup) */}
          <div className="flex justify-center">
            <InteractiveChineseText
              text={active.questionCn}
              dict={dict}
              vocabSet={vocabSet}
              pinyinMode={localPinyinMode}
              highlight={active.targetCard.hanzi}
              textSizeClass="text-2xl sm:text-3xl font-extrabold justify-center"
              baseColorClass="text-slate-900 dark:text-slate-50"
              onWordClick={onWordClick}
            />
          </div>

          {showTranslation && (
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto bg-slate-50 dark:bg-slate-900/50 rounded-xl px-4 py-2 border border-slate-200/80 dark:border-slate-700">
              {active.questionVn}
            </p>
          )}

          {/* Target Vocabulary Instruction Line */}
          <div className="rounded-xl bg-[#F7FBF4] dark:bg-emerald-950/30 border border-[#8CC63F]/45 dark:border-emerald-800/60 px-4 py-3 inline-block max-w-full">
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              Hãy thử dùng{' '}
              <span className="font-cn text-base sm:text-lg font-black text-[#D32F2F] dark:text-red-400">
                {active.targetCard.hanzi}
              </span>{' '}
              <span className="font-semibold text-[#2E7D32] dark:text-emerald-300">
                ({formattedPos})
              </span>{' '}
              -{' '}
              <span className="font-bold">
                <TonePinyin pinyin={active.targetCard.pinyin} colored={true} />
              </span>{' '}
              trong câu trả lời
            </p>
          </div>

          {/* 3 Centered Support Buttons */}
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => toggleHelper('hint')}
              aria-pressed={activeHelper === 'hint'}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                activeHelper === 'hint'
                  ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                  : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              <span>Xem gợi ý</span>
            </button>

            <button
              type="button"
              onClick={() => toggleHelper('ideas')}
              aria-pressed={activeHelper === 'ideas'}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                activeHelper === 'ideas'
                  ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                  : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#559E2D]" />
              <span>Bí ý tưởng?</span>
            </button>

            <button
              type="button"
              onClick={() => toggleHelper('definition')}
              aria-pressed={activeHelper === 'definition'}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                activeHelper === 'definition'
                  ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                  : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Xem định nghĩa</span>
            </button>
          </div>

          {/* Expandable Helper Panel */}
          {activeHelper !== 'none' && (
            <div className="max-w-xl mx-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-4 text-left space-y-2 text-xs">
              {activeHelper === 'hint' && (
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                  {active.hintVn}
                </p>
              )}

              {activeHelper === 'ideas' && (
                <div className="space-y-2">
                  <p className="font-bold text-slate-700 dark:text-slate-200">
                    Gợi ý câu trả lời mẫu (bấm loa để nghe):
                  </p>
                  {active.sampleReplies.map((s, si) => (
                    <div
                      key={si}
                      className="rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 flex items-start justify-between gap-2"
                    >
                      <div className="space-y-0.5">
                        <p className="font-cn text-sm font-bold text-slate-900 dark:text-slate-50">
                          {si + 1}. {s.cn}
                        </p>
                        {s.pinyin && (
                          <p className="text-[11px] font-semibold">
                            <TonePinyin pinyin={s.pinyin} colored={true} />
                          </p>
                        )}
                        {s.vn && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {s.vn}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => speakChinese(s.cn, localRate)}
                        aria-label={`Nghe câu mẫu ${si + 1}`}
                        className="p-1.5 rounded-lg text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-900/30 shrink-0 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {activeHelper === 'definition' && (
                <div className="space-y-1.5">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="font-cn text-xl font-black text-slate-900 dark:text-slate-50">
                      {active.targetCard.hanzi}
                    </span>
                    <span className="font-bold text-[#2E7D32] dark:text-emerald-300">
                      {formattedPos}
                    </span>
                    <span className="font-bold">
                      <TonePinyin pinyin={active.targetCard.pinyin} colored={true} />
                    </span>
                    {active.targetCard.hanViet && (
                      <span className="text-slate-500 dark:text-slate-400">
                        · Hán-Việt: {active.targetCard.hanViet}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Nghĩa: {active.targetCard.meaning}
                  </p>
                  {personalNote && (
                    <p className="rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 px-3 py-1.5 text-amber-900 dark:text-amber-200 whitespace-pre-line">
                      📝 {personalNote}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Speaking Language Status */}
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
            <span
              className={`w-2 h-2 rounded-full ${
                isListening ? 'bg-[#D32F2F] animate-ping' : 'bg-[#559E2D]'
              }`}
            />
            <span>Đang nói: 中文</span>
            {liveTranscript && isListening && (
              <span className="font-cn text-slate-800 dark:text-slate-100">
                · “{liveTranscript}”
              </span>
            )}
          </div>

          {/* Inline Text Input when user clicks "Nhập" */}
          {showTypeBox && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitAnswer(typedInput);
              }}
              className="max-w-lg mx-auto flex items-center gap-2"
            >
              <input
                type="text"
                value={typedInput}
                onChange={(e) => setTypedInput(e.target.value)}
                placeholder={`Gõ câu tiếng Trung có chứa “${active.targetCard.hanzi}”...`}
                className="flex-1 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3.5 py-2.5 font-cn text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#559E2D]"
              />
              <button
                type="submit"
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#559E2D] text-white text-xs font-bold hover:bg-[#2E7D32] cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kiểm tra</span>
              </button>
            </form>
          )}

          {/* Evaluation Feedback Box */}
          {(evalResult || micMessage) && (
            <div
              className={`max-w-xl mx-auto rounded-xl border p-3.5 text-left space-y-1.5 text-xs ${
                evalResult?.usedTargetWord
                  ? 'bg-[#F1F8E9] dark:bg-emerald-950/40 border-[#8CC63F]/70 dark:border-emerald-700'
                  : 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700/70'
              }`}
            >
              {lastAnswer && (
                <p className="text-slate-700 dark:text-slate-200">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">
                    Câu của bạn:{' '}
                  </span>
                  <span className="font-cn text-sm font-extrabold text-slate-900 dark:text-slate-50">
                    {lastAnswer}
                  </span>
                </p>
              )}
              {evalResult && (
                <div className="flex items-start justify-between gap-2">
                  <p
                    className={`font-semibold leading-relaxed ${
                      evalResult.usedTargetWord
                        ? 'text-[#2E7D32] dark:text-emerald-300'
                        : 'text-amber-800 dark:text-amber-200'
                    }`}
                  >
                    {evalResult.usedTargetWord && (
                      <CheckCircle2 className="w-4 h-4 inline mr-1 -mt-0.5" />
                    )}
                    {evalResult.feedbackVn}
                  </p>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="shrink-0 px-3 py-1.5 rounded-lg bg-[#559E2D] text-white font-bold hover:bg-[#2E7D32] cursor-pointer"
                  >
                    Câu tiếp →
                  </button>
                </div>
              )}
              {micMessage && (
                <p className="text-amber-800 dark:text-amber-200 font-medium">
                  {micMessage}
                </p>
              )}
            </div>
          )}

          {/* 2 Large Bottom Action Buttons */}
          <div className="pt-1 flex items-center justify-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={handleToggleMic}
              className={`min-h-[48px] min-w-[180px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-sm font-extrabold shadow-xs transition-colors cursor-pointer ${
                isListening
                  ? 'bg-[#D32F2F] text-white hover:bg-red-700'
                  : 'bg-[#559E2D] text-white hover:bg-[#2E7D32]'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{isListening ? 'Dừng ghi giọng nói' : 'Bắt đầu nói'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTypeBox((v) => !v)}
              aria-pressed={showTypeBox}
              className={`min-h-[48px] min-w-[132px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border text-sm font-extrabold transition-colors cursor-pointer ${
                showTypeBox
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                  : 'bg-white dark:bg-slate-900/60 border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 hover:border-[#559E2D]'
              }`}
            >
              <Keyboard className="w-4 h-4" />
              <span>Nhập</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Footer: Skip & Question Counter */}
      <div className="flex items-center justify-between gap-2 px-1">
        <button
          type="button"
          onClick={handleNext}
          className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-[#559E2D] hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <SkipForward className="w-3.5 h-3.5" />
          <span>Bỏ qua</span>
        </button>

        <span className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
          Câu hỏi: {idx + 1} / {prompts.length}
        </span>
      </div>
    </div>
  );
}
