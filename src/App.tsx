import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Layers,
  Maximize2,
  Menu,
  Minimize2,
  Settings,
  Sparkles,
} from 'lucide-react';
import {
  ActiveWordLookup,
  BookmarkedWord,
  DictionaryEntry,
  LessonData,
  ReadingSettings,
  SlideSectionKey,
  SlideViewMode,
  ThemeMode,
  VocabItem,
} from './types/lesson';
import { BASE_DICTIONARY } from './data/dictionary';
import { INITIAL_LESSONS, NEW_HSK3_OUTLINES } from './data/index';
import { buildMergedDictionary } from './utils/chinese';
import {
  parsePersistedReadingSettings,
  resolveInitialTheme,
  resolveInitialViewMode,
  STORAGE_READING_SETTINGS_KEY,
  STORAGE_THEME_KEY,
  STORAGE_VIEW_MODE_KEY,
} from './utils/layoutMode';
import { buildLessonSlides, getSectionStartIndices } from './utils/slideBuilder';
import { stopSpeaking } from './utils/speech';
import {
  loadVocabNotes,
  saveVocabNotesToStorage,
  updateVocabNoteMap,
} from './utils/vocabNotes';

import { SlideFrame } from './components/shared/SlideFrame';
import { CoverSlide } from './components/slides/CoverSlide';
import { WarmupSlide } from './components/slides/WarmupSlide';
import { SectionDividerSlide } from './components/slides/SectionDividerSlide';
import { VocabSlide } from './components/slides/VocabSlide';
import { GrammarSlide } from './components/slides/GrammarSlide';
import { TextComprehensionSlide } from './components/slides/TextComprehensionSlide';
import { TextDialogueSlide } from './components/slides/TextDialogueSlide';
import { ExerciseFillBlankSlide } from './components/slides/ExerciseFillBlankSlide';
import { ActivityCultureSlide } from './components/slides/ActivityCultureSlide';
import { StudySummarySlide } from './components/slides/StudySummarySlide';
import { EndingSlide } from './components/slides/EndingSlide';

import { SettingsPopover } from './components/features/SettingsPopover';
import { WordLookupPopover } from './components/features/WordLookupPopover';
import { FlashcardStudio } from './components/flashcard/FlashcardStudio';
import { LessonSidebar } from './components/features/LessonSidebar';
import { AiLessonImporterModal } from './components/features/AiLessonImporterModal';

const STORAGE_BOOKMARKS_KEY = 'nhattam_hsk3_bookmarks_v1';
const STORAGE_CUSTOM_LESSONS_KEY = 'nhattam_hsk3_custom_lessons_v1';

const SECTION_NAV_ITEMS: { key: SlideSectionKey; label: string }[] = [
  { key: 'cover', label: 'Bìa' },
  { key: 'warmup', label: 'Khởi động' },
  { key: 'vocab', label: 'Từ mới' },
  { key: 'grammar', label: 'Ngữ pháp' },
  { key: 'text', label: 'Bài khóa' },
  { key: 'practice', label: 'Luyện tập' },
];

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [lessonsMap, setLessonsMap] = useState<Record<number, LessonData>>(() => {
    const custom = loadFromStorage<Record<number, LessonData>>(
      STORAGE_CUSTOM_LESSONS_KEY,
      {}
    );
    return { ...INITIAL_LESSONS, ...custom };
  });

  const [currentLessonId, setCurrentLessonId] = useState<number>(1);
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [visitedSlides, setVisitedSlides] = useState<Set<string>>(new Set());

  const [readingSettings, setReadingSettings] = useState<ReadingSettings>(() => {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(STORAGE_READING_SETTINGS_KEY);
    } catch {
      // ignore storage read errors
    }
    return parsePersistedReadingSettings(raw);
  });

  const [bookmarks, setBookmarks] = useState<BookmarkedWord[]>(() =>
    loadFromStorage<BookmarkedWord[]>(STORAGE_BOOKMARKS_KEY, [])
  );

  const [vocabNotes, setVocabNotes] = useState<Record<string, string>>(() =>
    loadVocabNotes()
  );

  const handleSaveVocabNote = useCallback((hanzi: string, noteText: string) => {
    setVocabNotes((prev) => {
      const next = updateVocabNoteMap(prev, hanzi, noteText);
      saveVocabNotesToStorage(next);
      return next;
    });
  }, []);

  const [exerciseScores, setExerciseScores] = useState<
    Record<string, { correct: number; total: number }>
  >({});

  // UI overlays state
  const [activeLookup, setActiveLookup] = useState<ActiveWordLookup | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [flashcardOpen, setFlashcardOpen] = useState(false);
  const [importerOpen, setImporterOpen] = useState(false);
  const [importerTargetId, setImporterTargetId] = useState(4);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [viewMode, setViewMode] = useState<SlideViewMode>(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_VIEW_MODE_KEY);
    } catch {
      // ignore storage read errors
    }
    const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
    return resolveInitialViewMode(saved, width);
  });

  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_THEME_KEY);
    } catch {
      // ignore storage read errors
    }
    return resolveInitialTheme(saved);
  });

  const isMobileMode = viewMode === 'mobile';
  const isDark = themeMode === 'dark';

  const handleSetViewMode = (mode: SlideViewMode) => {
    setActiveLookup(null);
    setViewMode(mode);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_VIEW_MODE_KEY, viewMode);
    } catch {
      // ignore storage quota errors
    }
  }, [viewMode]);

  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, themeMode);
    } catch {
      // ignore storage quota errors
    }
  }, [themeMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_READING_SETTINGS_KEY,
        JSON.stringify({
          pinyinMode: readingSettings.pinyinMode,
          showTranslation: readingSettings.showTranslation,
          speechRate: readingSettings.speechRate,
          teacherMode: readingSettings.teacherMode,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [
    readingSettings.pinyinMode,
    readingSettings.showTranslation,
    readingSettings.speechRate,
    readingSettings.teacherMode,
  ]);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const settingsBtnRef = useRef<HTMLButtonElement | null>(null);

  const currentLesson = lessonsMap[currentLessonId] ?? INITIAL_LESSONS[1];

  const slides = useMemo(() => buildLessonSlides(currentLesson), [currentLesson]);
  const sectionStarts = useMemo(() => getSectionStartIndices(slides), [slides]);
  const currentSlide = slides[slideIndex] ?? slides[0];

  const { dict, vocabSet } = useMemo(
    () => buildMergedDictionary(BASE_DICTIONARY, currentLesson.vocabulary),
    [currentLesson.vocabulary]
  );

  const bookmarkedSet = useMemo(
    () => new Set(bookmarks.map((b) => b.hanzi)),
    [bookmarks]
  );

  // Track visited slides
  useEffect(() => {
    if (!currentSlide) return;
    setVisitedSlides((prev) => {
      if (prev.has(currentSlide.id)) return prev;
      const next = new Set(prev);
      next.add(currentSlide.id);
      return next;
    });
  }, [currentSlide]);

  // Persist bookmarks
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage quota errors
    }
  }, [bookmarks]);

  // Fullscreen sync
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      stopSpeaking();
      setActiveLookup(null);
      setFlashcardOpen(false);
      setSlideIndex(Math.max(0, Math.min(slides.length - 1, nextIndex)));
    },
    [slides.length]
  );

  // Keyboard navigation (← / →) and Escape to close overlays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (settingsOpen) {
          setSettingsOpen(false);
          return;
        }
        if (activeLookup) {
          setActiveLookup(null);
          return;
        }
        if (importerOpen) {
          setImporterOpen(false);
          return;
        }
        if (sidebarOpen) {
          setSidebarOpen(false);
          return;
        }
      }

      if (sidebarOpen || flashcardOpen || importerOpen || settingsOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToSlide(slideIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(slideIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    slideIndex,
    goToSlide,
    activeLookup,
    sidebarOpen,
    flashcardOpen,
    importerOpen,
    settingsOpen,
  ]);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await (stageRef.current ?? document.documentElement).requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback gracefully if iframe restricts fullscreen API
      setIsFullscreen((prev) => !prev);
    }
  };

  const handleUpdateSettings = (patch: Partial<ReadingSettings>) => {
    setReadingSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleWordClick = useCallback(
    (
      word: string,
      entry: DictionaryEntry,
      rect: { top: number; left: number; width: number; height: number }
    ) => {
      const vocabMatch = currentLesson.vocabulary.find((v) => v.hanzi === word);
      setActiveLookup({
        word,
        entry,
        example: vocabMatch?.examples[0],
        rect,
      });
    },
    [currentLesson.vocabulary]
  );

  const toggleBookmarkEntry = useCallback(
    (entry: DictionaryEntry, example?: VocabItem['examples'][0]) => {
      setBookmarks((prev) => {
        const exists = prev.some((b) => b.hanzi === entry.hanzi);
        if (exists) {
          return prev.filter((b) => b.hanzi !== entry.hanzi);
        }
        return [
          {
            hanzi: entry.hanzi,
            pinyin: entry.pinyin,
            meaning: entry.meaning,
            hanViet: entry.hanViet,
            pos: entry.pos,
            hskLevel: entry.hskLevel,
            example,
            lessonId: currentLesson.id,
            savedAt: Date.now(),
          },
          ...prev,
        ];
      });
    },
    [currentLesson.id]
  );

  const handleToggleVocabBookmark = useCallback(
    (vocab: VocabItem) => {
      toggleBookmarkEntry(
        {
          hanzi: vocab.hanzi,
          pinyin: vocab.pinyin,
          meaning: vocab.meaning,
          hanViet: vocab.hanViet,
          pos: vocab.pos,
          hskLevel: vocab.hskLevel ?? 'HSK 3',
        },
        vocab.examples[0]
      );
    },
    [toggleBookmarkEntry]
  );

  const handleLessonCreated = (newLesson: LessonData) => {
    setLessonsMap((prev) => {
      const updated = { ...prev, [newLesson.id]: newLesson };
      const customOnly: Record<number, LessonData> = {};
      Object.values(updated).forEach((l) => {
        if (l.isCustom) customOnly[l.id] = l;
      });
      try {
        window.localStorage.setItem(
          STORAGE_CUSTOM_LESSONS_KEY,
          JSON.stringify(customOnly)
        );
      } catch {
        // ignore storage errors
      }
      return updated;
    });
    setCurrentLessonId(newLesson.id);
    setSlideIndex(0);
    setActiveLookup(null);
  };

  const handleSelectLesson = (id: number) => {
    stopSpeaking();
    setCurrentLessonId(id);
    setSlideIndex(0);
    setActiveLookup(null);
    setReadingSettings((prev) => ({ ...prev, maskedSpeaker: null }));
  };

  const handleRecordScore = (key: string, correct: number, total: number) => {
    setExerciseScores((prev) => ({ ...prev, [key]: { correct, total } }));
  };

  const exerciseScoreSummary = useMemo(() => {
    const entries = Object.values(exerciseScores);
    return entries.reduce(
      (acc, item) => ({
        correct: acc.correct + item.correct,
        total: acc.total + item.total,
      }),
      { correct: 0, total: 0 }
    );
  }, [exerciseScores]);

  const badgePosition =
    currentSlide.type === 'cover' || currentSlide.type === 'divider'
      ? 'top-left'
      : 'top-right';

  const renderSlideContent = () => {
    switch (currentSlide.type) {
      case 'cover':
        return (
          <CoverSlide
            lesson={currentLesson}
            dict={dict}
            vocabSet={vocabSet}
            pinyinMode={readingSettings.pinyinMode}
            speechRate={readingSettings.speechRate}
            onWordClick={handleWordClick}
            isMobileMode={isMobileMode}
          />
        );
      case 'warmup':
        return (
          <WarmupSlide
            key={currentSlide.id}
            lesson={currentLesson}
            dict={dict}
            vocabSet={vocabSet}
            pinyinMode={readingSettings.pinyinMode}
            showTranslation={readingSettings.showTranslation}
            teacherMode={readingSettings.teacherMode}
            speechRate={readingSettings.speechRate}
            onWordClick={handleWordClick}
            isMobileMode={isMobileMode}
          />
        );
      case 'divider':
        return (
          <SectionDividerSlide
            number={currentSlide.dividerNumber ?? '02'}
            titleCn={currentSlide.dividerTitleCn ?? '生词'}
            subtitleVn={currentSlide.dividerSubtitleVn}
            isMobileMode={isMobileMode}
          />
        );
      case 'vocab':
        return (
          <VocabSlide
            key={currentSlide.id}
            items={currentSlide.vocabItems ?? []}
            groupLabel={currentSlide.vocabGroupLabel ?? '生词'}
            dict={dict}
            vocabSet={vocabSet}
            pinyinMode={readingSettings.pinyinMode}
            showTranslation={readingSettings.showTranslation}
            speechRate={readingSettings.speechRate}
            bookmarkedSet={bookmarkedSet}
            onToggleBookmark={handleToggleVocabBookmark}
            onWordClick={handleWordClick}
            isMobileMode={isMobileMode}
          />
        );
      case 'grammar':
        return currentSlide.grammarPoint ? (
          <GrammarSlide
            key={currentSlide.id}
            grammar={currentSlide.grammarPoint}
            dict={dict}
            vocabSet={vocabSet}
            pinyinMode={readingSettings.pinyinMode}
            showTranslation={readingSettings.showTranslation}
            teacherMode={readingSettings.teacherMode}
            speechRate={readingSettings.speechRate}
            onWordClick={handleWordClick}
            isMobileMode={isMobileMode}
          />
        ) : null;
      case 'text_comprehension':
        return currentSlide.lessonText ? (
          <TextComprehensionSlide
            key={currentSlide.id}
            lessonText={currentSlide.lessonText}
            dict={dict}
            vocabSet={vocabSet}
            pinyinMode={readingSettings.pinyinMode}
            showTranslation={readingSettings.showTranslation}
            teacherMode={readingSettings.teacherMode}
            speechRate={readingSettings.speechRate}
            onWordClick={handleWordClick}
            onRecordScore={handleRecordScore}
            isMobileMode={isMobileMode}
          />
        ) : null;
      case 'text_dialogue':
        return currentSlide.lessonText ? (
          <TextDialogueSlide
            key={currentSlide.id}
            lessonText={currentSlide.lessonText}
            dict={dict}
            vocabSet={vocabSet}
            pinyinMode={readingSettings.pinyinMode}
            showTranslation={readingSettings.showTranslation}
            speechRate={readingSettings.speechRate}
            maskedSpeaker={readingSettings.maskedSpeaker}
            onSetMaskedSpeaker={(sp) =>
              handleUpdateSettings({ maskedSpeaker: sp })
            }
            onWordClick={handleWordClick}
            isMobileMode={isMobileMode}
          />
        ) : null;
      case 'exercise_fillblank': {
        const slice = currentSlide.fillBlankSlice ?? {
          start: 0,
          end: currentLesson.fillBlankItems.length,
          pageLabel: 'Tổng hợp',
        };
        const sliceItems = currentLesson.fillBlankItems.slice(slice.start, slice.end);
        const scopedWordBank =
          currentLesson.id !== 1 &&
          sliceItems.length === 5 &&
          currentLesson.fillBlankWordBank.length === 10
            ? currentLesson.fillBlankWordBank.slice(slice.start, slice.end)
            : currentLesson.fillBlankWordBank;
        return (
          <ExerciseFillBlankSlide
            key={currentSlide.id}
            wordBank={scopedWordBank}
            items={sliceItems}
            pageLabel={slice.pageLabel}
            dict={dict}
            vocabSet={vocabSet}
            pinyinMode={readingSettings.pinyinMode}
            showTranslation={readingSettings.showTranslation}
            teacherMode={readingSettings.teacherMode}
            onWordClick={handleWordClick}
            onRecordScore={handleRecordScore}
            isMobileMode={isMobileMode}
          />
        );
      }
      case 'activity_culture':
        return (
          <ActivityCultureSlide
            key={currentSlide.id}
            lesson={currentLesson}
            dict={dict}
            vocabSet={vocabSet}
            pinyinMode={readingSettings.pinyinMode}
            speechRate={readingSettings.speechRate}
            onWordClick={handleWordClick}
            isMobileMode={isMobileMode}
          />
        );
      case 'study_summary':
        return currentLesson.studySummary ? (
          <StudySummarySlide
            key={currentSlide.id}
            lessonId={currentLesson.id}
            summary={currentLesson.studySummary}
            dict={dict}
            vocabSet={vocabSet}
            pinyinMode={readingSettings.pinyinMode}
            speechRate={readingSettings.speechRate}
            onWordClick={handleWordClick}
            isMobileMode={isMobileMode}
          />
        ) : null;
      case 'ending':
      default:
        return (
          <EndingSlide
            lesson={currentLesson}
            visitedCount={visitedSlides.size}
            totalSlides={slides.length}
            bookmarkedCount={bookmarks.length}
            exerciseScoreSummary={exerciseScoreSummary}
            onOpenFlashcards={() => setFlashcardOpen(true)}
            onRestartLesson={() => goToSlide(0)}
            isMobileMode={isMobileMode}
          />
        );
    }
  };

  return (
    <div
      ref={stageRef}
      data-theme={themeMode}
      className={`h-dvh overflow-hidden flex flex-col transition-colors ${
        isDark
          ? 'bg-[#0F172A] text-slate-100'
          : isFullscreen
            ? 'bg-[#1B2A1E] text-slate-900'
            : 'bg-[#EEF3EC] text-slate-900'
      } ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}
    >
      {/* Ultra-Clean Single-Row Top Header (~52px) */}
      <header
        data-testid="app-header"
        className={`h-[52px] shrink-0 px-2.5 sm:px-5 flex items-center justify-between gap-2 sm:gap-4 border-b transition-colors z-30 ${
          isDark
            ? 'bg-[#1E293B] border-[#334155] text-slate-100'
            : isFullscreen
              ? 'bg-[#1F3322] border-[#2E7D32] text-white'
              : 'bg-white border-slate-200/90 text-slate-900'
        }`}
      >
        {/* Left: Lesson Drawer Button + Clean Section Navigation (Zero Visible Scrollbar) */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Mở danh mục 18 bài New HSK 3"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isDark
                ? 'border-[#2E7D32] bg-[#162720] text-[#86EFAC] hover:bg-[#1E352A]'
                : isFullscreen
                  ? 'border-white/20 text-white hover:bg-white/10'
                  : 'border-[#8CC63F] bg-[#F7FBF4] text-[#2E7D32] hover:bg-[#E8F5E9]'
            }`}
          >
            <Menu className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Bài 1–18</span>
          </button>

          {/* Compact Dropdown on Narrow Mobile (< 640px) to guarantee 1 single top row */}
          <div className="sm:hidden flex items-center gap-1.5 min-w-0 flex-1">
            <span
              className={`font-cn text-xs font-extrabold shrink-0 ${
                isDark ? 'text-[#86EFAC]' : 'text-[#2E7D32]'
              }`}
            >
              {currentLesson.lessonNumberCn}
            </span>
            <select
              aria-label="Chọn mục bài học"
              value={currentSlide.section}
              onChange={(e) =>
                goToSlide(sectionStarts[e.target.value as SlideSectionKey])
              }
              className={`min-w-0 max-w-[126px] truncate rounded-lg border px-2 py-1 text-xs font-bold cursor-pointer focus:outline-none ${
                isDark
                  ? 'bg-[#0F172A] border-[#334155] text-slate-100'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              {SECTION_NAV_ITEMS.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          {/* Smooth Horizontal Section Tabs (Hidden Scrollbar) on >= 640px */}
          <nav
            aria-label="Nhảy nhanh theo mục bài học"
            className="hidden sm:flex items-center gap-1.5 md:gap-3 overflow-x-auto no-scrollbar min-w-0"
          >
            {SECTION_NAV_ITEMS.map((item) => {
              const isActive = !flashcardOpen && currentSlide.section === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => goToSlide(sectionStarts[item.key])}
                  className={`px-2 py-1.5 text-xs md:text-[13px] font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? isDark
                        ? 'border-[#86EFAC] text-[#86EFAC]'
                        : isFullscreen
                          ? 'border-[#FFC107] text-[#FFC107]'
                          : 'border-[#559E2D] text-[#2E7D32]'
                      : isDark
                        ? 'border-transparent text-slate-300 hover:text-white'
                        : isFullscreen
                          ? 'border-transparent text-white/75 hover:text-white'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Flashcard, AI Creator, Fullscreen Icon, and Settings Popover Trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setActiveLookup(null);
              setFlashcardOpen((prev) => !prev);
            }}
            aria-label={flashcardOpen ? 'Quay lại bài giảng Slide' : 'Mở thẻ Flashcard'}
            aria-pressed={flashcardOpen}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              flashcardOpen
                ? 'bg-[#559E2D] text-white shadow-2xs'
                : isDark
                  ? 'bg-[#162720] text-[#86EFAC] border border-[#2E7D32]/60 hover:bg-[#1E352A]'
                  : isFullscreen
                    ? 'bg-white/15 text-white hover:bg-white/25'
                    : 'bg-[#E8F5E9] text-[#2E7D32] hover:bg-[#DCEDC8]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Flashcard</span>
            {bookmarks.length > 0 && (
              <span className="tabular-nums font-extrabold">
                ({bookmarks.length})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setImporterTargetId(4);
              setImporterOpen(true);
            }}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#559E2D] text-white text-xs font-bold hover:bg-[#2E7D32] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FFC107] shrink-0" />
            <span>Tạo bài AI</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            title={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            className={`hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors cursor-pointer shrink-0 ${
              isDark
                ? 'bg-[#0F172A] border-[#334155] text-slate-200 hover:bg-slate-800'
                : isFullscreen
                  ? 'bg-white/15 border-white/20 text-white hover:bg-white/25'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>

          {/* Settings Popover Anchor & Trigger */}
          <div className="relative">
            <button
              ref={settingsBtnRef}
              type="button"
              data-testid="settings-button"
              aria-expanded={settingsOpen}
              aria-haspopup="dialog"
              onClick={() => setSettingsOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                settingsOpen
                  ? 'bg-[#559E2D] border-[#559E2D] text-white shadow-2xs'
                  : isDark
                    ? 'bg-[#0F172A] border-[#334155] text-slate-100 hover:bg-slate-800'
                    : isFullscreen
                      ? 'bg-white/15 border-white/20 text-white hover:bg-white/25'
                      : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Settings className="w-3.5 h-3.5 shrink-0" />
              <span>Cài đặt</span>
            </button>

            <SettingsPopover
              open={settingsOpen}
              settings={readingSettings}
              viewMode={viewMode}
              themeMode={themeMode}
              isFullscreen={isFullscreen}
              anchorRef={settingsBtnRef}
              onUpdateSettings={handleUpdateSettings}
              onSetViewMode={handleSetViewMode}
              onSetThemeMode={setThemeMode}
              onToggleFullscreen={handleToggleFullscreen}
              onClose={() => setSettingsOpen(false)}
            />
          </div>
        </div>
      </header>

      {/* Main Presentation Stage — Slide Canvas OR Focused Flashcard Studio */}
      <main
        className={`flex-1 min-h-0 overflow-hidden flex flex-col ${
          flashcardOpen
            ? ''
            : isMobileMode
              ? 'items-center justify-center px-2 sm:px-4 py-2 sm:py-3'
              : 'items-center justify-center px-3 sm:px-6 py-2.5 sm:py-3'
        }`}
      >
        {flashcardOpen ? (
          <FlashcardStudio
            currentLesson={currentLesson}
            lessonsMap={lessonsMap}
            bookmarks={bookmarks}
            bookmarkedSet={bookmarkedSet}
            dict={dict}
            vocabSet={vocabSet}
            pinyinMode={readingSettings.pinyinMode}
            showTranslation={readingSettings.showTranslation}
            speechRate={readingSettings.speechRate}
            vocabNotes={vocabNotes}
            isMobileMode={isMobileMode}
            onToggleBookmark={(card) =>
              toggleBookmarkEntry(
                {
                  hanzi: card.hanzi,
                  pinyin: card.pinyin,
                  meaning: card.meaning,
                  hanViet: card.hanViet,
                  pos: card.pos,
                  hskLevel: card.hskLevel ?? 'HSK 3',
                },
                card.exampleCn
                  ? {
                      cn: card.exampleCn,
                      pinyin: card.examplePinyin ?? '',
                      vn: card.exampleVn ?? '',
                    }
                  : undefined
              )
            }
            onSaveNote={handleSaveVocabNote}
            onWordClick={handleWordClick}
            onBackToSlides={() => {
              stopSpeaking();
              setActiveLookup(null);
              setFlashcardOpen(false);
            }}
          />
        ) : (
          <div
            className={
              isMobileMode
                ? 'w-full flex-1 min-h-0 md:flex-none flex flex-col items-center justify-center'
                : 'w-full flex-1 min-h-0 flex items-center justify-center'
            }
          >
            <SlideFrame
              badgePosition={badgePosition}
              slideIndex={slideIndex}
              totalSlides={slides.length}
              slideLabel={currentSlide.label}
              isMobileMode={isMobileMode}
              onPrev={() => goToSlide(slideIndex - 1)}
              onNext={() => goToSlide(slideIndex + 1)}
              onSwipeNext={() => goToSlide(slideIndex + 1)}
              onSwipePrev={() => goToSlide(slideIndex - 1)}
            >
              {renderSlideContent()}
            </SlideFrame>
          </div>
        )}
      </main>

      {/* Interactive Click-to-Lookup Popover (Floating on 16:9, Bottom Sheet on 9:16) */}
      <WordLookupPopover
        lookup={activeLookup}
        speechRate={readingSettings.speechRate}
        isBookmarked={
          activeLookup ? bookmarkedSet.has(activeLookup.entry.hanzi) : false
        }
        note={activeLookup ? vocabNotes[activeLookup.entry.hanzi] ?? '' : ''}
        isMobileMode={isMobileMode}
        onClose={() => setActiveLookup(null)}
        onToggleBookmark={() => {
          if (activeLookup) {
            toggleBookmarkEntry(activeLookup.entry, activeLookup.example);
          }
        }}
        onSaveNote={handleSaveVocabNote}
      />

      {/* 18-Lesson Curriculum Sidebar */}
      <LessonSidebar
        open={sidebarOpen}
        outlines={NEW_HSK3_OUTLINES}
        loadedLessons={lessonsMap}
        currentLessonId={currentLessonId}
        onSelectLesson={handleSelectLesson}
        onOpenAiImporter={(targetId) => {
          setImporterTargetId(targetId);
          setImporterOpen(true);
        }}
        onClose={() => setSidebarOpen(false)}
      />

      {/* AI Lesson PDF-to-Slides Importer Modal */}
      <AiLessonImporterModal
        open={importerOpen}
        defaultLessonId={importerTargetId}
        outlines={NEW_HSK3_OUTLINES}
        onClose={() => setImporterOpen(false)}
        onLessonCreated={handleLessonCreated}
      />
    </div>
  );
}
