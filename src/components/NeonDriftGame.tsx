import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Car,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  AviatorVocabEntry,
  AviatorVocabSource,
} from '../utils/aviatorGameEngine';
import {
  applyDriftCorrectGate,
  applyDriftWrongGate,
  clampLaneIndex,
  createInitialDriftCounters,
  DEFAULT_ARCADE_LIVES,
  detectSwipeLaneDelta,
  DRIFT_HORIZON_Y_FRAC,
  DriftGamePhase,
  DriftGateQuestion,
  DriftLaneIndex,
  DriftWrongRecord,
  generateDriftGateQuestion,
  getDriftDifficultyForLevel,
  getRoadSliceAtZ,
  loadDriftBestScore,
  mapPointerXToLane,
  recordDriftWrongWord,
  saveDriftBestScore,
} from '../utils/neonDriftEngine';
import { playDriftSfx } from '../utils/neonDriftAudio';
import { speakChinese, stopSpeaking } from '../utils/speech';

import {
  DriftSkinId,
  computeGameCoinReward,
} from '../utils/coinEconomy';
import type { GamePushSrsResult } from './GameArcadeHub';

export interface NeonDriftGameProps {
  primaryPool: AviatorVocabEntry[];
  distractorPool: AviatorVocabEntry[];
  vocabSource: AviatorVocabSource;
  showPinyin: boolean;
  speakOnCorrect: boolean;
  speechRate: number;
  initialLives?: number;
  equippedSkinId?: DriftSkinId;
  isAdmin?: boolean;
  onRecordWrongWord?: (entry: AviatorVocabEntry) => void;
  onAwardCoins?: (coins: number) => void;
  onPushWrongWordsToSrs?: (entries: AviatorVocabEntry[]) => GamePushSrsResult;
  onBackToArcade: () => void;
  onScoreSaved?: (bestScore: number) => void;
}

interface DriftParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'shard' | 'spark' | 'ring';
}

interface FloatingBanner {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

interface CityBuilding {
  xFrac: number;
  wFrac: number;
  hPx: number;
  litSeed: number;
  accentColor: string;
}

interface StarPoint {
  xFrac: number;
  yFrac: number;
  r: number;
  phase: number;
}

interface SpeedStreak {
  xFrac: number;
  yFrac: number;
  len: number;
  speed: number;
}

interface TaillightSample {
  leftX: number;
  rightX: number;
  y: number;
  age: number;
}

interface DriftHudState {
  score: number;
  bestScore: number;
  lives: number;
  combo: number;
  maxCombo: number;
  correctCount: number;
  level: number;
  nitroActive: boolean;
  promptMeaning: string;
  reminderText: string | null;
  levelUpText: string | null;
  isNewBest: boolean;
}

const PARTICLE_POOL_SIZE = 150;
const FLOAT_POOL_SIZE = 10;
const CAR_Z = 0.875;
const GATE_IMPACT_Z = 0.855;
const TAIL_TRAIL_MAX_AGE = 0.22;

const SOURCE_LABELS: Record<AviatorVocabSource, string> = {
  hsk3: 'HSK 3',
  hsk4: 'HSK 4',
  combined: 'HSK 3 + 4',
  wrong: 'Từ hay sai',
};

function createCyberBackdrop(): {
  stars: StarPoint[];
  buildings: CityBuilding[];
  streaks: SpeedStreak[];
} {
  const stars: StarPoint[] = Array.from({ length: 48 }, (_, i) => ({
    xFrac: ((i * 39.3 + 7) % 100) / 100,
    yFrac: ((i * 19.7 + 3) % 31) / 100,
    r: 0.8 + (i % 3) * 0.5,
    phase: i * 0.65,
  }));

  const accents = ['#22D3EE', '#A855F7', '#F472B6', '#38BDF8', '#10B981'];
  const buildings: CityBuilding[] = [];
  let cursor = -0.02;
  let idx = 0;
  while (cursor < 1.04) {
    const wFrac = 0.028 + ((idx * 17) % 5) * 0.009;
    const centerDist = Math.abs(cursor + wFrac * 0.5 - 0.5);
    const heightScale = 0.45 + Math.min(0.65, centerDist * 1.15);
    const hPx = (24 + ((idx * 31) % 62)) * heightScale;
    buildings.push({
      xFrac: cursor,
      wFrac,
      hPx,
      litSeed: idx * 13 + 5,
      accentColor: accents[idx % accents.length],
    });
    cursor += wFrac * 0.88;
    idx += 1;
  }

  const streaks: SpeedStreak[] = Array.from({ length: 18 }, (_, i) => ({
    xFrac: i % 2 === 0 ? 0.02 + ((i * 7) % 14) / 100 : 0.84 + ((i * 7) % 14) / 100,
    yFrac: ((i * 29) % 100) / 100,
    len: 24 + (i % 4) * 14,
    speed: 0.9 + (i % 3) * 0.35,
  }));

  return { stars, buildings, streaks };
}

function HeartBadgeIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-5 h-5 sm:w-6 sm:h-6 shrink-0"
      aria-hidden="true"
    >
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill={filled ? '#EF4444' : 'rgba(255,255,255,0.16)'}
        stroke={filled ? '#FCA5A5' : 'rgba(255,255,255,0.35)'}
        strokeWidth="1.6"
      />
      {filled && (
        <path
          d="M7.5 5.4c-1.4 0-2.5 1-2.8 2.3"
          fill="none"
          stroke="rgba(255,255,255,0.68)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function NeonDriftGame({
  primaryPool,
  distractorPool,
  vocabSource,
  showPinyin,
  speakOnCorrect,
  speechRate,
  initialLives = DEFAULT_ARCADE_LIVES,
  equippedSkinId = 'neon_cyan',
  isAdmin = false,
  onRecordWrongWord,
  onAwardCoins,
  onPushWrongWordsToSrs,
  onBackToArcade,
  onScoreSaved,
}: NeonDriftGameProps) {
  const [phase, setPhase] = useState<DriftGamePhase>('playing');
  const [muted, setMuted] = useState<boolean>(false);
  const [wrongWords, setWrongWords] = useState<DriftWrongRecord[]>([]);
  const [runCoinsEarned, setRunCoinsEarned] = useState<number>(0);
  const [srsPushFeedback, setSrsPushFeedback] = useState<string | null>(null);
  const [hud, setHud] = useState<DriftHudState>(() => ({
    score: 0,
    bestScore: loadDriftBestScore(),
    lives: initialLives,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    level: 1,
    nitroActive: false,
    promptMeaning: '',
    reminderText: null,
    levelUpText: null,
    isNewBest: false,
  }));

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const phaseRef = useRef<DriftGamePhase>('playing');
  const mutedRef = useRef<boolean>(false);
  const runCoinsAwardedRef = useRef<boolean>(false);
  const configRef = useRef({
    primaryPool,
    distractorPool,
    showPinyin,
    speakOnCorrect,
    speechRate,
    equippedSkinId,
    onRecordWrongWord,
    onAwardCoins,
    onScoreSaved,
  });

  useEffect(() => {
    phaseRef.current = phase;
    if (typeof document !== 'undefined') {
      document.body.dataset.state = phase;
    }
  }, [phase]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    configRef.current = {
      primaryPool,
      distractorPool,
      showPinyin,
      speakOnCorrect,
      speechRate,
      equippedSkinId,
      onRecordWrongWord,
      onAwardCoins,
      onScoreSaved,
    };
  }, [
    primaryPool,
    distractorPool,
    showPinyin,
    speakOnCorrect,
    speechRate,
    equippedSkinId,
    onRecordWrongWord,
    onAwardCoins,
    onScoreSaved,
  ]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      if (typeof document !== 'undefined') {
        delete document.body.dataset.state;
      }
    };
  }, []);

  const backdropRef = useRef(createCyberBackdrop());
  const simRef = useRef({
    width: 1280,
    height: 760,
    time: 0,
    roadScroll: 0,
    counters: createInitialDriftCounters(initialLives),
    bestScore: loadDriftBestScore(),
    initialBestBeforeRun: loadDriftBestScore(),
    // Car kinematics
    targetLane: 1 as DriftLaneIndex,
    visualLane: 1,
    driftTilt: 0,
    carBump: 0,
    tailTrail: [] as TaillightSample[],
    // Gate wave state
    waveId: 0,
    activeWave: null as DriftGateQuestion | null,
    gateZ: 0.04,
    gateResolved: false,
    nextWaveTimer: 0.25,
    recentHanzi: [] as string[],
    wrongRecords: [] as DriftWrongRecord[],
    // Feedback & juice
    hitstopTimer: 0,
    shakeTrauma: 0,
    redFlashAlpha: 0,
    nitroFlashAlpha: 0,
    reminderTimer: 0,
    reminderText: null as string | null,
    levelUpTimer: 0,
    levelUpText: null as string | null,
    pendingGameOverTimer: -1,
    // Pointer swipe/tap state
    pointerDown: false,
    activePointerId: -1,
    pointerStartX: 0,
    pointerStartY: 0,
    swipeTriggered: false,
    // Pre-allocated pools
    particles: Array.from({ length: PARTICLE_POOL_SIZE }, (): DriftParticle => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4,
      life: 0,
      maxLife: 0.5,
      color: '#22D3EE',
      kind: 'shard',
    })),
    particleCursor: 0,
    floats: Array.from({ length: FLOAT_POOL_SIZE }, (): FloatingBanner => ({
      active: false,
      x: 0,
      y: 0,
      vy: -62,
      text: '',
      color: '#67E8F9',
      life: 0,
      maxLife: 0.9,
      size: 22,
    })),
    floatCursor: 0,
  });

  const syncHudFromSim = useCallback(() => {
    const s = simRef.current;
    setHud({
      score: s.counters.score,
      bestScore: s.bestScore,
      lives: s.counters.lives,
      combo: s.counters.combo,
      maxCombo: s.counters.maxCombo,
      correctCount: s.counters.correctCount,
      level: s.counters.level,
      nitroActive: s.counters.nitroActive,
      promptMeaning: s.activeWave?.promptMeaning ?? '',
      reminderText: s.reminderTimer > 0 ? s.reminderText : null,
      levelUpText: s.levelUpTimer > 0 ? s.levelUpText : null,
      isNewBest: s.counters.score > 0 && s.counters.score > s.initialBestBeforeRun,
    });
  }, []);

  const spawnParticle = useCallback(
    (
      x: number,
      y: number,
      vx: number,
      vy: number,
      size: number,
      maxLife: number,
      color: string,
      kind: DriftParticle['kind'] = 'shard'
    ) => {
      const s = simRef.current;
      const p = s.particles[s.particleCursor];
      s.particleCursor = (s.particleCursor + 1) % PARTICLE_POOL_SIZE;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = vx;
      p.vy = vy;
      p.size = size;
      p.life = maxLife;
      p.maxLife = maxLife;
      p.color = color;
      p.kind = kind;
    },
    []
  );

  const spawnFloatingText = useCallback(
    (x: number, y: number, text: string, color: string, size = 22) => {
      const s = simRef.current;
      const f = s.floats[s.floatCursor];
      s.floatCursor = (s.floatCursor + 1) % FLOAT_POOL_SIZE;
      f.active = true;
      f.x = x;
      f.y = y;
      f.vy = -66;
      f.text = text;
      f.color = color;
      f.life = 0.92;
      f.maxLife = 0.92;
      f.size = size;
    },
    []
  );

  const setCarLane = useCallback(
    (nextLane: DriftLaneIndex) => {
      const s = simRef.current;
      if (phaseRef.current !== 'playing') return;
      if (nextLane === s.targetLane) return;
      const dir = nextLane > s.targetLane ? 1 : -1;
      s.targetLane = nextLane;
      s.driftTilt = dir * 0.24;
      playDriftSfx('lane_shift', mutedRef.current);

      // Subtle tire drift sparks on lane shift
      const carSlice = getRoadSliceAtZ(CAR_Z, s.width, s.height);
      const carX =
        carSlice.laneCenters[1] + (s.visualLane - 1) * carSlice.laneWidth;
      const carY = carSlice.y + 18;
      for (let i = 0; i < 6; i++) {
        spawnParticle(
          carX + (Math.random() - 0.5) * 28,
          carY,
          -dir * (60 + Math.random() * 110),
          45 + Math.random() * 80,
          2.2 + Math.random() * 2.2,
          0.25 + Math.random() * 0.16,
          s.counters.nitroActive ? '#34D399' : '#38BDF8',
          'spark'
        );
      }
    },
    [spawnParticle]
  );

  const shiftCarLane = useCallback(
    (delta: -1 | 1) => {
      const s = simRef.current;
      setCarLane(clampLaneIndex(s.targetLane + delta));
    },
    [setCarLane]
  );

  const spawnNextWave = useCallback(() => {
    const s = simRef.current;
    const cfg = configRef.current;
    s.waveId += 1;

    const wave = generateDriftGateQuestion(
      s.waveId,
      cfg.primaryPool,
      cfg.distractorPool,
      s.recentHanzi
    );
    if (!wave) return;

    s.activeWave = wave;
    s.gateZ = 0;
    s.gateResolved = false;
    s.recentHanzi = [...s.recentHanzi.slice(-7), wave.target.hanzi];
    syncHudFromSim();
  }, [syncHudFromSim]);

  const resolveGateCollision = useCallback(() => {
    const s = simRef.current;
    if (!s.activeWave || s.gateResolved || phaseRef.current !== 'playing') return;
    s.gateResolved = true;

    const hitLane = s.targetLane;
    const hitGate = s.activeWave.gates[hitLane];
    const target = s.activeWave.target;

    const impactSlice = getRoadSliceAtZ(GATE_IMPACT_Z, s.width, s.height);
    const impactX = impactSlice.laneCenters[hitLane];
    const impactY = impactSlice.y - 26;

    if (hitGate.isCorrect) {
      const { next, pointsEarned, leveledUp, triggeredNitro } =
        applyDriftCorrectGate(s.counters);
      s.counters = next;

      if (next.score > s.bestScore) {
        s.bestScore = saveDriftBestScore(next.score);
        configRef.current.onScoreSaved?.(s.bestScore);
      }

      s.hitstopTimer = 0.032;
      s.shakeTrauma = 0.24;
      s.nitroFlashAlpha = next.nitroActive ? 0.34 : 0.22;
      s.carBump = -10;

      // Emerald-cyan neon energy shatter particles
      for (let i = 0; i < 30; i++) {
        const angle = (Math.PI * 2 * i) / 30 + (Math.random() - 0.5) * 0.24;
        const spd = 110 + Math.random() * 290;
        spawnParticle(
          impactX + (Math.random() - 0.5) * 40,
          impactY,
          Math.cos(angle) * spd,
          Math.sin(angle) * spd - 40,
          3 + Math.random() * 4.5,
          0.38 + Math.random() * 0.32,
          i % 3 === 0 ? '#6EE7B7' : i % 3 === 1 ? '#22D3EE' : '#F0FDFA',
          'shard'
        );
      }
      spawnParticle(impactX, impactY, 0, 0, 20, 0.34, '#34D399', 'ring');

      const suffix = next.nitroActive
        ? ` · NITRO x${next.combo} ⚡`
        : next.combo >= 2
          ? ` · Combo x${next.combo} 🔥`
          : '';
      spawnFloatingText(
        impactX,
        impactY - 24,
        `+${pointsEarned}${suffix}`,
        next.nitroActive ? '#6EE7B7' : '#67E8F9',
        22
      );

      playDriftSfx('correct', mutedRef.current, next.combo);
      if (triggeredNitro) {
        playDriftSfx('nitro', mutedRef.current);
      }
      if (leveledUp) {
        playDriftSfx('levelup', mutedRef.current);
        s.levelUpText = `Cấp ${next.level} · Tăng tốc đường đua!`;
        s.levelUpTimer = 1.6;
      }

      if (configRef.current.speakOnCorrect && !mutedRef.current) {
        speakChinese(target.hanzi, configRef.current.speechRate);
      }

      const diff = getDriftDifficultyForLevel(next.level);
      s.nextWaveTimer = diff.betweenWaveDelaySec;
      syncHudFromSim();
    } else {
      const { next, isGameOver } = applyDriftWrongGate(s.counters);
      s.counters = next;
      s.shakeTrauma = 0.85;
      s.redFlashAlpha = 0.44;
      s.hitstopTimer = 0.05;
      s.carBump = 14;

      s.wrongRecords = recordDriftWrongWord(s.wrongRecords, target);
      setWrongWords([...s.wrongRecords]);
      configRef.current.onRecordWrongWord?.(target);
      const pinyinPart = target.pinyin ? ` (${target.pinyin})` : '';
      s.reminderText = `Đáp án đúng: ${target.hanzi}${pinyinPart}`;
      s.reminderTimer = 1.5;

      // Crimson collision sparks
      for (let i = 0; i < 24; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = 90 + Math.random() * 240;
        spawnParticle(
          impactX,
          impactY,
          Math.cos(angle) * spd,
          Math.sin(angle) * spd,
          2.8 + Math.random() * 4,
          0.36 + Math.random() * 0.28,
          i % 2 === 0 ? '#FB7185' : '#EF4444',
          'shard'
        );
      }
      spawnParticle(impactX, impactY, 0, 0, 18, 0.32, '#EF4444', 'ring');
      spawnFloatingText(impactX, impactY - 22, 'Sai cổng! -1 ❤️', '#FDA4AF', 21);
      playDriftSfx('wrong', mutedRef.current);

      if (isGameOver) {
        const updatedBest = saveDriftBestScore(s.counters.score);
        s.bestScore = updatedBest;
        configRef.current.onScoreSaved?.(updatedBest);
        const earnedCoins = computeGameCoinReward(s.counters.correctCount);
        setRunCoinsEarned(earnedCoins);
        if (!runCoinsAwardedRef.current && earnedCoins > 0) {
          runCoinsAwardedRef.current = true;
          configRef.current.onAwardCoins?.(earnedCoins);
        }
        s.pendingGameOverTimer = 0.52;
      } else {
        s.nextWaveTimer = 0.78;
      }

      syncHudFromSim();
    }
  }, [spawnFloatingText, spawnParticle, syncHudFromSim]);

  const resetAndStartRun = useCallback(() => {
    stopSpeaking();
    const s = simRef.current;
    const savedBest = loadDriftBestScore();
    s.counters = createInitialDriftCounters(initialLives);
    s.bestScore = savedBest;
    s.initialBestBeforeRun = savedBest;
    s.targetLane = 1;
    s.visualLane = 1;
    s.driftTilt = 0;
    s.carBump = 0;
    s.tailTrail = [];
    s.waveId = 0;
    s.activeWave = null;
    s.gateZ = 0;
    s.gateResolved = false;
    s.nextWaveTimer = 0.2;
    s.recentHanzi = [];
    s.wrongRecords = [];
    s.hitstopTimer = 0;
    s.shakeTrauma = 0;
    s.redFlashAlpha = 0;
    s.nitroFlashAlpha = 0;
    s.reminderTimer = 0;
    s.reminderText = null;
    s.levelUpTimer = 0;
    s.levelUpText = null;
    s.pendingGameOverTimer = -1;
    s.pointerDown = false;
    s.activePointerId = -1;
    s.swipeTriggered = false;
    for (const p of s.particles) p.active = false;
    for (const f of s.floats) f.active = false;

    runCoinsAwardedRef.current = false;
    setRunCoinsEarned(0);
    setSrsPushFeedback(null);
    setWrongWords([]);
    setPhase('playing');
    syncHudFromSim();
  }, [initialLives, syncHudFromSim]);

  // Start initial run on mount or when initialLives changes
  useEffect(() => {
    resetAndStartRun();
  }, [resetAndStartRun]);

  // Keyboard controls: ArrowLeft/Right, A/D, P/Escape, M, Enter/Space on Game Over
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (phaseRef.current === 'playing') {
          e.preventDefault();
          setPhase('paused');
        } else if (phaseRef.current === 'paused') {
          e.preventDefault();
          setPhase('playing');
        }
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        setMuted((prev) => !prev);
        return;
      }
      if (
        (e.key === 'Enter' || e.key === ' ') &&
        phaseRef.current === 'gameover'
      ) {
        e.preventDefault();
        resetAndStartRun();
        return;
      }
      if (phaseRef.current !== 'playing') return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        shiftCarLane(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        shiftCarLane(1);
      } else if (e.key === '1') {
        setCarLane(0);
      } else if (e.key === '2') {
        setCarLane(1);
      } else if (e.key === '3') {
        setCarLane(2);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [resetAndStartRun, setCarLane, shiftCarLane]);

  // Unified ResizeObserver + 60fps HTML5 Canvas 2D Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(480, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      simRef.current.width = w;
      simRef.current.height = h;
    };

    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(container);

    let rafId = 0;
    let lastTs = performance.now();
    let idleRendered = false;

    const drawCyberCar = (
      c: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      scale: number,
      tilt: number,
      nitro: boolean,
      t: number
    ) => {
      const carW = Math.max(54, Math.min(82, 74 * scale));
      const carH = carW * 1.18;
      const skin = configRef.current.equippedSkinId;
      const isCyberRed = skin === 'cyber_red';
      const isGoldViolet = skin === 'gold_violet_nitro';

      c.save();
      c.translate(cx, cy);
      c.rotate(tilt);

      // Ground neon underglow (skin-aware)
      const glowGrad = c.createRadialGradient(0, carH * 0.14, 6, 0, carH * 0.14, carW * 0.98);
      if (isGoldViolet) {
        glowGrad.addColorStop(0, nitro ? 'rgba(192, 132, 252, 0.72)' : 'rgba(168, 85, 247, 0.55)');
        glowGrad.addColorStop(0.55, 'rgba(250, 204, 21, 0.24)');
        glowGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      } else if (isCyberRed) {
        glowGrad.addColorStop(0, nitro ? 'rgba(249, 115, 22, 0.68)' : 'rgba(239, 68, 68, 0.52)');
        glowGrad.addColorStop(0.55, 'rgba(244, 63, 94, 0.22)');
        glowGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      } else if (nitro) {
        glowGrad.addColorStop(0, 'rgba(16, 185, 129, 0.58)');
        glowGrad.addColorStop(0.55, 'rgba(34, 211, 238, 0.28)');
        glowGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      } else {
        glowGrad.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
        glowGrad.addColorStop(0.6, 'rgba(139, 92, 246, 0.16)');
        glowGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      }
      c.fillStyle = glowGrad;
      c.beginPath();
      c.ellipse(0, carH * 0.18, carW * 0.96, carH * 0.45, 0, 0, Math.PI * 2);
      c.fill();

      // Twin Exhaust Nitro Flames (always subtle violet flame on Gold Violet Nitro, full boost on Nitro)
      if (nitro || isGoldViolet) {
        const flicker = 0.85 + Math.sin(t * 58) * 0.18;
        const flameLen = carH * (nitro ? 0.66 : 0.36) * flicker;
        const exhaustOffsets = [-carW * 0.21, carW * 0.21];
        for (const ox of exhaustOffsets) {
          const fGrad = c.createLinearGradient(ox, carH * 0.34, ox, carH * 0.34 + flameLen);
          fGrad.addColorStop(0, '#FFFFFF');
          if (isGoldViolet) {
            fGrad.addColorStop(0.28, '#E879F9');
            fGrad.addColorStop(0.65, '#9333EA');
            fGrad.addColorStop(1, 'rgba(147, 51, 234, 0)');
          } else if (isCyberRed) {
            fGrad.addColorStop(0.28, '#FDBA74');
            fGrad.addColorStop(0.65, '#EF4444');
            fGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
          } else {
            fGrad.addColorStop(0.25, '#67E8F9');
            fGrad.addColorStop(0.65, '#10B981');
            fGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
          }
          c.fillStyle = fGrad;
          c.beginPath();
          c.moveTo(ox - 6.5, carH * 0.33);
          c.lineTo(ox + 6.5, carH * 0.33);
          c.lineTo(ox + (Math.random() - 0.5) * 3, carH * 0.34 + flameLen);
          c.closePath();
          c.fill();
        }
      }

      // Rear tires
      c.fillStyle = '#090D1A';
      c.beginPath();
      c.roundRect(-carW * 0.54, carH * 0.02, carW * 0.16, carH * 0.34, 4);
      c.roundRect(carW * 0.38, carH * 0.02, carW * 0.16, carH * 0.34, 4);
      c.fill();

      // Main aerodynamic futuristic chassis (skin-aware)
      const bodyGrad = c.createLinearGradient(0, -carH * 0.52, 0, carH * 0.38);
      if (isCyberRed) {
        bodyGrad.addColorStop(0, '#FECACA');
        bodyGrad.addColorStop(0.26, '#EF4444');
        bodyGrad.addColorStop(0.64, '#7F1D1D');
        bodyGrad.addColorStop(1, '#111827');
      } else if (isGoldViolet) {
        bodyGrad.addColorStop(0, '#FEF9C3');
        bodyGrad.addColorStop(0.3, '#FACC15');
        bodyGrad.addColorStop(0.68, '#B45309');
        bodyGrad.addColorStop(1, '#3B0764');
      } else {
        bodyGrad.addColorStop(0, '#E2E8F0');
        bodyGrad.addColorStop(0.28, '#38BDF8');
        bodyGrad.addColorStop(0.62, '#1E293B');
        bodyGrad.addColorStop(1, '#0F172A');
      }

      c.fillStyle = bodyGrad;
      c.beginPath();
      c.moveTo(-carW * 0.3, -carH * 0.48);
      c.quadraticCurveTo(0, -carH * 0.58, carW * 0.3, -carH * 0.48);
      c.lineTo(carW * 0.48, -carH * 0.05);
      c.lineTo(carW * 0.46, carH * 0.33);
      c.lineTo(-carW * 0.46, carH * 0.33);
      c.lineTo(-carW * 0.48, -carH * 0.05);
      c.closePath();
      c.fill();

      // Chassis neon trim outline
      c.strokeStyle = isGoldViolet
        ? '#E879F9'
        : isCyberRed
          ? '#FB923C'
          : nitro
            ? '#34D399'
            : '#38BDF8';
      c.lineWidth = 2;
      c.stroke();

      // Tinted cockpit canopy
      const glassGrad = c.createLinearGradient(0, -carH * 0.34, 0, carH * 0.08);
      glassGrad.addColorStop(0, '#020617');
      glassGrad.addColorStop(0.5, '#0F172A');
      glassGrad.addColorStop(1, isGoldViolet ? '#3B0764' : isCyberRed ? '#450A0A' : '#1E1B4B');
      c.fillStyle = glassGrad;
      c.beginPath();
      c.moveTo(-carW * 0.24, -carH * 0.28);
      c.quadraticCurveTo(0, -carH * 0.36, carW * 0.24, -carH * 0.28);
      c.lineTo(carW * 0.3, carH * 0.05);
      c.lineTo(-carW * 0.3, carH * 0.05);
      c.closePath();
      c.fill();
      c.strokeStyle = isGoldViolet
        ? 'rgba(254, 240, 138, 0.55)'
        : isCyberRed
          ? 'rgba(252, 165, 165, 0.5)'
          : 'rgba(103, 232, 249, 0.45)';
      c.lineWidth = 1.2;
      c.stroke();

      // Rear carbon spoiler wing
      c.fillStyle = '#0B1120';
      c.strokeStyle = isGoldViolet
        ? '#C084FC'
        : isCyberRed
          ? '#F97316'
          : nitro
            ? '#6EE7B7'
            : '#22D3EE';
      c.lineWidth = 1.6;
      c.beginPath();
      c.roundRect(-carW * 0.5, carH * 0.1, carW, carH * 0.11, 3);
      c.fill();
      c.stroke();

      // Rear diffuser & twin neon taillight bars
      c.fillStyle = '#020617';
      c.beginPath();
      c.roundRect(-carW * 0.36, carH * 0.23, carW * 0.72, carH * 0.11, 3);
      c.fill();

      c.fillStyle = isGoldViolet
        ? 'rgba(192, 132, 252, 0.42)'
        : 'rgba(255, 30, 86, 0.35)';
      c.beginPath();
      c.roundRect(-carW * 0.46, carH * 0.185, carW * 0.32, carH * 0.125, 4);
      c.roundRect(carW * 0.14, carH * 0.185, carW * 0.32, carH * 0.125, 4);
      c.fill();

      c.fillStyle = isGoldViolet ? '#D946EF' : '#FF2A5F';
      c.beginPath();
      c.roundRect(-carW * 0.42, carH * 0.21, carW * 0.24, carH * 0.075, 2.5);
      c.roundRect(carW * 0.18, carH * 0.21, carW * 0.24, carH * 0.075, 2.5);
      c.fill();

      // Bright taillight cores
      c.fillStyle = isGoldViolet ? '#FAE8FF' : '#FFE4E6';
      c.beginPath();
      c.roundRect(-carW * 0.39, carH * 0.228, carW * 0.18, carH * 0.032, 1.5);
      c.roundRect(carW * 0.21, carH * 0.228, carW * 0.18, carH * 0.032, 1.5);
      c.fill();

      c.restore();
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const rawDt = (now - lastTs) / 1000;
      lastTs = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      const s = simRef.current;
      const isPlaying = phaseRef.current === 'playing';

      if (isPlaying) {
        idleRendered = false;
      } else if (
        idleRendered &&
        s.shakeTrauma <= 0 &&
        s.redFlashAlpha <= 0 &&
        s.nitroFlashAlpha <= 0
      ) {
        return;
      }

      s.time += dt;

      // Decay screen juice & HUD timers smoothly
      if (s.shakeTrauma > 0) s.shakeTrauma = Math.max(0, s.shakeTrauma - dt * 2.5);
      if (s.redFlashAlpha > 0) s.redFlashAlpha = Math.max(0, s.redFlashAlpha - dt * 1.7);
      if (s.nitroFlashAlpha > 0) s.nitroFlashAlpha = Math.max(0, s.nitroFlashAlpha - dt * 1.9);
      if (s.carBump !== 0) s.carBump *= Math.exp(-12 * dt);

      if (s.reminderTimer > 0) {
        s.reminderTimer = Math.max(0, s.reminderTimer - dt);
        if (s.reminderTimer === 0) {
          s.reminderText = null;
          syncHudFromSim();
        }
      }
      if (s.levelUpTimer > 0) {
        s.levelUpTimer = Math.max(0, s.levelUpTimer - dt);
        if (s.levelUpTimer === 0) {
          s.levelUpText = null;
          syncHudFromSim();
        }
      }

      // Simulation update during active racing
      if (isPlaying) {
        if (s.pendingGameOverTimer > 0) {
          s.pendingGameOverTimer -= dt;
          if (s.pendingGameOverTimer <= 0) {
            s.pendingGameOverTimer = -1;
            playDriftSfx('gameover', mutedRef.current);
            setPhase('gameover');
            syncHudFromSim();
          }
        }

        if (s.hitstopTimer > 0) {
          s.hitstopTimer = Math.max(0, s.hitstopTimer - dt);
        } else {
          const diff = getDriftDifficultyForLevel(s.counters.level);
          const nitroBoostMul = s.counters.nitroActive ? 1.18 : 1;

          // Scroll perspective road stripes & side grid
          s.roadScroll = (s.roadScroll + dt * diff.roadScrollSpeed * nitroBoostMul * 1.9) % 1;

          // Smooth car horizontal steering & drift bank tilt
          const prevVisual = s.visualLane;
          const lerpFactor = 1 - Math.exp(-18 * dt);
          s.visualLane += (s.targetLane - s.visualLane) * lerpFactor;
          const laneVelocity = (s.visualLane - prevVisual) / Math.max(dt, 0.001);
          const desiredTilt = Math.max(-0.28, Math.min(0.28, laneVelocity * 0.045));
          s.driftTilt += (desiredTilt - s.driftTilt) * (1 - Math.exp(-14 * dt));

          // Record twin red taillight trail samples
          const carSlice = getRoadSliceAtZ(CAR_Z, s.width, s.height);
          const carX =
            carSlice.laneCenters[1] + (s.visualLane - 1) * carSlice.laneWidth;
          const carY = carSlice.y + s.carBump;
          const tailOffset = Math.max(16, Math.min(24, 21 * carSlice.scale));
          s.tailTrail.push({
            leftX: carX - tailOffset,
            rightX: carX + tailOffset,
            y: carY + 20,
            age: 0,
          });
          for (let i = s.tailTrail.length - 1; i >= 0; i--) {
            s.tailTrail[i].age += dt;
            s.tailTrail[i].y += dt * (290 * diff.roadScrollSpeed * nitroBoostMul);
            if (s.tailTrail[i].age >= TAIL_TRAIL_MAX_AGE) {
              s.tailTrail.splice(i, 1);
            }
          }

          // Advance ambient edge speed lines
          for (const st of backdropRef.current.streaks) {
            st.yFrac += dt * st.speed * (s.counters.nitroActive ? 1.55 : 0.72);
            if (st.yFrac > 1.08) st.yFrac = -0.08;
          }

          // Spawn or advance active 3-lane answer gates
          if (s.pendingGameOverTimer < 0 && s.nextWaveTimer > 0) {
            s.nextWaveTimer -= dt;
            if (s.nextWaveTimer <= 0) {
              spawnNextWave();
            }
          } else if (s.activeWave && !s.gateResolved) {
            s.gateZ += diff.gateZSpeed * dt;
            if (s.gateZ >= GATE_IMPACT_Z) {
              resolveGateCollision();
            }
          } else if (s.activeWave && s.gateResolved) {
            // Let passed gates zip smoothly past camera
            s.gateZ += diff.gateZSpeed * 1.8 * dt;
            if (s.gateZ > 1.24) {
              s.activeWave = null;
            }
          }

          // Advance particles
          for (const p of s.particles) {
            if (!p.active) continue;
            p.life -= dt;
            if (p.life <= 0) {
              p.active = false;
              continue;
            }
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 260 * dt;
          }

          // Advance floating score texts
          for (const f of s.floats) {
            if (!f.active) continue;
            f.life -= dt;
            if (f.life <= 0) {
              f.active = false;
              continue;
            }
            f.y += f.vy * dt;
            f.vy *= 0.95;
          }
        }
      }

      // === RENDER CYBERPUNK 3-LANE HIGHWAY ===
      const W = s.width;
      const H = s.height;
      const horizonY = H * DRIFT_HORIZON_Y_FRAC;
      const cx = W * 0.5;
      const topSlice = getRoadSliceAtZ(0, W, H);
      const bottomSlice = getRoadSliceAtZ(1, W, H);

      ctx.save();

      // Trauma-squared screen shake
      if (s.shakeTrauma > 0) {
        const mag = s.shakeTrauma * s.shakeTrauma * 11;
        ctx.translate(
          (Math.random() - 0.5) * 2 * mag,
          (Math.random() - 0.5) * 2 * mag
        );
      }

      // 1. Night Cyberpunk Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 12);
      skyGrad.addColorStop(0, '#040615');
      skyGrad.addColorStop(0.55, '#0E0A2B');
      skyGrad.addColorStop(1, '#23104D');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(-20, -20, W + 40, horizonY + 34);

      // 2. Crisp Starfield
      for (const st of backdropRef.current.stars) {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.time * 2.1 + st.phase));
        ctx.fillStyle = `rgba(224, 242, 254, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(st.xFrac * W, st.yFrac * H, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Horizon Neon Glow Sun / Synthwave Aura
      const sunR = Math.min(110, Math.max(60, W * 0.095));
      const sunGrad = ctx.createRadialGradient(cx, horizonY, sunR * 0.1, cx, horizonY, sunR * 2.4);
      sunGrad.addColorStop(0, s.counters.nitroActive ? 'rgba(52, 211, 153, 0.45)' : 'rgba(56, 189, 248, 0.42)');
      sunGrad.addColorStop(0.42, 'rgba(168, 85, 247, 0.24)');
      sunGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(cx, horizonY, sunR * 2.4, Math.PI, Math.PI * 2);
      ctx.fill();

      // 4. Distant Cyberpunk City Skyline Silhouette with Neon Windows
      for (const b of backdropRef.current.buildings) {
        const bx = b.xFrac * W;
        const bw = b.wFrac * W;
        const by = horizonY - b.hPx;
        ctx.fillStyle = '#09091F';
        ctx.fillRect(bx, by, bw, b.hPx + 2);

        // Subtle roof neon rim
        ctx.fillStyle = b.accentColor;
        ctx.globalAlpha = 0.38;
        ctx.fillRect(bx, by, bw, 1.5);
        ctx.globalAlpha = 1;

        // Tiny glowing office windows
        const cols = Math.max(1, Math.floor(bw / 8));
        const rows = Math.max(1, Math.floor((b.hPx - 8) / 9));
        ctx.fillStyle = b.accentColor;
        for (let r = 0; r < rows; r++) {
          for (let col = 0; col < cols; col++) {
            if ((b.litSeed + r * 7 + col * 11) % 5 === 0) {
              ctx.globalAlpha = 0.45;
              ctx.fillRect(bx + 3 + col * 7, by + 5 + r * 8, 3, 3.5);
            }
          }
        }
        ctx.globalAlpha = 1;
      }

      // 5. Cyber Ground Plane Flanking the Highway
      const groundGrad = ctx.createLinearGradient(0, horizonY, 0, H);
      groundGrad.addColorStop(0, '#130B2E');
      groundGrad.addColorStop(0.45, '#090C22');
      groundGrad.addColorStop(1, '#040614');
      ctx.fillStyle = groundGrad;
      ctx.fillRect(-20, horizonY, W + 40, H - horizonY + 30);

      // 6. Glowing Purple-Blue Perspective Side Grids
      ctx.save();
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.28)';
      ctx.lineWidth = 1.25;

      // Radial vertical perspective grid rays left & right
      for (let i = 1; i <= 7; i++) {
        const topOff = topSlice.roadHalfWidth + i * (W * 0.055);
        const botOff = bottomSlice.roadHalfWidth + i * (W * 0.16);
        ctx.beginPath();
        ctx.moveTo(cx - topOff, horizonY);
        ctx.lineTo(cx - botOff, H + 10);
        ctx.moveTo(cx + topOff, horizonY);
        ctx.lineTo(cx + botOff, H + 10);
        ctx.stroke();
      }

      // Scrolling horizontal perspective grid bars
      const gridLines = 12;
      for (let i = 0; i < gridLines; i++) {
        const z = ((i + s.roadScroll) / gridLines);
        const slice = getRoadSliceAtZ(z, W, H);
        const alpha = 0.08 + z * 0.34;
        ctx.strokeStyle = `rgba(99, 102, 241, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, slice.y);
        ctx.lineTo(cx - slice.roadHalfWidth, slice.y);
        ctx.moveTo(cx + slice.roadHalfWidth, slice.y);
        ctx.lineTo(W, slice.y);
        ctx.stroke();
      }
      ctx.restore();

      // 7. 3-Lane Trapezoid Asphalt Highway Surface
      const roadGrad = ctx.createLinearGradient(0, horizonY, 0, H);
      roadGrad.addColorStop(0, '#0C1229');
      roadGrad.addColorStop(0.55, '#0E1730');
      roadGrad.addColorStop(1, '#080E20');
      ctx.fillStyle = roadGrad;
      ctx.beginPath();
      ctx.moveTo(cx - topSlice.roadHalfWidth, horizonY);
      ctx.lineTo(cx + topSlice.roadHalfWidth, horizonY);
      ctx.lineTo(cx + bottomSlice.roadHalfWidth, bottomSlice.y);
      ctx.lineTo(cx - bottomSlice.roadHalfWidth, bottomSlice.y);
      ctx.closePath();
      ctx.fill();

      // Subtle Illuminated Active Lane Track Highlight
      const laneIdx = s.targetLane;
      const topLaneLeft = cx - topSlice.roadHalfWidth + laneIdx * topSlice.laneWidth;
      const topLaneRight = topLaneLeft + topSlice.laneWidth;
      const botLaneLeft = cx - bottomSlice.roadHalfWidth + laneIdx * bottomSlice.laneWidth;
      const botLaneRight = botLaneLeft + bottomSlice.laneWidth;

      const laneGlow = ctx.createLinearGradient(0, horizonY, 0, H);
      if (s.counters.nitroActive) {
        laneGlow.addColorStop(0, 'rgba(16, 185, 129, 0.04)');
        laneGlow.addColorStop(1, 'rgba(16, 185, 129, 0.22)');
      } else {
        laneGlow.addColorStop(0, 'rgba(34, 211, 238, 0.03)');
        laneGlow.addColorStop(1, 'rgba(34, 211, 238, 0.16)');
      }
      ctx.fillStyle = laneGlow;
      ctx.beginPath();
      ctx.moveTo(topLaneLeft, horizonY);
      ctx.lineTo(topLaneRight, horizonY);
      ctx.lineTo(botLaneRight, bottomSlice.y);
      ctx.lineTo(botLaneLeft, bottomSlice.y);
      ctx.closePath();
      ctx.fill();

      // 8. Scrolling Glowing Dashed Lane Dividers (between Lane 0-1 & Lane 1-2)
      const dashCount = 10;
      for (let i = 0; i < dashCount; i++) {
        const z0 = (i + s.roadScroll) / dashCount;
        const z1 = Math.min(1.04, z0 + 0.052);
        if (z0 <= 0.01) continue;
        const s0 = getRoadSliceAtZ(z0, W, H);
        const s1 = getRoadSliceAtZ(z1, W, H);
        const alpha = Math.min(0.92, 0.15 + z0 * 0.85);

        ctx.strokeStyle = s.counters.nitroActive
          ? `rgba(52, 211, 153, ${alpha.toFixed(3)})`
          : `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(1.5, 4.4 * s0.scale);
        ctx.lineCap = 'round';

        for (const divIdx of [1, 2]) {
          const x0 = cx - s0.roadHalfWidth + divIdx * s0.laneWidth;
          const x1 = cx - s1.roadHalfWidth + divIdx * s1.laneWidth;
          ctx.beginPath();
          ctx.moveTo(x0, s0.y);
          ctx.lineTo(x1, s1.y);
          ctx.stroke();
        }
      }

      // 9. Neon Outer Highway Rails + Horizon Glow Seam (fast dual-pass glow without shadowBlur)
      ctx.save();
      ctx.strokeStyle = s.counters.nitroActive
        ? 'rgba(16, 185, 129, 0.32)'
        : 'rgba(34, 211, 238, 0.30)';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(cx - topSlice.roadHalfWidth, horizonY);
      ctx.lineTo(cx - bottomSlice.roadHalfWidth, bottomSlice.y);
      ctx.moveTo(cx + topSlice.roadHalfWidth, horizonY);
      ctx.lineTo(cx + bottomSlice.roadHalfWidth, bottomSlice.y);
      ctx.stroke();

      ctx.strokeStyle = s.counters.nitroActive ? '#34D399' : '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - topSlice.roadHalfWidth, horizonY);
      ctx.lineTo(cx - bottomSlice.roadHalfWidth, bottomSlice.y);
      ctx.moveTo(cx + topSlice.roadHalfWidth, horizonY);
      ctx.lineTo(cx + bottomSlice.roadHalfWidth, bottomSlice.y);
      ctx.stroke();

      // Horizon neon line
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.28)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(W, horizonY);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(W, horizonY);
      ctx.stroke();
      ctx.restore();

      // 10. Peripheral Speed Lines (subtle normally, intense emerald-cyan in Nitro)
      ctx.save();
      for (const st of backdropRef.current.streaks) {
        ctx.strokeStyle = s.counters.nitroActive
          ? 'rgba(52, 211, 153, 0.45)'
          : 'rgba(129, 140, 248, 0.14)';
        ctx.lineWidth = s.counters.nitroActive ? 2.4 : 1.3;
        const sx = st.xFrac * W;
        const sy = st.yFrac * H;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy + st.len * (s.counters.nitroActive ? 1.8 : 1));
        ctx.stroke();
      }
      ctx.restore();

      // 11. 3 Perspective Holographic Energy Answer Gates (emerging from far horizon z=0 -> car z=1)
      if (s.activeWave && s.gateZ <= 1.18) {
        const gSlice = getRoadSliceAtZ(s.gateZ, W, H);
        const showPy = configRef.current.showPinyin;
        const gateAlpha = Math.max(0.18, Math.min(1, s.gateZ < 0.08 ? 0.18 + (s.gateZ / 0.08) * 0.82 : 1));

        ctx.save();
        ctx.globalAlpha = gateAlpha;

        for (const gate of s.activeWave.gates) {
          const gCenterX = gSlice.laneCenters[gate.lane];
          const isPlayerAligned = gate.lane === s.targetLane && !s.gateResolved;
          const gateW = Math.max(20, gSlice.laneWidth * 0.9);
          const gateAspect = W < 540 ? 0.78 : 0.64;
          const gateH = Math.max(16, gateW * gateAspect);
          const leftX = gCenterX - gateW * 0.5;
          const topY = gSlice.y - gateH;
          const radius = Math.max(3, 10 * gSlice.scale);

          // Gate ground energy reflection
          ctx.fillStyle = isPlayerAligned
            ? 'rgba(34, 211, 238, 0.34)'
            : 'rgba(99, 102, 241, 0.22)';
          ctx.beginPath();
          ctx.ellipse(gCenterX, gSlice.y + 2, gateW * 0.48, Math.max(2, gateH * 0.1), 0, 0, Math.PI * 2);
          ctx.fill();

          // Translucent dark-navy energy portal panel for razor-sharp Hanzi contrast
          const panelGrad = ctx.createLinearGradient(0, topY, 0, gSlice.y);
          panelGrad.addColorStop(0, isPlayerAligned ? 'rgba(8, 47, 73, 0.94)' : 'rgba(15, 23, 52, 0.92)');
          panelGrad.addColorStop(1, isPlayerAligned ? 'rgba(15, 23, 42, 0.86)' : 'rgba(15, 23, 42, 0.78)');
          ctx.fillStyle = panelGrad;
          ctx.beginPath();
          ctx.roundRect(leftX, topY, gateW, gateH, radius);
          ctx.fill();

          // Glowing neon portal arch border & side pylons
          ctx.strokeStyle = isPlayerAligned ? '#22D3EE' : '#818CF8';
          ctx.lineWidth = Math.max(1.2, (isPlayerAligned ? 3.2 : 2.2) * gSlice.scale);
          ctx.beginPath();
          ctx.roundRect(leftX, topY, gateW, gateH, radius);
          ctx.stroke();

          // Top neon energy bar accent
          ctx.fillStyle = isPlayerAligned ? '#67E8F9' : '#A5B4FC';
          ctx.fillRect(leftX + gateW * 0.14, topY - 1, gateW * 0.72, Math.max(1.5, 3.2 * gSlice.scale));

          // Smoothly scaling Hanzi + Optional Pinyin growing continuously with 3D perspective
          if (gateW >= 18) {
            const hanzi = gate.entry.hanzi;
            const charLen = Math.max(1, Array.from(hanzi).length);
            const rawFont =
              charLen <= 1
                ? gateH * 0.56
                : charLen === 2
                  ? gateH * 0.46
                  : charLen === 3
                    ? gateH * 0.36
                    : gateH * 0.29;
            const hanziPx = Math.max(7, Math.min(48, Math.round(rawFont)));

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const showPyNow = showPy && Boolean(gate.entry.pinyin) && gateH >= 24;
            const textCenterY = topY + gateH * (showPyNow ? 0.41 : 0.52);

            ctx.font = `800 ${hanziPx}px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`;
            ctx.lineWidth = Math.max(1.5, 4 * gSlice.scale);
            ctx.strokeStyle = 'rgba(2, 6, 23, 0.92)';
            ctx.lineJoin = 'round';
            ctx.strokeText(hanzi, gCenterX, textCenterY, gateW * 0.88);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(hanzi, gCenterX, textCenterY, gateW * 0.88);

            if (showPyNow && gate.entry.pinyin) {
              const pyPx = Math.max(7, Math.min(19, Math.round(gateH * 0.22)));
              ctx.font = `700 ${pyPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
              ctx.lineWidth = Math.max(1.2, 2.5 * gSlice.scale);
              ctx.strokeStyle = 'rgba(2, 6, 23, 0.92)';
              ctx.strokeText(gate.entry.pinyin, gCenterX, topY + gateH * 0.79, gateW * 0.9);
              ctx.fillStyle = isPlayerAligned ? '#67E8F9' : '#CBD5E1';
              ctx.fillText(gate.entry.pinyin, gCenterX, topY + gateH * 0.79, gateW * 0.9);
            }
          }
        }
        ctx.restore();
      }

      // 12. Twin Red Taillight Ribbons Trailing Behind Car
      if (s.tailTrail.length >= 2) {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 1; i < s.tailTrail.length; i++) {
          const prev = s.tailTrail[i - 1];
          const curr = s.tailTrail[i];
          const lifeFrac = Math.max(0, 1 - curr.age / TAIL_TRAIL_MAX_AGE);
          const alpha = lifeFrac * 0.72;
          const lw = Math.max(2, 6.5 * lifeFrac);

          ctx.strokeStyle = `rgba(255, 42, 95, ${alpha.toFixed(3)})`;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(prev.leftX, prev.y);
          ctx.lineTo(curr.leftX, curr.y);
          ctx.moveTo(prev.rightX, prev.y);
          ctx.lineTo(curr.rightX, curr.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 13. Futuristic Cyberpunk Sports Car
      const carSlice = getRoadSliceAtZ(CAR_Z, W, H);
      const carX =
        carSlice.laneCenters[1] + (s.visualLane - 1) * carSlice.laneWidth;
      const carY = carSlice.y + s.carBump;
      drawCyberCar(
        ctx,
        carX,
        carY,
        carSlice.scale,
        s.driftTilt,
        s.counters.nitroActive,
        s.time
      );

      // 14. Pooled Neon Shatter Particles, Drift Sparks & Shockwave Rings
      for (const p of s.particles) {
        if (!p.active) continue;
        const frac = Math.max(0, p.life / p.maxLife);
        ctx.save();
        if (p.kind === 'ring') {
          const ringR = p.size + (1 - frac) * 78;
          ctx.globalAlpha = frac * 0.85;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3.5 * frac;
          ctx.beginPath();
          ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.globalAlpha = frac;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1.2, p.size * frac), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 15. Floating Score / Combo / Nitro Callouts
      for (const f of s.floats) {
        if (!f.active) continue;
        const frac = Math.max(0, f.life / f.maxLife);
        ctx.save();
        ctx.globalAlpha = Math.min(1, frac * 1.35);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `800 ${f.size}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(2, 6, 23, 0.92)';
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }

      // 16. Brief Nitro Surge or Red Impact Vignette
      if (s.nitroFlashAlpha > 0.01) {
        const vig = ctx.createRadialGradient(
          W * 0.5,
          H * 0.55,
          Math.min(W, H) * 0.25,
          W * 0.5,
          H * 0.55,
          Math.max(W, H) * 0.72
        );
        vig.addColorStop(0, 'rgba(16, 185, 129, 0)');
        vig.addColorStop(1, `rgba(16, 185, 129, ${s.nitroFlashAlpha.toFixed(3)})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);
      }

      if (s.redFlashAlpha > 0.01) {
        const vig = ctx.createRadialGradient(
          W * 0.5,
          H * 0.5,
          Math.min(W, H) * 0.22,
          W * 0.5,
          H * 0.5,
          Math.max(W, H) * 0.72
        );
        vig.addColorStop(0, 'rgba(239, 68, 68, 0)');
        vig.addColorStop(1, `rgba(220, 38, 38, ${s.redFlashAlpha.toFixed(3)})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);
      }

      ctx.restore();

      if (
        !isPlaying &&
        s.shakeTrauma <= 0 &&
        s.redFlashAlpha <= 0 &&
        s.nitroFlashAlpha <= 0
      ) {
        idleRendered = true;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [resolveGateCollision, spawnNextWave, syncHudFromSim]);

  // Unified Pointer Controls: Swipe Left/Right OR Tap/Click directly onto Left/Center/Right lane
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (phaseRef.current !== 'playing') return;
      e.currentTarget.setPointerCapture(e.pointerId);
      const s = simRef.current;
      s.pointerDown = true;
      s.activePointerId = e.pointerId;
      s.pointerStartX = e.clientX;
      s.pointerStartY = e.clientY;
      s.swipeTriggered = false;
    },
    []
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const s = simRef.current;
      if (!s.pointerDown || e.pointerId !== s.activePointerId || s.swipeTriggered) {
        return;
      }
      if (phaseRef.current !== 'playing') return;

      const dx = e.clientX - s.pointerStartX;
      const dy = e.clientY - s.pointerStartY;
      const swipeDelta = detectSwipeLaneDelta(dx, dy, 26);
      if (swipeDelta !== 0) {
        s.swipeTriggered = true;
        shiftCarLane(swipeDelta);
      }
    },
    [shiftCarLane]
  );

  const handlePointerUpOrCancel = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const s = simRef.current;
      if (e.pointerId !== s.activePointerId) return;
      const wasSwipe = s.swipeTriggered;
      s.pointerDown = false;
      s.activePointerId = -1;
      s.swipeTriggered = false;

      if (!wasSwipe && phaseRef.current === 'playing' && e.type === 'pointerup') {
        const rect = e.currentTarget.getBoundingClientRect();
        const lane = mapPointerXToLane(e.clientX, rect.left, rect.width);
        setCarLane(lane);
      }
    },
    [setCarLane]
  );

  return (
    <div
      ref={containerRef}
      data-testid="neon-drift-game"
      role="dialog"
      aria-modal="true"
      aria-label="Game Đua Xe 3 Làn Chuyển Đạo"
      className="fixed inset-0 z-[80] overflow-hidden bg-[#040615] text-white select-none"
    >
      {/* Interactive Full-Viewport 60fps Canvas (touch-action: none prevents mobile scroll on swipe) */}
      <canvas
        ref={canvasRef}
        data-testid="drift-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        style={{ touchAction: 'none' }}
        className="block w-full h-full cursor-pointer touch-none select-none"
      />

      {/* Pointer-Pass-Through HUD Overlay */}
      <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-4">
        {/* Top Row: Left Stats + Right Controls */}
        <div className="flex items-start justify-between gap-2">
          {/* Left Cluster: Compact ❤️ xN, Score, Level, Combo & Nitro */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#070B1E]/90 border border-cyan-400/35 shadow-lg">
              <div
                data-testid="drift-lives"
                aria-label={`Còn ${hud.lives} mạng tim`}
                className="flex items-center gap-1.5 shrink-0"
              >
                <HeartBadgeIcon filled={hud.lives > 0} />
                <span
                  className={`text-base sm:text-lg font-extrabold tabular-nums leading-none ${
                    hud.lives <= 2 ? 'text-rose-300' : 'text-white'
                  }`}
                >
                  x{hud.lives}
                </span>
              </div>
              <div className="h-5 w-px bg-cyan-300/25" aria-hidden="true" />
              <div className="flex items-baseline gap-1.5">
                <span className="text-[11px] font-semibold text-cyan-200/80">Điểm</span>
                <span
                  data-testid="drift-score"
                  className="text-xl sm:text-2xl font-extrabold tabular-nums text-cyan-300 leading-none"
                >
                  {hud.score}
                </span>
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-slate-300 tabular-nums">
                · Lv.{hud.level}
              </span>
            </div>

            {/* Live Meta, Combo & Nitro Status */}
            <div className="flex items-center gap-2 px-1 text-xs font-bold flex-wrap">
              <span className="text-cyan-100/80">
                {SOURCE_LABELS[vocabSource]} · BEST {hud.bestScore}
              </span>
              {hud.combo >= 2 && (
                <span
                  data-testid="drift-combo"
                  className="inline-flex items-center gap-1 text-amber-300 font-extrabold"
                >
                  <Flame className="w-3.5 h-3.5 text-orange-400" />
                  Combo x{hud.combo}
                </span>
              )}
              {hud.nitroActive && (
                <span
                  data-testid="drift-nitro-badge"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/25 border border-emerald-400/60 text-emerald-300 text-[11px] font-extrabold"
                >
                  <Zap className="w-3 h-3 fill-current" />
                  NITRO
                </span>
              )}
            </div>
          </div>

          {/* Right Cluster: Pause, Mute, Back to Arcade */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              tabIndex={-1}
              data-testid="drift-pause-btn"
              aria-label={phase === 'paused' ? 'Tiếp tục đua' : 'Tạm dừng'}
              title={phase === 'paused' ? 'Tiếp tục (P)' : 'Tạm dừng (P)'}
              onClick={(e) => {
                e.currentTarget.blur();
                setPhase((prev) => (prev === 'paused' ? 'playing' : 'paused'));
              }}
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#0B122B]/90 hover:bg-[#17224C] border border-cyan-400/35 text-cyan-100 transition-colors cursor-pointer"
            >
              {phase === 'paused' ? (
                <Play className="w-4.5 h-4.5" />
              ) : (
                <Pause className="w-4.5 h-4.5" />
              )}
            </button>
            <button
              type="button"
              tabIndex={-1}
              data-testid="drift-mute-btn"
              aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              title={muted ? 'Bật âm thanh (M)' : 'Tắt âm thanh (M)'}
              onClick={(e) => {
                e.currentTarget.blur();
                setMuted((prev) => !prev);
              }}
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#0B122B]/90 hover:bg-[#17224C] border border-cyan-400/35 text-cyan-100 transition-colors cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4.5 h-4.5 text-rose-300" />
              ) : (
                <Volume2 className="w-4.5 h-4.5" />
              )}
            </button>
            <button
              type="button"
              tabIndex={-1}
              data-testid="drift-back-btn"
              aria-label="Về Sảnh Game"
              title="Về Sảnh Game"
              onClick={(e) => {
                e.currentTarget.blur();
                stopSpeaking();
                onBackToArcade();
              }}
              className="h-10 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 bg-[#0B122B]/90 hover:bg-[#17224C] border border-cyan-400/35 text-cyan-100 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Sảnh Game</span>
            </button>
          </div>
        </div>

        {/* Upper Sky Center (Above Horizon): High-Contrast Vietnamese Meaning Prompt */}
        <div className="flex flex-col items-center text-center mt-1 sm:mt-2 mb-auto px-2">
          {hud.promptMeaning && (
            <div
              data-testid="drift-prompt"
              className="max-w-xl px-5 py-2.5 rounded-2xl bg-[#070B1E]/90 border border-cyan-400/45 shadow-[0_8px_28px_rgba(0,0,0,0.65)]"
            >
              <p className="text-[11px] font-semibold text-cyan-300 tracking-wide">
                Đánh lái vào cổng chữ Hán đúng nghĩa
              </p>
              <h2
                style={{ textShadow: '0 2px 10px rgba(0,0,0,0.9)' }}
                className="text-xl sm:text-3xl font-extrabold text-white leading-snug mt-0.5 text-balance"
              >
                {hud.promptMeaning}
              </h2>
            </div>
          )}

          {/* 1.5s Mistake Reminder Banner */}
          {hud.reminderText && (
            <div
              data-testid="drift-reminder"
              role="status"
              className="mt-2.5 px-4 py-2 rounded-xl bg-rose-950 border border-rose-400/70 text-rose-100 text-sm sm:text-base font-extrabold shadow-xl"
            >
              {hud.reminderText}
            </div>
          )}

          {/* Brief Level-Up Banner */}
          {hud.levelUpText && !hud.reminderText && (
            <div
              role="status"
              className="mt-2.5 px-4 py-1.5 rounded-xl bg-cyan-950 border border-cyan-400/65 text-cyan-200 text-sm font-extrabold shadow-lg"
            >
              ⚡ {hud.levelUpText}
            </div>
          )}
        </div>

        {/* Quiet Single-Line Bottom Control Hint */}
        <div className="text-center pb-0.5">
          <p className="sm:hidden text-[11px] font-medium text-cyan-100/75 whitespace-nowrap">
            Vuốt ngang hoặc chạm làn Trái / Giữa / Phải để đánh lái
          </p>
          <p className="hidden sm:block text-xs font-medium text-cyan-100/70">
            Phím ← / →, A / D, vuốt ngang hoặc chạm thẳng làn Trái / Giữa / Phải để chuyển làn
          </p>
        </div>
      </div>

      {/* Pause Modal (Solid High-Contrast Card) */}
      {phase === 'paused' && (
        <div
          data-testid="drift-pause-modal"
          className="fixed inset-0 z-20 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md"
        >
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 text-white border-2 border-cyan-400/60 p-6 text-center shadow-2xl space-y-5">
            <div>
              <h3 className="text-2xl font-extrabold text-white">
                Đang tạm dừng
              </h3>
              <p className="text-sm text-slate-300 mt-1">
                Điểm hiện tại: <strong className="text-cyan-300 tabular-nums">{hud.score}</strong> · ❤️ x{hud.lives}
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setPhase('playing')}
                className="w-full py-2.5 px-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Tiếp tục đua</span>
              </button>
              <button
                type="button"
                onClick={resetAndStartRun}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Đua lại từ đầu</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  onBackToArcade();
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Về Sảnh Game</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Modal (Solid High-Contrast Non-Transparent Card) */}
      {phase === 'gameover' && (
        <div
          data-testid="drift-gameover-modal"
          className="fixed inset-0 z-20 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md"
        >
          <div className="w-full max-w-md max-h-[90dvh] flex flex-col rounded-2xl bg-slate-900 text-white border-2 border-cyan-400/60 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="px-6 pt-6 pb-4 text-center border-b border-slate-800 bg-slate-900">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400/50 mb-2.5">
                <Car className="w-6 h-6 text-cyan-300" />
              </div>
              <h3 className="text-2xl font-extrabold text-white">
                Về đích chặng đua Neon!
              </h3>
              {hud.isNewBest && (
                <p className="text-xs font-extrabold text-cyan-300 mt-1">
                  🏆 Kỷ lục đua xe mới đã được lưu!
                </p>
              )}

              {/* 3 Solid High-Contrast Stat Tiles */}
              <div className="grid grid-cols-3 gap-2.5 mt-4">
                <div className="rounded-xl bg-slate-800 border border-slate-700 py-2.5 px-2">
                  <p className="text-[11px] font-semibold text-slate-300">Điểm số</p>
                  <p
                    data-testid="drift-final-score"
                    className="text-xl font-extrabold tabular-nums text-cyan-300 mt-0.5"
                  >
                    {hud.score}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-800 border border-cyan-400/50 py-2.5 px-2">
                  <p className="text-[11px] font-semibold text-cyan-200 inline-flex items-center justify-center gap-1">
                    <Trophy className="w-3 h-3 text-amber-400" />
                    BEST
                  </p>
                  <p
                    data-testid="drift-final-best"
                    className="text-xl font-extrabold tabular-nums text-amber-300 mt-0.5"
                  >
                    {hud.bestScore}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-800 border border-slate-700 py-2.5 px-2">
                  <p className="text-[11px] font-semibold text-slate-300">Vượt đúng</p>
                  <p
                    data-testid="drift-final-correct"
                    className="text-xl font-extrabold tabular-nums text-emerald-300 mt-0.5"
                  >
                    {hud.correctCount} cổng
                  </p>
                </div>
              </div>
            </div>

            {/* Wrong Words Review List with Coins & Push to SRS */}
            <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 space-y-2.5 bg-slate-900">
              <div
                data-testid="drift-gameover-coins"
                className="flex items-center justify-between gap-2 rounded-xl bg-amber-500/15 border border-amber-400/40 px-3.5 py-2 text-xs font-extrabold text-amber-200"
              >
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true">🪙</span>
                  <span>Xu học tập kiếm được</span>
                </span>
                <span className="tabular-nums text-amber-300">
                  +{runCoinsEarned} 🪙
                </span>
              </div>

              {wrongWords.length > 0 && onPushWrongWordsToSrs && (
                <button
                  type="button"
                  data-testid="drift-push-srs-btn"
                  disabled={!isAdmin || Boolean(srsPushFeedback)}
                  onClick={() => {
                    const res = onPushWrongWordsToSrs(
                      wrongWords.map((w) => w.entry)
                    );
                    if (res.ok) {
                      setSrsPushFeedback(
                        `✓ Đã đẩy ${res.count} từ vào SRS ôn ngay!`
                      );
                    }
                  }}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    srsPushFeedback
                      ? 'bg-emerald-600 text-white'
                      : isAdmin
                        ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm cursor-pointer'
                        : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span>
                    {srsPushFeedback ??
                      (isAdmin
                        ? '🧠 Đẩy toàn bộ từ sai vào SRS ôn ngay'
                        : '🧠 Đăng nhập Admin để đẩy từ sai vào SRS')}
                  </span>
                </button>
              )}

              <p className="text-xs font-bold text-slate-300">
                {wrongWords.length > 0
                  ? `Các từ vừa đi nhầm cổng (${wrongWords.length} từ) — Đã lưu vào Từ hay sai:`
                  : 'Xuất sắc! Bạn vượt cổng chuẩn xác không sai từ nào.'}
              </p>

              {wrongWords.map((item) => (
                <div
                  key={item.entry.id}
                  data-testid="drift-wrong-word-row"
                  className="flex items-center justify-between gap-3 rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-cn text-lg font-extrabold text-white">
                        {item.entry.hanzi}
                      </span>
                      {item.entry.pinyin && (
                        <span className="text-xs font-semibold text-cyan-300">
                          {item.entry.pinyin}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 truncate mt-0.5">
                      {item.entry.meaning}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Nghe phát âm ${item.entry.hanzi}`}
                    onClick={() => speakChinese(item.entry.hanzi, speechRate)}
                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-200 shrink-0 transition-colors cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Solid Footer Action Buttons */}
            <div className="px-6 py-4 border-t border-slate-800 bg-slate-950 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                data-start="true"
                data-testid="drift-replay-btn"
                onClick={resetAndStartRun}
                className="flex-1 py-2.5 px-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>🏎️ Đua lại ngay</span>
              </button>
              <button
                type="button"
                data-testid="drift-gameover-back-btn"
                onClick={() => {
                  stopSpeaking();
                  onBackToArcade();
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>↩ Về Sảnh Game</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
