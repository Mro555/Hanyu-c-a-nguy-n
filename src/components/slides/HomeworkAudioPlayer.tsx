import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { SBT_PLAYBACK_SPEEDS } from '../../data/homework';
import { clampSeekTime, formatAudioTime } from '../../utils/textAudioPlayer';

export type SbtAudioStatus = 'loading' | 'ready' | 'unavailable';

interface HomeworkAudioPlayerProps {
  lessonId: number;
  primaryUrl: string;
  fallbackUrl: string;
  isMobileMode?: boolean;
  onStatusChange?: (status: SbtAudioStatus) => void;
}

export function HomeworkAudioPlayer({
  lessonId,
  primaryUrl,
  fallbackUrl,
  isMobileMode = false,
  onStatusChange,
}: HomeworkAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scrubberRef = useRef<HTMLDivElement | null>(null);

  const [sourceStage, setSourceStage] = useState<'primary' | 'fallback'>('primary');
  const [status, setStatus] = useState<SbtAudioStatus>('loading');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragTime, setDragTime] = useState<number | null>(null);

  const playbackRateRef = useRef(playbackRate);
  playbackRateRef.current = playbackRate;

  const activeSrc = sourceStage === 'primary' ? primaryUrl : fallbackUrl;

  // Notify parent when audio availability changes
  useEffect(() => {
    onStatusChange?.(status);
  }, [status, onStatusChange]);

  // Pause & reset whenever lesson changes or component unmounts
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      try {
        audio.currentTime = 0;
      } catch {
        // ignore if metadata not yet loaded
      }
    }
    setSourceStage('primary');
    setStatus('loading');
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setIsDragging(false);
    setDragTime(null);

    return () => {
      if (audio) {
        audio.pause();
        try {
          audio.currentTime = 0;
        } catch {
          // ignore on teardown
        }
      }
    };
  }, [lessonId, primaryUrl, fallbackUrl]);

  // Reload HTML5 audio element whenever activeSrc switches (primary -> fallback)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.playbackRate = playbackRateRef.current;
    audio.load();
  }, [activeSrc]);

  // Sync speed changes directly to HTML5 audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const handleTogglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || status !== 'ready') return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.playbackRate = playbackRateRef.current;
      if (duration > 0 && audio.currentTime >= duration - 0.1) {
        audio.currentTime = 0;
        setCurrentTime(0);
      }
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
        });
    }
  }, [status, isPlaying, duration]);

  const handleSkip = useCallback(
    (deltaSeconds: number) => {
      const audio = audioRef.current;
      if (!audio || status !== 'ready' || duration <= 0) return;
      const next = clampSeekTime(audio.currentTime, deltaSeconds, duration);
      audio.currentTime = next;
      setCurrentTime(next);
    },
    [status, duration]
  );

  const handleSeek = useCallback(
    (targetSeconds: number) => {
      const audio = audioRef.current;
      if (!audio || status !== 'ready' || duration <= 0) return;
      const clamped = clampSeekTime(targetSeconds, 0, duration);
      audio.currentTime = clamped;
      setCurrentTime(clamped);
    },
    [status, duration]
  );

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

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (status !== 'ready' || safeDuration <= 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setDragTime(computeTimeFromClientX(e.clientX));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setDragTime(computeTimeFromClientX(e.clientX));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const next = computeTimeFromClientX(e.clientX);
    setIsDragging(false);
    setDragTime(null);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if capture was already released
    }
    handleSeek(next);
  };

  const isReady = status === 'ready';

  return (
    <div
      data-testid="sbt-audio-player"
      data-audio-status={status}
      data-no-slide-scale="true"
      className="rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-[#F7FBF4] dark:bg-[#18232E] px-3.5 py-2.5 shrink-0"
    >
      <audio
        ref={audioRef}
        src={activeSrc}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          if (Number.isFinite(el.duration) && el.duration > 0) {
            setDuration(el.duration);
            setStatus('ready');
            el.playbackRate = playbackRateRef.current;
          }
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime);
        }}
        onEnded={() => {
          setIsPlaying(false);
        }}
        onError={() => {
          if (sourceStage === 'primary') {
            setSourceStage('fallback');
          } else {
            setStatus('unavailable');
            setIsPlaying(false);
            setDuration(0);
          }
        }}
      />

      {/* Top Row: Audio Label & Availability Status */}
      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
        <div className="flex items-center gap-1.5 min-w-0">
          <Headphones className="w-4 h-4 text-[#2E7D32] dark:text-[#86EFAC] shrink-0" />
          <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate">
            Audio Sách Bài Tập · Bài {lessonId}
          </span>
        </div>

        <span
          data-testid="sbt-audio-status-label"
          className={`inline-flex items-center gap-1 text-[11px] font-semibold rounded-md px-2 py-0.5 whitespace-nowrap shrink-0 ${
            isReady
              ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#8CC63F]/50 dark:bg-[#173527] dark:text-[#86EFAC] dark:border-[#4ADE80]/30'
              : 'bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
          }`}
        >
          <AudioLines className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>
            {isReady
              ? 'Audio SBT sẵn sàng'
              : status === 'loading'
                ? 'Đang tải Audio SBT…'
                : 'Chưa có file Audio SBT'}
          </span>
        </span>
      </div>

      {/* Controls + Scrubber Row */}
      <div
        className={`flex items-center gap-2 ${
          isMobileMode ? 'flex-wrap' : 'flex-nowrap'
        }`}
      >
        {/* Play / Pause & -5s / +5s */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={!isReady}
            onClick={() => handleSkip(-5)}
            aria-label="Lùi 5 giây audio SBT"
            data-testid="sbt-audio-back-5s"
            className="inline-flex items-center gap-0.5 px-2 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3 shrink-0" />
            <span>-5s</span>
          </button>

          <button
            type="button"
            disabled={!isReady}
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Tạm dừng audio SBT' : 'Phát audio SBT'}
            data-testid="sbt-audio-play-toggle"
            className={`inline-flex items-center justify-center w-9 h-8 rounded-lg text-white font-bold shadow-xs transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shrink-0 ${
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
            disabled={!isReady}
            onClick={() => handleSkip(5)}
            aria-label="Tiến 5 giây audio SBT"
            data-testid="sbt-audio-forward-5s"
            className="inline-flex items-center gap-0.5 px-2 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <span>+5s</span>
            <RotateCw className="w-3 h-3 shrink-0" />
          </button>
        </div>

        {/* Interactive Scrubber + mm:ss / mm:ss */}
        <div className="flex-1 min-w-[140px] flex items-center gap-2">
          <div
            ref={scrubberRef}
            role="slider"
            tabIndex={isReady ? 0 : -1}
            aria-label="Thanh tiến trình audio Sách Bài Tập"
            aria-valuemin={0}
            aria-valuemax={Math.round(safeDuration)}
            aria-valuenow={Math.round(effectiveTime)}
            aria-disabled={!isReady}
            data-testid="sbt-audio-scrubber"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative flex-1 h-5 flex items-center touch-none rounded ${
              isReady ? 'cursor-pointer group' : 'cursor-not-allowed opacity-55'
            }`}
          >
            <div className="relative w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#559E2D] dark:bg-[#4ADE80] transition-[width] duration-75"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span
              aria-hidden="true"
              style={{ left: `${progressPercent}%` }}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white dark:bg-[#86EFAC] border-2 border-[#2E7D32] dark:border-[#14532D] shadow-xs"
            />
          </div>

          <span
            data-testid="sbt-audio-time"
            className="text-[11px] font-bold tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0"
          >
            {formatAudioTime(effectiveTime)} / {formatAudioTime(safeDuration)}
          </span>
        </div>

        {/* Speed Selector (0.75x · 1.0x · 1.25x) */}
        <div
          role="group"
          aria-label="Chọn tốc độ đọc audio SBT"
          className="inline-flex items-center p-0.5 rounded-lg bg-slate-200/75 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0"
        >
          {SBT_PLAYBACK_SPEEDS.map((speed) => {
            const active = playbackRate === speed;
            return (
              <button
                key={speed}
                type="button"
                aria-pressed={active}
                data-testid={`sbt-speed-${speed}`}
                onClick={() => setPlaybackRate(speed)}
                className={`px-2 py-1 rounded-md text-[11px] font-bold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#559E2D] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {speed}x
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
