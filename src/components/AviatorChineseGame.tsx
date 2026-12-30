import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { LessonData } from '../types/lesson';
import { WrongWordRecord } from '../utils/studyProgress';
import { speakChinese, stopSpeaking } from '../utils/speech';
import { playAviatorSfx } from '../utils/aviatorAudio';
import {
  applyCorrectAnswer,
  applyOrbPickup,
  applyWrongOrMissedAnswer,
  AviatorAnswerOption,
  AviatorGamePhase,
  AviatorMissedWord,
  AviatorQuestion,
  AviatorReflexMode,
  AviatorRunCounters,
  AviatorVocabEntry,
  AviatorVocabSource,
  AviatorWeatherStage,
  buildAllAviatorVocabPools,
  checkRectOverlap,
  computeLaneCentersY,
  createInitialRunCounters,
  ENERGY_MAX,
  generateAviatorQuestion,
  getDifficultyParamsForLevel,
  getWeatherLabelVn,
  loadAviatorBestDistance,
  recordMissedWordInRun,
  saveAviatorBestDistance,
  selectVocabPoolForSource,
} from '../utils/aviatorGameEngine';

import {
  AviatorSkinId,
  computeGameCoinReward,
} from '../utils/coinEconomy';
import type { GamePushSrsResult } from './GameArcadeHub';

export interface AviatorChineseGameProps {
  hsk3LessonsMap: Record<number, LessonData>;
  hsk4LessonsMap: Record<number, LessonData>;
  wrongWords: WrongWordRecord[];
  speechRate: number;
  initialVocabSource?: AviatorVocabSource;
  initialShowPinyin?: boolean;
  initialSpeakOnCorrect?: boolean;
  equippedSkinId?: AviatorSkinId;
  isAdmin?: boolean;
  onRecordWrongWord?: (entry: AviatorVocabEntry) => void;
  onAwardCoins?: (coins: number) => void;
  onPushWrongWordsToSrs?: (entries: AviatorVocabEntry[]) => GamePushSrsResult;
  onClose: () => void;
}

interface CloudEntity {
  x: number;
  yRatio: number;
  scale: number;
  speedMul: number;
  layer: 0 | 1;
  puffs: number;
}

interface ActiveCapsule {
  option: AviatorAnswerOption;
  x: number;
  y: number;
  baseY: number;
  w: number;
  h: number;
  phaseOffset: number;
  resolved: boolean;
  hitState: 'none' | 'correct' | 'wrong';
}

interface ActiveOrb {
  x: number;
  y: number;
  baseY: number;
  r: number;
  phase: number;
  collected: boolean;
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
  kind: 'spark' | 'foam' | 'ring';
}

interface FloatingNotice {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

interface HudSnapshot {
  energy: number;
  trailingEnergy: number;
  distance: number;
  bestDistance: number;
  level: number;
  combo: number;
  maxCombo: number;
  correctCount: number;
  wrongCount: number;
  weatherStage: AviatorWeatherStage;
  activePromptText: string;
  activePromptSubtext?: string;
  reminderText: string | null;
  levelUpBanner: string | null;
}

interface SkyPalette {
  top: [number, number, number];
  mid: [number, number, number];
  horizon: [number, number, number];
  cloud: [number, number, number];
  cloudShadow: [number, number, number];
  seaDark: [number, number, number];
  seaLight: [number, number, number];
  sun: [number, number, number];
  sunAlpha: number;
}

const WEATHER_PALETTES: Record<AviatorWeatherStage, SkyPalette> = {
  1: {
    top: [37, 150, 235],
    mid: [125, 211, 252],
    horizon: [254, 243, 199],
    cloud: [255, 255, 255],
    cloudShadow: [216, 236, 249],
    seaDark: [3, 105, 161],
    seaLight: [14, 165, 233],
    sun: [255, 248, 210],
    sunAlpha: 0.92,
  },
  2: {
    top: [15, 23, 42],
    mid: [30, 58, 95],
    horizon: [82, 107, 138],
    cloud: [148, 163, 184],
    cloudShadow: [51, 65, 85],
    seaDark: [12, 34, 58],
    seaLight: [30, 64, 102],
    sun: [191, 219, 254],
    sunAlpha: 0.22,
  },
  3: {
    top: [76, 29, 36],
    mid: [217, 79, 38],
    horizon: [253, 214, 114],
    cloud: [254, 215, 170],
    cloudShadow: [180, 83, 62],
    seaDark: [24, 59, 92],
    seaLight: [14, 116, 144],
    sun: [255, 237, 170],
    sunAlpha: 0.96,
  },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function rgbStr(c: [number, number, number], alpha = 1): string {
  const r = Math.round(c[0]);
  const g = Math.round(c[1]);
  const b = Math.round(c[2]);
  return alpha >= 0.999 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

const MAX_PARTICLES = 180;
const MAX_FLOATERS = 16;

function createParticlePool(): Particle[] {
  return Array.from({ length: MAX_PARTICLES }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 3,
    life: 0,
    maxLife: 0.5,
    color: '#ffffff',
    gravity: 0,
    kind: 'spark',
  }));
}

function createFloaterPool(): FloatingNotice[] {
  return Array.from({ length: MAX_FLOATERS }, () => ({
    active: false,
    x: 0,
    y: 0,
    vy: -40,
    text: '',
    color: '#ffffff',
    life: 0,
    maxLife: 0.9,
    scale: 1,
  }));
}

function createInitialClouds(width: number): CloudEntity[] {
  const w = Math.max(width, 960);
  const clouds: CloudEntity[] = [];
  for (let i = 0; i < 11; i++) {
    const layer: 0 | 1 = i < 6 ? 0 : 1;
    clouds.push({
      x: (i / 11) * (w + 340) - 120,
      yRatio: layer === 0 ? 0.14 + (i % 4) * 0.13 : 0.22 + ((i * 3) % 4) * 0.15,
      scale: layer === 0 ? 0.62 + (i % 3) * 0.16 : 0.95 + (i % 3) * 0.24,
      speedMul: layer === 0 ? 0.28 : 0.54,
      layer,
      puffs: 3 + (i % 3),
    });
  }
  return clouds;
}

export function AviatorChineseGame({
  hsk3LessonsMap,
  hsk4LessonsMap,
  wrongWords,
  speechRate,
  initialVocabSource = 'hsk3',
  initialShowPinyin = true,
  initialSpeakOnCorrect = true,
  equippedSkinId = 'classic',
  isAdmin = false,
  onRecordWrongWord,
  onAwardCoins,
  onPushWrongWordsToSrs,
  onClose,
}: AviatorChineseGameProps) {
  // Pre-flight config
  const [vocabSource, setVocabSource] = useState<AviatorVocabSource>(initialVocabSource);
  const [reflexMode, setReflexMode] = useState<AviatorReflexMode>('vn_to_cn');
  const [showPinyin, setShowPinyin] = useState<boolean>(initialShowPinyin);
  const [speakOnCorrect, setSpeakOnCorrect] = useState<boolean>(initialSpeakOnCorrect);
  const [muted, setMuted] = useState<boolean>(false);

  // Game phase & run end state
  const [phase, setPhase] = useState<AviatorGamePhase>('title');
  const [bestDistance, setBestDistance] = useState<number>(() =>
    loadAviatorBestDistance()
  );
  const [missedWords, setMissedWords] = useState<AviatorMissedWord[]>([]);
  const [runCoinsEarned, setRunCoinsEarned] = useState<number>(0);
  const [srsPushFeedback, setSrsPushFeedback] = useState<string | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(() => ({
    energy: ENERGY_MAX,
    trailingEnergy: ENERGY_MAX,
    distance: 0,
    bestDistance: loadAviatorBestDistance(),
    level: 1,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    wrongCount: 0,
    weatherStage: 1,
    activePromptText: '',
    activePromptSubtext: undefined,
    reminderText: null,
    levelUpBanner: null,
  }));

  const pools = useMemo(
    () => buildAllAviatorVocabPools(hsk3LessonsMap, hsk4LessonsMap, wrongWords),
    [hsk3LessonsMap, hsk4LessonsMap, wrongWords]
  );

  const selectedPoolInfo = useMemo(
    () => selectVocabPoolForSource(vocabSource, pools),
    [vocabSource, pools]
  );

  const canTakeOff =
    selectedPoolInfo.primaryPool.length > 0 &&
    selectedPoolInfo.distractorPool.length >= 2;

  // Refs synced for zero-tear-down 60fps canvas loop
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const energyRingRef = useRef<SVGCircleElement | null>(null);
  const trailingRingRef = useRef<SVGCircleElement | null>(null);
  const energyTextRef = useRef<HTMLSpanElement | null>(null);
  const distanceTextRef = useRef<HTMLSpanElement | null>(null);
  const phaseRef = useRef<AviatorGamePhase>(phase);
  const runCoinsAwardedRef = useRef<boolean>(false);
  const exhaustAccumRef = useRef<number>(0);
  const configRef = useRef({
    vocabSource,
    reflexMode,
    showPinyin,
    speakOnCorrect,
    muted,
    speechRate,
    equippedSkinId,
    onRecordWrongWord,
    onAwardCoins,
  });
  const poolsRef = useRef(pools);
  const bestDistanceRef = useRef(bestDistance);

  useEffect(() => {
    phaseRef.current = phase;
    document.body.dataset.state =
      phase === 'crashing' ? 'gameover' : phase;
  }, [phase]);

  useEffect(() => {
    configRef.current = {
      vocabSource,
      reflexMode,
      showPinyin,
      speakOnCorrect,
      muted,
      speechRate,
      equippedSkinId,
      onRecordWrongWord,
      onAwardCoins,
    };
  }, [
    vocabSource,
    reflexMode,
    showPinyin,
    speakOnCorrect,
    muted,
    speechRate,
    equippedSkinId,
    onRecordWrongWord,
    onAwardCoins,
  ]);

  useEffect(() => {
    poolsRef.current = pools;
  }, [pools]);

  useEffect(() => {
    bestDistanceRef.current = bestDistance;
  }, [bestDistance]);

  // Restore document.body.dataset.state & stop game speech cleanly on unmount
  useEffect(() => {
    const prevBodyState = document.body.dataset.state;
    document.body.dataset.state = 'title';
    return () => {
      stopSpeaking();
      if (prevBodyState === undefined) {
        delete document.body.dataset.state;
      } else {
        document.body.dataset.state = prevBodyState;
      }
    };
  }, []);

  // Mutable simulation state inside a single ref (never triggers 60Hz React re-renders)
  const simRef = useRef({
    width: 1280,
    height: 760,
    time: 0,
    seaAngle: 0,
    propAngle: 0,
    planeX: 210,
    planeY: 320,
    planeTargetY: 320,
    planeVy: 0,
    planePitch: 0,
    planeHurtTimer: 0,
    planeFlashTimer: 0,
    hitstopTimer: 0,
    shakeTrauma: 0,
    crashTimer: 0,
    crashSplashed: false,
    scarfNodes: [0, 0, 0, 0, 0, 0],
    balloonX: 460,
    balloonInitialized: false,
    balloonPhase: 0,
    lightningAlpha: 0,
    lightningTimer: 3.4,
    lightningBoltX: 600,
    clouds: createInitialClouds(1280),
    particles: createParticlePool(),
    particleCursor: 0,
    floaters: createFloaterPool(),
    floaterCursor: 0,
    counters: createInitialRunCounters(),
    trailingEnergy: ENERGY_MAX,
    currentQuestion: null as AviatorQuestion | null,
    questionSeq: 0,
    recentHanzi: [] as string[],
    capsules: [] as ActiveCapsule[],
    orbs: [] as ActiveOrb[],
    nextQuestionCountdown: 0.75,
    reminderText: null as string | null,
    reminderTimer: 0,
    levelUpBanner: null as string | null,
    levelUpTimer: 0,
    missedList: [] as AviatorMissedWord[],
    keysHeld: new Set<string>(),
    pointerActive: false,
    hudSyncAccum: 0,
    // Smoothly lerped current sky palette
    palette: {
      top: [...WEATHER_PALETTES[1].top] as [number, number, number],
      mid: [...WEATHER_PALETTES[1].mid] as [number, number, number],
      horizon: [...WEATHER_PALETTES[1].horizon] as [number, number, number],
      cloud: [...WEATHER_PALETTES[1].cloud] as [number, number, number],
      cloudShadow: [...WEATHER_PALETTES[1].cloudShadow] as [number, number, number],
      seaDark: [...WEATHER_PALETTES[1].seaDark] as [number, number, number],
      seaLight: [...WEATHER_PALETTES[1].seaLight] as [number, number, number],
      sun: [...WEATHER_PALETTES[1].sun] as [number, number, number],
      sunAlpha: WEATHER_PALETTES[1].sunAlpha,
    } as SkyPalette,
  });

  const emitParticles = useCallback(
    (
      x: number,
      y: number,
      count: number,
      colors: string[],
      speedMin: number,
      speedMax: number,
      gravity: number,
      kind: 'spark' | 'foam' | 'ring' = 'spark'
    ) => {
      const sim = simRef.current;
      for (let i = 0; i < count; i++) {
        const p = sim.particles[sim.particleCursor];
        sim.particleCursor = (sim.particleCursor + 1) % MAX_PARTICLES;
        const angle =
          kind === 'foam'
            ? -Math.PI * (0.15 + Math.random() * 0.7)
            : Math.random() * Math.PI * 2;
        const speed = speedMin + Math.random() * (speedMax - speedMin);
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed;
        p.size = kind === 'ring' ? 14 : 3 + Math.random() * 4.5;
        p.maxLife = kind === 'ring' ? 0.38 : 0.42 + Math.random() * 0.42;
        p.life = p.maxLife;
        p.color = colors[i % colors.length];
        p.gravity = gravity;
        p.kind = kind;
      }
    },
    []
  );

  const emitFloater = useCallback(
    (x: number, y: number, text: string, color: string, scale = 1) => {
      const sim = simRef.current;
      const f = sim.floaters[sim.floaterCursor];
      sim.floaterCursor = (sim.floaterCursor + 1) % MAX_FLOATERS;
      f.active = true;
      f.x = x;
      f.y = y;
      f.vy = -52;
      f.text = text;
      f.color = color;
      f.maxLife = 1.05;
      f.life = 1.05;
      f.scale = scale;
    },
    []
  );

  const syncHudNow = useCallback(() => {
    const sim = simRef.current;
    const diff = getDifficultyParamsForLevel(sim.counters.level);
    setHud({
      energy: Math.round(sim.counters.energy),
      trailingEnergy: Math.round(sim.trailingEnergy),
      distance: Math.round(sim.counters.distance),
      bestDistance: Math.max(bestDistanceRef.current, Math.round(sim.counters.distance)),
      level: sim.counters.level,
      combo: sim.counters.combo,
      maxCombo: sim.counters.maxCombo,
      correctCount: sim.counters.correctCount,
      wrongCount: sim.counters.wrongCount,
      weatherStage: diff.weatherStage,
      activePromptText: sim.currentQuestion?.promptText ?? '',
      activePromptSubtext: sim.currentQuestion?.promptSubtext,
      reminderText: sim.reminderTimer > 0 ? sim.reminderText : null,
      levelUpBanner: sim.levelUpTimer > 0 ? sim.levelUpBanner : null,
    });
  }, []);

  const spawnNextQuestionWave = useCallback(() => {
    const sim = simRef.current;
    const cfg = configRef.current;
    const { primaryPool, distractorPool } = selectVocabPoolForSource(
      cfg.vocabSource,
      poolsRef.current
    );
    sim.questionSeq += 1;
    const nextQ = generateAviatorQuestion(
      sim.questionSeq,
      primaryPool,
      distractorPool,
      cfg.reflexMode,
      cfg.showPinyin,
      sim.recentHanzi
    );
    if (!nextQ) return;

    sim.currentQuestion = nextQ;
    sim.recentHanzi = [...sim.recentHanzi.slice(-11), nextQ.target.hanzi];

    const seaTopY = sim.height - Math.max(76, Math.min(132, sim.height * 0.145));
    const laneYs = computeLaneCentersY(sim.height, seaTopY);
    const isNarrow = sim.width < 640;
    const capsuleW =
      cfg.reflexMode === 'cn_to_vn'
        ? isNarrow
          ? 184
          : 238
        : isNarrow
          ? 152
          : 196;
    const capsuleH = cfg.showPinyin && cfg.reflexMode === 'vn_to_cn' ? 62 : 54;
    const startX = sim.width + 80;

    // Slight natural horizontal stagger so the wave feels fluid yet simultaneous to read
    const laneOffsets = [0, 26, 12];
    sim.capsules = nextQ.options.map((option, idx) => ({
      option,
      x: startX + laneOffsets[idx],
      y: laneYs[option.laneIndex],
      baseY: laneYs[option.laneIndex],
      w: capsuleW,
      h: capsuleH,
      phaseOffset: idx * 1.45,
      resolved: false,
      hitState: 'none',
    }));
  }, []);

  const spawnEnergyOrbArc = useCallback(() => {
    const sim = simRef.current;
    const seaTopY = sim.height - Math.max(76, Math.min(132, sim.height * 0.145));
    const centerY = Math.max(
      190,
      Math.min(seaTopY - 120, sim.height * (0.36 + Math.random() * 0.22))
    );
    const arcAmp = 42 + Math.random() * 24;
    const startX = sim.width + 65;
    const count = 4;
    const orbs: ActiveOrb[] = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const y = centerY - Math.sin(t * Math.PI) * arcAmp;
      orbs.push({
        x: startX + i * 54,
        y,
        baseY: y,
        r: 11,
        phase: i * 0.8,
        collected: false,
      });
    }
    sim.orbs = orbs;
  }, []);

  const startFlight = useCallback(() => {
    const cfg = configRef.current;
    const { primaryPool, distractorPool } = selectVocabPoolForSource(
      cfg.vocabSource,
      poolsRef.current
    );
    if (primaryPool.length === 0 || distractorPool.length < 2) return;

    stopSpeaking();
    const sim = simRef.current;
    sim.counters = createInitialRunCounters();
    sim.trailingEnergy = ENERGY_MAX;
    sim.currentQuestion = null;
    sim.capsules = [];
    sim.orbs = [];
    sim.recentHanzi = [];
    sim.missedList = [];
    sim.nextQuestionCountdown = 0.65;
    sim.reminderText = null;
    sim.reminderTimer = 0;
    sim.levelUpBanner = null;
    sim.levelUpTimer = 0;
    sim.hitstopTimer = 0;
    sim.shakeTrauma = 0;
    sim.planeHurtTimer = 0;
    sim.planeFlashTimer = 0;
    sim.crashTimer = 0;
    sim.crashSplashed = false;
    sim.planePitch = 0;
    sim.planeVy = 0;
    const startY = Math.max(180, sim.height * 0.44);
    sim.planeY = startY;
    sim.planeTargetY = startY;
    sim.scarfNodes = [startY, startY, startY, startY, startY, startY];
    sim.keysHeld.clear();

    // Clear particles & floaters cleanly
    for (let i = 0; i < MAX_PARTICLES; i++) sim.particles[i].active = false;
    for (let i = 0; i < MAX_FLOATERS; i++) sim.floaters[i].active = false;

    runCoinsAwardedRef.current = false;
    setRunCoinsEarned(0);
    setSrsPushFeedback(null);
    setMissedWords([]);
    phaseRef.current = 'playing';
    document.body.dataset.state = 'playing';
    setPhase('playing');
    playAviatorSfx('takeoff', cfg.muted);

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    syncHudNow();
  }, [syncHudNow]);

  const togglePause = useCallback(() => {
    if (phaseRef.current === 'playing') {
      phaseRef.current = 'paused';
      document.body.dataset.state = 'paused';
      setPhase('paused');
      simRef.current.keysHeld.clear();
      stopSpeaking();
      syncHudNow();
    } else if (phaseRef.current === 'paused') {
      phaseRef.current = 'playing';
      document.body.dataset.state = 'playing';
      setPhase('playing');
      simRef.current.keysHeld.clear();
    }
  }, [syncHudNow]);

  const handleExit = useCallback(() => {
    stopSpeaking();
    onClose();
  }, [onClose]);

  // Keyboard controls (ArrowUp/Down, W/S, P pause, Esc exit/pause, Enter/Space takeoff on title)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current === 'title') {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleExit();
          return;
        }
        if ((e.key === 'Enter' || e.key === ' ') && !(e.target instanceof HTMLButtonElement)) {
          e.preventDefault();
          startFlight();
          return;
        }
        return;
      }

      if (e.key === 'p' || e.key === 'P') {
        if (phaseRef.current === 'playing' || phaseRef.current === 'paused') {
          e.preventDefault();
          togglePause();
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (phaseRef.current === 'playing') {
          togglePause();
        } else if (phaseRef.current === 'paused') {
          togglePause();
        } else {
          handleExit();
        }
        return;
      }

      if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'w' ||
        e.key === 'W' ||
        e.key === 's' ||
        e.key === 'S'
      ) {
        if (phaseRef.current === 'playing') {
          e.preventDefault();
          simRef.current.keysHeld.add(e.key);
          simRef.current.pointerActive = false;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      simRef.current.keysHeld.delete(e.key);
    };

    const clearHeld = () => {
      simRef.current.keysHeld.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearHeld);
    document.addEventListener('visibilitychange', clearHeld);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearHeld);
      document.removeEventListener('visibilitychange', clearHeld);
    };
  }, [handleExit, startFlight, togglePause]);

  // Main 60fps HTML5 Canvas 2D Loop (mounts ONCE, never tears down on HUD updates)
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(420, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const sim = simRef.current;
      sim.width = w;
      sim.height = h;
      sim.planeX = Math.max(78, Math.min(220, w * 0.17));
      if (!sim.balloonInitialized) {
        sim.balloonX = w < 900 ? w * 0.72 : w * 0.38;
        sim.balloonInitialized = true;
      }
      if (phaseRef.current === 'title') {
        sim.planeY = h * 0.48;
        sim.planeTargetY = h * 0.48;
      }
    };

    let rafId = 0;
    let lastTs = performance.now();
    let pausedFrameRendered = false;

    const handleResize = () => {
      resizeCanvas();
      pausedFrameRendered = false;
    };

    resizeCanvas();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    const triggerCrash = () => {
      const sim = simRef.current;
      if (phaseRef.current === 'crashing' || phaseRef.current === 'gameover') return;
      phaseRef.current = 'crashing';
      document.body.dataset.state = 'gameover';
      setPhase('crashing');
      sim.crashTimer = 0.72;
      sim.crashSplashed = false;
      sim.capsules = [];
      sim.orbs = [];
      sim.keysHeld.clear();
      const finalDist = Math.round(sim.counters.distance);
      const savedBest = saveAviatorBestDistance(finalDist);
      bestDistanceRef.current = savedBest;
      setBestDistance(savedBest);
      setMissedWords([...sim.missedList]);
      const earnedCoins = computeGameCoinReward(sim.counters.correctCount);
      setRunCoinsEarned(earnedCoins);
      if (!runCoinsAwardedRef.current && earnedCoins > 0) {
        runCoinsAwardedRef.current = true;
        configRef.current.onAwardCoins?.(earnedCoins);
      }
      playAviatorSfx('splash', configRef.current.muted);
      syncHudNow();
    };

    const handleQuestionResolvedWrong = (reason: 'wrong' | 'missed', impactX: number, impactY: number) => {
      const sim = simRef.current;
      const cfg = configRef.current;
      const target = sim.currentQuestion?.target;
      const outcome = applyWrongOrMissedAnswer(sim.counters);
      sim.counters = outcome.next;
      sim.planeHurtTimer = 0.42;
      sim.planeFlashTimer = 0.08;
      sim.hitstopTimer = 0.045;
      sim.shakeTrauma = Math.min(1, sim.shakeTrauma + 0.65);

      playAviatorSfx('wrong', cfg.muted);
      emitParticles(
        impactX,
        impactY,
        20,
        ['#FB7185', '#F97316', '#FDE047', '#EF4444'],
        70,
        240,
        260,
        'spark'
      );
      emitFloater(sim.planeX + 24, sim.planeY - 34, '-25% ⚡', '#FCA5A5', 1.05);

      if (target) {
        sim.missedList = recordMissedWordInRun(sim.missedList, target, reason);
        cfg.onRecordWrongWord?.(target);
        const pinyinPart = target.pinyin ? ` (${target.pinyin})` : '';
        sim.reminderText = `Đáp án đúng: ${target.hanzi}${pinyinPart} — ${target.capsuleMeaning}`;
        sim.reminderTimer = 1.65;
      }

      sim.capsules = [];
      sim.currentQuestion = null;

      if (outcome.isDepleted) {
        triggerCrash();
      } else {
        const diff = getDifficultyParamsForLevel(sim.counters.level);
        sim.nextQuestionCountdown = diff.betweenQuestionDelaySec * 0.85;
        spawnEnergyOrbArc();
        syncHudNow();
      }
    };

    const drawSkyAndSun = (w: number, h: number, pal: SkyPalette, lightning: number) => {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.88);
      skyGrad.addColorStop(0, rgbStr(pal.top));
      skyGrad.addColorStop(0.56, rgbStr(pal.mid));
      skyGrad.addColorStop(1, rgbStr(pal.horizon));
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Sun / warm atmospheric glow
      const sunX = w * 0.78;
      const sunY = h * 0.24;
      const sunR = Math.min(w, h) * 0.16;
      const haloGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.12, sunX, sunY, sunR * 2.1);
      haloGrad.addColorStop(0, rgbStr(pal.sun, pal.sunAlpha));
      haloGrad.addColorStop(0.35, rgbStr(pal.sun, pal.sunAlpha * 0.35));
      haloGrad.addColorStop(1, rgbStr(pal.sun, 0));
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Lightning flash in storm stage
      if (lightning > 0.01) {
        ctx.fillStyle = `rgba(224, 242, 254, ${(lightning * 0.38).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);

        // Forked lightning silhouette (fast layered glow without heavy shadowBlur)
        if (lightning > 0.4) {
          const bx = simRef.current.lightningBoltX;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(bx, 0);
          ctx.lineTo(bx - 18, h * 0.14);
          ctx.lineTo(bx + 14, h * 0.23);
          ctx.lineTo(bx - 12, h * 0.38);
          ctx.lineTo(bx + 8, h * 0.5);
          ctx.strokeStyle = `rgba(186, 230, 253, ${(lightning * 0.42).toFixed(3)})`;
          ctx.lineWidth = 10;
          ctx.stroke();
          ctx.strokeStyle = `rgba(240, 249, 255, ${(lightning * 0.94).toFixed(3)})`;
          ctx.lineWidth = 2.8;
          ctx.stroke();
          ctx.restore();
        }
      }
    };

    const drawClouds = (w: number, h: number, layer: 0 | 1, pal: SkyPalette) => {
      const sim = simRef.current;
      for (const c of sim.clouds) {
        if (c.layer !== layer) continue;
        const cx = c.x;
        const cy = c.yRatio * h;
        const s = c.scale;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(s, s);

        // Subtle cloud belly shadow
        ctx.fillStyle = rgbStr(pal.cloudShadow, layer === 0 ? 0.55 : 0.72);
        ctx.beginPath();
        ctx.arc(-34, 8, 22, 0, Math.PI * 2);
        ctx.arc(0, 6, 30, 0, Math.PI * 2);
        ctx.arc(36, 9, 23, 0, Math.PI * 2);
        ctx.fill();

        // Main bright cloud puffs
        ctx.fillStyle = rgbStr(pal.cloud, layer === 0 ? 0.72 : 0.9);
        ctx.beginPath();
        ctx.arc(-36, 2, 22, 0, Math.PI * 2);
        ctx.arc(-10, -10, 28, 0, Math.PI * 2);
        ctx.arc(22, -6, 26, 0, Math.PI * 2);
        ctx.arc(42, 4, 19, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // Subtle diagonal rain streaks during Level 2 storm
      if (layer === 1 && sim.counters.level === 2 && phaseRef.current === 'playing') {
        ctx.save();
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.24)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        const t = sim.time * 480;
        for (let i = 0; i < 34; i++) {
          const rx = ((i * 97 - t * 0.45) % (w + 160) + (w + 160)) % (w + 160) - 80;
          const ry = ((i * 73 + t) % (h + 60)) - 30;
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 9, ry + 22);
        }
        ctx.stroke();
        ctx.restore();
      }
    };

    const drawHotAirBalloon = (w: number, h: number) => {
      const sim = simRef.current;
      const bx = sim.balloonX;
      const by = h * 0.28 + Math.sin(sim.balloonPhase) * 14;
      const scale = w < 640 ? 0.68 : 0.9;

      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(scale, scale);

      // Rigging strings
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.75)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-11, 44);
      ctx.lineTo(-8, 63);
      ctx.moveTo(11, 44);
      ctx.lineTo(8, 63);
      ctx.stroke();

      // Wicker basket
      ctx.fillStyle = '#B45309';
      drawRoundedRectPath(ctx, -10, 62, 20, 14, 3);
      ctx.fill();
      ctx.fillStyle = '#92400E';
      ctx.fillRect(-10, 66, 20, 3);

      // Envelope silhouette
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.bezierCurveTo(46, -56, 54, -8, 16, 44);
      ctx.lineTo(-16, 44);
      ctx.bezierCurveTo(-54, -8, -46, -56, 0, -56);
      ctx.closePath();
      ctx.fillStyle = '#EA580C';
      ctx.fill();

      // Clip to envelope for clean vertical stripes & equator banner
      ctx.save();
      ctx.clip();

      // Warm cream side gores
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.ellipse(-22, -8, 14, 60, 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(22, -8, 14, 60, -0.14, 0, Math.PI * 2);
      ctx.fill();

      // Teal center stripe
      ctx.fillStyle = '#0284C7';
      ctx.beginPath();
      ctx.ellipse(0, -8, 15, 62, 0, 0, Math.PI * 2);
      ctx.fill();

      // Soft sun highlight on upper-left curve
      const sheen = ctx.createRadialGradient(-18, -28, 4, -10, -20, 58);
      sheen.addColorStop(0, 'rgba(255,255,255,0.42)');
      sheen.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(-56, -60, 112, 110);

      // Signature Banner Band across balloon: "汉语 của Nguyên" (fits 100% inside envelope)
      ctx.fillStyle = 'rgba(255, 251, 235, 0.96)';
      ctx.fillRect(-56, -15, 112, 22);
      ctx.fillStyle = '#0369A1';
      ctx.fillRect(-56, -15, 112, 2.2);
      ctx.fillRect(-56, 5, 112, 2.2);

      ctx.fillStyle = '#0F172A';
      ctx.font = '800 8.5px "Be Vietnam Pro", "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('汉语 của Nguyên', 0, -3.5, 72);

      ctx.restore();

      // Subtle envelope outline
      ctx.strokeStyle = 'rgba(124, 45, 18, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.bezierCurveTo(46, -56, 54, -8, 16, 44);
      ctx.lineTo(-16, 44);
      ctx.bezierCurveTo(-54, -8, -46, -56, 0, -56);
      ctx.closePath();
      ctx.stroke();

      ctx.restore();
    };

    const drawRotatingOceanDome = (w: number, h: number, pal: SkyPalette) => {
      const sim = simRef.current;
      const seaHeightVisible = Math.max(76, Math.min(132, h * 0.145));
      const radius = Math.max(w * 1.12, 980);
      const centerX = w * 0.5;
      const centerY = h - seaHeightVisible + radius;
      const halfSpan = Math.asin(Math.min(0.92, (w * 0.5 + 90) / radius)) + 0.08;
      const twoPi = Math.PI * 2;
      const topCenter = -Math.PI / 2;

      // 1. Back translucent wave arc rotating slightly slower for parallax depth
      const backWaveCount = 46;
      const backRot = sim.seaAngle * 0.75;
      const backStep = twoPi / backWaveCount;
      const backStart = Math.floor(((topCenter + backRot - halfSpan) / twoPi) * backWaveCount);
      const backEnd = Math.ceil(((topCenter + backRot + halfSpan) / twoPi) * backWaveCount);

      ctx.save();
      ctx.beginPath();
      for (let i = backStart; i <= backEnd; i++) {
        const a = i * backStep - backRot;
        const rCrest = radius + 12 + Math.sin(i * 1.9 + sim.time * 2.5) * 4;
        const px = centerX + Math.cos(a) * rCrest;
        const py = centerY + Math.sin(a) * rCrest;
        if (i === backStart) {
          ctx.moveTo(px, py);
        } else {
          const aMid = (i - 0.5) * backStep - backRot;
          const rTrough = radius + 3;
          ctx.quadraticCurveTo(
            centerX + Math.cos(aMid) * rTrough,
            centerY + Math.sin(aMid) * rTrough,
            px,
            py
          );
        }
      }
      ctx.lineTo(w + 60, h + 16);
      ctx.lineTo(-60, h + 16);
      ctx.closePath();
      ctx.fillStyle = rgbStr(pal.seaLight, 0.52);
      ctx.fill();
      ctx.restore();

      // 2. Main rotating ocean dome — visible scalloped horizon arc only
      const waveCount = 56;
      const mainRot = sim.seaAngle;
      const mainStep = twoPi / waveCount;
      const mainStart = Math.floor(((topCenter + mainRot - halfSpan) / twoPi) * waveCount);
      const mainEnd = Math.ceil(((topCenter + mainRot + halfSpan) / twoPi) * waveCount);

      ctx.save();
      ctx.beginPath();
      for (let i = mainStart; i <= mainEnd; i++) {
        const a0 = i * mainStep - mainRot;
        const aMid = (i + 0.5) * mainStep - mainRot;
        const a1 = (i + 1) * mainStep - mainRot;
        const waveHeight = 8 + Math.sin(i * 2.7 + sim.time * 4.2) * 3.5;
        const rOuter = radius + waveHeight;
        const rInner = radius - 2;
        if (i === mainStart) {
          ctx.moveTo(centerX + Math.cos(a0) * rInner, centerY + Math.sin(a0) * rInner);
        }
        ctx.quadraticCurveTo(
          centerX + Math.cos(aMid) * rOuter,
          centerY + Math.sin(aMid) * rOuter,
          centerX + Math.cos(a1) * rInner,
          centerY + Math.sin(a1) * rInner
        );
      }

      // Stroke white foam crest along just the top scalloped horizon
      ctx.strokeStyle = 'rgba(240, 249, 255, 0.65)';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Close cleanly down to bottom viewport edges and fill with vertical ocean gradient
      ctx.lineTo(w + 60, h + 16);
      ctx.lineTo(-60, h + 16);
      ctx.closePath();

      const seaGrad = ctx.createLinearGradient(0, h - seaHeightVisible - 14, 0, h);
      seaGrad.addColorStop(0, 'rgba(186, 230, 253, 0.92)');
      seaGrad.addColorStop(0.18, rgbStr(pal.seaLight));
      seaGrad.addColorStop(1, rgbStr(pal.seaDark));
      ctx.fillStyle = seaGrad;
      ctx.fill();

      // Inner stylized wave ripple arcs (visible arc subset only)
      const rippleCount = 28;
      const rippleStep = twoPi / rippleCount;
      const rStart = Math.floor(((topCenter + mainRot - halfSpan) / twoPi) * rippleCount);
      const rEnd = Math.ceil(((topCenter + mainRot + halfSpan) / twoPi) * rippleCount);
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.24)';
      ctx.lineWidth = 2;
      for (let i = rStart; i <= rEnd; i++) {
        const a = i * rippleStep - mainRot;
        const modIdx = ((i % 3) + 3) % 3;
        const r = radius - 22 - modIdx * 18;
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, a, a + 0.08);
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawEnergyOrbs = () => {
      const sim = simRef.current;
      for (const orb of sim.orbs) {
        if (orb.collected) continue;
        const pulse = 1 + Math.sin(sim.time * 6 + orb.phase) * 0.12;
        const r = orb.r * pulse;

        ctx.save();
        ctx.translate(orb.x, orb.y);
        const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.1);
        glow.addColorStop(0, 'rgba(167, 243, 208, 0.95)');
        glow.addColorStop(0.45, 'rgba(16, 185, 129, 0.55)');
        glow.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#34D399';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ECFDF5';
        ctx.beginPath();
        ctx.arc(-2.5, -2.5, r * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const drawAnswerCapsules = () => {
      const sim = simRef.current;
      const isCnToVn = configRef.current.reflexMode === 'cn_to_vn';

      for (const cap of sim.capsules) {
        if (cap.resolved) continue;
        const pulse = 0.5 + 0.5 * Math.sin(sim.time * 5 + cap.phaseOffset);
        const x = cap.x - cap.w / 2;
        const y = cap.y - cap.h / 2;
        const r = cap.h / 2;

        ctx.save();

        // Fast multi-ring cyan-teal luminous energy aura (zero shadowBlur overhead)
        drawRoundedRectPath(ctx, x - 6, y - 6, cap.w + 12, cap.h + 12, r + 6);
        ctx.fillStyle = `rgba(56, 189, 248, ${(0.18 + pulse * 0.1).toFixed(3)})`;
        ctx.fill();

        drawRoundedRectPath(ctx, x - 3, y - 3, cap.w + 6, cap.h + 6, r + 3);
        ctx.fillStyle = `rgba(94, 234, 212, ${(0.24 + pulse * 0.12).toFixed(3)})`;
        ctx.fill();

        // Deep glass-navy core so Chinese characters & Pinyin pop clearly against ANY sky
        const coreGrad = ctx.createLinearGradient(x, y, x, y + cap.h);
        coreGrad.addColorStop(0, 'rgba(15, 34, 62, 0.93)');
        coreGrad.addColorStop(1, 'rgba(8, 22, 44, 0.96)');
        drawRoundedRectPath(ctx, x, y, cap.w, cap.h, r);
        ctx.fillStyle = coreGrad;
        ctx.fill();

        // Bright glowing energy rim
        ctx.lineWidth = 2.6;
        const rimGrad = ctx.createLinearGradient(x, y, x + cap.w, y + cap.h);
        rimGrad.addColorStop(0, '#67E8F9');
        rimGrad.addColorStop(0.5, '#34D399');
        rimGrad.addColorStop(1, '#38BDF8');
        ctx.strokeStyle = rimGrad;
        ctx.stroke();

        // Top glossy energy sheen bar
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        drawRoundedRectPath(ctx, x + 12, y + 4, cap.w - 24, 9, 4.5);
        ctx.fill();

        // Left & right glowing energy nodes
        ctx.fillStyle = '#5EEAD4';
        ctx.beginPath();
        ctx.arc(x + 15, cap.y, 4.5, 0, Math.PI * 2);
        ctx.arc(x + cap.w - 15, cap.y, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Text inside capsule
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const maxTextW = cap.w - 44;

        if (!isCnToVn) {
          const hasPinyin = Boolean(cap.option.secondaryPinyin);
          const hanziLen = cap.option.primaryText.length;
          const hanziSize = hanziLen >= 4 ? 20 : hanziLen === 3 ? 23 : 26;
          ctx.font = `900 ${hanziSize}px "Noto Sans SC", "PingFang SC", sans-serif`;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(
            cap.option.primaryText,
            cap.x,
            hasPinyin ? cap.y - 9 : cap.y + 1,
            maxTextW
          );

          if (hasPinyin && cap.option.secondaryPinyin) {
            ctx.font = '700 12.5px "Be Vietnam Pro", system-ui, sans-serif';
            ctx.fillStyle = '#7DD3FC';
            ctx.fillText(cap.option.secondaryPinyin, cap.x, cap.y + 15, maxTextW);
          }
        } else {
          // Vietnamese meaning label (auto-fit up to 2 crisp lines)
          const label = cap.option.primaryText;
          ctx.font = '800 14.5px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.fillStyle = '#FFFFFF';
          if (ctx.measureText(label).width <= maxTextW) {
            ctx.fillText(label, cap.x, cap.y + 0.5, maxTextW);
          } else {
            const words = label.split(' ');
            const mid = Math.ceil(words.length / 2);
            const line1 = words.slice(0, mid).join(' ');
            const line2 = words.slice(mid).join(' ');
            ctx.font = '800 13px "Be Vietnam Pro", system-ui, sans-serif';
            ctx.fillText(line1, cap.x, cap.y - 8, maxTextW);
            ctx.fillText(line2, cap.x, cap.y + 9, maxTextW);
          }
        }

        ctx.restore();
      }
    };

    const drawAviatorPlane = () => {
      const sim = simRef.current;
      const scale = sim.width < 640 ? 0.84 : 1.14;
      const skin = configRef.current.equippedSkinId;
      const isDragon = skin === 'dragon_fire';
      const isGolden = skin === 'golden_jet';

      ctx.save();
      ctx.translate(sim.planeX, sim.planeY);
      ctx.scale(scale, scale);

      // Subtle hurt wobble
      if (sim.planeHurtTimer > 0) {
        const wobble = Math.sin(sim.time * 58) * 5 * (sim.planeHurtTimer / 0.42);
        ctx.translate(0, wobble);
      }

      // Golden Jet luminous aura behind plane
      if (isGolden) {
        const auraGrad = ctx.createRadialGradient(-6, 0, 8, -6, 0, 56);
        auraGrad.addColorStop(0, 'rgba(254, 240, 138, 0.36)');
        auraGrad.addColorStop(0.6, 'rgba(245, 158, 11, 0.14)');
        auraGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(-6, 0, 56, 0, Math.PI * 2);
        ctx.fill();
      } else if (isDragon) {
        const auraGrad = ctx.createRadialGradient(-8, 0, 8, -8, 0, 50);
        auraGrad.addColorStop(0, 'rgba(239, 68, 68, 0.32)');
        auraGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(-8, 0, 50, 0, Math.PI * 2);
        ctx.fill();
      }

      // Flowing multi-segment pilot scarf (drawn in world-relative trailing curve before pitch rotation)
      ctx.save();
      ctx.beginPath();
      const scarfAnchorX = -10;
      const scarfAnchorY = -12;
      ctx.moveTo(scarfAnchorX, scarfAnchorY);
      for (let i = 0; i < sim.scarfNodes.length; i++) {
        const nx = scarfAnchorX - (i + 1) * 11.5;
        const ny =
          (sim.scarfNodes[i] - sim.planeY) / scale -
          12 +
          Math.sin(sim.time * 16 - i * 0.9) * (2.5 + i * 0.85);
        ctx.lineTo(nx, ny);
      }
      ctx.strokeStyle = isDragon ? '#F97316' : isGolden ? '#FDE047' : '#E11D48';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Accent trim edge along scarf
      ctx.strokeStyle = isDragon ? '#FEF08A' : isGolden ? '#FFFFFF' : '#FDE047';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      ctx.rotate(sim.planePitch);

      const isHitFlash = sim.planeFlashTimer > 0;

      // Tail fin
      ctx.fillStyle = isHitFlash
        ? '#FFFFFF'
        : isDragon
          ? '#111827'
          : isGolden
            ? '#B45309'
            : '#0284C7';
      ctx.beginPath();
      ctx.moveTo(-48, -2);
      ctx.lineTo(-56, -24);
      ctx.lineTo(-34, -22);
      ctx.lineTo(-26, -2);
      ctx.closePath();
      ctx.fill();

      // Tail horizontal stabilizer
      ctx.fillStyle = isHitFlash
        ? '#FFFFFF'
        : isDragon
          ? '#7F1D1D'
          : isGolden
            ? '#D97706'
            : '#0369A1';
      drawRoundedRectPath(ctx, -56, -3, 20, 6, 3);
      ctx.fill();

      // Rear landing wheel strut
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(12, 12);
      ctx.lineTo(18, 25);
      ctx.moveTo(4, 12);
      ctx.lineTo(15, 25);
      ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(17, 26, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isGolden ? '#FEF08A' : '#E2E8F0';
      ctx.beginPath();
      ctx.arc(17, 26, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Main fuselage body (skin-aware gradient)
      const bodyGrad = ctx.createLinearGradient(-48, -16, 42, 18);
      if (isHitFlash) {
        bodyGrad.addColorStop(0, '#FFF1F2');
        bodyGrad.addColorStop(0.55, '#FECDD3');
        bodyGrad.addColorStop(1, '#FDA4AF');
      } else if (isDragon) {
        bodyGrad.addColorStop(0, '#EF4444');
        bodyGrad.addColorStop(0.52, '#991B1B');
        bodyGrad.addColorStop(1, '#111827');
      } else if (isGolden) {
        bodyGrad.addColorStop(0, '#FEF08A');
        bodyGrad.addColorStop(0.5, '#F59E0B');
        bodyGrad.addColorStop(1, '#92400E');
      } else {
        bodyGrad.addColorStop(0, '#FB923C');
        bodyGrad.addColorStop(0.55, '#EA580C');
        bodyGrad.addColorStop(1, '#C2410C');
      }
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-48, -4);
      ctx.quadraticCurveTo(-18, -18, 30, -14);
      ctx.quadraticCurveTo(44, -12, 46, 0);
      ctx.quadraticCurveTo(44, 13, 24, 15);
      ctx.quadraticCurveTo(-18, 16, -48, 5);
      ctx.closePath();
      ctx.fill();

      // Racing stripe along fuselage
      ctx.fillStyle = isHitFlash
        ? '#FFFFFF'
        : isDragon
          ? '#F97316'
          : isGolden
            ? '#FFFBEB'
            : '#FEF3C7';
      ctx.beginPath();
      ctx.moveTo(-40, 0);
      ctx.lineTo(35, -3);
      ctx.lineTo(35, 3);
      ctx.lineTo(-40, 3.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = isHitFlash
        ? '#FFFFFF'
        : isDragon
          ? '#111827'
          : isGolden
            ? '#FBBF24'
            : '#0EA5E9';
      ctx.fillRect(-28, 3.2, 54, 2.6);

      // Cockpit cutout + Pilot with aviator helmet & goggles
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.ellipse(-6, -11, 13, 6.5, 0, Math.PI, 0, false);
      ctx.fill();

      // Pilot face
      ctx.fillStyle = '#FDBA74';
      ctx.beginPath();
      ctx.arc(-5, -18, 8.2, 0, Math.PI * 2);
      ctx.fill();

      // Aviator helmet
      ctx.fillStyle = isDragon ? '#1F2937' : isGolden ? '#B45309' : '#78350F';
      ctx.beginPath();
      ctx.arc(-6, -19.5, 8.5, Math.PI * 0.88, Math.PI * 2.02);
      ctx.closePath();
      ctx.fill();

      // Aviator flight goggles
      ctx.fillStyle = isDragon ? '#FB923C' : '#FDE047';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(1.5, -18.5, 4.2, 3.2, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cockpit curved windshield
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.9)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(6, -13);
      ctx.quadraticCurveTo(10, -23, 2, -25);
      ctx.stroke();

      // Swept foreground wing
      const wingGrad = ctx.createLinearGradient(-8, 2, 16, 15);
      if (isHitFlash) {
        wingGrad.addColorStop(0, '#FFFFFF');
        wingGrad.addColorStop(1, '#E0F2FE');
      } else if (isDragon) {
        wingGrad.addColorStop(0, '#1F2937');
        wingGrad.addColorStop(1, '#030712');
      } else if (isGolden) {
        wingGrad.addColorStop(0, '#FDE047');
        wingGrad.addColorStop(1, '#D97706');
      } else {
        wingGrad.addColorStop(0, '#38BDF8');
        wingGrad.addColorStop(1, '#0284C7');
      }
      ctx.fillStyle = wingGrad;
      ctx.beginPath();
      ctx.moveTo(-14, 3);
      ctx.lineTo(22, 2);
      ctx.quadraticCurveTo(26, 8, 18, 12);
      ctx.lineTo(-16, 10);
      ctx.closePath();
      ctx.fill();

      // Metallic engine cowling & nose spinner
      ctx.fillStyle = isDragon ? '#1F2937' : isGolden ? '#FEF08A' : '#E2E8F0';
      drawRoundedRectPath(ctx, 36, -11, 10, 22, 4);
      ctx.fill();
      ctx.fillStyle = isDragon ? '#F97316' : isGolden ? '#D97706' : '#DC2626';
      ctx.beginPath();
      ctx.moveTo(46, -6);
      ctx.quadraticCurveTo(55, 0, 46, 6);
      ctx.closePath();
      ctx.fill();

      // Spinning propeller blades + motion blur disc
      const bladeSpan = 22 * Math.abs(Math.sin(sim.propAngle)) + 5;
      ctx.fillStyle = isGolden
        ? 'rgba(254, 240, 138, 0.42)'
        : 'rgba(241, 245, 249, 0.32)';
      ctx.beginPath();
      ctx.ellipse(50, 0, 3.5, 25, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isGolden ? '#92400E' : '#1E293B';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(50, -bladeSpan);
      ctx.lineTo(50, bladeSpan);
      ctx.stroke();

      ctx.restore();
    };

    const drawParticlesAndFloaters = () => {
      const sim = simRef.current;
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = sim.particles[i];
        if (!p.active) continue;
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        if (p.kind === 'ring') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3 * alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size + (1 - alpha) * 44, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.45 + alpha * 0.55), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      for (let i = 0; i < MAX_FLOATERS; i++) {
        const f = sim.floaters[i];
        if (!f.active) continue;
        const alpha = Math.min(1, (f.life / f.maxLife) * 1.4);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `900 ${Math.round(18 * f.scale)}px "Be Vietnam Pro", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }
    };

    const tick = (nowTs: number) => {
      const rawDt = (nowTs - lastTs) / 1000;
      lastTs = nowTs;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      const sim = simRef.current;
      const currentPhase = phaseRef.current;
      const w = sim.width;
      const h = sim.height;
      const seaTopY = h - Math.max(76, Math.min(132, h * 0.145));

      // Real-time timers (shake, hitflash, hitstop)
      if (sim.shakeTrauma > 0) {
        sim.shakeTrauma = Math.max(0, sim.shakeTrauma - dt * 1.9);
      }
      if (sim.planeFlashTimer > 0) {
        sim.planeFlashTimer = Math.max(0, sim.planeFlashTimer - dt);
      }
      if (sim.planeHurtTimer > 0) {
        sim.planeHurtTimer = Math.max(0, sim.planeHurtTimer - dt);
      }

      let simDt = dt;
      if (sim.hitstopTimer > 0) {
        sim.hitstopTimer = Math.max(0, sim.hitstopTimer - dt);
        simDt = 0;
      }

      const diff = getDifficultyParamsForLevel(sim.counters.level);
      const targetWeather: AviatorWeatherStage =
        currentPhase === 'title' ? 1 : diff.weatherStage;
      const targetPal = WEATHER_PALETTES[targetWeather];

      // Smooth sky weather color crossfade
      const colorBlend = Math.min(1, dt * 1.6);
      sim.palette.top = lerpRgb(sim.palette.top, targetPal.top, colorBlend);
      sim.palette.mid = lerpRgb(sim.palette.mid, targetPal.mid, colorBlend);
      sim.palette.horizon = lerpRgb(sim.palette.horizon, targetPal.horizon, colorBlend);
      sim.palette.cloud = lerpRgb(sim.palette.cloud, targetPal.cloud, colorBlend);
      sim.palette.cloudShadow = lerpRgb(sim.palette.cloudShadow, targetPal.cloudShadow, colorBlend);
      sim.palette.seaDark = lerpRgb(sim.palette.seaDark, targetPal.seaDark, colorBlend);
      sim.palette.seaLight = lerpRgb(sim.palette.seaLight, targetPal.seaLight, colorBlend);
      sim.palette.sun = lerpRgb(sim.palette.sun, targetPal.sun, colorBlend);
      sim.palette.sunAlpha = lerp(sim.palette.sunAlpha, targetPal.sunAlpha, colorBlend);

      // Pause freezes simulation cleanly while continuing to render the paused frame
      if (currentPhase !== 'paused') {
        sim.time += simDt;
        const speedMul =
          currentPhase === 'title'
            ? 0.55
            : currentPhase === 'gameover'
              ? 0.22
              : diff.worldScrollSpeed;

        sim.seaAngle += simDt * 0.21 * speedMul;
        sim.propAngle += simDt * 42;

        // Parallax clouds
        for (const c of sim.clouds) {
          c.x -= simDt * 92 * c.speedMul * speedMul;
          if (c.x < -160) {
            c.x = w + 140 + Math.random() * 90;
          }
        }

        // Distant hot-air balloon
        sim.balloonX -= simDt * 18 * speedMul;
        sim.balloonPhase += simDt * 1.1;
        if (sim.balloonX < -110) {
          sim.balloonX = w + 120;
        }

        // Storm lightning flash in Level 2
        if (targetWeather === 2 && currentPhase === 'playing') {
          sim.lightningTimer -= simDt;
          if (sim.lightningTimer <= 0) {
            sim.lightningAlpha = 1;
            sim.lightningBoltX = w * (0.35 + Math.random() * 0.5);
            sim.lightningTimer = 3.2 + Math.random() * 4.2;
          }
        }
        if (sim.lightningAlpha > 0) {
          sim.lightningAlpha = Math.max(0, sim.lightningAlpha - simDt * 3.8);
        }

        // Update particles & floating texts
        for (let i = 0; i < MAX_PARTICLES; i++) {
          const p = sim.particles[i];
          if (!p.active) continue;
          p.life -= dt;
          if (p.life <= 0) {
            p.active = false;
            continue;
          }
          p.vy += p.gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
        for (let i = 0; i < MAX_FLOATERS; i++) {
          const f = sim.floaters[i];
          if (!f.active) continue;
          f.life -= dt;
          if (f.life <= 0) {
            f.active = false;
            continue;
          }
          f.y += f.vy * dt;
        }

        // Plane vertical kinematics
        if (currentPhase === 'title') {
          const idleY = h * 0.5 + Math.sin(sim.time * 2.3) * 18;
          sim.planeVy = (idleY - sim.planeY) * 6;
          sim.planeY = idleY;
          sim.planePitch = Math.sin(sim.time * 2.3 + 0.6) * 0.08;
        } else if (currentPhase === 'playing') {
          const minY = Math.max(132, h * 0.2);
          const maxY = seaTopY - 40;

          // Keyboard steering overrides target smoothly
          const up = sim.keysHeld.has('ArrowUp') || sim.keysHeld.has('w') || sim.keysHeld.has('W');
          const down =
            sim.keysHeld.has('ArrowDown') || sim.keysHeld.has('s') || sim.keysHeld.has('S');
          if (up && !down) {
            sim.planeTargetY -= 440 * simDt;
          } else if (down && !up) {
            sim.planeTargetY += 440 * simDt;
          }
          sim.planeTargetY = Math.max(minY, Math.min(maxY, sim.planeTargetY));

          // Smooth spring-damped Y follow
          const dy = sim.planeTargetY - sim.planeY;
          sim.planeVy = dy * 10.5;
          sim.planeY += sim.planeVy * simDt;
          sim.planeY = Math.max(minY, Math.min(maxY, sim.planeY));
          const targetPitch = Math.max(-0.34, Math.min(0.34, sim.planeVy * 0.00085));
          sim.planePitch = lerp(sim.planePitch, targetPitch, Math.min(1, simDt * 12));

          // Skin exhaust trail particles (Golden Jet golden smoke / Dragon Fire embers)
          const activeSkin = configRef.current.equippedSkinId;
          if (activeSkin === 'golden_jet' || activeSkin === 'dragon_fire') {
            exhaustAccumRef.current += simDt;
            const interval = activeSkin === 'golden_jet' ? 0.045 : 0.075;
            if (exhaustAccumRef.current >= interval) {
              exhaustAccumRef.current = 0;
              const p = sim.particles[sim.particleCursor];
              sim.particleCursor = (sim.particleCursor + 1) % MAX_PARTICLES;
              p.active = true;
              p.x = sim.planeX - 54;
              p.y = sim.planeY + (Math.random() - 0.5) * 10;
              p.vx = -(115 + Math.random() * 85);
              p.vy = (Math.random() - 0.5) * 26;
              p.size = activeSkin === 'golden_jet' ? 4 + Math.random() * 4.5 : 2.8 + Math.random() * 3.2;
              p.maxLife = activeSkin === 'golden_jet' ? 0.55 : 0.38;
              p.life = p.maxLife;
              p.color =
                activeSkin === 'golden_jet'
                  ? Math.random() > 0.45
                    ? '#FDE047'
                    : '#F59E0B'
                  : Math.random() > 0.5
                    ? '#F97316'
                    : '#EF4444';
              p.gravity = activeSkin === 'golden_jet' ? -12 : -22;
              p.kind = 'spark';
            }
          }

          // Distance & ambient energy drain
          sim.counters.distance += diff.distancePerSec * simDt;
          sim.counters.energy = Math.max(0, sim.counters.energy - diff.energyDrainPerSec * simDt);
          sim.trailingEnergy = lerp(sim.trailingEnergy, sim.counters.energy, Math.min(1, dt * 4.5));

          if (sim.counters.energy <= 0) {
            triggerCrash();
          }

          // Timers for reminder & level-up banner (sync React HUD only when they expire)
          let shouldSyncDiscreteHud = false;
          if (sim.reminderTimer > 0) {
            sim.reminderTimer = Math.max(0, sim.reminderTimer - simDt);
            if (sim.reminderTimer === 0) shouldSyncDiscreteHud = true;
          }
          if (sim.levelUpTimer > 0) {
            sim.levelUpTimer = Math.max(0, sim.levelUpTimer - simDt);
            if (sim.levelUpTimer === 0) shouldSyncDiscreteHud = true;
          }
          if (shouldSyncDiscreteHud) {
            syncHudNow();
          }

          // Plane hitbox (generous & fair)
          const planeBox = {
            x: sim.planeX - 30,
            y: sim.planeY - 17,
            w: 72,
            h: 34,
          };

          // Move & collide small arc energy orbs
          for (const orb of sim.orbs) {
            if (orb.collected) continue;
            orb.x -= diff.capsuleSpeedPxPerSec * 1.08 * simDt;
            orb.y = orb.baseY + Math.sin(sim.time * 4.5 + orb.phase) * 7;
            const orbBox = {
              x: orb.x - orb.r,
              y: orb.y - orb.r,
              w: orb.r * 2,
              h: orb.r * 2,
            };
            if (checkRectOverlap(planeBox, orbBox)) {
              orb.collected = true;
              sim.counters = applyOrbPickup(sim.counters);
              playAviatorSfx('orb', configRef.current.muted);
              emitParticles(
                orb.x,
                orb.y,
                8,
                ['#34D399', '#A7F3D0', '#FFFFFF'],
                50,
                160,
                100,
                'spark'
              );
              emitFloater(orb.x, orb.y - 16, '+5% ⚡', '#6EE7B7', 0.85);
            }
          }
          sim.orbs = sim.orbs.filter((o) => !o.collected && o.x > -40);

          // Spawn or move answer capsules
          if (sim.capsules.length === 0 && phaseRef.current === 'playing') {
            sim.nextQuestionCountdown -= simDt;
            if (sim.nextQuestionCountdown <= 0) {
              spawnNextQuestionWave();
              syncHudNow();
            }
          } else if (sim.capsules.length > 0 && phaseRef.current === 'playing') {
            let hitCorrectCapsule: ActiveCapsule | null = null;
            let hitWrongCapsule: ActiveCapsule | null = null;
            let missedCorrect = false;

            for (const cap of sim.capsules) {
              if (cap.resolved) continue;
              cap.x -= diff.capsuleSpeedPxPerSec * simDt;
              cap.y = cap.baseY + Math.sin(sim.time * 3.1 + cap.phaseOffset) * 5.5;

              const capBox = {
                x: cap.x - cap.w / 2 + 6,
                y: cap.y - cap.h / 2 + 5,
                w: cap.w - 12,
                h: cap.h - 10,
              };

              if (checkRectOverlap(planeBox, capBox)) {
                if (cap.option.isCorrect) {
                  hitCorrectCapsule = cap;
                } else {
                  hitWrongCapsule = cap;
                }
                break;
              }

              if (cap.option.isCorrect && cap.x + cap.w / 2 < -20) {
                missedCorrect = true;
              }
            }

            if (hitCorrectCapsule) {
              const res = applyCorrectAnswer(sim.counters);
              sim.counters = res.next;
              sim.trailingEnergy = Math.max(sim.trailingEnergy, sim.counters.energy);
              const cfg = configRef.current;

              playAviatorSfx('collect', cfg.muted, sim.counters.combo);
              emitParticles(
                hitCorrectCapsule.x,
                hitCorrectCapsule.y,
                26,
                ['#34D399', '#5EEAD4', '#FDE047', '#FFFFFF'],
                80,
                290,
                120,
                'spark'
              );
              emitParticles(
                hitCorrectCapsule.x,
                hitCorrectCapsule.y,
                1,
                ['#5EEAD4'],
                0,
                0,
                0,
                'ring'
              );
              emitFloater(
                hitCorrectCapsule.x,
                hitCorrectCapsule.y - 18,
                sim.counters.combo >= 2
                  ? `+18% ⚡ · Combo x${sim.counters.combo}`
                  : '+18% ⚡',
                '#A7F3D0',
                1.08
              );

              if (cfg.speakOnCorrect && !cfg.muted) {
                speakChinese(hitCorrectCapsule.option.entry.hanzi, cfg.speechRate);
              }

              if (res.leveledUp) {
                const nextWeather = getDifficultyParamsForLevel(sim.counters.level).weatherStage;
                sim.levelUpBanner = `LEVEL ${sim.counters.level} · ${getWeatherLabelVn(nextWeather)}`;
                sim.levelUpTimer = 2.4;
                playAviatorSfx('levelup', cfg.muted);
                emitParticles(
                  sim.planeX + 30,
                  sim.planeY,
                  22,
                  ['#FDE047', '#38BDF8', '#FFFFFF'],
                  90,
                  260,
                  80,
                  'spark'
                );
              }

              sim.capsules = [];
              sim.currentQuestion = null;
              const nextDiff = getDifficultyParamsForLevel(sim.counters.level);
              sim.nextQuestionCountdown = nextDiff.betweenQuestionDelaySec;
              spawnEnergyOrbArc();
              syncHudNow();
            } else if (hitWrongCapsule) {
              handleQuestionResolvedWrong('wrong', hitWrongCapsule.x, hitWrongCapsule.y);
            } else if (missedCorrect) {
              handleQuestionResolvedWrong('missed', sim.planeX, sim.planeY);
            }
          }

          // Zero-React-Re-render HUD ref mutation for Energy Ring & Distance
          sim.hudSyncAccum += dt;
          if (sim.hudSyncAccum >= 0.08) {
            sim.hudSyncAccum = 0;
            const ePct = Math.round(sim.counters.energy);
            const eRatio = Math.max(0, Math.min(1, sim.counters.energy / ENERGY_MAX));
            const tRatio = Math.max(0, Math.min(1, sim.trailingEnergy / ENERGY_MAX));
            const circ = 2 * Math.PI * 24;
            if (energyRingRef.current) {
              energyRingRef.current.setAttribute(
                'stroke-dashoffset',
                String(circ * (1 - eRatio))
              );
              energyRingRef.current.setAttribute(
                'stroke',
                ePct <= 25 ? '#EF4444' : ePct <= 50 ? '#F59E0B' : '#10B981'
              );
            }
            if (trailingRingRef.current) {
              trailingRingRef.current.setAttribute(
                'stroke-dashoffset',
                String(circ * (1 - tRatio))
              );
            }
            if (energyTextRef.current) {
              energyTextRef.current.textContent = `${ePct}%`;
            }
            if (distanceTextRef.current) {
              distanceTextRef.current.textContent = Math.round(
                sim.counters.distance
              ).toLocaleString('en-US');
            }
          }
        } else if (currentPhase === 'crashing') {
          sim.crashTimer -= dt;
          sim.planeVy += 880 * dt;
          sim.planeY += sim.planeVy * dt;
          sim.planePitch = Math.min(0.85, sim.planePitch + dt * 2.2);

          if (!sim.crashSplashed && sim.planeY >= seaTopY - 6) {
            sim.crashSplashed = true;
            sim.shakeTrauma = 0.75;
            emitParticles(
              sim.planeX + 18,
              seaTopY,
              34,
              ['#FFFFFF', '#E0F2FE', '#7DD3FC', '#BAE6FD'],
              90,
              320,
              460,
              'foam'
            );
          }

          if (sim.crashTimer <= 0) {
            phaseRef.current = 'gameover';
            document.body.dataset.state = 'gameover';
            setPhase('gameover');
            syncHudNow();
          }
        }

        // Update trailing scarf cloth nodes
        if (sim.scarfNodes.length > 0) {
          sim.scarfNodes[0] = lerp(sim.scarfNodes[0], sim.planeY, Math.min(1, dt * 16));
          for (let i = 1; i < sim.scarfNodes.length; i++) {
            sim.scarfNodes[i] = lerp(
              sim.scarfNodes[i],
              sim.scarfNodes[i - 1],
              Math.min(1, dt * 14)
            );
          }
        }
      }

      // Skip redundant canvas repaints while paused to keep CPU/GPU idle
      if (currentPhase === 'paused') {
        if (pausedFrameRendered) {
          rafId = window.requestAnimationFrame(tick);
          return;
        }
        pausedFrameRendered = true;
      } else {
        pausedFrameRendered = false;
      }

      // === RENDER SCENE ===
      ctx.save();
      if (sim.shakeTrauma > 0) {
        const mag = sim.shakeTrauma * sim.shakeTrauma * 12;
        ctx.translate(
          (Math.random() * 2 - 1) * mag,
          (Math.random() * 2 - 1) * mag
        );
      }

      drawSkyAndSun(w, h, sim.palette, sim.lightningAlpha);
      drawClouds(w, h, 0, sim.palette);
      drawHotAirBalloon(w, h);
      drawClouds(w, h, 1, sim.palette);
      drawEnergyOrbs();
      drawAnswerCapsules();
      if (currentPhase !== 'gameover') {
        drawAviatorPlane();
      }
      drawRotatingOceanDome(w, h, sim.palette);
      drawParticlesAndFloaters();

      // Low-energy peripheral danger vignette (only when <= 25% during active play)
      if (currentPhase === 'playing' && sim.counters.energy <= 25) {
        const pulse = 0.14 + 0.1 * Math.sin(sim.time * 9);
        const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.34, w / 2, h / 2, Math.max(w, h) * 0.68);
        vig.addColorStop(0, 'rgba(220, 38, 38, 0)');
        vig.addColorStop(1, `rgba(220, 38, 38, ${pulse.toFixed(3)})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.restore();

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [emitFloater, emitParticles, spawnEnergyOrbArc, spawnNextQuestionWave, syncHudNow]);

  // Pointer & touch steering directly on canvas container
  const updateTargetYFromClientY = useCallback((clientY: number) => {
    if (phaseRef.current !== 'playing') return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    simRef.current.pointerActive = true;
    simRef.current.planeTargetY = clientY - rect.top;
  }, []);

  // Energy Gauge SVG geometry
  const gaugeRadius = 24;
  const gaugeCirc = 2 * Math.PI * gaugeRadius;
  const energyRatio = Math.max(0, Math.min(1, hud.energy / ENERGY_MAX));
  const trailingRatio = Math.max(0, Math.min(1, hud.trailingEnergy / ENERGY_MAX));
  const energyStrokeColor =
    hud.energy <= 25 ? '#EF4444' : hud.energy <= 50 ? '#F59E0B' : '#10B981';

  const sourceOptions: Array<{
    id: AviatorVocabSource;
    label: string;
    count: number;
  }> = [
    { id: 'hsk3', label: 'HSK 3', count: pools.hsk3.length },
    { id: 'hsk4', label: 'HSK 4', count: pools.hsk4.length },
    { id: 'combined', label: 'HSK 3 + 4', count: pools.combined.length },
    { id: 'wrong', label: 'Từ hay sai của tôi', count: pools.wrong.length },
  ];

  return (
    <div
      ref={containerRef}
      data-testid="aviator-game-overlay"
      data-phase={phase}
      role="dialog"
      aria-modal="true"
      aria-label="Game lái máy bay luyện phản xạ từ vựng — Giải trí cùng Nguyên"
      onPointerMove={(e) => updateTargetYFromClientY(e.clientY)}
      onPointerDown={(e) => {
        if (phaseRef.current === 'playing' && e.target === canvasRef.current) {
          updateTargetYFromClientY(e.clientY);
        }
      }}
      onTouchMove={(e) => {
        if (phaseRef.current === 'playing' && e.touches[0]) {
          updateTargetYFromClientY(e.touches[0].clientY);
        }
      }}
      className="fixed inset-0 z-[70] overflow-hidden select-none touch-none bg-[#0EA5E9]"
    >
      {/* Isolated Live 60fps HTML5 Canvas 2D */}
      <canvas
        ref={canvasRef}
        data-testid="aviator-game-canvas"
        className="block w-full h-full"
      />

      {/* =====================================================================
          PLAYING & PAUSED HUD (Minimalist Video-Style Perimeter Clusters)
          ===================================================================== */}
      {(phase === 'playing' || phase === 'paused' || phase === 'crashing') && (
        <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-5">
          {/* Top Row: Left Energy/Distance/Level | Right Utility Controls */}
          <div className="flex items-start justify-between gap-3">
            {/* Top-Left Cluster: Circular Energy Gauge + DISTANCE + LEVEL */}
            <div
              data-testid="aviator-hud-metrics"
              className="flex items-center gap-3 sm:gap-4 rounded-2xl px-3.5 py-2.5"
              style={{
                background: 'rgba(15, 23, 42, 0.54)',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.22)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
              }}
            >
              {/* Circular Energy Gauge */}
              <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                <svg
                  viewBox="0 0 60 60"
                  className="w-full h-full -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="30"
                    cy="30"
                    r={gaugeRadius}
                    fill="rgba(15,23,42,0.45)"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="5.5"
                  />
                  {/* Delayed trailing drain bar */}
                  <circle
                    ref={trailingRingRef}
                    cx="30"
                    cy="30"
                    r={gaugeRadius}
                    fill="none"
                    stroke="rgba(251, 191, 36, 0.55)"
                    strokeWidth="5.5"
                    strokeDasharray={gaugeCirc}
                    strokeDashoffset={gaugeCirc * (1 - trailingRatio)}
                    strokeLinecap="round"
                  />
                  {/* Live energy ring */}
                  <circle
                    ref={energyRingRef}
                    cx="30"
                    cy="30"
                    r={gaugeRadius}
                    fill="none"
                    stroke={energyStrokeColor}
                    strokeWidth="5.5"
                    strokeDasharray={gaugeCirc}
                    strokeDashoffset={gaugeCirc * (1 - energyRatio)}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                  <span
                    ref={energyTextRef}
                    data-testid="aviator-hud-energy"
                    className="text-[13px] font-black tabular-nums text-white"
                  >
                    {hud.energy}%
                  </span>
                  <span className="text-[8px] font-bold tracking-wider uppercase text-sky-200/90 mt-0.5">
                    ENERGY
                  </span>
                </div>
              </div>

              {/* DISTANCE & LEVEL Readouts */}
              <div className="flex items-center gap-4 sm:gap-5 pr-1">
                <div>
                  <div className="text-[10px] font-extrabold tracking-widest uppercase text-amber-200/90 leading-none">
                    DISTANCE
                  </div>
                  <div
                    data-testid="aviator-hud-distance"
                    className="text-xl sm:text-2xl font-black tabular-nums text-white leading-tight mt-0.5"
                  >
                    <span ref={distanceTextRef}>
                      {hud.distance.toLocaleString('en-US')}
                    </span>
                    <span className="text-xs font-bold text-sky-200 ml-0.5">m</span>
                  </div>
                </div>

                <div className="h-8 w-px bg-white/15" aria-hidden="true" />

                <div>
                  <div className="text-[10px] font-extrabold tracking-widest uppercase text-sky-200/90 leading-none">
                    LEVEL
                  </div>
                  <div
                    data-testid="aviator-hud-level"
                    className="text-xl sm:text-2xl font-black tabular-nums text-amber-300 leading-tight mt-0.5"
                  >
                    {hud.level}
                  </div>
                </div>
              </div>
            </div>

            {/* Top-Right Cluster: Pause, Mute, Exit */}
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                tabIndex={-1}
                data-testid="aviator-pause-btn"
                aria-label={phase === 'paused' ? 'Tiếp tục bay' : 'Tạm dừng game'}
                title={phase === 'paused' ? 'Tiếp tục (P)' : 'Tạm dừng (P)'}
                onClick={(e) => {
                  e.currentTarget.blur();
                  togglePause();
                }}
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white transition-transform active:scale-95 cursor-pointer"
                style={{
                  background: 'rgba(15, 23, 42, 0.56)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                }}
              >
                {phase === 'paused' ? (
                  <Play className="w-5 h-5 fill-current" />
                ) : (
                  <Pause className="w-5 h-5" />
                )}
              </button>

              <button
                type="button"
                tabIndex={-1}
                data-testid="aviator-mute-btn"
                aria-label={muted ? 'Bật âm thanh game' : 'Tắt âm thanh game'}
                title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setMuted((prev) => {
                    const next = !prev;
                    if (next) stopSpeaking();
                    return next;
                  });
                }}
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white transition-transform active:scale-95 cursor-pointer"
                style={{
                  background: 'rgba(15, 23, 42, 0.56)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                }}
              >
                {muted ? <VolumeX className="w-5 h-5 text-rose-300" /> : <Volume2 className="w-5 h-5" />}
              </button>

              <button
                type="button"
                tabIndex={-1}
                data-testid="aviator-exit-btn"
                aria-label="Thoát game quay về Sảnh chờ"
                title="Thoát về Sảnh chờ"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleExit();
                }}
                className="h-11 px-3.5 rounded-xl flex items-center gap-1.5 text-sm font-extrabold text-white transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
                style={{
                  background: 'rgba(185, 28, 28, 0.78)',
                  border: '1px solid rgba(254, 202, 202, 0.35)',
                }}
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Thoát</span>
              </button>
            </div>
          </div>

          {/* Upper-Center Sky Question Prompt (blended naturally into open sky) */}
          <div className="pointer-events-none fixed left-1/2 -translate-x-1/2 top-[88px] sm:top-5 z-10 w-[92vw] max-w-[660px] flex flex-col items-center text-center">
            {hud.reminderText && (
              <div
                data-testid="aviator-correct-reminder"
                className="mb-2 px-4 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold text-amber-100"
                style={{
                  background: 'rgba(153, 27, 27, 0.88)',
                  border: '1px solid rgba(252, 165, 165, 0.45)',
                  boxShadow: '0 6px 18px rgba(127, 29, 29, 0.32)',
                }}
              >
                {hud.reminderText}
              </div>
            )}

            {hud.levelUpBanner && (
              <div
                data-testid="aviator-levelup-banner"
                className="mb-2 px-4 py-1 rounded-xl text-xs sm:text-sm font-black tracking-wide text-slate-950"
                style={{
                  background: 'rgba(253, 224, 71, 0.95)',
                  boxShadow: '0 8px 22px rgba(234, 179, 8, 0.4)',
                }}
              >
                ✈️ {hud.levelUpBanner}
              </div>
            )}

            {hud.activePromptText && (
              <div data-testid="aviator-sky-question" className="px-2">
                <p
                  className={`${
                    reflexMode === 'cn_to_vn'
                      ? 'font-cn text-4xl sm:text-5xl'
                      : 'text-2xl sm:text-4xl'
                  } font-black tracking-tight text-white leading-tight`}
                  style={{
                    WebkitTextStroke: '1.5px rgba(15, 23, 42, 0.55)',
                    paintOrder: 'stroke fill',
                    textShadow:
                      '0 4px 16px rgba(15, 23, 42, 0.48), 0 1px 3px rgba(15, 23, 42, 0.72)',
                  }}
                >
                  {hud.activePromptText}
                </p>
                {hud.activePromptSubtext && (
                  <p
                    className="text-sm sm:text-base font-extrabold text-amber-200 mt-0.5"
                    style={{
                      textShadow: '0 2px 8px rgba(15, 23, 42, 0.7)',
                    }}
                  >
                    {hud.activePromptSubtext}
                  </p>
                )}
              </div>
            )}

            {hud.combo >= 2 && (
              <div
                data-testid="aviator-combo-counter"
                className="mt-1.5 text-xs sm:text-sm font-black text-amber-200 tabular-nums"
                style={{
                  textShadow: '0 2px 10px rgba(15, 23, 42, 0.75)',
                }}
              >
                🔥 Combo x{hud.combo}
              </div>
            )}
          </div>

          <div />
        </div>
      )}

      {/* =====================================================================
          PRE-FLIGHT SETUP SCREEN (Title State over Live Animated Sky & Plane)
          ===================================================================== */}
      {phase === 'title' && (
        <div className="fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5 pointer-events-none">
          {/* Top-right Exit Button */}
          <div className="flex items-center justify-end pointer-events-auto">
            <button
              type="button"
              data-testid="aviator-title-exit-btn"
              onClick={handleExit}
              className="h-10 px-4 rounded-xl inline-flex items-center gap-1.5 text-sm font-extrabold text-white cursor-pointer whitespace-nowrap transition-transform active:scale-95"
              style={{
                background: 'rgba(15, 23, 42, 0.68)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
              }}
            >
              <X className="w-4 h-4" />
              <span>Thoát</span>
            </button>
          </div>

          {/* Center-Right / Center Compact Setup Card (leaves left plane visible) */}
          <div className="flex-1 flex items-center justify-center lg:justify-end lg:pr-14 py-2 overflow-y-auto">
            <div
              data-testid="aviator-setup-card"
              className="pointer-events-auto w-full max-w-[520px] rounded-3xl p-5 sm:p-6 text-slate-900 space-y-4"
              style={{
                background: 'rgba(255, 253, 248, 0.94)',
                border: '2px solid rgba(255, 255, 255, 0.9)',
                boxShadow: '0 24px 60px rgba(12, 74, 110, 0.34)',
              }}
            >
              {/* Inline SVG Aviation Emblem + Title Lockup + BEST */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <svg
                    viewBox="0 0 56 40"
                    className="w-12 h-9 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 18 L22 14 L22 25 L8 24 Z M52 18 L34 14 L34 25 L48 24 Z"
                      fill="#0284C7"
                    />
                    <path
                      d="M8 12 L23 10 L23 15 L10 15 Z M48 12 L33 10 L33 15 L46 15 Z"
                      fill="#38BDF8"
                    />
                    <circle cx="28" cy="20" r="11" fill="#EA580C" stroke="#FEF3C7" strokeWidth="2.5" />
                    <path
                      d="M23 21 L28 14 L33 21 L28 19.2 Z"
                      fill="#FFFBEB"
                    />
                  </svg>
                  <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 leading-tight">
                      Giải trí cùng Nguyên
                    </h1>
                    <p className="text-xs font-semibold text-slate-600 mt-0.5">
                      Lái máy bay ăn đúng thanh năng lượng từ vựng tiếng Trung
                    </p>
                  </div>
                </div>

                <div
                  data-testid="aviator-best-score"
                  className="shrink-0 text-right tabular-nums"
                >
                  <span className="block text-[10px] font-extrabold tracking-widest uppercase text-amber-700">
                    Kỷ lục (BEST)
                  </span>
                  <span className="text-lg font-black text-slate-900">
                    {bestDistance.toLocaleString('en-US')} m
                  </span>
                </div>
              </div>

              {/* 1. Vocab Source Selection */}
              <div className="space-y-2">
                <p className="text-xs font-extrabold text-slate-700">
                  1. Chọn nguồn từ vựng
                </p>
                <div
                  role="radiogroup"
                  aria-label="Chọn nguồn từ vựng"
                  className="grid grid-cols-2 gap-2"
                >
                  {sourceOptions.map((opt) => {
                    const active = vocabSource === opt.id;
                    const emptyWrong = opt.id === 'wrong' && opt.count === 0;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        disabled={emptyWrong}
                        data-testid={`aviator-source-${opt.id}`}
                        onClick={() => setVocabSource(opt.id)}
                        className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          active
                            ? 'bg-sky-600 border-sky-700 text-white shadow-sm'
                            : 'bg-white border-slate-200 text-slate-800 hover:border-sky-400'
                        }`}
                      >
                        <span className="block text-xs sm:text-[13px] font-extrabold leading-tight truncate">
                          {opt.label}
                        </span>
                        <span
                          className={`block text-[11px] font-semibold tabular-nums mt-0.5 ${
                            active ? 'text-sky-100' : 'text-slate-500'
                          }`}
                        >
                          {opt.count > 0 ? `${opt.count} từ vựng` : 'Chưa có từ sai'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Reflex Mode Selection */}
              <div className="space-y-2">
                <p className="text-xs font-extrabold text-slate-700">
                  2. Chọn kiểu phản xạ
                </p>
                <div
                  role="radiogroup"
                  aria-label="Chọn kiểu phản xạ"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                >
                  {(
                    [
                      {
                        id: 'vn_to_cn' as AviatorReflexMode,
                        title: 'Nghĩa Việt → Chữ Hán',
                        sub: 'Đọc nghĩa trên trời, ăn đúng chữ Hán',
                      },
                      {
                        id: 'cn_to_vn' as AviatorReflexMode,
                        title: 'Chữ Hán → Nghĩa Việt',
                        sub: 'Nhìn chữ Hán trên trời, chọn đúng nghĩa',
                      },
                    ] as const
                  ).map((m) => {
                    const active = reflexMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        data-testid={`aviator-mode-${m.id}`}
                        onClick={() => setReflexMode(m.id)}
                        className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-orange-500 border-orange-600 text-white shadow-sm'
                            : 'bg-white border-slate-200 text-slate-800 hover:border-orange-300'
                        }`}
                      >
                        <span className="block text-xs sm:text-[13px] font-extrabold leading-tight">
                          {m.title}
                        </span>
                        <span
                          className={`block text-[11px] font-medium mt-0.5 ${
                            active ? 'text-orange-100' : 'text-slate-500'
                          }`}
                        >
                          {m.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Compact Switches: Pinyin & Auto Pronunciation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                <label className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-slate-100/90 border border-slate-200/80 cursor-pointer">
                  <span className="text-xs font-bold text-slate-800 leading-snug">
                    Hiện Pinyin trên thanh năng lượng
                  </span>
                  <input
                    type="checkbox"
                    data-testid="aviator-toggle-pinyin"
                    checked={showPinyin}
                    onChange={(e) => setShowPinyin(e.target.checked)}
                    className="w-4.5 h-4.5 accent-sky-600 cursor-pointer shrink-0"
                  />
                </label>

                <label className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-slate-100/90 border border-slate-200/80 cursor-pointer">
                  <span className="text-xs font-bold text-slate-800 leading-snug">
                    Đọc phát âm khi ăn đúng
                  </span>
                  <input
                    type="checkbox"
                    data-testid="aviator-toggle-tts"
                    checked={speakOnCorrect}
                    onChange={(e) => setSpeakOnCorrect(e.target.checked)}
                    className="w-4.5 h-4.5 accent-emerald-600 cursor-pointer shrink-0"
                  />
                </label>
              </div>

              {/* Primary Takeoff CTA */}
              <button
                type="button"
                data-start="true"
                data-testid="aviator-takeoff-btn"
                disabled={!canTakeOff}
                onClick={startFlight}
                className="w-full min-h-[50px] rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-45 disabled:cursor-not-allowed text-white text-base font-black tracking-tight shadow-lg shadow-orange-600/25 transition-transform active:scale-[0.99] cursor-pointer whitespace-nowrap"
              >
                ✈️ Cất cánh ngay
              </button>
            </div>
          </div>

          {/* Flat borderless control hint along bottom safe margin */}
          <p
            className="text-center text-xs font-bold text-white/95 pb-1"
            style={{ textShadow: '0 1px 6px rgba(15, 23, 42, 0.65)' }}
          >
            Di chuột · Vuốt cảm ứng · Phím ↑ ↓ để lái · P Tạm dừng · Esc Thoát
          </p>
        </div>
      )}

      {/* =====================================================================
          PAUSED MODAL
          ===================================================================== */}
      {phase === 'paused' && (
        <div
          data-testid="aviator-pause-modal"
          className="fixed inset-0 z-30 flex items-center justify-center p-4"
          style={{ background: 'rgba(15, 23, 42, 0.48)' }}
        >
          <div
            className="w-full max-w-[360px] rounded-3xl p-6 text-center space-y-4 text-slate-900"
            style={{
              background: 'rgba(255, 253, 248, 0.97)',
              boxShadow: '0 24px 60px rgba(15, 23, 42, 0.38)',
            }}
          >
            <h2 className="text-2xl font-black tracking-tight text-slate-900">
              Đang tạm dừng
            </h2>
            <p className="text-xs font-semibold text-slate-600 tabular-nums">
              Quãng đường: {hud.distance.toLocaleString('en-US')} m · Đúng {hud.correctCount} từ · Level {hud.level}
            </p>
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                data-testid="aviator-resume-btn"
                onClick={togglePause}
                className="w-full min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-extrabold cursor-pointer"
              >
                ▶ Tiếp tục bay
              </button>
              <button
                type="button"
                onClick={startFlight}
                className="w-full min-h-[44px] rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-extrabold cursor-pointer"
              >
                ✈️ Bay lại từ đầu
              </button>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  phaseRef.current = 'title';
                  document.body.dataset.state = 'title';
                  setPhase('title');
                }}
                className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold cursor-pointer"
              >
                Đổi cấu hình nguồn từ
              </button>
              <button
                type="button"
                onClick={handleExit}
                className="w-full min-h-[42px] rounded-xl text-rose-700 hover:bg-rose-50 text-sm font-bold cursor-pointer"
              >
                ↩ Quay về Sảnh chờ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          GAME OVER & QUICK MISTAKE REVIEW (Warm Golden-Slate Video Aesthetic)
          ===================================================================== */}
      {phase === 'gameover' && (
        <div
          data-testid="aviator-gameover-modal"
          className="fixed inset-0 z-30 flex items-center justify-center p-4 overflow-y-auto"
          style={{
            background:
              'linear-gradient(180deg, rgba(226, 206, 162, 0.86) 0%, rgba(186, 168, 134, 0.88) 100%)',
          }}
        >
          <div className="w-full max-w-[540px] my-auto flex flex-col items-center gap-4">
            {/* Iconic Centered GAME OVER Display Lettering */}
            <div className="text-center space-y-1">
              <h2
                className="text-5xl sm:text-6xl font-black tracking-[0.14em] text-[#78350F] leading-none"
                style={{
                  textShadow: '0 4px 0 rgba(255, 251, 235, 0.85)',
                }}
              >
                GAME OVER
              </h2>
              <p className="text-xs sm:text-sm font-bold text-[#78350F]/85">
                Hết năng lượng rồi — xem nhanh kết quả và các từ cần nhớ nhé!
              </p>
            </div>

            {/* Stats + Missed Words Card */}
            <div
              className="w-full rounded-3xl p-5 sm:p-6 space-y-4 text-slate-900"
              style={{
                background: 'rgba(255, 252, 245, 0.96)',
                border: '2px solid rgba(255, 255, 255, 0.85)',
                boxShadow: '0 22px 52px rgba(92, 54, 16, 0.25)',
              }}
            >
              {/* 3 Tabular Stat Tiles */}
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-2xl bg-amber-50 border border-amber-200/80 py-3 px-2">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
                    DISTANCE
                  </span>
                  <span
                    data-testid="aviator-gameover-distance"
                    className="block text-xl sm:text-2xl font-black tabular-nums text-slate-900 mt-0.5"
                  >
                    {hud.distance.toLocaleString('en-US')} m
                  </span>
                </div>

                <div className="rounded-2xl bg-sky-50 border border-sky-200/80 py-3 px-2">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-sky-700">
                    BEST
                  </span>
                  <span
                    data-testid="aviator-gameover-best"
                    className="block text-xl sm:text-2xl font-black tabular-nums text-sky-900 mt-0.5"
                  >
                    {bestDistance.toLocaleString('en-US')} m
                  </span>
                </div>

                <div className="rounded-2xl bg-emerald-50 border border-emerald-200/80 py-3 px-2">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                    Trả lời đúng
                  </span>
                  <span
                    data-testid="aviator-gameover-correct"
                    className="block text-xl sm:text-2xl font-black tabular-nums text-emerald-900 mt-0.5"
                  >
                    {hud.correctCount} từ
                  </span>
                </div>
              </div>

              {/* Earned Coins Banner */}
              <div
                data-testid="aviator-gameover-coins"
                className="flex items-center justify-between gap-2 rounded-2xl bg-amber-100/90 border border-amber-300 px-3.5 py-2.5 text-xs sm:text-sm font-extrabold text-amber-900"
              >
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true">🪙</span>
                  <span>Xu học tập kiếm được</span>
                </span>
                <span className="tabular-nums text-amber-700">
                  +{runCoinsEarned} 🪙
                </span>
              </div>

              {/* Compact Quick Review List for Words Missed During This Run */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-xs sm:text-sm font-extrabold text-slate-800">
                    Ôn nhanh từ vừa chọn sai ({missedWords.length})
                  </h3>
                  {hud.maxCombo >= 2 && (
                    <span className="text-xs font-extrabold text-orange-600 tabular-nums">
                      🔥 Max Combo x{hud.maxCombo}
                    </span>
                  )}
                </div>

                {missedWords.length > 0 && onPushWrongWordsToSrs && (
                  <div className="space-y-1">
                    <button
                      type="button"
                      data-testid="aviator-push-srs-btn"
                      disabled={!isAdmin || Boolean(srsPushFeedback)}
                      onClick={() => {
                        const res = onPushWrongWordsToSrs(
                          missedWords.map((m) => m.entry)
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
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <span>
                        {srsPushFeedback ??
                          (isAdmin
                            ? '🧠 Đẩy toàn bộ từ sai vào SRS ôn ngay'
                            : '🧠 Đăng nhập Admin để đẩy từ sai vào SRS')}
                      </span>
                    </button>
                    <p className="text-[11px] font-semibold text-slate-500">
                      Tất cả từ sai cũng đã tự động lưu vào mục Từ hay sai ở Sảnh chờ.
                    </p>
                  </div>
                )}

                {missedWords.length === 0 ? (
                  <p className="text-xs font-semibold text-emerald-700 bg-emerald-50/80 border border-emerald-200/70 rounded-xl px-3.5 py-3">
                    Tuyệt vời! Bạn không chọn sai từ nào trong chuyến bay vừa rồi.
                  </p>
                ) : (
                  <div
                    data-testid="aviator-missed-words-list"
                    className="max-h-[210px] overflow-y-auto slide-scroll space-y-2 pr-1"
                  >
                    {missedWords.map((item) => (
                      <div
                        key={item.entry.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-amber-200/80 bg-white px-3.5 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <span className="font-cn text-lg font-black text-slate-900">
                              {item.entry.hanzi}
                            </span>
                            {item.entry.pinyin && (
                              <span className="text-xs font-bold text-sky-700">
                                {item.entry.pinyin}
                              </span>
                            )}
                            <span className="text-[11px] font-semibold text-slate-400">
                              · {item.entry.curriculum === 'hsk4' ? 'HSK 4' : 'HSK 3'} Bài{' '}
                              {item.entry.lessonId}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-slate-600 truncate mt-0.5">
                            {item.entry.meaning}
                          </p>
                        </div>

                        <button
                          type="button"
                          aria-label={`Nghe phát âm ${item.entry.hanzi}`}
                          onClick={() => speakChinese(item.entry.hanzi, speechRate)}
                          className="w-9 h-9 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-800 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2 Clear Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  data-start="true"
                  data-testid="aviator-replay-btn"
                  onClick={startFlight}
                  className="min-h-[46px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-black inline-flex items-center justify-center gap-2 shadow-md shadow-orange-600/20 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>✈️ Bay lại ngay</span>
                </button>
                <button
                  type="button"
                  data-testid="aviator-return-home-btn"
                  onClick={handleExit}
                  className="min-h-[46px] rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <span>↩ Quay về Sảnh chờ</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
