import {
  Eye,
  EyeOff,
  Gauge,
  GraduationCap,
  Layers,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { PinyinDisplayMode, ReadingSettings } from '../../types/lesson';

interface ReadingToolbarProps {
  settings: ReadingSettings;
  isFullscreen: boolean;
  isMobileMode?: boolean;
  bookmarkCount?: number;
  onUpdateSettings: (patch: Partial<ReadingSettings>) => void;
  onToggleFullscreen: () => void;
  onOpenFlashcards?: () => void;
}

const PINYIN_OPTIONS: { key: PinyinDisplayMode; label: string; shortLabel: string }[] = [
  { key: 'all', label: 'Đủ Pinyin', shortLabel: 'Đủ PY' },
  { key: 'vocab', label: 'Chỉ từ mới', shortLabel: 'Từ mới' },
  { key: 'none', label: 'Ẩn Pinyin', shortLabel: 'Ẩn PY' },
];

const SPEECH_RATES = [0.75, 1.0, 1.25];

export function ReadingToolbar({
  settings,
  isFullscreen,
  isMobileMode = false,
  bookmarkCount = 0,
  onUpdateSettings,
  onToggleFullscreen,
  onOpenFlashcards,
}: ReadingToolbarProps) {
  if (isMobileMode) {
    const nextPinyinMap: Record<PinyinDisplayMode, PinyinDisplayMode> = {
      all: 'vocab',
      vocab: 'none',
      none: 'all',
    };
    const currentPinyinOpt =
      PINYIN_OPTIONS.find((o) => o.key === settings.pinyinMode) ?? PINYIN_OPTIONS[0];
    const nextRate =
      SPEECH_RATES[
        (SPEECH_RATES.indexOf(settings.speechRate) + 1) % SPEECH_RATES.length
      ] ?? 1.0;

    return (
      <div
        className="w-full max-w-[430px] mx-auto bg-white/95 border border-slate-200 rounded-xl px-2 py-1 shadow-xs flex items-center justify-between gap-1 overflow-x-auto no-scrollbar"
        role="toolbar"
        aria-label="Thanh công cụ học tập 9:16"
      >
        <button
          type="button"
          onClick={() =>
            onUpdateSettings({ pinyinMode: nextPinyinMap[settings.pinyinMode] })
          }
          aria-label={`Chế độ Pinyin: ${currentPinyinOpt.label}`}
          className={`px-2.5 min-h-[36px] rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            settings.pinyinMode === 'none'
              ? 'bg-slate-100 text-slate-600'
              : 'bg-[#559E2D] text-white'
          }`}
        >
          {currentPinyinOpt.shortLabel}
        </button>

        <button
          type="button"
          onClick={() =>
            onUpdateSettings({ showTranslation: !settings.showTranslation })
          }
          aria-label={settings.showTranslation ? 'Ẩn dịch tiếng Việt' : 'Hiện dịch tiếng Việt'}
          className={`inline-flex items-center gap-1 px-2.5 min-h-[36px] rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            settings.showTranslation
              ? 'bg-[#E1F5FE] border-[#4FC3F7] text-[#01579B]'
              : 'bg-white border-slate-300 text-slate-600'
          }`}
        >
          {settings.showTranslation ? (
            <Eye className="w-3.5 h-3.5" />
          ) : (
            <EyeOff className="w-3.5 h-3.5" />
          )}
          <span>Dịch</span>
        </button>

        <button
          type="button"
          onClick={() => onUpdateSettings({ speechRate: nextRate })}
          aria-label={`Tốc độ đọc ${settings.speechRate}x`}
          className="inline-flex items-center gap-1 px-2 min-h-[36px] rounded-lg bg-[#FFF8E1] border border-[#FFC107]/80 text-[#B45309] text-xs font-bold tabular-nums cursor-pointer whitespace-nowrap shrink-0"
        >
          <Gauge className="w-3.5 h-3.5" />
          <span>{settings.speechRate}x</span>
        </button>

        <button
          type="button"
          onClick={() => onUpdateSettings({ teacherMode: !settings.teacherMode })}
          aria-label="Chế độ Giáo viên"
          className={`inline-flex items-center gap-1 px-2 min-h-[36px] rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            settings.teacherMode
              ? 'bg-red-50 border-[#D32F2F] text-[#D32F2F]'
              : 'bg-white border-slate-300 text-slate-600'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          <span>GV</span>
        </button>

        {onOpenFlashcards && (
          <button
            type="button"
            onClick={onOpenFlashcards}
            aria-label="Mở thẻ Flashcard"
            className="inline-flex items-center gap-1 px-2.5 min-h-[36px] rounded-lg bg-[#E8F5E9] text-[#2E7D32] text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Thẻ</span>
            {bookmarkCount > 0 && (
              <span className="tabular-nums">({bookmarkCount})</span>
            )}
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className="w-full max-w-[1160px] mx-auto bg-white/95 border border-slate-200 rounded-xl px-3 py-1.5 shadow-xs flex items-center justify-between gap-2 flex-wrap"
      role="toolbar"
      aria-label="Thanh công cụ đọc bài thông minh"
    >
      {/* Left: 3-Mode Pinyin Switcher */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[11px] font-bold text-slate-500 hidden sm:inline">
          Pinyin:
        </span>
        <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100 border border-slate-200">
          {PINYIN_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => onUpdateSettings({ pinyinMode: opt.key })}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                settings.pinyinMode === opt.key
                  ? 'bg-[#559E2D] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Translation Toggle */}
        <button
          type="button"
          onClick={() =>
            onUpdateSettings({ showTranslation: !settings.showTranslation })
          }
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            settings.showTranslation
              ? 'bg-[#E1F5FE] border-[#4FC3F7] text-[#01579B]'
              : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
          }`}
        >
          {settings.showTranslation ? (
            <Eye className="w-3.5 h-3.5" />
          ) : (
            <EyeOff className="w-3.5 h-3.5" />
          )}
          <span>Dịch Việt</span>
        </button>
      </div>

      {/* Right: Speech Speed + Teacher Answer Mode + Fullscreen */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Speed Selector */}
        <div className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-lg p-0.5">
          <Gauge className="w-3.5 h-3.5 text-slate-500 ml-1.5" aria-hidden="true" />
          {SPEECH_RATES.map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => onUpdateSettings({ speechRate: rate })}
              className={`px-2 py-1 rounded-md text-[11px] font-bold tabular-nums transition-colors cursor-pointer ${
                settings.speechRate === rate
                  ? 'bg-[#FF8F00] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {rate}x
            </button>
          ))}
        </div>

        {/* Teacher Answer Mode */}
        <button
          type="button"
          onClick={() => onUpdateSettings({ teacherMode: !settings.teacherMode })}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            settings.teacherMode
              ? 'bg-red-50 border-[#D32F2F] text-[#D32F2F]'
              : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          <span>{settings.teacherMode ? 'Đang hiện đáp án' : 'Chế độ Giáo viên'}</span>
        </button>

        {/* Fullscreen Button */}
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Chế độ toàn màn hình'}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Thu nhỏ</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Toàn màn hình</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
