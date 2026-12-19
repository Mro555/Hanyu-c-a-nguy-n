import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Check,
  Eye,
  Keyboard,
  Languages,
  Lightbulb,
  Loader2,
  Mic,
  MicOff,
  Phone,
  RefreshCw,
  Send,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  DictionaryEntry,
  LessonData,
  PinyinDisplayMode,
} from '../../types/lesson';
import {
  buildOfflineLessonDialogue,
  detectUsedTargetWords,
  FlashcardItem,
  OfflineDialogueTurn,
  SpeakingSampleReply,
} from '../../utils/flashcardEngine';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import {
  isSpeechRecognitionSupported,
  RecognitionController,
  startChineseRecognition,
} from '../../utils/speechPractice';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';
import { TonePinyin } from '../shared/TonePinyin';

interface DialogueRoleplayModeProps {
  deck: FlashcardItem[];
  lesson: LessonData;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  speechRate: number;
  isMobileMode?: boolean;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
  onExit: () => void;
}

interface ChatMessage {
  id: string;
  role: 'ai' | 'user';
  cn: string;
  pinyin?: string;
  vn?: string;
  feedbackVn?: string;
  matchedWords?: string[];
}

interface AiApiResponse {
  replyCn: string;
  replyPinyin: string;
  replyVn: string;
  hintVn: string;
  feedbackVn?: string;
  suggestedReplies?: SpeakingSampleReply[];
  error?: string;
}

export function DialogueRoleplayMode({
  deck,
  lesson,
  dict,
  vocabSet,
  pinyinMode,
  speechRate,
  isMobileMode = false,
  onWordClick,
  onExit,
}: DialogueRoleplayModeProps) {
  // Phase 1: Setup Screen vs Phase 2: Active Conversation
  const [stage, setStage] = useState<'setup' | 'active'>('setup');

  // Setup state
  const [language, setLanguage] = useState<'Chinese'>('Chinese');
  const [level, setLevel] = useState<'HSK 2' | 'HSK 3' | 'HSK 4'>('HSK 3');
  const [topicPreset, setTopicPreset] = useState<string>('auto');
  const [customTopic, setCustomTopic] = useState<string>('');
  const [selectedWordSet, setSelectedWordSet] = useState<Set<string>>(
    () => new Set(deck.slice(0, 5).map((c) => c.hanzi))
  );

  // Sync default selected words when lesson/deck changes
  useEffect(() => {
    setSelectedWordSet(new Set(deck.slice(0, 5).map((c) => c.hanzi)));
    setStage('setup');
    setTopicPreset('auto');
    setCustomTopic('');
  }, [lesson.id, deck]);

  const targetWords = useMemo(() => {
    const picked = deck.filter((c) => selectedWordSet.has(c.hanzi));
    return picked.length > 0 ? picked : deck.slice(0, 5);
  }, [deck, selectedWordSet]);

  const scenarios = useMemo(() => {
    const list: { id: string; label: string; topicText: string }[] = [
      {
        id: 'auto',
        label: `Tự động theo bộ từ (Bài ${lesson.id}: ${lesson.titleCn})`,
        topicText: `${lesson.titleCn} (${lesson.titleVn})`,
      },
    ];
    lesson.texts.forEach((t) => {
      list.push({
        id: `text-${t.index}`,
        label: `${t.titleCn}: ${t.subtitleVn || t.subtitleCn}`,
        topicText: `${t.titleCn} - ${t.subtitleCn} (${t.subtitleVn})`,
      });
    });
    return list;
  }, [lesson]);

  const [scenarioIdx, setScenarioIdx] = useState(0);

  const resolvedTopic = useMemo(() => {
    if (customTopic.trim()) return customTopic.trim();
    const preset = scenarios.find((s) => s.id === topicPreset) ?? scenarios[0];
    return preset?.topicText ?? `${lesson.titleCn} (${lesson.titleVn})`;
  }, [customTopic, scenarios, topicPreset, lesson.titleCn, lesson.titleVn]);

  // Active Conversation state
  const [conversationSource, setConversationSource] = useState<'ai' | 'script'>('ai');
  const [uiMode, setUiMode] = useState<'call' | 'chat'>('call');
  const [useOfflineScript, setUseOfflineScript] = useState(false);
  const [offlineStep, setOfflineStep] = useState(0);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [usedWords, setUsedWords] = useState<Set<string>>(new Set());
  const [currentHintVn, setCurrentHintVn] = useState('');
  const [suggestedReplies, setSuggestedReplies] = useState<SpeakingSampleReply[]>([]);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [apiError, setApiError] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  // Left utility panel toggles
  const [showQuestionText, setShowQuestionText] = useState(false);
  const [showQuestionVn, setShowQuestionVn] = useState(false);
  const [showHintPanel, setShowHintPanel] = useState(false);
  const [showIdeasPanel, setShowIdeasPanel] = useState(false);

  // Voice & Chat Input
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [micNote, setMicNote] = useState('');
  const recRef = useRef<RecognitionController | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const offlineTurns: OfflineDialogueTurn[] = useMemo(
    () => buildOfflineLessonDialogue(lesson, targetWords, scenarioIdx),
    [lesson, targetWords, scenarioIdx]
  );

  const latestAiMsg = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'ai') return messages[i];
    }
    return null;
  }, [messages]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, uiMode]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recRef.current?.stop();
      abortRef.current?.abort();
    };
  }, []);

  const speakAiUtterance = useCallback(
    (text: string) => {
      stopSpeaking();
      setIsAiSpeaking(true);
      speakChinese(text, speechRate);
      // Estimate duration cleanly so the wave animation calms down after speech
      const estMs = Math.max(1600, Math.min(7500, text.length * 260));
      window.setTimeout(() => setIsAiSpeaking(false), estMs);
    },
    [speechRate]
  );

  const startOfflineConversation = useCallback(
    (nextScenarioIdx: number) => {
      abortRef.current?.abort();
      setIsLoadingAi(false);
      const turns = buildOfflineLessonDialogue(lesson, targetWords, nextScenarioIdx);
      const first = turns[0];
      setUseOfflineScript(true);
      setOfflineStep(0);
      setApiError('');
      setUsedWords(new Set());
      setShowQuestionText(true);
      setShowQuestionVn(false);
      setShowHintPanel(false);
      setShowIdeasPanel(false);
      setCurrentHintVn(first.hintVn);
      setSuggestedReplies(first.suggestedReplies);
      setMessages([
        {
          id: `ai-off-0-${Date.now()}`,
          role: 'ai',
          cn: first.aiCn,
          pinyin: first.aiPinyin,
          vn: first.aiVn,
        },
      ]);
      speakAiUtterance(first.aiCn);
    },
    [lesson, targetWords, speakAiUtterance]
  );

  const callAiTurn = useCallback(
    async (
      userText: string,
      priorMessages: ChatMessage[],
      isOpening: boolean,
      topicOverride?: string
    ) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const timer = window.setTimeout(() => controller.abort(), 15000);

      setIsLoadingAi(true);
      setApiError('');
      try {
        const res = await fetch('/api/ai/conversation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            level,
            topic: topicOverride ?? resolvedTopic,
            targetWords: targetWords.map((w) => ({
              hanzi: w.hanzi,
              pinyin: w.pinyin,
              meaning: w.meaning,
            })),
            history: priorMessages.map((m) => ({ role: m.role, cn: m.cn })),
            userMessage: userText,
            isOpening,
          }),
        });

        const data = (await res.json()) as AiApiResponse;
        if (!res.ok || !data.replyCn) {
          throw new Error(
            data.error || 'Không thể nhận phản hồi từ gia sư AI. Vui lòng thử lại.'
          );
        }

        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          role: 'ai',
          cn: data.replyCn,
          pinyin: data.replyPinyin,
          vn: data.replyVn,
          feedbackVn: data.feedbackVn,
        };
        setMessages((prev) => [...prev, aiMsg]);
        setCurrentHintVn(data.hintVn ?? '');
        setSuggestedReplies(data.suggestedReplies ?? []);
        speakAiUtterance(data.replyCn);
      } catch (err) {
        if (controller.signal.aborted && abortRef.current !== controller) {
          return;
        }
        const msg =
          err instanceof Error && err.name === 'AbortError'
            ? 'Kết nối gia sư AI quá thời gian chờ. Bạn có thể chuyển nhanh sang kịch bản bài khóa.'
            : err instanceof Error
              ? err.message
              : 'Lỗi kết nối dịch vụ hội thoại AI.';
        setApiError(msg);
      } finally {
        window.clearTimeout(timer);
        if (abortRef.current === controller) {
          setIsLoadingAi(false);
        }
      }
    },
    [level, resolvedTopic, targetWords, speakAiUtterance]
  );

  const handleStartSession = () => {
    stopSpeaking();
    setStage('active');
    setUiMode('call');
    setMessages([]);
    setUsedWords(new Set());
    setApiError('');
    setMicNote('');
    setShowQuestionText(false);
    setShowQuestionVn(false);
    setShowHintPanel(false);
    setShowIdeasPanel(false);
    if (conversationSource === 'script') {
      startOfflineConversation(scenarioIdx);
    } else {
      setUseOfflineScript(false);
      void callAiTurn('', [], true);
    }
  };

  const handleSwitchScenario = () => {
    stopSpeaking();
    recRef.current?.stop();
    setIsListening(false);
    const nextIdx = (scenarioIdx + 1) % scenarios.length;
    setScenarioIdx(nextIdx);
    const nextScenario = scenarios[nextIdx];
    setTopicPreset(nextScenario.id);
    setCustomTopic('');
    setMessages([]);
    setUsedWords(new Set());
    setApiError('');
    if (useOfflineScript) {
      startOfflineConversation(nextIdx);
    } else {
      void callAiTurn('', [], true, nextScenario.topicText);
    }
  };

  const handleSendUserUtterance = useCallback(
    (rawText: string) => {
      const cleaned = rawText.trim();
      if (!cleaned || isLoadingAi) return;

      const matched = detectUsedTargetWords(cleaned, targetWords);
      if (matched.length > 0) {
        setUsedWords((prev) => {
          const next = new Set(prev);
          matched.forEach((w) => next.add(w));
          return next;
        });
      }

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        cn: cleaned,
        matchedWords: matched,
      };
      const updatedHistory = [...messages, userMsg];
      setMessages(updatedHistory);
      setChatInput('');
      setInterimText('');
      setMicNote('');

      if (useOfflineScript) {
        const nextStep = (offlineStep + 1) % offlineTurns.length;
        setOfflineStep(nextStep);
        const nextTurn = offlineTurns[nextStep];
        const aiMsg: ChatMessage = {
          id: `ai-off-${Date.now()}`,
          role: 'ai',
          cn: nextTurn.aiCn,
          pinyin: nextTurn.aiPinyin,
          vn: nextTurn.aiVn,
          feedbackVn:
            matched.length > 0
              ? `Tuyệt lắm! Bạn đã dùng trúng từ mục tiêu: ${matched.join(', ')}.`
              : 'Bạn đã phản xạ tốt! Thử lồng thêm các từ mục tiêu ở cột bên trái nhé.',
        };
        setMessages((prev) => [...prev, aiMsg]);
        setCurrentHintVn(nextTurn.hintVn);
        setSuggestedReplies(nextTurn.suggestedReplies);
        speakAiUtterance(nextTurn.aiCn);
      } else {
        void callAiTurn(cleaned, updatedHistory, false);
      }
    },
    [
      isLoadingAi,
      targetWords,
      messages,
      useOfflineScript,
      offlineStep,
      offlineTurns,
      speakAiUtterance,
      callAiTurn,
    ]
  );

  const handleToggleInterruptMic = useCallback(() => {
    stopSpeaking();
    setIsAiSpeaking(false);

    if (isListening) {
      recRef.current?.stop();
      setIsListening(false);
      return;
    }

    setMicNote('');
    setInterimText('');
    if (!isSpeechRecognitionSupported()) {
      setMicNote(
        'Trình duyệt không hỗ trợ Web Speech API. Bạn có thể chuyển sang "Chế độ chat" để nhắn tin trực tiếp.'
      );
      return;
    }

    setIsListening(true);
    recRef.current = startChineseRecognition({
      onInterim: (t) => setInterimText(t),
      onFinal: (t) => {
        setInterimText('');
        if (uiMode === 'chat') {
          setChatInput((prev) => (prev ? `${prev} ${t}` : t));
        } else {
          handleSendUserUtterance(t);
        }
      },
      onError: (msg) => setMicNote(msg),
      onEnd: () => setIsListening(false),
    });
  }, [isListening, uiMode, handleSendUserUtterance]);

  // Enter hotkey for "Chạm để ngắt lời [Enter]" when in AI Call mode
  useEffect(() => {
    if (stage !== 'active' || uiMode !== 'call') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Enter') {
        e.preventDefault();
        handleToggleInterruptMic();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, uiMode, handleToggleInterruptMic]);

  const toggleSelectWord = (hanzi: string) => {
    setSelectedWordSet((prev) => {
      const next = new Set(prev);
      if (next.has(hanzi)) {
        if (next.size > 1) next.delete(hanzi);
      } else {
        next.add(hanzi);
      }
      return next;
    });
  };

  /* ============================================================================
     STAGE 1: SETUP SCREEN (Màn hình thiết lập trước khi bắt đầu)
     ============================================================================ */
  if (stage === 'setup') {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onExit();
            }}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại</span>
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 sm:p-7 shadow-sm space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50">
              Chế độ Hội thoại
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Tùy chỉnh cài đặt học tập của bạn trước khi bắt đầu
            </p>
          </div>

          {/* Language & Level Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="dialogue-lang-select"
                className="block text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                Ngôn ngữ
              </label>
              <select
                id="dialogue-lang-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'Chinese')}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#559E2D]"
              >
                <option value="Chinese">Chinese (Tiếng Trung · 中文)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="dialogue-level-select"
                className="block text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                Cấp độ
              </label>
              <select
                id="dialogue-level-select"
                value={level}
                onChange={(e) => setLevel(e.target.value as 'HSK 2' | 'HSK 3' | 'HSK 4')}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#559E2D]"
              >
                <option value="HSK 2">HSK 2</option>
                <option value="HSK 3">HSK 3</option>
                <option value="HSK 4">HSK 4</option>
              </select>
            </div>
          </div>

          {/* Topic Selection */}
          <div className="space-y-2">
            <label
              htmlFor="dialogue-topic-select"
              className="block text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              Chủ đề hội thoại
            </label>
            <select
              id="dialogue-topic-select"
              value={topicPreset}
              onChange={(e) => {
                setTopicPreset(e.target.value);
                setCustomTopic('');
              }}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#559E2D]"
            >
              {scenarios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="Hoặc tự nhập tình huống muốn luyện (ví dụ: Đón bạn ở sân bay, Gọi món ở nhà hàng)..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#559E2D]"
            />
          </div>

          {/* Vocabulary Filter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Lọc từ vựng muốn luyện ({targetWords.length} từ đang chọn)
              </span>
              <div className="flex items-center gap-2 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedWordSet(new Set(deck.slice(0, 5).map((c) => c.hanzi)))
                  }
                  className="text-[#2E7D32] dark:text-emerald-300 hover:underline cursor-pointer"
                >
                  5 từ đầu
                </button>
                <span className="text-slate-300 dark:text-slate-600">|</span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedWordSet(new Set(deck.slice(0, 12).map((c) => c.hanzi)))
                  }
                  className="text-[#2E7D32] dark:text-emerald-300 hover:underline cursor-pointer"
                >
                  Chọn nhiều (12)
                </button>
              </div>
            </div>

            <div className="max-h-44 overflow-y-auto slide-scroll rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 p-2.5 flex flex-wrap gap-1.5">
              {deck.map((item) => {
                const checked = selectedWordSet.has(item.hanzi);
                return (
                  <button
                    key={item.hanzi}
                    type="button"
                    onClick={() => toggleSelectWord(item.hanzi)}
                    aria-pressed={checked}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      checked
                        ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                        checked
                          ? 'bg-[#559E2D] border-[#559E2D] text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {checked && <Check className="w-2.5 h-2.5" />}
                    </span>
                    <span className="font-cn text-sm">{item.hanzi}</span>
                    <span className="text-[10px] font-medium opacity-75">
                      {item.pinyin}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conversation Partner Mode */}
          <div className="space-y-1.5">
            <span className="block text-xs font-bold text-slate-700 dark:text-slate-200">
              Chế độ đối thoại
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConversationSource('ai')}
                aria-pressed={conversationSource === 'ai'}
                className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  conversationSource === 'ai'
                    ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                Gia sư AI (Gemini)
              </button>
              <button
                type="button"
                onClick={() => setConversationSource('script')}
                aria-pressed={conversationSource === 'script'}
                className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  conversationSource === 'script'
                    ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                Kịch bản bài khóa (tức thì)
              </button>
            </div>
          </div>

          {/* Primary Start Button */}
          <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={handleStartSession}
              className="flex-1 min-h-[48px] rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm sm:text-base font-extrabold shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              Bắt đầu
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ============================================================================
     STAGE 2: ACTIVE CONVERSATION SCREEN (AI Call + Chat Mode)
     ============================================================================ */
  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Header: × Exit, Title, Switch Scenario */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              recRef.current?.stop();
              setStage('setup');
            }}
            aria-label="Thoát luyện hội thoại AI"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-[#D32F2F] hover:text-[#D32F2F] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-50 truncate">
              Luyện hội thoại AI
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {level} · {resolvedTopic}
              {useOfflineScript ? ' · Kịch bản bài khóa' : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!useOfflineScript && (isLoadingAi || apiError) && (
            <button
              type="button"
              onClick={() => startOfflineConversation(scenarioIdx)}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E8F5E9] dark:bg-emerald-950/60 border border-[#559E2D] text-xs font-bold text-[#2E7D32] dark:text-emerald-300 hover:bg-[#DCECD3] cursor-pointer shrink-0"
            >
              <span>Kịch bản bài khóa</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleSwitchScenario}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Đổi tình huống</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid: Left (Vocab Tracker + 5 Utility Buttons) | Right (AI Call Orb OR Chat Bubbles) */}
      <div
        className={`grid gap-4 ${
          isMobileMode ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        {/* LEFT COLUMN: Target Vocabulary Chips & 5 Utility Buttons */}
        <div
          className={`${
            isMobileMode ? '' : 'lg:col-span-5'
          } rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 sm:p-5 space-y-4 flex flex-col justify-between`}
        >
          <div className="space-y-4">
            {/* Target Vocabulary Tracker */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100">
                  Thử dùng các từ này nhé:
                </p>
                <span className="text-[11px] font-bold text-[#2E7D32] dark:text-emerald-300 tabular-nums">
                  {usedWords.size}/{targetWords.length} từ
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {targetWords.slice(0, 8).map((word) => {
                  const isUsed = usedWords.has(word.hanzi);
                  return (
                    <button
                      key={word.hanzi}
                      type="button"
                      onClick={() => speakChinese(word.hanzi, speechRate)}
                      title={`${word.hanzi} (${word.pinyin}): ${word.meaning}`}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        isUsed
                          ? 'bg-[#E8F5E9] dark:bg-emerald-950/70 border-[#2E7D32] text-[#2E7D32] dark:text-emerald-300 shadow-2xs'
                          : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-[#559E2D]'
                      }`}
                    >
                      {isUsed && <Check className="w-3.5 h-3.5 shrink-0" />}
                      <span className="font-cn text-sm font-extrabold">{word.hanzi}</span>
                      <span className="text-[11px] opacity-80">{word.pinyin}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5 Utility Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowQuestionText((v) => !v)}
                aria-pressed={showQuestionText}
                className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  showQuestionText
                    ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
                }`}
              >
                <Eye className="w-3.5 h-3.5 shrink-0" />
                <span>Xem câu hỏi</span>
              </button>

              <button
                type="button"
                onClick={() => setShowQuestionVn((v) => !v)}
                aria-pressed={showQuestionVn}
                className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  showQuestionVn
                    ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
                }`}
              >
                <Languages className="w-3.5 h-3.5 shrink-0" />
                <span>Dịch câu hỏi?</span>
              </button>

              <button
                type="button"
                onClick={() => setShowHintPanel((v) => !v)}
                aria-pressed={showHintPanel}
                className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  showHintPanel
                    ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5 shrink-0 text-amber-500" />
                <span>Xem gợi ý</span>
              </button>

              <button
                type="button"
                onClick={() => setShowIdeasPanel((v) => !v)}
                aria-pressed={showIdeasPanel}
                className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  showIdeasPanel
                    ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#559E2D] text-[#2E7D32] dark:text-emerald-300'
                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#559E2D]" />
                <span>Bí ý tưởng?</span>
              </button>

              <button
                type="button"
                onClick={() => setUiMode((m) => (m === 'call' ? 'chat' : 'call'))}
                aria-pressed={uiMode === 'chat'}
                className={`col-span-2 min-h-[42px] inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs font-extrabold transition-colors cursor-pointer ${
                  uiMode === 'chat'
                    ? 'bg-[#559E2D] border-[#2E7D32] text-white'
                    : 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100 text-white dark:text-slate-900 hover:opacity-90'
                }`}
              >
                {uiMode === 'chat' ? (
                  <>
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    <span>Quay lại chế độ gọi AI</span>
                  </>
                ) : (
                  <>
                    <Keyboard className="w-3.5 h-3.5 shrink-0" />
                    <span>Chế độ chat</span>
                  </>
                )}
              </button>
            </div>

            {/* Revealed Utility Panels */}
            {latestAiMsg && (showQuestionText || showQuestionVn) && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-3 space-y-1.5 text-xs">
                {showQuestionText && (
                  <>
                    <InteractiveChineseText
                      text={latestAiMsg.cn}
                      dict={dict}
                      vocabSet={vocabSet}
                      pinyinMode={pinyinMode}
                      textSizeClass="text-base font-bold"
                      baseColorClass="text-slate-900 dark:text-slate-50"
                      onWordClick={onWordClick}
                    />
                    {latestAiMsg.pinyin && (
                      <p className="font-semibold">
                        <TonePinyin pinyin={latestAiMsg.pinyin} colored={true} />
                      </p>
                    )}
                  </>
                )}
                {showQuestionVn && latestAiMsg.vn && (
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    Dịch: {latestAiMsg.vn}
                  </p>
                )}
              </div>
            )}

            {showHintPanel && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                {latestAiMsg?.feedbackVn && (
                  <p className="font-bold text-[#2E7D32] dark:text-emerald-300">
                    Nhận xét: {latestAiMsg.feedbackVn}
                  </p>
                )}
                <p className="leading-relaxed">
                  {currentHintVn ||
                    'Hãy trả lời tự nhiên bằng 1–2 câu tiếng Trung và lồng các từ mục tiêu ở phía trên.'}
                </p>
              </div>
            )}

            {showIdeasPanel && suggestedReplies.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  Chọn câu mẫu để nghe hoặc gửi nhanh:
                </p>
                {suggestedReplies.map((idea, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-2.5 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-cn text-sm font-bold text-slate-900 dark:text-slate-50">
                        {idea.cn}
                      </p>
                      {idea.pinyin && (
                        <p className="text-[11px] font-semibold">
                          <TonePinyin pinyin={idea.pinyin} colored={true} />
                        </p>
                      )}
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {idea.vn}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakChinese(idea.cn, speechRate)}
                        aria-label={`Nghe gợi ý ${idx + 1}`}
                        className="p-1.5 rounded-lg text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-900/30 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSendUserUtterance(idea.cn)}
                        className="px-2 py-1 rounded-lg bg-[#559E2D] text-white text-[11px] font-bold hover:bg-[#2E7D32] cursor-pointer"
                      >
                        Dùng
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: AI Call Glowing Orb OR Interactive Chat Bubbles */}
        <div
          className={`${
            isMobileMode ? '' : 'lg:col-span-7'
          } rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden flex flex-col min-h-[420px]`}
        >
          {/* API Error Banner with explicit offline textbook switch */}
          {apiError && (
            <div className="px-4 py-3 bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-800/70 flex items-center justify-between gap-2 flex-wrap text-xs">
              <span className="text-amber-900 dark:text-amber-200 font-medium">
                {apiError}
              </span>
              <button
                type="button"
                onClick={() => startOfflineConversation(scenarioIdx)}
                className="px-3 py-1.5 rounded-lg bg-[#559E2D] text-white font-bold hover:bg-[#2E7D32] shrink-0 cursor-pointer"
              >
                Dùng kịch bản bài khóa ngoại tuyến
              </button>
            </div>
          )}

          {uiMode === 'call' ? (
            /* AI CALL VIEW */
            <div className="flex-1 p-6 flex flex-col items-center justify-between text-center gap-5">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {isLoadingAi
                  ? 'Gia sư AI đang suy nghĩ...'
                  : isListening
                    ? 'Đang lắng nghe giọng nói tiếng Trung của bạn...'
                    : isAiSpeaking
                      ? 'Gia sư AI đang nói...'
                      : 'Sẵn sàng hội thoại · Nhấn nút bên dưới hoặc phím Enter để nói'}
              </div>

              {/* Glowing Avatar Orb with Sound-Wave Rings */}
              <div className="relative flex items-center justify-center my-2">
                {(isAiSpeaking || isListening || isLoadingAi) && (
                  <>
                    <span
                      className={`absolute w-36 h-36 rounded-full border-2 ai-wave-ring ${
                        isListening
                          ? 'border-[#D32F2F]/60 bg-red-400/10'
                          : 'border-[#559E2D]/60 bg-emerald-400/10'
                      }`}
                    />
                    <span
                      className={`absolute w-36 h-36 rounded-full border-2 ai-wave-ring-delay ${
                        isListening
                          ? 'border-[#D32F2F]/40'
                          : 'border-[#8CC63F]/50'
                      }`}
                    />
                  </>
                )}

                <div
                  className={`relative z-10 w-28 h-28 rounded-full flex flex-col items-center justify-center shadow-lg transition-all ${
                    isListening
                      ? 'bg-gradient-to-br from-[#D32F2F] to-rose-600 text-white shadow-red-500/25'
                      : 'bg-gradient-to-br from-[#2E7D32] via-[#559E2D] to-teal-600 text-white shadow-emerald-500/25'
                  }`}
                >
                  {isLoadingAi ? (
                    <Loader2 className="w-10 h-10 animate-spin" />
                  ) : isListening ? (
                    <Mic className="w-10 h-10" />
                  ) : (
                    <Bot className="w-11 h-11" />
                  )}
                  <span className="text-[10px] font-extrabold mt-1 tracking-wide opacity-90">
                    {isListening ? '中文 MIC' : 'AI TUTOR'}
                  </span>
                </div>
              </div>

              {/* Latest AI line replay chip & live speech transcript */}
              <div className="w-full max-w-md space-y-2">
                {latestAiMsg && (
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakAiUtterance(latestAiMsg.cn)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs font-bold text-[#B45309] dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Nghe lại câu AI vừa nói</span>
                    </button>
                  </div>
                )}

                {interimText && (
                  <p className="font-cn text-sm font-bold text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-slate-900/60 rounded-xl px-3.5 py-2 border border-slate-200 dark:border-slate-700">
                    “{interimText}”
                  </p>
                )}

                {micNote && (
                  <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                    {micNote}
                  </p>
                )}
              </div>

              {/* Interrupt / Speak CTA */}
              <div className="w-full max-w-sm">
                <button
                  type="button"
                  onClick={handleToggleInterruptMic}
                  disabled={isLoadingAi}
                  className={`w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-extrabold transition-colors cursor-pointer disabled:opacity-50 ${
                    isListening
                      ? 'bg-[#D32F2F] text-white hover:bg-red-700'
                      : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90'
                  }`}
                >
                  {isListening ? (
                    <MicOff className="w-4 h-4" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                  <span>
                    {isListening
                      ? 'Đang nghe... (Nhấn để gửi)'
                      : 'Chạm để ngắt lời [Enter]'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            /* CHAT BUBBLE VIEW */
            <div className="flex-1 flex flex-col min-h-[420px]">
              <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[380px] slide-scroll">
                {messages.length === 0 && isLoadingAi && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Loader2 className="w-4 h-4 animate-spin text-[#559E2D]" />
                    <span>Gia sư AI đang mở đầu cuộc trò chuyện...</span>
                  </div>
                )}

                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[11px] font-bold text-slate-400 mb-1 px-1">
                        {isUser ? 'Bạn' : 'Gia sư AI'}
                      </span>
                      <div
                        className={`max-w-[88%] rounded-2xl px-4 py-3 border space-y-1 ${
                          isUser
                            ? 'bg-[#E8F5E9] dark:bg-emerald-950/60 border-[#8CC63F]/60 dark:border-emerald-700'
                            : 'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {isUser ? (
                          <p className="font-cn text-base font-bold text-slate-900 dark:text-slate-50">
                            {msg.cn}
                          </p>
                        ) : (
                          <div className="flex items-start justify-between gap-2">
                            <InteractiveChineseText
                              text={msg.cn}
                              dict={dict}
                              vocabSet={vocabSet}
                              pinyinMode={pinyinMode}
                              textSizeClass="text-base font-bold"
                              baseColorClass="text-slate-900 dark:text-slate-50"
                              onWordClick={onWordClick}
                            />
                            <button
                              type="button"
                              onClick={() => speakAiUtterance(msg.cn)}
                              aria-label="Nghe câu AI"
                              className="p-1 rounded-lg text-[#FF8F00] hover:bg-amber-50 dark:hover:bg-amber-900/30 shrink-0 cursor-pointer"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}

                        {msg.pinyin && !isUser && (
                          <p className="text-xs font-semibold">
                            <TonePinyin pinyin={msg.pinyin} colored={true} />
                          </p>
                        )}
                        {msg.vn && !isUser && (
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            {msg.vn}
                          </p>
                        )}
                        {msg.feedbackVn && !isUser && (
                          <p className="text-[11px] font-semibold text-[#2E7D32] dark:text-emerald-300 pt-1 border-t border-slate-200/70 dark:border-slate-700">
                            💡 {msg.feedbackVn}
                          </p>
                        )}
                        {msg.matchedWords && msg.matchedWords.length > 0 && (
                          <p className="text-[11px] font-bold text-[#2E7D32] dark:text-emerald-300">
                            ✓ Đã dùng: {msg.matchedWords.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendUserUtterance(chatInput);
                }}
                className="p-3 border-t border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/50 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Nhập câu trả lời tiếng Trung (ví dụ: 我以为...)..."
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3.5 py-2.5 font-cn text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#559E2D]"
                />
                <button
                  type="button"
                  onClick={handleToggleInterruptMic}
                  aria-label="Nói để nhập tiếng Trung"
                  className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                    isListening
                      ? 'bg-[#D32F2F] border-[#D32F2F] text-white'
                      : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
                <button
                  type="submit"
                  disabled={isLoadingAi || !chatInput.trim()}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#559E2D] text-white text-xs font-bold hover:bg-[#2E7D32] disabled:opacity-50 cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Gửi</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
