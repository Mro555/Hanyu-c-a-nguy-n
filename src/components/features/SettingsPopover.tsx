import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BatteryCharging,
  Check,
  Crown,
  Eye,
  EyeOff,
  Gauge,
  GraduationCap,
  Monitor,
  Moon,
  Settings,
  Smartphone,
  Sparkles,
  Sun,
  Type,
  Vibrate,
  Volume2,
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
  ADMIN_VIP_THEME_OPTIONS,
  AdminVipThemeConfig,
  AdminVipThemeId,
} from '../../utils/adminVipTheme';
import {
  PRISM_CURSOR_MODE_OPTIONS,
  PrismCursorMode,
} from '../../utils/prismCursorMode';
import {
  TOUCH_EFFECT_OPTIONS,
  TouchEffectMode,
} from '../../utils/touchEffects';
import {
  computeStaggerDelayMs,
  SPRING_PRESETS,
} from '../../utils/liquidPhysics';
import { SLIDE_FONT_SCALE_MAP } from '../../utils/layoutMode';
import {
  LIQUID_MODAL_CLOSE_DURATION_S,
  LIQUID_MODAL_CLOSE_EASE,
  LIQUID_MODAL_OPEN_DURATION_S,
  LIQUID_MODAL_OPEN_EASE,
} from '../../utils/uiBatch3Motion';
import { useLiquidModalOrigin } from '../../hooks/useLiquidModalOrigin';
import { MorphingTabIndicator } from '../shared/MorphingTabIndicator';
import { PwaInstallSettingsSection } from '../shared/PwaStatusAndInstall';

interface SettingsPopoverProps {
  open: boolean;
  settings: ReadingSettings;
  viewMode: SlideViewMode;
  themeMode: ThemeMode;
  slideFontSize: SlideFontSize;
  prismCursorMode: PrismCursorMode;
  touchEffectMode: TouchEffectMode;
  hapticEnabled: boolean;
  card3dFxEnabled: boolean;
  smoothMode: boolean;
  autoPronounce: boolean;
  isAdmin?: boolean;
  vipThemeConfig?: AdminVipThemeConfig;
  onSelectVipTheme?: (themeId: AdminVipThemeId) => void;
  onToggleHomeAmbientBg?: () => void;
  onToggleVipCelebration?: () => void;
  onUpdateSettings: (patch: Partial<ReadingSettings>) => void;
  onSetAutoPronounce: (enabled: boolean) => void;
  onSetViewMode: (mode: SlideViewMode) => void;
  onSetThemeMode: (mode: ThemeMode, event?: React.MouseEvent<HTMLElement>) => void;
  onSetSlideFontSize: (size: SlideFontSize) => void;
  onSetPrismCursorMode: (mode: PrismCursorMode) => void;
  onSetTouchEffectMode: (mode: TouchEffectMode) => void;
  onSetHapticEnabled: (enabled: boolean) => void;
  onSetCard3dFxEnabled: (enabled: boolean) => void;
  onSetSmoothMode: (enabled: boolean) => void;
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

const TOTAL_SETTING_ROWS = 13;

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
      transition: {
        duration: 0.1,
        ease: 'easeIn' as const,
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
  prismCursorMode,
  touchEffectMode,
  hapticEnabled,
  card3dFxEnabled,
  smoothMode,
  autoPronounce,
  isAdmin = false,
  vipThemeConfig,
  onSelectVipTheme,
  onToggleHomeAmbientBg,
  onToggleVipCelebration,
  onUpdateSettings,
  onSetAutoPronounce,
  onSetViewMode,
  onSetThemeMode,
  onSetSlideFontSize,
  onSetPrismCursorMode,
  onSetTouchEffectMode,
  onSetHapticEnabled,
  onSetCard3dFxEnabled,
  onSetSmoothMode,
  onClose,
  anchorRef,
}: SettingsPopoverProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const pinyinGroupRef = useRef<HTMLDivElement | null>(null);
  const rateGroupRef = useRef<HTMLDivElement | null>(null);
  const aspectGroupRef = useRef<HTMLDivElement | null>(null);
  const themeGroupRef = useRef<HTMLDivElement | null>(null);
  const fontSizeGroupRef = useRef<HTMLDivElement | null>(null);
  const prismModeGroupRef = useRef<HTMLDivElement | null>(null);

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
          key="settings-popover-backdrop"
          aria-hidden="true"
          data-testid="settings-popover-backdrop"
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
          key="settings-popover"
          ref={panelRef}
          role="dialog"
          aria-label="Cài đặt hiển thị và học tập"
          data-testid="settings-popover"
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
          className={`ios-glass fixed sm:absolute right-2 sm:right-0 top-14 sm:top-full sm:mt-2 z-50 w-[min(360px,calc(100vw-16px))] rounded-2xl border shadow-2xl overflow-hidden ${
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

            {/* 🔊 Auto phát âm — Liquid Acrylic Toggle Switch */}
            <motion.div
              {...rowMotionProps(3)}
              className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 ${
                isDark
                  ? 'bg-[#0F172A]/70 border-[#334155]'
                  : 'bg-slate-50/85 border-slate-200/90'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Volume2
                  className={`w-4 h-4 shrink-0 ${
                    autoPronounce
                      ? isDark
                        ? 'text-emerald-400'
                        : 'text-emerald-600'
                      : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold">🔊 Auto phát âm</p>
                  <p className={`text-[11px] leading-snug ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {autoPronounce
                      ? 'Tự đọc khi chọn từ, mở thẻ Từ mới & lật Flashcard'
                      : 'Tắt · Chỉ đọc thủ công khi bấm biểu tượng loa 🔊'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                data-testid="settings-auto-pronounce-switch"
                aria-checked={autoPronounce}
                aria-label="Bật hoặc tắt Auto phát âm"
                onClick={() => onSetAutoPronounce(!autoPronounce)}
                className="ios-switch shrink-0"
              >
                <span className="ios-switch-thumb" />
              </button>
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
                  onClick={(e) => onSetThemeMode('light', e)}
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
                  onClick={(e) => onSetThemeMode('dark', e)}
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

              {/* Live Mini Preview for Nhỏ (0.85x) / Vừa (1x) / To (1.25x) */}
              <div
                data-testid="slide-font-size-preview"
                data-preview-scale={String(SLIDE_FONT_SCALE_MAP[slideFontSize])}
                style={
                  {
                    '--slide-font-scale': String(SLIDE_FONT_SCALE_MAP[slideFontSize]),
                  } as React.CSSProperties
                }
                className={`rounded-xl border px-3 py-2 flex items-baseline justify-center gap-1.5 flex-wrap text-center transition-colors ${
                  isDark
                    ? 'bg-[#0F172A]/65 border-[#334155]/90 text-slate-100'
                    : 'bg-emerald-50/60 border-emerald-200/80 text-slate-800'
                }`}
              >
                <span
                  data-testid="slide-font-preview-hanzi"
                  style={{ fontSize: 'calc(1.125rem * var(--slide-font-scale, 1))' }}
                  className="font-cn font-extrabold leading-snug transition-[font-size] duration-200"
                >
                  你好
                </span>
                <span
                  aria-hidden="true"
                  className="text-slate-400 text-xs select-none"
                >
                  ·
                </span>
                <span
                  style={{ fontSize: 'calc(0.8125rem * var(--slide-font-scale, 1))' }}
                  className={`font-semibold leading-snug transition-[font-size] duration-200 ${
                    isDark ? 'text-emerald-300' : 'text-[#2E7D32]'
                  }`}
                >
                  nǐ hǎo
                </span>
                <span
                  aria-hidden="true"
                  className="text-slate-400 text-xs select-none"
                >
                  ·
                </span>
                <span
                  style={{ fontSize: 'calc(0.8125rem * var(--slide-font-scale, 1))' }}
                  className={`font-medium leading-snug transition-[font-size] duration-200 ${
                    isDark ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  Xin chào
                </span>
              </div>
            </motion.div>

            {/* 8. Chế độ lăng kính — 3-Mode Morphing Segmented Control (Tắt / Viên kính lỏng / 🌈 Dòng chảy Lăng kính) */}
            <motion.div
              {...rowMotionProps(7)}
              className={`rounded-xl border px-3 py-2.5 space-y-2 ${
                isDark
                  ? 'bg-[#0F172A]/70 border-[#334155]'
                  : 'bg-slate-50/85 border-slate-200/90'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles
                  className={`w-4 h-4 shrink-0 ${
                    prismCursorMode === 'fluid'
                      ? isDark
                        ? 'text-fuchsia-300'
                        : 'text-violet-600'
                      : prismCursorMode === 'lens'
                        ? isDark
                          ? 'text-cyan-300'
                          : 'text-[#0288D1]'
                        : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold">8. Chế độ lăng kính</p>
                  <p
                    className={`text-[11px] truncate ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {
                      PRISM_CURSOR_MODE_OPTIONS.find(
                        (opt) => opt.key === prismCursorMode
                      )?.description
                    }
                  </p>
                </div>
              </div>

              <div
                ref={prismModeGroupRef}
                role="group"
                aria-label="Chọn kiểu hiệu ứng con trỏ lăng kính"
                data-testid="prism-cursor-mode-group"
                className={`relative grid grid-cols-[0.65fr_1.15fr_1.2fr] p-1 rounded-xl border ${
                  isDark
                    ? 'bg-[#0B1220]/90 border-[#334155]'
                    : 'bg-slate-200/65 border-slate-200'
                }`}
              >
                <MorphingTabIndicator
                  containerRef={prismModeGroupRef}
                  activeKey={prismCursorMode}
                  className={
                    prismCursorMode === 'fluid'
                      ? 'bg-gradient-to-r from-cyan-500 via-violet-500 to-fuchsia-500'
                      : prismCursorMode === 'lens'
                        ? 'bg-[#0288D1]'
                        : 'bg-slate-600'
                  }
                />
                {PRISM_CURSOR_MODE_OPTIONS.map((opt) => {
                  const active = prismCursorMode === opt.key;
                  const buttonLabel =
                    opt.key === 'lens'
                      ? 'Viên kính lỏng'
                      : opt.key === 'fluid'
                        ? '🌈 Dòng chảy'
                        : 'Tắt';
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      title={opt.fullLabel}
                      aria-label={opt.fullLabel}
                      aria-pressed={active}
                      data-testid={`prism-cursor-mode-${opt.key}`}
                      data-tab-active={active ? 'true' : 'false'}
                      onClick={() => onSetPrismCursorMode(opt.key)}
                      className={`ios-no-press relative z-10 px-1.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors duration-200 cursor-pointer whitespace-nowrap truncate ${
                        active
                          ? 'text-white'
                          : isDark
                            ? 'text-slate-300 hover:text-white'
                            : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {buttonLabel}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* 9. ✨ Hiệu ứng điểm chạm — 4-Mode Selector (💧 Giọt nước | 🌸 Cánh hoa đào | 🖋️ Mực thủy mặc | Tắt) */}
            <motion.div
              {...rowMotionProps(8)}
              data-testid="touch-fx-settings-section"
              className={`rounded-xl border px-3 py-2.5 space-y-2 ${
                isDark
                  ? 'bg-[#0F172A]/70 border-[#334155]'
                  : 'bg-slate-50/85 border-slate-200/90'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles
                  className={`w-4 h-4 shrink-0 ${
                    touchEffectMode === 'sakura'
                      ? 'text-pink-400'
                      : touchEffectMode === 'ink'
                        ? isDark
                          ? 'text-emerald-300'
                          : 'text-slate-700'
                        : touchEffectMode === 'water'
                          ? isDark
                            ? 'text-cyan-300'
                            : 'text-[#0288D1]'
                          : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold">9. ✨ Hiệu ứng điểm chạm</p>
                  <p
                    className={`text-[11px] truncate ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {
                      TOUCH_EFFECT_OPTIONS.find((opt) => opt.key === touchEffectMode)
                        ?.description
                    }
                  </p>
                </div>
              </div>

              <div
                role="group"
                aria-label="Chọn hiệu ứng điểm chạm"
                data-testid="touch-fx-mode-group"
                className="grid grid-cols-2 gap-1.5"
              >
                {TOUCH_EFFECT_OPTIONS.map((opt) => {
                  const active = touchEffectMode === opt.key;
                  const activeClasses =
                    opt.key === 'sakura'
                      ? 'bg-gradient-to-r from-pink-500 to-rose-400 text-white border-pink-400/70 shadow-sm'
                      : opt.key === 'ink'
                        ? isDark
                          ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-400/60 shadow-sm'
                          : 'bg-gradient-to-r from-slate-800 to-slate-700 text-white border-slate-700 shadow-sm'
                        : opt.key === 'water'
                          ? 'bg-gradient-to-r from-sky-500 to-cyan-500 text-white border-sky-400/70 shadow-sm'
                          : 'bg-slate-600 text-white border-slate-500 shadow-sm';
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      aria-pressed={active}
                      data-testid={`touch-fx-mode-${opt.key}`}
                      onClick={() => onSetTouchEffectMode(opt.key)}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] font-bold transition-all duration-150 cursor-pointer whitespace-nowrap truncate ${
                        active
                          ? activeClasses
                          : isDark
                            ? 'bg-[#0B1220]/80 border-[#334155] text-slate-300 hover:text-white hover:border-slate-500'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* 10. 📳 Rung phản hồi (Haptic) — Micro-Haptic Feedback Toggle */}
            <motion.div
              {...rowMotionProps(9)}
              data-testid="haptic-settings-section"
              className={`rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2.5 ${
                isDark
                  ? 'bg-[#0F172A]/70 border-[#334155]'
                  : 'bg-slate-50/85 border-slate-200/90'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Vibrate
                  className={`w-4 h-4 shrink-0 ${
                    hapticEnabled
                      ? isDark
                        ? 'text-emerald-300'
                        : 'text-[#2E7D32]'
                      : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold">10. 📳 Rung phản hồi (Haptic)</p>
                  <p
                    className={`text-[11px] truncate ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {hapticEnabled
                      ? 'Rung nhẹ khi bấm nút, đúng/sai & chơi game'
                      : 'Đang tắt rung phản hồi trên điện thoại'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                data-testid="settings-haptic-switch"
                aria-checked={hapticEnabled}
                aria-label="Bật hoặc tắt Rung phản hồi Haptic"
                onClick={() => onSetHapticEnabled(!hapticEnabled)}
                className="ios-switch shrink-0"
              >
                <span className="ios-switch-thumb" />
              </button>
            </motion.div>

            {/* 11. ✨ Hiệu ứng 3D & Ánh sáng thẻ — Holo 3D Tilt, Spotlight Border & Hero Parallax Toggle */}
            <motion.div
              {...rowMotionProps(10)}
              data-testid="card3d-settings-section"
              className={`rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2.5 ${
                isDark
                  ? 'bg-[#0F172A]/70 border-[#334155]'
                  : 'bg-slate-50/85 border-slate-200/90'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles
                  className={`w-4 h-4 shrink-0 ${
                    card3dFxEnabled
                      ? isDark
                        ? 'text-cyan-300'
                        : 'text-[#0288D1]'
                      : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold">11. ✨ Hiệu ứng 3D &amp; Ánh sáng thẻ</p>
                  <p
                    className={`text-[11px] truncate ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {card3dFxEnabled
                      ? 'Thẻ nghiêng 3D Hologram, viền sáng & cửa sổ nghiêng'
                      : 'Đã tắt để tiết kiệm pin và hiệu năng'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                data-testid="settings-card3d-switch"
                aria-checked={card3dFxEnabled}
                aria-label="Bật hoặc tắt Hiệu ứng 3D và Ánh sáng thẻ"
                onClick={() => onSetCard3dFxEnabled(!card3dFxEnabled)}
                className="ios-switch shrink-0"
              >
                <span className="ios-switch-thumb" />
              </button>
            </motion.div>

            {/* 12. 🔋 Chế độ Mượt (Tiết kiệm pin) — 1-tap master switch disabling GPU-heavy effects */}
            <motion.div
              {...rowMotionProps(11)}
              data-testid="smooth-mode-settings-section"
              className={`rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2.5 ${
                smoothMode
                  ? isDark
                    ? 'bg-emerald-950/45 border-emerald-500/60'
                    : 'bg-emerald-50/90 border-emerald-300'
                  : isDark
                    ? 'bg-[#0F172A]/70 border-[#334155]'
                    : 'bg-slate-50/85 border-slate-200/90'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <BatteryCharging
                  className={`w-4 h-4 shrink-0 ${
                    smoothMode
                      ? isDark
                        ? 'text-emerald-300'
                        : 'text-emerald-700'
                      : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold">12. 🔋 Chế độ Mượt (Tiết kiệm pin)</p>
                  <p
                    className={`text-[11px] truncate ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {smoothMode
                      ? 'Đang tắt WebGL, 3D, viền sáng & hạt động'
                      : '1 chạm tắt hiệu ứng GPU nặng, giữ nguyên cài đặt cũ'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                data-testid="settings-smooth-mode-switch"
                aria-checked={smoothMode}
                aria-label="Bật hoặc tắt Chế độ Mượt Tiết kiệm pin"
                onClick={() => onSetSmoothMode(!smoothMode)}
                className="ios-switch shrink-0"
              >
                <span className="ios-switch-thumb" />
              </button>
            </motion.div>

            {/* Admin Pro #10: Exclusive VIP Themes & Effects */}
            {isAdmin && vipThemeConfig && (
              <motion.div
                {...rowMotionProps(8)}
                data-testid="vip-theme-settings-section"
                className={`rounded-2xl border p-3 space-y-3 ${
                  isDark
                    ? 'bg-amber-950/25 border-amber-500/40'
                    : 'bg-amber-50/55 border-amber-300/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Crown
                      className={`w-4 h-4 shrink-0 ${
                        isDark ? 'text-amber-300' : 'text-amber-600'
                      }`}
                    />
                    <span
                      className={`text-xs font-extrabold ${
                        isDark ? 'text-amber-200' : 'text-amber-900'
                      }`}
                    >
                      👑 Giao diện & Hiệu ứng VIP
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md ${
                      isDark
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    Admin Pro
                  </span>
                </div>

                {/* 5 VIP Themes */}
                <div className="space-y-1.5">
                  {ADMIN_VIP_THEME_OPTIONS.map((opt) => {
                    const active = vipThemeConfig.themeId === opt.id;
                    const swatches = isDark ? opt.previewDark : opt.previewLight;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`vip-theme-option-${opt.id}`}
                        aria-pressed={active}
                        onClick={() => onSelectVipTheme?.(opt.id)}
                        className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? isDark
                              ? 'bg-amber-900/45 border-amber-400 text-amber-100'
                              : 'bg-white border-amber-500 text-amber-950 shadow-sm'
                            : isDark
                              ? 'bg-[#0F172A]/75 border-slate-700/80 text-slate-200 hover:border-amber-500/45'
                              : 'bg-white/85 border-slate-200/90 text-slate-700 hover:border-amber-400/70'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span aria-hidden="true" className="text-sm shrink-0">
                            {opt.emoji}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold truncate leading-tight">
                              {opt.name}
                            </p>
                            <p
                              className={`text-[10px] truncate mt-0.5 ${
                                isDark ? 'text-slate-400' : 'text-slate-500'
                              }`}
                            >
                              {opt.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="inline-flex items-center -space-x-1" aria-hidden="true">
                            {swatches.map((hex, i) => (
                              <span
                                key={`${opt.id}-sw-${i}`}
                                style={{ backgroundColor: hex }}
                                className="w-3.5 h-3.5 rounded-full border border-black/15 dark:border-white/25"
                              />
                            ))}
                          </span>
                          {active && (
                            <Check className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* 2 VIP Effect Toggles */}
                <div
                  className={`pt-2 border-t space-y-2 ${
                    isDark ? 'border-amber-500/25' : 'border-amber-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold">✨ Nền động Sảnh chờ</p>
                      <p
                        className={`text-[10px] ${
                          isDark ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        Hiệu ứng cực quang & hạt sáng dịu nhẹ phía sau
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      data-testid="vip-home-ambient-toggle"
                      aria-checked={vipThemeConfig.homeAmbientBg}
                      aria-label="Bật hoặc tắt Nền động Sảnh chờ"
                      onClick={() => onToggleHomeAmbientBg?.()}
                      className="ios-switch shrink-0"
                    >
                      <span className="ios-switch-thumb" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold">🎆 Hiệu ứng ăn mừng VIP</p>
                      <p
                        className={`text-[10px] ${
                          isDark ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        Pháo hoa giấy khi xong bài, đạt mục tiêu hoặc ≥ 80 điểm
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      data-testid="vip-celebration-toggle"
                      aria-checked={vipThemeConfig.vipCelebration}
                      aria-label="Bật hoặc tắt Hiệu ứng ăn mừng VIP"
                      onClick={() => onToggleVipCelebration?.()}
                      className="ios-switch shrink-0"
                    >
                      <span className="ios-switch-thumb" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* PWA Offline & Install Card */}
            <motion.div {...rowMotionProps(8)}>
              <PwaInstallSettingsSection />
            </motion.div>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
