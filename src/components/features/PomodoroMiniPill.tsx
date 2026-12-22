import { createPortal } from 'react-dom';
import { Pause, Play, Volume2 } from 'lucide-react';
import { formatPomodoroTime, PomodoroPhase } from '../../utils/adminFocusEngine';

interface PomodoroMiniPillProps {
  visible: boolean;
  phase: PomodoroPhase;
  secondsLeft: number;
  isRunning: boolean;
  activeAmbientCount: number;
  isDark: boolean;
  onToggleRun: () => void;
  onOpenFocusPanel: () => void;
}

/**
 * Floating bottom-right mini Pomodoro countdown pill (Admin Pro #8).
 * Visible when Pomodoro is actively running and the Sound Center popover is closed.
 */
export function PomodoroMiniPill({
  visible,
  phase,
  secondsLeft,
  isRunning,
  activeAmbientCount,
  isDark,
  onToggleRun,
  onOpenFocusPanel,
}: PomodoroMiniPillProps) {
  if (!visible || typeof document === 'undefined') return null;

  const isFocus = phase === 'focus';

  return createPortal(
    <div
      data-testid="pomodoro-mini-pill"
      role="status"
      aria-live="off"
      className={`fixed bottom-4 right-4 z-[45] inline-flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-2xl border shadow-xl backdrop-blur-md transition-all ${
        isDark
          ? 'bg-[#0F172A]/92 border-amber-500/45 text-slate-100 shadow-black/45'
          : 'bg-white/95 border-amber-400/75 text-slate-900 shadow-slate-900/15'
      }`}
    >
      <button
        type="button"
        data-testid="pomodoro-mini-pill-open"
        onClick={onOpenFocusPanel}
        title="Bấm để mở Phòng tập trung Pomodoro & Bộ trộn tiếng ồn trắng"
        className="inline-flex items-center gap-2 cursor-pointer text-left"
      >
        <span className="text-sm leading-none" aria-hidden="true">
          {isFocus ? '🍅' : '☕'}
        </span>
        <div className="flex flex-col">
          <span
            data-testid="pomodoro-mini-pill-time"
            className="text-sm font-black tabular-nums leading-none tracking-tight"
          >
            {formatPomodoroTime(secondsLeft)}
          </span>
          <span
            className={`text-[10px] font-bold leading-tight mt-0.5 ${
              isFocus
                ? isDark
                  ? 'text-amber-300'
                  : 'text-amber-700'
                : isDark
                  ? 'text-emerald-300'
                  : 'text-emerald-700'
            }`}
          >
            {isFocus ? 'Đang tập trung' : 'Giờ nghỉ ngắn'}
          </span>
        </div>

        {activeAmbientCount > 0 && (
          <span
            title={`${activeAmbientCount} kênh tiếng ồn trắng đang bật`}
            className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
              isDark
                ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-700/60'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            }`}
          >
            <Volume2 className="w-2.5 h-2.5" />
            {activeAmbientCount}
          </span>
        )}
      </button>

      <button
        type="button"
        data-testid="pomodoro-mini-pill-toggle"
        onClick={(e) => {
          e.stopPropagation();
          onToggleRun();
        }}
        aria-label={isRunning ? 'Tạm dừng Pomodoro' : 'Tiếp tục Pomodoro'}
        title={isRunning ? 'Tạm dừng' : 'Tiếp tục'}
        className={`w-7 h-7 rounded-xl inline-flex items-center justify-center transition-colors cursor-pointer ${
          isFocus
            ? 'bg-amber-500 hover:bg-amber-600 text-white'
            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
        }`}
      >
        {isRunning ? (
          <Pause className="w-3.5 h-3.5 fill-current" />
        ) : (
          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
        )}
      </button>
    </div>,
    document.body
  );
}
