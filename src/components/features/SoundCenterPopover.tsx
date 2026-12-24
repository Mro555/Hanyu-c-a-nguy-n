import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CircleDot,
  Clock,
  Droplet,
  Folder,
  Gem,
  Keyboard,
  Link2,
  Music,
  Music2,
  Pause,
  Play,
  Plus,
  Repeat,
  Repeat1,
  RotateCcw,
  SkipBack,
  SkipForward,
  Trash2,
  Trees,
  Volume1,
  Volume2,
  VolumeX,
  X,
  Youtube,
} from 'lucide-react';
import { ThemeMode } from '../../types/lesson';
import {
  CLICK_SOUND_OPTIONS,
  ClickSoundType,
  playClickSound,
} from '../../utils/clickSounds';
import {
  BgmLoopMode,
  BgmPlayerSnapshot,
  BgmSourceMode,
  YoutubeActionResult,
} from '../../utils/bgmPlayer';
import {
  AMBIENT_CHANNELS,
  AmbientChannelId,
  AmbientMixerSnapshot,
  formatPomodoroTime,
  POMODORO_PRESETS,
  PomodoroPhase,
  PomodoroPresetId,
  TodayFocusSummary,
} from '../../utils/adminFocusEngine';
import {
  LIQUID_MODAL_CLOSE_DURATION_S,
  LIQUID_MODAL_CLOSE_EASE,
  LIQUID_MODAL_OPEN_DURATION_S,
  LIQUID_MODAL_OPEN_EASE,
} from '../../utils/uiBatch3Motion';
import { useLiquidModalOrigin } from '../../hooks/useLiquidModalOrigin';
import { MorphingTabIndicator } from '../shared/MorphingTabIndicator';

export type SoundCenterTab = 'sound' | 'focus';

interface SoundCenterPopoverProps {
  open: boolean;
  themeMode: ThemeMode;
  clickSoundType: ClickSoundType;
  bgmState: BgmPlayerSnapshot;
  isAdmin?: boolean;
  activeTab?: SoundCenterTab;
  onChangeTab?: (tab: SoundCenterTab) => void;
  pomodoroPresetId?: PomodoroPresetId;
  pomodoroPhase?: PomodoroPhase;
  pomodoroSecondsLeft?: number;
  pomodoroRunning?: boolean;
  focusSummary?: TodayFocusSummary | null;
  ambientState?: AmbientMixerSnapshot;
  onSelectPomodoroPreset?: (id: PomodoroPresetId) => void;
  onTogglePomodoroRun?: () => void;
  onResetPomodoro?: () => void;
  onSwitchPomodoroPhase?: () => void;
  onToggleAmbientChannel?: (id: AmbientChannelId) => void;
  onSetAmbientVolume?: (id: AmbientChannelId, volume: number) => void;
  onStopAllAmbient?: () => void;
  onSelectClickSound: (type: ClickSoundType) => void;
  onSetBgmSourceMode: (mode: BgmSourceMode) => void;
  onToggleBgmPlay: () => void;
  onPrevBgmTrack: () => void;
  onNextBgmTrack: () => void;
  onSelectBgmTrack: (trackId: string) => void;
  onPlayYoutubeUrl: (url: string, title?: string) => YoutubeActionResult;
  onSaveYoutubeUrl: (url: string, title?: string) => YoutubeActionResult;
  onSelectYoutubeTrack: (trackId: string) => void;
  onRemoveYoutubeTrack: (trackId: string) => void;
  onSetBgmLoopMode: (mode: BgmLoopMode) => void;
  onSetBgmVolume: (volume: number) => void;
  onClose: () => void;
  anchorRef?: React.RefObject<HTMLElement | null>;
}

function renderSoundIcon(id: ClickSoundType, className: string) {
  switch (id) {
    case 'water':
      return <Droplet className={className} />;
    case 'mechanical':
      return <Keyboard className={className} />;
    case 'bubble':
      return <CircleDot className={className} />;
    case 'wood':
      return <Trees className={className} />;
    case 'guzheng':
      return <Music2 className={className} />;
    case 'glass':
      return <Gem className={className} />;
    case 'off':
    default:
      return <VolumeX className={className} />;
  }
}

export function SoundCenterPopover({
  open,
  themeMode,
  clickSoundType,
  bgmState,
  isAdmin = false,
  activeTab = 'sound',
  onChangeTab,
  pomodoroPresetId = '25_5',
  pomodoroPhase = 'focus',
  pomodoroSecondsLeft = 1500,
  pomodoroRunning = false,
  focusSummary = null,
  ambientState,
  onSelectPomodoroPreset,
  onTogglePomodoroRun,
  onResetPomodoro,
  onSwitchPomodoroPhase,
  onToggleAmbientChannel,
  onSetAmbientVolume,
  onStopAllAmbient,
  onSelectClickSound,
  onSetBgmSourceMode,
  onToggleBgmPlay,
  onPrevBgmTrack,
  onNextBgmTrack,
  onSelectBgmTrack,
  onPlayYoutubeUrl,
  onSaveYoutubeUrl,
  onSelectYoutubeTrack,
  onRemoveYoutubeTrack,
  onSetBgmLoopMode,
  onSetBgmVolume,
  onClose,
  anchorRef,
}: SoundCenterPopoverProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const effectiveTab: SoundCenterTab = isAdmin ? activeTab : 'sound';
  const sourceGroupRef = useRef<HTMLDivElement | null>(null);
  const loopGroupRef = useRef<HTMLDivElement | null>(null);
  const lastNonZeroVolumeRef = useRef<number>(
    bgmState.volume > 0 ? bgmState.volume : 0.25
  );

  const [ytUrlInput, setYtUrlInput] = useState('');
  const [ytTitleInput, setYtTitleInput] = useState('');
  const [ytInputError, setYtInputError] = useState<string | null>(null);
  const [ytSavedFlash, setYtSavedFlash] = useState<string | null>(null);

  useEffect(() => {
    if (bgmState.volume > 0) {
      lastNonZeroVolumeRef.current = bgmState.volume;
    }
  }, [bgmState.volume]);

  useEffect(() => {
    if (!ytSavedFlash) return;
    const t = window.setTimeout(() => setYtSavedFlash(null), 2200);
    return () => window.clearTimeout(t);
  }, [ytSavedFlash]);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef?.current?.contains(target)) return;
      onClose();
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open, onClose, anchorRef]);

  const isDark = themeMode === 'dark';
  const isYoutubeTab = bgmState.sourceMode === 'youtube';
  const activeMp3Track =
    bgmState.tracks.find((t) => t.id === bgmState.currentTrackId) ??
    bgmState.tracks[0];
  const activeYtTrack = bgmState.currentYoutubeTrack;

  const isCurrentTabPlaying =
    bgmState.isPlaying && bgmState.playingSource === bgmState.sourceMode;
  const volumePercent = Math.round(bgmState.volume * 100);

  const handleToggleMute = () => {
    if (bgmState.volume > 0) {
      lastNonZeroVolumeRef.current = bgmState.volume;
      onSetBgmVolume(0);
    } else {
      onSetBgmVolume(lastNonZeroVolumeRef.current || 0.25);
    }
  };

  const handleYoutubePlayNow = () => {
    const res = onPlayYoutubeUrl(ytUrlInput, ytTitleInput);
    if (!res.ok) {
      setYtInputError(res.error ?? 'Link YouTube không hợp lệ.');
      return;
    }
    setYtInputError(null);
  };

  const handleYoutubeSave = () => {
    const res = onSaveYoutubeUrl(ytUrlInput, ytTitleInput);
    if (!res.ok) {
      setYtInputError(res.error ?? 'Link YouTube không hợp lệ.');
      return;
    }
    setYtInputError(null);
    setYtUrlInput('');
    setYtTitleInput('');
    setYtSavedFlash(`Đã lưu "${res.track?.title ?? 'Nhạc YouTube'}"`);
  };

  const handleMainPlayClick = () => {
    if (isYoutubeTab && !activeYtTrack && ytUrlInput.trim()) {
      handleYoutubePlayNow();
      return;
    }
    onToggleBgmPlay();
  };

  const canStepYoutube = bgmState.youtubeTracks.length > 1;
  const canPlayYoutube = Boolean(activeYtTrack || ytUrlInput.trim());
  const modalOrigin = useLiquidModalOrigin({
    open,
    panelRef,
    anchorRef,
    fallbackOrigin: '100% 0%',
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="sound-center-backdrop"
          aria-hidden="true"
          data-testid="sound-center-backdrop"
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            transition: { duration: 0.22, ease: 'easeOut' },
          }}
          exit={{
            opacity: 0,
            transition: { duration: LIQUID_MODAL_CLOSE_DURATION_S, ease: 'easeIn' },
          }}
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/18 dark:bg-slate-950/35 backdrop-blur-[2px]"
        />
      )}
      {open && (
        <motion.div
          key="sound-center-popover"
          ref={panelRef}
          role="dialog"
          aria-label="Trung tâm Âm thanh"
          data-testid="sound-center-popover"
          data-liquid-origin={modalOrigin}
          initial={{ opacity: 0, scale: 0.84 }}
          animate={{
            opacity: 1,
            scale: 1,
            transition: {
              duration: LIQUID_MODAL_OPEN_DURATION_S,
              ease: LIQUID_MODAL_OPEN_EASE,
            },
          }}
          exit={{
            opacity: 0,
            scale: 0.88,
            transition: {
              duration: LIQUID_MODAL_CLOSE_DURATION_S,
              ease: LIQUID_MODAL_CLOSE_EASE,
            },
          }}
          style={{
            transformOrigin: modalOrigin,
            willChange: 'transform, opacity',
          }}
          className={`ios-glass fixed sm:absolute right-2 sm:right-0 top-14 sm:top-full sm:mt-2 z-50 w-[min(384px,calc(100vw-16px))] rounded-2xl border shadow-2xl overflow-hidden ${
            isDark
              ? 'border-[#334155]/90 text-slate-100'
              : 'border-slate-200/90 text-slate-900'
          }`}
        >
          {/* Header */}
          <div
            className={`flex items-center justify-between px-4 py-3 border-b ${
              isDark
                ? 'bg-[#172030]/75 border-[#334155]/80'
                : 'bg-[#F7FBF4]/80 border-[#DCECD3]'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Music
                className={`w-4 h-4 shrink-0 ${
                  isDark ? 'text-[#8CC63F]' : 'text-[#2E7D32]'
                }`}
              />
              <h2 className="text-sm font-extrabold truncate">
                Trung tâm Âm thanh
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng Trung tâm Âm thanh"
              className={`oppo-water-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer ${
                isDark
                  ? 'text-slate-200 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Đóng</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Admin-Only 2-Tab Switcher: Âm thanh & BGM | Tập trung (Pro) */}
          {isAdmin && onChangeTab && (
            <div
              role="tablist"
              aria-label="Chế độ Trung tâm Âm thanh"
              className={`grid grid-cols-2 gap-1.5 px-3 py-2 border-b ${
                isDark
                  ? 'bg-[#0F172A]/80 border-[#334155]/80'
                  : 'bg-slate-50/90 border-slate-200/80'
              }`}
            >
              <button
                type="button"
                role="tab"
                data-testid="sound-center-tab-sound"
                aria-selected={effectiveTab === 'sound'}
                onClick={() => onChangeTab('sound')}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                  effectiveTab === 'sound'
                    ? 'bg-[#559E2D] text-white shadow-sm'
                    : isDark
                      ? 'text-slate-300 hover:bg-slate-800/80'
                      : 'text-slate-600 hover:bg-white'
                }`}
              >
                <Music className="w-3.5 h-3.5 shrink-0" />
                <span>Âm thanh & BGM</span>
              </button>
              <button
                type="button"
                role="tab"
                data-testid="sound-center-tab-focus"
                aria-selected={effectiveTab === 'focus'}
                onClick={() => onChangeTab('focus')}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                  effectiveTab === 'focus'
                    ? 'bg-amber-500 text-white shadow-sm'
                    : isDark
                      ? 'text-amber-200 hover:bg-amber-950/50'
                      : 'text-amber-800 hover:bg-amber-50'
                }`}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>⏱️ Tập trung (Pro)</span>
              </button>
            </div>
          )}

          <div className="p-4 space-y-4 max-h-[calc(100dvh-140px)] overflow-y-auto slide-scroll">
            {effectiveTab === 'focus' && isAdmin ? (
              <div data-testid="pomodoro-focus-panel" className="space-y-4">
                {/* SECTION A: Pomodoro Timer */}
                <section
                  aria-label="Đồng hồ tập trung Pomodoro"
                  className={`rounded-2xl border p-3.5 space-y-3 ${
                    isDark
                      ? 'bg-[#0F172A]/85 border-amber-500/35'
                      : 'bg-amber-50/45 border-amber-200/90'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span aria-hidden="true" className="text-sm">
                        {pomodoroPhase === 'focus' ? '🍅' : '☕'}
                      </span>
                      <h3
                        className={`text-xs font-extrabold ${
                          isDark ? 'text-amber-200' : 'text-amber-900'
                        }`}
                      >
                        Đồng hồ Pomodoro
                      </h3>
                    </div>
                    <span
                      data-testid="pomodoro-today-stats"
                      className={`text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-md ${
                        isDark
                          ? 'bg-amber-950/70 text-amber-300'
                          : 'bg-amber-100/90 text-amber-900'
                      }`}
                    >
                      🍅 Hôm nay: {focusSummary?.sessionsToday ?? 0} phiên
                      {(focusSummary?.minutesToday ?? 0) > 0
                        ? ` · ${focusSummary?.minutesToday}p`
                        : ''}
                    </span>
                  </div>

                  {/* 3 Presets */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {POMODORO_PRESETS.map((preset) => {
                      const active = pomodoroPresetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          data-testid={`pomodoro-preset-${preset.id}`}
                          aria-pressed={active}
                          onClick={() => onSelectPomodoroPreset?.(preset.id)}
                          className={`px-2 py-1.5 rounded-xl border text-center transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-500 border-amber-600 text-white shadow-sm'
                              : isDark
                                ? 'bg-slate-900/75 border-slate-700 text-slate-300 hover:border-amber-500/50'
                                : 'bg-white border-amber-200/80 text-slate-700 hover:border-amber-400'
                          }`}
                        >
                          <div className="text-xs font-black tabular-nums leading-tight">
                            {preset.label}
                          </div>
                          <div
                            className={`text-[10px] font-semibold mt-0.5 ${
                              active
                                ? 'text-amber-50'
                                : isDark
                                  ? 'text-slate-400'
                                  : 'text-slate-500'
                            }`}
                          >
                            {preset.shortLabel}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Big Countdown Readout */}
                  <div className="flex flex-col items-center justify-center py-2">
                    <span
                      className={`text-[11px] font-extrabold uppercase tracking-wider ${
                        pomodoroPhase === 'focus'
                          ? isDark
                            ? 'text-amber-300'
                            : 'text-amber-700'
                          : isDark
                            ? 'text-emerald-300'
                            : 'text-emerald-700'
                      }`}
                    >
                      {pomodoroPhase === 'focus'
                        ? 'Phiên tập trung'
                        : 'Giờ nghỉ ngắn'}
                    </span>
                    <div
                      data-testid="pomodoro-countdown-display"
                      className={`text-4xl font-black tabular-nums tracking-tight mt-0.5 ${
                        isDark ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {formatPomodoroTime(pomodoroSecondsLeft)}
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid="pomodoro-start-pause-btn"
                      onClick={() => onTogglePomodoroRun?.()}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold text-white transition-colors cursor-pointer ${
                        pomodoroRunning
                          ? 'bg-rose-600 hover:bg-rose-700'
                          : 'bg-amber-500 hover:bg-amber-600'
                      }`}
                    >
                      {pomodoroRunning ? (
                        <>
                          <Pause className="w-3.5 h-3.5 fill-current" />
                          <span>Tạm dừng</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Bắt đầu</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      data-testid="pomodoro-reset-btn"
                      onClick={() => onResetPomodoro?.()}
                      title="Đặt lại đồng hồ"
                      className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      data-testid="pomodoro-switch-phase-btn"
                      onClick={() => onSwitchPomodoroPhase?.()}
                      className={`inline-flex items-center justify-center px-2.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {pomodoroPhase === 'focus' ? '☕ Nghỉ' : '🍅 Học'}
                    </button>
                  </div>
                </section>

                {/* SECTION B: 4-Channel Web Audio Ambient Mixer */}
                <section aria-label="Bộ trộn tiếng ồn trắng tự nhiên" className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3
                        className={`text-xs font-extrabold ${
                          isDark ? 'text-slate-100' : 'text-slate-800'
                        }`}
                      >
                        Bộ trộn Tiếng ồn trắng (Web Audio)
                      </h3>
                      <p
                        className={`text-[11px] ${
                          isDark ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        Trộn tự do cùng nhạc nền · Tự động hạ khi nghe bài
                      </p>
                    </div>
                    <button
                      type="button"
                      data-testid="ambient-stop-all-btn"
                      disabled={(ambientState?.activeCount ?? 0) === 0}
                      onClick={() => onStopAllAmbient?.()}
                      className={`px-2 py-1 rounded-lg border text-[11px] font-bold transition-colors shrink-0 ${
                        (ambientState?.activeCount ?? 0) > 0
                          ? isDark
                            ? 'bg-rose-950/60 border-rose-700/70 text-rose-300 hover:bg-rose-900/70 cursor-pointer'
                            : 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100 cursor-pointer'
                          : isDark
                            ? 'bg-slate-900/50 border-slate-800 text-slate-500 cursor-not-allowed'
                            : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Tắt nhanh tất cả
                    </button>
                  </div>

                  <div className="space-y-2">
                    {AMBIENT_CHANNELS.map((ch) => {
                      const chState = ambientState?.channels[ch.id] ?? {
                        enabled: false,
                        volume: 0.45,
                      };
                      const volPct = Math.round(chState.volume * 100);
                      return (
                        <div
                          key={ch.id}
                          data-testid={`ambient-channel-${ch.id}`}
                          className={`rounded-xl border px-3 py-2.5 transition-colors space-y-2 ${
                            chState.enabled
                              ? isDark
                                ? 'bg-emerald-950/35 border-emerald-600/60'
                                : 'bg-emerald-50/65 border-emerald-300'
                              : isDark
                                ? 'bg-[#0F172A]/70 border-[#334155]'
                                : 'bg-slate-50/85 border-slate-200/90'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              data-testid={`ambient-toggle-${ch.id}`}
                              aria-pressed={chState.enabled}
                              onClick={() => onToggleAmbientChannel?.(ch.id)}
                              className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                            >
                              <span aria-hidden="true" className="text-base leading-none">
                                {ch.emoji}
                              </span>
                              <div className="min-w-0">
                                <p
                                  className={`text-xs font-extrabold truncate ${
                                    chState.enabled
                                      ? isDark
                                        ? 'text-emerald-200'
                                        : 'text-emerald-900'
                                      : isDark
                                        ? 'text-slate-200'
                                        : 'text-slate-800'
                                  }`}
                                >
                                  {ch.label}
                                </p>
                                <p
                                  className={`text-[10px] truncate ${
                                    isDark ? 'text-slate-400' : 'text-slate-500'
                                  }`}
                                >
                                  {ch.subtitle}
                                </p>
                              </div>
                            </button>

                            <button
                              type="button"
                              aria-label={`${chState.enabled ? 'Tắt' : 'Bật'} ${ch.label}`}
                              onClick={() => onToggleAmbientChannel?.(ch.id)}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold transition-colors cursor-pointer shrink-0 ${
                                chState.enabled
                                  ? 'bg-[#559E2D] text-white'
                                  : isDark
                                    ? 'bg-slate-800 text-slate-400 hover:text-slate-200'
                                    : 'bg-slate-200/80 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              {chState.enabled ? 'BẬT' : 'TẮT'}
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <Volume1
                              className={`w-3.5 h-3.5 shrink-0 ${
                                chState.enabled
                                  ? isDark
                                    ? 'text-emerald-400'
                                    : 'text-emerald-700'
                                  : 'text-slate-400'
                              }`}
                            />
                            <input
                              type="range"
                              min={0}
                              max={100}
                              step={1}
                              data-testid={`ambient-volume-${ch.id}`}
                              aria-label={`Âm lượng ${ch.label}`}
                              value={volPct}
                              onChange={(e) =>
                                onSetAmbientVolume?.(
                                  ch.id,
                                  Number(e.target.value) / 100
                                )
                              }
                              className="flex-1 h-1.5 accent-[#559E2D] cursor-pointer"
                            />
                            <span
                              className={`text-[11px] font-bold tabular-nums w-8 text-right ${
                                isDark ? 'text-slate-300' : 'text-slate-600'
                              }`}
                            >
                              {volPct}%
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {ambientState?.isDucked && ambientState.activeCount > 0 && (
                    <p
                      className={`text-[11px] font-semibold ${
                        isDark ? 'text-amber-300' : 'text-amber-700'
                      }`}
                    >
                      Đang tự động giảm âm tiếng ồn trắng khi phát bài học / TTS.
                    </p>
                  )}
                </section>
              </div>
            ) : (
              <>
            {/* SECTION 1: 6 Click Sound Profiles + Off */}
            <section aria-label="Âm thanh bấm nút" className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3
                  className={`text-xs font-extrabold ${
                    isDark ? 'text-slate-200' : 'text-slate-700'
                  }`}
                >
                  1. Âm thanh bấm nút
                </h3>
                <span
                  className={`text-[11px] font-medium ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Bấm để nghe thử
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {CLICK_SOUND_OPTIONS.map((opt) => {
                  const active = clickSoundType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`click-sound-option-${opt.id}`}
                      data-no-global-click-sound="true"
                      aria-pressed={active}
                      onClick={() => {
                        onSelectClickSound(opt.id);
                        playClickSound(opt.id, { force: true });
                      }}
                      className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? isDark
                            ? 'bg-[#559E2D]/22 border-[#86EFAC]/70 text-white shadow-sm'
                            : 'bg-[#EEF8E7] border-[#559E2D] text-[#1F5624] shadow-sm'
                          : isDark
                            ? 'bg-[#0F172A]/65 border-[#334155] text-slate-200 hover:bg-[#1E293B]/80 hover:border-slate-500'
                            : 'bg-white/75 border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-lg shrink-0 ${
                          active
                            ? 'bg-[#559E2D] text-white'
                            : isDark
                              ? 'bg-slate-800 text-sky-300'
                              : 'bg-slate-100 text-sky-600'
                        }`}
                      >
                        {renderSoundIcon(opt.id, 'w-3.5 h-3.5')}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-bold leading-tight truncate">
                          {opt.label}
                        </span>
                        <span
                          className={`block text-[10px] leading-tight truncate mt-0.5 ${
                            active
                              ? isDark
                                ? 'text-[#BBF7D0]'
                                : 'text-[#2E7D32]'
                              : isDark
                                ? 'text-slate-400'
                                : 'text-slate-500'
                          }`}
                        >
                          {opt.shortDesc}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Off mode button */}
              <button
                type="button"
                data-testid="click-sound-option-off"
                data-no-global-click-sound="true"
                aria-pressed={clickSoundType === 'off'}
                onClick={() => onSelectClickSound('off')}
                className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  clickSoundType === 'off'
                    ? isDark
                      ? 'bg-slate-700/90 border-slate-400 text-white'
                      : 'bg-slate-200/90 border-slate-400 text-slate-900'
                    : isDark
                      ? 'bg-[#0F172A]/60 border-[#334155] text-slate-300 hover:text-white hover:bg-[#1E293B]'
                      : 'bg-slate-50/85 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <VolumeX className="w-3.5 h-3.5 shrink-0" />
                <span>Tắt tiếng bấm nút</span>
              </button>
            </section>

            {/* Hairline divider */}
            <div
              className={`border-t ${
                isDark ? 'border-[#334155]/90' : 'border-slate-200/90'
              }`}
            />

            {/* SECTION 2: Study Background Music Player (YouTube + MP3 GitHub) */}
            <section aria-label="Nhạc nền học tập" className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3
                  className={`text-xs font-extrabold ${
                    isDark ? 'text-slate-200' : 'text-slate-700'
                  }`}
                >
                  2. Nhạc nền học tập
                </h3>
                <span
                  data-testid="bgm-status-label"
                  className={`text-[11px] font-semibold ${
                    bgmState.isPlaying
                      ? isDark
                        ? 'text-[#86EFAC]'
                        : 'text-[#2E7D32]'
                      : isDark
                        ? 'text-slate-400'
                        : 'text-slate-500'
                  }`}
                >
                  {bgmState.isPlaying
                    ? bgmState.isDucked
                      ? 'Đang phát · Tự hạ âm'
                      : bgmState.playingSource === 'youtube'
                        ? 'YouTube · Đang phát lặp'
                        : 'MP3 · Đang phát lặp'
                    : 'Đang tạm dừng'}
                </span>
              </div>

              {/* Source Mode Tabs: YouTube (default) vs MP3 GitHub */}
              <div
                ref={sourceGroupRef}
                role="tablist"
                aria-label="Chọn nguồn nhạc nền"
                className={`relative grid grid-cols-2 p-1 rounded-xl border ${
                  isDark
                    ? 'bg-[#0B1220]/90 border-[#334155]'
                    : 'bg-slate-100/95 border-slate-200'
                }`}
              >
                <MorphingTabIndicator
                  containerRef={sourceGroupRef}
                  activeKey={bgmState.sourceMode}
                  className={isYoutubeTab ? 'bg-[#DC2626]' : 'bg-[#559E2D]'}
                />
                <button
                  type="button"
                  role="tab"
                  data-testid="bgm-source-youtube"
                  aria-selected={isYoutubeTab}
                  data-tab-active={isYoutubeTab ? 'true' : 'false'}
                  onClick={() => onSetBgmSourceMode('youtube')}
                  className={`ios-no-press relative z-10 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    isYoutubeTab
                      ? 'text-white'
                      : isDark
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Youtube className="w-3.5 h-3.5 shrink-0" />
                  <span>YouTube</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  data-testid="bgm-source-mp3"
                  aria-selected={!isYoutubeTab}
                  data-tab-active={!isYoutubeTab ? 'true' : 'false'}
                  onClick={() => onSetBgmSourceMode('mp3')}
                  className={`ios-no-press relative z-10 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    !isYoutubeTab
                      ? 'text-white'
                      : isDark
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Folder className="w-3.5 h-3.5 shrink-0" />
                  <span>MP3 GitHub</span>
                </button>
              </div>

              {/* YouTube URL Paste Form */}
              {isYoutubeTab && (
                <div
                  className={`rounded-xl border p-3 space-y-2 ${
                    isDark
                      ? 'bg-[#0F172A]/70 border-[#334155]'
                      : 'bg-white/85 border-slate-200/90'
                  }`}
                >
                  <div className="relative">
                    <Link2
                      className={`w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                        isDark ? 'text-slate-400' : 'text-slate-400'
                      }`}
                    />
                    <input
                      type="url"
                      data-testid="yt-url-input"
                      aria-label="Dán link YouTube"
                      value={ytUrlInput}
                      onChange={(e) => {
                        setYtUrlInput(e.target.value);
                        if (ytInputError) setYtInputError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleYoutubePlayNow();
                        }
                      }}
                      placeholder="Dán link YouTube (watch, youtu.be, shorts...)"
                      className={`w-full pl-8 pr-2.5 py-1.5 rounded-lg border text-xs outline-none transition-colors ${
                        isDark
                          ? 'bg-[#0B1220] border-[#334155] text-slate-100 placeholder:text-slate-500 focus:border-[#86EFAC]'
                          : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-[#559E2D]'
                      }`}
                    />
                  </div>

                  <input
                    type="text"
                    data-testid="yt-title-input"
                    aria-label="Tên ngắn cho bài nhạc YouTube"
                    value={ytTitleInput}
                    onChange={(e) => setYtTitleInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleYoutubePlayNow();
                      }
                    }}
                    placeholder="Tên ngắn (tùy chọn, vd: Lofi học HSK)"
                    className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none transition-colors ${
                      isDark
                        ? 'bg-[#0B1220] border-[#334155] text-slate-100 placeholder:text-slate-500 focus:border-[#86EFAC]'
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-[#559E2D]'
                    }`}
                  />

                  {ytInputError && (
                    <p
                      role="alert"
                      data-testid="yt-input-error"
                      className={`text-[11px] font-semibold leading-snug ${
                        isDark ? 'text-rose-300' : 'text-rose-600'
                      }`}
                    >
                      {ytInputError}
                    </p>
                  )}

                  {ytSavedFlash && !ytInputError && (
                    <p
                      role="status"
                      className={`text-[11px] font-semibold leading-snug ${
                        isDark ? 'text-[#86EFAC]' : 'text-[#2E7D32]'
                      }`}
                    >
                      {ytSavedFlash}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    <button
                      type="button"
                      data-testid="yt-play-now-btn"
                      onClick={handleYoutubePlayNow}
                      className="oppo-water-btn-green inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                      <span>Phát ngay</span>
                    </button>
                    <button
                      type="button"
                      data-testid="yt-save-btn"
                      onClick={handleYoutubeSave}
                      className={`oppo-water-btn inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer whitespace-nowrap ${
                        isDark
                          ? 'text-slate-100 hover:text-white'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5 shrink-0" />
                      <span>Lưu danh sách</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Active Track & Unified Transport / Loop / Volume Card */}
              <div
                className={`rounded-xl border p-3 space-y-3 ${
                  isDark
                    ? 'bg-[#0F172A]/75 border-[#334155]'
                    : 'bg-slate-50/90 border-slate-200/90'
                }`}
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <p
                      data-testid="bgm-active-track-title"
                      className="text-xs font-extrabold truncate"
                    >
                      {isYoutubeTab
                        ? activeYtTrack?.title ?? 'Chưa chọn link YouTube'
                        : activeMp3Track?.title ?? 'Nhạc nền 1'}
                    </p>
                    <p
                      className={`text-[11px] truncate mt-0.5 ${
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {isYoutubeTab
                        ? activeYtTrack?.url ?? 'Dán link ở trên rồi bấm Phát ngay'
                        : activeMp3Track?.url ?? '/audio/bgm/track1.mp3'}
                    </p>
                  </div>

                  {/* Prev / Play-Pause / Next */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      data-testid="bgm-prev-btn"
                      disabled={isYoutubeTab && !canStepYoutube}
                      onClick={onPrevBgmTrack}
                      aria-label="Bài nhạc trước"
                      title="Bài trước"
                      className={`oppo-water-btn inline-flex items-center justify-center w-8 h-8 rounded-lg border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        isDark
                          ? 'text-slate-200 hover:text-white'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      <SkipBack className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      data-testid="bgm-play-toggle"
                      disabled={isYoutubeTab && !canPlayYoutube}
                      onClick={handleMainPlayClick}
                      aria-label={
                        isCurrentTabPlaying
                          ? 'Tạm dừng nhạc nền'
                          : 'Phát nhạc nền'
                      }
                      aria-pressed={isCurrentTabPlaying}
                      className="oppo-water-btn-green inline-flex items-center justify-center w-9 h-9 rounded-xl border text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      {isCurrentTabPlaying ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      data-testid="bgm-next-btn"
                      disabled={isYoutubeTab && !canStepYoutube}
                      onClick={onNextBgmTrack}
                      aria-label="Bài nhạc tiếp theo"
                      title="Bài sau"
                      className={`oppo-water-btn inline-flex items-center justify-center w-8 h-8 rounded-lg border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        isDark
                          ? 'text-slate-200 hover:text-white'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Friendly YouTube Player Error Notice */}
                {isYoutubeTab && bgmState.youtubeErrorMessage && (
                  <div
                    role="status"
                    data-testid="yt-player-error"
                    className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-[11px] leading-snug ${
                      isDark
                        ? 'bg-amber-950/50 border-amber-700/60 text-amber-200'
                        : 'bg-amber-50 border-amber-300/90 text-amber-900'
                    }`}
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <p className="font-semibold">{bgmState.youtubeErrorMessage}</p>
                  </div>
                )}

                {/* Friendly MP3 Missing-File Error Notice */}
                {!isYoutubeTab && bgmState.errorMessage && (
                  <div
                    role="status"
                    data-testid="bgm-error-notice"
                    className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-[11px] leading-snug ${
                      isDark
                        ? 'bg-amber-950/50 border-amber-700/60 text-amber-200'
                        : 'bg-amber-50 border-amber-300/90 text-amber-900'
                    }`}
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="font-bold break-all">
                        {bgmState.errorMessage}
                      </p>
                      <p
                        className={`mt-0.5 text-[10px] ${
                          isDark ? 'text-amber-300/80' : 'text-amber-800/85'
                        }`}
                      >
                        Hãy tải file MP3 vào thư mục public/audio/bgm/ trên GitHub.
                      </p>
                    </div>
                  </div>
                )}

                {/* Infinite Loop Mode Segmented Control */}
                <div
                  ref={loopGroupRef}
                  role="group"
                  aria-label="Chế độ lặp nhạc nền"
                  className={`relative grid grid-cols-2 p-1 rounded-xl border ${
                    isDark
                      ? 'bg-[#0B1220]/90 border-[#334155]'
                      : 'bg-slate-200/75 border-slate-200'
                  }`}
                >
                  <MorphingTabIndicator
                    containerRef={loopGroupRef}
                    activeKey={bgmState.loopMode}
                    className="bg-[#559E2D]"
                  />
                  <button
                    type="button"
                    data-testid="bgm-loop-single"
                    aria-pressed={bgmState.loopMode === 'single'}
                    data-tab-active={bgmState.loopMode === 'single' ? 'true' : 'false'}
                    onClick={() => onSetBgmLoopMode('single')}
                    className={`ios-no-press relative z-10 inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      bgmState.loopMode === 'single'
                        ? 'text-white'
                        : isDark
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Repeat1 className="w-3.5 h-3.5 shrink-0" />
                    <span>Lặp 1 bài vô hạn</span>
                  </button>
                  <button
                    type="button"
                    data-testid="bgm-loop-all"
                    aria-pressed={bgmState.loopMode === 'all'}
                    data-tab-active={bgmState.loopMode === 'all' ? 'true' : 'false'}
                    onClick={() => onSetBgmLoopMode('all')}
                    className={`ios-no-press relative z-10 inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      bgmState.loopMode === 'all'
                        ? 'text-white'
                        : isDark
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Repeat className="w-3.5 h-3.5 shrink-0" />
                    <span>Lặp cả danh sách</span>
                  </button>
                </div>

                {/* Volume Slider */}
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    aria-label={
                      volumePercent === 0
                        ? 'Bật lại âm lượng nhạc nền'
                        : 'Tắt tiếng nhạc nền'
                    }
                    className={`inline-flex items-center justify-center w-7 h-7 rounded-lg transition-colors cursor-pointer shrink-0 ${
                      isDark
                        ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                    }`}
                  >
                    {volumePercent === 0 ? (
                      <VolumeX className="w-4 h-4" />
                    ) : volumePercent < 50 ? (
                      <Volume1 className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                  <label htmlFor="bgm-volume-slider" className="sr-only">
                    Âm lượng nhạc nền
                  </label>
                  <input
                    id="bgm-volume-slider"
                    data-testid="bgm-volume-slider"
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={volumePercent}
                    onChange={(e) => onSetBgmVolume(Number(e.target.value) / 100)}
                    className="flex-1 h-1.5 rounded-lg accent-[#559E2D] cursor-pointer"
                  />
                  <span
                    data-testid="bgm-volume-percent"
                    className={`w-9 text-right text-xs font-bold tabular-nums shrink-0 ${
                      isDark ? 'text-slate-200' : 'text-slate-700'
                    }`}
                  >
                    {volumePercent}%
                  </span>
                </div>
              </div>

              {/* Track List (YouTube Favorites OR MP3 GitHub Playlist) */}
              {isYoutubeTab ? (
                <div
                  data-testid="yt-favorites-list"
                  aria-label="Danh sách YouTube yêu thích"
                  className="space-y-1 max-h-40 overflow-y-auto slide-scroll pr-0.5"
                >
                  {bgmState.youtubeTracks.length === 0 ? (
                    <p
                      className={`text-[11px] text-center py-2.5 px-3 rounded-xl border border-dashed ${
                        isDark
                          ? 'border-[#334155] text-slate-400'
                          : 'border-slate-300 text-slate-500'
                      }`}
                    >
                      Chưa lưu link YouTube nào. Dán link ở trên và bấm &ldquo;Lưu danh sách&rdquo; để lần sau mở là phát ngay.
                    </p>
                  ) : (
                    bgmState.youtubeTracks.map((track, idx) => {
                      const isSelected = activeYtTrack?.id === track.id;
                      const isTrackPlaying =
                        isSelected &&
                        bgmState.isPlaying &&
                        bgmState.playingSource === 'youtube';
                      return (
                        <div
                          key={track.id}
                          className={`flex items-center gap-1 rounded-xl border transition-colors ${
                            isSelected
                              ? isDark
                                ? 'bg-[#559E2D]/20 border-[#86EFAC]/60 text-white'
                                : 'bg-[#EEF8E7] border-[#559E2D]/70 text-[#1F5624]'
                              : isDark
                                ? 'bg-transparent border-transparent text-slate-300 hover:bg-[#1E293B]/75'
                                : 'bg-transparent border-transparent text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <button
                            type="button"
                            data-testid={`yt-track-${track.id}`}
                            aria-current={isSelected ? 'true' : undefined}
                            onClick={() => onSelectYoutubeTrack(track.id)}
                            className="flex-1 min-w-0 flex items-center justify-between gap-2 px-2.5 py-2 text-left cursor-pointer"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`text-[11px] font-bold tabular-nums w-4 text-center shrink-0 ${
                                  isSelected
                                    ? isDark
                                      ? 'text-[#86EFAC]'
                                      : 'text-[#2E7D32]'
                                    : isDark
                                      ? 'text-slate-500'
                                      : 'text-slate-400'
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <span className="text-xs font-semibold truncate">
                                {track.title}
                              </span>
                            </div>
                            {isTrackPlaying && (
                              <span
                                aria-hidden="true"
                                className="inline-flex items-end gap-0.5 h-3 shrink-0"
                              >
                                <span className="w-0.5 h-2 rounded-full bg-[#559E2D] dark:bg-[#86EFAC] animate-pulse" />
                                <span className="w-0.5 h-3 rounded-full bg-[#559E2D] dark:bg-[#86EFAC] animate-pulse" />
                                <span className="w-0.5 h-1.5 rounded-full bg-[#559E2D] dark:bg-[#86EFAC] animate-pulse" />
                              </span>
                            )}
                          </button>
                          <button
                            type="button"
                            data-testid={`yt-remove-${track.id}`}
                            onClick={() => onRemoveYoutubeTrack(track.id)}
                            aria-label={`Xóa ${track.title}`}
                            title="Xóa khỏi danh sách"
                            className={`inline-flex items-center justify-center w-7 h-7 mr-1 rounded-lg transition-colors cursor-pointer shrink-0 ${
                              isDark
                                ? 'text-slate-400 hover:text-rose-300 hover:bg-rose-950/50'
                                : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              ) : (
                <div
                  aria-label="Danh sách nhạc nền MP3"
                  className="space-y-1 max-h-40 overflow-y-auto slide-scroll pr-0.5"
                >
                  {bgmState.tracks.map((track, idx) => {
                    const isSelected = track.id === bgmState.currentTrackId;
                    const isTrackPlaying =
                      isSelected &&
                      bgmState.isPlaying &&
                      bgmState.playingSource === 'mp3';
                    return (
                      <button
                        key={track.id}
                        type="button"
                        data-testid={`bgm-track-${track.id}`}
                        aria-current={isSelected ? 'true' : undefined}
                        onClick={() => onSelectBgmTrack(track.id)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                          isSelected
                            ? isDark
                              ? 'bg-[#559E2D]/20 border-[#86EFAC]/60 text-white'
                              : 'bg-[#EEF8E7] border-[#559E2D]/70 text-[#1F5624]'
                            : isDark
                              ? 'bg-transparent border-transparent text-slate-300 hover:bg-[#1E293B]/75 hover:text-white'
                              : 'bg-transparent border-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`text-[11px] font-bold tabular-nums w-4 text-center shrink-0 ${
                              isSelected
                                ? isDark
                                  ? 'text-[#86EFAC]'
                                  : 'text-[#2E7D32]'
                                : isDark
                                  ? 'text-slate-500'
                                  : 'text-slate-400'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="text-xs font-semibold truncate">
                            {track.title}
                          </span>
                        </div>

                        {isTrackPlaying ? (
                          <span
                            aria-hidden="true"
                            className="inline-flex items-end gap-0.5 h-3 shrink-0"
                          >
                            <span className="w-0.5 h-2 rounded-full bg-[#559E2D] dark:bg-[#86EFAC] animate-pulse" />
                            <span className="w-0.5 h-3 rounded-full bg-[#559E2D] dark:bg-[#86EFAC] animate-pulse" />
                            <span className="w-0.5 h-1.5 rounded-full bg-[#559E2D] dark:bg-[#86EFAC] animate-pulse" />
                          </span>
                        ) : (
                          <span
                            className={`text-[10px] font-mono truncate max-w-[84px] shrink-0 ${
                              isDark ? 'text-slate-500' : 'text-slate-400'
                            }`}
                          >
                            {track.file}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              <p
                className={`text-[11px] leading-relaxed ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Tự động hạ nhẹ nhạc nền khi nghe Bài khóa, BTVN hoặc giọng đọc TTS tiếng Trung.
              </p>
            </section>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
