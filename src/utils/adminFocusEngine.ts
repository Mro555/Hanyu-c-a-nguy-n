/**
 * Pro Admin #8 — Pomodoro Focus Engine, Web Audio Zen Bell & 4-Channel Ambient Noise Mixer.
 *
 * - 100% Web Audio API (zero external MP3 dependencies, 0ms latency, smooth gain ramping)
 * - Auto-ducks whenever textbook MP3, homework audio, or Chinese TTS is speaking
 * - Persists daily focus sessions strictly for authenticated Admin under `hanyu_admin_focus_v1`
 */

import { loadAdminSession } from './adminAuthVault';
import { StorageLike } from './userProfileStorage';

export const STORAGE_ADMIN_FOCUS_KEY = 'hanyu_admin_focus_v1';

export type PomodoroPresetId = '25_5' | '50_10' | '15_3';
export type PomodoroPhase = 'focus' | 'break';

export interface PomodoroPreset {
  id: PomodoroPresetId;
  label: string;
  shortLabel: string;
  focusMinutes: number;
  breakMinutes: number;
  description: string;
}

export const POMODORO_PRESETS: PomodoroPreset[] = [
  {
    id: '25_5',
    label: '25 / 5',
    shortLabel: 'Chuẩn',
    focusMinutes: 25,
    breakMinutes: 5,
    description: 'Nhịp tập trung tiêu chuẩn (25 phút học · 5 phút nghỉ)',
  },
  {
    id: '50_10',
    label: '50 / 10',
    shortLabel: 'Học sâu',
    focusMinutes: 50,
    breakMinutes: 10,
    description: 'Đào sâu bài khóa & ngữ pháp (50 phút học · 10 phút nghỉ)',
  },
  {
    id: '15_3',
    label: '15 / 3',
    shortLabel: 'Ôn nhanh',
    focusMinutes: 15,
    breakMinutes: 3,
    description: 'Ôn nhanh Flashcard / chính tả (15 phút học · 3 phút nghỉ)',
  },
];

export function getPomodoroPreset(id: PomodoroPresetId): PomodoroPreset {
  return POMODORO_PRESETS.find((p) => p.id === id) ?? POMODORO_PRESETS[0];
}

export function getPhaseDurationSeconds(
  presetId: PomodoroPresetId,
  phase: PomodoroPhase
): number {
  const preset = getPomodoroPreset(presetId);
  return (phase === 'focus' ? preset.focusMinutes : preset.breakMinutes) * 60;
}

export function formatPomodoroTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getLocalFocusDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface DailyFocusRecord {
  sessions: number;
  minutes: number;
}

export interface AdminFocusStatsStore {
  version: 1;
  byDate: Record<string, DailyFocusRecord>;
  totalSessions: number;
  totalMinutes: number;
  lastPresetId: PomodoroPresetId;
  updatedAt: number;
}

export interface TodayFocusSummary {
  dateKey: string;
  sessionsToday: number;
  minutesToday: number;
  totalSessions: number;
  totalMinutes: number;
}

export function createEmptyAdminFocusStats(): AdminFocusStatsStore {
  return {
    version: 1,
    byDate: {},
    totalSessions: 0,
    totalMinutes: 0,
    lastPresetId: '25_5',
    updatedAt: 0,
  };
}

function getDefaultStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

function isAdminAuthorized(storage: StorageLike | null, allowBypass?: boolean): boolean {
  if (allowBypass) return true;
  if (!storage) return false;
  return Boolean(loadAdminSession(storage)?.active);
}

export function sanitizeAdminFocusStats(raw: unknown): AdminFocusStatsStore {
  const base = createEmptyAdminFocusStats();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;
  const byDate: Record<string, DailyFocusRecord> = {};
  let totalSessions = 0;
  let totalMinutes = 0;

  if (obj.byDate && typeof obj.byDate === 'object') {
    for (const [k, v] of Object.entries(obj.byDate as Record<string, unknown>)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !v || typeof v !== 'object') continue;
      const rec = v as Record<string, unknown>;
      const sessions = Math.max(0, Math.floor(Number(rec.sessions) || 0));
      const minutes = Math.max(0, Math.floor(Number(rec.minutes) || 0));
      if (sessions > 0 || minutes > 0) {
        byDate[k] = { sessions, minutes };
        totalSessions += sessions;
        totalMinutes += minutes;
      }
    }
  }

  const presetRaw = obj.lastPresetId;
  const lastPresetId: PomodoroPresetId =
    presetRaw === '50_10' || presetRaw === '15_3' ? presetRaw : '25_5';

  return {
    version: 1,
    byDate,
    totalSessions,
    totalMinutes,
    lastPresetId,
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : 0,
  };
}

export function loadAdminFocusStats(
  storage: StorageLike | null = getDefaultStorage(),
  allowBypass?: boolean
): AdminFocusStatsStore {
  if (!storage || !isAdminAuthorized(storage, allowBypass)) {
    return createEmptyAdminFocusStats();
  }
  try {
    const raw = storage.getItem(STORAGE_ADMIN_FOCUS_KEY);
    if (!raw) return createEmptyAdminFocusStats();
    return sanitizeAdminFocusStats(JSON.parse(raw));
  } catch {
    return createEmptyAdminFocusStats();
  }
}

export function saveAdminFocusStats(
  stats: AdminFocusStatsStore,
  storage: StorageLike | null = getDefaultStorage(),
  allowBypass?: boolean
): boolean {
  if (!storage || !isAdminAuthorized(storage, allowBypass)) {
    return false;
  }
  try {
    storage.setItem(STORAGE_ADMIN_FOCUS_KEY, JSON.stringify(stats));
    return true;
  } catch {
    return false;
  }
}

export function recordAdminFocusSession(
  current: AdminFocusStatsStore,
  focusMinutes: number,
  presetId: PomodoroPresetId = current.lastPresetId,
  date: Date = new Date()
): AdminFocusStatsStore {
  const safeMinutes = Math.max(1, Math.round(Number.isFinite(focusMinutes) ? focusMinutes : 25));
  const dateKey = getLocalFocusDateKey(date);
  const existing = current.byDate[dateKey] ?? { sessions: 0, minutes: 0 };
  const nextByDate: Record<string, DailyFocusRecord> = {
    ...current.byDate,
    [dateKey]: {
      sessions: existing.sessions + 1,
      minutes: existing.minutes + safeMinutes,
    },
  };

  return {
    version: 1,
    byDate: nextByDate,
    totalSessions: current.totalSessions + 1,
    totalMinutes: current.totalMinutes + safeMinutes,
    lastPresetId: presetId,
    updatedAt: date.getTime(),
  };
}

export function getTodayFocusSummary(
  stats: AdminFocusStatsStore,
  date: Date = new Date()
): TodayFocusSummary {
  const dateKey = getLocalFocusDateKey(date);
  const today = stats.byDate[dateKey] ?? { sessions: 0, minutes: 0 };
  return {
    dateKey,
    sessionsToday: today.sessions,
    minutesToday: today.minutes,
    totalSessions: stats.totalSessions,
    totalMinutes: stats.totalMinutes,
  };
}

// ============================================================================
// 4-Channel Web Audio API Natural Ambient Sound Mixer (Zero External MP3s)
// ============================================================================

export type AmbientChannelId = 'rain' | 'cafe' | 'ocean' | 'bamboo';

export interface AmbientChannelMeta {
  id: AmbientChannelId;
  emoji: string;
  label: string;
  subtitle: string;
}

export const AMBIENT_CHANNELS: AmbientChannelMeta[] = [
  {
    id: 'rain',
    emoji: '🌧️',
    label: 'Mưa rơi nhẹ',
    subtitle: 'Nhiễu hồng lọc êm như tiếng mưa ngoài hiên',
  },
  {
    id: 'cafe',
    emoji: '☕',
    label: 'Tiếng ồn ấm quán cà phê',
    subtitle: 'Nhiễu nâu trầm ấm giúp chặn tạp âm',
  },
  {
    id: 'ocean',
    emoji: '🌊',
    label: 'Sóng biển vỗ nhịp',
    subtitle: 'Sóng êm lên xuống đều đặn ~0.12 Hz',
  },
  {
    id: 'bamboo',
    emoji: '🍃',
    label: 'Gió rừng trúc',
    subtitle: 'Gió thổi qua lá trúc dịu nhẹ tự nhiên',
  },
];

export interface AmbientChannelState {
  enabled: boolean;
  volume: number; // 0..1
}

export interface AmbientMixerSnapshot {
  channels: Record<AmbientChannelId, AmbientChannelState>;
  isDucked: boolean;
  activeCount: number;
}

export const AMBIENT_DUCK_FACTOR = 0.25;
export const DEFAULT_AMBIENT_VOLUME = 0.45;

export function clampAmbientVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_AMBIENT_VOLUME;
  return Math.max(0, Math.min(1, Number(value.toFixed(3))));
}

/**
 * Computes effective Web Audio linear gain for an ambient channel,
 * applying acoustic scaling and smooth ducking when lesson audio/TTS speaks.
 */
export function computeEffectiveAmbientGain(
  channelVolume: number,
  enabled: boolean,
  isDucked: boolean,
  channelId: AmbientChannelId
): number {
  if (!enabled) return 0;
  const vol = clampAmbientVolume(channelVolume);
  // Subtle perceptual curve + per-channel headroom balance so 4 channels never clip
  const headroom: Record<AmbientChannelId, number> = {
    rain: 0.28,
    cafe: 0.34,
    ocean: 0.30,
    bamboo: 0.24,
  };
  const shaped = Math.pow(vol, 1.35) * headroom[channelId];
  const duckMultiplier = isDucked ? AMBIENT_DUCK_FACTOR : 1;
  return Number((shaped * duckMultiplier).toFixed(4));
}

function getAudioContextCtor(): (new () => AudioContext) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AudioContext?: new () => AudioContext;
    webkitAudioContext?: new () => AudioContext;
  };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

/**
 * Plays a gentle, relaxing Zen Bell chime via Web Audio API when a Pomodoro phase ends.
 */
export function playZenBellChime(): void {
  const Ctor = getAudioContextCtor();
  if (!Ctor) return;
  try {
    const ctx = new Ctor();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.24, now + 0.025);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
    master.connect(ctx.destination);

    // Warm Tibetan/Zen bowl partials
    const partials: Array<{ freq: number; amp: number; decay: number }> = [
      { freq: 528, amp: 1.0, decay: 2.5 },
      { freq: 1056, amp: 0.35, decay: 1.8 },
      { freq: 1588, amp: 0.14, decay: 1.2 },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);
      g.gain.setValueAtTime(p.amp, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    }

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 3000);
  } catch {
    // Gracefully ignore audio errors in restricted environments
  }
}

interface ActiveChannelNodes {
  source: AudioBufferSourceNode;
  gainNode: GainNode;
  extraOscs: OscillatorNode[];
  nodes: AudioNode[];
}

type AmbientListener = (snapshot: AmbientMixerSnapshot) => void;

class AmbientFocusMixer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes = new Map<AmbientChannelId, ActiveChannelNodes>();
  private noiseBuffers = new Map<'pink' | 'brown', AudioBuffer>();
  private isDucked = false;
  private listeners = new Set<AmbientListener>();

  private channels: Record<AmbientChannelId, AmbientChannelState> = {
    rain: { enabled: false, volume: 0.5 },
    cafe: { enabled: false, volume: 0.45 },
    ocean: { enabled: false, volume: 0.45 },
    bamboo: { enabled: false, volume: 0.4 },
  };

  private ensureContext(): AudioContext | null {
    if (this.ctx && this.ctx.state !== 'closed') {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;
    try {
      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.setValueAtTime(this.isDucked ? AMBIENT_DUCK_FACTOR : 1, ctx.currentTime);
      master.connect(ctx.destination);
      this.ctx = ctx;
      this.masterGain = master;
      return ctx;
    } catch {
      return null;
    }
  }

  private getNoiseBuffer(ctx: AudioContext, kind: 'pink' | 'brown'): AudioBuffer {
    const cached = this.noiseBuffers.get(kind);
    if (cached && cached.sampleRate === ctx.sampleRate) {
      return cached;
    }
    // 4-second stereo loopable noise buffer (low CPU, smooth non-repetitive character)
    const length = Math.floor(ctx.sampleRate * 4);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const out = buffer.getChannelData(ch);
      if (kind === 'pink') {
        // Paul Kellet's refined pink noise filter
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        let b3 = 0;
        let b4 = 0;
        let b5 = 0;
        let b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
          b6 = white * 0.115926;
        }
      } else {
        // Warm brownian noise
        let lastOut = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.02 * white) / 1.02;
          out[i] = lastOut * 2.4;
        }
      }
      // Short crossfade at loop seam so wrap-around never clicks
      const fadeSamples = Math.min(2048, Math.floor(length * 0.05));
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        const endIdx = length - fadeSamples + i;
        out[endIdx] = out[endIdx] * (1 - t) + out[i] * t;
      }
    }

    this.noiseBuffers.set(kind, buffer);
    return buffer;
  }

  private startChannelAudio(id: AmbientChannelId): void {
    if (this.activeNodes.has(id)) {
      this.syncChannelGain(id);
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.loop = true;

    const gainNode = ctx.createGain();
    const targetGain = computeEffectiveAmbientGain(
      this.channels[id].volume,
      true,
      false, // masterGain already handles ducking
      id
    );
    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.linearRampToValueAtTime(Math.max(0.0001, targetGain), now + 0.35);
    gainNode.connect(this.masterGain);

    const extraOscs: OscillatorNode[] = [];
    const nodes: AudioNode[] = [source, gainNode];

    if (id === 'rain') {
      source.buffer = this.getNoiseBuffer(ctx, 'pink');
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(220, now);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2400, now);
      source.connect(hp);
      hp.connect(lp);
      lp.connect(gainNode);
      nodes.push(hp, lp);
    } else if (id === 'cafe') {
      source.buffer = this.getNoiseBuffer(ctx, 'brown');
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(520, now);
      const warmPeak = ctx.createBiquadFilter();
      warmPeak.type = 'peaking';
      warmPeak.frequency.setValueAtTime(240, now);
      warmPeak.Q.setValueAtTime(0.9, now);
      warmPeak.gain.setValueAtTime(4.5, now);
      source.connect(lp);
      lp.connect(warmPeak);
      warmPeak.connect(gainNode);
      nodes.push(lp, warmPeak);
    } else if (id === 'ocean') {
      source.buffer = this.getNoiseBuffer(ctx, 'pink');
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(750, now);

      const waveGain = ctx.createGain();
      waveGain.gain.setValueAtTime(0.62, now);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.12, now); // ~8.3s gentle wave cycle
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.setValueAtTime(0.36, now);
      lfo.connect(lfoDepth);
      lfoDepth.connect(waveGain.gain);
      lfo.start(now);

      source.connect(lp);
      lp.connect(waveGain);
      waveGain.connect(gainNode);
      extraOscs.push(lfo);
      nodes.push(lp, waveGain, lfo, lfoDepth);
    } else {
      // bamboo forest wind: bandpass pink noise with gentle sweeping LFO
      source.buffer = this.getNoiseBuffer(ctx, 'pink');
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(640, now);
      bp.Q.setValueAtTime(1.6, now);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.16, now);
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.setValueAtTime(210, now);
      lfo.connect(lfoDepth);
      lfoDepth.connect(bp.frequency);
      lfo.start(now);

      source.connect(bp);
      bp.connect(gainNode);
      extraOscs.push(lfo);
      nodes.push(bp, lfo, lfoDepth);
    }

    source.start(now);
    this.activeNodes.set(id, { source, gainNode, extraOscs, nodes });
  }

  private stopChannelAudio(id: AmbientChannelId): void {
    const active = this.activeNodes.get(id);
    if (!active) return;
    this.activeNodes.delete(id);

    const ctx = this.ctx;
    if (ctx && ctx.state !== 'closed') {
      try {
        const now = ctx.currentTime;
        active.gainNode.gain.cancelScheduledValues(now);
        active.gainNode.gain.setTargetAtTime(0.0001, now, 0.06);
      } catch {
        // ignore audio scheduling errors
      }
    }

    const cleanup = () => {
      try {
        active.source.stop();
      } catch {
        // already stopped
      }
      for (const osc of active.extraOscs) {
        try {
          osc.stop();
        } catch {
          // already stopped
        }
      }
      for (const node of active.nodes) {
        try {
          node.disconnect();
        } catch {
          // ignore disconnect errors
        }
      }
    };

    if (typeof window !== 'undefined') {
      window.setTimeout(cleanup, 180);
    } else {
      cleanup();
    }
  }

  private syncChannelGain(id: AmbientChannelId): void {
    const active = this.activeNodes.get(id);
    const ctx = this.ctx;
    if (!active || !ctx || ctx.state === 'closed') return;
    const target = computeEffectiveAmbientGain(
      this.channels[id].volume,
      this.channels[id].enabled,
      false,
      id
    );
    try {
      active.gainNode.gain.setTargetAtTime(Math.max(0.0001, target), ctx.currentTime, 0.05);
    } catch {
      // ignore audio scheduling errors
    }
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  getSnapshot(): AmbientMixerSnapshot {
    const channels: Record<AmbientChannelId, AmbientChannelState> = {
      rain: { ...this.channels.rain },
      cafe: { ...this.channels.cafe },
      ocean: { ...this.channels.ocean },
      bamboo: { ...this.channels.bamboo },
    };
    const activeCount = (Object.values(channels) as AmbientChannelState[]).filter(
      (c) => c.enabled
    ).length;
    return {
      channels,
      isDucked: this.isDucked,
      activeCount,
    };
  }

  subscribe(listener: AmbientListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  toggleChannel(id: AmbientChannelId): void {
    const nextEnabled = !this.channels[id].enabled;
    this.channels[id] = { ...this.channels[id], enabled: nextEnabled };
    if (nextEnabled) {
      this.startChannelAudio(id);
    } else {
      this.stopChannelAudio(id);
    }
    this.emit();
  }

  setChannelVolume(id: AmbientChannelId, volume: number): void {
    const clamped = clampAmbientVolume(volume);
    this.channels[id] = { ...this.channels[id], volume: clamped };
    if (this.channels[id].enabled) {
      this.syncChannelGain(id);
    }
    this.emit();
  }

  setDucked(ducked: boolean): void {
    if (this.isDucked === ducked) return;
    this.isDucked = ducked;
    if (this.ctx && this.masterGain && this.ctx.state !== 'closed') {
      try {
        this.masterGain.gain.setTargetAtTime(
          ducked ? AMBIENT_DUCK_FACTOR : 1,
          this.ctx.currentTime,
          0.08
        );
      } catch {
        // ignore audio ramp errors
      }
    }
    this.emit();
  }

  stopAll(): void {
    for (const id of ['rain', 'cafe', 'ocean', 'bamboo'] as AmbientChannelId[]) {
      this.channels[id] = { ...this.channels[id], enabled: false };
      this.stopChannelAudio(id);
    }
    this.emit();
  }
}

export const ambientFocusMixer = new AmbientFocusMixer();
