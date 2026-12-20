import React, { useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import {
  formatAudioTime,
  LineTiming,
  PLAYBACK_SPEED_OPTIONS,
} from '../../utils/textAudioPlayer';

export type AudioSourceMode = 'loading' | 'mp3' | 'tts';

interface TextAudioBarProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  lineTimings: LineTiming[];
  speechRate: number;
  pinyinEnabled: boolean;
  showTranslation: boolean;
  audioSourceMode: AudioSourceMode;
  activeTextIndex: number;
  totalTexts: number;
  hasGrammar: boolean;
  isMobileMode?: boolean;
  onTogglePlay: () => void;
  onSkip: (deltaSeconds: number) => void;
  onSeek: (targetSeconds: number) => void;
  onChangeSpeechRate: (rate: number) => void;
  onTogglePinyin: () => void;
  onToggleTranslation: () => void;
  onSelectTextIndex: (nextIndex: number) => void;
  onOpenGrammar: () => void;
}

export function TextAudioBar({
  isPlaying,
  currentTime,
  duration,
  lineTimings,
  speechRate,
  pinyinEnabled,
  showTranslation,
  audioSourceMode,
  activeTextIndex,
  totalTexts,
  hasGrammar,
  isMobileMode = false,
  onTogglePlay,
  onSkip,
  onSeek,
  onChangeSpeechRate,
  onTogglePinyin,
  onToggleTranslation,
  onSelectTextIndex,
  onOpenGrammar,
}: TextAudioBarProps) {
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragTime, setDragTime] = useState<number | null>(null);
  const scrubberRef = useRef<HTMLDivElement | null>(null);
  const speedMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!speedMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (speedMenuRef.current?.contains(e.target as Node)) return;
      setSpeedMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [speedMenuOpen]);

  const effectiveTime = isDragging && dragTime !== null ? dragTime : currentTime;
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const progressPercent =
    safeDuration > 0
      ? Math.max(0, Math.min(100, (effectiveTime / safeDuration) * 100))
      : 0;

  const computeTimeFromClientX = (clientX: number): number => {
    const rail = scrubberRef.current;
    if (!rail || safeDuration <= 0) return 0;
    const rect = rail.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return ratio * safeDuration;
  };

  const handleScrubPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (safeDuration <= 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    const next = computeTimeFromClientX(e.clientX);
    setDragTime(next);
  };

  const handleScrubPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const next = computeTimeFromClientX(e.clientX);
    setDragTime(next);
  };

  const handleScrubPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const next = computeTimeFromClientX(e.clientX);
    setIsDragging(false);
    setDragTime(null);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if capture was already released
    }
    onSeek(next);
  };

  const handleScrubKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (safeDuration <= 0) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      onSkip(-5);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      onSkip(5);
    } else if (e.key === 'Home') {
      e.preventDefault();
      e.stopPropagation();
      onSeek(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      e.stopPropagation();
      onSeek(safeDuration);
    }
  };

  const sourceBadge =
    audioSourceMode === 'mp3' ? (
      <span
        data-testid="audio-source-badge"
        data-audio-source="mp3"
        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2E7D32] dark:text-[#86EFAC] bg-[#E8F5E9] dark:bg-[#173527] border border-[#8CC63F]/50 dark:border-[#4ADE80]/30 rounded-md px-1.5 py-0.5 whitespace-nowrap shrink-0"
      >
        <Headphones className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span>Audio giáo trình</span>
      </span>
    ) : (
      <span
        data-testid="audio-source-badge"
        data-audio-source={audioSourceMode}
        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-md px-1.5 py-0.5 whitespace-nowrap shrink-0"
      >
        <AudioLines className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span>
          {audioSourceMode === 'loading'
            ? 'Đang kiểm tra MP3…'
            : 'Giọng AI (chưa có MP3)'}
        </span>
      </span>
    );

  const canPrevText = activeTextIndex > 0;
  const canNextText = activeTextIndex < totalTexts - 1;

  return (
    <div
      data-testid="text-audio-bar"
      data-no-slide-scale="true"
      className="text-audio-bar shrink-0 border-t border-slate-200/90 dark:border-slate-700/90 bg-white/95 dark:bg-[#18222F] px-3 sm:px-4 py-2 select-none z-20"
    >
      {/* Row 1: Interactive Progress Scrubber + mm:ss / mm:ss + Audio Source Badge */}
      <div className="flex items-center gap-2 sm:gap-3 mb-2">
        <span
          data-testid="audio-time-display"
          className="text-[11px] font-bold tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0 min-w-[78px]"
        >
          {formatAudioTime(effectiveTime)} / {formatAudioTime(safeDuration)}
        </span>

        {/* Interactive Pointer-Capture Scrubber */}
        <div
          ref={scrubberRef}
          role="slider"
          tabIndex={0}
          aria-label="Thanh tiến trình nghe bài khóa"
          aria-valuemin={0}
          aria-valuemax={Math.round(safeDuration)}
          aria-valuenow={Math.round(effectiveTime)}
          aria-valuetext={`${formatAudioTime(effectiveTime)} trên ${formatAudioTime(safeDuration)}`}
          data-testid="audio-progress-scrubber"
          onPointerDown={handleScrubPointerDown}
          onPointerMove={handleScrubPointerMove}
          onPointerUp={handleScrubPointerUp}
          onPointerCancel={handleScrubPointerUp}
          onKeyDown={handleScrubKeyDown}
          className="relative flex-1 h-5 flex items-center cursor-pointer touch-none group focus-visible:outline-2 focus-visible:outline-[#2E7D32] rounded"
        >
          {/* Base rail */}
          <div className="relative w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            {/* Sentence boundary micro-ticks */}
            {safeDuration > 0 &&
              lineTimings.slice(1).map((t) => {
                const leftPct = Math.max(
                  0,
                  Math.min(100, (t.startTime / safeDuration) * 100)
                );
                return (
                  <span
                    key={t.id}
                    aria-hidden="true"
                    style={{ left: `${leftPct}%` }}
                    className="absolute top-0 bottom-0 w-px bg-white/75 dark:bg-slate-900/70 pointer-events-none"
                  />
                );
              })}

            {/* Filled progress */}
            <div
              className="h-full rounded-full bg-[#559E2D] dark:bg-[#4ADE80] transition-[width] duration-75"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Interactive Thumb */}
          <span
            aria-hidden="true"
            style={{ left: `${progressPercent}%` }}
            className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white dark:bg-[#86EFAC] border-2 border-[#2E7D32] dark:border-[#14532D] shadow-sm transition-transform ${
              isDragging ? 'scale-125' : 'group-hover:scale-115'
            }`}
          />
        </div>

        {!isMobileMode && sourceBadge}
      </div>

      {/* Row 2: Controls Strip */}
      <div
        className={`flex items-center justify-between gap-2 ${
          isMobileMode ? 'flex-wrap gap-y-1.5' : 'flex-nowrap'
        }`}
      >
        {/* Left: -5s, Play/Pause, +5s, Speed Dropdown */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onSkip(-5)}
            aria-label="Lùi 5 giây"
            title="Lùi 5 giây (Shift + ←)"
            data-testid="audio-back-5s"
            className="inline-flex items-center gap-0.5 px-2 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] hover:text-[#2E7D32] dark:hover:text-[#86EFAC] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3 shrink-0" />
            <span>-5s</span>
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Tạm dừng bài khóa' : 'Phát bài khóa'}
            title={isPlaying ? 'Tạm dừng (Space)' : 'Phát (Space)'}
            data-testid="audio-play-toggle"
            className={`inline-flex items-center justify-center w-9 h-8 rounded-lg text-white font-bold shadow-xs transition-colors cursor-pointer shrink-0 ${
              isPlaying
                ? 'bg-[#D32F2F] hover:bg-red-700'
                : 'bg-[#559E2D] hover:bg-[#2E7D32]'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSkip(5)}
            aria-label="Tiến 5 giây"
            title="Tiến 5 giây (Shift + →)"
            data-testid="audio-forward-5s"
            className="inline-flex items-center gap-0.5 px-2 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] hover:text-[#2E7D32] dark:hover:text-[#86EFAC] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>+5s</span>
            <RotateCw className="w-3 h-3 shrink-0" />
          </button>

          {/* Speed Selector Popover (opens upward) */}
          <div ref={speedMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setSpeedMenuOpen((prev) => !prev)}
              aria-label="Chọn tốc độ đọc"
              aria-expanded={speedMenuOpen}
              aria-haspopup="listbox"
              data-testid="audio-speed-trigger"
              className="inline-flex items-center gap-0.5 px-2 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-[11px] font-bold tabular-nums text-slate-700 dark:text-slate-200 hover:border-[#559E2D] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{speechRate}x</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {speedMenuOpen && (
              <div
                role="listbox"
                aria-label="Danh sách tốc độ đọc"
                data-testid="audio-speed-menu"
                className="absolute left-0 bottom-full mb-1.5 z-40 w-24 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] shadow-xl p-1 space-y-0.5 ios-pop-in"
              >
                {PLAYBACK_SPEED_OPTIONS.map((rate) => {
                  const active = speechRate === rate;
                  return (
                    <button
                      key={rate}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        onChangeSpeechRate(rate);
                        setSpeedMenuOpen(false);
                      }}
                      className={`w-full px-2.5 py-1 rounded-lg text-left text-xs font-bold tabular-nums transition-colors cursor-pointer flex items-center justify-between ${
                        active
                          ? 'bg-[#559E2D] text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{rate}x</span>
                      {active && <span aria-hidden="true">✓</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Center: Pinyin & Dịch Quick Toggle Switches */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
              Pinyin
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={pinyinEnabled}
              aria-label="Bật hoặc tắt Pinyin"
              data-testid="text-pinyin-switch"
              onClick={onTogglePinyin}
              className="text-mini-switch"
            >
              <span className="text-mini-switch-thumb" />
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
              Dịch
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={showTranslation}
              aria-label="Bật hoặc tắt Dịch"
              data-testid="text-translation-switch"
              onClick={onToggleTranslation}
              className="text-mini-switch"
            >
              <span className="text-mini-switch-thumb" />
            </button>
          </div>
        </div>

        {/* Right: Quick Text Switcher (< 1/4 >) + Grammar Button (+ badge on mobile) */}
        <div className="flex items-center gap-1.5 shrink-0">
          {totalTexts > 1 && (
            <div
              className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 h-8 overflow-hidden"
              role="group"
              aria-label="Chuyển nhanh bài khóa trong bài"
            >
              <button
                type="button"
                disabled={!canPrevText}
                onClick={() => onSelectTextIndex(activeTextIndex - 1)}
                aria-label="Bài khóa trước"
                data-testid="text-switcher-prev"
                className="w-7 h-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span
                data-testid="text-switcher-counter"
                className="px-1.5 text-[11px] font-extrabold tabular-nums text-[#2E7D32] dark:text-[#86EFAC] whitespace-nowrap"
              >
                {activeTextIndex + 1}/{totalTexts}
              </span>
              <button
                type="button"
                disabled={!canNextText}
                onClick={() => onSelectTextIndex(activeTextIndex + 1)}
                aria-label="Bài khóa tiếp theo"
                data-testid="text-switcher-next"
                className="w-7 h-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {hasGrammar && (
            <button
              type="button"
              onClick={onOpenGrammar}
              data-testid="text-grammar-btn"
              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg border border-[#8CC63F]/60 dark:border-[#4ADE80]/35 bg-[#E8F5E9] dark:bg-[#1A3327] text-[#2E7D32] dark:text-[#86EFAC] text-[11px] font-bold hover:bg-[#DCF0DD] dark:hover:bg-[#224233] transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Ngữ pháp</span>
            </button>
          )}
        </div>

        {isMobileMode && (
          <div className="w-full flex items-center justify-end pt-0.5">
            {sourceBadge}
          </div>
        )}
      </div>
    </div>
  );
}
