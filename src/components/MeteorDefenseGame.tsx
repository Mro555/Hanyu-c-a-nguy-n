import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AviatorVocabEntry,
  AviatorVocabSource,
} from '../utils/aviatorGameEngine';
import { DEFAULT_ARCADE_LIVES } from '../utils/neonDriftEngine';
import {
  applyMeteorCorrectHit,
  applyMeteorMistake,
  computeTurretAngle,
  createInitialMeteorCounters,
  findHitMeteor,
  generateMeteorWave,
  getMeteorDifficultyForLevel,
  loadMeteorBestScore,
  MeteorGamePhase,
  MeteorRunCounters,
  MeteorWaveItem,
  MeteorWrongRecord,
  recordMeteorWrongWord,
  saveMeteorBestScore,
} from '../utils/meteorDefenseEngine';
import { playMeteorSfx } from '../utils/meteorDefenseAudio';
import { speakChinese, stopSpeaking } from '../utils/speech';

import {
  MeteorSkinId,
  computeGameCoinReward,
} from '../utils/coinEconomy';
import type { GamePushSrsResult } from './GameArcadeHub';

export interface MeteorDefenseGameProps {
  primaryPool: AviatorVocabEntry[];
  distractorPool: AviatorVocabEntry[];
  vocabSource: AviatorVocabSource;
  showPinyin: boolean;
  speakOnCorrect: boolean;
  speechRate: number;
  initialLives?: number;
  equippedSkinId?: MeteorSkinId;
  isAdmin?: boolean;
  onRecordWrongWord?: (entry: AviatorVocabEntry) => void;
  onAwardCoins?: (coins: number) => void;
  onPushWrongWordsToSrs?: (entries: AviatorVocabEntry[]) => GamePushSrsResult;
  onBackToArcade: () => void;
  onScoreSaved?: (bestScore: number) => void;
}

interface ActiveMeteor {
  id: number;
  slotKey: 1 | 2 | 3 | 4;
  entry: AviatorVocabEntry;
  isCorrect: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  rotSpeed: number;
  rockSeed: number;
  alive: boolean;
  hitFlash: number;
  spawnAlpha: number;
}

interface LaserBeam {
  active: boolean;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
  isCorrectShot: boolean;
}

interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'spark' | 'shard' | 'ring';
}

interface FloatingCallout {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface SpaceStar {
  xFrac: number;
  yFrac: number;
  r: number;
  speedFrac: number;
  phase: number;
  tint: string;
}

interface MeteorHudState {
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

const SOURCE_LABELS: Record<AviatorVocabSource, string> = {
  hsk3: 'HSK 3',
  hsk4: 'HSK 4',
  combined: 'HSK 3 + 4',
  wrong: 'Từ hay sai',
};

const MAX_PARTICLES = 140;
const MAX_FLOATS = 14;
const MAX_BEAMS = 6;

function createBackdropStars(): SpaceStar[] {
  const tints = ['#E0F2FE', '#F5D0FE', '#DDD6FE', '#A5F3FC', '#FFFFFF'];
  return Array.from({ length: 82 }, (_, i) => ({
    xFrac: ((i * 73 + 17) % 1000) / 1000,
    yFrac: ((i * 41 + 29) % 1000) / 1000,
    r: 0.7 + ((i * 19) % 10) * 0.17,
    speedFrac: 0.008 + ((i * 13) % 7) * 0.0035,
    phase: i * 1.15,
    tint: tints[i % tints.length],
  }));
}

function createParticlePool(): PooledParticle[] {
  return Array.from({ length: MAX_PARTICLES }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 3,
    life: 0,
    maxLife: 0.5,
    color: '#34D399',
    kind: 'spark',
  }));
}

function createFloatPool(): FloatingCallout[] {
  return Array.from({ length: MAX_FLOATS }, () => ({
    active: false,
    x: 0,
    y: 0,
    vy: -60,
    text: '',
    color: '#6EE7B7',
    size: 20,
    life: 0,
    maxLife: 0.85,
  }));
}

function createBeamPool(): LaserBeam[] {
  return Array.from({ length: MAX_BEAMS }, () => ({
    active: false,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
    life: 0,
    maxLife: 0.24,
    isCorrectShot: true,
  }));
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

export function MeteorDefenseGame({
  primaryPool,
  distractorPool,
  vocabSource,
  showPinyin,
  speakOnCorrect,
  speechRate,
  initialLives = DEFAULT_ARCADE_LIVES,
  equippedSkinId = 'emerald_laser',
  isAdmin = false,
  onRecordWrongWord,
  onAwardCoins,
  onPushWrongWordsToSrs,
  onBackToArcade,
  onScoreSaved,
}: MeteorDefenseGameProps) {
  const [phase, setPhase] = useState<MeteorGamePhase>('playing');
  const [muted, setMuted] = useState<boolean>(false);
  const [wrongWords, setWrongWords] = useState<MeteorWrongRecord[]>([]);
  const [runCoinsEarned, setRunCoinsEarned] = useState<number>(0);
  const [srsPushFeedback, setSrsPushFeedback] = useState<string | null>(null);
  const [hud, setHud] = useState<MeteorHudState>(() => ({
    score: 0,
    bestScore: loadMeteorBestScore(),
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

  const phaseRef = useRef<MeteorGamePhase>('playing');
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

  const starsRef = useRef<SpaceStar[]>(createBackdropStars());

  const simRef = useRef<{
    width: number;
    height: number;
    time: number;
    counters: MeteorRunCounters;
    bestScore: number;
    initialBestBeforeRun: number;
    waveId: number;
    currentTarget: AviatorVocabEntry | null;
    promptMeaning: string;
    meteors: ActiveMeteor[];
    waveCleared: boolean;
    nextWaveTimer: number;
    recentHanzi: string[];
    wrongRecords: MeteorWrongRecord[];
    turretAngle: number;
    targetTurretAngle: number;
    turretRecoil: number;
    muzzleFlash: number;
    shieldPulse: number;
    hitstopTimer: number;
    shakeTrauma: number;
    redFlashAlpha: number;
    reminderTimer: number;
    reminderText: string | null;
    levelUpTimer: number;
    levelUpText: string | null;
    pendingGameOverTimer: number;
    beams: LaserBeam[];
    particles: PooledParticle[];
    floats: FloatingCallout[];
    particleCursor: number;
    floatCursor: number;
    beamCursor: number;
  }>({
    width: 1280,
    height: 760,
    time: 0,
    counters: createInitialMeteorCounters(initialLives),
    bestScore: loadMeteorBestScore(),
    initialBestBeforeRun: loadMeteorBestScore(),
    waveId: 0,
    currentTarget: null,
    promptMeaning: '',
    meteors: [],
    waveCleared: true,
    nextWaveTimer: 0.25,
    recentHanzi: [],
    wrongRecords: [],
    turretAngle: 0,
    targetTurretAngle: 0,
    turretRecoil: 0,
    muzzleFlash: 0,
    shieldPulse: 0,
    hitstopTimer: 0,
    shakeTrauma: 0,
    redFlashAlpha: 0,
    reminderTimer: 0,
    reminderText: null,
    levelUpTimer: 0,
    levelUpText: null,
    pendingGameOverTimer: -1,
    beams: createBeamPool(),
    particles: createParticlePool(),
    floats: createFloatPool(),
    particleCursor: 0,
    floatCursor: 0,
    beamCursor: 0,
  });

  const syncHudFromSim = useCallback(() => {
    const s = simRef.current;
    setHud({
      score: s.counters.score,
      bestScore: Math.max(s.bestScore, s.counters.score),
      lives: s.counters.lives,
      combo: s.counters.combo,
      maxCombo: s.counters.maxCombo,
      correctCount: s.counters.correctCount,
      level: s.counters.level,
      promptMeaning: s.promptMeaning,
      reminderText: s.reminderText,
      levelUpText: s.levelUpText,
      isNewBest:
        s.counters.score > 0 && s.counters.score > s.initialBestBeforeRun,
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
      kind: PooledParticle['kind']
    ) => {
      const s = simRef.current;
      const p = s.particles[s.particleCursor];
      s.particleCursor = (s.particleCursor + 1) % MAX_PARTICLES;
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
    (x: number, y: number, text: string, color: string, size = 21) => {
      const s = simRef.current;
      const f = s.floats[s.floatCursor];
      s.floatCursor = (s.floatCursor + 1) % MAX_FLOATS;
      f.active = true;
      f.x = x;
      f.y = y;
      f.vy = -66;
      f.text = text;
      f.color = color;
      f.size = size;
      f.life = 0.88;
      f.maxLife = 0.88;
    },
    []
  );

  const spawnLaserBeam = useCallback(
    (x1: number, y1: number, x2: number, y2: number, isCorrectShot: boolean) => {
      const s = simRef.current;
      const b = s.beams[s.beamCursor];
      s.beamCursor = (s.beamCursor + 1) % MAX_BEAMS;
      b.active = true;
      b.x1 = x1;
      b.y1 = y1;
      b.x2 = x2;
      b.y2 = y2;
      b.life = 0.24;
      b.maxLife = 0.24;
      b.isCorrectShot = isCorrectShot;
    },
    []
  );

  const getTurretOrigin = useCallback(() => {
    const s = simRef.current;
    return {
      x: s.width * 0.5,
      y: s.height - 68,
    };
  }, []);

  const spawnNextWave = useCallback(() => {
    const s = simRef.current;
    const cfg = configRef.current;
    s.waveId += 1;

    const wave = generateMeteorWave(
      s.waveId,
      s.counters.level,
      cfg.primaryPool,
      cfg.distractorPool,
      s.recentHanzi
    );
    if (!wave) return;

    const diff = getMeteorDifficultyForLevel(s.counters.level);
    const W = Math.max(320, s.width);
    const H = Math.max(480, s.height);
    const isNarrow = W < 540;
    const meteorCount = wave.meteors.length;
    // Scale radius cleanly so 4 meteors fit comfortably on 390px phone screens without overlap
    const baseRadius = isNarrow
      ? meteorCount === 4
        ? Math.min(37, Math.max(30, W * 0.088))
        : Math.min(44, Math.max(35, W * 0.105))
      : Math.min(54, Math.max(42, W * 0.044));

    const arenaTravelH = Math.max(260, H - 220);
    const baseVy = arenaTravelH * diff.fallSpeedFracPerSec;
    // Start cleanly below the top Vietnamese prompt box so meteors NEVER pass behind the prompt
    const spawnBaseY = isNarrow ? 202 : 214;

    s.currentTarget = wave.target;
    s.promptMeaning = wave.promptMeaning;
    s.waveCleared = false;
    s.recentHanzi = [...s.recentHanzi.slice(-7), wave.target.hanzi];

    s.meteors = wave.meteors.map((item: MeteorWaveItem) => ({
      id: item.id,
      slotKey: item.slotKey,
      entry: item.entry,
      isCorrect: item.isCorrect,
      x: Math.max(baseRadius + 10, Math.min(W - baseRadius - 10, item.xFrac * W)),
      y: spawnBaseY + Math.round(item.spawnYOffsetPx * 0.45),
      vx: item.vxFrac * W,
      vy: baseVy * item.speedJitter,
      radius: baseRadius,
      rotation: (item.rockSeed % 360) * (Math.PI / 180),
      rotSpeed: ((item.rockSeed % 2 === 0 ? 1 : -1) * (0.28 + (item.rockSeed % 5) * 0.06)),
      rockSeed: item.rockSeed,
      alive: true,
      hitFlash: 0,
      spawnAlpha: 0.15,
    }));

    syncHudFromSim();
  }, [syncHudFromSim]);

  const handleMistake = useCallback(
    (
      impactX: number,
      impactY: number,
      reason: 'wrong_shot' | 'station_hit'
    ) => {
      const s = simRef.current;
      const target = s.currentTarget;
      const { next, isGameOver } = applyMeteorMistake(s.counters);
      s.counters = next;
      s.shakeTrauma = Math.min(1, s.shakeTrauma + 0.72);
      s.redFlashAlpha = 0.44;
      s.shieldPulse = 1;

      if (target) {
        s.wrongRecords = recordMeteorWrongWord(s.wrongRecords, target);
        setWrongWords([...s.wrongRecords]);
        configRef.current.onRecordWrongWord?.(target);
        s.reminderText = `Đáp án đúng: ${target.hanzi}${
          target.pinyin ? ` (${target.pinyin})` : ''
        }`;
        s.reminderTimer = 1.5;
      }

      // Crimson impact burst
      const burstColors = ['#FB7185', '#F43F5E', '#FDBA74'];
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + Math.random() * 0.2;
        const spd = 80 + Math.random() * 190;
        spawnParticle(
          impactX,
          impactY,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd,
          2.6 + Math.random() * 3.5,
          0.32 + Math.random() * 0.24,
          burstColors[i % burstColors.length],
          'spark'
        );
      }
      spawnParticle(impactX, impactY, 0, 0, 18, 0.34, '#EF4444', 'ring');
      spawnFloatingText(
        impactX,
        Math.max(120, impactY - 18),
        reason === 'station_hit' ? 'Chạm trạm! -1 ❤️' : 'Bắn nhầm! -1 ❤️',
        '#FDA4AF',
        20
      );

      playMeteorSfx(
        reason === 'station_hit' ? 'impact' : 'wrong',
        mutedRef.current
      );

      if (isGameOver) {
        s.meteors.forEach((m) => {
          m.alive = false;
        });
        s.waveCleared = true;
        const updatedBest = saveMeteorBestScore(s.counters.score);
        s.bestScore = updatedBest;
        configRef.current.onScoreSaved?.(updatedBest);
        const earnedCoins = computeGameCoinReward(s.counters.correctCount);
        setRunCoinsEarned(earnedCoins);
        if (!runCoinsAwardedRef.current && earnedCoins > 0) {
          runCoinsAwardedRef.current = true;
          configRef.current.onAwardCoins?.(earnedCoins);
        }
        s.pendingGameOverTimer = 0.55;
      } else if (reason === 'station_hit') {
        s.meteors.forEach((m) => {
          m.alive = false;
        });
        s.waveCleared = true;
        s.nextWaveTimer = 0.8;
      }

      syncHudFromSim();
    },
    [spawnFloatingText, spawnParticle, syncHudFromSim]
  );

  const fireLaserAtMeteor = useCallback(
    (meteor: ActiveMeteor) => {
      const s = simRef.current;
      if (phaseRef.current !== 'playing' || !meteor.alive || s.waveCleared) return;

      const turret = getTurretOrigin();
      const angle = computeTurretAngle(turret.x, turret.y, meteor.x, meteor.y);
      s.turretAngle = angle;
      s.targetTurretAngle = angle;
      s.turretRecoil = 11;
      s.muzzleFlash = 1;

      const muzzleDist = 42;
      const mx = turret.x + Math.sin(angle) * muzzleDist;
      const my = turret.y - Math.cos(angle) * muzzleDist;

      playMeteorSfx('laser', mutedRef.current, s.counters.combo + 1);
      spawnLaserBeam(mx, my, meteor.x, meteor.y, meteor.isCorrect);

      if (meteor.isCorrect) {
        meteor.alive = false;
        s.waveCleared = true;

        // Disintegrate remaining distractors gently
        for (const other of s.meteors) {
          if (other.alive) {
            other.alive = false;
            for (let k = 0; k < 5; k++) {
              const a = Math.random() * Math.PI * 2;
              spawnParticle(
                other.x,
                other.y,
                Math.cos(a) * 65,
                Math.sin(a) * 65,
                2.5,
                0.28,
                '#A78BFA',
                'spark'
              );
            }
          }
        }

        const { next, pointsEarned, leveledUp } = applyMeteorCorrectHit(s.counters);
        s.counters = next;
        s.hitstopTimer = 0.045;
        s.shakeTrauma = Math.min(1, s.shakeTrauma + 0.34);

        const updatedBest = saveMeteorBestScore(s.counters.score);
        if (updatedBest > s.bestScore) {
          s.bestScore = updatedBest;
          configRef.current.onScoreSaved?.(updatedBest);
        }

        // Cosmic shockwave + emerald/cyan/gold debris explosion
        const colors = ['#34D399', '#22D3EE', '#FDE047', '#E879F9', '#FFFFFF'];
        for (let i = 0; i < 24; i++) {
          const ang = (i / 24) * Math.PI * 2 + Math.random() * 0.25;
          const spd = 95 + Math.random() * 240;
          spawnParticle(
            meteor.x,
            meteor.y,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            2.8 + Math.random() * 4.2,
            0.38 + Math.random() * 0.28,
            colors[i % colors.length],
            i % 3 === 0 ? 'shard' : 'spark'
          );
        }
        spawnParticle(meteor.x, meteor.y, 0, 0, 16, 0.36, '#34D399', 'ring');
        spawnParticle(meteor.x, meteor.y, 0, 0, 10, 0.28, '#22D3EE', 'ring');

        const label =
          s.counters.combo >= 2
            ? `+${pointsEarned} · Combo x${s.counters.combo}!`
            : `+${pointsEarned}`;
        spawnFloatingText(
          meteor.x,
          Math.max(125, meteor.y - 24),
          label,
          '#6EE7B7',
          s.counters.combo >= 3 ? 23 : 20
        );

        playMeteorSfx('explode_correct', mutedRef.current, s.counters.combo);
        if (leveledUp) {
          s.levelUpText = `Cấp độ ${s.counters.level}! Thiên thạch nhiều & nhanh hơn`;
          s.levelUpTimer = 1.6;
          playMeteorSfx('levelup', mutedRef.current);
        }

        if (configRef.current.speakOnCorrect) {
          speakChinese(meteor.entry.hanzi, configRef.current.speechRate);
        }

        const diff = getMeteorDifficultyForLevel(s.counters.level);
        s.nextWaveTimer = diff.betweenWaveDelaySec;
        syncHudFromSim();
      } else {
        // Shot a wrong distractor meteor -> destroy that distractor & deduct 1 heart
        meteor.alive = false;
        meteor.hitFlash = 1;
        handleMistake(meteor.x, meteor.y, 'wrong_shot');
      }
    },
    [
      getTurretOrigin,
      handleMistake,
      spawnFloatingText,
      spawnLaserBeam,
      spawnParticle,
      syncHudFromSim,
    ]
  );

  const resetAndStartRun = useCallback(() => {
    stopSpeaking();
    const s = simRef.current;
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect && rect.width >= 320 && rect.height >= 480) {
      s.width = Math.floor(rect.width);
      s.height = Math.floor(rect.height);
    } else if (typeof window !== 'undefined') {
      s.width = Math.max(320, Math.floor(window.innerWidth));
      s.height = Math.max(480, Math.floor(window.innerHeight));
    }

    const savedBest = loadMeteorBestScore();
    s.counters = createInitialMeteorCounters(initialLives);
    s.bestScore = savedBest;
    s.initialBestBeforeRun = savedBest;
    s.waveId = 0;
    s.currentTarget = null;
    s.promptMeaning = '';
    s.meteors = [];
    s.waveCleared = true;
    s.nextWaveTimer = 0;
    s.recentHanzi = [];
    s.wrongRecords = [];
    s.turretAngle = 0;
    s.targetTurretAngle = 0;
    s.turretRecoil = 0;
    s.muzzleFlash = 0;
    s.shieldPulse = 0;
    s.hitstopTimer = 0;
    s.shakeTrauma = 0;
    s.redFlashAlpha = 0;
    s.reminderTimer = 0;
    s.reminderText = null;
    s.levelUpTimer = 0;
    s.levelUpText = null;
    s.pendingGameOverTimer = -1;
    for (const p of s.particles) p.active = false;
    for (const f of s.floats) f.active = false;
    for (const b of s.beams) b.active = false;

    runCoinsAwardedRef.current = false;
    setRunCoinsEarned(0);
    setSrsPushFeedback(null);
    setWrongWords([]);
    setPhase('playing');
    spawnNextWave();
  }, [initialLives, spawnNextWave]);

  useEffect(() => {
    resetAndStartRun();
  }, [resetAndStartRun]);

  // Keyboard shortcuts: 1 / 2 / 3 / 4 to blast meteors left-to-right, P/Escape pause, M mute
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

      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        const slot = Number.parseInt(e.key, 10) as 1 | 2 | 3 | 4;
        const target = simRef.current.meteors.find(
          (m) => m.alive && m.slotKey === slot
        );
        if (target) {
          e.preventDefault();
          fireLaserAtMeteor(target);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fireLaserAtMeteor, resetAndStartRun]);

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

    const drawMeteorBody = (
      c: CanvasRenderingContext2D,
      m: ActiveMeteor,
      showPy: boolean,
      showKeyHint: boolean,
      t: number
    ) => {
      const r = m.radius;
      const flicker = 0.88 + Math.sin(t * 22 + m.rockSeed) * 0.14;

      c.save();
      c.globalAlpha = Math.max(0.15, Math.min(1, m.spawnAlpha));
      c.translate(m.x, m.y);

      // 1. Fiery ascending comet tail streaming behind the falling meteor
      const tailLen = r * 1.45 * flicker;
      const outerTail = c.createLinearGradient(0, -r * 0.2, 0, -r - tailLen);
      outerTail.addColorStop(0, 'rgba(249, 115, 22, 0.72)');
      outerTail.addColorStop(0.42, 'rgba(168, 85, 247, 0.36)');
      outerTail.addColorStop(1, 'rgba(168, 85, 247, 0)');
      c.fillStyle = outerTail;
      c.beginPath();
      c.moveTo(-r * 0.74, -r * 0.12);
      c.quadraticCurveTo(-r * 0.34, -r - tailLen * 0.55, 0, -r - tailLen);
      c.quadraticCurveTo(r * 0.34, -r - tailLen * 0.55, r * 0.74, -r * 0.12);
      c.closePath();
      c.fill();

      const coreTail = c.createLinearGradient(0, -r * 0.25, 0, -r - tailLen * 0.6);
      coreTail.addColorStop(0, 'rgba(254, 240, 138, 0.88)');
      coreTail.addColorStop(0.55, 'rgba(251, 146, 60, 0.42)');
      coreTail.addColorStop(1, 'rgba(251, 146, 60, 0)');
      c.fillStyle = coreTail;
      c.beginPath();
      c.moveTo(-r * 0.44, -r * 0.18);
      c.lineTo(0, -r - tailLen * 0.62);
      c.lineTo(r * 0.44, -r * 0.18);
      c.closePath();
      c.fill();

      // 2. Soft atmospheric halo around rocky meteor
      const haloGrad = c.createRadialGradient(0, 0, r * 0.55, 0, 0, r * 1.38);
      haloGrad.addColorStop(0, 'rgba(251, 146, 60, 0.34)');
      haloGrad.addColorStop(0.55, 'rgba(168, 85, 247, 0.20)');
      haloGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      c.fillStyle = haloGrad;
      c.beginPath();
      c.arc(0, 0, r * 1.38, 0, Math.PI * 2);
      c.fill();

      // 3. Rotating irregular asteroid rock silhouette
      c.save();
      c.rotate(m.rotation);
      const pts = 10;
      c.beginPath();
      for (let i = 0; i < pts; i++) {
        const ang = (i / pts) * Math.PI * 2;
        const bump = 0.88 + (((m.rockSeed + i * 37) % 100) / 100) * 0.2;
        const px = Math.cos(ang) * r * bump;
        const py = Math.sin(ang) * r * bump;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();

      const rockGrad = c.createRadialGradient(-r * 0.25, -r * 0.2, r * 0.12, 0, 0, r * 1.08);
      rockGrad.addColorStop(0, '#312E59');
      rockGrad.addColorStop(0.55, '#1E1B3A');
      rockGrad.addColorStop(1, '#0F0E24');
      c.fillStyle = rockGrad;
      c.fill();

      // Glowing magma rim border
      c.strokeStyle = '#FB923C';
      c.lineWidth = 2.4;
      c.stroke();

      // Subtle inner crater details
      c.fillStyle = 'rgba(15, 23, 42, 0.45)';
      c.beginPath();
      c.arc(-r * 0.38, -r * 0.26, r * 0.16, 0, Math.PI * 2);
      c.arc(r * 0.36, r * 0.32, r * 0.14, 0, Math.PI * 2);
      c.fill();
      c.restore();

      // 4. Crisp High-Contrast Inner Badge for Hanzi + Pinyin legibility
      const badgeGrad = c.createRadialGradient(0, 0, 4, 0, 0, r * 0.82);
      badgeGrad.addColorStop(0, 'rgba(9, 13, 34, 0.92)');
      badgeGrad.addColorStop(1, 'rgba(15, 23, 42, 0.72)');
      c.fillStyle = badgeGrad;
      c.beginPath();
      c.arc(0, 0, r * 0.79, 0, Math.PI * 2);
      c.fill();

      const hanzi = m.entry.hanzi;
      const charLen = Math.max(1, Array.from(hanzi).length);
      const rawFont =
        charLen <= 1
          ? r * 0.76
          : charLen === 2
            ? r * 0.58
            : charLen === 3
              ? r * 0.44
              : r * 0.36;
      const hanziPx = Math.max(14, Math.min(34, Math.round(rawFont)));
      const showPyNow = showPy && Boolean(m.entry.pinyin);

      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `800 ${hanziPx}px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`;
      c.lineWidth = 3.5;
      c.strokeStyle = 'rgba(2, 6, 23, 0.95)';
      c.lineJoin = 'round';
      const hanziY = showPyNow ? -r * 0.14 : 1;
      c.strokeText(hanzi, 0, hanziY, r * 1.56);
      c.fillStyle = '#FFFFFF';
      c.fillText(hanzi, 0, hanziY, r * 1.56);

      if (showPyNow && m.entry.pinyin) {
        const pyPx = Math.max(10, Math.min(14, Math.round(r * 0.27)));
        c.font = `700 ${pyPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
        c.lineWidth = 2.6;
        c.strokeStyle = 'rgba(2, 6, 23, 0.95)';
        c.strokeText(m.entry.pinyin, 0, r * 0.34, r * 1.52);
        c.fillStyle = '#67E8F9';
        c.fillText(m.entry.pinyin, 0, r * 0.34, r * 1.52);
      }

      // 5. Crisp Desktop Keyboard Shortcut Badge (1 / 2 / 3 / 4)
      if (showKeyHint) {
        const bx = -r * 0.76;
        const by = -r * 0.76;
        c.fillStyle = 'rgba(15, 23, 42, 0.95)';
        c.strokeStyle = '#C084FC';
        c.lineWidth = 1.6;
        c.beginPath();
        c.roundRect(bx - 11, by - 11, 22, 22, 6);
        c.fill();
        c.stroke();

        c.font = '800 12px "Plus Jakarta Sans", system-ui, sans-serif';
        c.fillStyle = '#F5D0FE';
        c.fillText(String(m.slotKey), bx, by + 0.5);
      }

      c.restore();
    };

    const drawDefenseStation = (
      c: CanvasRenderingContext2D,
      W: number,
      H: number,
      angle: number,
      recoil: number,
      muzzleFlash: number,
      shieldPulse: number
    ) => {
      const tx = W * 0.5;
      const ty = H - 68;
      const skin = configRef.current.equippedSkinId;
      const isCrimson = skin === 'crimson_plasma';
      const isGalaxy = skin === 'galaxy_violet';

      const coreColor = isCrimson
        ? '#FB7185'
        : isGalaxy
          ? '#C084FC'
          : '#34D399';
      const coreBright = isCrimson
        ? '#FFF1F2'
        : isGalaxy
          ? '#FAE8FF'
          : '#ECFDF5';
      const railEdge = isCrimson
        ? '#FB923C'
        : isGalaxy
          ? '#E879F9'
          : '#38BDF8';
      const barrelGlow = isCrimson
        ? 'rgba(244, 63, 94, 0.3)'
        : isGalaxy
          ? 'rgba(168, 85, 247, 0.32)'
          : 'rgba(16, 185, 129, 0.24)';
      const shieldIdle = isCrimson
        ? 'rgba(251, 146, 60, 0.3)'
        : isGalaxy
          ? 'rgba(192, 132, 252, 0.34)'
          : 'rgba(56, 189, 248, 0.28)';

      // Planetary defense energy shield arc spanning bottom edge
      const shieldY = H - 122;
      c.save();
      c.strokeStyle =
        shieldPulse > 0.05
          ? `rgba(244, 63, 94, ${(0.35 + shieldPulse * 0.55).toFixed(3)})`
          : shieldIdle;
      c.lineWidth = shieldPulse > 0.05 ? 4 : 2;
      c.beginPath();
      c.moveTo(0, shieldY + 26);
      c.quadraticCurveTo(W * 0.5, shieldY - 12, W, shieldY + 26);
      c.stroke();
      c.restore();

      // Rotating Twin-Rail Laser Barrel
      c.save();
      c.translate(tx, ty);
      c.rotate(angle);
      const ry = recoil;

      // Outer barrel glow pass
      c.fillStyle = barrelGlow;
      c.beginPath();
      c.roundRect(-13, -46 + ry, 26, 44, 6);
      c.fill();

      // Twin armored rails
      c.fillStyle = isCrimson ? '#3B0A16' : isGalaxy ? '#2E1065' : '#1E293B';
      c.strokeStyle = railEdge;
      c.lineWidth = 1.8;
      c.beginPath();
      c.roundRect(-11, -42 + ry, 7, 36, 3);
      c.roundRect(4, -42 + ry, 7, 36, 3);
      c.fill();
      c.stroke();

      // Central energy plasma core conduit
      c.fillStyle = coreColor;
      c.beginPath();
      c.roundRect(-3, -45 + ry, 6, 38, 2.5);
      c.fill();

      // Muzzle flash bloom
      if (muzzleFlash > 0.04) {
        const mfGrad = c.createRadialGradient(0, -46 + ry, 2, 0, -46 + ry, 26 * muzzleFlash);
        mfGrad.addColorStop(0, '#FFFFFF');
        mfGrad.addColorStop(0.4, coreColor);
        mfGrad.addColorStop(
          1,
          isCrimson
            ? 'rgba(244, 63, 94, 0)'
            : isGalaxy
              ? 'rgba(168, 85, 247, 0)'
              : 'rgba(16, 185, 129, 0)'
        );
        c.fillStyle = mfGrad;
        c.beginPath();
        c.arc(0, -46 + ry, 26 * muzzleFlash, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();

      // Armored Cosmic Defense Turret Base Dome
      c.save();
      c.translate(tx, ty);
      const baseGlow = c.createRadialGradient(0, 12, 8, 0, 12, 62);
      baseGlow.addColorStop(
        0,
        isCrimson
          ? 'rgba(244, 63, 94, 0.38)'
          : isGalaxy
            ? 'rgba(168, 85, 247, 0.42)'
            : 'rgba(52, 211, 153, 0.34)'
      );
      baseGlow.addColorStop(
        0.6,
        isCrimson
          ? 'rgba(251, 146, 60, 0.18)'
          : isGalaxy
            ? 'rgba(232, 121, 249, 0.2)'
            : 'rgba(139, 92, 246, 0.16)'
      );
      baseGlow.addColorStop(1, 'rgba(139, 92, 246, 0)');
      c.fillStyle = baseGlow;
      c.beginPath();
      c.arc(0, 12, 62, Math.PI, Math.PI * 2);
      c.fill();

      const domeGrad = c.createLinearGradient(0, -18, 0, 34);
      if (isCrimson) {
        domeGrad.addColorStop(0, '#7F1D1D');
        domeGrad.addColorStop(0.55, '#450A0A');
        domeGrad.addColorStop(1, '#111827');
      } else if (isGalaxy) {
        domeGrad.addColorStop(0, '#4C1D95');
        domeGrad.addColorStop(0.55, '#2E1065');
        domeGrad.addColorStop(1, '#0F0724');
      } else {
        domeGrad.addColorStop(0, '#334155');
        domeGrad.addColorStop(0.55, '#1E293B');
        domeGrad.addColorStop(1, '#0B1120');
      }
      c.fillStyle = domeGrad;
      c.beginPath();
      c.arc(0, 16, 36, Math.PI, Math.PI * 2);
      c.lineTo(44, 34);
      c.lineTo(-44, 34);
      c.closePath();
      c.fill();
      c.strokeStyle = isCrimson ? '#FB923C' : isGalaxy ? '#E879F9' : '#67E8F9';
      c.lineWidth = 2;
      c.stroke();

      // Central glowing reactor crystal
      c.fillStyle = coreColor;
      c.beginPath();
      c.arc(0, 6, 8, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = coreBright;
      c.beginPath();
      c.arc(0, 6, 3.6, 0, Math.PI * 2);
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
        s.redFlashAlpha <= 0
      ) {
        return;
      }

      s.time += dt;

      // Decay screen juice & HUD timers
      if (s.shakeTrauma > 0) s.shakeTrauma = Math.max(0, s.shakeTrauma - dt * 2.4);
      if (s.redFlashAlpha > 0) s.redFlashAlpha = Math.max(0, s.redFlashAlpha - dt * 1.6);
      if (s.turretRecoil > 0) s.turretRecoil = Math.max(0, s.turretRecoil - dt * 45);
      if (s.muzzleFlash > 0) s.muzzleFlash = Math.max(0, s.muzzleFlash - dt * 6);
      if (s.shieldPulse > 0) s.shieldPulse = Math.max(0, s.shieldPulse - dt * 2.5);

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

      // Smooth turret barrel rotation interpolation
      s.turretAngle += (s.targetTurretAngle - s.turretAngle) * (1 - Math.exp(-16 * dt));

      // Simulation update during active play
      if (isPlaying) {
        if (s.pendingGameOverTimer > 0) {
          s.pendingGameOverTimer -= dt;
          if (s.pendingGameOverTimer <= 0) {
            s.pendingGameOverTimer = -1;
            playMeteorSfx('gameover', mutedRef.current);
            setPhase('gameover');
            syncHudFromSim();
          }
        }

        if (s.hitstopTimer > 0) {
          s.hitstopTimer = Math.max(0, s.hitstopTimer - dt);
        } else if (s.pendingGameOverTimer < 0) {
          // Drift background stars slowly downward
          for (const st of starsRef.current) {
            st.yFrac += st.speedFrac * dt;
            if (st.yFrac > 1.02) st.yFrac -= 1.04;
          }

          if (s.waveCleared) {
            s.nextWaveTimer -= dt;
            if (s.nextWaveTimer <= 0) {
              spawnNextWave();
            }
          } else {
            const stationLimitY = s.height - 118;
            let correctHitStation: ActiveMeteor | null = null;

            for (const m of s.meteors) {
              if (!m.alive) continue;
              if (m.spawnAlpha < 1) {
                m.spawnAlpha = Math.min(1, m.spawnAlpha + dt * 3.4);
              }
              m.x += m.vx * dt;
              m.y += m.vy * dt;
              m.rotation += m.rotSpeed * dt;

              // Keep meteors comfortably within horizontal screen margins
              const minX = m.radius + 8;
              const maxX = Math.max(minX + 10, s.width - m.radius - 8);
              if (m.x < minX) {
                m.x = minX;
                m.vx = Math.abs(m.vx);
              } else if (m.x > maxX) {
                m.x = maxX;
                m.vx = -Math.abs(m.vx);
              }

              if (m.y + m.radius * 0.7 >= stationLimitY) {
                if (m.isCorrect) {
                  correctHitStation = m;
                } else {
                  // Distractor burns up harmlessly on outer shield
                  m.alive = false;
                  for (let k = 0; k < 6; k++) {
                    const a = Math.random() * Math.PI * 2;
                    spawnParticle(
                      m.x,
                      stationLimitY,
                      Math.cos(a) * 70,
                      -Math.abs(Math.sin(a) * 80),
                      2.4,
                      0.26,
                      '#38BDF8',
                      'spark'
                    );
                  }
                }
              }
            }

            if (correctHitStation) {
              handleMistake(correctHitStation.x, stationLimitY, 'station_hit');
            }
          }

          // Update laser beams
          for (const b of s.beams) {
            if (!b.active) continue;
            b.life -= dt;
            if (b.life <= 0) b.active = false;
          }

          // Update particles
          for (const p of s.particles) {
            if (!p.active) continue;
            p.life -= dt;
            if (p.life <= 0) {
              p.active = false;
              continue;
            }
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vx *= 0.96;
            p.vy *= 0.96;
          }

          // Update floating score callouts
          for (const f of s.floats) {
            if (!f.active) continue;
            f.life -= dt;
            if (f.life <= 0) {
              f.active = false;
              continue;
            }
            f.y += f.vy * dt;
          }
        }
      }

      // === RENDER DEEP COSMOS & METEOR DEFENSE ARENA ===
      const W = s.width;
      const H = s.height;
      ctx.save();

      if (s.shakeTrauma > 0) {
        const mag = s.shakeTrauma * s.shakeTrauma * 11;
        ctx.translate(
          (Math.random() - 0.5) * 2 * mag,
          (Math.random() - 0.5) * 2 * mag
        );
      }

      // 1. Deep Night Cosmos Gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#030512');
      bgGrad.addColorStop(0.5, '#0A0926');
      bgGrad.addColorStop(1, '#120A2D');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(-20, -20, W + 40, H + 40);

      // 2. Soft Purple-Blue Cosmic Nebula Clouds
      const neb1 = ctx.createRadialGradient(
        W * 0.24,
        H * 0.32,
        10,
        W * 0.24,
        H * 0.32,
        Math.max(W, H) * 0.42
      );
      neb1.addColorStop(0, 'rgba(139, 92, 246, 0.20)');
      neb1.addColorStop(0.5, 'rgba(59, 130, 246, 0.08)');
      neb1.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, W, H);

      const neb2 = ctx.createRadialGradient(
        W * 0.78,
        H * 0.55,
        10,
        W * 0.78,
        H * 0.55,
        Math.max(W, H) * 0.38
      );
      neb2.addColorStop(0, 'rgba(168, 85, 247, 0.16)');
      neb2.addColorStop(0.55, 'rgba(14, 165, 233, 0.07)');
      neb2.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, W, H);

      // 3. Drifting Twinkling Starfield
      for (const st of starsRef.current) {
        const alpha = 0.28 + 0.62 * (0.5 + 0.5 * Math.sin(s.time * 2.2 + st.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = st.tint;
        ctx.beginPath();
        ctx.arc(st.xFrac * W, st.yFrac * H, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 4. Skin-Aware Laser / Plasma / Galaxy Beams (dual-pass glow, zero shadowBlur)
      const beamSkin = configRef.current.equippedSkinId;
      for (const b of s.beams) {
        if (!b.active) continue;
        const frac = Math.max(0, b.life / b.maxLife);
        ctx.save();
        ctx.lineCap = 'round';
        const outerColor = !b.isCorrectShot
          ? `rgba(244, 63, 94, ${(frac * 0.42).toFixed(3)})`
          : beamSkin === 'crimson_plasma'
            ? `rgba(249, 115, 22, ${(frac * 0.55).toFixed(3)})`
            : beamSkin === 'galaxy_violet'
              ? `rgba(168, 85, 247, ${(frac * 0.56).toFixed(3)})`
              : `rgba(16, 185, 129, ${(frac * 0.45).toFixed(3)})`;
        const midColor = !b.isCorrectShot
          ? `rgba(251, 113, 133, ${frac.toFixed(3)})`
          : beamSkin === 'crimson_plasma'
            ? `rgba(244, 63, 94, ${frac.toFixed(3)})`
            : beamSkin === 'galaxy_violet'
              ? `rgba(232, 121, 249, ${frac.toFixed(3)})`
              : `rgba(52, 211, 153, ${frac.toFixed(3)})`;

        ctx.strokeStyle = outerColor;
        ctx.lineWidth = 14 * frac;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        ctx.strokeStyle = midColor;
        ctx.lineWidth = 6 * frac;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 255, 255, ${frac.toFixed(3)})`;
        ctx.lineWidth = 2.4 * frac;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
        ctx.restore();
      }

      // 5. Falling Glowing Fiery Meteors
      const showPy = configRef.current.showPinyin;
      const showKeyHint = W >= 640;
      for (const m of s.meteors) {
        if (!m.alive) continue;
        drawMeteorBody(ctx, m, showPy, showKeyHint, s.time);
      }

      // 6. Bottom-Center Rotating Laser Defense Station
      drawDefenseStation(
        ctx,
        W,
        H,
        s.turretAngle,
        s.turretRecoil,
        s.muzzleFlash,
        s.shieldPulse
      );

      // 7. Explosion Shockwaves & Shards
      for (const p of s.particles) {
        if (!p.active) continue;
        const frac = Math.max(0, p.life / p.maxLife);
        ctx.save();
        if (p.kind === 'ring') {
          const ringR = p.size + (1 - frac) * 76;
          ctx.globalAlpha = frac * 0.85;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3.6 * frac;
          ctx.beginPath();
          ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.kind === 'shard') {
          ctx.globalAlpha = frac;
          ctx.fillStyle = p.color;
          ctx.translate(p.x, p.y);
          ctx.rotate(frac * 4);
          const sz = Math.max(2, p.size * frac);
          ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz);
        } else {
          ctx.globalAlpha = frac;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1.2, p.size * frac), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 8. Floating Score / Combo Callouts
      for (const f of s.floats) {
        if (!f.active) continue;
        const frac = Math.max(0, f.life / f.maxLife);
        ctx.save();
        ctx.globalAlpha = Math.min(1, frac * 1.35);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `800 ${f.size}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(2, 6, 23, 0.94)';
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }

      // 9. Brief Red Hull Impact Vignette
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

      if (!isPlaying && s.shakeTrauma <= 0 && s.redFlashAlpha <= 0) {
        idleRendered = true;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [handleMistake, spawnNextWave, spawnParticle, syncHudFromSim]);

  // Pointer Aiming + Instant Tap/Click Firing (`touch-action: none`)
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (phaseRef.current !== 'playing') return;
      const rect = e.currentTarget.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const turret = getTurretOrigin();
      simRef.current.targetTurretAngle = computeTurretAngle(
        turret.x,
        turret.y,
        px,
        py
      );
    },
    [getTurretOrigin]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (phaseRef.current !== 'playing') return;
      const rect = e.currentTarget.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      const turret = getTurretOrigin();
      simRef.current.targetTurretAngle = computeTurretAngle(
        turret.x,
        turret.y,
        px,
        py
      );

      const hit = findHitMeteor(px, py, simRef.current.meteors, 16);
      if (hit) {
        fireLaserAtMeteor(hit);
      }
    },
    [fireLaserAtMeteor, getTurretOrigin]
  );

  return (
    <div
      ref={containerRef}
      data-testid="meteor-defense-game"
      role="dialog"
      aria-modal="true"
      aria-label="Game Phòng Thủ Thiên Thạch"
      className="fixed inset-0 z-[80] overflow-hidden bg-[#030512] text-white select-none"
    >
      {/* Interactive Full-Viewport 60fps Space Defense Canvas */}
      <canvas
        ref={canvasRef}
        data-testid="meteor-canvas"
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        style={{ touchAction: 'none' }}
        className="block w-full h-full cursor-crosshair touch-none select-none"
      />

      {/* Pointer-Pass-Through HUD Overlay */}
      <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-4">
        {/* Top Row: Left Stats + Right Controls */}
        <div className="flex items-start justify-between gap-2">
          {/* Left Cluster: Compact ❤️ xN, Score, Level & Combo */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#090822]/90 border border-purple-400/40 shadow-lg">
              <div
                data-testid="meteor-lives"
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
              <div className="h-5 w-px bg-purple-300/25" aria-hidden="true" />
              <div className="flex items-baseline gap-1.5">
                <span className="text-[11px] font-semibold text-purple-200/80">
                  Điểm
                </span>
                <span
                  data-testid="meteor-score"
                  className="text-xl sm:text-2xl font-extrabold tabular-nums text-emerald-300 leading-none"
                >
                  {hud.score}
                </span>
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-slate-300 tabular-nums">
                · Lv.{hud.level}
              </span>
            </div>

            <div className="flex items-center gap-2 px-1 text-xs font-bold flex-wrap">
              <span className="text-purple-100/80">
                {SOURCE_LABELS[vocabSource]} · BEST {hud.bestScore}
              </span>
              {hud.combo >= 2 && (
                <span
                  data-testid="meteor-combo"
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
              data-testid="meteor-pause-btn"
              aria-label={phase === 'paused' ? 'Tiếp tục chơi' : 'Tạm dừng'}
              title={phase === 'paused' ? 'Tiếp tục (P)' : 'Tạm dừng (P)'}
              onClick={(e) => {
                e.currentTarget.blur();
                setPhase((prev) => (prev === 'paused' ? 'playing' : 'paused'));
              }}
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#0D0B2B]/90 hover:bg-[#1E194D] border border-purple-400/35 text-purple-100 transition-colors cursor-pointer"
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
              data-testid="meteor-mute-btn"
              aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              title={muted ? 'Bật âm thanh (M)' : 'Tắt âm thanh (M)'}
              onClick={(e) => {
                e.currentTarget.blur();
                setMuted((prev) => !prev);
              }}
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#0D0B2B]/90 hover:bg-[#1E194D] border border-purple-400/35 text-purple-100 transition-colors cursor-pointer"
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
              data-testid="meteor-back-btn"
              aria-label="Về Sảnh Game"
              title="Về Sảnh Game"
              onClick={(e) => {
                e.currentTarget.blur();
                stopSpeaking();
                onBackToArcade();
              }}
              className="h-10 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 bg-[#0D0B2B]/90 hover:bg-[#1E194D] border border-purple-400/35 text-purple-100 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Sảnh Game</span>
            </button>
          </div>
        </div>

        {/* Upper Sky Center: Compact High-Contrast Vietnamese Meaning Prompt */}
        <div className="flex flex-col items-center text-center mt-0.5 sm:mt-1 mb-auto px-2">
          {hud.promptMeaning && (
            <div
              data-testid="meteor-prompt"
              className="max-w-xl px-4 sm:px-5 py-2 rounded-2xl bg-[#090822]/92 border border-purple-400/45 shadow-[0_8px_28px_rgba(0,0,0,0.65)]"
            >
              <p className="text-[11px] font-semibold text-purple-300 tracking-wide">
                Bắn thiên thạch mang chữ Hán đúng nghĩa
              </p>
              <h2
                style={{ textShadow: '0 2px 10px rgba(0,0,0,0.9)' }}
                className="text-lg sm:text-2xl font-extrabold text-white leading-snug mt-0.5 text-balance"
              >
                {hud.promptMeaning}
              </h2>
            </div>
          )}

          {/* 1.5s Mistake Reminder Banner */}
          {hud.reminderText && (
            <div
              data-testid="meteor-reminder"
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
              className="mt-2.5 px-4 py-1.5 rounded-xl bg-purple-950 border border-purple-400/65 text-purple-100 text-sm font-extrabold shadow-lg inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{hud.levelUpText}</span>
            </div>
          )}
        </div>

        {/* Quiet Single-Line Bottom Control Hint */}
        <div className="text-center pb-0.5">
          <p className="sm:hidden text-[11px] font-medium text-purple-100/75 whitespace-nowrap">
            Chạm thẳng thiên thạch để bắn tia laser bảo vệ trạm
          </p>
          <p className="hidden sm:block text-xs font-medium text-purple-100/70">
            Click thẳng thiên thạch hoặc bấm phím 1 / 2 / 3 / 4 để bắn laser siêu nhanh
          </p>
        </div>
      </div>

      {/* Pause Modal (Solid High-Contrast Card) */}
      {phase === 'paused' && (
        <div
          data-testid="meteor-pause-modal"
          className="fixed inset-0 z-20 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md"
        >
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 text-white border-2 border-purple-400/60 p-6 text-center shadow-2xl space-y-5">
            <div>
              <h3 className="text-2xl font-extrabold text-white">
                Đang tạm dừng
              </h3>
              <p className="text-sm text-slate-300 mt-1">
                Điểm hiện tại:{' '}
                <strong className="text-emerald-300 tabular-nums">
                  {hud.score}
                </strong>{' '}
                · ❤️ x{hud.lives}
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setPhase('playing')}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-400 hover:to-pink-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Tiếp tục phòng thủ</span>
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

      {/* Game Over Summary Modal (Solid High-Contrast Card + Wrong Words Review) */}
      {phase === 'gameover' && (
        <div
          data-testid="meteor-gameover-modal"
          className="fixed inset-0 z-20 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md"
        >
          <div className="w-full max-w-md max-h-[88dvh] flex flex-col rounded-2xl bg-slate-900 text-white border-2 border-purple-400/60 shadow-2xl overflow-hidden">
            {/* Header & Stats */}
            <div className="px-6 pt-6 pb-4 text-center border-b border-slate-800">
              <h3 className="text-2xl font-extrabold text-white">
                Trạm Phòng Thủ Hết Lá Chắn!
              </h3>
              {hud.isNewBest && (
                <p className="text-xs font-extrabold text-purple-300 mt-1">
                  Kỷ lục phòng thủ vũ trụ mới!
                </p>
              )}

              <div className="grid grid-cols-3 gap-2.5 mt-4">
                <div className="rounded-xl bg-slate-800 border border-slate-700 p-2.5">
                  <p className="text-[11px] font-semibold text-slate-300">
                    Điểm số
                  </p>
                  <p
                    data-testid="meteor-final-score"
                    className="text-xl font-extrabold tabular-nums text-emerald-300 mt-0.5"
                  >
                    {hud.score}
                  </p>
                </div>
                <div className="rounded-xl bg-purple-950/80 border border-purple-500/45 p-2.5">
                  <p className="text-[11px] font-semibold text-purple-200 inline-flex items-center justify-center gap-1">
                    <Trophy className="w-3 h-3 text-amber-300" />
                    BEST
                  </p>
                  <p
                    data-testid="meteor-final-best"
                    className="text-xl font-extrabold tabular-nums text-amber-300 mt-0.5"
                  >
                    {hud.bestScore}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-800 border border-slate-700 p-2.5">
                  <p className="text-[11px] font-semibold text-slate-300">
                    Bắn đúng
                  </p>
                  <p
                    data-testid="meteor-final-correct"
                    className="text-xl font-extrabold tabular-nums text-cyan-300 mt-0.5"
                  >
                    {hud.correctCount} từ
                  </p>
                </div>
              </div>
            </div>

            {/* Wrong Words Review List with Coins & Push to SRS */}
            <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 space-y-2.5">
              <div
                data-testid="meteor-gameover-coins"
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
                  data-testid="meteor-push-srs-btn"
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
                  ? `Từ cần ôn lại (${wrongWords.length} từ) — Đã lưu vào Từ hay sai:`
                  : 'Tuyệt đỉnh xạ thủ! Bạn chưa bỏ lỡ từ nào.'}
              </p>

              {wrongWords.map((item) => (
                <div
                  key={item.entry.hanzi}
                  data-testid="meteor-wrong-word-row"
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-cn text-lg font-extrabold text-white">
                        {item.entry.hanzi}
                      </span>
                      {item.entry.pinyin && (
                        <span className="text-xs font-semibold text-purple-300">
                          {item.entry.pinyin}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-200 truncate mt-0.5">
                      {item.entry.meaning}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Nghe phát âm ${item.entry.hanzi}`}
                    onClick={() => speakChinese(item.entry.hanzi, speechRate)}
                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-purple-600/35 hover:bg-purple-600/55 border border-purple-400/50 text-purple-100 shrink-0 transition-colors cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Footer Action Buttons */}
            <div className="px-6 py-4 border-t border-slate-800 bg-slate-900 flex items-center gap-3">
              <button
                type="button"
                data-testid="meteor-replay-btn"
                onClick={resetAndStartRun}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-400 hover:to-pink-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>☄️ Chiến tiếp ngay</span>
              </button>
              <button
                type="button"
                data-testid="meteor-gameover-back-btn"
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
