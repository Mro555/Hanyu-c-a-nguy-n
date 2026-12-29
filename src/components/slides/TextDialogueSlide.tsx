import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  BookMarked,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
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
  AUTOSCROLL_LEAD_CHANGED_EVENT,
  AUTOSCROLL_LEAD_STEP_SEC,
  MAX_AUTOSCROLL_LEAD_SEC,
  MIN_AUTOSCROLL_LEAD_SEC,
  STORAGE_AUTOSCROLL_LEAD_KEY,
  clampAutoScrollLeadSec,
  clampSeekTime,
  computeEffectiveSyncTime,
  computeLineTimings,
  estimateTtsDuration,
  extractTextVocabulary,
  findActiveLineIndex,
  formatAutoScrollLeadLabel,
  getVocabInLine,
  loadAutoScrollLeadSec,
  resolveTextAudioUrl,
  saveAutoScrollLeadSec,
} from '../../utils/textAudioPlayer';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import {
  shouldAutoSpeakWordLookup,
  speakAutoChinese,
} from '../../utils/autoPronounce';
import { useActiveSpeech } from '../../hooks/useActiveSpeech';
import { matchesActiveSpeechText } from '../../utils/uiBatch4Motion';
import { VoiceWaveBars } from '../shared/VoiceWaveBars';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';
import { TonePinyin } from '../shared/TonePinyin';
import { NhatTamBadge } from '../shared/NhatTamBadge';
import { getTextDialogueLogoDotStatus } from '../../utils/answerFeedback';
import { AudioSourceMode, TextAudioBar } from './TextAudioBar';
import { TextGrammarPopup } from './TextGrammarPopup';
import {
  ImmersionHoveredWord,
  ImmersionWordTooltip,
} from './ImmersionWordTooltip';
import { DictationProPanel } from './DictationProPanel';
import { ElasticEdgeGlow } from '../ElasticEdgeGlow';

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
  autoPronounce?: boolean;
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
  isAdmin?: boolean;
  isMobileMode?: boolean;
}

type TextProMode = 'normal' | 'immersion' | 'dictation';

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
  autoPronounce = true,
  overlaysOpen = false,
  onTogglePinyin,
  onToggleTranslation,
  onChangeSpeechRate,
  onToggleVocabBookmark,
  onWordClick,
  isAdmin = false,
  isMobileMode = false,
}: TextDialogueSlideProps) {
  const safeInitialIdx = Math.max(
    0,
    Math.min(Math.max(0, lessonTexts.length - 1), initialTextIndex)
  );
  const [activeTextIndex, setActiveTextIndex] = useState<number>(safeInitialIdx);
  const [proMode, setProMode] = useState<TextProMode>('normal');
  const [holdingPeek, setHoldingPeek] = useState(false);
  const [pinnedPeek, setPinnedPeek] = useState(false);
  const [hoveredWord, setHoveredWord] = useState<ImmersionHoveredWord | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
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
  const [autoScrollLeadSec, setAutoScrollLeadSec] = useState<number>(() =>
    loadAutoScrollLeadSec()
  );
  const [desktopLeadOpen, setDesktopLeadOpen] = useState(true);
  const [grammarPopupOpen, setGrammarPopupOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'text' | 'vocab'>('text');
  const [logoMenuOpen, setLogoMenuOpen] = useState(false);
  const logoMenuRef = useRef<HTMLDivElement | null>(null);
  const activeSpeech = useActiveSpeech();
  const [isNarrowViewport, setIsNarrowViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    if (!logoMenuOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (logoMenuRef.current?.contains(e.target as Node)) return;
      setLogoMenuOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLogoMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [logoMenuOpen]);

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
  const rafIdRef = useRef<number | null>(null);
  const lastRafTimeRef = useRef<number>(-1);
  const speechRateRef = useRef(speechRate);
  const ttsRunIdRef = useRef(0);
  const ttsTimerRef = useRef<number | null>(null);
  const lineRefs = useRef<Record<string, HTMLElement | null>>({});
  const mobileBodyScrollRef = useRef<HTMLDivElement | null>(null);
  const desktopReaderScrollRef = useRef<HTMLDivElement | null>(null);
  const desktopVocabScrollRef = useRef<HTMLDivElement | null>(null);

  speechRateRef.current = speechRate;

  const handleChangeAutoScrollLead = useCallback((rawValue: number) => {
    const next = saveAutoScrollLeadSec(rawValue);
    setAutoScrollLeadSec(next);
  }, []);

  // Keep autoScrollLeadSec synchronized with Cloud Sync pulls or other tabs
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onLeadChanged = (e: Event) => {
      const detail = (e as CustomEvent<{ seconds?: number }>).detail;
      if (detail && typeof detail.seconds === 'number') {
        setAutoScrollLeadSec(clampAutoScrollLeadSec(detail.seconds));
      } else {
        setAutoScrollLeadSec(loadAutoScrollLeadSec());
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_AUTOSCROLL_LEAD_KEY) {
        setAutoScrollLeadSec(loadAutoScrollLeadSec());
      }
    };
    window.addEventListener(AUTOSCROLL_LEAD_CHANGED_EVENT, onLeadChanged);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(AUTOSCROLL_LEAD_CHANGED_EVENT, onLeadChanged);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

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

  const effectiveSyncTime = useMemo(
    () => computeEffectiveSyncTime(currentTime, effectiveDuration, autoScrollLeadSec),
    [currentTime, effectiveDuration, autoScrollLeadSec]
  );

  const activeLineIdx = useMemo(() => {
    if (!hasPlaybackStarted && !isPlaying) return -1;
    return findActiveLineIndex(lineTimings, effectiveSyncTime);
  }, [hasPlaybackStarted, isPlaying, lineTimings, effectiveSyncTime]);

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

  // High-precision requestAnimationFrame sync loop while MP3 dialogue audio is playing
  useEffect(() => {
    if (!isPlaying || audioSourceMode !== 'mp3') {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      return;
    }

    let cancelled = false;
    const tick = () => {
      if (cancelled) return;
      const audio = audioRef.current;
      if (!audio || audio.paused || audio.ended) {
        rafIdRef.current = null;
        return;
      }
      const nextTime = audio.currentTime;
      if (
        Number.isFinite(nextTime) &&
        Math.abs(nextTime - lastRafTimeRef.current) >= 0.015
      ) {
        lastRafTimeRef.current = nextTime;
        setCurrentTime(nextTime);
      }
      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    lastRafTimeRef.current = audioRef.current?.currentTime ?? -1;
    rafIdRef.current = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [isPlaying, audioSourceMode, resolvedAudioUrl]);

  // Auto-scroll active line smoothly into view inside the reader scroll container
  useEffect(() => {
    if (!autoScroll || !activeLineId) return;
    if (useCompactLayout && mobileTab !== 'text') return;
    const el = lineRefs.current[activeLineId];
    if (!el) return;

    const container = useCompactLayout
      ? mobileBodyScrollRef.current
      : desktopReaderScrollRef.current;

    if (container && typeof container.scrollTo === 'function') {
      const containerRect = container.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const relativeTop = elRect.top - containerRect.top + container.scrollTop;
      const comfortTop = container.scrollTop + 20;
      const comfortBottom =
        container.scrollTop + container.clientHeight - elRect.height - 32;

      if (relativeTop < comfortTop || relativeTop > comfortBottom) {
        const centeredTop = Math.max(
          0,
          relativeTop - Math.max(24, (container.clientHeight - elRect.height) * 0.34)
        );
        container.scrollTo({ top: centeredTop, behavior: 'smooth' });
      }
      return;
    }

    if (typeof el.scrollIntoView === 'function') {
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

  // Strictly force normal mode whenever Admin session is not active
  useEffect(() => {
    if (!isAdmin && proMode !== 'normal') {
      setProMode('normal');
      setHoveredWord(null);
      setHoldingPeek(false);
      setPinnedPeek(false);
    }
  }, [isAdmin, proMode]);

  useEffect(() => {
    setHoveredWord(null);
    setHoldingPeek(false);
    setPinnedPeek(false);
  }, [activeTextIndex, proMode]);

  useEffect(() => {
    return () => {
      if (hoverCloseTimerRef.current !== null) {
        window.clearTimeout(hoverCloseTimerRef.current);
      }
    };
  }, []);

  const effectiveProMode: TextProMode = isAdmin ? proMode : 'normal';
  const showImmersionTranslation = holdingPeek || pinnedPeek;

  const cancelHoverClose = useCallback(() => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  }, []);

  const scheduleHoverClose = useCallback(() => {
    cancelHoverClose();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setHoveredWord(null);
    }, 180);
  }, [cancelHoverClose]);

  const handleImmersionWordHover = useCallback(
    (
      word: string,
      entry: DictionaryEntry,
      rect: { top: number; left: number; width: number; height: number }
    ) => {
      cancelHoverClose();
      setHoveredWord({ word, entry, rect });
    },
    [cancelHoverClose]
  );

  const handleImmersionWordClick = useCallback(
    (
      word: string,
      entry: DictionaryEntry,
      rect: { top: number; left: number; width: number; height: number }
    ) => {
      cancelHoverClose();
      setHoveredWord({ word, entry, rect });
      if (shouldAutoSpeakWordLookup(autoPronounce, word)) {
        speakAutoChinese(word, speechRate);
      }
    },
    [autoPronounce, cancelHoverClose, speechRate]
  );

  const renderProModeToolbar = (compact = false) => {
    if (!isAdmin) {
      return (
        <span
          data-no-slide-scale="true"
          data-testid="text-admin-pro-locked"
          title="Đọc bản xứ (Pro) & Chép chính tả (Pro) chỉ dành cho tài khoản Admin"
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-amber-300/70 dark:border-amber-700/50 bg-amber-50/70 dark:bg-amber-950/30 text-[10px] sm:text-[11px] font-bold text-amber-800/85 dark:text-amber-300/85 select-none whitespace-nowrap"
        >
          <Lock className="w-3 h-3 shrink-0" />
          <span>👑 Admin Pro</span>
        </span>
      );
    }

    return (
      <div
        data-no-slide-scale="true"
        className="inline-flex items-center gap-1.5 flex-wrap"
      >
        <button
          type="button"
          data-testid="pro-immersion-btn"
          aria-pressed={effectiveProMode === 'immersion'}
          onClick={() => {
            setProMode((prev) => (prev === 'immersion' ? 'normal' : 'immersion'));
            if (useCompactLayout) setMobileTab('text');
          }}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
            effectiveProMode === 'immersion'
              ? 'bg-[#2E7D32] border-[#2E7D32] text-white shadow-xs'
              : 'bg-emerald-50/90 dark:bg-emerald-950/50 border-emerald-300/80 dark:border-emerald-700/70 text-[#2E7D32] dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
          }`}
        >
          <span aria-hidden="true">👁️</span>
          <span>{compact ? 'Bản xứ' : 'Đọc bản xứ (Pro)'}</span>
        </button>

        <button
          type="button"
          data-testid="pro-dictation-btn"
          aria-pressed={effectiveProMode === 'dictation'}
          onClick={() => {
            setProMode((prev) => (prev === 'dictation' ? 'normal' : 'dictation'));
            if (useCompactLayout) setMobileTab('text');
          }}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
            effectiveProMode === 'dictation'
              ? 'bg-amber-600 border-amber-600 text-white shadow-xs'
              : 'bg-amber-50/90 dark:bg-amber-950/50 border-amber-300/80 dark:border-amber-700/70 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/60'
          }`}
        >
          <span aria-hidden="true">✍️</span>
          <span>{compact ? 'Chính tả' : 'Chép chính tả (Pro)'}</span>
        </button>
      </div>
    );
  };

  const renderImmersionReader = () => (
    <div
      data-testid="immersion-reading-view"
      className="max-w-[66ch] mx-auto flex flex-col gap-3"
    >
      {/* Compact Immersion Top Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50/85 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/70 px-3 py-2">
        <span className="text-[11px] sm:text-xs font-bold text-[#1B5E20] dark:text-emerald-200">
          📖 Chế độ Đọc bản xứ · Di chuột hoặc chạm từ để tra nhanh + nghe phát âm
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="immersion-hold-peek-btn"
            onPointerDown={() => setHoldingPeek(true)}
            onPointerUp={() => setHoldingPeek(false)}
            onPointerLeave={() => setHoldingPeek(false)}
            onPointerCancel={() => setHoldingPeek(false)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-extrabold transition-colors cursor-pointer select-none ${
              holdingPeek
                ? 'bg-[#559E2D] border-[#559E2D] text-white'
                : 'bg-white dark:bg-slate-800 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-50'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Giữ xem dịch</span>
          </button>

          <button
            type="button"
            data-testid="immersion-toggle-peek-btn"
            aria-pressed={pinnedPeek}
            onClick={() => setPinnedPeek((prev) => !prev)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
              pinnedPeek
                ? 'bg-amber-500 border-amber-500 text-white'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400'
            }`}
          >
            {pinnedPeek ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>Ẩn dịch</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>Hiện dịch</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Book-like Spacious Chinese Text Surface (Zero Pinyin / Zero Translation unless peeked) */}
      <div className="rounded-2xl bg-[#FDFDF9] dark:bg-[#0F172A] border border-emerald-200/70 dark:border-slate-700/80 shadow-xs px-5 sm:px-8 py-5 sm:py-6 space-y-5">
        {activeText.lines.map((line, idx) => {
          const isActive = activeLineId === line.id;
          return (
            <div
              key={line.id}
              data-testid={`immersion-line-${idx}`}
              className={`rounded-xl px-3 py-2 transition-colors ${
                isActive
                  ? 'bg-emerald-50/90 dark:bg-emerald-950/45'
                  : 'hover:bg-slate-50/70 dark:hover:bg-slate-900/50'
              }`}
            >
              <div className="flex items-start gap-3">
                {!activeText.isMonologue && line.speaker && (
                  <span className="shrink-0 font-cn text-base sm:text-lg font-extrabold text-emerald-800 dark:text-emerald-300 pt-1.5 select-none">
                    {line.speaker}：
                  </span>
                )}
                <div className="flex-1 min-w-0">
                  <InteractiveChineseText
                    text={line.cn}
                    dict={dict}
                    vocabSet={vocabSet}
                    pinyinMode="none"
                    immersionMode={true}
                    baseColorClass="text-slate-900 dark:text-slate-100"
                    textSizeClass="text-[21px] sm:text-[24px] font-medium tracking-[0.03em]"
                    onWordClick={handleImmersionWordClick}
                    onWordHover={handleImmersionWordHover}
                    onWordLeave={scheduleHoverClose}
                  />

                  {showImmersionTranslation && (
                    <p
                      data-testid={`immersion-peek-translation-${idx}`}
                      className="mt-2 pt-2 border-t border-dashed border-emerald-200 dark:border-slate-700 text-xs sm:text-sm text-slate-600 dark:text-slate-300 italic leading-relaxed"
                    >
                      {line.vn}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderLinesList = () => (
    <div className="space-y-2">
      {activeText.lines.map((line, idx) => {
        const isRedSpeaker = line.speakerColor === 'red';
        const isActive = activeLineId === line.id;
        const isSingleSpeaking =
          singleLineSpeakingId === line.id ||
          matchesActiveSpeechText(activeSpeech.text, line.cn);
        const isVoiceAuraOn = isSingleSpeaking || (isPlaying && isActive);

        return (
          <article
            key={line.id}
            ref={(el) => {
              lineRefs.current[line.id] = el;
            }}
            data-testid={`dialogue-line-${idx}`}
            data-speaking={isActive || isSingleSpeaking ? 'true' : 'false'}
            data-voice-aura={isVoiceAuraOn ? 'true' : 'false'}
            onClick={() => handleClickLine(idx)}
            className={`group/line rounded-xl px-3.5 py-2.5 border transition-all cursor-pointer ${
              isVoiceAuraOn ? 'voice-aura-active' : ''
            } ${
              isActive || isSingleSpeaking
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
                className={`shrink-0 min-w-8 h-8 px-1.5 rounded-full inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  isVoiceAuraOn
                    ? 'bg-[#FF8F00] text-white'
                    : isActive
                      ? 'bg-[#559E2D]/15 text-[#2E7D32] dark:text-[#86EFAC] hover:bg-[#FF8F00] hover:text-white'
                      : 'text-slate-400 hover:text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-950/40'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5 shrink-0" />
                {isVoiceAuraOn && <VoiceWaveBars tone="white" />}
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
          const isVocabSpeaking = matchesActiveSpeechText(activeSpeech.text, v.hanzi);

          return (
            <div
              key={`${v.stt}-${v.hanzi}`}
              data-testid={`text-vocab-card-${v.hanzi}`}
              data-vocab-highlighted={isHighlighted ? 'true' : 'false'}
              data-voice-aura={isVocabSpeaking ? 'true' : 'false'}
              className={`rounded-xl p-2.5 border transition-all ${
                isVocabSpeaking ? 'voice-aura-active' : ''
              } ${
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
                    className={`min-w-7 h-7 px-1.5 rounded-lg inline-flex items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                      isVocabSpeaking
                        ? 'bg-emerald-500 text-white'
                        : 'text-[#FF8F00] bg-amber-50/80 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                    {isVocabSpeaking && <VoiceWaveBars tone="white" />}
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
            const t = e.currentTarget.currentTime;
            lastRafTimeRef.current = t;
            setCurrentTime(t);
          }
        }}
        onSeeked={(e) => {
          if (audioSourceMode === 'mp3') {
            const t = e.currentTarget.currentTime;
            lastRafTimeRef.current = t;
            setCurrentTime(t);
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

      {/* Main Content Area: 2-Column on Desktop (68% / 32%) | Ultra-Compact on Mobile (< 768px) */}
      {useCompactLayout ? (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* Ultra-Compact Mobile Header: Title + Chinese Context ONLY + Clickable Circular Logo Mode Menu */}
          <div className="shrink-0 bg-white dark:bg-[#181F26] border-b border-slate-200/90 dark:border-slate-700 px-3 py-1.5 flex items-center justify-between gap-2 relative z-30">
            <div className="min-w-0 flex items-baseline gap-1.5 truncate">
              <span className="font-kaiti text-lg font-extrabold text-[#D32F2F] dark:text-[#F87171] shrink-0 leading-none">
                {activeText.titleCn}
              </span>
              <span className="italic text-xs text-slate-600 dark:text-slate-300 font-cn truncate">
                {activeText.subtitleCn}
              </span>
            </div>

            {/* Interactive Circular "汉语 của Nguyên" Logo containing all 5 TextDialogue modes */}
            {(() => {
              const logoDot = getTextDialogueLogoDotStatus({
                mobileTab,
                autoScroll,
                proMode:
                  effectiveProMode === 'immersion'
                    ? 'native'
                    : effectiveProMode === 'dictation'
                      ? 'dictation'
                      : 'normal',
              });
              return (
                <div
                  ref={logoMenuRef}
                  data-no-slide-scale="true"
                  className="relative shrink-0"
                >
                  <button
                    type="button"
                    data-testid="text-logo-menu-btn"
                    aria-expanded={logoMenuOpen}
                    aria-haspopup="menu"
                    aria-label="Mở menu chế độ Bài khóa (Bài khóa, Từ mới, Auto-scroll, Bản xứ, Chính tả)"
                    title="Chế độ Bài khóa & Tiện ích"
                    onClick={() => setLogoMenuOpen((prev) => !prev)}
                    className={`relative inline-flex items-center justify-center rounded-full p-0.5 transition-transform active:scale-95 cursor-pointer ${
                      logoMenuOpen
                        ? 'ring-2 ring-[#559E2D] dark:ring-emerald-400'
                        : 'hover:scale-105'
                    }`}
                  >
                    <div className="scale-[0.84] origin-center -m-1">
                      <NhatTamBadge size="xs" curriculum={curriculum} />
                    </div>
                    {logoDot.active && (
                      <span
                        data-testid="text-logo-active-dot"
                        data-dot-tone={logoDot.tone}
                        aria-hidden="true"
                        className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-[#181F26] shadow-xs ${
                          logoDot.tone === 'amber'
                            ? 'bg-amber-400 animate-pulse'
                            : 'bg-emerald-500'
                        }`}
                      />
                    )}
                  </button>

                  {logoMenuOpen && (
                    <div
                      role="menu"
                      aria-label="Tùy chọn chế độ Bài khóa"
                      data-testid="text-logo-mode-popover"
                      className="absolute right-0 top-full mt-1.5 z-50 w-60 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] shadow-2xl p-2 space-y-1 ios-pop-in"
                    >
                      <div className="px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-400">
                        Chế độ hiển thị Bài khóa
                      </div>

                      {/* 1. Bài khóa */}
                      <button
                        type="button"
                        role="menuitemradio"
                        data-testid="logo-menu-tab-text"
                        aria-checked={effectiveProMode === 'normal' && mobileTab === 'text'}
                        onClick={() => {
                          setProMode('normal');
                          setMobileTab('text');
                          setLogoMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          effectiveProMode === 'normal' && mobileTab === 'text'
                            ? 'bg-[#559E2D] text-white'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <span aria-hidden="true">📖</span>
                          <span>Bài khóa</span>
                        </span>
                        {effectiveProMode === 'normal' && mobileTab === 'text' && (
                          <Check className="w-3.5 h-3.5 shrink-0" />
                        )}
                      </button>

                      {/* 2. Từ mới (N) */}
                      <button
                        type="button"
                        role="menuitemradio"
                        data-testid="logo-menu-tab-vocab"
                        aria-checked={effectiveProMode === 'normal' && mobileTab === 'vocab'}
                        onClick={() => {
                          setProMode('normal');
                          setMobileTab('vocab');
                          setLogoMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          effectiveProMode === 'normal' && mobileTab === 'vocab'
                            ? 'bg-[#559E2D] text-white'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <BookMarked className="w-3.5 h-3.5 shrink-0" />
                          <span>Từ mới ({textVocab.length})</span>
                        </span>
                        {effectiveProMode === 'normal' && mobileTab === 'vocab' && (
                          <Check className="w-3.5 h-3.5 shrink-0" />
                        )}
                      </button>

                      {/* 3. Auto-scroll */}
                      <button
                        type="button"
                        role="menuitemcheckbox"
                        data-testid="logo-menu-autoscroll"
                        aria-checked={autoScroll}
                        onClick={() => setAutoScroll((prev) => !prev)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          autoScroll
                            ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 text-[#2E7D32] dark:text-emerald-300 border border-[#8CC63F]/50 dark:border-emerald-700/60'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <ArrowDownToLine className="w-3.5 h-3.5 shrink-0" />
                          <span>Auto-scroll</span>
                        </span>
                        <span className="text-[10px] font-extrabold uppercase">
                          {autoScroll ? 'Bật' : 'Tắt'}
                        </span>
                      </button>

                      {/* 3b. Analog lead-time slider (0.5s - 1.5s) nested inside Logo menu */}
                      <div
                        data-testid="mobile-autoscroll-lead-panel"
                        data-no-slide-scale="true"
                        onClick={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                        onPointerDown={(e) => e.stopPropagation()}
                        onTouchStart={(e) => e.stopPropagation()}
                        className={`px-2.5 py-2 rounded-xl border transition-colors ${
                          autoScroll
                            ? 'bg-[#F4FBF1] dark:bg-emerald-950/35 border-[#8CC63F]/45 dark:border-emerald-700/50'
                            : 'bg-slate-50/90 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700/70 opacity-80'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                            Độ sớm lời
                          </span>
                          <span
                            data-testid="mobile-autoscroll-lead-value"
                            className="px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-900/90 border border-[#8CC63F]/45 dark:border-emerald-700/60 text-[10px] font-extrabold text-[#2E7D32] dark:text-emerald-300 tabular-nums"
                          >
                            {formatAutoScrollLeadLabel(autoScrollLeadSec)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-400 tabular-nums shrink-0">
                            0.5s
                          </span>
                          <input
                            type="range"
                            aria-label="Chỉnh độ sớm lời và Auto-scroll (0.5 đến 1.5 giây)"
                            data-testid="mobile-autoscroll-lead-slider"
                            min={MIN_AUTOSCROLL_LEAD_SEC}
                            max={MAX_AUTOSCROLL_LEAD_SEC}
                            step={AUTOSCROLL_LEAD_STEP_SEC}
                            value={autoScrollLeadSec}
                            onChange={(e) =>
                              handleChangeAutoScrollLead(Number(e.target.value))
                            }
                            onInput={(e) =>
                              handleChangeAutoScrollLead(
                                Number((e.target as HTMLInputElement).value)
                              )
                            }
                            className="w-full h-1.5 rounded-full appearance-none bg-emerald-200/90 dark:bg-slate-700 accent-[#559E2D] dark:accent-emerald-400 cursor-pointer touch-none"
                          />
                          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-400 tabular-nums shrink-0">
                            1.5s
                          </span>
                        </div>
                      </div>

                      <div className="h-px bg-slate-200/80 dark:bg-slate-700/80 my-1" />

                      {/* 4. 👁️ Bản xứ */}
                      <button
                        type="button"
                        role="menuitemcheckbox"
                        data-testid="pro-immersion-btn"
                        aria-checked={effectiveProMode === 'immersion'}
                        disabled={!isAdmin}
                        onClick={() => {
                          if (!isAdmin) return;
                          setProMode((prev) =>
                            prev === 'immersion' ? 'normal' : 'immersion'
                          );
                          setMobileTab('text');
                          setLogoMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                          !isAdmin
                            ? 'opacity-65 cursor-not-allowed text-amber-800 dark:text-amber-300 bg-amber-50/50 dark:bg-amber-950/25'
                            : effectiveProMode === 'immersion'
                              ? 'bg-[#2E7D32] text-white cursor-pointer'
                              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <span aria-hidden="true">👁️</span>
                          <span>Bản xứ</span>
                        </span>
                        {!isAdmin ? (
                          <Lock className="w-3 h-3 shrink-0" />
                        ) : effectiveProMode === 'immersion' ? (
                          <Check className="w-3.5 h-3.5 shrink-0" />
                        ) : null}
                      </button>

                      {/* 5. ✍️ Chính tả */}
                      <button
                        type="button"
                        role="menuitemcheckbox"
                        data-testid="pro-dictation-btn"
                        aria-checked={effectiveProMode === 'dictation'}
                        disabled={!isAdmin}
                        onClick={() => {
                          if (!isAdmin) return;
                          setProMode((prev) =>
                            prev === 'dictation' ? 'normal' : 'dictation'
                          );
                          setMobileTab('text');
                          setLogoMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                          !isAdmin
                            ? 'opacity-65 cursor-not-allowed text-amber-800 dark:text-amber-300 bg-amber-50/50 dark:bg-amber-950/25'
                            : effectiveProMode === 'dictation'
                              ? 'bg-amber-600 text-white cursor-pointer'
                              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <span aria-hidden="true">✍️</span>
                          <span>Chính tả</span>
                        </span>
                        {!isAdmin ? (
                          <Lock className="w-3 h-3 shrink-0" />
                        ) : effectiveProMode === 'dictation' ? (
                          <Check className="w-3.5 h-3.5 shrink-0" />
                        ) : null}
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Mobile Active Tab Body */}
          <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
            <ElasticEdgeGlow
              scrollRef={mobileBodyScrollRef}
              bindKey={`mob-${activeText.index}-${effectiveProMode}-${mobileTab}`}
              testIdPrefix="text-elastic-glow"
            />
            <div
              ref={mobileBodyScrollRef}
              data-testid="text-scroll-container"
              className="flex-1 min-h-0 overflow-y-auto slide-scroll px-3 py-2"
            >
              {effectiveProMode === 'dictation' ? (
                <DictationProPanel
                  curriculum={curriculum}
                  lessonId={lessonId}
                  activeText={activeText}
                  dict={dict}
                  resolvedAudioUrl={resolvedAudioUrl}
                  isPlayingFullAudio={isPlaying}
                  onToggleFullAudio={handleTogglePlay}
                  isAdmin={isAdmin}
                  isMobileMode={true}
                />
              ) : effectiveProMode === 'immersion' ? (
                renderImmersionReader()
              ) : mobileTab === 'text' ? (
                renderLinesList()
              ) : (
                renderVocabCards()
              )}
            </div>
          </div>
        </div>
      ) : (
        <div
          data-testid="text-two-column-layout"
          className="flex-1 min-h-0 flex overflow-hidden"
        >
          {/* Left Column (68% normal | 100% in Pro Immersion/Dictation focus mode) */}
          <section
            aria-label="Khung đọc bài khóa tương tác"
            data-testid="text-reader-column"
            className={`${
              effectiveProMode === 'normal' ? 'w-[68%] border-r' : 'w-full'
            } flex flex-col min-h-0 border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#181F26]`}
          >
            {/* Left Column Header: Title + Italic Context + Admin Pro Modes + Auto-scroll */}
            <div
              className={`shrink-0 px-5 pt-3 pb-2.5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 ${
                effectiveProMode !== 'normal' ? 'pr-16' : ''
              }`}
            >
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

              <div className="shrink-0 flex flex-col items-end gap-1.5 mt-0.5">
                <div className="flex items-center flex-wrap justify-end gap-1.5">
                  {renderProModeToolbar(false)}

                  {effectiveProMode === 'normal' && (
                    <div
                      data-no-slide-scale="true"
                      data-testid="desktop-autoscroll-control"
                      className={`shrink-0 inline-flex items-center rounded-lg border overflow-hidden transition-colors ${
                        autoScroll
                          ? 'bg-[#E8F5E9] border-[#8CC63F]/60 text-[#2E7D32] dark:bg-[#1A3327] dark:border-[#4ADE80]/40 dark:text-[#86EFAC]'
                          : 'bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                      }`}
                    >
                      <button
                        type="button"
                        data-testid="auto-scroll-toggle"
                        aria-pressed={autoScroll}
                        onClick={() => {
                          setAutoScroll((prev) => {
                            const next = !prev;
                            setDesktopLeadOpen(next);
                            return next;
                          });
                        }}
                        className="inline-flex items-center gap-1.5 pl-2.5 pr-2 py-1 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap hover:brightness-95"
                      >
                        <ArrowDownToLine className="w-3.5 h-3.5 shrink-0" />
                        <span>Auto-scroll</span>
                      </button>
                      <button
                        type="button"
                        data-testid="auto-scroll-lead-toggle"
                        aria-expanded={desktopLeadOpen}
                        aria-label="Mở hoặc đóng thanh chỉnh độ sớm lời Auto-scroll"
                        title={`Độ sớm lời & Auto-scroll: ${formatAutoScrollLeadLabel(autoScrollLeadSec)}`}
                        onClick={() => setDesktopLeadOpen((prev) => !prev)}
                        className={`inline-flex items-center gap-0.5 px-1.5 py-1 border-l text-[10px] font-extrabold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                          autoScroll
                            ? 'border-[#8CC63F]/45 dark:border-[#4ADE80]/30 hover:bg-[#D8F0D8] dark:hover:bg-emerald-900/50'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/70'
                        }`}
                      >
                        <span>{formatAutoScrollLeadLabel(autoScrollLeadSec)}</span>
                        <ChevronDown
                          className={`w-3 h-3 shrink-0 transition-transform duration-200 ${
                            desktopLeadOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                  )}
                </div>

                {effectiveProMode === 'normal' && desktopLeadOpen && (
                  <div
                    data-no-slide-scale="true"
                    data-testid="desktop-autoscroll-lead-panel"
                    onClick={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border text-[10px] transition-colors ${
                      autoScroll
                        ? 'bg-[#F4FBF1] border-[#8CC63F]/45 text-slate-700 dark:bg-[#13261E] dark:border-emerald-700/45 dark:text-slate-200'
                        : 'bg-slate-50/90 border-slate-200 text-slate-500 dark:bg-slate-800/80 dark:border-slate-700 dark:text-slate-400'
                    }`}
                  >
                    <span className="font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      Sớm lời
                    </span>
                    <span className="font-semibold text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
                      0.5s
                    </span>
                    <input
                      type="range"
                      aria-label="Chỉnh độ sớm lời và Auto-scroll (0.5 đến 1.5 giây)"
                      data-testid="desktop-autoscroll-lead-slider"
                      min={MIN_AUTOSCROLL_LEAD_SEC}
                      max={MAX_AUTOSCROLL_LEAD_SEC}
                      step={AUTOSCROLL_LEAD_STEP_SEC}
                      value={autoScrollLeadSec}
                      onChange={(e) =>
                        handleChangeAutoScrollLead(Number(e.target.value))
                      }
                      onInput={(e) =>
                        handleChangeAutoScrollLead(
                          Number((e.target as HTMLInputElement).value)
                        )
                      }
                      className="w-24 sm:w-28 h-1.5 rounded-full appearance-none bg-emerald-200/90 dark:bg-slate-700 accent-[#559E2D] dark:accent-emerald-400 cursor-pointer"
                    />
                    <span className="font-semibold text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
                      1.5s
                    </span>
                    <span
                      data-testid="desktop-autoscroll-lead-value"
                      className="min-w-[40px] text-right font-extrabold text-[#2E7D32] dark:text-emerald-300 tabular-nums"
                    >
                      {formatAutoScrollLeadLabel(autoScrollLeadSec)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Scrollable Sentences / Immersion Book Reader / Dictation Workspace */}
            <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
              <ElasticEdgeGlow
                scrollRef={desktopReaderScrollRef}
                bindKey={`desk-${activeText.index}-${effectiveProMode}`}
                testIdPrefix="text-elastic-glow"
              />
              <div
                ref={desktopReaderScrollRef}
                data-testid="text-scroll-container"
                className="flex-1 min-h-0 overflow-y-auto slide-scroll px-5 py-3"
              >
                {effectiveProMode === 'dictation' ? (
                  <div className="max-w-3xl mx-auto">
                    <DictationProPanel
                      curriculum={curriculum}
                      lessonId={lessonId}
                      activeText={activeText}
                      dict={dict}
                      resolvedAudioUrl={resolvedAudioUrl}
                      isPlayingFullAudio={isPlaying}
                      onToggleFullAudio={handleTogglePlay}
                      isAdmin={isAdmin}
                      isMobileMode={false}
                    />
                  </div>
                ) : effectiveProMode === 'immersion' ? (
                  renderImmersionReader()
                ) : (
                  renderLinesList()
                )}
              </div>
            </div>
          </section>

          {/* Right Column (~32%): New Vocabulary for Active Text (Normal mode only — ZERO visual icons here) */}
          {effectiveProMode === 'normal' && (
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
              <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
                <ElasticEdgeGlow
                  scrollRef={desktopVocabScrollRef}
                  bindKey={`vocab-${activeText.index}`}
                  testIdPrefix="text-vocab-elastic-glow"
                />
                <div
                  ref={desktopVocabScrollRef}
                  className="flex-1 min-h-0 overflow-y-auto slide-scroll p-3"
                >
                  {renderVocabCards()}
                </div>
              </div>
            </aside>
          )}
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
      {/* Floating Quick-Lookup Tooltip for Admin Pro Immersion Reading */}
      {isAdmin && effectiveProMode === 'immersion' && (
        <ImmersionWordTooltip
          activeWord={hoveredWord}
          speechRate={speechRate}
          onMouseEnter={cancelHoverClose}
          onMouseLeave={scheduleHoverClose}
          onClose={() => setHoveredWord(null)}
        />
      )}
    </div>
  );
}
