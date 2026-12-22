import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  ChevronDown,
  Home,
  Layers,
  Maximize2,
  Menu,
  Minimize2,
  Music,
  Settings,
  Sparkles,
  User,
} from 'lucide-react';
import {
  ActiveWordLookup,
  BookmarkedWord,
  DictionaryEntry,
  HskCurriculum,
  LessonData,
  ReadingSettings,
  SlideFontSize,
  SlideSectionKey,
  SlideViewMode,
  ThemeMode,
  VocabItem,
} from './types/lesson';
import { BASE_DICTIONARY } from './data/dictionary';
import { INITIAL_LESSONS, NEW_HSK3_OUTLINES } from './data/index';
import { HSK4_INITIAL_LESSONS, NEW_HSK4_OUTLINES } from './data/hsk4/index';
import { buildMergedDictionary } from './utils/chinese';
import {
  CURRICULUM_META,
  getCurriculumStorageKeys,
  parseSlideProgressMap,
  resolveInitialCurriculum,
  resolveSavedLessonId,
  STORAGE_ACTIVE_CURRICULUM_KEY,
} from './utils/curriculum';
import {
  parsePersistedReadingSettings,
  resolveInitialPrismCursor,
  resolveInitialSlideFontSize,
  resolveInitialTheme,
  resolveInitialViewMode,
  STORAGE_PRISM_CURSOR_KEY,
  STORAGE_READING_SETTINGS_KEY,
  STORAGE_SLIDE_FONT_SIZE_KEY,
  STORAGE_THEME_KEY,
  STORAGE_VIEW_MODE_KEY,
} from './utils/layoutMode';
import { scheduleWaterDropAction } from './utils/liquidPhysics';
import { buildLessonSlides, getSectionStartIndices } from './utils/slideBuilder';
import { stopSpeaking } from './utils/speech';
import {
  loadVocabNotes,
  saveVocabNotesToStorage,
  updateVocabNoteMap,
} from './utils/vocabNotes';
import {
  ClickSoundType,
  isInteractiveClickTarget,
  loadClickSoundType,
  playClickSound,
  saveClickSoundType,
} from './utils/clickSounds';
import { bgmPlayer, BgmPlayerSnapshot } from './utils/bgmPlayer';

import { SlideFrame } from './components/shared/SlideFrame';
import { CurriculumSwitcher } from './components/shared/CurriculumSwitcher';
import { LiquidPhysicsLayer } from './components/shared/LiquidPhysicsLayer';
import { LiquidPrismCursor } from './components/shared/LiquidPrismCursor';
import { MorphingTabIndicator } from './components/shared/MorphingTabIndicator';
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
import { HomeworkSlide } from './components/slides/HomeworkSlide';
import {
  HomeworkGradeResult,
  HomeworkLessonProgress,
  loadHomeworkProgressMap,
  saveHomeworkProgressMap,
  updateHomeworkProgressMap,
} from './data/homework';

import { SettingsPopover } from './components/features/SettingsPopover';
import { SoundCenterPopover } from './components/features/SoundCenterPopover';
import { WordLookupPopover } from './components/features/WordLookupPopover';
import { FlashcardStudio } from './components/flashcard/FlashcardStudio';
import { LessonSidebar } from './components/features/LessonSidebar';
import { AiLessonImporterModal } from './components/features/AiLessonImporterModal';
import { HomeDashboard } from './components/features/HomeDashboard';
import { UserProfileModal } from './components/features/UserProfileModal';
import {
  computeLessonProgressPercent,
  LessonFurthestSlideMap,
  loadLessonFurthestSlides,
  recordLessonFurthestSlide,
  saveLessonFurthestSlides,
} from './utils/lessonProgress';
import {
  buildBackupFileName,
  createProfileBackupPayload,
  deleteSavedProfile,
  importProfileBackupJson,
  loadProfilesIndex,
  ProfileImportResult,
  ProfileSwitchResult,
  restoreActiveProfileOnBoot,
  signInOrSwitchProfile,
  syncActiveProfileSnapshot,
  UserProfileMeta,
} from './utils/userProfileStorage';
import { FlashcardItem } from './utils/flashcardEngine';
import {
  buildMultiLessonFlashcardDeck,
  buildWrongWordsFlashcardDeck,
  DailyGoalOption,
  DailyStudyLog,
  getSortedWrongWords,
  loadCompletedLessons,
  loadDailyGoal,
  loadDailyStudyLog,
  loadWrongWordsMap,
  makeStudiedWordKey,
  makeWrongWordKey,
  markLessonCompleted,
  markWrongWordMastered,
  recordCorrectReview,
  recordStudiedWord,
  recordWrongWord,
  saveCompletedLessons,
  saveDailyGoal,
  saveDailyStudyLog,
  saveWrongWordsMap,
  toggleLessonCompleted,
  WrongWordsMap,
} from './utils/studyProgress';

const SECTION_NAV_ITEMS: { key: SlideSectionKey; label: string }[] = [
  { key: 'cover', label: 'Bìa' },
  { key: 'warmup', label: 'Khởi động' },
  { key: 'vocab', label: 'Từ mới' },
  { key: 'grammar', label: 'Ngữ pháp' },
  { key: 'text', label: 'Bài khóa' },
  { key: 'practice', label: 'Luyện tập' },
  { key: 'homework', label: 'Bài tập về nhà' },
];

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function getBaseLessonsForCurriculum(
  curriculum: HskCurriculum
): Record<number, LessonData> {
  return curriculum === 'hsk4' ? HSK4_INITIAL_LESSONS : INITIAL_LESSONS;
}

function loadCurriculumLessonsMap(
  curriculum: HskCurriculum
): Record<number, LessonData> {
  const base = getBaseLessonsForCurriculum(curriculum);
  const custom = loadFromStorage<Record<number, LessonData>>(
    getCurriculumStorageKeys(curriculum).customLessons,
    {}
  );
  return { ...base, ...custom };
}

function loadSavedLessonIdForCurriculum(curriculum: HskCurriculum): number {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(
      getCurriculumStorageKeys(curriculum).lastLessonId
    );
  } catch {
    // ignore storage read errors
  }
  return resolveSavedLessonId(raw, CURRICULUM_META[curriculum].lessonCount);
}

function loadSavedSlideIndexForLesson(
  curriculum: HskCurriculum,
  lessonId: number,
  maxSlideIndex: number
): number {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(
      getCurriculumStorageKeys(curriculum).slideProgress
    );
  } catch {
    // ignore storage read errors
  }
  const map = parseSlideProgressMap(raw);
  const saved = map[lessonId];
  if (typeof saved !== 'number' || !Number.isFinite(saved)) return 0;
  return Math.max(0, Math.min(Math.max(0, maxSlideIndex), Math.floor(saved)));
}

function persistLastLessonId(curriculum: HskCurriculum, lessonId: number): void {
  try {
    window.localStorage.setItem(
      getCurriculumStorageKeys(curriculum).lastLessonId,
      String(lessonId)
    );
  } catch {
    // ignore storage quota errors
  }
}

function persistSlideIndex(
  curriculum: HskCurriculum,
  lessonId: number,
  slideIdx: number
): void {
  const key = getCurriculumStorageKeys(curriculum).slideProgress;
  try {
    const map = parseSlideProgressMap(window.localStorage.getItem(key));
    map[lessonId] = Math.max(0, Math.floor(slideIdx));
    window.localStorage.setItem(key, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export default function App() {
  // Restore active user profile vault synchronously on boot before reading any persisted state
  const [activeProfile, setActiveProfile] = useState<UserProfileMeta | null>(() =>
    restoreActiveProfileOnBoot()
  );
  const [savedProfiles, setSavedProfiles] = useState<UserProfileMeta[]>(() =>
    loadProfilesIndex()
  );
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileEpoch, setProfileEpoch] = useState(0);

  const [curriculum, setCurriculum] = useState<HskCurriculum>(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_ACTIVE_CURRICULUM_KEY);
    } catch {
      // ignore storage read errors
    }
    return resolveInitialCurriculum(saved);
  });

  const [lessonsMap, setLessonsMap] = useState<Record<number, LessonData>>(() =>
    loadCurriculumLessonsMap(curriculum)
  );

  const [currentLessonId, setCurrentLessonId] = useState<number>(() =>
    loadSavedLessonIdForCurriculum(curriculum)
  );

  const [slideIndex, setSlideIndex] = useState<number>(() => {
    const initialMap = loadCurriculumLessonsMap(curriculum);
    const initialLessonId = loadSavedLessonIdForCurriculum(curriculum);
    const initialLesson =
      initialMap[initialLessonId] ?? getBaseLessonsForCurriculum(curriculum)[1];
    const total = buildLessonSlides(initialLesson).length;
    return loadSavedSlideIndexForLesson(curriculum, initialLessonId, total - 1);
  });

  const [slideDirection, setSlideDirection] = useState<'forward' | 'backward' | 'none'>('none');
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
    loadFromStorage<BookmarkedWord[]>(
      getCurriculumStorageKeys(curriculum).bookmarks,
      []
    )
  );

  const [vocabNotes, setVocabNotes] = useState<Record<string, string>>(() =>
    loadVocabNotes(curriculum)
  );

  const handleSaveVocabNote = useCallback(
    (hanzi: string, noteText: string) => {
      setVocabNotes((prev) => {
        const next = updateVocabNoteMap(prev, hanzi, noteText);
        saveVocabNotesToStorage(next, curriculum);
        return next;
      });
    },
    [curriculum]
  );

  const [exerciseScores, setExerciseScores] = useState<
    Record<string, { correct: number; total: number }>
  >({});

  const [homeworkProgressMap, setHomeworkProgressMap] = useState<
    Record<number, HomeworkLessonProgress>
  >(() => loadHomeworkProgressMap(curriculum));

  const handleSaveHomeworkProgress = useCallback(
    (lessonId: number, grade: HomeworkGradeResult) => {
      setHomeworkProgressMap((prev) => {
        const next = updateHomeworkProgressMap(prev, lessonId, grade);
        saveHomeworkProgressMap(next, curriculum);
        return next;
      });
    },
    [curriculum]
  );

  // UI overlays & view state (Home Dashboard is default landing page)
  const [activeView, setActiveView] = useState<'home' | 'lesson'>('home');
  const [activeLookup, setActiveLookup] = useState<ActiveWordLookup | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [flashcardOpen, setFlashcardOpen] = useState(false);
  const [customFlashcardSession, setCustomFlashcardSession] = useState<{
    title: string;
    subtitle: string;
    kind: 'multi' | 'wrong';
    deck: FlashcardItem[];
  } | null>(null);
  const [slideLayerPopped, setSlideLayerPopped] = useState(false);
  const [importerOpen, setImporterOpen] = useState(false);
  const [importerTargetId, setImporterTargetId] = useState(4);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Study Progress, Streak, Completed Lessons, & Wrong Words state (localStorage)
  const [dailyStudyLog, setDailyStudyLog] = useState<DailyStudyLog>(() =>
    loadDailyStudyLog()
  );
  const [dailyGoal, setDailyGoal] = useState<DailyGoalOption>(() =>
    loadDailyGoal()
  );
  const [completedLessons, setCompletedLessons] = useState<number[]>(() =>
    loadCompletedLessons(curriculum)
  );
  const [lessonFurthestSlides, setLessonFurthestSlides] =
    useState<LessonFurthestSlideMap>(() => loadLessonFurthestSlides(curriculum));
  const [wrongWordsMap, setWrongWordsMap] = useState<WrongWordsMap>(() =>
    loadWrongWordsMap()
  );

  const sortedWrongWords = useMemo(
    () => getSortedWrongWords(wrongWordsMap),
    [wrongWordsMap]
  );

  const handleChangeDailyGoal = useCallback((nextGoal: DailyGoalOption) => {
    setDailyGoal(nextGoal);
    saveDailyGoal(nextGoal);
  }, []);

  const handleTrackWordStudied = useCallback(
    (wordCurriculum: HskCurriculum, lessonId: number, hanzi: string) => {
      const key = makeStudiedWordKey(wordCurriculum, lessonId, hanzi);
      setDailyStudyLog((prev) => {
        const { nextLog, added } = recordStudiedWord(prev, key);
        if (!added) return prev;
        saveDailyStudyLog(nextLog);
        return nextLog;
      });
    },
    []
  );

  const handleToggleLessonCompleted = useCallback(
    (lessonId: number) => {
      setCompletedLessons((prev) => {
        const next = toggleLessonCompleted(prev, lessonId);
        saveCompletedLessons(curriculum, next);
        return next;
      });
    },
    [curriculum]
  );

  const handleFlashcardWordStudied = useCallback(
    (card: FlashcardItem) => {
      const cardCur = card.curriculum ?? curriculum;
      const cardLesson = card.lessonId ?? currentLessonId;
      handleTrackWordStudied(cardCur, cardLesson, card.hanzi);
    },
    [curriculum, currentLessonId, handleTrackWordStudied]
  );

  const handleFlashcardWordWrong = useCallback(
    (card: FlashcardItem) => {
      const cardCur = card.curriculum ?? curriculum;
      const cardLesson = card.lessonId ?? currentLessonId;
      setWrongWordsMap((prev) => {
        const next = recordWrongWord(prev, {
          curriculum: cardCur,
          lessonId: cardLesson,
          hanzi: card.hanzi,
          pinyin: card.pinyin,
          pos: card.pos,
          meaning: card.meaning,
          hanViet: card.hanViet,
          hskLevel: card.hskLevel,
          exampleCn: card.exampleCn,
          examplePinyin: card.examplePinyin,
          exampleVn: card.exampleVn,
        });
        saveWrongWordsMap(next);
        return next;
      });
    },
    [curriculum, currentLessonId]
  );

  const handleFlashcardWordCorrect = useCallback(
    (card: FlashcardItem) => {
      const cardCur = card.curriculum ?? curriculum;
      const cardLesson = card.lessonId ?? currentLessonId;
      const key = makeWrongWordKey(cardCur, cardLesson, card.hanzi);
      setWrongWordsMap((prev) => {
        if (!prev[key]) return prev;
        const next = recordCorrectReview(prev, key);
        saveWrongWordsMap(next);
        return next;
      });
    },
    [curriculum, currentLessonId]
  );

  const handleMarkWrongWordMasteredByKey = useCallback((key: string) => {
    setWrongWordsMap((prev) => {
      const next = markWrongWordMastered(prev, key);
      saveWrongWordsMap(next);
      return next;
    });
  }, []);

  const handleFlashcardWordMastered = useCallback(
    (card: FlashcardItem) => {
      const cardCur = card.curriculum ?? curriculum;
      const cardLesson = card.lessonId ?? currentLessonId;
      const key = makeWrongWordKey(cardCur, cardLesson, card.hanzi);
      handleMarkWrongWordMasteredByKey(key);
    },
    [curriculum, currentLessonId, handleMarkWrongWordMasteredByKey]
  );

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

  const [slideFontSize, setSlideFontSize] = useState<SlideFontSize>(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_SLIDE_FONT_SIZE_KEY);
    } catch {
      // ignore storage read errors
    }
    return resolveInitialSlideFontSize(saved);
  });

  const [prismCursorEnabled, setPrismCursorEnabled] = useState<boolean>(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_PRISM_CURSOR_KEY);
    } catch {
      // ignore storage read errors
    }
    return resolveInitialPrismCursor(saved);
  });

  const [clickSoundType, setClickSoundType] = useState<ClickSoundType>(() =>
    loadClickSoundType()
  );
  const [soundCenterOpen, setSoundCenterOpen] = useState<boolean>(false);
  const [bgmState, setBgmState] = useState<BgmPlayerSnapshot>(() =>
    bgmPlayer.getSnapshot()
  );

  useEffect(() => {
    return bgmPlayer.subscribe((next) => setBgmState(next));
  }, []);

  useEffect(() => {
    saveClickSoundType(clickSoundType);
  }, [clickSoundType]);

  // Global click sound across all interactive controls (6 acoustic styles or off)
  useEffect(() => {
    if (clickSoundType === 'off') return;

    const handleGlobalPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (isInteractiveClickTarget(e.target)) {
        playClickSound(clickSoundType);
      }
    };

    document.addEventListener('pointerdown', handleGlobalPointerDown, {
      capture: true,
      passive: true,
    });
    return () => {
      document.removeEventListener('pointerdown', handleGlobalPointerDown, {
        capture: true,
      });
    };
  }, [clickSoundType]);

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
    try {
      window.localStorage.setItem(STORAGE_SLIDE_FONT_SIZE_KEY, slideFontSize);
    } catch {
      // ignore storage quota errors
    }
  }, [slideFontSize]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_PRISM_CURSOR_KEY,
        String(prismCursorEnabled)
      );
    } catch {
      // ignore storage quota errors
    }
  }, [prismCursorEnabled]);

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
  const soundBtnRef = useRef<HTMLButtonElement | null>(null);
  const sectionNavRef = useRef<HTMLElement | null>(null);

  const activeMeta = CURRICULUM_META[curriculum];
  const activeOutlines =
    curriculum === 'hsk4' ? NEW_HSK4_OUTLINES : NEW_HSK3_OUTLINES;
  const baseLessons = getBaseLessonsForCurriculum(curriculum);
  const currentLesson = lessonsMap[currentLessonId] ?? baseLessons[1];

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

  // Compute granular 0..100% progress per lesson for the Liquid Glass Water bar in LessonSidebar
  const lessonProgressPercents = useMemo(() => {
    const completedSet = new Set(completedLessons);
    let savedSlideMap: Record<number, number> = {};
    try {
      savedSlideMap = parseSlideProgressMap(
        window.localStorage.getItem(getCurriculumStorageKeys(curriculum).slideProgress)
      );
    } catch {
      savedSlideMap = {};
    }

    const result: Record<number, number> = {};
    for (const outline of activeOutlines) {
      const lesson = lessonsMap[outline.id];
      const totalSlides = lesson ? buildLessonSlides(lesson).length : 1;
      const recordedFurthest = lessonFurthestSlides[outline.id];
      const fallbackSlide = savedSlideMap[outline.id];
      const effectiveFurthest =
        typeof recordedFurthest === 'number'
          ? Math.max(recordedFurthest, fallbackSlide ?? 0)
          : typeof fallbackSlide === 'number' && fallbackSlide > 0
            ? fallbackSlide
            : undefined;
      result[outline.id] = computeLessonProgressPercent(
        effectiveFurthest,
        totalSlides,
        completedSet.has(outline.id)
      );
    }
    return result;
  }, [activeOutlines, lessonsMap, lessonFurthestSlides, completedLessons, curriculum]);

  // Track visited slides + furthest slide reached + auto-mark lesson completed upon reaching Ending slide
  useEffect(() => {
    if (!currentSlide || activeView !== 'lesson' || flashcardOpen) return;
    setVisitedSlides((prev) => {
      if (prev.has(currentSlide.id)) return prev;
      const next = new Set(prev);
      next.add(currentSlide.id);
      return next;
    });
    setLessonFurthestSlides((prev) => {
      const { next, changed } = recordLessonFurthestSlide(
        prev,
        currentLessonId,
        slideIndex
      );
      if (!changed) return prev;
      saveLessonFurthestSlides(curriculum, next);
      return next;
    });
    if (currentSlide.type === 'ending') {
      setCompletedLessons((prev) => {
        if (prev.includes(currentLessonId)) return prev;
        const next = markLessonCompleted(prev, currentLessonId);
        saveCompletedLessons(curriculum, next);
        return next;
      });
    }
  }, [currentSlide, activeView, flashcardOpen, currentLessonId, slideIndex, curriculum]);

  // Persist active curriculum, last opened lesson, and per-lesson slide progress
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ACTIVE_CURRICULUM_KEY, curriculum);
    } catch {
      // ignore storage quota errors
    }
  }, [curriculum]);

  useEffect(() => {
    persistLastLessonId(curriculum, currentLessonId);
  }, [curriculum, currentLessonId]);

  useEffect(() => {
    persistSlideIndex(curriculum, currentLessonId, slideIndex);
  }, [curriculum, currentLessonId, slideIndex]);

  // Keep active user profile's isolated vault continuously synced with live state
  useEffect(() => {
    if (!activeProfile) return;
    syncActiveProfileSnapshot();
  }, [
    activeProfile,
    curriculum,
    currentLessonId,
    slideIndex,
    lessonFurthestSlides,
    completedLessons,
    vocabNotes,
    bookmarks,
    homeworkProgressMap,
    dailyStudyLog,
    dailyGoal,
    wrongWordsMap,
    readingSettings,
    viewMode,
    themeMode,
    slideFontSize,
    prismCursorEnabled,
    clickSoundType,
    bgmState.volume,
    bgmState.loopMode,
    bgmState.sourceMode,
    bgmState.currentTrackId,
    bgmState.youtubeTracks,
    bgmState.currentYoutubeTrack,
    lessonsMap,
  ]);

  useEffect(() => {
    if (!activeProfile) return;
    const flushVault = () => {
      syncActiveProfileSnapshot();
    };
    window.addEventListener('beforeunload', flushVault);
    document.addEventListener('visibilitychange', flushVault);
    return () => {
      window.removeEventListener('beforeunload', flushVault);
      document.removeEventListener('visibilitychange', flushVault);
    };
  }, [activeProfile]);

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
      setSlideIndex((prev) => {
        const clamped = Math.max(0, Math.min(slides.length - 1, nextIndex));
        if (clamped > prev) setSlideDirection('forward');
        else if (clamped < prev) setSlideDirection('backward');
        return clamped;
      });
    },
    [slides.length]
  );

  // Keyboard navigation (← / →) and Escape to close overlays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (profileModalOpen) {
          setProfileModalOpen(false);
          return;
        }
        if (soundCenterOpen) {
          setSoundCenterOpen(false);
          return;
        }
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

      if (
        activeView === 'home' ||
        sidebarOpen ||
        flashcardOpen ||
        importerOpen ||
        settingsOpen ||
        soundCenterOpen ||
        profileModalOpen
      )
        return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;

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
    activeView,
    slideIndex,
    goToSlide,
    activeLookup,
    sidebarOpen,
    flashcardOpen,
    importerOpen,
    settingsOpen,
    soundCenterOpen,
    profileModalOpen,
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
      scheduleWaterDropAction(() => {
        setActiveLookup({
          word,
          entry,
          example: vocabMatch?.examples[0],
          rect,
        });
      }, 90);
    },
    [currentLesson.vocabulary]
  );

  const toggleBookmarkEntry = useCallback(
    (entry: DictionaryEntry, example?: VocabItem['examples'][0]) => {
      const storageKey = getCurriculumStorageKeys(curriculum).bookmarks;
      setBookmarks((prev) => {
        const exists = prev.some((b) => b.hanzi === entry.hanzi);
        const next = exists
          ? prev.filter((b) => b.hanzi !== entry.hanzi)
          : [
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
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
    },
    [curriculum, currentLesson.id]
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
          hskLevel: vocab.hskLevel ?? activeMeta.defaultHskLevel,
        },
        vocab.examples[0]
      );
    },
    [toggleBookmarkEntry, activeMeta.defaultHskLevel]
  );

  const handleLessonCreated = (newLesson: LessonData) => {
    const storageKey = getCurriculumStorageKeys(curriculum).customLessons;
    setLessonsMap((prev) => {
      const updated = { ...prev, [newLesson.id]: newLesson };
      const customOnly: Record<number, LessonData> = {};
      Object.values(updated).forEach((l) => {
        if (l.isCustom) customOnly[l.id] = l;
      });
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(customOnly));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
    setCurrentLessonId(newLesson.id);
    setSlideDirection('forward');
    setSlideIndex(0);
    setActiveLookup(null);
    setActiveView('lesson');
  };

  const handleSelectLesson = (id: number) => {
    stopSpeaking();
    const targetLesson = lessonsMap[id] ?? baseLessons[1];
    const totalSlides = targetLesson ? buildLessonSlides(targetLesson).length : 1;
    const savedSlide = loadSavedSlideIndexForLesson(
      curriculum,
      id,
      Math.max(0, totalSlides - 1)
    );
    setCurrentLessonId(id);
    setSlideDirection('forward');
    setSlideIndex(savedSlide);
    setActiveLookup(null);
    setFlashcardOpen(false);
    setCustomFlashcardSession(null);
    setActiveView('lesson');
    setReadingSettings((prev) => ({ ...prev, maskedSpeaker: null }));
  };

  const handleGoHome = () => {
    stopSpeaking();
    setActiveLookup(null);
    setFlashcardOpen(false);
    setCustomFlashcardSession(null);
    setSidebarOpen(false);
    setActiveView('home');
  };

  const rehydrateAllStateFromStorage = useCallback(() => {
    stopSpeaking();
    setActiveLookup(null);
    setFlashcardOpen(false);
    setCustomFlashcardSession(null);

    let savedCurriculum: string | null = null;
    let savedReadingRaw: string | null = null;
    let savedViewRaw: string | null = null;
    let savedThemeRaw: string | null = null;
    let savedFontRaw: string | null = null;
    let savedPrismRaw: string | null = null;
    try {
      savedCurriculum = window.localStorage.getItem(STORAGE_ACTIVE_CURRICULUM_KEY);
      savedReadingRaw = window.localStorage.getItem(STORAGE_READING_SETTINGS_KEY);
      savedViewRaw = window.localStorage.getItem(STORAGE_VIEW_MODE_KEY);
      savedThemeRaw = window.localStorage.getItem(STORAGE_THEME_KEY);
      savedFontRaw = window.localStorage.getItem(STORAGE_SLIDE_FONT_SIZE_KEY);
      savedPrismRaw = window.localStorage.getItem(STORAGE_PRISM_CURSOR_KEY);
    } catch {
      // ignore storage read errors
    }

    const nextCurriculum = resolveInitialCurriculum(savedCurriculum);
    const nextLessonsMap = loadCurriculumLessonsMap(nextCurriculum);
    const nextLessonId = loadSavedLessonIdForCurriculum(nextCurriculum);
    const nextLesson =
      nextLessonsMap[nextLessonId] ??
      getBaseLessonsForCurriculum(nextCurriculum)[1];
    const nextTotalSlides = buildLessonSlides(nextLesson).length;
    const nextSlideIdx = loadSavedSlideIndexForLesson(
      nextCurriculum,
      nextLessonId,
      Math.max(0, nextTotalSlides - 1)
    );
    const nextKeys = getCurriculumStorageKeys(nextCurriculum);
    const width = typeof window !== 'undefined' ? window.innerWidth : 1280;

    setCurriculum(nextCurriculum);
    setLessonsMap(nextLessonsMap);
    setCurrentLessonId(nextLessonId);
    setSlideDirection('none');
    setSlideIndex(nextSlideIdx);
    setBookmarks(loadFromStorage<BookmarkedWord[]>(nextKeys.bookmarks, []));
    setVocabNotes(loadVocabNotes(nextCurriculum));
    setHomeworkProgressMap(loadHomeworkProgressMap(nextCurriculum));
    setCompletedLessons(loadCompletedLessons(nextCurriculum));
    setLessonFurthestSlides(loadLessonFurthestSlides(nextCurriculum));
    setDailyStudyLog(loadDailyStudyLog());
    setDailyGoal(loadDailyGoal());
    setWrongWordsMap(loadWrongWordsMap());
    setReadingSettings(parsePersistedReadingSettings(savedReadingRaw));
    setViewMode(resolveInitialViewMode(savedViewRaw, width));
    setThemeMode(resolveInitialTheme(savedThemeRaw));
    setSlideFontSize(resolveInitialSlideFontSize(savedFontRaw));
    setPrismCursorEnabled(resolveInitialPrismCursor(savedPrismRaw));
    setClickSoundType(loadClickSoundType());
    setExerciseScores({});
    setVisitedSlides(new Set());
    bgmPlayer.reloadFromStorage();
    setProfileEpoch((prev) => prev + 1);
  }, []);

  const handleSignInOrSwitchProfile = useCallback(
    (rawName: string): ProfileSwitchResult => {
      const result = signInOrSwitchProfile(rawName);
      if (!result.ok || !result.profile) return result;
      setActiveProfile(result.profile);
      setSavedProfiles(loadProfilesIndex());
      rehydrateAllStateFromStorage();
      return result;
    },
    [rehydrateAllStateFromStorage]
  );

  const handleDeleteProfile = useCallback((profileId: string) => {
    deleteSavedProfile(profileId);
    setSavedProfiles(loadProfilesIndex());
  }, []);

  const handleExportProfileBackup = useCallback(() => {
    const payload = createProfileBackupPayload();
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = buildBackupFileName(activeProfile);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [activeProfile]);

  const handleImportProfileBackup = useCallback(
    (rawJson: string): ProfileImportResult => {
      const result = importProfileBackupJson(rawJson);
      if (!result.ok) return result;
      if (result.profile) {
        setActiveProfile(result.profile);
      }
      setSavedProfiles(loadProfilesIndex());
      rehydrateAllStateFromStorage();
      return result;
    },
    [rehydrateAllStateFromStorage]
  );

  const handleStartCustomFlashcards = (lessonIds: number[]) => {
    const deck = buildMultiLessonFlashcardDeck(curriculum, lessonIds, lessonsMap);
    if (deck.length === 0) return;
    stopSpeaking();
    setActiveLookup(null);
    const labelList = lessonIds.map((id) => `Bài ${id}`).join(', ');
    setCustomFlashcardSession({
      title:
        lessonIds.length === 1
          ? `Luyện Flashcard · ${activeMeta.shortLabel} Bài ${lessonIds[0]}`
          : `Luyện Flashcard gộp (${lessonIds.length} bài ${activeMeta.shortLabel})`,
      subtitle: `Phạm vi: ${labelList}`,
      kind: 'multi',
      deck,
    });
    setFlashcardOpen(true);
  };

  const handleStartWrongWordsFlashcards = () => {
    const deck = buildWrongWordsFlashcardDeck(sortedWrongWords);
    if (deck.length === 0) return;
    stopSpeaking();
    setActiveLookup(null);
    setCustomFlashcardSession({
      title: 'Ôn tập Từ vựng hay sai',
      subtitle: 'Đúng liên tiếp 2 lần hoặc bấm “Đã thuộc chắc” để hoàn thành ôn lại',
      kind: 'wrong',
      deck,
    });
    setFlashcardOpen(true);
  };

  const handleChangeCurriculum = useCallback(
    (nextCurriculum: HskCurriculum) => {
      if (nextCurriculum === curriculum) return;
      stopSpeaking();
      setActiveLookup(null);
      setFlashcardOpen(false);
      setCustomFlashcardSession(null);

      // Persist outgoing curriculum position before switching
      persistLastLessonId(curriculum, currentLessonId);
      persistSlideIndex(curriculum, currentLessonId, slideIndex);

      const nextLessonsMap = loadCurriculumLessonsMap(nextCurriculum);
      const nextLessonId = loadSavedLessonIdForCurriculum(nextCurriculum);
      const nextLesson =
        nextLessonsMap[nextLessonId] ??
        getBaseLessonsForCurriculum(nextCurriculum)[1];
      const nextTotalSlides = buildLessonSlides(nextLesson).length;
      const nextSlideIndex = loadSavedSlideIndexForLesson(
        nextCurriculum,
        nextLessonId,
        nextTotalSlides - 1
      );
      const nextKeys = getCurriculumStorageKeys(nextCurriculum);

      setCurriculum(nextCurriculum);
      setLessonsMap(nextLessonsMap);
      setCurrentLessonId(nextLessonId);
      setSlideDirection('none');
      setSlideIndex(nextSlideIndex);
      setBookmarks(loadFromStorage<BookmarkedWord[]>(nextKeys.bookmarks, []));
      setVocabNotes(loadVocabNotes(nextCurriculum));
      setHomeworkProgressMap(loadHomeworkProgressMap(nextCurriculum));
      setCompletedLessons(loadCompletedLessons(nextCurriculum));
      setLessonFurthestSlides(loadLessonFurthestSlides(nextCurriculum));
      setExerciseScores({});
      setVisitedSlides(new Set());
      setReadingSettings((prev) => ({ ...prev, maskedSpeaker: null }));
    },
    [curriculum, currentLessonId, slideIndex]
  );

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
            curriculum={curriculum}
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
            onWordStudied={(v) =>
              handleTrackWordStudied(curriculum, currentLesson.id, v.hanzi)
            }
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
            key={`${curriculum}-${currentSlide.id}`}
            curriculum={curriculum}
            lessonId={currentLesson.id}
            lessonNumberCn={currentLesson.lessonNumberCn}
            lessonTexts={currentLesson.texts}
            initialTextIndex={Math.max(0, currentSlide.lessonText.index - 1)}
            lessonVocabulary={currentLesson.vocabulary}
            lessonGrammar={currentLesson.grammar}
            dict={dict}
            vocabSet={vocabSet}
            bookmarkedSet={bookmarkedSet}
            pinyinMode={readingSettings.pinyinMode}
            showTranslation={readingSettings.showTranslation}
            speechRate={readingSettings.speechRate}
            overlaysOpen={
              sidebarOpen ||
              flashcardOpen ||
              importerOpen ||
              settingsOpen ||
              soundCenterOpen ||
              profileModalOpen ||
              Boolean(activeLookup)
            }
            onTogglePinyin={() =>
              handleUpdateSettings({
                pinyinMode: readingSettings.pinyinMode === 'none' ? 'all' : 'none',
              })
            }
            onToggleTranslation={() =>
              handleUpdateSettings({
                showTranslation: !readingSettings.showTranslation,
              })
            }
            onChangeSpeechRate={(rate) =>
              handleUpdateSettings({ speechRate: rate })
            }
            onToggleVocabBookmark={handleToggleVocabBookmark}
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
            key={`${profileEpoch}-${curriculum}-${currentSlide.id}`}
            curriculum={curriculum}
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
      case 'homework':
        return (
          <HomeworkSlide
            key={`${curriculum}-${currentSlide.id}`}
            curriculum={curriculum}
            lesson={currentLesson}
            dict={dict}
            vocabSet={vocabSet}
            pinyinMode={readingSettings.pinyinMode}
            showTranslation={readingSettings.showTranslation}
            savedProgress={homeworkProgressMap[currentLesson.id] ?? null}
            onSaveProgress={handleSaveHomeworkProgress}
            onWordClick={handleWordClick}
            isMobileMode={isMobileMode}
          />
        );
      case 'ending':
      default:
        return (
          <EndingSlide
            curriculum={curriculum}
            lesson={currentLesson}
            visitedCount={visitedSlides.size}
            totalSlides={slides.length}
            bookmarkedCount={bookmarks.length}
            exerciseScoreSummary={exerciseScoreSummary}
            homeworkProgress={homeworkProgressMap[currentLesson.id] ?? null}
            onOpenFlashcards={() => setFlashcardOpen(true)}
            onOpenHomework={() =>
              scheduleWaterDropAction(() => goToSlide(sectionStarts.homework))
            }
            onRestartLesson={() => goToSlide(0)}
            isMobileMode={isMobileMode}
          />
        );
    }
  };

  return (
    <MotionConfig reducedMotion="user">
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
      {/* Global ColorOS 17 Luminous Glass & Liquid Physics Layer */}
      <LiquidPhysicsLayer />
      <LiquidPrismCursor enabled={prismCursorEnabled} />

      {/* Ultra-Clean Single-Row Top Header (~52px) */}
      <header
        data-testid="app-header"
        className={`h-[52px] shrink-0 px-2 sm:px-3 flex items-center justify-between gap-1 sm:gap-2 border-b transition-colors z-30 ${
          isDark
            ? 'bg-[#1E293B] border-[#334155] text-slate-100'
            : isFullscreen
              ? 'bg-[#1F3322] border-[#2E7D32] text-white'
              : 'bg-white border-slate-200/90 text-slate-900'
        }`}
      >
        {/* Left: Home Button + Dynamic Lesson Drawer Button + HSK 3/4 Switcher + Clean Section Navigation */}
        <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 flex-1">
          <button
            type="button"
            data-testid="nav-home-btn"
            onClick={() => scheduleWaterDropAction(handleGoHome)}
            aria-label="Quay về Sảnh chờ"
            aria-current={activeView === 'home' && !flashcardOpen ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 px-2 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeView === 'home' && !flashcardOpen
                ? 'oppo-water-btn-green text-white'
                : isDark
                  ? 'oppo-water-btn-soft-green text-[#86EFAC]'
                  : isFullscreen
                    ? 'oppo-water-btn text-white'
                    : 'oppo-water-btn-soft-green text-[#2E7D32]'
            }`}
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            <span>Sảnh chờ</span>
          </button>

          <button
            type="button"
            data-testid="lesson-drawer-btn"
            onClick={() => scheduleWaterDropAction(() => setSidebarOpen((prev) => !prev))}
            aria-label={
              activeView === 'lesson'
                ? `Mở danh sách bài học (đang học Bài ${currentLessonId})`
                : `Mở danh sách ${activeMeta.lessonCount} bài ${activeMeta.fullTitleVn}`
            }
            className={`oppo-water-btn-soft-green inline-flex items-center gap-1 px-2 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isDark
                ? 'text-[#86EFAC]'
                : isFullscreen
                  ? 'text-white'
                  : 'text-[#2E7D32]'
            }`}
          >
            <Menu className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden md:inline">
              {activeView === 'lesson' ? `Bài ${currentLessonId}` : 'Danh sách bài'}
            </span>
            <ChevronDown className="hidden md:inline w-3.5 h-3.5 opacity-75 shrink-0" />
          </button>

          <CurriculumSwitcher
            curriculum={curriculum}
            onChange={handleChangeCurriculum}
            variant="header"
            isDark={isDark}
            isFullscreen={isFullscreen}
          />

          {/* In-Lesson Section Navigation (shown when inside a lesson) */}
          {activeView === 'lesson' && (
            <>
              {/* Compact Dropdown on Narrow Mobile (< 640px) to guarantee 1 single top row */}
              <div className="sm:hidden flex items-center gap-1 min-w-0 flex-1">
                <select
                  aria-label="Chọn mục bài học"
                  value={currentSlide.section}
                  onChange={(e) =>
                    goToSlide(sectionStarts[e.target.value as SlideSectionKey])
                  }
                  className={`min-w-0 w-full max-w-[116px] truncate rounded-lg border px-1.5 py-1 text-xs font-bold cursor-pointer focus:outline-none ${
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

              {/* Smooth Horizontal Section Tabs with Morphing Underline Indicator on >= 640px */}
              <nav
                ref={sectionNavRef}
                aria-label="Nhảy nhanh theo mục bài học"
                className="relative hidden sm:flex items-center gap-0.5 xl:gap-1 overflow-x-auto no-scrollbar min-w-0"
              >
                <MorphingTabIndicator
                  containerRef={sectionNavRef}
                  activeKey={flashcardOpen ? null : currentSlide.section}
                  variant="underline"
                  className={
                    isDark
                      ? 'bg-[#86EFAC]'
                      : isFullscreen
                        ? 'bg-[#FFC107]'
                        : 'bg-[#559E2D]'
                  }
                />
                {SECTION_NAV_ITEMS.map((item) => {
                  const isActive = !flashcardOpen && currentSlide.section === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      data-tab-active={isActive ? 'true' : 'false'}
                      data-testid={`nav-section-${item.key}`}
                      onClick={() => {
                        if (flashcardOpen) setSlideLayerPopped(true);
                        goToSlide(sectionStarts[item.key]);
                      }}
                      className={`px-1.5 xl:px-2 py-1.5 text-xs font-semibold border-b-2 border-transparent transition-colors cursor-pointer whitespace-nowrap shrink-0 rounded-md ${
                        isActive
                          ? isDark
                            ? 'text-[#86EFAC]'
                            : isFullscreen
                              ? 'text-[#FFC107]'
                              : 'text-[#2E7D32]'
                          : isDark
                            ? 'text-slate-300 hover:text-white'
                            : isFullscreen
                              ? 'text-white/75 hover:text-white'
                              : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </>
          )}
        </div>

        {/* Right: Flashcard, AI Creator, Sound Center, Fullscreen, User Profile, and Settings */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setActiveLookup(null);
              scheduleWaterDropAction(() => {
                setCustomFlashcardSession(null);
                setFlashcardOpen((prev) => {
                  if (prev) setSlideLayerPopped(true);
                  return !prev;
                });
              });
            }}
            aria-label={flashcardOpen ? 'Đóng Flashcard' : 'Mở thẻ Flashcard'}
            aria-pressed={flashcardOpen}
            className={`inline-flex items-center gap-1.5 px-2 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              flashcardOpen
                ? 'oppo-water-btn-green text-white'
                : isDark
                  ? 'oppo-water-btn-soft-green text-[#86EFAC]'
                  : isFullscreen
                    ? 'oppo-water-btn text-white'
                    : 'oppo-water-btn-soft-green text-[#2E7D32]'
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
              scheduleWaterDropAction(() => {
                setImporterTargetId(curriculum === 'hsk4' ? currentLessonId : 4);
                setImporterOpen(true);
              });
            }}
            className={`oppo-water-btn-green hidden ${
              activeView === 'lesson' ? '2xl:inline-flex' : 'xl:inline-flex'
            } items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FFC107] shrink-0" />
            <span>Tạo bài AI</span>
          </button>

          {/* Sound Center Popover Anchor & Trigger */}
          <div className="relative">
            <button
              ref={soundBtnRef}
              type="button"
              data-testid="sound-center-button"
              data-bgm-playing={bgmState.isPlaying ? 'true' : 'false'}
              aria-expanded={soundCenterOpen}
              aria-haspopup="dialog"
              aria-label={
                bgmState.isPlaying
                  ? 'Trung tâm Âm thanh (Nhạc nền đang phát)'
                  : 'Trung tâm Âm thanh'
              }
              title={
                bgmState.isPlaying
                  ? 'Trung tâm Âm thanh · Nhạc nền đang phát'
                  : 'Trung tâm Âm thanh'
              }
              onClick={() => {
                if (soundCenterOpen) {
                  setSoundCenterOpen(false);
                } else {
                  setSettingsOpen(false);
                  scheduleWaterDropAction(() => setSoundCenterOpen(true));
                }
              }}
              className={`relative inline-flex items-center justify-center w-8 h-8 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                soundCenterOpen
                  ? 'oppo-water-btn-green text-white'
                  : bgmState.isPlaying
                    ? isDark
                      ? 'oppo-water-btn-soft-green text-[#86EFAC]'
                      : isFullscreen
                        ? 'oppo-water-btn text-[#FFC107]'
                        : 'oppo-water-btn-soft-green text-[#2E7D32]'
                    : clickSoundType !== 'off'
                      ? isDark
                        ? 'oppo-water-btn text-sky-300'
                        : isFullscreen
                          ? 'oppo-water-btn text-sky-200'
                          : 'oppo-water-btn text-sky-600'
                      : isDark
                        ? 'oppo-water-btn text-slate-400'
                        : isFullscreen
                          ? 'oppo-water-btn text-white/60'
                          : 'oppo-water-btn text-slate-500'
              }`}
            >
              <Music className="w-4 h-4 shrink-0" />
              {bgmState.isPlaying && (
                <span
                  data-testid="bgm-playing-wave"
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 inline-flex items-end gap-[1.5px] px-1 py-0.5 rounded-full bg-[#559E2D] shadow-sm"
                >
                  <span className="w-[2px] h-1.5 rounded-full bg-white animate-pulse" />
                  <span className="w-[2px] h-2.5 rounded-full bg-white animate-pulse" />
                  <span className="w-[2px] h-1 rounded-full bg-white animate-pulse" />
                </span>
              )}
            </button>

            <SoundCenterPopover
              open={soundCenterOpen}
              themeMode={themeMode}
              clickSoundType={clickSoundType}
              bgmState={bgmState}
              anchorRef={soundBtnRef}
              onSelectClickSound={setClickSoundType}
              onSetBgmSourceMode={(mode) => bgmPlayer.setSourceMode(mode)}
              onToggleBgmPlay={() => bgmPlayer.togglePlay()}
              onPrevBgmTrack={() => bgmPlayer.stepTrack(-1)}
              onNextBgmTrack={() => bgmPlayer.stepTrack(1)}
              onSelectBgmTrack={(trackId) => bgmPlayer.selectTrack(trackId, true)}
              onPlayYoutubeUrl={(url, title) =>
                bgmPlayer.playYoutubeFromInput(url, title)
              }
              onSaveYoutubeUrl={(url, title) =>
                bgmPlayer.saveYoutubeFromInput(url, title)
              }
              onSelectYoutubeTrack={(trackId) =>
                bgmPlayer.selectYoutubeTrack(trackId, true)
              }
              onRemoveYoutubeTrack={(trackId) =>
                bgmPlayer.removeYoutubeTrack(trackId)
              }
              onSetBgmLoopMode={(mode) => bgmPlayer.setLoopMode(mode)}
              onSetBgmVolume={(vol) => bgmPlayer.setVolume(vol)}
              onClose={() => setSoundCenterOpen(false)}
            />
          </div>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            title={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            className={`oppo-water-btn hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-xl border transition-colors cursor-pointer shrink-0 ${
              isDark
                ? 'text-slate-200'
                : isFullscreen
                  ? 'text-white'
                  : 'text-slate-700'
            }`}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>

          {/* User Profile Trigger (Next to Settings) */}
          <button
            type="button"
            data-testid="navbar-profile-btn"
            onClick={() => {
              setSettingsOpen(false);
              setSoundCenterOpen(false);
              scheduleWaterDropAction(() => setProfileModalOpen(true));
            }}
            aria-label={
              activeProfile
                ? `Tài khoản ${activeProfile.name} (bấm để quản lý)`
                : 'Nhập tên tài khoản để lưu dữ liệu riêng'
            }
            title={
              activeProfile
                ? `Đang học với tài khoản: ${activeProfile.name}`
                : 'Nhập tên để lưu tiến độ học riêng'
            }
            className={`inline-flex items-center gap-1.5 px-2 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 max-w-[116px] ${
              profileModalOpen
                ? 'oppo-water-btn-green text-white'
                : activeProfile
                  ? isDark
                    ? 'oppo-water-btn-soft-green text-[#86EFAC]'
                    : isFullscreen
                      ? 'oppo-water-btn text-white'
                      : 'oppo-water-btn-soft-green text-[#2E7D32]'
                  : isDark
                    ? 'oppo-water-btn text-slate-100'
                    : isFullscreen
                      ? 'oppo-water-btn text-white'
                      : 'oppo-water-btn text-slate-800'
            }`}
          >
            <User className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {activeProfile ? activeProfile.name : 'Nhập tên'}
            </span>
          </button>

          {/* Settings Popover Anchor & Trigger */}
          <div className="relative">
            <button
              ref={settingsBtnRef}
              type="button"
              data-testid="settings-button"
              aria-expanded={settingsOpen}
              aria-haspopup="dialog"
              onClick={() => {
                if (settingsOpen) {
                  setSettingsOpen(false);
                } else {
                  setSoundCenterOpen(false);
                  setProfileModalOpen(false);
                  scheduleWaterDropAction(() => setSettingsOpen(true));
                }
              }}
              className={`inline-flex items-center gap-1.5 px-2 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                settingsOpen
                  ? 'oppo-water-btn-green text-white'
                  : isDark
                    ? 'oppo-water-btn text-slate-100'
                    : isFullscreen
                      ? 'oppo-water-btn text-white'
                      : 'oppo-water-btn text-slate-800'
              }`}
            >
              <Settings className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Cài đặt</span>
            </button>

            <SettingsPopover
              open={settingsOpen}
              settings={readingSettings}
              viewMode={viewMode}
              themeMode={themeMode}
              slideFontSize={slideFontSize}
              prismCursorEnabled={prismCursorEnabled}
              isFullscreen={isFullscreen}
              anchorRef={settingsBtnRef}
              onUpdateSettings={handleUpdateSettings}
              onSetViewMode={handleSetViewMode}
              onSetThemeMode={setThemeMode}
              onSetSlideFontSize={setSlideFontSize}
              onTogglePrismCursor={() => setPrismCursorEnabled((prev) => !prev)}
              onToggleFullscreen={handleToggleFullscreen}
              onClose={() => setSettingsOpen(false)}
            />
          </div>
        </div>
      </header>

      {/* Main Stage — Home Dashboard OR Slide Canvas OR Focused Flashcard Studio */}
      <main
        data-testid="main-stage"
        data-depth-receded={
          sidebarOpen || importerOpen || (Boolean(activeLookup) && isMobileMode)
            ? 'true'
            : 'false'
        }
        className={`liquid-depth-stage flex-1 min-h-0 overflow-hidden flex flex-col ${
          sidebarOpen || importerOpen || (Boolean(activeLookup) && isMobileMode)
            ? 'liquid-depth-recede'
            : ''
        } ${
          flashcardOpen || activeView === 'home'
            ? ''
            : isMobileMode
              ? 'items-center justify-center px-2 sm:px-4 py-2 sm:py-3'
              : 'items-center justify-center px-3 sm:px-6 py-2.5 sm:py-3'
        }`}
      >
        {flashcardOpen ? (
          <div
            key="flashcard-view"
            className="w-full h-full min-h-0 flex flex-col liquid-layer-push"
          >
            <FlashcardStudio
              key={`${profileEpoch}-${curriculum}-${customFlashcardSession?.kind ?? 'standard'}-${customFlashcardSession?.title ?? currentLesson.id}`}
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
              customDeck={
                customFlashcardSession?.kind === 'wrong'
                  ? buildWrongWordsFlashcardDeck(sortedWrongWords)
                  : customFlashcardSession?.deck
              }
              customDeckTitle={customFlashcardSession?.title}
              customDeckSubtitle={customFlashcardSession?.subtitle}
              customDeckKind={customFlashcardSession?.kind}
              backButtonLabel={
                activeView === 'home' ? 'Quay lại Sảnh chờ' : 'Quay lại Slide'
              }
              onToggleBookmark={(card) =>
                toggleBookmarkEntry(
                  {
                    hanzi: card.hanzi,
                    pinyin: card.pinyin,
                    meaning: card.meaning,
                    hanViet: card.hanViet,
                    pos: card.pos,
                    hskLevel: card.hskLevel ?? activeMeta.defaultHskLevel,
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
              onWordStudied={handleFlashcardWordStudied}
              onWordWrong={handleFlashcardWordWrong}
              onWordCorrect={handleFlashcardWordCorrect}
              onWordMastered={handleFlashcardWordMastered}
              onWordClick={handleWordClick}
              onBackToSlides={() => {
                stopSpeaking();
                setActiveLookup(null);
                setSlideLayerPopped(true);
                setCustomFlashcardSession(null);
                setFlashcardOpen(false);
              }}
            />
          </div>
        ) : activeView === 'home' ? (
          <div
            key={`home-dashboard-view-${profileEpoch}`}
            className="w-full h-full min-h-0 flex flex-col"
          >
            <HomeDashboard
              curriculum={curriculum}
              onChangeCurriculum={handleChangeCurriculum}
              lessonsMap={lessonsMap}
              currentLessonId={currentLessonId}
              dailyStudyLog={dailyStudyLog}
              dailyGoal={dailyGoal}
              onChangeDailyGoal={handleChangeDailyGoal}
              completedLessons={completedLessons}
              onToggleLessonCompleted={handleToggleLessonCompleted}
              wrongWords={sortedWrongWords}
              onMarkWrongWordMastered={handleMarkWrongWordMasteredByKey}
              onOpenLesson={handleSelectLesson}
              onStartCustomFlashcards={handleStartCustomFlashcards}
              onStartWrongWordsFlashcards={handleStartWrongWordsFlashcards}
              speechRate={readingSettings.speechRate}
              isDark={isDark}
              isMobileMode={isMobileMode}
              activeProfileName={activeProfile?.name ?? null}
              onOpenProfileModal={() => setProfileModalOpen(true)}
            />
          </div>
        ) : (
          <div
            key={`slide-view-${profileEpoch}`}
            className={`${
              isMobileMode
                ? 'w-full flex-1 min-h-0 md:flex-none flex flex-col items-center justify-center'
                : 'w-full flex-1 min-h-0 flex items-center justify-center'
            } ${slideLayerPopped ? 'liquid-layer-pop' : ''}`}
          >
            <SlideFrame
              curriculum={curriculum}
              badgePosition={badgePosition}
              slideIndex={slideIndex}
              totalSlides={slides.length}
              slideLabel={currentSlide.label}
              slideKey={`${profileEpoch}-${curriculum}-${currentLesson.id}-${currentSlide.id}`}
              slideDirection={slideDirection}
              slideFontSize={slideFontSize}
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

      {/* Multi-Curriculum Sidebar (HSK 3: 18 lessons | HSK 4: 20 lessons grouped 4A/4B) */}
      <LessonSidebar
        open={sidebarOpen}
        curriculum={curriculum}
        onChangeCurriculum={handleChangeCurriculum}
        outlines={activeOutlines}
        loadedLessons={lessonsMap}
        currentLessonId={currentLessonId}
        lessonProgressPercents={lessonProgressPercents}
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
        curriculum={curriculum}
        defaultLessonId={importerTargetId}
        outlines={activeOutlines}
        onClose={() => setImporterOpen(false)}
        onLessonCreated={handleLessonCreated}
      />

      {/* User Profile Account Manager Modal (100% Isolated Data + JSON Backup/Restore) */}
      <UserProfileModal
        open={profileModalOpen}
        isDark={isDark}
        activeProfile={activeProfile}
        savedProfiles={savedProfiles}
        onSignInOrSwitch={handleSignInOrSwitchProfile}
        onDeleteProfile={handleDeleteProfile}
        onExportBackup={handleExportProfileBackup}
        onImportBackup={handleImportProfileBackup}
        onClose={() => setProfileModalOpen(false)}
      />
    </div>
    </MotionConfig>
  );
}
