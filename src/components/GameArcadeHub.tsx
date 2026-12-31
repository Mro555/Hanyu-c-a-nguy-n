import React, { Suspense, useEffect, useMemo, useState } from 'react';
import {
  Car,
  Check,
  Flame,
  Gamepad2,
  Heart,
  Lock,
  MessageCircle,
  Plane,
  Play,
  Sparkles,
  Swords,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { LessonData } from '../types/lesson';
import { WrongWordRecord } from '../utils/studyProgress';
import {
  AviatorVocabEntry,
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
import {
  ARCADE_GAME_META,
  ARCADE_GAME_ORDER,
  ArcadeGameId,
  ArcadeSkinDefinition,
  AviatorSkinId,
  CoinSkinWalletState,
  DriftSkinId,
  LanternSkinId,
  MeteorSkinId,
  getEquippedSkinId,
  getSkinById,
  getSkinsForGame,
  isSkinUnlocked,
} from '../utils/coinEconomy';

import {
  getCoreNpcProgress,
  loadRoleplayProgress,
} from '../utils/roleplayEngine';
import { RoleplayProgress } from '../types/roleplayGame';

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
const RoleplayGame = React.lazy(() =>
  import('./RoleplayGame').then((m) => ({ default: m.RoleplayGame }))
);
import { HoloTiltCard } from './HoloTiltCard';
import { useSpotlightGrid } from '../hooks/useSpotlightGrid';

export interface GamePushSrsResult {
  ok: boolean;
  count: number;
  reason?: 'not_admin' | 'empty';
}

export interface GameArcadeHubProps {
  hsk3LessonsMap: Record<number, LessonData>;
  hsk4LessonsMap: Record<number, LessonData>;
  wrongWords: WrongWordRecord[];
  speechRate: number;
  isDark?: boolean;
  isAdmin?: boolean;
  coinWallet: CoinSkinWalletState;
  onUnlockSkin: (gameId: ArcadeGameId, skinId: string) => boolean;
  onEquipSkin: (gameId: ArcadeGameId, skinId: string) => boolean;
  onRecordGameWrongWord?: (entry: AviatorVocabEntry) => void;
  onAwardGameCoins?: (coins: number, gameId: ArcadeGameId) => void;
  onPushWrongWordsToSrs?: (entries: AviatorVocabEntry[]) => GamePushSrsResult;
  onOpenRoleplay?: () => void;
  onClose: () => void;
}

type ActiveMiniGame = 'hub' | 'aviator' | 'lantern' | 'drift' | 'meteor' | 'roleplay';
type HubTab = 'games' | 'skins';

function SkinVisualPreview({
  skin,
}: {
  skin: ArcadeSkinDefinition;
}) {
  const [c1, c2, c3] = skin.previewColors;

  if (skin.gameId === 'aviator') {
    const isGolden = skin.id === 'golden_jet';
    const isDragon = skin.id === 'dragon_fire';
    return (
      <div
        className="relative h-20 w-full rounded-xl overflow-hidden flex items-center justify-center border border-white/10"
        style={{
          background: isDragon
            ? 'linear-gradient(135deg, #1F1016 0%, #450A0A 55%, #111827 100%)'
            : isGolden
              ? 'linear-gradient(135deg, #1E1B4B 0%, #78350F 58%, #451A03 100%)'
              : 'linear-gradient(135deg, #0369A1 0%, #38BDF8 65%, #BAE6FD 100%)',
        }}
      >
        {/* Exhaust trail */}
        <div
          className="absolute left-3 right-1/2 h-2 rounded-full blur-[2px] opacity-85"
          style={{
            background: isGolden
              ? 'linear-gradient(90deg, rgba(254,240,138,0) 0%, #FACC15 55%, #FEF08A 100%)'
              : isDragon
                ? 'linear-gradient(90deg, rgba(239,68,68,0) 0%, #F97316 55%, #EF4444 100%)'
                : 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.85) 100%)',
          }}
        />
        <svg viewBox="0 0 120 52" className="relative z-10 w-24 h-11 drop-shadow-md">
          <path d="M18 28 L34 15 L44 26 Z" fill={c2} />
          <path d="M24 27 Q62 12 98 25 Q104 27 98 31 Q62 40 24 31 Z" fill={c1} />
          <path d="M48 25 Q64 21 82 25 L76 31 Q62 32 48 30 Z" fill={c3} opacity="0.92" />
          <ellipse cx="70" cy="21" rx="9" ry="5" fill="#E0F2FE" opacity="0.9" />
          <rect x="98" y="18" width="4" height="18" rx="2" fill={c3} />
        </svg>
      </div>
    );
  }

  if (skin.gameId === 'lantern') {
    const isRainbow = skin.id === 'aurora_rainbow';
    return (
      <div
        className="relative h-20 w-full rounded-xl overflow-hidden flex items-center justify-center border border-white/10"
        style={{
          background:
            'radial-gradient(circle at 70% 35%, #312E81 0%, #1E1B4B 55%, #090D1F 100%)',
        }}
      >
        <svg viewBox="0 0 160 64" className="w-full h-full">
          <defs>
            <linearGradient id={`blade-${skin.id}`} x1="0%" y1="100%" x2="100%" y2="0%">
              {isRainbow ? (
                <>
                  <stop offset="0%" stopColor="#EF4444" />
                  <stop offset="22%" stopColor="#FACC15" />
                  <stop offset="44%" stopColor="#22C55E" />
                  <stop offset="68%" stopColor="#22D3EE" />
                  <stop offset="88%" stopColor="#A855F7" />
                  <stop offset="100%" stopColor="#EC4899" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor={c3} stopOpacity="0.1" />
                  <stop offset="45%" stopColor={c1} />
                  <stop offset="100%" stopColor={c2} />
                </>
              )}
            </linearGradient>
          </defs>
          <path
            d="M16 54 Q66 36 144 10"
            fill="none"
            stroke={`url(#blade-${skin.id})`}
            strokeWidth="11"
            strokeLinecap="round"
            opacity="0.35"
          />
          <path
            d="M18 52 Q68 35 144 10"
            fill="none"
            stroke={`url(#blade-${skin.id})`}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M36 45 Q78 31 142 11"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.92"
          />
          <circle cx="118" cy="19" r="3" fill={c2} />
          <circle cx="96" cy="28" r="2.2" fill="#FFFFFF" />
          <circle cx="132" cy="15" r="2.4" fill={c1} />
        </svg>
      </div>
    );
  }

  if (skin.gameId === 'drift') {
    const isGoldNitro = skin.id === 'gold_violet_nitro';
    return (
      <div
        className="relative h-20 w-full rounded-xl overflow-hidden flex items-center justify-center border border-white/10"
        style={{
          background:
            'linear-gradient(180deg, #09061A 0%, #17103A 60%, #1F1147 100%)',
        }}
      >
        <div
          className="absolute bottom-2 w-24 h-4 rounded-full blur-md opacity-75"
          style={{ background: isGoldNitro ? '#A855F7' : c1 }}
        />
        <svg viewBox="0 0 120 68" className="relative z-10 w-24 h-14">
          {/* Nitro exhaust flames */}
          <path
            d="M46 53 L49 67 L53 53 Z"
            fill={isGoldNitro ? '#C084FC' : c2}
            opacity="0.95"
          />
          <path
            d="M67 53 L71 67 L74 53 Z"
            fill={isGoldNitro ? '#A855F7' : c2}
            opacity="0.95"
          />
          {/* Supercar silhouette */}
          <path
            d="M44 10 L76 10 L82 26 L80 54 L40 54 L38 26 Z"
            fill={c1}
            stroke={c3}
            strokeWidth="2"
          />
          <path d="M48 22 L72 22 L69 36 L51 36 Z" fill="#0F172A" opacity="0.92" />
          <rect x="44" y="49" width="11" height="3.5" rx="1.5" fill={isGoldNitro ? '#E879F9' : '#FB7185'} />
          <rect x="65" y="49" width="11" height="3.5" rx="1.5" fill={isGoldNitro ? '#E879F9' : '#FB7185'} />
        </svg>
      </div>
    );
  }

  // Meteor Defense preview
  return (
    <div
      className="relative h-20 w-full rounded-xl overflow-hidden flex items-center justify-center border border-white/10"
      style={{
        background:
          'radial-gradient(circle at 50% 85%, #1E1B4B 0%, #090C1C 72%, #050712 100%)',
      }}
    >
      <svg viewBox="0 0 140 68" className="w-full h-full">
        {/* Laser beam */}
        <line
          x1="70"
          y1="44"
          x2="112"
          y2="10"
          stroke={c1}
          strokeWidth="9"
          strokeLinecap="round"
          opacity="0.32"
        />
        <line
          x1="70"
          y1="44"
          x2="112"
          y2="10"
          stroke={c2}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <line
          x1="70"
          y1="44"
          x2="112"
          y2="10"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Turret base */}
        <circle cx="70" cy="48" r="14" fill="#1E293B" stroke={c1} strokeWidth="2.5" />
        <circle cx="70" cy="48" r="6" fill={c2} />
        <circle cx="112" cy="10" r="6" fill={c1} opacity="0.4" />
        <circle cx="112" cy="10" r="2.6" fill="#FFFFFF" />
      </svg>
    </div>
  );
}

export function GameArcadeHub({
  hsk3LessonsMap,
  hsk4LessonsMap,
  wrongWords,
  speechRate,
  isDark = false,
  isAdmin = false,
  coinWallet,
  onUnlockSkin,
  onEquipSkin,
  onRecordGameWrongWord,
  onAwardGameCoins,
  onPushWrongWordsToSrs,
  onOpenRoleplay,
  onClose,
}: GameArcadeHubProps) {
  const { containerRef: arcadeGridRef } = useSpotlightGrid<HTMLDivElement>();
  const [activeGame, setActiveGame] = useState<ActiveMiniGame>('hub');
  const [activeHubTab, setActiveHubTab] = useState<HubTab>('games');
  const [shopNotice, setShopNotice] = useState<string | null>(null);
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
  const [roleplayProgress, setRoleplayProgress] = useState<RoleplayProgress>(
    () => loadRoleplayProgress()
  );

  // Refresh localStorage BEST records whenever returning to the hub
  useEffect(() => {
    if (activeGame === 'hub') {
      setAviatorBest(loadAviatorBestDistance());
      setLanternBest(loadLanternBestScore());
      setDriftBest(loadDriftBestScore());
      setMeteorBest(loadMeteorBestScore());
      setRoleplayProgress(loadRoleplayProgress());
    }
  }, [activeGame]);

  // Auto-dismiss transient shop notice
  useEffect(() => {
    if (!shopNotice) return;
    const timer = window.setTimeout(() => setShopNotice(null), 2400);
    return () => window.clearTimeout(timer);
  }, [shopNotice]);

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

  const equippedAviatorSkin = getEquippedSkinId(coinWallet, 'aviator') as AviatorSkinId;
  const equippedLanternSkin = getEquippedSkinId(coinWallet, 'lantern') as LanternSkinId;
  const equippedDriftSkin = getEquippedSkinId(coinWallet, 'drift') as DriftSkinId;
  const equippedMeteorSkin = getEquippedSkinId(coinWallet, 'meteor') as MeteorSkinId;

  const gameLoadingFallback = (
    <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-3 bg-slate-950/90 text-white">
      <div className="w-10 h-10 rounded-full border-4 border-emerald-400/30 border-t-emerald-400 animate-spin" />
      <p className="text-sm font-bold tracking-wide text-slate-200">
        Đang tải trò chơi...
      </p>
    </div>
  );

  // Sub-game #1: AviatorChineseGame (lazy-loaded)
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
          equippedSkinId={equippedAviatorSkin}
          isAdmin={isAdmin}
          onRecordWrongWord={onRecordGameWrongWord}
          onAwardCoins={(coins) => onAwardGameCoins?.(coins, 'aviator')}
          onPushWrongWordsToSrs={onPushWrongWordsToSrs}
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
          equippedSkinId={equippedLanternSkin}
          isAdmin={isAdmin}
          onRecordWrongWord={onRecordGameWrongWord}
          onAwardCoins={(coins) => onAwardGameCoins?.(coins, 'lantern')}
          onPushWrongWordsToSrs={onPushWrongWordsToSrs}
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
          equippedSkinId={equippedDriftSkin}
          isAdmin={isAdmin}
          onRecordWrongWord={onRecordGameWrongWord}
          onAwardCoins={(coins) => onAwardGameCoins?.(coins, 'drift')}
          onPushWrongWordsToSrs={onPushWrongWordsToSrs}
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
          equippedSkinId={equippedMeteorSkin}
          isAdmin={isAdmin}
          onRecordWrongWord={onRecordGameWrongWord}
          onAwardCoins={(coins) => onAwardGameCoins?.(coins, 'meteor')}
          onPushWrongWordsToSrs={onPushWrongWordsToSrs}
          onBackToArcade={() => setActiveGame('hub')}
          onScoreSaved={(best) => setMeteorBest(best)}
        />
      </Suspense>
    );
  }

  // Sub-game #5: Roleplay Communication (Nhập vai giao tiếp · 情景对话)
  if (activeGame === 'roleplay') {
    return (
      <Suspense fallback={gameLoadingFallback}>
        <RoleplayGame
          speechRate={speechRate}
          isDark={isDark}
          onBackToArcade={() => setActiveGame('hub')}
          onProgressUpdated={(next) => setRoleplayProgress(next)}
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

  const handleUnlockClick = (skin: ArcadeSkinDefinition) => {
    const ok = onUnlockSkin(skin.gameId, skin.id);
    if (ok) {
      setShopNotice(`Đã mở khóa "${skin.name}"! Bấm Trang bị để dùng ngay.`);
    }
  };

  const handleEquipClick = (skin: ArcadeSkinDefinition) => {
    const ok = onEquipSkin(skin.gameId, skin.id);
    if (ok) {
      setShopNotice(`Đang dùng "${skin.name}" cho ${ARCADE_GAME_META[skin.gameId].title}!`);
    }
  };

  const aviatorSkinInfo = getSkinById('aviator', equippedAviatorSkin);
  const lanternSkinInfo = getSkinById('lantern', equippedLanternSkin);
  const driftSkinInfo = getSkinById('drift', equippedDriftSkin);
  const meteorSkinInfo = getSkinById('meteor', equippedMeteorSkin);

  return (
    <div
      data-testid="game-arcade-hub"
      role="dialog"
      aria-modal="true"
      aria-label="Sảnh Game Mini — Giải trí cùng Nguyên"
      className="fixed inset-0 z-[75] flex items-center justify-center p-2.5 sm:p-6 bg-slate-950/75"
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
          className={`flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 px-4 sm:px-6 py-3.5 sm:py-4 border-b ${
            isDark
              ? 'bg-[#131C31] border-slate-800'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center bg-emerald-600 text-white shrink-0"
            >
              <Gamepad2 className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-extrabold tracking-tight truncate">
                Giải trí cùng Nguyên
              </h2>
              <p
                className={`text-[11px] sm:text-sm truncate ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                {activeHubTab === 'games'
                  ? 'Chọn nguồn từ vựng rồi bấm Chơi ngay để luyện phản xạ & kiếm Xu'
                  : 'Dùng Xu học tập mở khóa & trang bị Skin trực tiếp trên 4 Game'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 ml-auto">
            {/* Prominent Coin Balance Badge */}
            <div
              data-testid="arcade-coin-balance"
              title={`Tổng Xu học tập hiện có: ${coinWallet.coins} Xu`}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border font-extrabold text-xs sm:text-sm tabular-nums whitespace-nowrap shadow-sm ${
                isDark
                  ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                  : 'bg-amber-50 border-amber-300 text-amber-700'
              }`}
            >
              <span aria-hidden="true">🪙</span>
              <span>{coinWallet.coins.toLocaleString('vi-VN')} Xu</span>
            </div>

            {/* Skin Shop Tab Toggle Button */}
            <button
              type="button"
              data-testid="arcade-tab-skins"
              aria-pressed={activeHubTab === 'skins'}
              onClick={() =>
                setActiveHubTab((prev) => (prev === 'skins' ? 'games' : 'skins'))
              }
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeHubTab === 'skins'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 border-amber-400 text-white shadow-sm'
                  : isDark
                    ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-amber-400/60 hover:text-amber-200'
                    : 'bg-slate-100 border-slate-200 text-slate-700 hover:border-amber-400 hover:bg-amber-50'
              }`}
            >
              {activeHubTab === 'skins' ? (
                <>
                  <Gamepad2 className="w-4 h-4 shrink-0" />
                  <span>Chọn Game</span>
                </>
              ) : (
                <span>🎨 Kho Skin</span>
              )}
            </button>

            <button
              type="button"
              data-testid="arcade-close-btn"
              aria-label="Đóng Sảnh Game"
              onClick={onClose}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-5">
          {activeHubTab === 'skins' ? (
            /* ==================== SKIN SHOP TAB ==================== */
            <div data-testid="arcade-skin-shop" className="space-y-5">
              {/* Earn Coins Tip + Status Banner */}
              <div
                className={`rounded-xl border p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                  isDark
                    ? 'bg-gradient-to-r from-amber-500/12 via-slate-900/90 to-indigo-500/12 border-amber-500/30'
                    : 'bg-gradient-to-r from-amber-50 via-white to-indigo-50 border-amber-200'
                }`}
              >
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-extrabold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>Kho Skin 4 Game Mini — Đổi hiệu ứng Canvas 2D ngay khi trang bị</span>
                  </p>
                  <p
                    className={`text-[11px] sm:text-xs leading-relaxed ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    Kiếm Xu tự động: <strong>+25 🪙</strong> Luyện nhanh 5p ·{' '}
                    <strong>+40 🪙</strong> Hoàn thành bài ·{' '}
                    <strong>+30–50 🪙</strong> Thi thử ·{' '}
                    <strong>+2 🪙</strong> mỗi thẻ Flashcard/SRS &amp; mỗi câu đúng trong Game.
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="arcade-back-to-games-btn"
                  onClick={() => setActiveHubTab('games')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap self-start sm:self-center ${
                    isDark
                      ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  ← Quay lại chọn Game
                </button>
              </div>

              {shopNotice && (
                <div
                  data-testid="skin-shop-notice"
                  className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-bold flex items-center gap-2 ${
                    isDark
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  }`}
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{shopNotice}</span>
                </div>
              )}

              {/* 4 Games Skin Sections */}
              {ARCADE_GAME_ORDER.map((gameId) => {
                const meta = ARCADE_GAME_META[gameId];
                const skins = getSkinsForGame(gameId);
                const equippedId = getEquippedSkinId(coinWallet, gameId);

                return (
                  <section
                    key={gameId}
                    data-testid={`skin-section-${gameId}`}
                    className={`rounded-2xl border p-4 space-y-3.5 ${
                      isDark
                        ? 'bg-[#162036] border-slate-800'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div>
                        <h3 className="text-sm sm:text-base font-extrabold flex items-center gap-1.5">
                          <span aria-hidden="true">{meta.icon}</span>
                          <span>{meta.title}</span>
                        </h3>
                        <p
                          className={`text-[11px] sm:text-xs mt-0.5 ${
                            isDark ? 'text-slate-400' : 'text-slate-500'
                          }`}
                        >
                          {meta.subtitle}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${
                          isDark
                            ? 'bg-slate-900/70 border-slate-700 text-slate-300'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        Đã mở {coinWallet.unlockedSkins[gameId]?.length ?? 1}/{skins.length}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {skins.map((skin) => {
                        const unlocked = isSkinUnlocked(coinWallet, gameId, skin.id);
                        const equipped = equippedId === skin.id;
                        const canAfford = coinWallet.coins >= skin.price;

                        return (
                          <div
                            key={skin.id}
                            data-testid={`skin-card-${gameId}-${skin.id}`}
                            className={`rounded-xl border p-3 flex flex-col justify-between gap-3 transition-all ${
                              equipped
                                ? isDark
                                  ? 'bg-emerald-500/10 border-emerald-400/60 ring-1 ring-emerald-400/40'
                                  : 'bg-emerald-50/70 border-emerald-400 ring-1 ring-emerald-300'
                                : isDark
                                  ? 'bg-slate-900/65 border-slate-700/80 hover:border-slate-500'
                                  : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="space-y-2.5">
                              <SkinVisualPreview skin={skin} />

                              <div>
                                <div className="flex items-center justify-between gap-1.5">
                                  <h4 className="text-xs sm:text-sm font-extrabold leading-snug">
                                    {skin.name}
                                  </h4>
                                  {skin.price === 0 ? (
                                    <span
                                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                                        isDark
                                          ? 'bg-slate-800 text-slate-300'
                                          : 'bg-slate-200/80 text-slate-700'
                                      }`}
                                    >
                                      Miễn phí
                                    </span>
                                  ) : (
                                    <span
                                      className={`text-[10px] font-extrabold tabular-nums px-1.5 py-0.5 rounded-md shrink-0 ${
                                        isDark
                                          ? 'bg-amber-500/20 text-amber-300'
                                          : 'bg-amber-100 text-amber-800'
                                      }`}
                                    >
                                      {skin.price} 🪙
                                    </span>
                                  )}
                                </div>
                                <p
                                  className={`text-[11px] leading-relaxed mt-1 ${
                                    isDark ? 'text-slate-400' : 'text-slate-600'
                                  }`}
                                >
                                  {skin.tagline}
                                </p>
                              </div>
                            </div>

                            {equipped ? (
                              <div
                                data-testid={`skin-equipped-${gameId}-${skin.id}`}
                                className="w-full py-2 px-3 rounded-xl bg-emerald-600 text-white font-extrabold text-xs inline-flex items-center justify-center gap-1.5 shadow-sm"
                              >
                                <span>✓ Đang dùng</span>
                              </div>
                            ) : unlocked ? (
                              <button
                                type="button"
                                data-testid={`skin-equip-${gameId}-${skin.id}`}
                                onClick={() => handleEquipClick(skin)}
                                className={`w-full py-2 px-3 rounded-xl font-bold text-xs inline-flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
                                  isDark
                                    ? 'bg-slate-800 border-emerald-500/50 text-emerald-300 hover:bg-emerald-600 hover:text-white hover:border-emerald-500'
                                    : 'bg-white border-emerald-400 text-emerald-700 hover:bg-emerald-600 hover:text-white'
                                }`}
                              >
                                <span>Trang bị</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                data-testid={`skin-unlock-${gameId}-${skin.id}`}
                                disabled={!canAfford}
                                title={
                                  canAfford
                                    ? `Mở khóa ${skin.name} với ${skin.price} Xu`
                                    : `Cần thêm ${skin.price - coinWallet.coins} Xu để mở khóa`
                                }
                                onClick={() => handleUnlockClick(skin)}
                                className={`w-full py-2 px-3 rounded-xl font-extrabold text-xs inline-flex items-center justify-center gap-1.5 transition-all ${
                                  canAfford
                                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white shadow-sm cursor-pointer'
                                    : isDark
                                      ? 'bg-slate-800/70 border border-slate-700 text-slate-400 opacity-60 cursor-not-allowed'
                                      : 'bg-slate-200/80 border border-slate-300 text-slate-500 opacity-65 cursor-not-allowed'
                                }`}
                              >
                                <Lock className="w-3.5 h-3.5 shrink-0" />
                                <span>Mở khóa ({skin.price} 🪙)</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            /* ==================== GAMES HUB TAB ==================== */
            <>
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
                  {/* Game #1: Aviator Chinese Game */}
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

                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span
                            className={`inline-flex items-center gap-1.5 font-semibold truncate ${
                              isDark ? 'text-slate-300' : 'text-slate-600'
                            }`}
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ background: aviatorSkinInfo.previewColors[0] }}
                            />
                            <span className="truncate">Skin: {aviatorSkinInfo.name}</span>
                          </span>
                          <span className="text-amber-500 font-bold shrink-0">+2 🪙/câu</span>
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
                      </div>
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

                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span
                            className={`inline-flex items-center gap-1.5 font-semibold truncate ${
                              isDark ? 'text-slate-300' : 'text-slate-600'
                            }`}
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ background: lanternSkinInfo.previewColors[0] }}
                            />
                            <span className="truncate">Skin: {lanternSkinInfo.name}</span>
                          </span>
                          <span className="text-amber-500 font-bold shrink-0">+2 🪙/câu</span>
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
                      </div>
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

                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span
                            className={`inline-flex items-center gap-1.5 font-semibold truncate ${
                              isDark ? 'text-slate-300' : 'text-slate-600'
                            }`}
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ background: driftSkinInfo.previewColors[0] }}
                            />
                            <span className="truncate">Skin: {driftSkinInfo.name}</span>
                          </span>
                          <span className="text-amber-500 font-bold shrink-0">+2 🪙/câu</span>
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
                      </div>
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

                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span
                            className={`inline-flex items-center gap-1.5 font-semibold truncate ${
                              isDark ? 'text-slate-300' : 'text-slate-600'
                            }`}
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ background: meteorSkinInfo.previewColors[0] }}
                            />
                            <span className="truncate">Skin: {meteorSkinInfo.name}</span>
                          </span>
                          <span className="text-amber-500 font-bold shrink-0">+2 🪙/câu</span>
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
                      </div>
                    </article>
                  </HoloTiltCard>

                  {/* Game #5: Roleplay Communication (Nhập vai giao tiếp · 情景对话) */}
                  <HoloTiltCard
                    enableSpotlight
                    foilRoundedClass="rounded-2xl"
                    className="h-full sm:col-span-2 md:col-span-2"
                    data-testid="arcade-holo-roleplay"
                  >
                    <article
                      data-testid="arcade-card-roleplay"
                      className={`h-full rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                        isDark
                          ? 'bg-[#0F2229] border-emerald-500/45 hover:border-emerald-400'
                          : 'bg-white border-emerald-300 hover:border-emerald-500'
                      }`}
                    >
                      <div className="flex items-start gap-4 min-w-0 flex-1">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 shrink-0">
                          <MessageCircle className="w-6 h-6" />
                        </div>

                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base sm:text-lg font-extrabold leading-snug">
                              🎭 Nhập vai giao tiếp ·{' '}
                              <span className="font-cn text-emerald-600 dark:text-emerald-300">
                                情景对话
                              </span>
                            </h3>
                            <span
                              data-testid="arcade-roleplay-stats"
                              className={`text-xs font-bold tabular-nums inline-flex items-center gap-1.5 ${
                                isDark ? 'text-amber-300' : 'text-amber-700'
                              }`}
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              {roleplayProgress.exp} EXP ·{' '}
                              {getCoreNpcProgress(roleplayProgress).completedCount}/8 nhân vật gốc
                            </span>
                          </div>
                          <p
                            className={`text-xs sm:text-sm leading-relaxed ${
                              isDark ? 'text-slate-300' : 'text-slate-600'
                            }`}
                          >
                            Thực chiến hội thoại đời sống chuẩn HSK 3 &amp; HSK 4 cùng 14 nhân vật tại 10 địa điểm quen thuộc — phản xạ chọn câu 3 độ khó (Dễ · Vừa · Khó), tích EXP Tự tin mở khóa người lạ.
                          </p>
                        </div>
                      </div>

                      <div className="sm:w-48 shrink-0">
                        <button
                          type="button"
                          data-testid="arcade-play-roleplay"
                          onClick={() => {
                            if (onOpenRoleplay) {
                              onOpenRoleplay();
                            } else {
                              setActiveGame('roleplay');
                            }
                          }}
                          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer whitespace-nowrap"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>Vào nhập vai</span>
                        </button>
                      </div>
                    </article>
                  </HoloTiltCard>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
