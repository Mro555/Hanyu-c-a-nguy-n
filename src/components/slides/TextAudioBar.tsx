import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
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
  hasGrammar,
  isMobileMode = false,
  onTogglePlay,
  onSkip,
  onSeek,
  onChangeSpeechRate,
  onTogglePinyin,
  onToggleTranslation,
  onOpenGrammar,
}: TextAudioBarProps) {
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [speedMenuLeft, setSpeedMenuLeft] = useState<number>(8);
  const [isDragging, setIsDragging] = useState(false);
  const [dragTime, setDragTime] = useState<number | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const scrubberRef = useRef<HTMLDivElement | null>(null);
  const speedTriggerRef = useRef<HTMLButtonElement | null>(null);
  const speedMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!speedMenuOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        speedMenuRef.current?.contains(target) ||
        speedTriggerRef.current?.contains(target)
      ) {
        return;
      }
      setSpeedMenuOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSpeedMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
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

  const handleToggleSpeedMenu = () => {
    setSpeedMenuOpen((prev) => {
      const next = !prev;
      if (next && speedTriggerRef.current && barRef.current) {
        const triggerRect = speedTriggerRef.current.getBoundingClientRect();
        const barRect = barRef.current.getBoundingClientRect();
        const rawLeft = triggerRect.left - barRect.left;
        const maxLeft = Math.max(8, barRect.width - 104);
        setSpeedMenuLeft(Math.max(8, Math.min(maxLeft, rawLeft)));
      }
      return next;
    });
  };

  const btnHeight = isMobileMode ? 'h-7' : 'h-8';
  const chipPad = isMobileMode ? 'px-1.5 text-[10.5px]' : 'px-2.5 text-[11px]';

  return (
    <div
      ref={barRef}
      data-testid="text-audio-bar"
      data-no-slide-scale="true"
      className={`text-audio-bar relative shrink-0 border-t border-slate-200/90 dark:border-slate-700/90 bg-white/95 dark:bg-[#18222F] ${
        isMobileMode ? 'px-2 py-1.5' : 'px-4 py-2'
      } select-none z-20`}
    >
      {/* Row 1: Slim Progress Scrubber + mm:ss / mm:ss */}
      <div className={`flex items-center gap-2 ${isMobileMode ? 'mb-1' : 'mb-1.5'}`}>
        <span
          data-testid="audio-time-display"
          className="text-[10px] sm:text-[11px] font-bold tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0 min-w-[68px]"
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
          className="relative flex-1 h-4 flex items-center cursor-pointer touch-none group focus-visible:outline-2 focus-visible:outline-[#2E7D32] rounded"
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
            className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white dark:bg-[#86EFAC] border-2 border-[#2E7D32] dark:border-[#14532D] shadow-sm transition-transform ${
              isDragging ? 'scale-125' : 'group-hover:scale-115'
            }`}
          />
        </div>
      </div>

      {/* Row 2: Single Cohesive Centered Row containing ALL 7 Controls (-5s | ▶ | +5s | 1x | [divider] | Pinyin | Dịch | Ngữ pháp) */}
      <div className="overflow-x-auto no-scrollbar py-0.5">
        <div
          data-testid="text-audio-controls-row"
          className={`mx-auto w-fit flex items-center justify-center flex-nowrap ${
            isMobileMode ? 'gap-1' : 'gap-2 sm:gap-2.5'
          }`}
        >
          {/* 1. -5s */}
          <button
            type="button"
            onClick={() => onSkip(-5)}
            aria-label="Lùi 5 giây"
            title="Lùi 5 giây (Shift + ←)"
            data-testid="audio-back-5s"
            className={`inline-flex items-center justify-center gap-0.5 ${chipPad} ${btnHeight} rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] hover:text-[#2E7D32] dark:hover:text-[#86EFAC] transition-colors cursor-pointer whitespace-nowrap shrink-0`}
          >
            <RotateCcw className="w-3 h-3 shrink-0" />
            <span>-5s</span>
          </button>

          {/* 2. Play / Pause */}
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Tạm dừng bài khóa' : 'Phát bài khóa'}
            title={isPlaying ? 'Tạm dừng (Space)' : 'Phát (Space)'}
            data-testid="audio-play-toggle"
            className={`inline-flex items-center justify-center ${
              isMobileMode ? 'w-7 h-7' : 'w-9 h-8'
            } rounded-lg text-white font-bold shadow-xs transition-colors cursor-pointer shrink-0 ${
              isPlaying
                ? 'bg-[#D32F2F] hover:bg-red-700'
                : 'bg-[#559E2D] hover:bg-[#2E7D32]'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            )}
          </button>

          {/* 3. +5s */}
          <button
            type="button"
            onClick={() => onSkip(5)}
            aria-label="Tiến 5 giây"
            title="Tiến 5 giây (Shift + →)"
            data-testid="audio-forward-5s"
            className={`inline-flex items-center justify-center gap-0.5 ${chipPad} ${btnHeight} rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] hover:text-[#2E7D32] dark:hover:text-[#86EFAC] transition-colors cursor-pointer whitespace-nowrap shrink-0`}
          >
            <span>+5s</span>
            <RotateCw className="w-3 h-3 shrink-0" />
          </button>

          {/* 4. Speed Selector (1x) */}
          <button
            ref={speedTriggerRef}
            type="button"
            onClick={handleToggleSpeedMenu}
            aria-label="Chọn tốc độ đọc"
            aria-expanded={speedMenuOpen}
            aria-haspopup="listbox"
            data-testid="audio-speed-trigger"
            className={`inline-flex items-center justify-center gap-0.5 ${chipPad} ${btnHeight} rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 font-bold tabular-nums text-slate-700 dark:text-slate-200 hover:border-[#559E2D] transition-colors cursor-pointer whitespace-nowrap shrink-0`}
          >
            <span>{speechRate}x</span>
            <ChevronDown className="w-2.5 h-2.5 opacity-70 shrink-0" />
          </button>

          {/* Subtle vertical divider between audio controls and display toggles */}
          <span
            aria-hidden="true"
            data-testid="text-audio-controls-divider"
            className="w-px h-4 bg-slate-200 dark:bg-slate-700 shrink-0 mx-0.5"
          />

          {/* 5. Pinyin Compact Toggle Chip */}
          <button
            type="button"
            role="switch"
            aria-checked={pinyinEnabled}
            aria-label="Bật hoặc tắt Pinyin"
            data-testid="text-pinyin-switch"
            onClick={onTogglePinyin}
            className={`inline-flex items-center justify-center ${
              isMobileMode ? 'px-1.5 h-7 text-[10.5px]' : 'px-2.5 h-8 text-[11px]'
            } rounded-lg border font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              pinyinEnabled
                ? 'bg-[#559E2D] border-[#4A8B26] text-white shadow-2xs'
                : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-[#559E2D]'
            }`}
          >
            Pinyin
          </button>

          {/* 6. Dịch Compact Toggle Chip */}
          <button
            type="button"
            role="switch"
            aria-checked={showTranslation}
            aria-label="Bật hoặc tắt Dịch"
            data-testid="text-translation-switch"
            onClick={onToggleTranslation}
            className={`inline-flex items-center justify-center ${
              isMobileMode ? 'px-1.5 h-7 text-[10.5px]' : 'px-2.5 h-8 text-[11px]'
            } rounded-lg border font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showTranslation
                ? 'bg-[#559E2D] border-[#4A8B26] text-white shadow-2xs'
                : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-[#559E2D]'
            }`}
          >
            Dịch
          </button>

          {/* 7. Ngữ pháp Compact Button */}
          {hasGrammar && (
            <button
              type="button"
              onClick={onOpenGrammar}
              data-testid="text-grammar-btn"
              className={`inline-flex items-center justify-center gap-0.5 ${
                isMobileMode ? 'px-1.5 h-7 text-[10.5px]' : 'px-2.5 h-8 text-[11px]'
              } rounded-lg border border-[#8CC63F]/60 dark:border-[#4ADE80]/35 bg-[#E8F5E9] dark:bg-[#1A3327] text-[#2E7D32] dark:text-[#86EFAC] font-bold hover:bg-[#DCF0DD] dark:hover:bg-[#224233] transition-colors cursor-pointer whitespace-nowrap shrink-0`}
            >
              <BookOpen className="w-3 h-3 shrink-0" />
              <span>Ngữ pháp</span>
            </button>
          )}
        </div>
      </div>

      {/* Speed Selector Popover (anchored to outer barRef so overflow-x-auto never clips it) */}
      {speedMenuOpen && (
        <div
          ref={speedMenuRef}
          role="listbox"
          aria-label="Danh sách tốc độ đọc"
          data-testid="audio-speed-menu"
          style={{ left: `${speedMenuLeft}px` }}
          className="absolute bottom-full mb-1.5 z-50 w-24 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] shadow-xl p-1 space-y-0.5 ios-pop-in"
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
  );
}
