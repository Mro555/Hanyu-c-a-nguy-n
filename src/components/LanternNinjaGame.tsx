import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AviatorVocabEntry,
  AviatorVocabSource,
} from '../utils/aviatorGameEngine';
import {
  applyLanternCorrectSlash,
  applyLanternMistake,
  computeWaveLaunchKinematics,
  createInitialLanternCounters,
  generateLanternWaveQuestion,
  getLanternDifficultyForLevel,
  LANTERN_DEFAULT_LIVES,
  LanternGamePhase,
  LanternOption,
  LanternRunCounters,
  LanternWaveQuestion,
  LanternWrongRecord,
  loadLanternBestScore,
  recordLanternWrongWord,
  saveLanternBestScore,
  segmentIntersectsCircle,
} from '../utils/lanternNinjaEngine';
import { playLanternSfx } from '../utils/lanternAudio';
import { speakChinese, stopSpeaking } from '../utils/speech';

import {
  LanternSkinId,
  computeGameCoinReward,
} from '../utils/coinEconomy';
import type { GamePushSrsResult } from './GameArcadeHub';

export interface LanternNinjaGameProps {
  primaryPool: AviatorVocabEntry[];
  distractorPool: AviatorVocabEntry[];
  vocabSource: AviatorVocabSource;
  showPinyin: boolean;
  speakOnCorrect: boolean;
  speechRate: number;
  initialLives?: number;
  equippedSkinId?: LanternSkinId;
  isAdmin?: boolean;
  onRecordWrongWord?: (entry: AviatorVocabEntry) => void;
  onAwardCoins?: (coins: number) => void;
  onPushWrongWordsToSrs?: (entries: AviatorVocabEntry[]) => GamePushSrsResult;
  onBackToArcade: () => void;
  onScoreSaved?: (bestScore: number) => void;
}

interface FlyingEntity {
  id: string;
  kind: 'lantern' | 'bomb';
  option?: LanternOption;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  delayRemaining: number;
  launched: boolean;
  slashed: boolean;
  swayPhase: number;
  colorVariant: 'crimson' | 'amber';
  rotation: number;
  vr: number;
}

interface SlicedHalf {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  vAngle: number;
  side: -1 | 1;
  colorVariant: 'crimson' | 'amber';
  hanzi: string;
  life: number;
  maxLife: number;
}

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  gravity: number;
  kind: 'spark' | 'smoke' | 'ring';
}

interface FloatingText {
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

interface Firefly {
  xRatio: number;
  yRatio: number;
  r: number;
  phase: number;
  speedX: number;
  speedY: number;
}

interface BgSkyLantern {
  xRatio: number;
  yRatio: number;
  scale: number;
  speedY: number;
  phase: number;
}

interface StarDot {
  xRatio: number;
  yRatio: number;
  r: number;
  phase: number;
}

interface HudState {
  score: number;
  bestScore: number;
  lives: number;
  combo: number;
  maxCombo: number;
  correctCount: number;
  level: number;
  promptMeaning: string;
  reminderText: string | null;
  levelUpText: string | null;
  isNewBest: boolean;
}

const PARTICLE_POOL_SIZE = 140;
const SLICED_POOL_SIZE = 24;
const FLOAT_POOL_SIZE = 12;
const TRAIL_MAX_AGE = 0.165;

const SOURCE_LABELS: Record<AviatorVocabSource, string> = {
  hsk3: 'HSK 3',
  hsk4: 'HSK 4',
  combined: 'HSK 3 + 4',
  wrong: 'Từ hay sai',
};

function createAmbientWorld(): {
  stars: StarDot[];
  fireflies: Firefly[];
  bgLanterns: BgSkyLantern[];
} {
  const stars: StarDot[] = Array.from({ length: 46 }, (_, i) => ({
    xRatio: ((i * 37.7 + 11) % 100) / 100,
    yRatio: ((i * 23.3 + 5) % 62) / 100,
    r: 0.8 + (i % 3) * 0.55,
    phase: i * 0.7,
  }));

  const fireflies: Firefly[] = Array.from({ length: 20 }, (_, i) => ({
    xRatio: ((i * 53.1 + 7) % 100) / 100,
    yRatio: 0.25 + ((i * 31.7) % 68) / 100,
    r: 1.5 + (i % 3) * 0.85,
    phase: i * 1.15,
    speedX: (i % 2 === 0 ? 1 : -1) * (0.004 + (i % 4) * 0.0018),
    speedY: -0.0035 - (i % 3) * 0.0015,
  }));

  const bgLanterns: BgSkyLantern[] = Array.from({ length: 7 }, (_, i) => ({
    xRatio: 0.08 + ((i * 15.3) % 86) / 100,
    yRatio: 0.18 + ((i * 19.7) % 72) / 100,
    scale: 0.55 + (i % 3) * 0.22,
    speedY: 0.008 + (i % 3) * 0.003,
    phase: i * 1.4,
  }));

  return { stars, fireflies, bgLanterns };
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 transition-transform duration-200"
      aria-hidden="true"
    >
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill={filled ? '#EF4444' : 'rgba(255,255,255,0.12)'}
        stroke={filled ? '#FCA5A5' : 'rgba(255,255,255,0.32)'}
        strokeWidth="1.6"
      />
      {filled && (
        <path
          d="M7.5 5.4c-1.4 0-2.5 1-2.8 2.3"
          fill="none"
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function LanternNinjaGame({
  primaryPool,
  distractorPool,
  vocabSource,
  showPinyin,
  speakOnCorrect,
  speechRate,
  initialLives = LANTERN_DEFAULT_LIVES,
  equippedSkinId = 'classic_gold',
  isAdmin = false,
  onRecordWrongWord,
  onAwardCoins,
  onPushWrongWordsToSrs,
  onBackToArcade,
  onScoreSaved,
}: LanternNinjaGameProps) {
  const [phase, setPhase] = useState<LanternGamePhase>('playing');
  const [muted, setMuted] = useState<boolean>(false);
  const [wrongWords, setWrongWords] = useState<LanternWrongRecord[]>([]);
  const [runCoinsEarned, setRunCoinsEarned] = useState<number>(0);
  const [srsPushFeedback, setSrsPushFeedback] = useState<string | null>(null);
  const [hud, setHud] = useState<HudState>(() => ({
    score: 0,
    bestScore: loadLanternBestScore(),
    lives: initialLives,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    level: 1,
    promptMeaning: '',
    reminderText: null,
    levelUpText: null,
    isNewBest: false,
  }));

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const phaseRef = useRef<LanternGamePhase>('playing');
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

  // Clean up body data-state and speech on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      if (typeof document !== 'undefined') {
        delete document.body.dataset.state;
      }
    };
  }, []);

  // Mutable 60fps simulation state (zero React reconciliation per frame)
  const ambientRef = useRef(createAmbientWorld());
  const simRef = useRef({
    width: 1280,
    height: 760,
    time: 0,
    counters: createInitialLanternCounters(initialLives),
    bestScore: loadLanternBestScore(),
    initialBestBeforeRun: loadLanternBestScore(),
    waveId: 0,
    activeWave: null as LanternWaveQuestion | null,
    waveResolved: false,
    nextWaveTimer: 0.35,
    currentGravity: getLanternDifficultyForLevel(1).gravityPxPerSec2,
    recentHanzi: [] as string[],
    entities: [] as FlyingEntity[],
    wrongRecords: [] as LanternWrongRecord[],
    // Juice & FX
    hitstopTimer: 0,
    shakeTrauma: 0,
    redFlashAlpha: 0,
    reminderTimer: 0,
    reminderText: null as string | null,
    levelUpTimer: 0,
    levelUpText: null as string | null,
    pendingGameOverTimer: -1,
    // Pointer slash tracking
    pointerDown: false,
    activePointerId: -1,
    lastPointerX: 0,
    lastPointerY: 0,
    trail: [] as TrailPoint[],
    // Pre-allocated object pools
    particles: Array.from({ length: PARTICLE_POOL_SIZE }, (): Particle => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 3,
      life: 0,
      maxLife: 0.5,
      color: '#FCD34D',
      gravity: 160,
      kind: 'spark',
    })),
    particleCursor: 0,
    slicedHalves: Array.from({ length: SLICED_POOL_SIZE }, (): SlicedHalf => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      radius: 44,
      angle: 0,
      vAngle: 0,
      side: -1,
      colorVariant: 'crimson',
      hanzi: '',
      life: 0,
      maxLife: 0.8,
    })),
    slicedCursor: 0,
    floats: Array.from({ length: FLOAT_POOL_SIZE }, (): FloatingText => ({
      active: false,
      x: 0,
      y: 0,
      vy: -55,
      text: '',
      color: '#FDE68A',
      life: 0,
      maxLife: 0.9,
      size: 20,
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
      gravity: number,
      kind: Particle['kind'] = 'spark'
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
      p.gravity = gravity;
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
      f.vy = -58;
      f.text = text;
      f.color = color;
      f.life = 0.95;
      f.maxLife = 0.95;
      f.size = size;
    },
    []
  );

  const spawnSlicedHalves = useCallback(
    (entity: FlyingEntity, slashAngle: number) => {
      const s = simRef.current;
      const hanzi = entity.option?.entry.hanzi ?? '';
      const sides: Array<-1 | 1> = [-1, 1];
      for (const side of sides) {
        const h = s.slicedHalves[s.slicedCursor];
        s.slicedCursor = (s.slicedCursor + 1) % SLICED_POOL_SIZE;
        h.active = true;
        h.x = entity.x + side * 8;
        h.y = entity.y;
        h.vx = entity.vx + side * (115 + Math.random() * 55);
        h.vy = Math.min(entity.vy - 40, -90);
        h.radius = entity.radius;
        h.angle = slashAngle * 0.25 + side * 0.14;
        h.vAngle = side * (2.6 + Math.random() * 1.4);
        h.side = side;
        h.colorVariant = entity.colorVariant;
        h.hanzi = hanzi;
        h.life = 0.9;
        h.maxLife = 0.9;
      }
    },
    []
  );

  const spawnNextWave = useCallback(() => {
    const s = simRef.current;
    const cfg = configRef.current;
    s.waveId += 1;

    const wave = generateLanternWaveQuestion(
      s.waveId,
      cfg.primaryPool,
      cfg.distractorPool,
      s.counters.level,
      s.recentHanzi
    );
    if (!wave) return;

    s.activeWave = wave;
    s.waveResolved = false;
    s.recentHanzi = [...s.recentHanzi.slice(-7), wave.target.hanzi];

    const diff = getLanternDifficultyForLevel(s.counters.level);
    // Responsive gravity scaled to viewport height so mobile & desktop have identical comfortable hang time
    const heightScale = Math.max(0.78, Math.min(1.18, s.height / 760));
    s.currentGravity = diff.gravityPxPerSec2 * heightScale;

    const totalItems = wave.options.length + (wave.hasBomb ? 1 : 0);
    const specs = computeWaveLaunchKinematics(
      totalItems,
      s.width,
      s.height,
      s.currentGravity
    );

    const baseRadius = s.width < 460 ? 41 : s.width < 768 ? 46 : 52;
    const entities: FlyingEntity[] = [];

    wave.options.forEach((opt, idx) => {
      const spec = specs[idx];
      entities.push({
        id: opt.id,
        kind: 'lantern',
        option: opt,
        x: spec.x,
        y: spec.y,
        vx: spec.vx,
        vy: spec.vy,
        radius: baseRadius,
        delayRemaining: spec.delaySec,
        launched: false,
        slashed: false,
        swayPhase: spec.swayPhase,
        colorVariant: idx % 2 === 0 ? 'crimson' : 'amber',
        rotation: 0,
        vr: (Math.random() - 0.5) * 0.45,
      });
    });

    if (wave.hasBomb && specs[wave.options.length]) {
      const bombSpec = specs[wave.options.length];
      entities.push({
        id: `w${s.waveId}_bomb`,
        kind: 'bomb',
        x: bombSpec.x,
        y: bombSpec.y,
        vx: bombSpec.vx,
        vy: bombSpec.vy,
        radius: Math.round(baseRadius * 0.8),
        delayRemaining: bombSpec.delaySec + 0.08,
        launched: false,
        slashed: false,
        swayPhase: bombSpec.swayPhase,
        colorVariant: 'crimson',
        rotation: 0,
        vr: (Math.random() > 0.5 ? 1 : -1) * 1.4,
      });
    }

    s.entities = entities;
    syncHudFromSim();
  }, [syncHudFromSim]);

  const triggerMistake = useCallback(
    (
      reason: LanternWrongRecord['reason'],
      impactX: number,
      impactY: number
    ) => {
      const s = simRef.current;
      if (s.waveResolved || phaseRef.current !== 'playing') return;

      s.waveResolved = true;
      const target = s.activeWave?.target;

      const { next, isGameOver } = applyLanternMistake(s.counters);
      s.counters = next;
      s.shakeTrauma = reason === 'bomb' ? 1.0 : 0.72;
      s.redFlashAlpha = reason === 'bomb' ? 0.52 : 0.36;
      s.hitstopTimer = reason === 'bomb' ? 0.065 : 0.045;

      if (target) {
        s.wrongRecords = recordLanternWrongWord(s.wrongRecords, target, reason);
        setWrongWords([...s.wrongRecords]);
        configRef.current.onRecordWrongWord?.(target);
        const pinyinPart = target.pinyin ? ` (${target.pinyin})` : '';
        s.reminderText = `Đáp án đúng: ${target.hanzi}${pinyinPart}`;
        s.reminderTimer = 1.5;
      }

      if (reason === 'bomb') {
        playLanternSfx('bomb', mutedRef.current);
        spawnFloatingText(impactX, impactY, '💥 BOM! -1 ❤️', '#FCA5A5', 22);
        for (let i = 0; i < 28; i++) {
          const a = (Math.PI * 2 * i) / 28 + Math.random() * 0.2;
          const spd = 90 + Math.random() * 240;
          spawnParticle(
            impactX,
            impactY,
            Math.cos(a) * spd,
            Math.sin(a) * spd,
            3 + Math.random() * 4.5,
            0.45 + Math.random() * 0.35,
            i % 3 === 0 ? '#F97316' : i % 3 === 1 ? '#EF4444' : '#94A3B8',
            220,
            'spark'
          );
        }
        spawnParticle(impactX, impactY, 0, 0, 18, 0.34, '#EF4444', 0, 'ring');
      } else {
        playLanternSfx('wrong', mutedRef.current);
        const label = reason === 'missed' ? 'Đèn rơi mất! -1 ❤️' : 'Chém nhầm! -1 ❤️';
        spawnFloatingText(impactX, impactY, label, '#FDA4AF', 20);
        for (let i = 0; i < 16; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 70 + Math.random() * 170;
          spawnParticle(
            impactX,
            impactY,
            Math.cos(a) * spd,
            Math.sin(a) * spd,
            2.5 + Math.random() * 3,
            0.35 + Math.random() * 0.25,
            '#F87171',
            200,
            'spark'
          );
        }
      }

      if (isGameOver) {
        const updatedBest = saveLanternBestScore(s.counters.score);
        s.bestScore = updatedBest;
        configRef.current.onScoreSaved?.(updatedBest);
        const earnedCoins = computeGameCoinReward(s.counters.correctCount);
        setRunCoinsEarned(earnedCoins);
        if (!runCoinsAwardedRef.current && earnedCoins > 0) {
          runCoinsAwardedRef.current = true;
          configRef.current.onAwardCoins?.(earnedCoins);
        }
        s.pendingGameOverTimer = 0.55;
      } else {
        s.nextWaveTimer = 1.05;
      }

      syncHudFromSim();
    },
    [spawnFloatingText, spawnParticle, syncHudFromSim]
  );

  const handleEntitySlashed = useCallback(
    (entity: FlyingEntity, slashAngle: number) => {
      const s = simRef.current;
      if (entity.slashed || s.waveResolved || phaseRef.current !== 'playing') return;
      entity.slashed = true;

      if (entity.kind === 'bomb') {
        triggerMistake('bomb', entity.x, entity.y);
        return;
      }

      if (entity.option?.isCorrect) {
        s.waveResolved = true;
        const { next, pointsEarned, leveledUp } = applyLanternCorrectSlash(s.counters);
        s.counters = next;

        if (next.score > s.bestScore) {
          s.bestScore = saveLanternBestScore(next.score);
          configRef.current.onScoreSaved?.(s.bestScore);
        }

        s.hitstopTimer = 0.045;
        s.shakeTrauma = 0.28;

        spawnSlicedHalves(entity, slashAngle);

        // Warm golden firework burst
        for (let i = 0; i < 26; i++) {
          const a = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.25;
          const spd = 85 + Math.random() * 230;
          spawnParticle(
            entity.x,
            entity.y,
            Math.cos(a) * spd,
            Math.sin(a) * spd - 35,
            2.6 + Math.random() * 3.8,
            0.42 + Math.random() * 0.36,
            i % 3 === 0 ? '#FEF08A' : i % 3 === 1 ? '#FBBF24' : '#FB923C',
            230,
            'spark'
          );
        }
        spawnParticle(entity.x, entity.y, 0, 0, 22, 0.32, '#FDE047', 0, 'ring');

        const comboSuffix = next.combo >= 2 ? ` · Combo x${next.combo} 🔥` : '';
        spawnFloatingText(
          entity.x,
          entity.y - 16,
          `+${pointsEarned}${comboSuffix}`,
          '#FEF08A',
          22
        );

        playLanternSfx('correct', mutedRef.current, next.combo);

        if (leveledUp) {
          playLanternSfx('levelup', mutedRef.current);
          s.levelUpText = `Cấp ${next.level} · Nhanh hơn!`;
          s.levelUpTimer = 1.6;
        }

        if (configRef.current.speakOnCorrect && !mutedRef.current) {
          speakChinese(entity.option.entry.hanzi, configRef.current.speechRate);
        }

        const diff = getLanternDifficultyForLevel(next.level);
        s.nextWaveTimer = diff.betweenWaveDelaySec;
        syncHudFromSim();
      } else {
        // Slashed wrong distractor lantern
        spawnSlicedHalves(entity, slashAngle);
        triggerMistake('wrong_lantern', entity.x, entity.y);
      }
    },
    [spawnFloatingText, spawnParticle, spawnSlicedHalves, syncHudFromSim, triggerMistake]
  );

  const resetAndStartRun = useCallback(() => {
    stopSpeaking();
    const s = simRef.current;
    const savedBest = loadLanternBestScore();
    s.counters = createInitialLanternCounters(initialLives);
    s.bestScore = savedBest;
    s.initialBestBeforeRun = savedBest;
    s.waveId = 0;
    s.activeWave = null;
    s.waveResolved = false;
    s.nextWaveTimer = 0.22;
    s.recentHanzi = [];
    s.entities = [];
    s.wrongRecords = [];
    s.hitstopTimer = 0;
    s.shakeTrauma = 0;
    s.redFlashAlpha = 0;
    s.reminderTimer = 0;
    s.reminderText = null;
    s.levelUpTimer = 0;
    s.levelUpText = null;
    s.pendingGameOverTimer = -1;
    s.pointerDown = false;
    s.activePointerId = -1;
    s.trail = [];
    for (const p of s.particles) p.active = false;
    for (const h of s.slicedHalves) h.active = false;
    for (const f of s.floats) f.active = false;

    runCoinsAwardedRef.current = false;
    setRunCoinsEarned(0);
    setSrsPushFeedback(null);
    setWrongWords([]);
    setPhase('playing');
    syncHudFromSim();
  }, [initialLives, syncHudFromSim]);

  // Start initial run on mount
  useEffect(() => {
    resetAndStartRun();
  }, [resetAndStartRun]);

  // Keyboard shortcuts: P / Escape for pause/resume, M for mute, Enter/Space on Game Over to replay
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (phaseRef.current === 'playing') {
          e.preventDefault();
          simRef.current.pointerDown = false;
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
      }
    };

    const onBlur = () => {
      simRef.current.pointerDown = false;
      simRef.current.activePointerId = -1;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('blur', onBlur);
    };
  }, [resetAndStartRun]);

  // Unified Canvas ResizeObserver + 60fps requestAnimationFrame loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(460, Math.floor(rect.height));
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

    const drawLanternShape = (
      c: CanvasRenderingContext2D,
      r: number,
      variant: 'crimson' | 'amber',
      hanzi: string,
      pinyin: string | undefined,
      sway: number
    ) => {
      const rx = r * 1.06;
      const ry = r * 0.96;

      // Soft outer halo
      const halo = c.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.65);
      if (variant === 'crimson') {
        halo.addColorStop(0, 'rgba(255, 110, 64, 0.36)');
        halo.addColorStop(1, 'rgba(255, 110, 64, 0)');
      } else {
        halo.addColorStop(0, 'rgba(251, 191, 36, 0.36)');
        halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
      }
      c.fillStyle = halo;
      c.beginPath();
      c.arc(0, 0, r * 1.65, 0, Math.PI * 2);
      c.fill();

      // Top hanging wire loop
      c.strokeStyle = '#FCD34D';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, -ry - 7, 5, 0, Math.PI * 2);
      c.stroke();

      // Swaying silk tassel underneath
      c.save();
      c.translate(0, ry + 5);
      c.rotate(Math.sin(sway) * 0.16);
      c.strokeStyle = variant === 'crimson' ? '#F59E0B' : '#EF4444';
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, r * 0.36);
      c.stroke();
      c.fillStyle = '#FDE047';
      c.beginPath();
      c.arc(0, r * 0.14, 3.2, 0, Math.PI * 2);
      c.fill();
      // Tassel fringe strands
      c.strokeStyle = variant === 'crimson' ? '#F87171' : '#FBBF24';
      c.lineWidth = 1.6;
      for (let t = -2; t <= 2; t++) {
        c.beginPath();
        c.moveTo(0, r * 0.22);
        c.lineTo(t * 2.5, r * 0.56);
        c.stroke();
      }
      c.restore();

      // Main glowing lantern body
      const bodyGrad = c.createRadialGradient(-rx * 0.18, -ry * 0.2, r * 0.12, 0, 0, rx * 1.15);
      if (variant === 'crimson') {
        bodyGrad.addColorStop(0, '#FF6B4A');
        bodyGrad.addColorStop(0.55, '#DC2626');
        bodyGrad.addColorStop(1, '#7F1D1D');
      } else {
        bodyGrad.addColorStop(0, '#FDE047');
        bodyGrad.addColorStop(0.55, '#D97706');
        bodyGrad.addColorStop(1, '#78350F');
      }

      c.fillStyle = bodyGrad;
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      c.fill();

      // Subtle bamboo vertical ribs
      c.strokeStyle =
        variant === 'crimson'
          ? 'rgba(254, 215, 170, 0.28)'
          : 'rgba(254, 249, 195, 0.34)';
      c.lineWidth = 1.25;
      c.beginPath();
      c.ellipse(0, 0, rx * 0.58, ry * 0.98, 0, 0, Math.PI * 2);
      c.stroke();

      // Outer golden rim
      c.strokeStyle = variant === 'crimson' ? 'rgba(252, 211, 77, 0.72)' : 'rgba(254, 240, 138, 0.85)';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      c.stroke();

      // Antique gold top & bottom caps
      const capW = rx * 0.56;
      const capH = 7;
      c.fillStyle = '#F59E0B';
      c.strokeStyle = '#78350F';
      c.lineWidth = 1.2;
      c.beginPath();
      c.roundRect(-capW / 2, -ry - 3, capW, capH, 3);
      c.fill();
      c.stroke();
      c.beginPath();
      c.roundRect(-capW / 2, ry - 4, capW, capH, 3);
      c.fill();
      c.stroke();

      // Crisp Hanzi & optional Pinyin inside lantern
      const charLen = Math.max(1, Array.from(hanzi).length);
      const hanziPx =
        charLen <= 1
          ? Math.round(r * 0.68)
          : charLen === 2
            ? Math.round(r * 0.54)
            : charLen === 3
              ? Math.round(r * 0.42)
              : Math.round(r * 0.34);

      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `800 ${hanziPx}px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`;
      const hanziY = pinyin ? -r * 0.12 : 1;

      c.lineWidth = 4;
      c.strokeStyle = 'rgba(28, 10, 10, 0.82)';
      c.lineJoin = 'round';
      c.strokeText(hanzi, 0, hanziY);
      c.fillStyle = '#FFFDF5';
      c.fillText(hanzi, 0, hanziY);

      if (pinyin) {
        const pyPx = Math.max(11, Math.round(r * 0.25));
        c.font = `700 ${pyPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
        c.lineWidth = 3;
        c.strokeStyle = 'rgba(20, 10, 10, 0.85)';
        c.strokeText(pinyin, 0, r * 0.38);
        c.fillStyle = '#FEF08A';
        c.fillText(pinyin, 0, r * 0.38);
      }
    };

    const drawBombShape = (
      c: CanvasRenderingContext2D,
      r: number,
      t: number
    ) => {
      // Subtle crimson danger aura
      const aura = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.45);
      aura.addColorStop(0, 'rgba(239, 68, 68, 0.28)');
      aura.addColorStop(1, 'rgba(239, 68, 68, 0)');
      c.fillStyle = aura;
      c.beginPath();
      c.arc(0, 0, r * 1.45, 0, Math.PI * 2);
      c.fill();

      // Curved braided fuse
      c.strokeStyle = '#D6C7A9';
      c.lineWidth = 3.2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(0, -r * 0.92);
      c.quadraticCurveTo(r * 0.25, -r * 1.38, r * 0.52, -r * 1.24);
      c.stroke();

      // Flickering fuse spark
      const sparkR = 4.5 + Math.sin(t * 28) * 2.2;
      c.fillStyle = '#FDE047';
      c.beginPath();
      c.arc(r * 0.54, -r * 1.24, sparkR, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.arc(r * 0.54, -r * 1.24, sparkR * 0.45, 0, Math.PI * 2);
      c.fill();

      // Iron collar at top of bomb
      c.fillStyle = '#475569';
      c.beginPath();
      c.roundRect(-r * 0.28, -r * 1.06, r * 0.56, r * 0.24, 3);
      c.fill();

      // Dark glossy lacquer bomb body
      const grad = c.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.1, 0, 0, r);
      grad.addColorStop(0, '#475569');
      grad.addColorStop(0.45, '#1E293B');
      grad.addColorStop(1, '#090D16');
      c.fillStyle = grad;
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.fill();

      // Crimson warning ring
      c.strokeStyle = '#EF4444';
      c.lineWidth = 2.4;
      c.beginPath();
      c.arc(0, 0, r - 1.5, 0, Math.PI * 2);
      c.stroke();

      // Clear warning emblem
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `900 ${Math.round(r * 0.68)}px "Noto Sans SC", sans-serif`;
      c.fillStyle = '#FCA5A5';
      c.fillText('炸', 0, 2);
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
        s.trail.length === 0
      ) {
        return;
      }
      s.time += dt;

      // Always decay visual shake, red flash, trail & timers smoothly in real dt
      if (s.shakeTrauma > 0) {
        s.shakeTrauma = Math.max(0, s.shakeTrauma - dt * 2.4);
      }
      if (s.redFlashAlpha > 0) {
        s.redFlashAlpha = Math.max(0, s.redFlashAlpha - dt * 1.6);
      }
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

      // Age sword trail points
      for (let i = s.trail.length - 1; i >= 0; i--) {
        s.trail[i].age += dt;
        if (s.trail[i].age >= TRAIL_MAX_AGE) {
          s.trail.splice(i, 1);
        }
      }

      // Update ambient background fireflies & distant lanterns
      for (const ff of ambientRef.current.fireflies) {
        ff.xRatio = (ff.xRatio + ff.speedX * dt + 1) % 1;
        ff.yRatio += ff.speedY * dt;
        if (ff.yRatio < 0.14) ff.yRatio = 0.94;
      }
      for (const bl of ambientRef.current.bgLanterns) {
        bl.yRatio -= bl.speedY * dt;
        if (bl.yRatio < -0.06) {
          bl.yRatio = 1.05;
        }
      }

      // Update simulation physics only when actively playing
      if (isPlaying) {
        if (s.pendingGameOverTimer > 0) {
          s.pendingGameOverTimer -= dt;
          if (s.pendingGameOverTimer <= 0) {
            s.pendingGameOverTimer = -1;
            playLanternSfx('gameover', mutedRef.current);
            setPhase('gameover');
            syncHudFromSim();
          }
        }

        if (s.hitstopTimer > 0) {
          s.hitstopTimer = Math.max(0, s.hitstopTimer - dt);
        } else {
          const simDt = dt;

          // Spawn next wave when ready
          if (s.pendingGameOverTimer < 0 && s.nextWaveTimer > 0) {
            s.nextWaveTimer -= simDt;
            if (s.nextWaveTimer <= 0) {
              spawnNextWave();
            }
          }

          // Advance flying entities
          let correctDropped = false;
          for (const ent of s.entities) {
            if (ent.slashed) continue;
            if (ent.delayRemaining > 0) {
              ent.delayRemaining -= simDt;
              continue;
            }
            ent.launched = true;
            ent.x += ent.vx * simDt;
            ent.y += ent.vy * simDt;
            ent.vy += s.currentGravity * simDt;
            ent.rotation += ent.vr * simDt;

            // Keep inside horizontal viewport softly
            const pad = ent.radius + 10;
            if (ent.x < pad) {
              ent.x = pad;
              ent.vx = Math.abs(ent.vx) * 0.7;
            } else if (ent.x > s.width - pad) {
              ent.x = s.width - pad;
              ent.vx = -Math.abs(ent.vx) * 0.7;
            }

            // Emit subtle smoke wisps from active bomb fuse
            if (ent.kind === 'bomb' && Math.random() < 0.35) {
              spawnParticle(
                ent.x + ent.radius * 0.45,
                ent.y - ent.radius * 1.15,
                (Math.random() - 0.5) * 28,
                -35 - Math.random() * 25,
                4 + Math.random() * 4,
                0.45,
                'rgba(148, 163, 184, 0.55)',
                -15,
                'smoke'
              );
            }

            // Check if the correct lantern fell past bottom edge unslashed
            if (
              !s.waveResolved &&
              ent.kind === 'lantern' &&
              ent.option?.isCorrect &&
              ent.vy > 0 &&
              ent.y > s.height + ent.radius + 40
            ) {
              correctDropped = true;
            }
          }

          if (correctDropped) {
            triggerMistake('missed', s.width * 0.5, s.height * 0.62);
          }

          // Advance sliced lantern halves
          for (const h of s.slicedHalves) {
            if (!h.active) continue;
            h.life -= simDt;
            if (h.life <= 0) {
              h.active = false;
              continue;
            }
            h.x += h.vx * simDt;
            h.y += h.vy * simDt;
            h.vy += s.currentGravity * 1.25 * simDt;
            h.angle += h.vAngle * simDt;
          }

          // Advance particles
          for (const p of s.particles) {
            if (!p.active) continue;
            p.life -= simDt;
            if (p.life <= 0) {
              p.active = false;
              continue;
            }
            p.x += p.vx * simDt;
            p.y += p.vy * simDt;
            p.vy += p.gravity * simDt;
          }

          // Advance floating texts
          for (const f of s.floats) {
            if (!f.active) continue;
            f.life -= simDt;
            if (f.life <= 0) {
              f.active = false;
              continue;
            }
            f.y += f.vy * simDt;
            f.vy *= 0.96;
          }
        }
      }

      // === RENDER FRAME ===
      const W = s.width;
      const H = s.height;
      ctx.save();

      // Trauma-squared screen shake
      if (s.shakeTrauma > 0) {
        const mag = s.shakeTrauma * s.shakeTrauma * 12;
        ctx.translate(
          (Math.random() - 0.5) * 2 * mag,
          (Math.random() - 0.5) * 2 * mag
        );
      }

      // 1. Night Lantern Festival Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, '#09081A');
      skyGrad.addColorStop(0.52, '#1A133B');
      skyGrad.addColorStop(0.86, '#2D1A4C');
      skyGrad.addColorStop(1, '#1E1133');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(-20, -20, W + 40, H + 40);

      // 2. Twinkling Starfield
      for (const st of ambientRef.current.stars) {
        const alpha = 0.22 + 0.45 * (0.5 + 0.5 * Math.sin(s.time * 1.9 + st.phase));
        ctx.fillStyle = `rgba(248, 250, 252, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(st.xRatio * W, st.yRatio * H, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Luminous Full Moon with Soft Halo (upper right)
      const moonX = W * 0.84;
      const moonY = Math.max(106, H * 0.17);
      const moonR = Math.min(44, Math.max(26, W * 0.045));
      const moonHalo = ctx.createRadialGradient(moonX, moonY, moonR * 0.4, moonX, moonY, moonR * 3.8);
      moonHalo.addColorStop(0, 'rgba(254, 243, 199, 0.30)');
      moonHalo.addColorStop(0.45, 'rgba(253, 224, 71, 0.09)');
      moonHalo.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = moonHalo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR * 3.8, 0, Math.PI * 2);
      ctx.fill();

      const moonBody = ctx.createRadialGradient(
        moonX - moonR * 0.25,
        moonY - moonR * 0.25,
        moonR * 0.1,
        moonX,
        moonY,
        moonR
      );
      moonBody.addColorStop(0, '#FFFBEB');
      moonBody.addColorStop(0.75, '#FEF3C7');
      moonBody.addColorStop(1, '#FDE68A');
      ctx.fillStyle = moonBody;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.fill();

      // 4. Distant Background Sky Lanterns (warm depth parallax)
      for (const bl of ambientRef.current.bgLanterns) {
        const bx = bl.xRatio * W + Math.sin(s.time * 0.7 + bl.phase) * 14;
        const by = bl.yRatio * H;
        const r = 7 * bl.scale;
        ctx.fillStyle = 'rgba(251, 146, 60, 0.22)';
        ctx.beginPath();
        ctx.arc(bx, by, r * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(253, 186, 116, 0.55)';
        ctx.beginPath();
        ctx.roundRect(bx - r * 0.65, by - r, r * 1.3, r * 1.75, r * 0.45);
        ctx.fill();
      }

      // 5. Distant Mountain & Pagoda Silhouette Horizon
      ctx.fillStyle = 'rgba(11, 8, 26, 0.72)';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, H - 54);
      ctx.quadraticCurveTo(W * 0.18, H - 102, W * 0.36, H - 60);
      ctx.quadraticCurveTo(W * 0.58, H - 18, W * 0.78, H - 86);
      ctx.quadraticCurveTo(W * 0.9, H - 110, W, H - 62);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // Subtle pagoda eaves silhouette on left horizon
      const px = W * 0.12;
      const py = H - 72;
      ctx.fillStyle = 'rgba(8, 6, 20, 0.88)';
      for (let tier = 0; tier < 3; tier++) {
        const tw = 38 - tier * 8;
        const ty = py - tier * 15;
        ctx.beginPath();
        ctx.moveTo(px - tw, ty);
        ctx.quadraticCurveTo(px, ty - 8, px + tw, ty);
        ctx.lineTo(px + tw * 0.65, ty + 6);
        ctx.lineTo(px - tw * 0.65, ty + 6);
        ctx.closePath();
        ctx.fill();
      }

      // 6. Floating Golden Fireflies
      for (const ff of ambientRef.current.fireflies) {
        const glow = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(s.time * 2.6 + ff.phase));
        const fx = ff.xRatio * W;
        const fy = ff.yRatio * H;
        ctx.fillStyle = `rgba(253, 224, 71, ${(glow * 0.28).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(fx, fy, ff.r * 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(254, 249, 195, ${glow.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(fx, fy, ff.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Sliced Lantern Halves (splitting apart with gravity)
      for (const h of s.slicedHalves) {
        if (!h.active) continue;
        const alpha = Math.max(0, Math.min(1, h.life / h.maxLife));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(h.x, h.y);
        ctx.rotate(h.angle);
        // Clip to left or right half of the lantern
        ctx.beginPath();
        if (h.side === -1) {
          ctx.rect(-h.radius * 1.4, -h.radius * 1.5, h.radius * 1.4, h.radius * 3);
        } else {
          ctx.rect(0, -h.radius * 1.5, h.radius * 1.4, h.radius * 3);
        }
        ctx.clip();
        drawLanternShape(ctx, h.radius, h.colorVariant, h.hanzi, undefined, s.time * 4);
        ctx.restore();
      }

      // 8. Active Flying Lanterns & Bombs
      const showPy = configRef.current.showPinyin;
      for (const ent of s.entities) {
        if (ent.slashed || !ent.launched) continue;
        ctx.save();
        ctx.translate(ent.x, ent.y);
        ctx.rotate(ent.kind === 'bomb' ? ent.rotation : Math.sin(s.time * 2.4 + ent.swayPhase) * 0.08);
        if (ent.kind === 'bomb') {
          drawBombShape(ctx, ent.radius, s.time);
        } else if (ent.option) {
          drawLanternShape(
            ctx,
            ent.radius,
            ent.colorVariant,
            ent.option.entry.hanzi,
            showPy ? ent.option.entry.pinyin : undefined,
            s.time * 3.2 + ent.swayPhase
          );
        }
        ctx.restore();
      }

      // 9. Pooled Sparks, Smoke & Impact Rings
      for (const p of s.particles) {
        if (!p.active) continue;
        const frac = Math.max(0, p.life / p.maxLife);
        ctx.save();
        if (p.kind === 'ring') {
          const ringR = p.size + (1 - frac) * 62;
          ctx.globalAlpha = frac * 0.85;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3.5 * frac;
          ctx.beginPath();
          ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.kind === 'smoke') {
          ctx.globalAlpha = frac * 0.45;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1.5 - frac * 0.5), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = frac;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1, p.size * frac), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 10. Skin-Aware Luminous Sword Slash Trail
      if (s.trail.length >= 2) {
        const bladeSkin = configRef.current.equippedSkinId;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let i = 1; i < s.trail.length; i++) {
          const prev = s.trail[i - 1];
          const curr = s.trail[i];
          const lifeFrac = Math.max(0, 1 - curr.age / TRAIL_MAX_AGE);
          const progressFrac = i / s.trail.length;
          const width = Math.max(2, 13.5 * lifeFrac * progressFrac);

          if (bladeSkin === 'aurora_rainbow') {
            const hue = (i * 26 + s.time * 280) % 360;
            // Outer 7-color aurora rainbow glow
            ctx.strokeStyle = `hsla(${hue}, 96%, 60%, ${(lifeFrac * 0.78).toFixed(3)})`;
            ctx.lineWidth = width * 2.55;
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.stroke();

            // Mid shifted rainbow ribbon
            ctx.strokeStyle = `hsla(${(hue + 52) % 360}, 98%, 74%, ${(lifeFrac * 0.92).toFixed(3)})`;
            ctx.lineWidth = width * 1.4;
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.stroke();
          } else if (bladeSkin === 'ice_jade') {
            // Outer icy cyan-jade glow
            ctx.strokeStyle = `rgba(34, 211, 238, ${(lifeFrac * 0.76).toFixed(3)})`;
            ctx.lineWidth = width * 2.45;
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.stroke();

            // Frost jade edge
            ctx.strokeStyle = `rgba(165, 243, 252, ${(lifeFrac * 0.9).toFixed(3)})`;
            ctx.lineWidth = width * 1.35;
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.stroke();
          } else {
            // Classic golden sword glow
            ctx.strokeStyle = `rgba(251, 191, 36, ${(lifeFrac * 0.72).toFixed(3)})`;
            ctx.lineWidth = width * 2.25;
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.stroke();
          }

          // Sharp luminous white core
          ctx.strokeStyle = `rgba(255, 255, 255, ${(lifeFrac * 0.98).toFixed(3)})`;
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 11. Floating Score / Combo Popups
      for (const f of s.floats) {
        if (!f.active) continue;
        const frac = Math.max(0, f.life / f.maxLife);
        ctx.save();
        ctx.globalAlpha = Math.min(1, frac * 1.4);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `800 ${f.size}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(15, 10, 30, 0.9)';
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }

      // 12. Subtle Red Mistake Flash Vignette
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
      if (!isPlaying && s.shakeTrauma <= 0 && s.redFlashAlpha <= 0 && s.trail.length === 0) {
        idleRendered = true;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [spawnNextWave, spawnParticle, syncHudFromSim, triggerMistake]);

  // Unified Pointer (Mouse + Touch) Sword Slash Handlers
  const getCanvasPoint = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }, []);

  const processSlashSegment = useCallback(
    (x1: number, y1: number, x2: number, y2: number) => {
      const s = simRef.current;
      if (phaseRef.current !== 'playing') return;

      const dist = Math.hypot(x2 - x1, y2 - y1);
      if (dist >= 16) {
        playLanternSfx('swoosh', mutedRef.current);
        spawnParticle(
          x2,
          y2,
          (Math.random() - 0.5) * 90,
          (Math.random() - 0.5) * 90,
          2.6 + Math.random() * 2,
          0.26,
          Math.random() < 0.5 ? '#FEF08A' : '#FFFFFF',
          120,
          'spark'
        );
      }

      const slashAngle = Math.atan2(y2 - y1, x2 - x1);

      for (const ent of s.entities) {
        if (ent.slashed || !ent.launched) continue;
        // Slight generous hitbox bonus on lanterns for crisp swipe feel; tighter on bombs for fairness
        const hitRadius = ent.kind === 'bomb' ? ent.radius * 0.88 : ent.radius * 1.12;
        if (segmentIntersectsCircle(x1, y1, x2, y2, ent.x, ent.y, hitRadius)) {
          handleEntitySlashed(ent, slashAngle);
          break;
        }
      }
    },
    [handleEntitySlashed, spawnParticle]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (phaseRef.current !== 'playing') return;
      e.currentTarget.setPointerCapture(e.pointerId);
      const pt = getCanvasPoint(e.clientX, e.clientY);
      const s = simRef.current;
      s.pointerDown = true;
      s.activePointerId = e.pointerId;
      s.lastPointerX = pt.x;
      s.lastPointerY = pt.y;
      s.trail.push({ x: pt.x, y: pt.y, age: 0 });
    },
    [getCanvasPoint]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const s = simRef.current;
      if (!s.pointerDown || e.pointerId !== s.activePointerId) return;
      if (phaseRef.current !== 'playing') return;

      const pt = getCanvasPoint(e.clientX, e.clientY);
      const prevX = s.lastPointerX;
      const prevY = s.lastPointerY;

      s.lastPointerX = pt.x;
      s.lastPointerY = pt.y;
      s.trail.push({ x: pt.x, y: pt.y, age: 0 });
      if (s.trail.length > 28) {
        s.trail.shift();
      }

      processSlashSegment(prevX, prevY, pt.x, pt.y);
    },
    [getCanvasPoint, processSlashSegment]
  );

  const handlePointerUpOrCancel = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const s = simRef.current;
      if (e.pointerId === s.activePointerId) {
        s.pointerDown = false;
        s.activePointerId = -1;
      }
    },
    []
  );

  return (
    <div
      ref={containerRef}
      data-testid="lantern-ninja-game"
      role="dialog"
      aria-modal="true"
      aria-label="Game Chém Đèn Lồng Chữ Hán"
      className="fixed inset-0 z-[80] overflow-hidden bg-[#09081A] text-white select-none"
    >
      {/* Interactive Full-Viewport 60fps Canvas (touch-action: none prevents mobile scroll on swipe) */}
      <canvas
        ref={canvasRef}
        data-testid="lantern-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        style={{ touchAction: 'none' }}
        className="block w-full h-full cursor-crosshair touch-none select-none"
      />

      {/* Pointer-Pass-Through HUD Overlay (zero backdrop-blur over live Canvas2D) */}
      <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-4">
        {/* Top Row: Left Stats + Right Utility Controls */}
        <div className="flex items-start justify-between gap-2">
          {/* Left Cluster: Compact Hearts (❤️ xN), Score, Combo, Level */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#0F0C29]/90 border border-amber-400/30 shadow-lg">
              <div
                data-testid="lantern-lives"
                aria-label={`Còn ${hud.lives} mạng tim`}
                className="flex items-center gap-1.5 shrink-0"
              >
                <HeartIcon filled={hud.lives > 0} />
                <span
                  className={`text-base sm:text-lg font-extrabold tabular-nums leading-none ${
                    hud.lives <= 2 ? 'text-rose-300' : 'text-white'
                  }`}
                >
                  x{hud.lives}
                </span>
              </div>
              <div className="h-5 w-px bg-amber-300/20" aria-hidden="true" />
              <div className="flex items-baseline gap-1.5">
                <span className="text-[11px] font-semibold text-amber-200/75">Điểm</span>
                <span
                  data-testid="lantern-score"
                  className="text-xl sm:text-2xl font-extrabold tabular-nums text-amber-300 leading-none"
                >
                  {hud.score}
                </span>
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-indigo-200/75 tabular-nums">
                · Lv.{hud.level}
              </span>
            </div>

            {/* Live Combo & Source Meta */}
            <div className="flex items-center gap-2 px-1 text-xs font-bold">
              <span className="text-indigo-200/80">
                {SOURCE_LABELS[vocabSource]} · BEST {hud.bestScore}
              </span>
              {hud.combo >= 2 && (
                <span
                  data-testid="lantern-combo"
                  className="inline-flex items-center gap-1 text-amber-300 font-extrabold"
                >
                  <Flame className="w-3.5 h-3.5 text-orange-400" />
                  Combo x{hud.combo}
                </span>
              )}
            </div>
          </div>

          {/* Right Cluster: Pause, Mute, Back to Arcade */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              tabIndex={-1}
              data-testid="lantern-pause-btn"
              aria-label={phase === 'paused' ? 'Tiếp tục chơi' : 'Tạm dừng'}
              title={phase === 'paused' ? 'Tiếp tục (P)' : 'Tạm dừng (P)'}
              onClick={(e) => {
                e.currentTarget.blur();
                setPhase((prev) => (prev === 'paused' ? 'playing' : 'paused'));
              }}
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#141033]/90 hover:bg-[#221A52] border border-amber-300/25 text-amber-100 transition-colors cursor-pointer"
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
              data-testid="lantern-mute-btn"
              aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              title={muted ? 'Bật âm thanh (M)' : 'Tắt âm thanh (M)'}
              onClick={(e) => {
                e.currentTarget.blur();
                setMuted((prev) => !prev);
              }}
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#141033]/90 hover:bg-[#221A52] border border-amber-300/25 text-amber-100 transition-colors cursor-pointer"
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
              data-testid="lantern-back-btn"
              aria-label="Về Sảnh Game"
              title="Về Sảnh Game"
              onClick={(e) => {
                e.currentTarget.blur();
                stopSpeaking();
                onBackToArcade();
              }}
              className="h-10 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 bg-[#141033]/90 hover:bg-[#221A52] border border-amber-300/25 text-amber-100 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Sảnh Game</span>
            </button>
          </div>
        </div>

        {/* Upper Sky Center: High-Contrast Vietnamese Meaning Prompt */}
        <div className="flex flex-col items-center text-center mt-1 sm:mt-2 mb-auto px-2">
          {hud.promptMeaning && (
            <div
              data-testid="lantern-prompt"
              className="max-w-xl px-5 py-2.5 rounded-2xl bg-[#0D0A24]/82 border border-amber-300/30 shadow-[0_8px_28px_rgba(0,0,0,0.55)]"
            >
              <p className="text-[11px] font-semibold text-amber-300/85 tracking-wide">
                Vuốt chém đèn lồng đúng nghĩa
              </p>
              <h2
                style={{ textShadow: '0 2px 10px rgba(0,0,0,0.85)' }}
                className="text-xl sm:text-3xl font-extrabold text-[#FFFDF7] leading-snug mt-0.5 text-balance"
              >
                {hud.promptMeaning}
              </h2>
            </div>
          )}

          {/* 1.5s Mistake Reminder Banner */}
          {hud.reminderText && (
            <div
              data-testid="lantern-reminder"
              role="status"
              className="mt-2.5 px-4 py-2 rounded-xl bg-rose-950/95 border border-rose-400/55 text-rose-100 text-sm sm:text-base font-extrabold shadow-xl"
            >
              {hud.reminderText}
            </div>
          )}

          {/* Brief Level-Up Banner */}
          {hud.levelUpText && !hud.reminderText && (
            <div
              role="status"
              className="mt-2.5 px-4 py-1.5 rounded-xl bg-amber-950/90 border border-amber-400/55 text-amber-200 text-sm font-extrabold shadow-lg"
            >
              ✨ {hud.levelUpText}
            </div>
          )}
        </div>

        {/* Quiet Single-Line Bottom Hint */}
        <div className="text-center pb-0.5">
          <p className="text-[11px] sm:text-xs font-medium text-indigo-200/65">
            Kéo chuột hoặc vuốt ngón tay để chém đèn đúng · Tránh quả bom đen (炸) từ Cấp 2
          </p>
        </div>
      </div>

      {/* Pause Modal (Solid High-Contrast Card) */}
      {phase === 'paused' && (
        <div
          data-testid="lantern-pause-modal"
          className="fixed inset-0 z-20 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md"
        >
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 text-white border-2 border-amber-400/60 p-6 text-center shadow-2xl space-y-5">
            <div>
              <h3 className="text-2xl font-extrabold text-white">
                Đang tạm dừng
              </h3>
              <p className="text-sm text-slate-300 mt-1">
                Điểm hiện tại: <strong className="text-amber-300 tabular-nums">{hud.score}</strong> · ❤️ x{hud.lives}
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setPhase('playing')}
                className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Tiếp tục chém</span>
              </button>
              <button
                type="button"
                onClick={resetAndStartRun}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Chơi lại từ đầu</span>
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
          data-testid="lantern-gameover-modal"
          className="fixed inset-0 z-20 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md"
        >
          <div className="w-full max-w-md max-h-[90dvh] flex flex-col rounded-2xl bg-slate-900 text-white border-2 border-amber-400/60 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="px-6 pt-6 pb-4 text-center border-b border-slate-800 bg-slate-900">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/50 mb-2.5">
                <Swords className="w-6 h-6 text-amber-300" />
              </div>
              <h3 className="text-2xl font-extrabold text-white">
                Kết thúc màn chém đèn!
              </h3>
              {hud.isNewBest && (
                <p className="text-xs font-extrabold text-amber-300 mt-1">
                  🏆 Kỷ lục mới đã được lưu!
                </p>
              )}

              {/* 3 Solid High-Contrast Stat Tiles */}
              <div className="grid grid-cols-3 gap-2.5 mt-4">
                <div className="rounded-xl bg-slate-800 border border-slate-700 py-2.5 px-2">
                  <p className="text-[11px] font-semibold text-slate-300">Điểm số</p>
                  <p
                    data-testid="lantern-final-score"
                    className="text-xl font-extrabold tabular-nums text-amber-300 mt-0.5"
                  >
                    {hud.score}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-800 border border-amber-400/50 py-2.5 px-2">
                  <p className="text-[11px] font-semibold text-amber-200 inline-flex items-center justify-center gap-1">
                    <Trophy className="w-3 h-3 text-amber-400" />
                    BEST
                  </p>
                  <p
                    data-testid="lantern-final-best"
                    className="text-xl font-extrabold tabular-nums text-amber-300 mt-0.5"
                  >
                    {hud.bestScore}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-800 border border-slate-700 py-2.5 px-2">
                  <p className="text-[11px] font-semibold text-slate-300">Chém đúng</p>
                  <p className="text-xl font-extrabold tabular-nums text-emerald-300 mt-0.5">
                    {hud.correctCount} từ
                  </p>
                </div>
              </div>
            </div>

            {/* Wrong Words Review List with Coins & Push to SRS */}
            <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 space-y-2.5 bg-slate-900">
              <div
                data-testid="lantern-gameover-coins"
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
                  data-testid="lantern-push-srs-btn"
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
                  ? `Các từ vừa chém sai (${wrongWords.length} từ) — Đã lưu vào Từ hay sai:`
                  : 'Tuyệt đỉnh! Không có từ sai nào trong ván này.'}
              </p>

              {wrongWords.map((item) => (
                <div
                  key={item.entry.id}
                  data-testid="lantern-wrong-word-row"
                  className="flex items-center justify-between gap-3 rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-cn text-lg font-extrabold text-white">
                        {item.entry.hanzi}
                      </span>
                      {item.entry.pinyin && (
                        <span className="text-xs font-semibold text-amber-300">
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
                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 shrink-0 transition-colors cursor-pointer"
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
                data-testid="lantern-replay-btn"
                onClick={resetAndStartRun}
                className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>⚔️ Chém lại ngay</span>
              </button>
              <button
                type="button"
                data-testid="lantern-gameover-back-btn"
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
