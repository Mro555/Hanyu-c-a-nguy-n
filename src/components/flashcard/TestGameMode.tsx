import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Puzzle,
  RotateCcw,
  Shield,
  Timer,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { LessonData } from '../../types/lesson';
import {
  buildMatchPairs,
  buildMultipleChoiceOptions,
  FlashcardItem,
  MatchTile,
  shuffleArray,
} from '../../utils/flashcardEngine';
import { playGameSfx } from '../../utils/gameAudio';
import {
  computeStaggerDelayMs,
  scheduleWaterDropAction,
  SPRING_PRESETS,
} from '../../utils/liquidPhysics';
import { DesertRunGame } from './games/DesertRunGame';
import { GateSmashGame } from './games/GateSmashGame';

export type TestGameSubMode = 'test' | 'desert' | 'gate' | 'match';

interface TestGameModeProps {
  deck: FlashcardItem[];
  lesson: LessonData;
  speechRate: number;
  initialSubMode: TestGameSubMode;
  onChangeSubMode: (mode: TestGameSubMode) => void;
  onOpenSelectorModal: () => void;
  onWordStudied?: (card: FlashcardItem) => void;
  onWordWrong?: (card: FlashcardItem) => void;
  onWordCorrect?: (card: FlashcardItem) => void;
  onExit: () => void;
}

interface TestGameSelectorModalProps {
  open: boolean;
  selectedMode: TestGameSubMode;
  onSelectMode: (mode: TestGameSubMode) => void;
  onConfirm: () => void;
  onClose: () => void;
}

const MATCH_BEST_KEY = 'hsk3_match_best_ms_v1';

const FORMAT_OPTIONS: {
  id: TestGameSubMode;
  title: string;
  desc: string;
  isGame?: boolean;
  icon: typeof ClipboardCheck;
  iconClass: string;
}[] = [
  {
    id: 'test',
    title: 'Bài kiểm tra',
    desc: 'Trắc nghiệm từ vựng & 选词填空 chấm điểm % chi tiết',
    icon: ClipboardCheck,
    iconClass: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
  },
  {
    id: 'desert',
    title: 'Vượt Sa Mạc',
    desc: 'Chọn nhanh dưới đồng hồ đếm ngược để vượt chặng & tăng combo',
    isGame: true,
    icon: Compass,
    iconClass: 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300',
  },
  {
    id: 'gate',
    title: 'Húc Cổng',
    desc: 'Chọn đúng 1 trong 3 cánh cổng để húc vỡ qua màn (3 mạng tim)',
    isGame: true,
    icon: Shield,
    iconClass: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300',
  },
  {
    id: 'match',
    title: 'Ghép từ',
    desc: 'Ghép cặp Chữ Hán – Nghĩa tiếng Việt / Pinyin đua kỷ lục giây',
    isGame: true,
    icon: Puzzle,
    iconClass: 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300',
  },
];

/**
 * OpenQuiz-style "Chọn hình thức" modal displaying the 4 Test/Game modes + prominent "Tiếp tục" button.
 */
export function TestGameSelectorModal({
  open,
  selectedMode,
  onSelectMode,
  onConfirm,
  onClose,
}: TestGameSelectorModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="test-game-selector-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="test-game-selector-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.2 } }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: {
                type: 'spring',
                stiffness: SPRING_PRESETS.panelOpen.stiffness,
                damping: SPRING_PRESETS.panelOpen.damping,
                mass: SPRING_PRESETS.panelOpen.mass,
              },
            }}
            exit={{
              opacity: 0,
              scale: 0.96,
              y: 10,
              transition: {
                type: 'spring',
                stiffness: SPRING_PRESETS.panelClose.stiffness,
                damping: SPRING_PRESETS.panelClose.damping,
                mass: SPRING_PRESETS.panelClose.mass,
              },
            }}
            style={{ willChange: 'transform, opacity' }}
            className="ios-glass w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <div>
                <h2
                  id="test-game-selector-title"
                  className="text-lg font-extrabold text-slate-900 dark:text-slate-50"
                >
                  Chọn hình thức
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Chọn chế độ kiểm tra kiến thức hoặc mini-game phản xạ từ vựng
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng cửa sổ chọn hình thức"
                className="oppo-water-btn w-8 h-8 rounded-lg border text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 4 Option Cards (Staggered Spring Cascade) */}
            <div className="p-5 space-y-2.5">
              {FORMAT_OPTIONS.map((opt, idx) => {
                const Icon = opt.icon;
                const isActive = selectedMode === opt.id;
                const delaySec =
                  computeStaggerDelayMs(idx, 32, 160, FORMAT_OPTIONS.length) / 1000;
                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    initial={{ opacity: 0, y: 14, scale: 0.98 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      transition: {
                        type: 'spring',
                        stiffness: SPRING_PRESETS.panelItemOpen.stiffness,
                        damping: SPRING_PRESETS.panelItemOpen.damping,
                        mass: SPRING_PRESETS.panelItemOpen.mass,
                        delay: delaySec,
                      },
                    }}
                    exit={{
                      opacity: 0,
                      y: 8,
                      transition: {
                        type: 'spring',
                        stiffness: SPRING_PRESETS.panelItemClose.stiffness,
                        damping: SPRING_PRESETS.panelItemClose.damping,
                      },
                    }}
                    onClick={() => onSelectMode(opt.id)}
                    aria-pressed={isActive}
                    className={`ios-card-press w-full text-left rounded-xl border-2 p-3.5 flex items-center gap-3.5 cursor-pointer ${
                      isActive
                        ? 'bg-[#F1F8E9] dark:bg-emerald-950/45 border-[#559E2D] shadow-2xs'
                        : 'oppo-water-card hover:border-[#8CC63F]'
                    }`}
                  >
                    <span
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${opt.iconClass}`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-slate-900 dark:text-slate-50">
                          {opt.title}
                        </span>
                        {opt.isGame && (
                          <span className="text-[10px] font-black tracking-wider px-1.5 py-0.5 rounded bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300">
                            GAME
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {opt.desc}
                      </p>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'border-[#559E2D] bg-[#559E2D]'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {isActive && <span className="w-2 h-2 rounded-full bg-white" />}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* Footer with Prominent Continue Water-Drop Button */}
            <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
              <button
                type="button"
                onClick={() => scheduleWaterDropAction(onConfirm)}
                className="oppo-water-btn-green w-full min-h-[48px] rounded-xl border text-white text-sm font-extrabold transition-colors cursor-pointer"
              >
                Tiếp tục
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function TestGameMode({
  deck,
  lesson,
  speechRate,
  initialSubMode,
  onOpenSelectorModal,
  onWordStudied,
  onWordWrong,
  onWordCorrect,
  onExit,
}: TestGameModeProps) {
  const subMode = initialSubMode;

  // --- 1. TEST STATE ---
  const [testSeed, setTestSeed] = useState(0);
  const mcQuestions = useMemo(() => {
    const sample = shuffleArray(deck).slice(0, Math.min(8, deck.length));
    const meaningPool = deck.map((d) => d.meaning);
    return sample.map((card, i) => ({
      id: `mc-${i}-${card.hanzi}`,
      card,
      options: buildMultipleChoiceOptions(card.meaning, meaningPool, 4),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck, testSeed]);

  const fillQuestions = useMemo(
    () => lesson.fillBlankItems.slice(0, 6),
    [lesson.fillBlankItems]
  );

  const [mcAnswers, setMcAnswers] = useState<Record<string, string>>({});
  const [fbAnswers, setFbAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const resetTest = () => {
    setTestSeed((s) => s + 1);
    setMcAnswers({});
    setFbAnswers({});
    setSubmitted(false);
  };

  // --- 4. MATCH GAME STATE ---
  const [matchSeed, setMatchSeed] = useState(0);
  const tiles = useMemo(
    () => buildMatchPairs(deck, Math.min(6, deck.length)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deck, matchSeed]
  );
  const [matchedPairs, setMatchedPairs] = useState<Set<string>>(new Set());
  const [selectedTile, setSelectedTile] = useState<MatchTile | null>(null);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [bestMs, setBestMs] = useState<number | null>(() => {
    try {
      const raw = window.localStorage.getItem(MATCH_BEST_KEY);
      return raw ? Number(raw) : null;
    } catch {
      return null;
    }
  });

  const totalPairs = Math.floor(tiles.length / 2);
  const isMatchWon = totalPairs > 0 && matchedPairs.size === totalPairs;

  useEffect(() => {
    setMatchedPairs(new Set());
    setSelectedTile(null);
    setWrongIds([]);
    setElapsedMs(0);
    setStartedAt(null);
  }, [deck, matchSeed, subMode]);

  useEffect(() => {
    if (subMode !== 'match' || !startedAt || isMatchWon) return;
    const timer = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 100);
    return () => window.clearInterval(timer);
  }, [subMode, startedAt, isMatchWon]);

  useEffect(() => {
    if (isMatchWon && elapsedMs > 0) {
      playGameSfx('win');
      if (bestMs === null || elapsedMs < bestMs) {
        setBestMs(elapsedMs);
        try {
          window.localStorage.setItem(MATCH_BEST_KEY, String(elapsedMs));
        } catch {
          // ignore
        }
      }
    }
  }, [isMatchWon, elapsedMs, bestMs]);

  const handleTileClick = (tile: MatchTile) => {
    if (matchedPairs.has(tile.pairKey) || wrongIds.length > 0) return;
    if (!startedAt) setStartedAt(Date.now());

    if (!selectedTile) {
      setSelectedTile(tile);
      return;
    }
    if (selectedTile.id === tile.id) {
      setSelectedTile(null);
      return;
    }

    if (selectedTile.pairKey === tile.pairKey && selectedTile.kind !== tile.kind) {
      const nextMatched = new Set(matchedPairs).add(tile.pairKey);
      setMatchedPairs(nextMatched);
      setSelectedTile(null);
      playGameSfx('correct');
      const matchedCard = deck.find((c) => c.hanzi === tile.pairKey);
      if (matchedCard) onWordStudied?.(matchedCard);
      if (nextMatched.size === totalPairs && startedAt) {
        setElapsedMs(Date.now() - startedAt);
      }
    } else {
      playGameSfx('wrong');
      const bad = [selectedTile.id, tile.id];
      setWrongIds(bad);
      setSelectedTile(null);
      window.setTimeout(() => setWrongIds([]), 450);
    }
  };

  if (subMode === 'desert') {
    return (
      <DesertRunGame
        deck={deck}
        speechRate={speechRate}
        onChangeMode={onOpenSelectorModal}
        onExit={onExit}
      />
    );
  }

  if (subMode === 'gate') {
    return (
      <GateSmashGame
        deck={deck}
        speechRate={speechRate}
        onChangeMode={onOpenSelectorModal}
        onExit={onExit}
      />
    );
  }

  // Score calculation for Bài kiểm tra
  const totalTestItems = mcQuestions.length + fillQuestions.length;
  const correctMc = submitted
    ? mcQuestions.filter((q) => mcAnswers[q.id] === q.card.meaning).length
    : 0;
  const correctFb = submitted
    ? fillQuestions.filter((f) => fbAnswers[f.id] === f.answer).length
    : 0;
  const correctTestItems = correctMc + correctFb;
  const testPct =
    totalTestItems > 0 ? Math.round((correctTestItems / totalTestItems) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Focused Top Bar */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại</span>
          </button>

          <button
            type="button"
            onClick={onOpenSelectorModal}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#E8F5E9] dark:bg-emerald-950/60 border border-[#8CC63F]/60 dark:border-emerald-700/60 text-xs font-extrabold text-[#2E7D32] dark:text-emerald-300 hover:bg-[#DCECD3] dark:hover:bg-emerald-900/60 cursor-pointer"
          >
            Chọn hình thức khác
          </button>
        </div>

        {subMode === 'match' && (
          <div className="flex items-center gap-3 text-xs font-extrabold tabular-nums">
            <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-200">
              <Timer className="w-4 h-4 text-[#FF8F00]" />
              {(elapsedMs / 1000).toFixed(1)}s
            </span>
            {bestMs !== null && (
              <span className="inline-flex items-center gap-1 text-[#2E7D32] dark:text-emerald-300">
                <Trophy className="w-4 h-4" />
                Kỷ lục: {(bestMs / 1000).toFixed(1)}s
              </span>
            )}
            <button
              type="button"
              onClick={() => setMatchSeed((s) => s + 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Chơi lại</span>
            </button>
          </div>
        )}
      </div>

      {/* MODE 1: BÀI KIỂM TRA */}
      {subMode === 'test' && (
        <div className="space-y-4">
          {submitted && (
            <div className="rounded-2xl border-2 border-[#559E2D] bg-[#F1F8E9] dark:bg-emerald-950/45 p-5 space-y-3">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <p className="text-lg font-black text-[#2E7D32] dark:text-emerald-300 tabular-nums">
                    Điểm kiểm tra: {testPct}% ({correctTestItems} / {totalTestItems} câu đúng)
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
                    Trắc nghiệm từ vựng: {correctMc}/{mcQuestions.length} · Điền từ 选词填空: {correctFb}/{fillQuestions.length}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetTest}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#559E2D] text-white text-xs font-extrabold hover:bg-[#2E7D32] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Tạo đề kiểm tra mới</span>
                </button>
              </div>

              {/* Compact Summary Table */}
              <div className="overflow-x-auto rounded-xl border border-emerald-200/80 dark:border-emerald-800/60 bg-white dark:bg-slate-900/70">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                      <th className="px-3 py-2 font-bold">Câu</th>
                      <th className="px-3 py-2 font-bold">Bạn chọn</th>
                      <th className="px-3 py-2 font-bold">Đáp án chuẩn</th>
                      <th className="px-3 py-2 font-bold text-right">Kết quả</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {mcQuestions.map((q, qi) => {
                      const picked = mcAnswers[q.id] ?? '—';
                      const ok = picked === q.card.meaning;
                      return (
                        <tr key={q.id}>
                          <td className="px-3 py-1.5 font-cn font-bold text-slate-900 dark:text-slate-100">
                            {qi + 1}. {q.card.hanzi}
                          </td>
                          <td className="px-3 py-1.5 text-slate-600 dark:text-slate-300">
                            {picked}
                          </td>
                          <td className="px-3 py-1.5 font-semibold text-slate-900 dark:text-slate-100">
                            {q.card.meaning}
                          </td>
                          <td className="px-3 py-1.5 text-right font-extrabold">
                            {ok ? (
                              <span className="text-[#2E7D32] dark:text-emerald-400">Đúng</span>
                            ) : (
                              <span className="text-[#D32F2F] dark:text-red-400">Sai</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {fillQuestions.map((fb, fi) => {
                      const picked = fbAnswers[fb.id] || '—';
                      const ok = picked === fb.answer;
                      return (
                        <tr key={`sum-fb-${fb.id}`}>
                          <td className="px-3 py-1.5 font-bold text-slate-900 dark:text-slate-100">
                            Điền từ {fi + 1}
                          </td>
                          <td className="px-3 py-1.5 font-cn text-slate-600 dark:text-slate-300">
                            {picked}
                          </td>
                          <td className="px-3 py-1.5 font-cn font-bold text-slate-900 dark:text-slate-100">
                            {fb.answer}
                          </td>
                          <td className="px-3 py-1.5 text-right font-extrabold">
                            {ok ? (
                              <span className="text-[#2E7D32] dark:text-emerald-400">Đúng</span>
                            ) : (
                              <span className="text-[#D32F2F] dark:text-red-400">Sai</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Part 1: Vocab MC */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-[#2E7D32] dark:text-emerald-300">
              Phần 1 · Trắc nghiệm từ vựng ({mcQuestions.length} câu)
            </h3>
            <div className="space-y-4">
              {mcQuestions.map((q, qi) => {
                const chosen = mcAnswers[q.id];
                return (
                  <div
                    key={q.id}
                    className="pb-3 border-b last:border-b-0 last:pb-0 border-slate-100 dark:border-slate-700 space-y-2"
                  >
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {qi + 1}.{' '}
                      <span className="font-cn text-lg font-extrabold">{q.card.hanzi}</span>{' '}
                      <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                        ({q.card.pinyin})
                      </span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt) => {
                        const isSel = chosen === opt;
                        const isRight = opt === q.card.meaning;
                        let style =
                          'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#559E2D]';
                        if (submitted) {
                          if (isRight) {
                            style =
                              'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#2E7D32] text-[#2E7D32] dark:text-emerald-300';
                          } else if (isSel) {
                            style =
                              'bg-red-50 dark:bg-red-950/50 border-[#D32F2F] text-[#D32F2F] dark:text-red-300';
                          }
                        } else if (isSel) {
                          style =
                            'bg-[#E8F5E9] dark:bg-emerald-950/50 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={submitted}
                            onClick={() =>
                              setMcAnswers((prev) => ({ ...prev, [q.id]: opt }))
                            }
                            className={`px-3.5 py-2.5 rounded-xl border text-left text-xs font-bold flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${style}`}
                          >
                            <span>{opt}</span>
                            {submitted && isRight && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                            {submitted && isSel && !isRight && <XCircle className="w-4 h-4 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Part 2: 选词填空 */}
          {fillQuestions.length > 0 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[#2E7D32] dark:text-emerald-300">
                Phần 2 · Chọn từ điền vào chỗ trống — 选词填空 ({fillQuestions.length} câu)
              </h3>
              <div className="space-y-3">
                {fillQuestions.map((fb, fi) => {
                  const chosen = fbAnswers[fb.id] ?? '';
                  const isRight = chosen === fb.answer;
                  return (
                    <div
                      key={fb.id}
                      className="rounded-xl border border-slate-100 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-1.5"
                    >
                      <div className="font-cn text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 flex items-center flex-wrap gap-1.5 leading-relaxed">
                        <span>{fi + 1}.</span>
                        <span>{fb.before}</span>
                        <select
                          aria-label={`Chọn từ cho câu điền trống ${fi + 1}`}
                          disabled={submitted}
                          value={chosen}
                          onChange={(e) =>
                            setFbAnswers((prev) => ({
                              ...prev,
                              [fb.id]: e.target.value,
                            }))
                          }
                          className={`rounded-lg border px-2.5 py-1 font-cn text-sm font-bold focus:outline-none ${
                            submitted
                              ? isRight
                                ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#2E7D32] text-[#2E7D32] dark:text-emerald-300'
                                : 'bg-red-50 dark:bg-red-950/50 border-[#D32F2F] text-[#D32F2F] dark:text-red-300'
                              : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          <option value="">-- Chọn từ --</option>
                          {lesson.fillBlankWordBank.map((w) => (
                            <option key={w} value={w}>
                              {w}
                            </option>
                          ))}
                        </select>
                        <span>{fb.after}</span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{fb.vn}</p>
                      {submitted && !isRight && (
                        <p className="text-xs font-bold text-[#2E7D32] dark:text-emerald-300">
                          Đáp án đúng: <span className="font-cn text-sm">{fb.answer}</span>
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {!submitted && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(true);
                  for (const q of mcQuestions) {
                    onWordStudied?.(q.card);
                    if (mcAnswers[q.id] === q.card.meaning) {
                      onWordCorrect?.(q.card);
                    } else {
                      onWordWrong?.(q.card);
                    }
                  }
                }}
                className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#559E2D] text-white text-sm font-extrabold hover:bg-[#2E7D32] cursor-pointer"
              >
                Nộp bài & Chấm điểm
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODE 4: GHÉP TỪ */}
      {subMode === 'match' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5">
          {isMatchWon ? (
            <div className="py-10 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFF8E1] dark:bg-amber-950/50 flex items-center justify-center text-[#FF8F00]">
                <Trophy className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
                Tuyệt vời! Hoàn thành trong {(elapsedMs / 1000).toFixed(1)} giây!
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Bạn đã xóa sạch toàn bộ {totalPairs} cặp Chữ Hán – Nghĩa tiếng Việt / Pinyin.
              </p>
              <div className="flex items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setMatchSeed((s) => s + 1)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#559E2D] text-white text-sm font-extrabold hover:bg-[#2E7D32] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Chơi ván mới</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenSelectorModal}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer"
                >
                  Đổi hình thức
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Bấm ghép từng cặp <strong>Chữ Hán</strong> và <strong>Nghĩa tiếng Việt / Pinyin</strong> khớp nhau để xóa bảng (Đã ghép:{' '}
                <strong className="tabular-nums text-[#2E7D32] dark:text-emerald-400">
                  {matchedPairs.size}/{totalPairs}
                </strong>
                ).
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {tiles.map((tile) => {
                  const isMatched = matchedPairs.has(tile.pairKey);
                  const isSelected = selectedTile?.id === tile.id;
                  const isWrong = wrongIds.includes(tile.id);

                  if (isMatched) {
                    return (
                      <div
                        key={tile.id}
                        aria-hidden="true"
                        className="min-h-[84px] rounded-xl border border-dashed border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/30 dark:bg-emerald-950/20 opacity-35"
                      />
                    );
                  }

                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => handleTileClick(tile)}
                      className={`min-h-[84px] p-3 rounded-xl border-2 text-center flex flex-col items-center justify-center transition-all cursor-pointer ${
                        isWrong
                          ? 'bg-red-50 dark:bg-red-950/50 border-[#D32F2F] text-[#D32F2F] dark:text-red-300'
                          : isSelected
                            ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300 scale-[1.02]'
                            : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-[#559E2D]'
                      }`}
                    >
                      <span
                        className={
                          tile.kind === 'hanzi'
                            ? 'font-cn text-xl font-extrabold'
                            : 'text-xs sm:text-sm font-bold leading-snug'
                        }
                      >
                        {tile.text}
                      </span>
                      {tile.kind === 'hanzi' && tile.subText && (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {tile.subText}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
