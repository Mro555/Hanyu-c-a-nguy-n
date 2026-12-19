import { useEffect, useRef } from 'react';
import {
  Eye,
  EyeOff,
  Gauge,
  GraduationCap,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  Settings,
  Smartphone,
  Sun,
  X,
} from 'lucide-react';
import {
  PinyinDisplayMode,
  ReadingSettings,
  SlideViewMode,
  ThemeMode,
} from '../../types/lesson';

interface SettingsPopoverProps {
  open: boolean;
  settings: ReadingSettings;
  viewMode: SlideViewMode;
  themeMode: ThemeMode;
  isFullscreen: boolean;
  onUpdateSettings: (patch: Partial<ReadingSettings>) => void;
  onSetViewMode: (mode: SlideViewMode) => void;
  onSetThemeMode: (mode: ThemeMode) => void;
  onToggleFullscreen: () => void;
  onClose: () => void;
  anchorRef?: React.RefObject<HTMLElement | null>;
}

const PINYIN_OPTIONS: { key: PinyinDisplayMode; label: string }[] = [
  { key: 'all', label: 'Đủ Pinyin' },
  { key: 'vocab', label: 'Chỉ từ mới' },
  { key: 'none', label: 'Ẩn Pinyin' },
];

const SPEECH_RATES = [0.75, 1.0, 1.25];

export function SettingsPopover({
  open,
  settings,
  viewMode,
  themeMode,
  isFullscreen,
  onUpdateSettings,
  onSetViewMode,
  onSetThemeMode,
  onToggleFullscreen,
  onClose,
  anchorRef,
}: SettingsPopoverProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);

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

  if (!open) return null;

  const isDark = themeMode === 'dark';

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Cài đặt hiển thị và học tập"
      data-testid="settings-popover"
      className={`fixed sm:absolute right-2 sm:right-0 top-14 sm:top-full sm:mt-2 z-50 w-[min(360px,calc(100vw-16px))] rounded-2xl border shadow-2xl overflow-hidden transition-colors ${
        isDark
          ? 'bg-[#1E293B] border-[#334155] text-slate-100'
          : 'bg-white border-slate-200 text-slate-900'
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between px-4 py-3 border-b ${
          isDark
            ? 'bg-[#172030] border-[#334155]'
            : 'bg-[#F7FBF4] border-[#DCECD3]'
        }`}
      >
        <div className="flex items-center gap-2">
          <Settings
            className={`w-4 h-4 ${isDark ? 'text-[#8CC63F]' : 'text-[#2E7D32]'}`}
          />
          <h2 className="text-sm font-extrabold">Cài đặt bài giảng</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng bảng cài đặt"
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            isDark
              ? 'text-slate-300 hover:bg-slate-700 hover:text-white'
              : 'text-slate-500 hover:bg-slate-200/70 hover:text-slate-900'
          }`}
        >
          <span>Đóng</span>
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 6 Structured Setting Sections */}
      <div className="p-4 space-y-3.5 max-h-[calc(100dvh-110px)] overflow-y-auto slide-scroll">
        {/* 1. Hiển thị Pinyin */}
        <div className="space-y-1.5">
          <label
            className={`block text-xs font-bold ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            1. Hiển thị Pinyin
          </label>
          <div
            className={`grid grid-cols-3 gap-1 p-1 rounded-xl border ${
              isDark
                ? 'bg-[#0F172A] border-[#334155]'
                : 'bg-slate-100 border-slate-200'
            }`}
          >
            {PINYIN_OPTIONS.map((opt) => {
              const active = settings.pinyinMode === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdateSettings({ pinyinMode: opt.key })}
                  className={`px-2 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#559E2D] text-white shadow-2xs'
                      : isDark
                        ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Dịch tiếng Việt */}
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 ${
            isDark
              ? 'bg-[#0F172A]/70 border-[#334155]'
              : 'bg-slate-50/90 border-slate-200/90'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {settings.showTranslation ? (
              <Eye className={`w-4 h-4 shrink-0 ${isDark ? 'text-[#5EEAD4]' : 'text-[#0288D1]'}`} />
            ) : (
              <EyeOff className="w-4 h-4 shrink-0 text-slate-400" />
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold">2. Dịch tiếng Việt</p>
              <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {settings.showTranslation ? 'Đang hiện dịch Việt' : 'Đang ẩn dịch Việt'}
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.showTranslation}
            aria-label="Bật hoặc tắt Dịch Việt"
            onClick={() =>
              onUpdateSettings({ showTranslation: !settings.showTranslation })
            }
            className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
              settings.showTranslation
                ? 'bg-[#559E2D]'
                : isDark
                  ? 'bg-slate-600'
                  : 'bg-slate-300'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                settings.showTranslation ? 'translate-x-5.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        {/* 3. Tốc độ đọc (TTS) */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <Gauge className={`w-3.5 h-3.5 ${isDark ? 'text-amber-400' : 'text-[#FF8F00]'}`} />
            <label
              className={`text-xs font-bold ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              3. Tốc độ đọc (TTS)
            </label>
          </div>
          <div
            className={`grid grid-cols-3 gap-1 p-1 rounded-xl border ${
              isDark
                ? 'bg-[#0F172A] border-[#334155]'
                : 'bg-slate-100 border-slate-200'
            }`}
          >
            {SPEECH_RATES.map((rate) => {
              const active = settings.speechRate === rate;
              return (
                <button
                  key={rate}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdateSettings({ speechRate: rate })}
                  className={`px-2 py-1.5 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FF8F00] text-white shadow-2xs'
                      : isDark
                        ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {rate}x
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Chế độ Giáo viên */}
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 ${
            isDark
              ? 'bg-[#0F172A]/70 border-[#334155]'
              : 'bg-slate-50/90 border-slate-200/90'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <GraduationCap
              className={`w-4 h-4 shrink-0 ${
                settings.teacherMode
                  ? isDark
                    ? 'text-[#F87171]'
                    : 'text-[#D32F2F]'
                  : 'text-slate-400'
              }`}
            />
            <div className="min-w-0">
              <p className="text-xs font-bold">4. Chế độ Giáo viên</p>
              <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {settings.teacherMode ? 'Đang hiện sẵn đáp án đỏ' : 'Ẩn đáp án cho học sinh làm'}
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.teacherMode}
            aria-label="Bật hoặc tắt Chế độ Giáo viên"
            onClick={() =>
              onUpdateSettings({ teacherMode: !settings.teacherMode })
            }
            className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
              settings.teacherMode
                ? 'bg-[#D32F2F]'
                : isDark
                  ? 'bg-slate-600'
                  : 'bg-slate-300'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                settings.teacherMode ? 'translate-x-5.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        {/* 5. Tỷ lệ màn hình */}
        <div className="space-y-1.5">
          <label
            className={`block text-xs font-bold ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            5. Tỷ lệ màn hình
          </label>
          <div
            className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl border ${
              isDark
                ? 'bg-[#0F172A] border-[#334155]'
                : 'bg-slate-100 border-slate-200'
            }`}
          >
            <button
              type="button"
              data-testid="mode-toggle-desktop"
              aria-pressed={viewMode === 'desktop'}
              onClick={() => onSetViewMode('desktop')}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'desktop'
                  ? 'bg-[#559E2D] text-white shadow-2xs'
                  : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5 shrink-0" />
              <span>Máy tính (16:9)</span>
            </button>
            <button
              type="button"
              data-testid="mode-toggle-mobile"
              aria-pressed={viewMode === 'mobile'}
              onClick={() => onSetViewMode('mobile')}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'mobile'
                  ? 'bg-[#559E2D] text-white shadow-2xs'
                  : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span>Điện thoại (9:16)</span>
            </button>
          </div>
        </div>

        {/* 6. Giao diện Sáng / Tối */}
        <div className="space-y-1.5">
          <label
            className={`block text-xs font-bold ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            6. Giao diện Sáng / Tối
          </label>
          <div
            className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl border ${
              isDark
                ? 'bg-[#0F172A] border-[#334155]'
                : 'bg-slate-100 border-slate-200'
            }`}
          >
            <button
              type="button"
              data-testid="theme-toggle-light"
              aria-pressed={themeMode === 'light'}
              onClick={() => onSetThemeMode('light')}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                themeMode === 'light'
                  ? 'bg-[#559E2D] text-white shadow-2xs'
                  : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sun className="w-3.5 h-3.5 shrink-0" />
              <span>Chế độ Sáng</span>
            </button>
            <button
              type="button"
              data-testid="theme-toggle-dark"
              aria-pressed={themeMode === 'dark'}
              onClick={() => onSetThemeMode('dark')}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                themeMode === 'dark'
                  ? 'bg-[#559E2D] text-white shadow-2xs'
                  : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Moon className="w-3.5 h-3.5 shrink-0" />
              <span>Chế độ Tối</span>
            </button>
          </div>
        </div>

        {/* Optional Quick Fullscreen Toggle */}
        <div
          className={`pt-2 border-t ${
            isDark ? 'border-[#334155]' : 'border-slate-200'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onToggleFullscreen();
              onClose();
            }}
            className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              isDark
                ? 'bg-[#0F172A] hover:bg-slate-800 text-slate-100 border border-[#334155]'
                : 'bg-slate-900 hover:bg-slate-800 text-white'
            }`}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Thoát toàn màn hình</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Chế độ Toàn màn hình</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
