import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Mic,
  MicOff,
  Settings,
  SkipForward,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import {
  DictionaryEntry,
  LessonData,
  PinyinDisplayMode,
} from '../../types/lesson';
import { formatPartOfSpeech } from '../../utils/chinese';
import {
  buildGrammarClozeDeck,
  checkGrammarClozeAnswer,
} from '../../utils/flashcardEngine';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import {
  isSpeechRecognitionSupported,
  RecognitionController,
  startChineseRecognition,
} from '../../utils/speechPractice';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';
import { TonePinyin } from '../shared/TonePinyin';

interface GrammarPracticeModeProps {
  lesson: LessonData;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  speechRate: number;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
  onExit: () => void;
}

const STORAGE_SAVED_GRAMMAR_KEY = 'hsk3_saved_grammar_cloze_v1';

export function GrammarPracticeMode({
  lesson,
  dict,
  vocabSet,
  pinyinMode,
  speechRate,
  onWordClick,
  onExit,
}: GrammarPracticeModeProps) {
  const allItems = useMemo(
    () => buildGrammarClozeDeck(lesson, dict),
    [lesson, dict]
  );

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_SAVED_GRAMMAR_KEY);
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed)
        ? parsed.filter((v): v is string => typeof v === 'string')
        : [];
    } catch {
      return [];
    }
  });

  const [onlySaved, setOnlySaved] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [localPinyinMode, setLocalPinyinMode] = useState<PinyinDisplayMode>(pinyinMode);
  const [localRate, setLocalRate] = useState<0.75 | 1 | 1.25>(
    speechRate === 0.75 || speechRate === 1.25 ? speechRate : 1
  );

  const activeDeck = useMemo(() => {
    if (!onlySaved) return allItems;
    return allItems.filter((item) => savedIds.includes(item.id));
  }, [allItems, onlySaved, savedIds]);

  const [idx, setIdx] = useState(0);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [inputVal, setInputVal] = useState('');
  const [checkedStatus, setCheckedStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showMeaningHint, setShowMeaningHint] = useState(true);
  const [showDefinition, setShowDefinition] = useState(false);

  // Voice dictation for blank input
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState('');
  const recRef = useRef<RecognitionController | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SAVED_GRAMMAR_KEY, JSON.stringify(savedIds));
    } catch {
      // ignore storage errors
    }
  }, [savedIds]);

  useEffect(() => {
    setIdx(0);
    setCompletedIds(new Set());
    setOnlySaved(false);
  }, [lesson.id]);

  const current = activeDeck[idx] ?? activeDeck[0];

  useEffect(() => {
    recRef.current?.stop();
    setIsListening(false);
    setMicError('');
    setInputVal('');
    setCheckedStatus('idle');
    setShowDefinition(false);
    return () => {
      recRef.current?.stop();
    };
  }, [current?.id]);

  const savedInLessonCount = useMemo(
    () => allItems.filter((item) => savedIds.includes(item.id)).length,
    [allItems, savedIds]
  );

  const handleToggleSaveCurrent = () => {
    if (!current) return;
    setSavedIds((prev) =>
      prev.includes(current.id)
        ? prev.filter((id) => id !== current.id)
        : [current.id, ...prev]
    );
  };

  if (allItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 text-center space-y-3">
        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
          Bài học hiện tại chưa có câu bài tập ngữ pháp điền chỗ trống.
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

  const handleCheck = () => {
    if (!current || !inputVal.trim()) return;
    const ok = checkGrammarClozeAnswer(inputVal, current);
    setCheckedStatus(ok ? 'correct' : 'wrong');
    if (ok) {
      setCompletedIds((prev) => new Set(prev).add(current.id));
    }
  };

  const handleNext = () => {
    stopSpeaking();
    if (activeDeck.length === 0) return;
    setIdx((prev) => (prev + 1) % activeDeck.length);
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
      setMicError('Trình duyệt không hỗ trợ nhận diện giọng nói. Hãy gõ trực tiếp vào ô trống.');
      return;
    }

    setIsListening(true);
    recRef.current = startChineseRecognition({
      onInterim: (t) => setInputVal(t),
      onFinal: (t) => {
        setInputVal(t);
        setCheckedStatus('idle');
      },
      onError: (msg) => setMicError(msg),
      onEnd: () => setIsListening(false),
    });
  };

  const remainingCount = Math.max(0, activeDeck.length - completedIds.size);
  const totalSegments = Math.min(Math.max(1, activeDeck.length), 16);
  const doneSegments = Math.round(
    (completedIds.size / Math.max(1, activeDeck.length)) * totalSegments
  );
  const isCurrentSaved = current ? savedIds.includes(current.id) : false;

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
            <span>Quay lại</span>
          </button>

          <div className="flex items-center gap-2 relative">
            <button
              type="button"
              onClick={() => {
                setOnlySaved((v) => !v);
                setIdx(0);
              }}
              aria-pressed={onlySaved}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                onlySaved
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-[#B45309] dark:text-amber-300'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Đã lưu ({savedInLessonCount})</span>
            </button>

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
              <div className="absolute right-0 top-11 z-30 w-64 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-3.5 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-800 dark:text-slate-100">
                    Cài đặt Ngữ pháp
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    aria-label="Đóng cài đặt Ngữ pháp"
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Pinyin câu bài tập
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

                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Tốc độ đọc mẫu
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
              </div>
            )}
          </div>
        </div>

        {/* Segmented Progress Bar + Remaining Count */}
        <div className="flex items-center gap-3">
          <div
            className="flex-1 grid gap-1"
            style={{ gridTemplateColumns: `repeat(${totalSegments}, minmax(0, 1fr))` }}
            aria-label={`Tiến độ ngữ pháp ${completedIds.size}/${activeDeck.length}`}
          >
            {Array.from({ length: totalSegments }).map((_, sIdx) => {
              const isDone = sIdx < doneSegments;
              const isCurrent =
                sIdx ===
                Math.min(
                  totalSegments - 1,
                  Math.floor((idx / Math.max(1, activeDeck.length)) * totalSegments)
                );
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

      {/* Mode Eyebrow Label */}
      <div className="flex items-center justify-between gap-2 px-1">
        <h2 className="text-sm font-extrabold text-[#2E7D32] dark:text-emerald-300 tracking-tight">
          Điền từ vào chỗ trống
        </h2>
        {current && (
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {current.sourceLabel}
          </span>
        )}
      </div>

      {/* Empty Saved Filter State */}
      {!current ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 text-center space-y-3">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
            Chưa có câu ngữ pháp nào được lưu trong bài này.
          </p>
          <button
            type="button"
            onClick={() => setOnlySaved(false)}
            className="px-4 py-2 rounded-xl bg-[#559E2D] text-white text-xs font-bold hover:bg-[#2E7D32] cursor-pointer"
          >
            Xem tất cả {allItems.length} câu
          </button>
        </div>
      ) : (
        /* Main Fill-in-the-Blank Card */
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
          {/* Card Top Bar */}
          <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-700/80 flex items-center justify-between gap-2">
            <span className="font-cn text-xs font-bold text-slate-600 dark:text-slate-300 truncate">
              {current.grammarTitleCn}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleToggleSaveCurrent}
                aria-pressed={isCurrentSaved}
                aria-label={isCurrentSaved ? 'Bỏ lưu câu này' : 'Lưu câu này'}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                  isCurrentSaved
                    ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-[#B45309] dark:text-amber-300'
                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400'
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${isCurrentSaved ? 'fill-current' : ''}`}
                />
                <span>{isCurrentSaved ? 'Đã lưu' : 'Lưu'}</span>
              </button>

              <button
                type="button"
                onClick={() => speakChinese(current.fullSentenceCn, localRate)}
                aria-label="Nghe câu hoàn chỉnh"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#FF8F00] text-white hover:bg-[#E65100] cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center Cloze Sentence & Controls */}
          <div className="px-5 sm:px-8 py-7 text-center space-y-5">
            {/* Sentence with Blank Slot */}
            <div className="flex flex-wrap items-end justify-center gap-x-1 gap-y-2 leading-relaxed">
              {current.before && (
                <InteractiveChineseText
                  text={current.before}
                  dict={dict}
                  vocabSet={vocabSet}
                  pinyinMode={localPinyinMode}
                  textSizeClass="text-2xl sm:text-3xl font-extrabold"
                  baseColorClass="text-slate-900 dark:text-slate-50"
                  onWordClick={onWordClick}
                />
              )}

              <span
                className={`inline-flex items-center justify-center min-w-[96px] sm:min-w-[120px] px-3 py-0.5 mx-1 border-b-2 font-cn text-2xl sm:text-3xl font-black transition-colors ${
                  checkedStatus === 'correct'
                    ? 'border-[#2E7D32] text-[#2E7D32] dark:text-emerald-400 bg-[#E8F5E9]/70 dark:bg-emerald-950/50 rounded-t-lg'
                    : checkedStatus === 'wrong'
                      ? 'border-[#D32F2F] text-[#D32F2F] dark:text-red-400 bg-red-50/80 dark:bg-red-950/40 rounded-t-lg'
                      : 'border-slate-400 dark:border-slate-500 text-slate-400 dark:text-slate-500'
                }`}
              >
                {checkedStatus !== 'idle'
                  ? current.answer
                  : inputVal.trim() || '______'}
              </span>

              {current.after && (
                <InteractiveChineseText
                  text={current.after}
                  dict={dict}
                  vocabSet={vocabSet}
                  pinyinMode={localPinyinMode}
                  textSizeClass="text-2xl sm:text-3xl font-extrabold"
                  baseColorClass="text-slate-900 dark:text-slate-50"
                  onWordClick={onWordClick}
                />
              )}
            </div>

            {/* Vietnamese Meaning Hint with Eye Toggle + Xem định nghĩa Button */}
            <div className="flex items-center justify-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={() => setShowMeaningHint((v) => !v)}
                aria-pressed={showMeaningHint}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer"
              >
                {showMeaningHint ? (
                  <Eye className="w-4 h-4 text-[#559E2D] shrink-0" />
                ) : (
                  <EyeOff className="w-4 h-4 text-slate-400 shrink-0" />
                )}
                <span>
                  {showMeaningHint ? `(${current.sentenceVn})` : 'Hiện gợi ý nghĩa tiếng Việt'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowDefinition((v) => !v)}
                aria-pressed={showDefinition}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  showDefinition
                    ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                    : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>Xem định nghĩa</span>
              </button>
            </div>

            {/* Collapsible Grammar Formula & Word Definition Panel */}
            {showDefinition && (
              <div className="max-w-xl mx-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-4 text-left space-y-2 text-xs">
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <p className="font-cn text-sm font-extrabold text-[#D32F2F] dark:text-red-400">
                    {current.grammarTitleCn}
                  </p>
                  <span className="font-bold text-slate-700 dark:text-slate-200">
                    {current.grammarTitleVn}
                  </span>
                </div>
                {current.formulaSummary && (
                  <p className="rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 font-cn font-bold text-slate-800 dark:text-slate-100">
                    Công thức: {current.formulaSummary}
                  </p>
                )}
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {current.explanationVn}
                </p>
                {(current.answerPos || current.answerMeaning) && (
                  <p className="pt-1 border-t border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
                    Từ loại gợi ý:{' '}
                    <span className="font-bold text-[#2E7D32] dark:text-emerald-300">
                      {current.answerPos ? formatPartOfSpeech(current.answerPos) : 'Từ trọng tâm'}
                    </span>
                    {current.answerMeaning ? ` · Nghĩa: ${current.answerMeaning}` : ''}
                  </p>
                )}
              </div>
            )}

            {/* Input Box + Mic Button + Primary Check Button */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (checkedStatus !== 'idle') {
                  handleNext();
                } else {
                  handleCheck();
                }
              }}
              className="max-w-lg mx-auto space-y-3"
            >
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={inputVal}
                  onChange={(e) => {
                    setInputVal(e.target.value);
                    if (checkedStatus !== 'idle') setCheckedStatus('idle');
                  }}
                  placeholder="Nhập từ..."
                  aria-label="Nhập từ điền vào chỗ trống"
                  className="w-full rounded-2xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 pl-4 pr-12 py-3.5 font-cn text-base font-bold text-slate-900 dark:text-slate-100 placeholder:font-vn placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-[#559E2D]"
                />
                <button
                  type="button"
                  onClick={handleToggleMic}
                  aria-label={isListening ? 'Dừng nói điền từ' : 'Nói tiếng Trung để điền từ'}
                  title="Nói tiếng Trung để điền vào chỗ trống"
                  className={`absolute right-2 w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                    isListening
                      ? 'bg-[#D32F2F] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-[#E8F5E9] hover:text-[#2E7D32]'
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              </div>

              {micError && (
                <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                  {micError}
                </p>
              )}

              <button
                type="submit"
                disabled={checkedStatus === 'idle' && !inputVal.trim()}
                className="w-full min-h-[46px] rounded-2xl bg-[#559E2D] text-white text-sm font-extrabold hover:bg-[#2E7D32] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {checkedStatus !== 'idle' ? 'Câu tiếp theo →' : 'Kiểm tra'}
              </button>
            </form>

            {/* Instant Grading & Short Explanation */}
            {checkedStatus !== 'idle' && (
              <div
                className={`max-w-lg mx-auto rounded-xl border p-3.5 text-left space-y-1.5 text-xs ${
                  checkedStatus === 'correct'
                    ? 'bg-[#F1F8E9] dark:bg-emerald-950/40 border-[#8CC63F]/70 dark:border-emerald-700'
                    : 'bg-red-50/90 dark:bg-red-950/30 border-red-300 dark:border-red-800/70'
                }`}
              >
                <div className="flex items-center gap-1.5 font-extrabold">
                  {checkedStatus === 'correct' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#2E7D32] dark:text-emerald-400" />
                      <span className="text-[#2E7D32] dark:text-emerald-300">
                        Chính xác! Đáp án: <span className="font-cn text-sm">{current.answer}</span>
                        {current.answerPinyin && (
                          <span className="ml-1.5">
                            (<TonePinyin pinyin={current.answerPinyin} colored={true} />)
                          </span>
                        )}
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-[#D32F2F] dark:text-red-400" />
                      <span className="text-[#D32F2F] dark:text-red-300">
                        Chưa chính xác · Đáp án đúng:{' '}
                        <span className="font-cn text-sm">{current.answer}</span>
                        {current.answerPinyin && (
                          <span className="ml-1.5">
                            (<TonePinyin pinyin={current.answerPinyin} colored={true} />)
                          </span>
                        )}
                      </span>
                    </>
                  )}
                </div>

                {current.sentencePinyin && (
                  <p className="font-semibold">
                    <TonePinyin pinyin={current.sentencePinyin} colored={true} />
                  </p>
                )}

                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                  {current.explanationVn}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Footer: Skip & Question Counter */}
      {current && (
        <div className="flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={handleNext}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-[#559E2D] cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5" />
            <span>Bỏ qua</span>
          </button>

          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
            Câu hỏi: {idx + 1} / {activeDeck.length}
          </span>
        </div>
      )}
    </div>
  );
}
