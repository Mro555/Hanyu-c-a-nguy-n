import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Heart,
  RotateCcw,
  Shield,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  buildGateSmashRounds,
  FlashcardItem,
} from '../../../utils/flashcardEngine';
import { playGameSfx } from '../../../utils/gameAudio';
import { speakChinese } from '../../../utils/speech';
import { TonePinyin } from '../../shared/TonePinyin';

interface GateSmashGameProps {
  deck: FlashcardItem[];
  speechRate: number;
  onChangeMode: () => void;
  onExit: () => void;
}

const GATE_BEST_KEY = 'hsk3_gate_smash_best_v1';
const MAX_HEARTS = 3;

export function GateSmashGame({
  deck,
  speechRate,
  onChangeMode,
  onExit,
}: GateSmashGameProps) {
  const [seed, setSeed] = useState(0);
  const rounds = useMemo(
    () => buildGateSmashRounds(deck, Math.min(10, Math.max(5, deck.length))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deck, seed]
  );

  const [roundIdx, setRoundIdx] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [muted, setMuted] = useState(false);
  const [smashedGateId, setSmashedGateId] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<'idle' | 'smash' | 'bounce'>('idle');
  const [status, setStatus] = useState<'playing' | 'victory' | 'gameover'>('playing');

  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const raw = window.localStorage.getItem(GATE_BEST_KEY);
      return raw ? Number(raw) : 0;
    } catch {
      return 0;
    }
  });

  const timerRef = useRef<number | null>(null);
  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => clearTimer(), []);

  const resetGame = () => {
    clearTimer();
    setSeed((s) => s + 1);
    setRoundIdx(0);
    setHearts(MAX_HEARTS);
    setScore(0);
    setStreak(0);
    setSmashedGateId(null);
    setOutcome('idle');
    setStatus('playing');
  };

  useEffect(() => {
    if (status === 'victory' || status === 'gameover') {
      if (score > bestScore) {
        setBestScore(score);
        try {
          window.localStorage.setItem(GATE_BEST_KEY, String(score));
        } catch {
          // ignore
        }
      }
      playGameSfx(status === 'victory' ? 'win' : 'lose', muted);
    }
  }, [status, score, bestScore, muted]);

  const activeRound = rounds[roundIdx];

  const handleSmashGate = (gateId: string, isCorrect: boolean) => {
    if (status !== 'playing' || outcome !== 'idle' || !activeRound) return;
    setSmashedGateId(gateId);

    if (isCorrect) {
      const nextStreak = streak + 1;
      const gained = 100 + nextStreak * 25;
      setScore((s) => s + gained);
      setStreak(nextStreak);
      setOutcome('smash');
      playGameSfx('smash', muted);

      timerRef.current = window.setTimeout(() => {
        if (roundIdx + 1 >= rounds.length) {
          setStatus('victory');
        } else {
          setRoundIdx((i) => i + 1);
          setSmashedGateId(null);
          setOutcome('idle');
        }
      }, 620);
    } else {
      const nextHearts = Math.max(0, hearts - 1);
      setHearts(nextHearts);
      setStreak(0);
      setOutcome('bounce');
      playGameSfx('wrong', muted);

      timerRef.current = window.setTimeout(() => {
        if (nextHearts <= 0) {
          setStatus('gameover');
        } else if (roundIdx + 1 >= rounds.length) {
          setStatus('victory');
        } else {
          setRoundIdx((i) => i + 1);
          setSmashedGateId(null);
          setOutcome('idle');
        }
      }, 820);
    }
  };

  // Keyboard 1, 2, 3 to smash gates
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (status !== 'playing' || outcome !== 'idle' || !activeRound) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < activeRound.gates.length) {
        const g = activeRound.gates[idx];
        handleSmashGate(g.id, g.isCorrect);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, outcome, activeRound]);

  if (rounds.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
        Chưa có đủ từ vựng để chơi Húc Cổng.
      </div>
    );
  }

  return (
    <div
      data-testid="gate-smash-game"
      className="max-w-3xl mx-auto space-y-4"
    >
      {/* Top HUD: Exit, Switch Mode, Hearts, Round, Score, Best */}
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
            className="min-h-[38px] px-3 py-1.5 rounded-xl border border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 text-xs font-extrabold text-indigo-800 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 cursor-pointer"
          >
            Đổi hình thức
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs font-extrabold tabular-nums">
          {/* 3 Heart Vitality Sockets */}
          <div
            className="inline-flex items-center gap-1"
            aria-label={`Còn ${hearts} trên ${MAX_HEARTS} mạng`}
          >
            {Array.from({ length: MAX_HEARTS }).map((_, hi) => {
              const alive = hi < hearts;
              return (
                <Heart
                  key={hi}
                  className={`w-4.5 h-4.5 transition-transform ${
                    alive
                      ? 'text-[#EF4444] fill-[#EF4444] scale-100'
                      : 'text-slate-300 dark:text-slate-700 scale-90'
                  }`}
                />
              );
            })}
          </div>

          <span className="text-slate-600 dark:text-slate-300">
            Màn {Math.min(roundIdx + 1, rounds.length)}/{rounds.length}
          </span>
          <span className="inline-flex items-center gap-1 text-[#2E7D32] dark:text-emerald-400">
            <Trophy className="w-4 h-4" />
            {score}đ
          </span>
          <span className="hidden sm:inline text-slate-500 dark:text-slate-400">
            Kỷ lục: {Math.max(score, bestScore)}đ
          </span>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Bật âm thanh game' : 'Tắt âm thanh game'}
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* End States: Victory or Game Over */}
      {status !== 'playing' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 text-center space-y-4 shadow-sm">
          <div
            className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center ${
              status === 'victory'
                ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 text-[#2E7D32] dark:text-emerald-400'
                : 'bg-red-50 dark:bg-red-950/50 text-[#D32F2F] dark:text-red-400'
            }`}
          >
            {status === 'victory' ? (
              <Trophy className="w-7 h-7" />
            ) : (
              <Shield className="w-7 h-7" />
            )}
          </div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-50">
            {status === 'victory'
              ? 'Phá đảo toàn bộ cánh cổng!'
              : 'Hết tim! Cánh cổng đã chặn bước bạn'}
          </h3>
          <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto tabular-nums">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 p-3">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Điểm số</p>
              <p className="text-lg font-black text-[#2E7D32] dark:text-emerald-400">{score}</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 p-3">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Màn đạt được</p>
              <p className="text-lg font-black text-indigo-600 dark:text-indigo-400">
                {roundIdx + (status === 'victory' ? 1 : 0)}/{rounds.length}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 p-3">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Điểm cao nhất</p>
              <p className="text-lg font-black text-slate-900 dark:text-slate-50">
                {Math.max(score, bestScore)}
              </p>
            </div>
          </div>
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
      ) : (
        activeRound && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-gradient-to-b from-slate-50 to-slate-100/80 dark:from-slate-800 dark:to-slate-900 p-5 sm:p-6 space-y-6 shadow-sm">
            {/* Top Target Banner */}
            <div className="rounded-2xl border-2 border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-slate-800/95 px-5 py-5 text-center space-y-2 shadow-2xs">
              <p className="text-xs font-extrabold text-indigo-600 dark:text-indigo-300">
                {activeRound.askMode === 'meaning'
                  ? 'Chọn đúng cánh cổng mang NGHĨA TIẾNG VIỆT để húc vỡ!'
                  : 'Chọn đúng cánh cổng mang CHỮ HÁN để húc vỡ!'}
              </p>

              {activeRound.askMode === 'meaning' ? (
                <div className="space-y-1">
                  <div className="flex items-center justify-center gap-2">
                    <span className="font-cn text-4xl sm:text-5xl font-black text-slate-900 dark:text-slate-50">
                      {activeRound.card.hanzi}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakChinese(activeRound.card.hanzi, speechRate)}
                      aria-label="Nghe phát âm từ mục tiêu"
                      className="p-2 rounded-xl text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-900/30 cursor-pointer"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-sm font-bold">
                    <TonePinyin pinyin={activeRound.card.pinyin} colored={true} />
                  </p>
                </div>
              ) : (
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-50">
                  {activeRound.card.meaning}
                </p>
              )}
            </div>

            {/* 3 Fortified Gates Below */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {activeRound.gates.map((gate, gi) => {
                const isPicked = smashedGateId === gate.id;
                const revealCorrect = outcome !== 'idle' && gate.isCorrect;
                const isSmashedWin = isPicked && outcome === 'smash';
                const isWrongHit = isPicked && outcome === 'bounce';

                return (
                  <button
                    key={gate.id}
                    type="button"
                    disabled={outcome !== 'idle'}
                    onClick={() => handleSmashGate(gate.id, gate.isCorrect)}
                    className={`relative group min-h-[144px] rounded-t-3xl rounded-b-xl border-2 px-4 py-5 flex flex-col items-center justify-center gap-2 text-center transition-all cursor-pointer disabled:cursor-default ${
                      isSmashedWin
                        ? 'bg-[#E8F5E9] dark:bg-emerald-950/70 border-[#2E7D32] text-[#2E7D32] dark:text-emerald-300 scale-95 opacity-80'
                        : isWrongHit
                          ? 'bg-red-50 dark:bg-red-950/60 border-[#D32F2F] text-[#D32F2F] dark:text-red-300'
                          : revealCorrect
                            ? 'bg-[#E8F5E9] dark:bg-emerald-950/50 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                            : 'bg-gradient-to-b from-amber-50 to-amber-100/80 dark:from-slate-800 dark:to-slate-900 border-amber-400/80 dark:border-slate-600 text-slate-900 dark:text-slate-100 hover:-translate-y-1 hover:border-[#559E2D] hover:shadow-md'
                    }`}
                  >
                    {/* Gate Arch Header */}
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold opacity-75">
                      <Shield className="w-3.5 h-3.5" />
                      <span>Cổng {gi + 1}</span>
                    </div>

                    <span
                      className={
                        activeRound.askMode === 'hanzi'
                          ? 'font-cn text-2xl sm:text-3xl font-black leading-tight'
                          : 'text-sm sm:text-base font-extrabold leading-snug'
                      }
                    >
                      {gate.label}
                    </span>

                    {gate.subLabel && (
                      <span className="text-xs font-semibold opacity-75">
                        {gate.subLabel}
                      </span>
                    )}

                    {/* Status Label on Smash/Bounce */}
                    {isSmashedWin && (
                      <span className="text-[11px] font-black text-[#2E7D32] dark:text-emerald-300">
                        HÚC VỠ! +{100 + streak * 25}đ
                      </span>
                    )}
                    {isWrongHit && (
                      <span className="text-[11px] font-black text-[#D32F2F] dark:text-red-300">
                        SAI CỔNG · -1 TIM
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )
      )}
    </div>
  );
}
