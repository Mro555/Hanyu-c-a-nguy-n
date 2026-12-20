import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
  Sparkles,
  Sun,
  Type,
  X,
} from 'lucide-react';
import {
  PinyinDisplayMode,
  ReadingSettings,
  SlideFontSize,
  SlideViewMode,
  ThemeMode,
} from '../../types/lesson';
import {
  computeStaggerDelayMs,
  SPRING_PRESETS,
} from '../../utils/liquidPhysics';
import { MorphingTabIndicator } from '../shared/MorphingTabIndicator';

interface SettingsPopoverProps {
  open: boolean;
  settings: ReadingSettings;
  viewMode: SlideViewMode;
  themeMode: ThemeMode;
  slideFontSize: SlideFontSize;
  prismCursorEnabled: boolean;
  isFullscreen: boolean;
  onUpdateSettings: (patch: Partial<ReadingSettings>) => void;
  onSetViewMode: (mode: SlideViewMode) => void;
  onSetThemeMode: (mode: ThemeMode) => void;
  onSetSlideFontSize: (size: SlideFontSize) => void;
  onTogglePrismCursor: () => void;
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

const FONT_SIZE_OPTIONS: { key: SlideFontSize; label: string }[] = [
  { key: 'small', label: 'Nhỏ' },
  { key: 'medium', label: 'Vừa' },
  { key: 'large', label: 'To' },
];

const TOTAL_SETTING_ROWS = 9;

function rowMotionProps(index: number) {
  const delaySec = computeStaggerDelayMs(index, 30, 260, TOTAL_SETTING_ROWS) / 1000;
  return {
    initial: { opacity: 0, y: 16, scale: 0.985 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: 'spring' as const,
        stiffness: SPRING_PRESETS.panelItemOpen.stiffness,
        damping: SPRING_PRESETS.panelItemOpen.damping,
        mass: SPRING_PRESETS.panelItemOpen.mass,
        delay: delaySec,
      },
    },
    exit: {
      opacity: 0,
      y: 8,
      transition: {
        type: 'spring' as const,
        stiffness: SPRING_PRESETS.panelItemClose.stiffness,
        damping: SPRING_PRESETS.panelItemClose.damping,
        mass: SPRING_PRESETS.panelItemClose.mass,
      },
    },
  };
}

export function SettingsPopover({
  open,
  settings,
  viewMode,
  themeMode,
  slideFontSize,
  prismCursorEnabled,
  isFullscreen,
  onUpdateSettings,
  onSetViewMode,
  onSetThemeMode,
  onSetSlideFontSize,
  onTogglePrismCursor,
  onToggleFullscreen,
  onClose,
  anchorRef,
}: SettingsPopoverProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const pinyinGroupRef = useRef<HTMLDivElement | null>(null);
  const rateGroupRef = useRef<HTMLDivElement | null>(null);
  const aspectGroupRef = useRef<HTMLDivElement | null>(null);
  const themeGroupRef = useRef<HTMLDivElement | null>(null);
  const fontSizeGroupRef = useRef<HTMLDivElement | null>(null);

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

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="settings-popover"
          ref={panelRef}
          role="dialog"
          aria-label="Cài đặt hiển thị và học tập"
          data-testid="settings-popover"
          initial={{ opacity: 0, scale: 0.97, y: -12 }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
            transition: {
              type: 'spring',
              stiffness: SPRING_PRESETS.panelOpen.stiffness,
              damping: SPRING_PRESETS.panelOpen.damping,
              mass: SPRING_PRESETS.panelOpen.mass,
            },
          }}
          exit={{
            opacity: 0,
            scale: 0.96,
            y: -8,
            transition: {
              type: 'spring',
              stiffness: SPRING_PRESETS.panelClose.stiffness,
              damping: SPRING_PRESETS.panelClose.damping,
              mass: SPRING_PRESETS.panelClose.mass,
            },
          }}
          style={{ willChange: 'transform, opacity' }}
          className={`ios-glass fixed sm:absolute right-2 sm:right-0 top-14 sm:top-full sm:mt-2 z-50 w-[min(360px,calc(100vw-16px))] rounded-2xl border shadow-2xl overflow-hidden origin-top-right ${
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

          {/* 6 Structured Setting Sections + Fullscreen Row (Staggered Spring Cascade) */}
          <div className="p-4 space-y-3.5 max-h-[calc(100dvh-110px)] overflow-y-auto slide-scroll">
            {/* 1. Hiển thị Pinyin — Morphing Segmented Control */}
            <motion.div {...rowMotionProps(0)} className="space-y-1.5">
              <label
                className={`block text-xs font-bold ${
                  isDark ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                1. Hiển thị Pinyin
              </label>
              <div
                ref={pinyinGroupRef}
                className={`relative grid grid-cols-3 p-1 rounded-xl border ${
                  isDark
                    ? 'bg-[#0F172A]/85 border-[#334155]'
                    : 'bg-slate-100/90 border-slate-200'
                }`}
              >
                <MorphingTabIndicator
                  containerRef={pinyinGroupRef}
                  activeKey={settings.pinyinMode}
                  className="bg-[#559E2D]"
                />
                {PINYIN_OPTIONS.map((opt) => {
                  const active = settings.pinyinMode === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      aria-pressed={active}
                      data-tab-active={active ? 'true' : 'false'}
                      onClick={() => onUpdateSettings({ pinyinMode: opt.key })}
                      className={`ios-no-press relative z-10 px-2 py-1.5 rounded-lg text-xs font-bold transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                        active
                          ? 'text-white'
                          : isDark
                            ? 'text-slate-300 hover:text-white'
                            : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* 2. Dịch tiếng Việt — Liquid Acrylic Toggle Switch */}
            <motion.div
              {...rowMotionProps(1)}
              className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 ${
                isDark
                  ? 'bg-[#0F172A]/70 border-[#334155]'
                  : 'bg-slate-50/85 border-slate-200/90'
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
                className="ios-switch"
              >
                <span className="ios-switch-thumb" />
              </button>
            </motion.div>

            {/* 3. Tốc độ đọc (TTS) — Morphing Segmented Control */}
            <motion.div {...rowMotionProps(2)} className="space-y-1.5">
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
                ref={rateGroupRef}
                className={`relative grid grid-cols-3 p-1 rounded-xl border ${
                  isDark
                    ? 'bg-[#0F172A]/85 border-[#334155]'
                    : 'bg-slate-100/90 border-slate-200'
                }`}
              >
                <MorphingTabIndicator
                  containerRef={rateGroupRef}
                  activeKey={settings.speechRate}
                  className="bg-[#FF8F00]"
                />
                {SPEECH_RATES.map((rate) => {
                  const active = settings.speechRate === rate;
                  return (
                    <button
                      key={rate}
                      type="button"
                      aria-pressed={active}
                      data-tab-active={active ? 'true' : 'false'}
                      onClick={() => onUpdateSettings({ speechRate: rate })}
                      className={`ios-no-press relative z-10 px-2 py-1.5 rounded-lg text-xs font-bold tabular-nums transition-colors duration-200 cursor-pointer ${
                        active
                          ? 'text-white'
                          : isDark
                            ? 'text-slate-300 hover:text-white'
                            : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {rate}x
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* 4. Chế độ Giáo viên — Liquid Acrylic Toggle Switch */}
            <motion.div
              {...rowMotionProps(3)}
              className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 ${
                isDark
                  ? 'bg-[#0F172A]/70 border-[#334155]'
                  : 'bg-slate-50/85 border-slate-200/90'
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
                className="ios-switch"
              >
                <span className="ios-switch-thumb" />
              </button>
            </motion.div>

            {/* 5. Tỷ lệ màn hình — Morphing Segmented Control */}
            <motion.div {...rowMotionProps(4)} className="space-y-1.5">
              <label
                className={`block text-xs font-bold ${
                  isDark ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                5. Tỷ lệ màn hình
              </label>
              <div
                ref={aspectGroupRef}
                className={`relative grid grid-cols-2 p-1 rounded-xl border ${
                  isDark
                    ? 'bg-[#0F172A]/85 border-[#334155]'
                    : 'bg-slate-100/90 border-slate-200'
                }`}
              >
                <MorphingTabIndicator
                  containerRef={aspectGroupRef}
                  activeKey={viewMode}
                  className="bg-[#559E2D]"
                />
                <button
                  type="button"
                  data-testid="mode-toggle-desktop"
                  aria-pressed={viewMode === 'desktop'}
                  data-tab-active={viewMode === 'desktop' ? 'true' : 'false'}
                  onClick={() => onSetViewMode('desktop')}
                  className={`ios-no-press relative z-10 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-bold transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                    viewMode === 'desktop'
                      ? 'text-white'
                      : isDark
                        ? 'text-slate-300 hover:text-white'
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
                  data-tab-active={viewMode === 'mobile' ? 'true' : 'false'}
                  onClick={() => onSetViewMode('mobile')}
                  className={`ios-no-press relative z-10 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-bold transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                    viewMode === 'mobile'
                      ? 'text-white'
                      : isDark
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5 shrink-0" />
                  <span>Điện thoại (9:16)</span>
                </button>
              </div>
            </motion.div>

            {/* 6. Giao diện Sáng / Tối — Morphing Segmented Control */}
            <motion.div {...rowMotionProps(5)} className="space-y-1.5">
              <label
                className={`block text-xs font-bold ${
                  isDark ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                6. Giao diện Sáng / Tối
              </label>
              <div
                ref={themeGroupRef}
                className={`relative grid grid-cols-2 p-1 rounded-xl border ${
                  isDark
                    ? 'bg-[#0F172A]/85 border-[#334155]'
                    : 'bg-slate-100/90 border-slate-200'
                }`}
              >
                <MorphingTabIndicator
                  containerRef={themeGroupRef}
                  activeKey={themeMode}
                  className="bg-[#559E2D]"
                />
                <button
                  type="button"
                  data-testid="theme-toggle-light"
                  aria-pressed={themeMode === 'light'}
                  data-tab-active={themeMode === 'light' ? 'true' : 'false'}
                  onClick={() => onSetThemeMode('light')}
                  className={`ios-no-press relative z-10 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-bold transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                    themeMode === 'light'
                      ? 'text-white'
                      : isDark
                        ? 'text-slate-300 hover:text-white'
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
                  data-tab-active={themeMode === 'dark' ? 'true' : 'false'}
                  onClick={() => onSetThemeMode('dark')}
                  className={`ios-no-press relative z-10 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-bold transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                    themeMode === 'dark'
                      ? 'text-white'
                      : isDark
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 shrink-0" />
                  <span>Chế độ Tối</span>
                </button>
              </div>
            </motion.div>

            {/* 7. Cỡ chữ slide — Morphing Segmented Control */}
            <motion.div {...rowMotionProps(6)} className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Type className={`w-3.5 h-3.5 ${isDark ? 'text-[#86EFAC]' : 'text-[#2E7D32]'}`} />
                <label
                  className={`text-xs font-bold ${
                    isDark ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  7. Cỡ chữ slide
                </label>
              </div>
              <div
                ref={fontSizeGroupRef}
                data-testid="slide-font-size-control"
                className={`relative grid grid-cols-3 p-1 rounded-xl border ${
                  isDark
                    ? 'bg-[#0F172A]/85 border-[#334155]'
                    : 'bg-slate-100/90 border-slate-200'
                }`}
              >
                <MorphingTabIndicator
                  containerRef={fontSizeGroupRef}
                  activeKey={slideFontSize}
                  className="bg-[#559E2D]"
                />
                {FONT_SIZE_OPTIONS.map((opt) => {
                  const active = slideFontSize === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      data-testid={`font-size-${opt.key}`}
                      aria-pressed={active}
                      data-tab-active={active ? 'true' : 'false'}
                      onClick={() => onSetSlideFontSize(opt.key)}
                      className={`ios-no-press relative z-10 px-2 py-1.5 rounded-lg text-xs font-bold transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                        active
                          ? 'text-white'
                          : isDark
                            ? 'text-slate-300 hover:text-white'
                            : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* 8. Con trỏ lăng kính — Liquid Acrylic Toggle Switch */}
            <motion.div
              {...rowMotionProps(7)}
              className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 ${
                isDark
                  ? 'bg-[#0F172A]/70 border-[#334155]'
                  : 'bg-slate-50/85 border-slate-200/90'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles
                  className={`w-4 h-4 shrink-0 ${
                    prismCursorEnabled
                      ? isDark
                        ? 'text-cyan-300'
                        : 'text-[#0288D1]'
                      : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold">8. Con trỏ lăng kính</p>
                  <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {prismCursorEnabled
                      ? 'Đang bật thấu kính thủy tinh lỏng'
                      : 'Đang dùng con trỏ chuột mặc định'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                data-testid="prism-cursor-toggle"
                aria-checked={prismCursorEnabled}
                aria-label="Bật hoặc tắt Con trỏ lăng kính"
                onClick={onTogglePrismCursor}
                className="ios-switch"
              >
                <span className="ios-switch-thumb" />
              </button>
            </motion.div>

            {/* Optional Quick Fullscreen Toggle */}
            <motion.div
              {...rowMotionProps(8)}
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
                className={`oppo-water-btn w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  isDark ? 'text-slate-100' : 'text-slate-900'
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
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
