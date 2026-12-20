import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  History,
  Languages,
  Lightbulb,
  Play,
  RotateCcw,
  Settings,
  Square,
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
  buildReadingClozePassage,
  checkDictationAnswer,
  shuffleArray,
} from '../../utils/flashcardEngine';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';
import { TonePinyin } from '../shared/TonePinyin';
import { MorphingTabIndicator } from '../shared/MorphingTabIndicator';

interface ReadingCompModeProps {
  lesson: LessonData;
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
  onExit: () => void;
}

type DisplayFilterMode = 'both' | 'cloze' | 'mc';

interface ReadingHistoryEntry {
  id: string;
  passageLabel: string;
  clozeCorrect: number;
  clozeTotal: number;
  mcCorrect: number;
  mcTotal: number;
  timestamp: string;
}

export function ReadingCompMode({
  lesson,
  dict,
  vocabSet,
  pinyinMode,
  showTranslation,
  speechRate,
  onWordClick,
  onExit,
}: ReadingCompModeProps) {
  const [textIdx, setTextIdx] = useState(0);
  const [displayMode, setDisplayMode] = useState<DisplayFilterMode>('both');
  const [showWordBank, setShowWordBank] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [localPinyinMode, setLocalPinyinMode] = useState<PinyinDisplayMode>(pinyinMode);
  const [localRate, setLocalRate] = useState<0.75 | 1 | 1.25>(
    speechRate === 0.75 || speechRate === 1.25 ? speechRate : 1
  );

  // Per-passage interactive answers
  const [blankInputs, setBlankInputs] = useState<Record<string, string>>({});
  const [choiceAnswers, setChoiceAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [checked, setChecked] = useState(false);
  const [activeBlankId, setActiveBlankId] = useState<string | null>(null);

  // Per-sentence toggles
  const [translatedLines, setTranslatedLines] = useState<Record<string, boolean>>({});
  const [hintLines, setHintLines] = useState<Record<string, boolean>>({});

  // Progress & history
  const [completedPassages, setCompletedPassages] = useState<Set<number>>(new Set());
  const [history, setHistory] = useState<ReadingHistoryEntry[]>([]);

  // Full passage sequential TTS playback
  const [isPlayingFull, setIsPlayingFull] = useState(false);
  const [playingLineIdx, setPlayingLineIdx] = useState<number>(-1);
  const playSessionRef = useRef(0);
  const speedGroupRef = useRef<HTMLDivElement | null>(null);

  const totalTexts = lesson.texts.length;
  const safeTextIdx = totalTexts > 0 ? textIdx % totalTexts : 0;

  const passage = useMemo(
    () => buildReadingClozePassage(lesson, safeTextIdx, dict),
    [lesson, safeTextIdx, dict]
  );

  const shuffledWordBank = useMemo(() => {
    if (!passage) return [];
    // Deterministic-feeling shuffle per passage load
    return shuffleArray(passage.wordBank);
  }, [passage]);

  // Reset when lesson changes
  useEffect(() => {
    playSessionRef.current += 1;
    stopSpeaking();
    setIsPlayingFull(false);
    setPlayingLineIdx(-1);
    setTextIdx(0);
    setCompletedPassages(new Set());
  }, [lesson.id]);

  // Reset per-passage state when switching textIdx
  useEffect(() => {
    playSessionRef.current += 1;
    stopSpeaking();
    setIsPlayingFull(false);
    setPlayingLineIdx(-1);
    setBlankInputs({});
    setChoiceAnswers({});
    setChecked(false);
    setActiveBlankId(null);
    setHintLines({});
    if (showTranslation && passage) {
      const initial: Record<string, boolean> = {};
      passage.lines.forEach((l) => {
        initial[l.id] = true;
      });
      setTranslatedLines(initial);
    } else {
      setTranslatedLines({});
    }
    return () => {
      playSessionRef.current += 1;
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeTextIdx, lesson.id]);

  if (!passage) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 text-center space-y-3">
        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
          Bài học hiện tại chưa có bài khóa đọc / nghe hiểu.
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

  const allBlanks = passage.lines.flatMap((line) =>
    line.segments.filter(
      (s): s is Required<Pick<typeof s, 'blankId' | 'answer' | 'pinyin' | 'meaningHint'>> & { type: 'blank' } =>
        s.type === 'blank' && Boolean(s.blankId && s.answer)
    )
  );

  const showCloze = displayMode === 'both' || displayMode === 'cloze';
  const showMc = displayMode === 'both' || displayMode === 'mc';

  const unfilledBlanksCount = showCloze
    ? allBlanks.filter((b) => !(blankInputs[b.blankId] ?? '').trim()).length
    : 0;
  const unansweredMcCount = showMc
    ? passage.questions.filter((q) => !choiceAnswers[q.id]).length
    : 0;

  const isBlankCorrect = (blankId: string, answer: string, pinyin: string) =>
    checkDictationAnswer(blankInputs[blankId] ?? '', answer, pinyin);

  const clozeCorrectCount = allBlanks.filter((b) =>
    isBlankCorrect(b.blankId, b.answer, b.pinyin)
  ).length;
  const mcCorrectCount = passage.questions.filter(
    (q) => choiceAnswers[q.id] === q.correctKey
  ).length;

  const handleTogglePlayFull = () => {
    if (isPlayingFull) {
      playSessionRef.current += 1;
      stopSpeaking();
      setIsPlayingFull(false);
      setPlayingLineIdx(-1);
      return;
    }

    const session = ++playSessionRef.current;
    setIsPlayingFull(true);

    const playNext = (lineIdx: number) => {
      if (playSessionRef.current !== session) return;
      if (lineIdx >= passage.lines.length) {
        setIsPlayingFull(false);
        setPlayingLineIdx(-1);
        return;
      }
      setPlayingLineIdx(lineIdx);
      speakChinese(passage.lines[lineIdx].cn, localRate, () => {
        if (playSessionRef.current !== session) return;
        window.setTimeout(() => playNext(lineIdx + 1), 220);
      });
    };

    playNext(0);
  };

  const handleSpeakLine = (cn: string, lineIdx: number) => {
    playSessionRef.current += 1;
    setIsPlayingFull(false);
    setPlayingLineIdx(lineIdx);
    speakChinese(cn, localRate, () => {
      setPlayingLineIdx((curr) => (curr === lineIdx ? -1 : curr));
    });
  };

  const handleCheckAnswers = () => {
    setChecked(true);
    setCompletedPassages((prev) => new Set(prev).add(safeTextIdx));
    setHistory((prev) => [
      {
        id: `${Date.now()}-${safeTextIdx}`,
        passageLabel: `${passage.titleCn} (${safeTextIdx + 1}/${totalTexts})`,
        clozeCorrect: showCloze ? clozeCorrectCount : 0,
        clozeTotal: showCloze ? allBlanks.length : 0,
        mcCorrect: showMc ? mcCorrectCount : 0,
        mcTotal: showMc ? passage.questions.length : 0,
        timestamp: new Date().toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
      ...prev,
    ]);
  };

  const handleResetPassage = () => {
    setBlankInputs({});
    setChoiceAnswers({});
    setChecked(false);
  };

  const handleNextPassage = () => {
    playSessionRef.current += 1;
    stopSpeaking();
    setTextIdx((prev) => (prev + 1) % totalTexts);
  };

  const handlePickWordFromBank = (hanzi: string) => {
    if (checked) return;
    // Fill focused blank, or first empty blank
    const targetId =
      activeBlankId && allBlanks.some((b) => b.blankId === activeBlankId)
        ? activeBlankId
        : allBlanks.find((b) => !(blankInputs[b.blankId] ?? '').trim())?.blankId;
    if (!targetId) return;
    setBlankInputs((prev) => ({ ...prev, [targetId]: hanzi }));
    // Move focus pointer to next empty blank
    const nextEmpty = allBlanks.find(
      (b) => b.blankId !== targetId && !(blankInputs[b.blankId] ?? '').trim()
    );
    setActiveBlankId(nextEmpty?.blankId ?? null);
  };

  const audioProgressPct =
    isPlayingFull && passage.lines.length > 0
      ? Math.round(((Math.max(0, playingLineIdx) + 1) / passage.lines.length) * 100)
      : 0;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Focused Mode Header */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              playSessionRef.current += 1;
              stopSpeaking();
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

            {showSettings && (
              <div className="absolute right-0 top-11 z-30 w-64 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-3.5 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-800 dark:text-slate-100">
                    Cài đặt Đọc / Nghe hiểu
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    aria-label="Đóng cài đặt Đọc hiểu"
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Hiển thị Pinyin trong bài đọc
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
                    Chọn nhanh bài khóa
                  </span>
                  <div className="grid grid-cols-4 gap-1">
                    {lesson.texts.map((t, i) => (
                      <button
                        key={t.index}
                        type="button"
                        onClick={() => {
                          setTextIdx(i);
                          setShowSettings(false);
                        }}
                        className={`py-1.5 rounded-lg font-bold tabular-nums cursor-pointer ${
                          i === safeTextIdx
                            ? 'bg-[#559E2D] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Bài {i + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Segmented Progress Bar + Passage Counter */}
        <div className="flex items-center gap-3">
          <div
            className="flex-1 grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(${Math.max(1, totalTexts)}, minmax(0, 1fr))` }}
            aria-label={`Tiến độ bài đọc ${safeTextIdx + 1}/${totalTexts}`}
          >
            {lesson.texts.map((t, i) => {
              const isDone = completedPassages.has(i);
              const isCurr = i === safeTextIdx;
              return (
                <button
                  key={t.index}
                  type="button"
                  onClick={() => setTextIdx(i)}
                  aria-label={`Chuyển sang Bài đọc ${i + 1}`}
                  className={`h-2.5 rounded-full transition-colors cursor-pointer ${
                    isCurr
                      ? 'bg-[#FF8F00]'
                      : isDone
                        ? 'bg-[#559E2D]'
                        : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'
                  }`}
                />
              );
            })}
          </div>
          <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200 whitespace-nowrap tabular-nums">
            Bài đọc: {safeTextIdx + 1} / {totalTexts}
          </span>
        </div>
      </div>

      {/* History Drawer */}
      {showHistory && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
              Lịch sử chấm điểm Đọc / Nghe hiểu ({history.length})
            </h3>
            <button
              type="button"
              onClick={() => setShowHistory(false)}
              aria-label="Đóng lịch sử"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Chưa có lượt nộp bài nào trong phiên này.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-48 overflow-y-auto slide-scroll">
              {history.map((h) => (
                <div
                  key={h.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-bold text-slate-800 dark:text-slate-100 font-cn">
                    {h.passageLabel}
                  </span>
                  <div className="flex items-center gap-2.5 tabular-nums text-slate-600 dark:text-slate-300">
                    {h.clozeTotal > 0 && (
                      <span>
                        Đục lỗ: <strong className="text-[#2E7D32] dark:text-emerald-400">{h.clozeCorrect}/{h.clozeTotal}</strong>
                      </span>
                    )}
                    {h.mcTotal > 0 && (
                      <span>
                        Trắc nghiệm: <strong className="text-[#2E7D32] dark:text-emerald-400">{h.mcCorrect}/{h.mcTotal}</strong>
                      </span>
                    )}
                    <span className="text-slate-400">{h.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Top Full-Passage Audio Player Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 flex items-center gap-3 flex-wrap shadow-2xs">
        <button
          type="button"
          onClick={handleTogglePlayFull}
          className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer shrink-0 ${
            isPlayingFull
              ? 'bg-[#D32F2F] text-white hover:bg-red-700'
              : 'bg-[#559E2D] text-white hover:bg-[#2E7D32]'
          }`}
        >
          {isPlayingFull ? (
            <>
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Dừng phát</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Nghe bài đọc</span>
            </>
          )}
        </button>

        {/* Progress Bar */}
        <div className="flex-1 min-w-[140px] space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
            <span className="truncate font-cn font-bold text-slate-700 dark:text-slate-200">
              {passage.titleCn} · {passage.subtitleCn}
            </span>
            <span>
              {isPlayingFull && playingLineIdx >= 0
                ? `Câu ${playingLineIdx + 1}/${passage.lines.length}`
                : `${passage.lines.length} câu`}
            </span>
          </div>
          <div className="liquid-progress-track w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className="h-full bg-[#FF8F00] ios-progress-fill rounded-full"
              style={{ width: `${audioProgressPct}%` }}
            />
          </div>
        </div>

        {/* Speed Selector: 0.75x / 1x / 1.25x — Morphing Segmented Control */}
        <div
          ref={speedGroupRef}
          role="group"
          aria-label="Tốc độ đọc bài khóa"
          className="relative inline-flex items-center rounded-xl bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 p-1 shrink-0"
        >
          <MorphingTabIndicator
            containerRef={speedGroupRef}
            activeKey={localRate}
            className="bg-[#FF8F00]"
          />
          {([0.75, 1, 1.25] as const).map((rate) => (
            <button
              key={rate}
              type="button"
              data-tab-active={localRate === rate ? 'true' : 'false'}
              onClick={() => setLocalRate(rate)}
              className={`ios-no-press relative z-10 px-2.5 py-1 rounded-lg text-[11px] font-extrabold tabular-nums transition-colors duration-200 cursor-pointer ${
                localRate === rate
                  ? 'text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {rate}x
            </button>
          ))}
        </div>
      </div>

      {/* Sub-Toolbar: Mode Dropdown (Left) + Word Bank Button (Right) */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <label
            htmlFor="reading-mode-select"
            className="text-xs font-bold text-slate-500 dark:text-slate-400"
          >
            Chế độ:
          </label>
          <select
            id="reading-mode-select"
            value={displayMode}
            onChange={(e) => setDisplayMode(e.target.value as DisplayFilterMode)}
            className="min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#559E2D] cursor-pointer"
          >
            <option value="both">Cả hai (Đục lỗ + Trắc nghiệm)</option>
            <option value="cloze">Chỉ đục lỗ</option>
            <option value="mc">Chỉ trắc nghiệm</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowWordBank((v) => !v)}
          aria-expanded={showWordBank}
          className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-extrabold transition-colors cursor-pointer ${
            showWordBank
              ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-[#B45309] dark:text-amber-300'
              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400'
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
          <span>Ngân hàng từ ({shuffledWordBank.length})</span>
        </button>
      </div>

      {/* Expandable Word Bank Panel */}
      {showWordBank && (
        <div className="rounded-2xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/25 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-[#B45309] dark:text-amber-300">
              Ngân hàng từ bị đục lỗ (bấm vào từ để điền nhanh vào ô trống đang chọn)
            </p>
            <button
              type="button"
              onClick={() => setShowWordBank(false)}
              aria-label="Đóng ngân hàng từ"
              className="p-1 rounded-lg text-amber-700/70 dark:text-amber-300/70 hover:text-amber-900 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {shuffledWordBank.map((wb) => {
              const alreadyUsed = Object.values(blankInputs).some(
                (v) => v.trim() === wb.hanzi
              );
              return (
                <button
                  key={wb.blankId}
                  type="button"
                  onClick={() => handlePickWordFromBank(wb.hanzi)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    alreadyUsed
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-[#2E7D32] dark:text-emerald-300 opacity-75'
                      : 'bg-white dark:bg-slate-800 border-amber-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-[#559E2D]'
                  }`}
                >
                  <span className="font-cn text-sm font-extrabold">{wb.hanzi}</span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {wb.pinyin}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Checked Score Banner */}
      {checked && (
        <div className="rounded-2xl border border-[#559E2D] bg-[#F1F8E9] dark:bg-emerald-950/45 px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="space-y-0.5 text-xs">
            <p className="text-sm font-extrabold text-[#2E7D32] dark:text-emerald-300">
              Kết quả chấm điểm · {passage.titleCn}
            </p>
            <p className="text-slate-700 dark:text-slate-200 tabular-nums">
              {showCloze && (
                <span>
                  Đục lỗ: <strong>{clozeCorrectCount}/{allBlanks.length}</strong>
                </span>
              )}
              {showCloze && showMc && <span className="mx-2">·</span>}
              {showMc && (
                <span>
                  Trắc nghiệm: <strong>{mcCorrectCount}/{passage.questions.length}</strong>
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetPassage}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Làm lại bài này</span>
          </button>
        </div>
      )}

      {/* PART 1: Cloze Reading Passage Card */}
      {showCloze && (
        <section
          aria-label="Phần 1: Đoạn văn đục lỗ"
          className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-2xs overflow-hidden"
        >
          <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-700/80 flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-50">
                Phần 1 · Đoạn văn đục lỗ ({passage.titleCn})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {passage.subtitleVn} · Nhấn vào chữ Hán gạch chấm để tra từ.
              </p>
            </div>
            <span className="text-xs font-bold text-[#2E7D32] dark:text-emerald-400 tabular-nums">
              {allBlanks.length} ô trống
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-700/70">
            {passage.lines.map((line, lIdx) => {
              const isReadingThis = playingLineIdx === lIdx;
              const isVnShown = Boolean(translatedLines[line.id]);
              const isHintShown = Boolean(hintLines[line.id]);
              const lineBlanks = line.segments.filter(
                (s): s is Required<Pick<typeof s, 'blankId' | 'answer' | 'pinyin' | 'meaningHint'>> & { type: 'blank'; pos?: string } =>
                  s.type === 'blank' && Boolean(s.blankId && s.answer)
              );

              return (
                <div
                  key={line.id}
                  className={`px-5 py-4 space-y-2 transition-colors ${
                    isReadingThis
                      ? 'bg-[#F7FBF4] dark:bg-emerald-950/30'
                      : 'bg-transparent'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0 leading-loose flex flex-wrap items-baseline gap-x-1 gap-y-2">
                      {line.speaker && (
                        <span
                          className={`font-cn text-sm font-extrabold mr-1 shrink-0 ${
                            line.speakerColor === 'red'
                              ? 'text-[#D32F2F] dark:text-red-400'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {line.speaker}:
                        </span>
                      )}

                      {line.segments.map((seg, sIdx) => {
                        if (seg.type === 'text' && seg.text) {
                          return (
                            <span
                              key={`${line.id}-t-${sIdx}`}
                              className="inline-flex flex-wrap items-end underline decoration-dotted decoration-slate-300 dark:decoration-slate-600 underline-offset-4"
                            >
                              <InteractiveChineseText
                                text={seg.text}
                                dict={dict}
                                vocabSet={vocabSet}
                                pinyinMode={localPinyinMode}
                                textSizeClass="text-lg sm:text-xl font-bold"
                                baseColorClass="text-slate-900 dark:text-slate-50"
                                onWordClick={onWordClick}
                              />
                            </span>
                          );
                        }

                        if (seg.type === 'blank' && seg.blankId && seg.answer) {
                          const val = blankInputs[seg.blankId] ?? '';
                          const ok = checked
                            ? isBlankCorrect(seg.blankId, seg.answer, seg.pinyin ?? '')
                            : null;
                          const isFocused = activeBlankId === seg.blankId;

                          return (
                            <span
                              key={seg.blankId}
                              className="inline-flex flex-col items-center mx-1 align-middle"
                            >
                              <input
                                type="text"
                                value={val}
                                disabled={checked}
                                onFocus={() => setActiveBlankId(seg.blankId!)}
                                onChange={(e) =>
                                  setBlankInputs((prev) => ({
                                    ...prev,
                                    [seg.blankId!]: e.target.value,
                                  }))
                                }
                                placeholder={`[ ${seg.meaningHint} ]`}
                                aria-label={`Điền từ nghĩa là ${seg.meaningHint}`}
                                className={`w-36 sm:w-40 px-2.5 py-1 rounded-lg border-2 font-cn text-base font-extrabold text-center transition-colors placeholder:font-vn placeholder:text-xs placeholder:font-semibold focus:outline-none ${
                                  ok === true
                                    ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#2E7D32] text-[#2E7D32] dark:text-emerald-300'
                                    : ok === false
                                      ? 'bg-red-50 dark:bg-red-950/50 border-[#D32F2F] text-[#D32F2F] dark:text-red-300'
                                      : isFocused
                                        ? 'bg-white dark:bg-slate-900 border-[#559E2D] text-slate-900 dark:text-slate-50'
                                        : 'bg-slate-50 dark:bg-slate-900/70 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-50 hover:border-[#559E2D]'
                                }`}
                              />
                              {ok === false && (
                                <span className="text-[11px] font-bold text-[#2E7D32] dark:text-emerald-400 mt-0.5 leading-tight">
                                  Đúng: <span className="font-cn text-xs">{seg.answer}</span> ({seg.pinyin})
                                </span>
                              )}
                            </span>
                          );
                        }

                        return null;
                      })}
                    </div>

                    {/* 3 Compact Per-Sentence Action Buttons: 文A, 🔊, 💡 */}
                    <div className="flex items-center gap-1 shrink-0 pt-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          setTranslatedLines((prev) => ({
                            ...prev,
                            [line.id]: !prev[line.id],
                          }))
                        }
                        aria-pressed={isVnShown}
                        aria-label={`Dịch tiếng Việt câu ${lIdx + 1}`}
                        title="Dịch câu này"
                        className={`h-7 px-2 rounded-lg border text-[11px] font-extrabold transition-colors cursor-pointer inline-flex items-center gap-0.5 ${
                          isVnShown
                            ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                            : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#559E2D]'
                        }`}
                      >
                        <Languages className="w-3 h-3" />
                        <span>文A</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSpeakLine(line.cn, lIdx)}
                        aria-label={`Nghe câu ${lIdx + 1}`}
                        title="Nghe riêng câu này"
                        className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-900/30 flex items-center justify-center cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setHintLines((prev) => ({
                            ...prev,
                            [line.id]: !prev[line.id],
                          }))
                        }
                        aria-pressed={isHintShown}
                        aria-label={`Gợi ý từ cần điền cho câu ${lIdx + 1}`}
                        title="Gợi ý Pinyin & từ loại"
                        className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                          isHintShown
                            ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-amber-600 dark:text-amber-300'
                            : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-amber-400 hover:text-amber-600'
                        }`}
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Per-Sentence Translation */}
                  {isVnShown && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 rounded-lg px-3 py-1.5 border border-slate-100 dark:border-slate-700/70">
                      {line.vn}
                    </p>
                  )}

                  {/* Per-Sentence Blank Hint */}
                  {isHintShown && lineBlanks.length > 0 && (
                    <div className="text-xs bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 rounded-lg px-3 py-1.5 text-amber-900 dark:text-amber-200 flex flex-wrap gap-x-3 gap-y-1">
                      {lineBlanks.map((b, bi) => (
                        <span key={b.blankId}>
                          Ô {bi + 1}:{' '}
                          <strong className="font-semibold">
                            <TonePinyin pinyin={b.pinyin} colored={true} />
                          </strong>
                          {b.pos ? ` (${formatPartOfSpeech(b.pos)})` : ''} · chữ đầu:{' '}
                          <span className="font-cn font-bold">{b.answer.slice(0, 1)}…</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* PART 2: Multiple-Choice Comprehension Questions (1., 2., 3. with A, B, C, D) */}
      {showMc && passage.questions.length > 0 && (
        <section
          aria-label="Phần 2: Câu hỏi trắc nghiệm đọc hiểu"
          className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 space-y-5 shadow-2xs"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-700/80">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-50">
              Phần 2 · Câu hỏi trắc nghiệm đọc hiểu
            </h2>
            <span className="text-xs font-bold text-[#2E7D32] dark:text-emerald-400 tabular-nums">
              {passage.questions.length} câu hỏi
            </span>
          </div>

          <div className="space-y-5">
            {passage.questions.map((q, qi) => {
              const picked = choiceAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="space-y-2.5 pb-4 border-b last:border-b-0 last:pb-0 border-slate-100 dark:border-slate-700/80"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="font-cn text-base font-extrabold text-slate-900 dark:text-slate-50">
                        {qi + 1}. {q.questionCn}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {q.questionVn}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakChinese(q.questionCn, localRate)}
                      aria-label={`Nghe câu hỏi ${qi + 1}`}
                      className="p-1.5 rounded-lg text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-900/30 shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => {
                      const isSel = picked === opt.key;
                      const isRight = opt.key === q.correctKey;

                      let cls =
                        'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-[#559E2D]';
                      if (checked) {
                        if (isRight) {
                          cls =
                            'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#2E7D32] text-[#2E7D32] dark:text-emerald-300';
                        } else if (isSel) {
                          cls =
                            'bg-red-50 dark:bg-red-950/50 border-[#D32F2F] text-[#D32F2F] dark:text-red-300';
                        }
                      } else if (isSel) {
                        cls =
                          'bg-[#E8F5E9] dark:bg-emerald-950/50 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300 ring-1 ring-[#559E2D]/40';
                      }

                      return (
                        <button
                          key={opt.key}
                          type="button"
                          disabled={checked}
                          onClick={() =>
                            setChoiceAnswers((prev) => ({
                              ...prev,
                              [q.id]: opt.key,
                            }))
                          }
                          className={`min-h-[52px] px-3.5 py-2.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span className="w-6 h-6 rounded-lg bg-white dark:bg-slate-800 border border-current/25 flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5">
                              {opt.key}
                            </span>
                            <div className="min-w-0">
                              <p className="font-cn text-sm font-bold leading-snug">
                                {opt.cn}
                              </p>
                              <p className="text-[11px] opacity-80 leading-snug mt-0.5">
                                {opt.vn}
                              </p>
                            </div>
                          </div>
                          {checked && isRight && (
                            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#2E7D32] dark:text-emerald-400" />
                          )}
                          {checked && isSel && !isRight && (
                            <XCircle className="w-4 h-4 shrink-0 text-[#D32F2F] dark:text-red-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Bottom Action Footer: Check Answers + Remaining Stats + White "Bài tiếp theo" Button */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
              Còn <strong>{unfilledBlanksCount}</strong> ô chưa điền
              <span className="mx-1.5" aria-hidden="true">·</span>
              Còn <strong>{unansweredMcCount}</strong> câu hỏi chưa chọn đáp án
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={handleCheckAnswers}
              className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#559E2D] text-white text-sm font-extrabold hover:bg-[#2E7D32] transition-colors cursor-pointer"
            >
              <span>Kiểm tra đáp án</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleNextPassage}
              className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm font-extrabold hover:border-[#559E2D] hover:text-[#2E7D32] dark:hover:text-emerald-300 transition-colors cursor-pointer"
            >
              <span>Bài tiếp theo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
