import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  BookText,
  Brain,
  Gamepad2,
  Headphones,
  MessageSquare,
  Mic,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import {
  BookmarkedWord,
  DictionaryEntry,
  HskCurriculum,
  LessonData,
  PinyinDisplayMode,
} from '../../types/lesson';
import {
  buildFlashcardDeck,
  FlashcardItem,
  FlashcardScope,
  FlashcardStudyMode,
  shuffleArray,
} from '../../utils/flashcardEngine';
import { AdminSrsMap, SrsRating } from '../../utils/srsEngine';
import {
  computeStaggerDelayMs,
  scheduleWaterDropAction,
  SPRING_PRESETS,
} from '../../utils/liquidPhysics';
import { stopSpeaking } from '../../utils/speech';
import { HanziScrambleText } from '../HanziScrambleText';
import { CentralFlashcard } from './CentralFlashcard';
import { CombinedMode } from './CombinedMode';
import { SpeakingMode } from './SpeakingMode';
import { DialogueRoleplayMode } from './DialogueRoleplayMode';
import { GrammarPracticeMode } from './GrammarPracticeMode';
import { ReadingCompMode } from './ReadingCompMode';
import { LearnMode } from './LearnMode';
import {
  TestGameMode,
  TestGameSelectorModal,
  TestGameSubMode,
} from './TestGameMode';
import { DictationMode } from './DictationMode';
import { MorphingTabIndicator } from '../shared/MorphingTabIndicator';

interface FlashcardStudioProps {
  curriculum?: HskCurriculum;
  currentLesson: LessonData;
  lessonsMap: Record<number, LessonData>;
  bookmarks: BookmarkedWord[];
  bookmarkedSet: Set<string>;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  showTranslation: boolean;
  speechRate: number;
  autoPronounce?: boolean;
  onSetAutoPronounce?: (enabled: boolean) => void;
  vocabNotes: Record<string, string>;
  vocabNoteMetaMap?: Record<string, import('../../utils/adminAuthVault').AdminNoteMeta>;
  isAdmin?: boolean;
  initialCardMode?: 'normal' | 'srs';
  srsMap?: AdminSrsMap;
  onRateSrsCard?: (card: FlashcardItem, rating: SrsRating) => void;
  isMobileMode?: boolean;
  customDeck?: FlashcardItem[];
  customDeckTitle?: string;
  customDeckSubtitle?: string;
  customDeckKind?: 'multi' | 'wrong' | 'srs';
  backButtonLabel?: string;
  onToggleBookmark: (card: FlashcardItem) => void;
  onSaveNote: (
    hanzi: string,
    note: string,
    meta?: {
      tags?: import('../../utils/adminAuthVault').AdminNoteTagId[];
      pinned?: boolean;
    }
  ) => void;
  onWordStudied?: (card: FlashcardItem) => void;
  onWordWrong?: (card: FlashcardItem) => void;
  onWordCorrect?: (card: FlashcardItem) => void;
  onWordMastered?: (card: FlashcardItem) => void;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
  onBackToSlides: () => void;
}

interface ModeCardMeta {
  id: Exclude<FlashcardStudyMode, 'flashcard'>;
  label: string;
  subLabel: string;
  icon: typeof Sparkles;
  iconColorClass: string;
  recommended?: boolean;
}

const STUDY_MODES: ModeCardMeta[] = [
  {
    id: 'combined',
    label: 'Kết hợp',
    subLabel: 'Ôn tổng hợp nhiều dạng',
    icon: Sparkles,
    iconColorClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60',
    recommended: true,
  },
  {
    id: 'speaking',
    label: 'Speaking',
    subLabel: 'Luyện nói & phát âm',
    icon: Mic,
    iconColorClass: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60',
  },
  {
    id: 'dialogue',
    label: 'Hội thoại',
    subLabel: 'Đóng vai theo bài khóa',
    icon: MessageSquare,
    iconColorClass: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60',
  },
  {
    id: 'grammar',
    label: 'Ngữ pháp',
    subLabel: 'Ôn nhanh 小语讲堂',
    icon: BookText,
    iconColorClass: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60',
  },
  {
    id: 'reading',
    label: 'Đọc / Nghe hiểu',
    subLabel: 'Bài khóa & câu hỏi',
    icon: BookOpen,
    iconColorClass: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60',
  },
  {
    id: 'learn',
    label: 'Học',
    subLabel: 'Lặp thông minh đến thuộc',
    icon: Brain,
    iconColorClass: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60',
  },
  {
    id: 'test_game',
    label: 'Test/Game',
    subLabel: 'Kiểm tra & Mini-game',
    icon: Gamepad2,
    iconColorClass: 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/60',
  },
  {
    id: 'dictation',
    label: 'Nghe Chép',
    subLabel: 'Nghe & viết tiếng Trung',
    icon: Headphones,
    iconColorClass: 'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/60',
  },
];

export function FlashcardStudio({
  curriculum = 'hsk3',
  currentLesson,
  lessonsMap,
  bookmarks,
  bookmarkedSet,
  dict,
  vocabSet,
  pinyinMode,
  showTranslation,
  speechRate,
  autoPronounce = true,
  onSetAutoPronounce,
  vocabNotes,
  vocabNoteMetaMap,
  isAdmin = false,
  initialCardMode = 'normal',
  srsMap,
  onRateSrsCard,
  isMobileMode = false,
  customDeck,
  customDeckTitle,
  customDeckSubtitle,
  customDeckKind,
  backButtonLabel = 'Quay lại Slide',
  onToggleBookmark,
  onSaveNote,
  onWordStudied,
  onWordWrong,
  onWordCorrect,
  onWordMastered,
  onWordClick,
  onBackToSlides,
}: FlashcardStudioProps) {
  const [scope, setScope] = useState<FlashcardScope>('current');
  const [activeMode, setActiveMode] = useState<FlashcardStudyMode>('flashcard');
  const [cardMode, setCardMode] = useState<'normal' | 'srs'>(() =>
    isAdmin && initialCardMode === 'srs' ? 'srs' : 'normal'
  );
  const [hubPopped, setHubPopped] = useState(false);
  const [testGameModalOpen, setTestGameModalOpen] = useState(false);
  const [pendingTestGameMode, setPendingTestGameMode] =
    useState<TestGameSubMode>('test');
  const [activeTestGameMode, setActiveTestGameMode] =
    useState<TestGameSubMode>('test');
  const [customLessonFilter, setCustomLessonFilter] = useState<string>('all');
  const [customShuffleSeed, setCustomShuffleSeed] = useState(0);
  const scopeTabRef = useRef<HTMLDivElement | null>(null);

  const effectiveCardMode: 'normal' | 'srs' = isAdmin ? cardMode : 'normal';
  const isCustomDeckMode = Boolean(customDeck);
  const effectiveBookmarks = scope === 'bookmarks' ? bookmarks : undefined;

  const customLessonGroups = useMemo(() => {
    if (!customDeck) return [];
    const map = new Map<string, { key: string; label: string; count: number }>();
    for (const card of customDeck) {
      if (!card.lessonId) continue;
      const curPrefix = card.curriculum ? `${card.curriculum.toUpperCase()} ` : '';
      const key = `${card.curriculum ?? 'cur'}_${card.lessonId}`;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, {
          key,
          label: `${curPrefix}Bài ${card.lessonId}`,
          count: 1,
        });
      }
    }
    return Array.from(map.values());
  }, [customDeck]);

  const deck = useMemo(() => {
    if (customDeck) {
      const filtered =
        customLessonFilter === 'all'
          ? customDeck
          : customDeck.filter(
              (c) => `${c.curriculum ?? 'cur'}_${c.lessonId}` === customLessonFilter
            );
      return customShuffleSeed > 0 ? shuffleArray(filtered) : filtered;
    }
    return buildFlashcardDeck(
      scope,
      currentLesson,
      effectiveBookmarks ?? [],
      lessonsMap
    );
  }, [
    customDeck,
    customLessonFilter,
    customShuffleSeed,
    scope,
    currentLesson,
    effectiveBookmarks,
    lessonsMap,
  ]);

  const allVocabCount = useMemo(
    () => buildFlashcardDeck('all', currentLesson, [], lessonsMap).length,
    [currentLesson, lessonsMap]
  );

  const handleSelectMode = (modeId: Exclude<FlashcardStudyMode, 'flashcard'>) => {
    stopSpeaking();
    scheduleWaterDropAction(() => {
      if (modeId === 'test_game') {
        setPendingTestGameMode(activeTestGameMode);
        setTestGameModalOpen(true);
        return;
      }
      setActiveMode((prev) => (prev === modeId ? 'flashcard' : modeId));
    });
  };

  const handleConfirmTestGame = () => {
    setActiveTestGameMode(pendingTestGameMode);
    setTestGameModalOpen(false);
    setActiveMode('test_game');
  };

  const isFocusedSubView = activeMode !== 'flashcard';

  const handleExitToHub = () => {
    stopSpeaking();
    setHubPopped(true);
    setActiveMode('flashcard');
  };

  return (
    <div
      data-testid="flashcard-studio"
      className={`w-full h-full overflow-y-auto slide-scroll ${
        isMobileMode ? 'max-w-[440px] mx-auto px-3 py-2.5' : 'px-4 sm:px-6 py-3 sm:py-3.5'
      }`}
    >
      <div
        data-depth-receded={testGameModalOpen ? 'true' : 'false'}
        className={`liquid-depth-stage max-w-5xl mx-auto space-y-3.5 pb-6 ${
          testGameModalOpen ? 'liquid-depth-recede' : ''
        }`}
      >
        {!isFocusedSubView && (
          <div className={hubPopped ? 'space-y-3.5 liquid-layer-pop' : 'space-y-3.5'}>
            {/* Top Row: Back to Slide / Home + Active Mode Switcher */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <button
                type="button"
                data-testid="flashcard-back-btn"
                onClick={() => {
                  stopSpeaking();
                  scheduleWaterDropAction(onBackToSlides);
                }}
                className="oppo-water-btn min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] hover:text-[#2E7D32] dark:hover:text-emerald-300 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>{backButtonLabel}</span>
              </button>

              <div className="flex items-center gap-2 flex-wrap">
                {/* Admin Pro #4 Mode Switcher: Thẻ thường ↔ 🧠 Ôn tập SRS (Pro) */}
                {isAdmin && (
                  <div
                    role="tablist"
                    aria-label="Chế độ thẻ Flashcard Admin Pro"
                    data-testid="flashcard-srs-switcher"
                    className="inline-flex items-center rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-1 gap-0.5"
                  >
                    <button
                      type="button"
                      role="tab"
                      data-testid="flashcard-mode-normal"
                      aria-selected={effectiveCardMode === 'normal'}
                      onClick={() => setCardMode('normal')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        effectiveCardMode === 'normal'
                          ? 'bg-[#559E2D] text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      Thẻ thường
                    </button>
                    <button
                      type="button"
                      role="tab"
                      data-testid="flashcard-mode-srs"
                      aria-selected={effectiveCardMode === 'srs'}
                      onClick={() => setCardMode('srs')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                        effectiveCardMode === 'srs'
                          ? 'bg-indigo-600 text-white'
                          : 'text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/50'
                      }`}
                    >
                      <span aria-hidden="true">🧠</span>
                      <span>Ôn tập SRS (Pro)</span>
                    </button>
                  </div>
                )}

                {isCustomDeckMode && deck.length > 1 && (
                  <button
                    type="button"
                    data-testid="flashcard-custom-shuffle-btn"
                    onClick={() => setCustomShuffleSeed((s) => s + 1)}
                    className="oppo-water-btn min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] hover:text-[#2E7D32] dark:hover:text-emerald-300 transition-colors cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5 shrink-0" />
                    <span>Trộn ngẫu nhiên</span>
                  </button>
                )}
              </div>
            </div>

            {/* Lesson Heading + Scope Selector (or Custom Multi-Lesson / Wrong-Words Header) */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="min-w-0">
                <h1
                  data-testid="flashcard-studio-title"
                  className={`font-extrabold text-slate-900 dark:text-slate-50 leading-tight tracking-tight ${
                    isMobileMode ? 'text-xl' : 'text-2xl sm:text-3xl'
                  }`}
                >
                  {isCustomDeckMode ? (
                    customDeckTitle ?? 'Luyện Flashcard tùy chọn'
                  ) : (
                    <>
                      Bài {currentLesson.id}:{' '}
                      <HanziScrambleText
                        text={currentLesson.titleCn}
                        triggerKey={`${curriculum}-${currentLesson.id}-${currentLesson.titleCn}`}
                        className="font-cn"
                        testId="flashcard-hanzi-scramble"
                      />
                    </>
                  )}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {isCustomDeckMode
                    ? customDeckSubtitle ?? 'Bộ từ vựng tùy chọn'
                    : currentLesson.titleVn}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span
                    className={`tabular-nums font-semibold ${
                      customDeckKind === 'wrong'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-[#2E7D32] dark:text-emerald-400'
                    }`}
                  >
                    {deck.length} từ đang ôn
                  </span>
                </p>
              </div>

              {isCustomDeckMode ? (
                customLessonGroups.length > 1 && (
                  <div
                    role="tablist"
                    aria-label="Lọc theo bài học"
                    className="inline-flex items-center gap-1 flex-wrap max-w-full"
                  >
                    <button
                      type="button"
                      onClick={() => setCustomLessonFilter('all')}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer tabular-nums ${
                        customLessonFilter === 'all'
                          ? 'bg-[#559E2D] border-[#2E7D32] text-white'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#559E2D]'
                      }`}
                    >
                      Tất cả ({customDeck?.length ?? 0})
                    </button>
                    {customLessonGroups.map((g) => (
                      <button
                        key={g.key}
                        type="button"
                        onClick={() => setCustomLessonFilter(g.key)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer tabular-nums ${
                          customLessonFilter === g.key
                            ? 'bg-[#559E2D] border-[#2E7D32] text-white'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#559E2D]'
                        }`}
                      >
                        {g.label} ({g.count})
                      </button>
                    ))}
                  </div>
                )
              ) : (
                /* Scope Morphing Segmented Control */
                <div
                  ref={scopeTabRef}
                  role="tablist"
                  aria-label="Phạm vi từ vựng ôn tập"
                  className="relative inline-flex rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-1 self-start sm:self-auto shrink-0 overflow-x-auto no-scrollbar max-w-full gap-0.5"
                >
                  <MorphingTabIndicator
                    containerRef={scopeTabRef}
                    activeKey={scope}
                    className="bg-[#559E2D]"
                  />
                  {(
                    [
                      { id: 'current', label: `Bài hiện tại (${currentLesson.vocabulary.length})` },
                      { id: 'bookmarks', label: `Sổ từ đã lưu (${bookmarks.length})` },
                      { id: 'all', label: `Tất cả bài đã nạp (${allVocabCount})` },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      role="tab"
                      aria-selected={scope === opt.id}
                      data-tab-active={scope === opt.id ? 'true' : 'false'}
                      onClick={() => setScope(opt.id)}
                      className={`ios-no-press relative z-10 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                        scope === opt.id
                          ? 'text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* OpenQuiz-Style 8 Study Mode Grid (OPPO Translucent Water-Drop Cards + Staggered Spring) */}
            <div
              aria-label="8 chế độ học tập Flashcard"
              className={`grid gap-2.5 ${
                isMobileMode ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-3'
              }`}
            >
              {STUDY_MODES.map((mode, idx) => {
                const Icon = mode.icon;
                const delaySec =
                  computeStaggerDelayMs(idx, 28, 220, STUDY_MODES.length) / 1000;
                return (
                  <motion.button
                    key={mode.id}
                    type="button"
                    initial={{ opacity: 0, y: 14, scale: 0.96 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      transition: {
                        type: 'spring',
                        stiffness: SPRING_PRESETS.slideLight.stiffness,
                        damping: SPRING_PRESETS.slideLight.damping,
                        mass: SPRING_PRESETS.slideLight.mass,
                        delay: delaySec,
                      },
                    }}
                    onClick={() => handleSelectMode(mode.id)}
                    className="oppo-water-card ios-card-press relative group text-left rounded-xl border px-3.5 py-3 flex items-center gap-3 cursor-pointer hover:border-[#8CC63F] dark:hover:border-emerald-500/70"
                  >
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${mode.iconColorClass}`}
                    >
                      <Icon className="w-4.5 h-4.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <p className="text-sm font-extrabold text-slate-900 dark:text-slate-50 leading-tight truncate">
                          {mode.label}
                        </p>
                        {mode.recommended && (
                          <span className="shrink-0 text-[10px] font-extrabold text-[#2E7D32] dark:text-emerald-300 bg-[#E8F5E9] dark:bg-emerald-900/70 px-1.5 py-0.5 rounded-md leading-none">
                            Đề xuất
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {mode.subLabel}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Learning Stage: Default Central Flashcard OR Elevated Sub-Mode Layer */}
        <div
          key={activeMode}
          className={`pt-1 ${
            isFocusedSubView
              ? 'liquid-layer-push rounded-2xl'
              : hubPopped
                ? 'liquid-layer-pop'
                : ''
          }`}
        >
          {activeMode === 'flashcard' && (
            <CentralFlashcard
              deck={deck}
              speechRate={speechRate}
              autoPronounce={autoPronounce}
              onSetAutoPronounce={onSetAutoPronounce}
              vocabNotes={vocabNotes}
              vocabNoteMetaMap={vocabNoteMetaMap}
              curriculum={curriculum}
              lessonId={currentLesson.id}
              isAdmin={isAdmin}
              srsEnabled={effectiveCardMode === 'srs'}
              srsMap={srsMap}
              onRateSrsCard={onRateSrsCard}
              onSaveNote={onSaveNote}
              onWordStudied={onWordStudied}
              onWordWrong={onWordWrong}
              onWordCorrect={onWordCorrect}
              onWordMastered={onWordMastered}
              isMobileMode={isMobileMode}
            />
          )}

          {activeMode === 'combined' && (
            <CombinedMode
              deck={deck}
              lesson={currentLesson}
              dict={dict}
              speechRate={speechRate}
              onWordStudied={onWordStudied}
              onWordWrong={onWordWrong}
              onWordCorrect={onWordCorrect}
              onExit={handleExitToHub}
            />
          )}

          {activeMode === 'speaking' && (
            <SpeakingMode
              deck={deck}
              lesson={currentLesson}
              dict={dict}
              vocabSet={vocabSet}
              pinyinMode={pinyinMode}
              speechRate={speechRate}
              vocabNotes={vocabNotes}
              onWordClick={onWordClick}
              onExit={handleExitToHub}
            />
          )}

          {activeMode === 'dialogue' && (
            <DialogueRoleplayMode
              deck={deck}
              lesson={currentLesson}
              dict={dict}
              vocabSet={vocabSet}
              pinyinMode={pinyinMode}
              speechRate={speechRate}
              isMobileMode={isMobileMode}
              onWordClick={onWordClick}
              onExit={handleExitToHub}
            />
          )}

          {activeMode === 'grammar' && (
            <GrammarPracticeMode
              lesson={currentLesson}
              dict={dict}
              vocabSet={vocabSet}
              pinyinMode={pinyinMode}
              speechRate={speechRate}
              onWordClick={onWordClick}
              onExit={handleExitToHub}
            />
          )}

          {activeMode === 'reading' && (
            <ReadingCompMode
              lesson={currentLesson}
              dict={dict}
              vocabSet={vocabSet}
              pinyinMode={pinyinMode}
              showTranslation={showTranslation}
              speechRate={speechRate}
              onWordClick={onWordClick}
              onExit={handleExitToHub}
            />
          )}

          {activeMode === 'learn' && (
            <LearnMode
              deck={deck}
              speechRate={speechRate}
              bookmarkedSet={bookmarkedSet}
              dict={dict}
              vocabSet={vocabSet}
              pinyinMode={pinyinMode}
              vocabNotes={vocabNotes}
              vocabNoteMetaMap={vocabNoteMetaMap}
              isAdmin={isAdmin}
              onSaveNote={onSaveNote}
              onWordClick={onWordClick}
              onToggleBookmark={onToggleBookmark}
              onWordStudied={onWordStudied}
              onWordWrong={onWordWrong}
              onWordCorrect={onWordCorrect}
              onExit={handleExitToHub}
            />
          )}

          {activeMode === 'test_game' && (
            <TestGameMode
              deck={deck}
              lesson={currentLesson}
              speechRate={speechRate}
              initialSubMode={activeTestGameMode}
              onChangeSubMode={setActiveTestGameMode}
              onOpenSelectorModal={() => {
                setPendingTestGameMode(activeTestGameMode);
                setTestGameModalOpen(true);
              }}
              onWordStudied={onWordStudied}
              onWordWrong={onWordWrong}
              onWordCorrect={onWordCorrect}
              onExit={handleExitToHub}
            />
          )}

          {activeMode === 'dictation' && (
            <DictationMode
              deck={deck}
              lesson={currentLesson}
              onWordStudied={onWordStudied}
              onWordWrong={onWordWrong}
              onWordCorrect={onWordCorrect}
              onExit={handleExitToHub}
            />
          )}
        </div>
      </div>

      {/* Test / Game "Chọn hình thức" Modal */}
      <TestGameSelectorModal
        open={testGameModalOpen}
        selectedMode={pendingTestGameMode}
        onSelectMode={setPendingTestGameMode}
        onConfirm={handleConfirmTestGame}
        onClose={() => setTestGameModalOpen(false)}
      />
    </div>
  );
}
