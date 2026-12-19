import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  buildDesertStageQuestions,
  FlashcardItem,
} from '../../../utils/flashcardEngine';
import { playGameSfx } from '../../../utils/gameAudio';
import { speakChinese } from '../../../utils/speech';

interface DesertRunGameProps {
  deck: FlashcardItem[];
  speechRate: number;
  onChangeMode: () => void;
  onExit: () => void;
}

const DESERT_BEST_KEY = 'hsk3_desert_best_score_v1';
const STAGE_TIME_MS = 12000;

export function DesertRunGame({
  deck,
  speechRate,
  onChangeMode,
  onExit,
}: DesertRunGameProps) {
  const [seed, setSeed] = useState(0);
  const stages = useMemo(
    () => buildDesertStageQuestions(deck, Math.min(8, Math.max(4, deck.length))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deck, seed]
  );

  const [stageIdx, setStageIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(STAGE_TIME_MS);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [gameState, setGameState] = useState<'playing' | 'victory' | 'timeout'>('playing');
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [roundOutcome, setRoundOutcome] = useState<'correct' | 'wrong' | null>(null);

  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const raw = window.localStorage.getItem(DESERT_BEST_KEY);
      return raw ? Number(raw) : 0;
    } catch {
      return 0;
    }
  });

  const advanceTimerRef = useRef<number | null>(null);

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  const resetGame = () => {
    clearAdvanceTimer();
    setSeed((s) => s + 1);
    setStageIdx(0);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setCorrectCount(0);
    setTimeLeftMs(STAGE_TIME_MS);
    setPaused(false);
    setGameState('playing');
    setPickedOption(null);
    setRoundOutcome(null);
  };

  useEffect(() => {
    return () => clearAdvanceTimer();
  }, []);

  // Countdown tick (every 100ms while actively answering)
  useEffect(() => {
    if (gameState !== 'playing' || paused || pickedOption !== null || stages.length === 0) {
      return;
    }
    const interval = window.setInterval(() => {
      setTimeLeftMs((prev) => {
        const next = prev - 100;
        if (next <= 0) {
          return 0;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [gameState, paused, pickedOption, stages.length, stageIdx]);

  // Handle stage timeout when timer hits 0
  useEffect(() => {
    if (timeLeftMs === 0 && gameState === 'playing' && pickedOption === null) {
      playGameSfx('wrong', muted);
      setCombo(0);
      setPickedOption('__timeout__');
      setRoundOutcome('wrong');
      advanceTimerRef.current = window.setTimeout(() => {
        if (stageIdx + 1 >= stages.length) {
          setGameState('victory');
        } else {
          setStageIdx((i) => i + 1);
          setTimeLeftMs(STAGE_TIME_MS);
          setPickedOption(null);
          setRoundOutcome(null);
        }
      }, 900);
    }
  }, [timeLeftMs, gameState, pickedOption, stageIdx, stages.length, muted]);

  // Persist best score on finish
  useEffect(() => {
    if (gameState === 'victory' || gameState === 'timeout') {
      if (score > bestScore) {
        setBestScore(score);
        try {
          window.localStorage.setItem(DESERT_BEST_KEY, String(score));
        } catch {
          // ignore
        }
      }
      playGameSfx(correctCount >= Math.ceil(stages.length / 2) ? 'win' : 'lose', muted);
    }
  }, [gameState, score, bestScore, correctCount, stages.length, muted]);

  const currentStage = stages[stageIdx];

  const handleChoose = (opt: string) => {
    if (gameState !== 'playing' || paused || pickedOption !== null || !currentStage) return;
    setPickedOption(opt);
    const isRight = opt === currentStage.correctAnswer;
    setRoundOutcome(isRight ? 'correct' : 'wrong');

    if (isRight) {
      const nextCombo = combo + 1;
      const speedBonus = Math.round((timeLeftMs / STAGE_TIME_MS) * 60);
      const gained = 100 + speedBonus + nextCombo * 20;
      setScore((s) => s + gained);
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setCorrectCount((c) => c + 1);
      playGameSfx('correct', muted);
    } else {
      setCombo(0);
      playGameSfx('wrong', muted);
    }

    advanceTimerRef.current = window.setTimeout(() => {
      if (stageIdx + 1 >= stages.length) {
        setGameState('victory');
      } else {
        setStageIdx((i) => i + 1);
        setTimeLeftMs(STAGE_TIME_MS);
        setPickedOption(null);
        setRoundOutcome(null);
      }
    }, 680);
  };

  // Keyboard shortcuts 1–4, P (pause), M (mute)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'p' || e.key === 'P') {
        setPaused((v) => !v);
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        setMuted((v) => !v);
        return;
      }
      if (gameState === 'playing' && !paused && pickedOption === null && currentStage) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < currentStage.options.length) {
          handleChoose(currentStage.options[idx]);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState, paused, pickedOption, currentStage]);

  if (stages.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
        Chưa có đủ từ vựng để chơi Vượt Sa Mạc.
      </div>
    );
  }

  // Compute traveler progress along desert SVG trail (8% -> 90%)
  const completedStages = gameState === 'victory' ? stages.length : stageIdx;
  const explorerPct = 8 + (completedStages / Math.max(1, stages.length)) * 82;
  const timerPct = Math.max(0, Math.round((timeLeftMs / STAGE_TIME_MS) * 100));

  return (
    <div
      data-testid="desert-run-game"
      className="max-w-3xl mx-auto space-y-4"
    >
      {/* Top Game HUD Strip */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Thoát</span>
          </button>
          <button
            type="button"
            onClick={onChangeMode}
            className="min-h-[38px] px-3 py-1.5 rounded-xl border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-xs font-extrabold text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 cursor-pointer"
          >
            Đổi hình thức
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs font-extrabold tabular-nums">
          <span className="text-slate-700 dark:text-slate-200">
            Chặng {Math.min(stageIdx + 1, stages.length)}/{stages.length}
          </span>
          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
            <Flame className="w-4 h-4" />
            Combo x{combo}
          </span>
          <span className="inline-flex items-center gap-1 text-[#2E7D32] dark:text-emerald-400">
            <Trophy className="w-4 h-4" />
            {score}đ
          </span>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Bật âm thanh game' : 'Tắt âm thanh game'}
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Tiếp tục game' : 'Tạm dừng game'}
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer"
          >
            {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Illustrated Desert Map Stage */}
      <div className="relative rounded-2xl border border-amber-300/80 dark:border-amber-800/70 overflow-hidden shadow-sm bg-gradient-to-b from-[#FEF3C7] via-[#FDE68A] to-[#F59E0B]/30 dark:from-[#3B2614] dark:via-[#4A2E14] dark:to-[#29180B]">
        <svg
          viewBox="0 0 800 170"
          className="w-full h-36 sm:h-40 block"
          role="img"
          aria-label={`Bản đồ sa mạc: nhân vật đang ở chặng ${completedStages} trên ${stages.length}`}
        >
          {/* Warm Sun */}
          <circle cx="715" cy="40" r="24" fill="#F59E0B" opacity="0.85" />
          <circle cx="715" cy="40" r="34" fill="#FBBF24" opacity="0.25" />

          {/* Distant Dunes */}
          <path
            d="M0 118 Q130 68 270 112 T550 104 T800 114 L800 170 L0 170 Z"
            fill="#F59E0B"
            opacity="0.32"
          />
          <path
            d="M0 132 Q190 96 390 128 T800 122 L800 170 L0 170 Z"
            fill="#D97706"
            opacity="0.35"
          />

          {/* Trail Dashed Path */}
          <line
            x1="64"
            y1="132"
            x2="720"
            y2="132"
            stroke="#92400E"
            strokeWidth="5"
            strokeDasharray="10 8"
            strokeLinecap="round"
            opacity="0.55"
          />

          {/* Stage Milestone Nodes */}
          {stages.map((st, idx) => {
            const x = 64 + ((idx + 1) / stages.length) * (720 - 64);
            const passed = idx < completedStages;
            const current = idx === stageIdx && gameState === 'playing';
            return (
              <g key={st.id} transform={`translate(${x}, 132)`}>
                <circle
                  r={current ? 10 : 7}
                  fill={passed ? '#16A34A' : current ? '#EA580C' : '#FEF3C7'}
                  stroke="#78350F"
                  strokeWidth="2.5"
                />
                <text
                  y="24"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#78350F"
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}

          {/* Oasis Finish Flag */}
          <g transform="translate(730, 88)">
            <ellipse cx="0" cy="46" rx="28" ry="8" fill="#0EA5E9" opacity="0.65" />
            <rect x="-3" y="8" width="5" height="38" rx="2" fill="#78350F" />
            <path d="M2 10 L32 19 L2 28 Z" fill="#16A34A" />
            <path d="M-24 42 Q-16 14 -6 26" stroke="#15803D" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M-20 42 Q-28 20 -34 28" stroke="#16A34A" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </g>

          {/* Animated Explorer Character */}
          <g
            style={{
              transform: `translate(${(explorerPct / 100) * 800}px, 108px)`,
              transition: 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Shadow */}
            <ellipse cx="0" cy="26" rx="15" ry="5" fill="#78350F" opacity="0.3" />
            {/* Body */}
            <rect x="-10" y="-2" width="20" height="22" rx="8" fill="#2E7D32" stroke="#14532D" strokeWidth="2" />
            {/* Head */}
            <circle cx="0" cy="-12" r="10" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
            {/* Explorer Hat */}
            <ellipse cx="0" cy="-20" rx="15" ry="4" fill="#B45309" />
            <path d="M-8 -20 Q0 -31 8 -20 Z" fill="#D97706" />
            {/* Scarf */}
            <path d="M-9 -2 L9 -2 L14 6 L4 4 Z" fill="#EF4444" />
          </g>
        </svg>

        {/* Live Countdown Strip */}
        {gameState === 'playing' && (
          <div className="px-4 pb-3">
            <div className="flex items-center justify-between text-[11px] font-extrabold text-amber-950 dark:text-amber-200 mb-1 tabular-nums">
              <span>Thời gian chặng này</span>
              <span>{(timeLeftMs / 1000).toFixed(1)}s</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-amber-950/20 dark:bg-black/40 overflow-hidden">
              <div
                className={`h-full transition-all duration-100 ${
                  timerPct <= 25 ? 'bg-[#D32F2F]' : 'bg-[#16A34A]'
                }`}
                style={{ width: `${timerPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Victory / Summary Card OR Active Stage Question Card */}
      {gameState !== 'playing' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-7 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center text-amber-500">
            <Trophy className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-50">
            Đã tới ốc đảo! Hoàn thành Vượt Sa Mạc!
          </h3>
          <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto tabular-nums">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 p-3">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Điểm số</p>
              <p className="text-lg font-black text-[#2E7D32] dark:text-emerald-400">{score}</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 p-3">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Chuỗi Combo</p>
              <p className="text-lg font-black text-amber-600 dark:text-amber-400">x{maxCombo}</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 p-3">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Kỷ lục</p>
              <p className="text-lg font-black text-slate-900 dark:text-slate-50">{Math.max(score, bestScore)}</p>
            </div>
          </div>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
            Trả lời đúng {correctCount} / {stages.length} chặng.
          </p>
          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={resetGame}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#559E2D] text-white text-sm font-extrabold hover:bg-[#2E7D32] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Chơi lại</span>
            </button>
            <button
              type="button"
              onClick={onChangeMode}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-sm font-bold hover:border-[#559E2D] cursor-pointer"
            >
              <span>Chọn trò chơi khác</span>
            </button>
          </div>
        </div>
      ) : paused ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 text-center space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-50">
            Đang tạm dừng Vượt Sa Mạc
          </h3>
          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setPaused(false)}
              className="px-5 py-2.5 rounded-xl bg-[#559E2D] text-white text-sm font-extrabold hover:bg-[#2E7D32] cursor-pointer"
            >
              Tiếp tục chơi
            </button>
            <button
              type="button"
              onClick={resetGame}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Chơi lại từ đầu
            </button>
          </div>
        </div>
      ) : (
        currentStage && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 sm:p-6 space-y-5 shadow-2xs">
            <div className="text-center space-y-2">
              <p className="text-xs font-bold text-amber-700 dark:text-amber-300">
                {currentStage.promptType === 'hanzi_to_vn'
                  ? 'Chọn nghĩa tiếng Việt đúng thật nhanh để tiến bước!'
                  : 'Chọn chữ Hán đúng thật nhanh để tiến bước!'}
              </p>

              {currentStage.promptType === 'hanzi_to_vn' ? (
                <div className="flex items-center justify-center gap-2">
                  <span className="font-cn text-4xl sm:text-5xl font-black text-slate-900 dark:text-slate-50">
                    {currentStage.card.hanzi}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakChinese(currentStage.card.hanzi, speechRate)}
                    aria-label="Nghe phát âm từ này"
                    className="p-2 rounded-xl text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-900/30 cursor-pointer"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50">
                  {currentStage.card.meaning}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentStage.options.map((opt, oi) => {
                const isSel = pickedOption === opt;
                const isRight = opt === currentStage.correctAnswer;
                let cls =
                  'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-amber-500';
                if (pickedOption !== null) {
                  if (isRight) {
                    cls =
                      'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#2E7D32] text-[#2E7D32] dark:text-emerald-300';
                  } else if (isSel) {
                    cls =
                      'bg-red-50 dark:bg-red-950/50 border-[#D32F2F] text-[#D32F2F] dark:text-red-300';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={pickedOption !== null}
                    onClick={() => handleChoose(opt)}
                    className={`min-h-[54px] px-4 py-3 rounded-xl border-2 text-left font-extrabold transition-all flex items-center gap-3 cursor-pointer disabled:cursor-default ${
                      currentStage.promptType === 'vn_to_hanzi' ? 'font-cn text-xl' : 'text-sm'
                    } ${cls}`}
                  >
                    <span className="w-6 h-6 rounded-lg bg-white dark:bg-slate-800 border border-current/25 flex items-center justify-center text-xs font-extrabold shrink-0 font-sans">
                      {oi + 1}
                    </span>
                    <span className="truncate">{opt}</span>
                  </button>
                );
              })}
            </div>

            {roundOutcome && (
              <p
                className={`text-center text-xs font-extrabold ${
                  roundOutcome === 'correct'
                    ? 'text-[#2E7D32] dark:text-emerald-400'
                    : 'text-[#D32F2F] dark:text-red-400'
                }`}
              >
                {roundOutcome === 'correct'
                  ? `Tuyệt vời! Nhân vật đã vượt qua chặng ${stageIdx + 1}!`
                  : `Chưa đúng — Đáp án: ${currentStage.correctAnswer}`}
              </p>
            )}
          </div>
        )
      )}
    </div>
  );
}
