import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  BookText,
  Brain,
  Gamepad2,
  Headphones,
  MessageSquare,
  Mic,
  Sparkles,
} from 'lucide-react';
import {
  BookmarkedWord,
  DictionaryEntry,
  LessonData,
  PinyinDisplayMode,
} from '../../types/lesson';
import {
  buildFlashcardDeck,
  FlashcardItem,
  FlashcardScope,
  FlashcardStudyMode,
} from '../../utils/flashcardEngine';
import { stopSpeaking } from '../../utils/speech';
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

interface FlashcardStudioProps {
  currentLesson: LessonData;
  lessonsMap: Record<number, LessonData>;
  bookmarks: BookmarkedWord[];
  bookmarkedSet: Set<string>;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  showTranslation: boolean;
  speechRate: number;
  vocabNotes: Record<string, string>;
  isMobileMode?: boolean;
  onToggleBookmark: (card: FlashcardItem) => void;
  onSaveNote: (hanzi: string, note: string) => void;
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
  currentLesson,
  lessonsMap,
  bookmarks,
  bookmarkedSet,
  dict,
  vocabSet,
  pinyinMode,
  showTranslation,
  speechRate,
  vocabNotes,
  isMobileMode = false,
  onToggleBookmark,
  onSaveNote,
  onWordClick,
  onBackToSlides,
}: FlashcardStudioProps) {
  const [scope, setScope] = useState<FlashcardScope>('current');
  const [activeMode, setActiveMode] = useState<FlashcardStudyMode>('flashcard');
  const [testGameModalOpen, setTestGameModalOpen] = useState(false);
  const [pendingTestGameMode, setPendingTestGameMode] =
    useState<TestGameSubMode>('test');
  const [activeTestGameMode, setActiveTestGameMode] =
    useState<TestGameSubMode>('test');

  const effectiveBookmarks = scope === 'bookmarks' ? bookmarks : undefined;

  const deck = useMemo(
    () =>
      buildFlashcardDeck(
        scope,
        currentLesson,
        effectiveBookmarks ?? [],
        lessonsMap
      ),
    [scope, currentLesson, effectiveBookmarks, lessonsMap]
  );

  const allVocabCount = useMemo(
    () => buildFlashcardDeck('all', currentLesson, [], lessonsMap).length,
    [currentLesson, lessonsMap]
  );

  const handleSelectMode = (modeId: Exclude<FlashcardStudyMode, 'flashcard'>) => {
    stopSpeaking();
    if (modeId === 'test_game') {
      setPendingTestGameMode(activeTestGameMode);
      setTestGameModalOpen(true);
      return;
    }
    setActiveMode((prev) => (prev === modeId ? 'flashcard' : modeId));
  };

  const handleConfirmTestGame = () => {
    setActiveTestGameMode(pendingTestGameMode);
    setTestGameModalOpen(false);
    setActiveMode('test_game');
  };

  const isFocusedSubView = activeMode !== 'flashcard';

  const handleExitToHub = () => {
    stopSpeaking();
    setActiveMode('flashcard');
  };

  return (
    <div
      data-testid="flashcard-studio"
      className={`w-full h-full overflow-y-auto slide-scroll ${
        isMobileMode ? 'max-w-[440px] mx-auto px-3 py-2.5' : 'px-4 sm:px-6 py-3 sm:py-3.5'
      }`}
    >
      <div className="max-w-5xl mx-auto space-y-3.5 pb-6">
        {!isFocusedSubView && (
          <>
            {/* Top Row: Back to Slide + Active Mode Switcher */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  onBackToSlides();
                }}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#559E2D] hover:text-[#2E7D32] dark:hover:text-emerald-300 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Quay lại Slide</span>
              </button>
            </div>

            {/* Lesson Heading + Scope Selector */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="min-w-0">
                <h1
                  className={`font-extrabold text-slate-900 dark:text-slate-50 leading-tight tracking-tight ${
                    isMobileMode ? 'text-xl' : 'text-2xl sm:text-3xl'
                  }`}
                >
                  Bài {currentLesson.id}:{' '}
                  <span className="font-cn">{currentLesson.titleCn}</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {currentLesson.titleVn}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="tabular-nums font-semibold text-[#2E7D32] dark:text-emerald-400">
                    {deck.length} từ đang ôn
                  </span>
                </p>
              </div>

              {/* Scope Segmented Control */}
              <div
                role="tablist"
                aria-label="Phạm vi từ vựng ôn tập"
                className="inline-flex rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-1 self-start sm:self-auto shrink-0 flex-wrap gap-0.5"
              >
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
                    onClick={() => setScope(opt.id)}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      scope === opt.id
                        ? 'bg-[#559E2D] text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* OpenQuiz-Style 8 Study Mode Grid (3 cols desktop / 2 cols mobile) */}
            <div
              aria-label="8 chế độ học tập Flashcard"
              className={`grid gap-2.5 ${
                isMobileMode ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-3'
              }`}
            >
              {STUDY_MODES.map((mode) => {
                const Icon = mode.icon;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => handleSelectMode(mode.id)}
                    className="relative group text-left rounded-xl border px-3.5 py-3 transition-all flex items-center gap-3 cursor-pointer bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700 hover:border-[#8CC63F] dark:hover:border-emerald-500/70 hover:shadow-xs"
                  >
                    {mode.recommended && (
                      <span className="absolute top-1.5 right-2 text-[10px] font-extrabold text-[#2E7D32] dark:text-emerald-300 bg-[#E8F5E9] dark:bg-emerald-900/70 px-1.5 py-0.5 rounded-md">
                        Đề xuất
                      </span>
                    )}
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${mode.iconColorClass}`}
                    >
                      <Icon className="w-4.5 h-4.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-slate-900 dark:text-slate-50 leading-tight truncate">
                        {mode.label}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {mode.subLabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Active Learning Stage: Default Central Flashcard OR Selected Study Mode */}
        <div className="pt-1">
          {activeMode === 'flashcard' && (
            <CentralFlashcard
              deck={deck}
              speechRate={speechRate}
              vocabNotes={vocabNotes}
              onSaveNote={onSaveNote}
              isMobileMode={isMobileMode}
            />
          )}

          {activeMode === 'combined' && (
            <CombinedMode
              deck={deck}
              lesson={currentLesson}
              dict={dict}
              speechRate={speechRate}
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
              onSaveNote={onSaveNote}
              onWordClick={onWordClick}
              onToggleBookmark={onToggleBookmark}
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
              onExit={handleExitToHub}
            />
          )}

          {activeMode === 'dictation' && (
            <DictationMode
              deck={deck}
              lesson={currentLesson}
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
