import {
  Eye,
  EyeOff,
  Headphones,
  Pause,
  Play,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import {
  AI_LISTENING_SPEEDS,
  AiListeningSpeed,
  AiPlaybackState,
} from '../../utils/aiListeningPlayer';

interface AiListeningPlayerBarProps {
  lessonId: number;
  totalQuestions: number;
  playbackState: AiPlaybackState;
  speed: AiListeningSpeed;
  showScripts: boolean;
  isSpeechSupported: boolean;
  isMobileMode?: boolean;
  onPlayAll: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onSpeedChange: (speed: AiListeningSpeed) => void;
  onToggleScripts: () => void;
}

export function AiListeningPlayerBar({
  lessonId,
  totalQuestions,
  playbackState,
  speed,
  showScripts,
  isSpeechSupported,
  isMobileMode = false,
  onPlayAll,
  onPause,
  onResume,
  onStop,
  onSpeedChange,
  onToggleScripts,
}: AiListeningPlayerBarProps) {
  const isPlaying = playbackState.status === 'playing';
  const isPaused = playbackState.status === 'paused';
  const isActive = isPlaying || isPaused;

  const progressPercent =
    playbackState.totalSegments > 0
      ? Math.min(
          100,
          Math.round(
            ((playbackState.currentSegmentIndex + (isPlaying ? 0.5 : 0)) /
              playbackState.totalSegments) *
              100
          )
        )
      : 0;

  const statusLabel = !isSpeechSupported
    ? 'Trình duyệt chưa hỗ trợ giọng AI'
    : isPlaying && playbackState.activeQuestionIndex !== null
      ? `Đang đọc Câu ${playbackState.activeQuestionIndex + 1}/${totalQuestions}`
      : isPaused && playbackState.activeQuestionIndex !== null
        ? `Tạm dừng · Câu ${playbackState.activeQuestionIndex + 1}/${totalQuestions}`
        : `Sẵn sàng · ${totalQuestions} câu nghe AI`;

  const handlePrimaryClick = () => {
    if (isPlaying) {
      onPause();
    } else if (isPaused) {
      onResume();
    } else {
      onPlayAll();
    }
  };

  return (
    <div
      data-testid="ai-listening-player"
      data-playback-status={playbackState.status}
      data-no-slide-scale="true"
      className="relative overflow-hidden rounded-2xl border border-[#8CC63F]/55 dark:border-[#4ADE80]/30 bg-white/80 dark:bg-[#172430]/85 backdrop-blur-md shadow-[0_8px_24px_-12px_rgba(46,125,50,0.22)] px-3.5 py-3 shrink-0"
    >
      {/* Subtle liquid-glass sheen highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 dark:via-emerald-300/35 to-transparent"
      />

      {/* Row 1: Title + Voice Status Badge */}
      <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-gradient-to-br from-[#559E2D] to-[#2E7D32] text-white shadow-xs shrink-0">
            <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-cn text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100">
                AI 听力播放器
              </span>
              <span className="text-[11px] font-bold text-[#2E7D32] dark:text-[#86EFAC] whitespace-nowrap">
                · HSK 4 Bài {lessonId} (zh-CN)
              </span>
            </div>
          </div>
        </div>

        <span
          data-testid="ai-listening-status"
          className={`inline-flex items-center gap-1.5 text-[11px] font-bold rounded-full px-2.5 py-0.5 border whitespace-nowrap shrink-0 ${
            isPlaying
              ? 'bg-[#E8F5E9] border-[#559E2D]/60 text-[#1B5E20] dark:bg-[#163827] dark:border-[#4ADE80]/50 dark:text-[#86EFAC]'
              : isPaused
                ? 'bg-[#FFF8E1] border-[#F59E0B]/55 text-[#B45309] dark:bg-[#2F2513] dark:border-[#FBBF24]/45 dark:text-[#FCD34D]'
                : 'bg-slate-100/90 border-slate-200 text-slate-600 dark:bg-slate-800/80 dark:border-slate-700 dark:text-slate-300'
          }`}
        >
          {isPlaying ? (
            <Volume2 className="w-3.5 h-3.5 animate-pulse shrink-0" aria-hidden="true" />
          ) : (
            <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
          )}
          <span className="tabular-nums">{statusLabel}</span>
        </span>
      </div>

      {/* Row 2: Playback Controls + Speed Selector + Script Toggle */}
      <div
        className={`flex items-center justify-between gap-2 ${
          isMobileMode ? 'flex-wrap' : 'flex-wrap sm:flex-nowrap'
        }`}
      >
        {/* Play All / Pause / Stop */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={!isSpeechSupported}
            onClick={handlePrimaryClick}
            data-testid="ai-play-all-btn"
            aria-label={
              isPlaying
                ? 'Tạm dừng phần nghe AI'
                : isPaused
                  ? 'Tiếp tục phát phần nghe AI'
                  : 'Phát toàn bộ phần nghe AI'
            }
            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-xl text-xs font-extrabold text-white shadow-xs transition-all active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap ${
              isPlaying
                ? 'bg-[#D97706] hover:bg-[#B45309]'
                : 'bg-[#559E2D] hover:bg-[#2E7D32]'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current shrink-0" />
                <span>Tạm dừng</span>
              </>
            ) : isPaused ? (
              <>
                <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                <span>Tiếp tục</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                <span>Phát toàn bộ</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={!isActive}
            onClick={onStop}
            data-testid="ai-stop-btn"
            aria-label="Dừng phát phần nghe AI"
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#D32F2F] hover:text-[#D32F2F] dark:hover:text-[#F87171] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <Square className="w-3 h-3 fill-current shrink-0" />
            <span>Dừng</span>
          </button>
        </div>

        {/* Speed Selector (0.8x Chậm · 1.0x Chuẩn · 1.2x Nhanh) */}
        <div
          role="group"
          aria-label="Chọn tốc độ đọc AI"
          className="inline-flex items-center p-0.5 rounded-xl bg-slate-200/75 dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700 shrink-0"
        >
          {AI_LISTENING_SPEEDS.map((opt) => {
            const active = speed === opt.rate;
            return (
              <button
                key={opt.rate}
                type="button"
                aria-pressed={active}
                data-testid={`ai-speed-${opt.rate}`}
                onClick={() => onSpeedChange(opt.rate)}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  active
                    ? 'bg-[#559E2D] text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.shortLabel}
                {!isMobileMode && (
                  <span className="ml-1 opacity-85 font-semibold">{opt.label}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Toggle Transcript (Hiện / Ẩn lời thoại 听力原文) */}
        <button
          type="button"
          aria-pressed={showScripts}
          data-testid="ai-script-toggle-btn"
          onClick={onToggleScripts}
          className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            showScripts
              ? 'bg-[#FFF8E1] border-[#F59E0B]/60 text-[#B45309] dark:bg-[#2F2513] dark:border-[#FBBF24]/45 dark:text-[#FCD34D]'
              : 'bg-white/90 border-slate-200 text-slate-700 hover:border-[#559E2D] dark:bg-slate-800/90 dark:border-slate-700 dark:text-slate-200'
          }`}
        >
          {showScripts ? (
            <EyeOff className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <Eye className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>
            {showScripts ? 'Ẩn lời thoại (听力原文)' : 'Hiện lời thoại (听力原文)'}
          </span>
        </button>
      </div>

      {/* Subtle Live Progress Bar while active */}
      {isActive && (
        <div
          aria-hidden="true"
          className="mt-2.5 h-1 w-full rounded-full bg-slate-200/80 dark:bg-slate-700/80 overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#559E2D] to-[#8CC63F] transition-[width] duration-300"
            style={{ width: `${Math.max(8, progressPercent)}%` }}
          />
        </div>
      )}
    </div>
  );
}
