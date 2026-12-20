import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  BookMarked,
  Check,
  Plus,
  Volume2,
} from 'lucide-react';
import {
  DictionaryEntry,
  DialogueLine,
  GrammarPoint,
  HskCurriculum,
  LessonText,
  PinyinDisplayMode,
  VocabItem,
} from '../../types/lesson';
import { CURRICULUM_META } from '../../utils/curriculum';
import {
  clampSeekTime,
  computeLineTimings,
  estimateTtsDuration,
  extractTextVocabulary,
  findActiveLineIndex,
  getVocabInLine,
  resolveTextAudioUrl,
} from '../../utils/textAudioPlayer';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';
import { TonePinyin } from '../shared/TonePinyin';
import { AudioSourceMode, TextAudioBar } from './TextAudioBar';
import { TextGrammarPopup } from './TextGrammarPopup';

interface TextDialogueSlideProps {
  curriculum?: HskCurriculum;
  lessonId: number;
  lessonNumberCn: string;
  lessonTexts: LessonText[];
  initialTextIndex: number;
  lessonVocabulary: VocabItem[];
  lessonGrammar: GrammarPoint[];
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  bookmarkedSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  showTranslation: boolean;
  speechRate: number;
  overlaysOpen?: boolean;
  onTogglePinyin: () => void;
  onToggleTranslation: () => void;
  onChangeSpeechRate: (rate: number) => void;
  onToggleVocabBookmark: (vocab: VocabItem) => void;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
  isMobileMode?: boolean;
}

export function TextDialogueSlide({
  curriculum = 'hsk3',
  lessonId,
  lessonNumberCn,
  lessonTexts,
  initialTextIndex,
  lessonVocabulary,
  lessonGrammar,
  dict,
  vocabSet,
  bookmarkedSet,
  pinyinMode,
  showTranslation,
  speechRate,
  overlaysOpen = false,
  onTogglePinyin,
  onToggleTranslation,
  onChangeSpeechRate,
  onToggleVocabBookmark,
  onWordClick,
  isMobileMode = false,
}: TextDialogueSlideProps) {
  const safeInitialIdx = Math.max(
    0,
    Math.min(Math.max(0, lessonTexts.length - 1), initialTextIndex)
  );
  const [activeTextIndex, setActiveTextIndex] = useState<number>(safeInitialIdx);
  const [audioSourceMode, setAudioSourceMode] =
    useState<AudioSourceMode>('loading');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasPlaybackStarted, setHasPlaybackStarted] = useState(false);
  const [singleLineSpeakingId, setSingleLineSpeakingId] = useState<
    string | null
  >(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [grammarPopupOpen, setGrammarPopupOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'text' | 'vocab'>('text');
  const [isNarrowViewport, setIsNarrowViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsNarrowViewport(e.matches);
    setIsNarrowViewport(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const useCompactLayout = isMobileMode || isNarrowViewport;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechRateRef = useRef(speechRate);
  const ttsRunIdRef = useRef(0);
  const ttsTimerRef = useRef<number | null>(null);
  const lineRefs = useRef<Record<string, HTMLElement | null>>({});

  speechRateRef.current = speechRate;

  // Keep activeTextIndex aligned if user navigates to a different dialogue slide
  useEffect(() => {
    setActiveTextIndex(safeInitialIdx);
  }, [safeInitialIdx, lessonId]);

  const activeText = lessonTexts[activeTextIndex] ?? lessonTexts[0];

  const resolvedAudioUrl = useMemo(
    () =>
      resolveTextAudioUrl(
        lessonId,
        activeTextIndex,
        activeText?.audioUrl,
        curriculum
      ),
    [lessonId, activeTextIndex, activeText?.audioUrl, curriculum]
  );

  const estimatedTtsDuration = useMemo(
    () => estimateTtsDuration(activeText?.lines ?? []),
    [activeText]
  );

  const effectiveDuration =
    duration > 0 ? duration : estimatedTtsDuration;

  const lineTimings = useMemo(
    () => computeLineTimings(activeText?.lines ?? [], effectiveDuration),
    [activeText, effectiveDuration]
  );

  const textVocab = useMemo(
    () =>
      activeText
        ? extractTextVocabulary(activeText, lessonVocabulary)
        : [],
    [activeText, lessonVocabulary]
  );

  const activeLineIdx = useMemo(() => {
    if (!hasPlaybackStarted && !isPlaying) return -1;
    return findActiveLineIndex(lineTimings, currentTime);
  }, [hasPlaybackStarted, isPlaying, lineTimings, currentTime]);

  const activeLine =
    singleLineSpeakingId
      ? activeText?.lines.find((l) => l.id === singleLineSpeakingId) ?? null
      : activeLineIdx >= 0
        ? activeText?.lines[activeLineIdx] ?? null
        : null;

  const activeLineId = activeLine?.id ?? null;

  const highlightedVocabSet = useMemo(
    () => (activeLine ? getVocabInLine(activeLine.cn, textVocab) : new Set<string>()),
    [activeLine, textVocab]
  );

  const clearTtsTimer = useCallback(() => {
    if (ttsTimerRef.current !== null) {
      window.clearInterval(ttsTimerRef.current);
      ttsTimerRef.current = null;
    }
  }, []);

  const stopTtsEngine = useCallback(() => {
    ttsRunIdRef.current += 1;
    clearTtsTimer();
    stopSpeaking();
  }, [clearTtsTimer]);

  // Reset audio & TTS cleanly whenever lesson or text changes
  useEffect(() => {
    stopTtsEngine();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      try {
        audio.currentTime = 0;
      } catch {
        // ignore if metadata not yet loaded
      }
      audio.playbackRate = speechRateRef.current;
      audio.load();
    }
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(estimatedTtsDuration);
    setHasPlaybackStarted(false);
    setSingleLineSpeakingId(null);
    setAudioSourceMode('loading');

    return () => {
      stopTtsEngine();
      if (audio) {
        audio.pause();
      }
    };
  }, [resolvedAudioUrl, estimatedTtsDuration, stopTtsEngine]);

  // Sync HTML5 audio playbackRate immediately when user changes speed
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.playbackRate = speechRate;
    }
  }, [speechRate]);

  // Auto-scroll active line smoothly into view
  useEffect(() => {
    if (!autoScroll || !activeLineId) return;
    if (useCompactLayout && mobileTab !== 'text') return;
    const el = lineRefs.current[activeLineId];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeLineId, autoScroll, useCompactLayout, mobileTab]);

  // TTS Fallback sequential playback with smooth progress tracking
  const startTtsFromLineIndex = useCallback(
    (startIndex: number, initialClock?: number) => {
      if (!activeText || activeText.lines.length === 0) return;
      stopTtsEngine();

      const clampedIdx = Math.max(
        0,
        Math.min(activeText.lines.length - 1, startIndex)
      );
      const runId = ttsRunIdRef.current;
      setSingleLineSpeakingId(null);
      setIsPlaying(true);
      setHasPlaybackStarted(true);

      const speakAt = (idx: number, startClockOverride?: number) => {
        if (ttsRunIdRef.current !== runId) return;
        if (idx >= activeText.lines.length) {
          clearTtsTimer();
          setIsPlaying(false);
          setCurrentTime(effectiveDuration);
          return;
        }

        const line = activeText.lines[idx];
        const timing = lineTimings[idx];
        const lineStart = timing?.startTime ?? 0;
        const lineEnd = timing?.endTime ?? effectiveDuration;
        let virtualClock =
          startClockOverride !== undefined
            ? Math.max(lineStart, Math.min(lineEnd, startClockOverride))
            : lineStart;

        setCurrentTime(virtualClock);
        clearTtsTimer();

        const hasSystemVoices =
          typeof window !== 'undefined' &&
          'speechSynthesis' in window &&
          window.speechSynthesis.getVoices().length > 0;

        let lineFinished = false;
        const advanceToNext = () => {
          if (lineFinished || ttsRunIdRef.current !== runId) return;
          lineFinished = true;
          clearTtsTimer();
          if (idx + 1 >= activeText.lines.length) {
            setIsPlaying(false);
            setCurrentTime(effectiveDuration);
          } else {
            window.setTimeout(() => {
              if (ttsRunIdRef.current === runId) {
                speakAt(idx + 1);
              }
            }, 180);
          }
        };

        // Smooth 100ms progress timer scaled by speechRate
        ttsTimerRef.current = window.setInterval(() => {
          if (ttsRunIdRef.current !== runId) {
            clearTtsTimer();
            return;
          }
          virtualClock += 0.1 * speechRateRef.current;
          if (virtualClock >= lineEnd) {
            setCurrentTime(lineEnd);
            // If environment has no speechSynthesis voices (e.g. headless Linux), timer drives progression cleanly
            if (!hasSystemVoices) {
              advanceToNext();
            }
          } else {
            setCurrentTime(virtualClock);
          }
        }, 100);

        speakChinese(line.cn, speechRateRef.current, () => {
          advanceToNext();
        });
      };

      speakAt(clampedIdx, initialClock);
    },
    [activeText, effectiveDuration, lineTimings, stopTtsEngine, clearTtsTimer]
  );

  const handleTogglePlay = useCallback(() => {
    setSingleLineSpeakingId(null);

    if (audioSourceMode === 'mp3' && audioRef.current) {
      const audio = audioRef.current;
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        stopTtsEngine();
        audio.playbackRate = speechRateRef.current;
        if (effectiveDuration > 0 && audio.currentTime >= effectiveDuration - 0.1) {
          audio.currentTime = 0;
          setCurrentTime(0);
        }
        setHasPlaybackStarted(true);
        audio
          .play()
          .then(() => {
            setIsPlaying(true);
          })
          .catch(() => {
            // Gracefully fall back to TTS if audio decode/playback fails
            setAudioSourceMode('tts');
            const startIdx = findActiveLineIndex(lineTimings, currentTime);
            startTtsFromLineIndex(Math.max(0, startIdx), currentTime);
          });
      }
      return;
    }

    // TTS fallback mode (or still loading when user clicks Play immediately)
    if (audioSourceMode === 'loading') {
      setAudioSourceMode('tts');
    }
    if (isPlaying) {
      stopTtsEngine();
      setIsPlaying(false);
    } else {
      const startAt =
        effectiveDuration > 0 && currentTime >= effectiveDuration - 0.15
          ? 0
          : currentTime;
      const startIdx = findActiveLineIndex(lineTimings, startAt);
      startTtsFromLineIndex(Math.max(0, startIdx), startAt);
    }
  }, [
    audioSourceMode,
    isPlaying,
    effectiveDuration,
    currentTime,
    lineTimings,
    stopTtsEngine,
    startTtsFromLineIndex,
  ]);

  const handleSeek = useCallback(
    (targetSec: number, forcePlay = false) => {
      const clamped = clampSeekTime(targetSec, 0, effectiveDuration);
      setSingleLineSpeakingId(null);
      setCurrentTime(clamped);
      setHasPlaybackStarted(true);

      if (audioSourceMode === 'mp3' && audioRef.current) {
        const audio = audioRef.current;
        audio.currentTime = clamped;
        audio.playbackRate = speechRateRef.current;
        if (forcePlay && !isPlaying) {
          stopTtsEngine();
          audio
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {
              setAudioSourceMode('tts');
              const idx = findActiveLineIndex(lineTimings, clamped);
              startTtsFromLineIndex(Math.max(0, idx), clamped);
            });
        }
        return;
      }

      if (audioSourceMode === 'loading' && forcePlay) {
        setAudioSourceMode('tts');
      }

      if (forcePlay || isPlaying) {
        const idx = findActiveLineIndex(lineTimings, clamped);
        startTtsFromLineIndex(Math.max(0, idx), clamped);
      }
    },
    [
      effectiveDuration,
      audioSourceMode,
      isPlaying,
      lineTimings,
      stopTtsEngine,
      startTtsFromLineIndex,
    ]
  );

  const handleSkip = useCallback(
    (deltaSeconds: number) => {
      const baseTime =
        audioSourceMode === 'mp3' && audioRef.current
          ? audioRef.current.currentTime
          : currentTime;
      const next = clampSeekTime(baseTime, deltaSeconds, effectiveDuration);
      handleSeek(next, false);
    },
    [audioSourceMode, currentTime, effectiveDuration, handleSeek]
  );

  const handleClickLine = useCallback(
    (lineIndex: number) => {
      const targetStart = lineTimings[lineIndex]?.startTime ?? 0;
      handleSeek(targetStart, true);
    },
    [lineTimings, handleSeek]
  );

  // Per-line small speaker button: speaks ONLY this line via Web Speech TTS
  // and pauses main audio without losing current playback position.
  const handleSpeakSingleLine = useCallback(
    (e: React.MouseEvent, line: DialogueLine) => {
      e.stopPropagation();
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
      stopTtsEngine();
      setIsPlaying(false);
      setSingleLineSpeakingId(line.id);

      speakChinese(line.cn, speechRateRef.current, () => {
        setSingleLineSpeakingId((cur) => (cur === line.id ? null : cur));
      });
    },
    [stopTtsEngine]
  );

  const handleSpeakVocab = useCallback(
    (e: React.MouseEvent, hanzi: string) => {
      e.stopPropagation();
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
      stopTtsEngine();
      setIsPlaying(false);
      setSingleLineSpeakingId(null);
      speakChinese(hanzi, speechRateRef.current);
    },
    [stopTtsEngine]
  );

  // Keyboard shortcuts when on Bài khóa slide: Space (Play/Pause), Shift+ArrowLeft/Right (-5s/+5s)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (overlaysOpen || grammarPopupOpen) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.shiftKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSkip(-5);
      } else if (e.shiftKey && e.key === 'ArrowRight') {
        e.preventDefault();
        handleSkip(5);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [overlaysOpen, grammarPopupOpen, handleTogglePlay, handleSkip]);

  if (!activeText) return null;

  const pinyinEnabled = pinyinMode !== 'none';

  const renderLinesList = () => (
    <div className="space-y-2">
      {activeText.lines.map((line, idx) => {
        const isRedSpeaker = line.speakerColor === 'red';
        const isActive = activeLineId === line.id;
        const isSingleSpeaking = singleLineSpeakingId === line.id;

        return (
          <article
            key={line.id}
            ref={(el) => {
              lineRefs.current[line.id] = el;
            }}
            data-testid={`dialogue-line-${idx}`}
            data-speaking={isActive ? 'true' : 'false'}
            onClick={() => handleClickLine(idx)}
            className={`group/line rounded-xl px-3.5 py-2.5 border transition-all cursor-pointer ${
              isActive
                ? 'bg-[#EAF6E3] border-[#559E2D] shadow-xs dark:bg-[#1B3527] dark:border-[#4ADE80]/70'
                : 'bg-white border-slate-200/85 hover:border-[#8CC63F]/75 hover:bg-[#FAFDF8] dark:bg-[#1E293B] dark:border-slate-700/80 dark:hover:border-[#4ADE80]/45'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {/* Speaker name or Monologue sentence index */}
              {!activeText.isMonologue && line.speaker ? (
                <span
                  className={`shrink-0 font-cn text-sm sm:text-[15px] font-extrabold min-w-[58px] pt-0.5 select-none ${
                    isRedSpeaker
                      ? 'text-[#C62828] dark:text-[#F87171]'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {line.speaker}：
                </span>
              ) : (
                <span className="shrink-0 w-5 h-5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-bold tabular-nums text-slate-500 dark:text-slate-400 flex items-center justify-center mt-1 select-none">
                  {idx + 1}
                </span>
              )}

              {/* Chinese text + Vietnamese translation */}
              <div className="flex-1 min-w-0">
                <InteractiveChineseText
                  text={line.cn}
                  dict={dict}
                  vocabSet={vocabSet}
                  pinyinMode={pinyinMode}
                  baseColorClass={
                    !activeText.isMonologue && isRedSpeaker
                      ? 'text-[#B71C1C] dark:text-[#FCA5A5]'
                      : 'text-slate-900 dark:text-slate-100'
                  }
                  textSizeClass={
                    useCompactLayout
                      ? 'text-[17px] leading-relaxed font-medium'
                      : 'text-[15px] sm:text-[17px] leading-relaxed font-medium'
                  }
                  onWordClick={onWordClick}
                />

                {showTranslation && (
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 mt-1 leading-snug">
                    {line.vn}
                  </p>
                )}
              </div>

              {/* Per-line TTS speaker button */}
              <button
                type="button"
                onClick={(e) => handleSpeakSingleLine(e, line)}
                aria-label={`Đọc riêng câu ${idx + 1}`}
                title="Đọc riêng câu này (TTS)"
                data-testid={`line-tts-btn-${idx}`}
                className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  isSingleSpeaking
                    ? 'bg-[#FF8F00] text-white'
                    : isActive
                      ? 'bg-[#559E2D]/15 text-[#2E7D32] dark:text-[#86EFAC] hover:bg-[#FF8F00] hover:text-white'
                      : 'text-slate-400 hover:text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-950/40'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );

  const renderVocabCards = () => (
    <div className="space-y-2">
      {textVocab.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">
          Không có từ mới riêng trong bài khóa này.
        </p>
      ) : (
        textVocab.map((v) => {
          const isSaved = bookmarkedSet.has(v.hanzi);
          const isHighlighted = highlightedVocabSet.has(v.hanzi);

          return (
            <div
              key={`${v.stt}-${v.hanzi}`}
              data-testid={`text-vocab-card-${v.hanzi}`}
              data-vocab-highlighted={isHighlighted ? 'true' : 'false'}
              className={`rounded-xl p-2.5 border transition-all ${
                isHighlighted
                  ? 'bg-[#FFF8E1] border-[#F59E0B]/80 ring-1 ring-[#F59E0B]/25 dark:bg-[#2F2513] dark:border-[#FBBF24]/70'
                  : 'bg-white border-slate-200/85 hover:border-[#8CC63F]/70 dark:bg-[#1E293B] dark:border-slate-700/80'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    onWordClick(
                      v.hanzi,
                      dict[v.hanzi] ?? {
                        hanzi: v.hanzi,
                        pinyin: v.pinyin,
                        meaning: v.meaning,
                        hanViet: v.hanViet,
                        pos: v.pos,
                        hskLevel:
                          v.hskLevel ?? CURRICULUM_META[curriculum].defaultHskLevel,
                      },
                      {
                        top: rect.top,
                        left: rect.left,
                        width: rect.width,
                        height: rect.height,
                      }
                    );
                  }}
                  className="text-left min-w-0 flex-1 group cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-[#2E7D32]"
                >
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="font-cn text-[15px] font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-[#2E7D32] dark:group-hover:text-[#86EFAC] transition-colors">
                      {v.hanzi}
                    </span>
                    <span className="text-[11px] font-semibold">
                      <TonePinyin pinyin={v.pinyin} colored={true} />
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                    {v.meaning}
                  </p>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => handleSpeakVocab(e, v.hanzi)}
                    aria-label={`Nghe từ ${v.hanzi}`}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-[#FF8F00] bg-amber-50/80 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleVocabBookmark(v)}
                    aria-label={
                      isSaved
                        ? `Bỏ lưu từ ${v.hanzi} khỏi sổ từ`
                        : `Lưu từ ${v.hanzi} vào sổ từ`
                    }
                    aria-pressed={isSaved}
                    data-testid={`vocab-bookmark-btn-${v.hanzi}`}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
                      isSaved
                        ? 'bg-[#559E2D] border-[#559E2D] text-white'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#559E2D] hover:text-[#2E7D32]'
                    }`}
                  >
                    {isSaved ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  return (
    <div
      data-testid="text-dialogue-slide"
      className="w-full h-full flex flex-col overflow-hidden bg-[#FAFDF9] dark:bg-[#141C24]"
    >
      {/* Hidden Real HTML5 <audio> Element */}
      <audio
        ref={audioRef}
        src={resolvedAudioUrl}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          if (Number.isFinite(el.duration) && el.duration > 0) {
            setDuration(el.duration);
            setAudioSourceMode('mp3');
            el.playbackRate = speechRateRef.current;
          }
        }}
        onTimeUpdate={(e) => {
          if (audioSourceMode === 'mp3') {
            setCurrentTime(e.currentTarget.currentTime);
          }
        }}
        onEnded={() => {
          if (audioSourceMode === 'mp3') {
            setIsPlaying(false);
          }
        }}
        onError={() => {
          setAudioSourceMode('tts');
          setDuration(estimatedTtsDuration);
        }}
      />

      {/* Main Content Area: 2-Column on Desktop (68% / 32%) | Tabbed on Mobile (9:16) */}
      {useCompactLayout ? (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* Mobile Header: Title + Italic Context + Tab Switcher */}
          <div className="shrink-0 bg-white dark:bg-[#181F26] border-b border-slate-200/90 dark:border-slate-700 px-3.5 pt-2.5 pb-2 pr-12 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <div className="min-w-0">
                <span className="font-kaiti text-lg font-extrabold text-[#D32F2F] dark:text-[#F87171] mr-2">
                  {activeText.titleCn}
                </span>
                <span className="italic text-xs text-slate-600 dark:text-slate-300 font-cn">
                  {activeText.subtitleCn}
                </span>
              </div>
            </div>

            <p className="italic text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              {activeText.subtitleVn}
            </p>

            {/* Mobile Tabs: Bài khóa | Từ mới + Auto-scroll */}
            <div
              data-no-slide-scale="true"
              className="flex items-center justify-between gap-2"
            >
              <div
                role="tablist"
                aria-label="Chuyển giữa bài khóa và từ mới"
                className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mobileTab === 'text'}
                  onClick={() => setMobileTab('text')}
                  className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    mobileTab === 'text'
                      ? 'bg-[#559E2D] text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Bài khóa
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mobileTab === 'vocab'}
                  onClick={() => setMobileTab('vocab')}
                  className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    mobileTab === 'vocab'
                      ? 'bg-[#559E2D] text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Từ mới ({textVocab.length})
                </button>
              </div>

              <button
                type="button"
                aria-pressed={autoScroll}
                onClick={() => setAutoScroll((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  autoScroll
                    ? 'bg-[#E8F5E9] border-[#8CC63F]/60 text-[#2E7D32] dark:bg-[#1A3327] dark:border-[#4ADE80]/40 dark:text-[#86EFAC]'
                    : 'bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                }`}
              >
                <ArrowDownToLine className="w-3 h-3" />
                <span>Auto-scroll</span>
              </button>
            </div>
          </div>

          {/* Mobile Active Tab Body */}
          <div className="flex-1 min-h-0 overflow-y-auto slide-scroll px-3.5 py-2.5">
            {mobileTab === 'text' ? renderLinesList() : renderVocabCards()}
          </div>
        </div>
      ) : (
        <div
          data-testid="text-two-column-layout"
          className="flex-1 min-h-0 flex overflow-hidden"
        >
          {/* Left Column (~68%): Interactive Dialogue Reader */}
          <section
            aria-label="Khung đọc bài khóa tương tác"
            data-testid="text-reader-column"
            className="w-[68%] flex flex-col min-h-0 border-r border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#181F26]"
          >
            {/* Left Column Header: Title + Italic Context + Auto-scroll toggle */}
            <div className="shrink-0 px-5 pt-3 pb-2.5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <h2 className="font-kaiti text-xl sm:text-2xl font-extrabold text-[#D32F2F] dark:text-[#F87171] leading-none">
                    {activeText.titleCn}
                  </h2>
                  <p className="font-cn italic text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
                    {activeText.subtitleCn}
                  </p>
                </div>
                <p className="italic text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {activeText.subtitleVn}
                </p>
              </div>

              <button
                type="button"
                data-no-slide-scale="true"
                data-testid="auto-scroll-toggle"
                aria-pressed={autoScroll}
                onClick={() => setAutoScroll((prev) => !prev)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap mt-0.5 ${
                  autoScroll
                    ? 'bg-[#E8F5E9] border-[#8CC63F]/60 text-[#2E7D32] dark:bg-[#1A3327] dark:border-[#4ADE80]/40 dark:text-[#86EFAC]'
                    : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                }`}
              >
                <ArrowDownToLine className="w-3.5 h-3.5 shrink-0" />
                <span>Auto-scroll</span>
              </button>
            </div>

            {/* Scrollable Sentences */}
            <div className="flex-1 min-h-0 overflow-y-auto slide-scroll px-5 py-3">
              {renderLinesList()}
            </div>
          </section>

          {/* Right Column (~32%): New Vocabulary for Active Text */}
          <aside
            aria-label="Từ mới của bài khóa đang xem"
            data-testid="text-vocab-column"
            className="w-[32%] flex flex-col min-h-0 bg-[#F7FBF4] dark:bg-[#131B24]"
          >
            {/* Right Column Header (pr-14 clears NhatTamBadge at top-right) */}
            <div className="shrink-0 px-3.5 pt-3 pb-2.5 pr-14 border-b border-slate-200/75 dark:border-slate-800 flex items-center gap-2">
              <BookMarked className="w-4 h-4 text-[#2E7D32] dark:text-[#86EFAC] shrink-0" />
              <div className="min-w-0 flex items-baseline gap-1.5 truncate">
                <h3 className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100 truncate">
                  Từ mới bài khóa
                </h3>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                  · {textVocab.length} từ
                </span>
              </div>
            </div>

            {/* Scrollable Vocab Cards */}
            <div className="flex-1 min-h-0 overflow-y-auto slide-scroll p-3">
              {renderVocabCards()}
            </div>
          </aside>
        </div>
      )}

      {/* Bottom Audio & Study Tools Control Bar (directly above < Trước / Sau >) */}
      <TextAudioBar
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={effectiveDuration}
        lineTimings={lineTimings}
        speechRate={speechRate}
        pinyinEnabled={pinyinEnabled}
        showTranslation={showTranslation}
        audioSourceMode={audioSourceMode}
        activeTextIndex={activeTextIndex}
        totalTexts={lessonTexts.length}
        hasGrammar={lessonGrammar.length > 0}
        isMobileMode={useCompactLayout}
        onTogglePlay={handleTogglePlay}
        onSkip={handleSkip}
        onSeek={(sec) => handleSeek(sec, false)}
        onChangeSpeechRate={onChangeSpeechRate}
        onTogglePinyin={onTogglePinyin}
        onToggleTranslation={onToggleTranslation}
        onSelectTextIndex={(idx) =>
          setActiveTextIndex(
            Math.max(0, Math.min(lessonTexts.length - 1, idx))
          )
        }
        onOpenGrammar={() => setGrammarPopupOpen(true)}
      />

      {/* Quick Lesson Grammar Popup */}
      <TextGrammarPopup
        open={grammarPopupOpen}
        lessonLabel={`${lessonNumberCn} · Bài ${lessonId}`}
        grammarPoints={lessonGrammar}
        dict={dict}
        vocabSet={vocabSet}
        pinyinMode={pinyinMode}
        showTranslation={showTranslation}
        speechRate={speechRate}
        onWordClick={onWordClick}
        onClose={() => setGrammarPopupOpen(false)}
      />
    </div>
  );
}
