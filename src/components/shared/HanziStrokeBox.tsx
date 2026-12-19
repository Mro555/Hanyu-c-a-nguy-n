import { useEffect, useRef, useState } from 'react';
import HanziWriter from 'hanzi-writer';
import { PenTool, Play, RotateCcw, CheckCircle2 } from 'lucide-react';
import { extractHanziChars } from '../../utils/chinese';

interface HanziStrokeBoxProps {
  word: string;
  size?: number;
  compact?: boolean;
}

export function HanziStrokeBox({
  word,
  size = 136,
  compact = false,
}: HanziStrokeBoxProps) {
  const chars = extractHanziChars(word);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [mode, setMode] = useState<'view' | 'quiz'>('view');
  const [statusText, setStatusText] = useState<string>('Nhấn "Nét mẫu" hoặc "Tập viết"');
  const [quizPassed, setQuizPassed] = useState(false);
  const [fallbackActive, setFallbackActive] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<HanziWriter | null>(null);

  const activeChar = chars[selectedIndex] ?? chars[0] ?? '字';

  // Reset selected char index when word changes
  useEffect(() => {
    setSelectedIndex(0);
    setMode('view');
    setQuizPassed(false);
    setStatusText('Nhấn "Nét mẫu" hoặc "Tập viết"');
  }, [word]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !activeChar) return;

    el.innerHTML = '';
    writerRef.current = null;
    setFallbackActive(false);
    setQuizPassed(false);
    setMode('view');

    let cancelled = false;
    try {
      const writer = HanziWriter.create(el, activeChar, {
        width: size,
        height: size,
        padding: 8,
        showOutline: true,
        showCharacter: true,
        strokeColor: '#1E293B',
        radicalColor: '#D32F2F',
        outlineColor: '#CBD5E1',
        drawingColor: '#2E7D32',
        drawingWidth: 16,
        strokeAnimationSpeed: 1.1,
        delayBetweenStrokes: 220,
        onLoadCharDataError: () => {
          if (!cancelled) {
            setFallbackActive(true);
            setStatusText('Chế độ chữ mẫu Khải Thư');
          }
        },
      });
      writerRef.current = writer;
    } catch {
      setFallbackActive(true);
    }

    return () => {
      cancelled = true;
      writerRef.current = null;
      if (el) el.innerHTML = '';
    };
  }, [activeChar, size]);

  const handleAnimate = () => {
    if (!writerRef.current || fallbackActive) return;
    setMode('view');
    setQuizPassed(false);
    setStatusText(`Đang minh họa thứ tự nét chữ "${activeChar}"...`);
    writerRef.current.cancelQuiz();
    writerRef.current.animateCharacter({
      onComplete: () => {
        setStatusText(`Đã xong nét mẫu chữ "${activeChar}"`);
      },
    });
  };

  const handleStartQuiz = () => {
    if (!writerRef.current || fallbackActive) return;
    setMode('quiz');
    setQuizPassed(false);
    setStatusText('Dùng chuột/tay viết từng nét theo đúng thứ tự!');
    writerRef.current.quiz({
      showHintAfterMisses: 2,
      onCorrectStroke: (strokeData) => {
        setStatusText(`Chính xác! Còn ${strokeData.strokesRemaining} nét nữa.`);
      },
      onMistake: () => {
        setStatusText('Chưa đúng hướng nét, hãy thử lại (gợi ý sau 2 lần).');
      },
      onComplete: (summaryData) => {
        setQuizPassed(true);
        setStatusText(`Hoàn thành chữ "${activeChar}" (${summaryData.totalMistakes} lỗi)!`);
      },
    });
  };

  const handleReset = () => {
    if (!writerRef.current || fallbackActive) return;
    writerRef.current.cancelQuiz();
    writerRef.current.showCharacter();
    setMode('view');
    setQuizPassed(false);
    setStatusText('Đã đặt lại ô chữ mễ');
  };

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Multi-character selector */}
      {chars.length > 1 && (
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Chọn chữ Hán tập viết">
          {chars.map((ch, idx) => (
            <button
              key={`${ch}-${idx}`}
              type="button"
              role="tab"
              aria-selected={idx === selectedIndex}
              onClick={() => setSelectedIndex(idx)}
              className={`w-7 h-7 rounded font-cn text-base font-bold transition-colors border cursor-pointer ${
                idx === selectedIndex
                  ? 'bg-[#2E7D32] text-white border-[#2E7D32]'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-[#559E2D]'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      )}

      {/* 米字格 Canvas Box */}
      <div
        className="relative mizige-grid border-2 border-[#D32F2F] rounded-sm shadow-inner flex items-center justify-center overflow-hidden"
        style={{ width: size + 4, height: size + 4 }}
        data-testid="mizige-canvas"
      >
        <div ref={containerRef} className={fallbackActive ? 'hidden' : 'block'} />
        {fallbackActive && (
          <span
            className="font-kaiti text-slate-800 select-none leading-none"
            style={{ fontSize: Math.round(size * 0.72) }}
          >
            {activeChar}
          </span>
        )}
        {quizPassed && (
          <div className="absolute top-1 right-1 bg-[#2E7D32] text-white rounded-full p-0.5 shadow-xs">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleAnimate}
          disabled={fallbackActive}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-[#559E2D] text-white hover:bg-[#2E7D32] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Play className="w-3 h-3 fill-current" />
          <span>Nét mẫu</span>
        </button>
        <button
          type="button"
          onClick={handleStartQuiz}
          disabled={fallbackActive}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 ${
            mode === 'quiz'
              ? 'bg-[#FFC107] text-slate-900 border-[#D97706]'
              : 'bg-white text-[#2E7D32] border-[#559E2D] hover:bg-[#E8F5E9]'
          }`}
        >
          <PenTool className="w-3 h-3" />
          <span>Tập viết</span>
        </button>
        <button
          type="button"
          onClick={handleReset}
          disabled={fallbackActive}
          aria-label="Đặt lại ô chữ mễ"
          className="p-1.5 rounded border border-slate-300 text-slate-600 hover:bg-slate-100 disabled:opacity-50 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {!compact && (
        <p className="text-[11px] text-center text-slate-600 max-w-[190px] leading-tight min-h-[28px]">
          {statusText}
        </p>
      )}
    </div>
  );
}
