import React, { Suspense, useEffect, useMemo, useState } from 'react';
import {
  Car,
  Flame,
  Gamepad2,
  Heart,
  Plane,
  Play,
  Swords,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { LessonData } from '../types/lesson';
import { WrongWordRecord } from '../utils/studyProgress';
import {
  AviatorVocabSource,
  buildAllAviatorVocabPools,
  loadAviatorBestDistance,
  selectVocabPoolForSource,
} from '../utils/aviatorGameEngine';
import { loadLanternBestScore } from '../utils/lanternNinjaEngine';
import { loadMeteorBestScore } from '../utils/meteorDefenseEngine';
import {
  ARCADE_LIVES_OPTIONS,
  ArcadeLivesOption,
  loadArcadeLives,
  loadDriftBestScore,
  saveArcadeLives,
} from '../utils/neonDriftEngine';
const AviatorChineseGame = React.lazy(() =>
  import('./AviatorChineseGame').then((m) => ({ default: m.AviatorChineseGame }))
);
const LanternNinjaGame = React.lazy(() =>
  import('./LanternNinjaGame').then((m) => ({ default: m.LanternNinjaGame }))
);
const MeteorDefenseGame = React.lazy(() =>
  import('./MeteorDefenseGame').then((m) => ({ default: m.MeteorDefenseGame }))
);
const NeonDriftGame = React.lazy(() =>
  import('./NeonDriftGame').then((m) => ({ default: m.NeonDriftGame }))
);
import { HoloTiltCard } from './HoloTiltCard';
import { useSpotlightGrid } from '../hooks/useSpotlightGrid';

export interface GameArcadeHubProps {
  hsk3LessonsMap: Record<number, LessonData>;
  hsk4LessonsMap: Record<number, LessonData>;
  wrongWords: WrongWordRecord[];
  speechRate: number;
  isDark?: boolean;
  onClose: () => void;
}

type ActiveMiniGame = 'hub' | 'aviator' | 'lantern' | 'drift' | 'meteor';

export function GameArcadeHub({
  hsk3LessonsMap,
  hsk4LessonsMap,
  wrongWords,
  speechRate,
  isDark = false,
  onClose,
}: GameArcadeHubProps) {
  const { containerRef: arcadeGridRef } = useSpotlightGrid<HTMLDivElement>();
  const [activeGame, setActiveGame] = useState<ActiveMiniGame>('hub');
  const [vocabSource, setVocabSource] = useState<AviatorVocabSource>('hsk3');
  const [showPinyin, setShowPinyin] = useState<boolean>(true);
  const [speakOnCorrect, setSpeakOnCorrect] = useState<boolean>(true);
  const [arcadeLives, setArcadeLives] = useState<ArcadeLivesOption>(() =>
    loadArcadeLives()
  );

  const [aviatorBest, setAviatorBest] = useState<number>(() =>
    loadAviatorBestDistance()
  );
  const [lanternBest, setLanternBest] = useState<number>(() =>
    loadLanternBestScore()
  );
  const [driftBest, setDriftBest] = useState<number>(() =>
    loadDriftBestScore()
  );
  const [meteorBest, setMeteorBest] = useState<number>(() =>
    loadMeteorBestScore()
  );

  // Refresh localStorage BEST records whenever returning to the hub
  useEffect(() => {
    if (activeGame === 'hub') {
      setAviatorBest(loadAviatorBestDistance());
      setLanternBest(loadLanternBestScore());
      setDriftBest(loadDriftBestScore());
      setMeteorBest(loadMeteorBestScore());
    }
  }, [activeGame]);

  // Escape closes the Arcade Hub when in hub screen (sub-games handle their own Escape)
  useEffect(() => {
    if (activeGame !== 'hub') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeGame, onClose]);

  const pools = useMemo(
    () => buildAllAviatorVocabPools(hsk3LessonsMap, hsk4LessonsMap, wrongWords),
    [hsk3LessonsMap, hsk4LessonsMap, wrongWords]
  );

  const selectedPool = useMemo(
    () => selectVocabPoolForSource(vocabSource, pools),
    [vocabSource, pools]
  );

  const canPlaySelectedPool =
    selectedPool.primaryPool.length > 0 &&
    selectedPool.distractorPool.length >= 2;

  const gameLoadingFallback = (
    <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-3 bg-slate-950/90 text-white">
      <div className="w-10 h-10 rounded-full border-4 border-emerald-400/30 border-t-emerald-400 animate-spin" />
      <p className="text-sm font-bold tracking-wide text-slate-200">
        Đang tải trò chơi...
      </p>
    </div>
  );

  // Sub-game #1: Existing AviatorChineseGame (100% preserved, lazy-loaded)
  if (activeGame === 'aviator') {
    return (
      <Suspense fallback={gameLoadingFallback}>
        <AviatorChineseGame
          hsk3LessonsMap={hsk3LessonsMap}
          hsk4LessonsMap={hsk4LessonsMap}
          wrongWords={wrongWords}
          speechRate={speechRate}
          initialVocabSource={vocabSource}
          initialShowPinyin={showPinyin}
          initialSpeakOnCorrect={speakOnCorrect}
          onClose={() => setActiveGame('hub')}
        />
      </Suspense>
    );
  }

  // Sub-game #2: Lantern Ninja Canvas 2D Game (lazy-loaded)
  if (activeGame === 'lantern') {
    return (
      <Suspense fallback={gameLoadingFallback}>
        <LanternNinjaGame
          primaryPool={selectedPool.primaryPool}
          distractorPool={selectedPool.distractorPool}
          vocabSource={vocabSource}
          showPinyin={showPinyin}
          speakOnCorrect={speakOnCorrect}
          speechRate={speechRate}
          initialLives={arcadeLives}
          onBackToArcade={() => setActiveGame('hub')}
          onScoreSaved={(best) => setLanternBest(best)}
        />
      </Suspense>
    );
  }

  // Sub-game #3: Neon Drift 3-Lane Racing Canvas 2D Game (lazy-loaded)
  if (activeGame === 'drift') {
    return (
      <Suspense fallback={gameLoadingFallback}>
        <NeonDriftGame
          primaryPool={selectedPool.primaryPool}
          distractorPool={selectedPool.distractorPool}
          vocabSource={vocabSource}
          showPinyin={showPinyin}
          speakOnCorrect={speakOnCorrect}
          speechRate={speechRate}
          initialLives={arcadeLives}
          onBackToArcade={() => setActiveGame('hub')}
          onScoreSaved={(best) => setDriftBest(best)}
        />
      </Suspense>
    );
  }

  // Sub-game #4: Meteor Defense Cosmic Laser Canvas 2D Game (lazy-loaded)
  if (activeGame === 'meteor') {
    return (
      <Suspense fallback={gameLoadingFallback}>
        <MeteorDefenseGame
          primaryPool={selectedPool.primaryPool}
          distractorPool={selectedPool.distractorPool}
          vocabSource={vocabSource}
          showPinyin={showPinyin}
          speakOnCorrect={speakOnCorrect}
          speechRate={speechRate}
          initialLives={arcadeLives}
          onBackToArcade={() => setActiveGame('hub')}
          onScoreSaved={(best) => setMeteorBest(best)}
        />
      </Suspense>
    );
  }

  const sourceOptions: Array<{
    id: AviatorVocabSource;
    label: string;
    count: number;
  }> = [
    { id: 'hsk3', label: 'HSK 3', count: pools.hsk3.length },
    { id: 'hsk4', label: 'HSK 4', count: pools.hsk4.length },
    { id: 'combined', label: 'Tổng hợp HSK 3 + 4', count: pools.combined.length },
    { id: 'wrong', label: 'Từ hay sai của tôi', count: pools.wrong.length },
  ];

  return (
    <div
      data-testid="game-arcade-hub"
      role="dialog"
      aria-modal="true"
      aria-label="Sảnh Game Mini — Giải trí cùng Nguyên"
      className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6 bg-slate-950/75"
    >
      <div
        className={`w-full max-w-4xl max-h-[92dvh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
          isDark
            ? 'bg-[#0F172A] border-slate-700 text-slate-100'
            : 'bg-[#F8FAFC] border-slate-200 text-slate-900'
        }`}
      >
        {/* Top Modal Header */}
        <div
          className={`flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b ${
            isDark
              ? 'bg-[#131C31] border-slate-800'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-600 text-white shrink-0"
            >
              <Gamepad2 className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight truncate">
                Giải trí cùng Nguyên
              </h2>
              <p
                className={`text-xs sm:text-sm truncate ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Chọn nguồn từ vựng rồi bấm Chơi ngay để luyện phản xạ Hán tự
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="arcade-close-btn"
            aria-label="Đóng Sảnh Game"
            onClick={onClose}
            className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
              isDark
                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
          {/* Shared Configuration Bar */}
          <section
            aria-label="Thiết lập chung cho tất cả trò chơi"
            className={`rounded-xl border p-4 space-y-4 ${
              isDark
                ? 'bg-[#162036] border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            {/* Vocab Source Selector */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <span
                  className={`text-xs font-bold ${
                    isDark ? 'text-slate-300' : 'text-slate-700'
                  }`}
                >
                  Nguồn từ vựng
                </span>
                <span
                  className={`text-xs tabular-nums ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Đang chọn: {selectedPool.primaryPool.length} từ
                </span>
              </div>

              <div
                role="group"
                aria-label="Chọn nguồn từ vựng cho Sảnh Game"
                className="grid grid-cols-2 lg:grid-cols-4 gap-2"
              >
                {sourceOptions.map((opt) => {
                  const active = vocabSource === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`arcade-source-${opt.id}`}
                      aria-pressed={active}
                      onClick={() => setVocabSource(opt.id)}
                      className={`ios-no-press px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-600 border-emerald-500 text-white shadow-sm'
                          : isDark
                            ? 'bg-slate-900/70 border-slate-700 text-slate-200 hover:border-slate-500'
                            : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <span className="block text-xs sm:text-sm font-bold truncate">
                        {opt.label}
                      </span>
                      <span
                        className={`block text-[11px] font-semibold tabular-nums mt-0.5 ${
                          active
                            ? 'text-white/90'
                            : isDark
                              ? 'text-slate-400'
                              : 'text-slate-500'
                        }`}
                      >
                        {opt.count} từ
                      </span>
                    </button>
                  );
                })}
              </div>

              {!canPlaySelectedPool && (
                <p
                  data-testid="arcade-empty-pool-notice"
                  className="text-xs font-semibold text-amber-600 dark:text-amber-300"
                >
                  Bạn chưa có từ hay sai nào. Hãy luyện bài học hoặc chọn HSK 3 / HSK 4 để bắt đầu chơi ngay!
                </p>
              )}
            </div>

            {/* Hearts Selector (5 | 10 | 15) + 2 Clean Inline Toggles */}
            <div
              className={`pt-3 border-t flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between ${
                isDark ? 'border-slate-800' : 'border-slate-100'
              }`}
            >
              {/* Quick Hearts Selector: 5 | 10 | 15 tim */}
              <div className="flex items-center justify-between sm:justify-start gap-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold shrink-0">
                  <Heart className="w-4 h-4 text-rose-500 fill-rose-500 shrink-0" />
                  <span>Số tim:</span>
                </span>
                <div
                  role="group"
                  aria-label="Chọn số tim cho trò chơi"
                  className="inline-flex items-center gap-1.5"
                >
                  {ARCADE_LIVES_OPTIONS.map((livesOpt) => {
                    const active = arcadeLives === livesOpt;
                    return (
                      <button
                        key={livesOpt}
                        type="button"
                        data-testid={`arcade-lives-${livesOpt}`}
                        aria-pressed={active}
                        onClick={() => setArcadeLives(saveArcadeLives(livesOpt))}
                        className={`ios-no-press px-3 py-1.5 rounded-lg border text-xs font-extrabold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-rose-600 border-rose-500 text-white shadow-sm'
                            : isDark
                              ? 'bg-slate-900/70 border-slate-700 text-slate-200 hover:border-slate-500'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {livesOpt} tim
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                <label className="flex items-center justify-between sm:justify-start gap-3 cursor-pointer">
                  <span className="text-xs sm:text-sm font-semibold">
                    Hiện Pinyin hỗ trợ
                  </span>
                  <button
                    type="button"
                    role="switch"
                    data-testid="arcade-toggle-pinyin"
                    aria-checked={showPinyin}
                    aria-label="Hiện Pinyin hỗ trợ"
                    onClick={() => setShowPinyin((v) => !v)}
                    className="ios-switch shrink-0"
                  >
                    <span className="ios-switch-thumb" />
                  </button>
                </label>

                <label className="flex items-center justify-between sm:justify-start gap-3 cursor-pointer">
                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold">
                    <Volume2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Đọc phát âm khi đúng</span>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    data-testid="arcade-toggle-speak"
                    aria-checked={speakOnCorrect}
                    aria-label="Đọc phát âm khi đúng"
                    onClick={() => setSpeakOnCorrect((v) => !v)}
                    className="ios-switch shrink-0"
                  >
                    <span className="ios-switch-thumb" />
                  </button>
                </label>
              </div>
            </div>
          </section>

          {/* 4-Card Mini-Game Grid */}
          <section aria-label="Danh sách 4 trò chơi luyện từ vựng">
            <div
              ref={arcadeGridRef}
              data-testid="arcade-cards-grid"
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {/* Game #1: Aviator Chinese Game (100% preserved) */}
              <HoloTiltCard
                enableSpotlight
                foilRoundedClass="rounded-2xl"
                className="h-full"
                data-testid="arcade-holo-aviator"
              >
              <article
                data-testid="arcade-card-aviator"
                className={`h-full rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isDark
                    ? 'bg-[#162036] border-slate-700/90 hover:border-sky-500/60'
                    : 'bg-white border-slate-200 hover:border-sky-400'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-sky-500/15 text-sky-600 dark:text-sky-300 shrink-0">
                      <Plane className="w-6 h-6" />
                    </div>
                    <div
                      className={`text-right text-xs font-bold tabular-nums ${
                        isDark ? 'text-amber-300' : 'text-amber-700'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5" />
                        BEST {aviatorBest} m
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold leading-snug">
                      ✈️ Máy bay Phi công
                    </h3>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed mt-1 ${
                        isDark ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      Lái phi cơ qua 3 làn mây, chọn đúng từ vựng để nạp năng lượng và chinh phục quãng đường xa nhất.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="arcade-play-aviator"
                  onClick={() => setActiveGame('aviator')}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Chơi ngay</span>
                </button>
              </article>
              </HoloTiltCard>

              {/* Game #2: Lantern Ninja Game */}
              <HoloTiltCard
                enableSpotlight
                foilRoundedClass="rounded-2xl"
                className="h-full"
                data-testid="arcade-holo-lantern"
              >
              <article
                data-testid="arcade-card-lantern"
                className={`h-full rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isDark
                    ? 'bg-[#1D1638] border-amber-500/40 hover:border-amber-400'
                    : 'bg-white border-amber-300 hover:border-amber-500'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-amber-500/15 text-amber-600 dark:text-amber-300 shrink-0">
                      <Swords className="w-6 h-6" />
                    </div>
                    <div
                      data-testid="arcade-lantern-best"
                      className={`text-right text-xs font-bold tabular-nums ${
                        isDark ? 'text-amber-300' : 'text-amber-700'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5" />
                        BEST {lanternBest} điểm
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold leading-snug">
                      ⚔️ Chém Đèn Lồng Chữ Hán
                    </h3>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed mt-1 ${
                        isDark ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      Đêm hội đèn lồng cổ phong — vuốt kiếm chém trúng chiếc đèn mang chữ Hán đúng nghĩa và né bom đen từ Cấp 2.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="arcade-play-lantern"
                  disabled={!canPlaySelectedPool}
                  onClick={() => setActiveGame('lantern')}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 disabled:opacity-45 disabled:cursor-not-allowed text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer whitespace-nowrap"
                >
                  <Swords className="w-4 h-4" />
                  <span>Chơi ngay</span>
                </button>
              </article>
              </HoloTiltCard>

              {/* Game #3: Neon Drift 3-Lane Racer */}
              <HoloTiltCard
                enableSpotlight
                foilRoundedClass="rounded-2xl"
                className="h-full"
                data-testid="arcade-holo-racer"
              >
              <article
                data-testid="arcade-card-racer"
                className={`h-full rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isDark
                    ? 'bg-[#101C36] border-cyan-500/45 hover:border-cyan-400'
                    : 'bg-white border-cyan-300 hover:border-cyan-500'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 shrink-0">
                      <Car className="w-6 h-6" />
                    </div>
                    <div
                      data-testid="arcade-drift-best"
                      className={`text-right text-xs font-bold tabular-nums ${
                        isDark ? 'text-cyan-300' : 'text-cyan-700'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5 text-amber-400" />
                        BEST {driftBest} điểm
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold leading-snug">
                      🏎️ Đua Xe 3 Làn Chuyển Đạo
                    </h3>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed mt-1 ${
                        isDark ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      Tăng tốc trên xa lộ Neon 3 làn, đánh lái nhanh vào cổng năng lượng đúng chữ Hán và bật Nitro khi đạt Combo 3+.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="arcade-play-drift"
                  disabled={!canPlaySelectedPool}
                  onClick={() => setActiveGame('drift')}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-45 disabled:cursor-not-allowed text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer whitespace-nowrap"
                >
                  <Car className="w-4 h-4" />
                  <span>Chơi ngay</span>
                </button>
              </article>
              </HoloTiltCard>

              {/* Game #4: Meteor Defense Cosmic Laser Game */}
              <HoloTiltCard
                enableSpotlight
                foilRoundedClass="rounded-2xl"
                className="h-full"
                data-testid="arcade-holo-meteor"
              >
              <article
                data-testid="arcade-card-meteor"
                className={`h-full rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isDark
                    ? 'bg-[#1A1336] border-purple-500/45 hover:border-purple-400'
                    : 'bg-white border-purple-300 hover:border-purple-500'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-purple-500/15 text-purple-600 dark:text-purple-300 shrink-0">
                      <Flame className="w-6 h-6" />
                    </div>
                    <div
                      data-testid="arcade-meteor-best"
                      className={`text-right text-xs font-bold tabular-nums ${
                        isDark ? 'text-purple-300' : 'text-purple-700'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5 text-amber-400" />
                        BEST {meteorBest} điểm
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold leading-snug">
                      ☄️ Phòng Thủ Thiên Thạch
                    </h3>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed mt-1 ${
                        isDark ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      Xoay pháo laser bắn hạ thiên thạch chữ Hán đúng nghĩa trước khi chạm lá chắn không gian (hỗ trợ phím 1–4).
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="arcade-play-meteor"
                  disabled={!canPlaySelectedPool}
                  onClick={() => setActiveGame('meteor')}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-400 hover:to-pink-500 disabled:opacity-45 disabled:cursor-not-allowed text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer whitespace-nowrap"
                >
                  <Flame className="w-4 h-4" />
                  <span>Chơi ngay</span>
                </button>
              </article>
              </HoloTiltCard>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
