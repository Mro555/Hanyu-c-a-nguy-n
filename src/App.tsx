import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  ChevronDown,
  Home,
  Layers,
  Maximize2,
  Menu,
  Minimize2,
  Music,
  Search,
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
  SLIDE_FONT_SCALE_MAP,
  STORAGE_PRISM_CURSOR_KEY,
  STORAGE_READING_SETTINGS_KEY,
  STORAGE_SLIDE_FONT_SIZE_KEY,
  STORAGE_THEME_KEY,
  STORAGE_VIEW_MODE_KEY,
} from './utils/layoutMode';
import { applySystemThemeColor } from './utils/themeColorSync';
import {
  isFullscreenActive,
  subscribeFullscreenChange,
  toggleDocumentFullscreen,
} from './utils/fullscreen';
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
  MOBILE_CLICK_DEDUPE_MS,
  playClickSound,
  saveClickSoundType,
  unlockClickAudioContext,
} from './utils/clickSounds';
import { bgmPlayer, BgmPlayerSnapshot } from './utils/bgmPlayer';

import { SlideFrame } from './components/shared/SlideFrame';
import { CurriculumSwitcher } from './components/shared/CurriculumSwitcher';
import { LiquidPhysicsLayer } from './components/shared/LiquidPhysicsLayer';
import { LiquidPrismCursor } from './components/shared/LiquidPrismCursor';
import {
  loadPrismCursorMode,
  PrismCursorMode,
  savePrismCursorMode,
} from './utils/prismCursorMode';
import {
  extractThemeRevealOrigin,
  runCircularThemeTransition,
} from './utils/themeTransition';
import {
  loadTouchEffectMode,
  saveTouchEffectMode,
  TouchEffectMode,
} from './utils/touchEffects';
import {
  hapticError,
  hapticSuccess,
  loadHapticEnabled,
  saveHapticEnabled,
} from './utils/haptics';
import {
  loadCard3dFxEnabled,
  saveCard3dFxEnabled,
} from './utils/card3dEffects';
import {
  computeEffectiveGpuEffects,
  loadSmoothModeEnabled,
  saveSmoothModeEnabled,
} from './utils/smoothMode';
import {
  AUTOSCROLL_LEAD_CHANGED_EVENT,
  loadAutoScrollLeadSec,
} from './utils/textAudioPlayer';
import {
  GlobalSearchEntry,
  resolveSearchTargetSlideIndex,
} from './utils/globalSearchEngine';
import { ensurePointerOriginTracker } from './utils/uiBatch3Motion';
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
import {
  SoundCenterPopover,
  SoundCenterTab,
} from './components/features/SoundCenterPopover';
import { PomodoroMiniPill } from './components/features/PomodoroMiniPill';
import { VipCelebrationCanvas } from './components/features/VipCelebrationCanvas';
import { WordLookupPopover } from './components/features/WordLookupPopover';
import { FlashcardStudio } from './components/flashcard/FlashcardStudio';
import { LessonSidebar } from './components/features/LessonSidebar';
import { AiLessonImporterModal } from './components/features/AiLessonImporterModal';
import { HomeDashboard } from './components/features/HomeDashboard';
import { UserProfileModal } from './components/features/UserProfileModal';
import {
  StudyNotebookExportModal,
  StudyNotebookExportPreset,
} from './components/features/StudyNotebookExportModal';
import { SelectionAiTutorButton } from './components/features/SelectionAiTutorButton';
import { AiTutorDrawer } from './components/features/AiTutorDrawer';
import type { MockStudioTab } from './components/mocktest/MockTestStudio';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import {
  QuickDrillCompletionPayload,
  QuickDrillModal,
} from './components/QuickDrillModal';
import { OfflineStatusBadge } from './components/shared/PwaStatusAndInstall';
import { useCloudSync } from './hooks/useCloudSync';
import type { CloudSyncRole } from './utils/cloudSync';

const FluidPrismCursor = lazy(() =>
  import('./components/FluidPrismCursor').then((m) => ({
    default: m.FluidPrismCursor,
  }))
);
const MockTestStudio = lazy(() =>
  import('./components/mocktest/MockTestStudio').then((m) => ({
    default: m.MockTestStudio,
  }))
);
const GameArcadeHub = lazy(() =>
  import('./components/GameArcadeHub').then((m) => ({
    default: m.GameArcadeHub,
  }))
);
const RoleplayGame = lazy(() =>
  import('./components/RoleplayGame').then((m) => ({
    default: m.RoleplayGame,
  }))
);
import {
  resolveInitialAutoPronounce,
  shouldAutoSpeakWordLookup,
  speakAutoChinese,
  STORAGE_AUTO_PRONOUNCE_KEY,
} from './utils/autoPronounce';
import {
  AdminFocusStatsStore,
  AmbientChannelId,
  ambientFocusMixer,
  AmbientMixerSnapshot,
  createEmptyAdminFocusStats,
  getPhaseDurationSeconds,
  getPomodoroPreset,
  getTodayFocusSummary,
  loadAdminFocusStats,
  playZenBellChime,
  PomodoroPhase,
  PomodoroPresetId,
  recordAdminFocusSession,
  saveAdminFocusStats,
} from './utils/adminFocusEngine';
import {
  AdminVipThemeConfig,
  AdminVipThemeId,
  applyVipThemeToDocument,
  DEFAULT_ADMIN_VIP_THEME_CONFIG,
  loadAdminVipThemeConfig,
  saveAdminVipThemeConfig,
} from './utils/adminVipTheme';
import {
  appendAdminMockResult,
  loadAdminMockHistory,
  markMockResultPushedToSrs,
  MockExamResultRecord,
  MockRelatedVocab,
  SmartRecommendationAction,
} from './utils/mockTestGenerator';
import {
  AdminSrsMap,
  buildAllCurriculumFlashcards,
  computeNextSrsState,
  loadAdminSrsMap,
  makeSrsCardKey,
  pushWrongWordsToAdminSrs,
  saveAdminSrsMap,
  SrsRating,
  summarizeAdminSrsProgress,
} from './utils/srsEngine';
import type { AviatorVocabEntry } from './utils/aviatorGameEngine';
import {
  ARCADE_GAME_META,
  ArcadeGameId,
  awardCoins,
  awardLessonCompletionCoins,
  COIN_REWARD_FLASHCARD_GOOD,
  COIN_REWARD_QUICK_DRILL,
  CoinSkinWalletState,
  computeMockTestCoinReward,
  ensureAdminStarterCoins,
  equipSkin,
  loadCoinSkinWallet,
  saveCoinSkinWallet,
  unlockSkin,
} from './utils/coinEconomy';
import type { GamePushSrsResult } from './components/GameArcadeHub';
import {
  computeLessonProgressPercent,
  LessonFurthestSlideMap,
  loadLessonFurthestSlides,
  recordLessonFurthestSlide,
  saveLessonFurthestSlides,
} from './utils/lessonProgress';
import {
  activateAdminProfileStorage,
  buildBackupFileName,
  createProfileBackupPayload,
  deactivateAdminProfileStorage,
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
import {
  ADMIN_DISPLAY_NAME,
  AdminLoginResult,
  AdminNoteSlideType,
  AdminNoteTagId,
  AdminSession,
  AdminVaultCourse,
  AdminVaultImportResult,
  AdminVaultMeta,
  AdminVaultNotesStore,
  buildAdminVaultBackupFileName,
  createAdminVaultBackupPayload,
  createEmptyAdminVaultNotes,
  findExistingVocabNoteLessonId,
  FlattenedAdminNote,
  getAdminStudySummaryNote,
  getAdminStudySummaryNoteMeta,
  importAdminVaultBackupJson,
  loadAdminSession,
  loadAdminVaultMeta,
  loadAdminVaultNotes,
  loginAdminAccount,
  projectAdminVocabNoteMetaMap,
  projectAdminVocabNotesMap,
  runOneTimeAdminVaultMigration,
  saveAdminVault,
  upsertAdminVaultNote,
} from './utils/adminAuthVault';
import { FlashcardItem } from './utils/flashcardEngine';
import {
  buildMultiLessonFlashcardDeck,
  buildWrongWordsFlashcardDeck,
  DailyGoalOption,
  DailyStudyLog,
  getSortedWrongWords,
  getStudiedCountForDate,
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
  toLocalDateKey,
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

function resolveVocabLessonIdFromBase(
  course: AdminVaultCourse,
  hanzi: string
): number {
  const key = hanzi.trim();
  if (!key) return 1;
  const map = course === 'hsk4' ? HSK4_INITIAL_LESSONS : INITIAL_LESSONS;
  for (const lesson of Object.values(map)) {
    if (lesson.vocabulary.some((v) => v.hanzi === key)) {
      return lesson.id;
    }
  }
  return 1;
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
  // Run one-time legacy notes migration into Admin Vault BEFORE restoring any user profile
  const [adminSession, setAdminSession] = useState<AdminSession | null>(() => {
    runOneTimeAdminVaultMigration(undefined, resolveVocabLessonIdFromBase);
    return loadAdminSession();
  });
  const isAdmin = Boolean(adminSession?.active);

  const [adminVaultNotes, setAdminVaultNotes] = useState<AdminVaultNotesStore>(() =>
    adminSession?.active ? loadAdminVaultNotes(undefined, true) : createEmptyAdminVaultNotes()
  );
  const [adminVaultMeta, setAdminVaultMeta] = useState<AdminVaultMeta | null>(() =>
    adminSession?.active ? loadAdminVaultMeta(undefined, true) : null
  );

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
    adminSession?.active
      ? projectAdminVocabNotesMap(loadAdminVaultNotes(undefined, true), curriculum)
      : loadVocabNotes(curriculum)
  );

  const adminVocabNoteMetaMap = useMemo(
    () =>
      isAdmin ? projectAdminVocabNoteMetaMap(adminVaultNotes, curriculum) : {},
    [isAdmin, adminVaultNotes, curriculum]
  );

  const handleSaveVocabNote = useCallback(
    (
      hanzi: string,
      noteText: string,
      meta?: { tags?: AdminNoteTagId[]; pinned?: boolean }
    ) => {
      if (isAdmin) {
        setAdminVaultNotes((prevVault) => {
          const existingLesson = findExistingVocabNoteLessonId(
            prevVault,
            curriculum,
            hanzi
          );
          const matchedInCurrent = lessonsMap[currentLessonId]?.vocabulary.some(
            (v) => v.hanzi === hanzi.trim()
          );
          const targetLessonId =
            existingLesson ??
            (matchedInCurrent
              ? currentLessonId
              : resolveVocabLessonIdFromBase(curriculum, hanzi));
          const nextVault = upsertAdminVaultNote(prevVault, {
            course: curriculum,
            lessonId: targetLessonId,
            slideType: 'vocab',
            id: hanzi,
            label: hanzi,
            content: noteText,
            ...(meta?.tags !== undefined ? { tags: meta.tags } : {}),
            ...(meta?.pinned !== undefined ? { pinned: meta.pinned } : {}),
          });
          const nextMeta = saveAdminVault(nextVault);
          setAdminVaultMeta(nextMeta);
          setVocabNotes(projectAdminVocabNotesMap(nextVault, curriculum));
          return nextVault;
        });
        return;
      }

      setVocabNotes((prev) => {
        const next = updateVocabNoteMap(prev, hanzi, noteText);
        saveVocabNotesToStorage(next, curriculum);
        return next;
      });
    },
    [curriculum, isAdmin, currentLessonId, lessonsMap]
  );

  const handleSaveAdminStudySummaryNote = useCallback(
    (
      targetCourse: AdminVaultCourse,
      targetLessonId: number,
      noteText: string,
      meta?: { tags?: AdminNoteTagId[]; pinned?: boolean }
    ) => {
      if (!isAdmin) return;
      setAdminVaultNotes((prevVault) => {
        const nextVault = upsertAdminVaultNote(prevVault, {
          course: targetCourse,
          lessonId: targetLessonId,
          slideType: 'study_summary',
          id: 'goalNote',
          label: `Ghi chú ôn tập Bài ${targetLessonId}`,
          content: noteText,
          ...(meta?.tags !== undefined ? { tags: meta.tags } : {}),
          ...(meta?.pinned !== undefined ? { pinned: meta.pinned } : {}),
        });
        const nextMeta = saveAdminVault(nextVault);
        setAdminVaultMeta(nextMeta);
        return nextVault;
      });
    },
    [isAdmin]
  );

  const handleUpdateAdminVaultNote = useCallback(
    (params: {
      course: AdminVaultCourse;
      lessonId: number;
      slideType: AdminNoteSlideType;
      id: string;
      label: string;
      content: string;
      tags?: AdminNoteTagId[];
      pinned?: boolean;
    }) => {
      if (!isAdmin) return;
      setAdminVaultNotes((prevVault) => {
        const nextVault = upsertAdminVaultNote(prevVault, params);
        const nextMeta = saveAdminVault(nextVault);
        setAdminVaultMeta(nextMeta);
        if (params.course === curriculum && params.slideType === 'vocab') {
          setVocabNotes(projectAdminVocabNotesMap(nextVault, curriculum));
        }
        return nextVault;
      });
    },
    [isAdmin, curriculum]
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
    kind: 'multi' | 'wrong' | 'srs';
    initialCardMode?: 'normal' | 'srs';
    deck: FlashcardItem[];
  } | null>(null);
  const [slideLayerPopped, setSlideLayerPopped] = useState(false);
  const [importerOpen, setImporterOpen] = useState(false);
  const [importerTargetId, setImporterTargetId] = useState(4);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [quickDrillOpen, setQuickDrillOpen] = useState(false);
  const [studyNotebookExportOpen, setStudyNotebookExportOpen] = useState(false);
  const [studyNotebookExportPreset, setStudyNotebookExportPreset] =
    useState<StudyNotebookExportPreset | null>(null);
  const [isRoleplayOpen, setIsRoleplayOpen] = useState(false);

  // Admin Pro #4 (SM-2 SRS) & Admin Pro #6 (Selection AI Tutor Drawer)
  const [adminSrsMap, setAdminSrsMap] = useState<AdminSrsMap>(() =>
    adminSession?.active ? loadAdminSrsMap(undefined, true) : {}
  );
  const [aiTutorState, setAiTutorState] = useState<{
    open: boolean;
    selectedText: string;
  }>({ open: false, selectedText: '' });
  const lessonStageRef = useRef<HTMLDivElement | null>(null);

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

  // Study Coin Economy & 4-Game Skin Shop (hanyu_coins_skins_v1, synced via Supabase Cloud Sync)
  const [coinWallet, setCoinWallet] = useState<CoinSkinWalletState>(() => {
    const loaded = loadCoinSkinWallet();
    if (adminSession?.active) {
      const checked = ensureAdminStarterCoins(loaded, true);
      if (checked.granted) {
        return saveCoinSkinWallet(checked.next);
      }
      return checked.next;
    }
    return loaded;
  });
  const [coinToast, setCoinToast] = useState<{
    id: number;
    amount: number;
    label: string;
  } | null>(null);
  const coinToastTimerRef = useRef<number | null>(null);

  const showCoinToast = useCallback((amount: number, label: string) => {
    if (amount <= 0) return;
    setCoinToast({ id: Date.now(), amount, label });
    if (coinToastTimerRef.current !== null) {
      window.clearTimeout(coinToastTimerRef.current);
    }
    coinToastTimerRef.current = window.setTimeout(() => {
      setCoinToast(null);
      coinToastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (coinToastTimerRef.current !== null) {
        window.clearTimeout(coinToastTimerRef.current);
      }
    };
  }, []);

  const grantCoinsWithToast = useCallback(
    (amount: number, label: string) => {
      if (amount <= 0) return;
      setCoinWallet((prev) => {
        const res = awardCoins(prev, amount);
        if (res.delta <= 0) return prev;
        return saveCoinSkinWallet(res.next);
      });
      showCoinToast(amount, label);
    },
    [showCoinToast]
  );

  const handleUnlockSkin = useCallback(
    (gameId: ArcadeGameId, skinId: string): boolean => {
      const check = unlockSkin(coinWallet, gameId, skinId);
      if (!check.ok) return false;
      setCoinWallet((prev) => {
        const res = unlockSkin(prev, gameId, skinId);
        if (!res.ok) return prev;
        return saveCoinSkinWallet(res.next);
      });
      return true;
    },
    [coinWallet]
  );

  const handleEquipSkin = useCallback(
    (gameId: ArcadeGameId, skinId: string): boolean => {
      const check = equipSkin(coinWallet, gameId, skinId);
      if (!check.ok) return false;
      setCoinWallet((prev) => {
        const res = equipSkin(prev, gameId, skinId);
        if (!res.ok) return prev;
        return saveCoinSkinWallet(res.next);
      });
      return true;
    },
    [coinWallet]
  );

  const handleAwardGameCoins = useCallback(
    (coins: number, gameId: ArcadeGameId) => {
      if (coins <= 0) return;
      const meta = ARCADE_GAME_META[gameId];
      grantCoinsWithToast(coins, meta ? meta.title : 'Giải trí cùng Nguyên');
    },
    [grantCoinsWithToast]
  );

  const handleRecordGameWrongWord = useCallback((entry: AviatorVocabEntry) => {
    setWrongWordsMap((prev) => {
      const next = recordWrongWord(prev, {
        curriculum: entry.curriculum,
        lessonId: entry.lessonId,
        hanzi: entry.hanzi,
        pinyin: entry.pinyin,
        pos: '',
        meaning: entry.meaning,
        hskLevel: entry.curriculum === 'hsk4' ? 'HSK 4' : 'HSK 3',
      });
      saveWrongWordsMap(next);
      return next;
    });
  }, []);

  const handlePushGameWrongWordsToSrs = useCallback(
    (entries: AviatorVocabEntry[]): GamePushSrsResult => {
      if (!isAdmin) {
        return { ok: false, count: 0, reason: 'not_admin' };
      }
      if (entries.length === 0) {
        return { ok: false, count: 0, reason: 'empty' };
      }
      const now = Date.now();
      const preview = pushWrongWordsToAdminSrs(adminSrsMap, entries, now);
      setAdminSrsMap((prev) => {
        const res = pushWrongWordsToAdminSrs(prev, entries, now);
        saveAdminSrsMap(res.nextMap, undefined, true);
        return res.nextMap;
      });
      return { ok: true, count: preview.totalProcessed };
    },
    [isAdmin, adminSrsMap]
  );

  const sortedWrongWords = useMemo(
    () => getSortedWrongWords(wrongWordsMap),
    [wrongWordsMap]
  );

  const wrongWordHanziSet = useMemo(() => {
    const set = new Set<string>();
    Object.values(wrongWordsMap).forEach((entry) => {
      if (entry.curriculum === curriculum && entry.lessonId === currentLessonId) {
        set.add(entry.hanzi);
      }
    });
    return set;
  }, [wrongWordsMap, curriculum, currentLessonId]);

  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => isFullscreenActive());
  const [fullscreenNotice, setFullscreenNotice] = useState<string | null>(null);
  const fullscreenNoticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setIsFullscreen(isFullscreenActive());
    return subscribeFullscreenChange((active) => {
      setIsFullscreen(active);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (fullscreenNoticeTimerRef.current !== null) {
        window.clearTimeout(fullscreenNoticeTimerRef.current);
      }
    };
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    const res = await toggleDocumentFullscreen();
    setIsFullscreen(res.isFullscreen);
    if (!res.ok && res.message) {
      setFullscreenNotice(res.message);
      if (fullscreenNoticeTimerRef.current !== null) {
        window.clearTimeout(fullscreenNoticeTimerRef.current);
      }
      fullscreenNoticeTimerRef.current = window.setTimeout(() => {
        setFullscreenNotice(null);
        fullscreenNoticeTimerRef.current = null;
      }, 3200);
    }
  }, []);

  const handleChangeDailyGoal = useCallback((nextGoal: DailyGoalOption) => {
    setDailyGoal(nextGoal);
    saveDailyGoal(nextGoal);
  }, []);

  // Admin Pro #8: Pomodoro Focus Timer & 4-Channel Web Audio Ambient Mixer
  const [soundCenterTab, setSoundCenterTab] = useState<SoundCenterTab>('sound');
  const [adminFocusStats, setAdminFocusStats] = useState<AdminFocusStatsStore>(() =>
    adminSession?.active
      ? loadAdminFocusStats(undefined, true)
      : createEmptyAdminFocusStats()
  );
  const [pomodoroPresetId, setPomodoroPresetId] = useState<PomodoroPresetId>(() =>
    adminSession?.active
      ? loadAdminFocusStats(undefined, true).lastPresetId
      : '25_5'
  );
  const [pomodoroPhase, setPomodoroPhase] = useState<PomodoroPhase>('focus');
  const [pomodoroSecondsLeft, setPomodoroSecondsLeft] = useState<number>(() =>
    getPhaseDurationSeconds(
      adminSession?.active
        ? loadAdminFocusStats(undefined, true).lastPresetId
        : '25_5',
      'focus'
    )
  );
  const [pomodoroRunning, setPomodoroRunning] = useState<boolean>(false);
  const [ambientState, setAmbientState] = useState<AmbientMixerSnapshot>(() =>
    ambientFocusMixer.getSnapshot()
  );

  // Admin Pro #10: Exclusive VIP Themes & Celebration Canvas
  const [adminVipTheme, setAdminVipTheme] = useState<AdminVipThemeConfig>(() =>
    adminSession?.active
      ? loadAdminVipThemeConfig(undefined, true)
      : DEFAULT_ADMIN_VIP_THEME_CONFIG
  );
  const [vipCelebrationTrigger, setVipCelebrationTrigger] = useState<number>(0);

  const triggerVipCelebration = useCallback(() => {
    if (!isAdmin || !adminVipTheme.vipCelebration) return;
    setVipCelebrationTrigger((prev) => prev + 1);
  }, [isAdmin, adminVipTheme.vipCelebration]);

  const adminFocusSummary = useMemo(
    () => (isAdmin ? getTodayFocusSummary(adminFocusStats) : null),
    [isAdmin, adminFocusStats]
  );

  useEffect(() => {
    return ambientFocusMixer.subscribe((next) => setAmbientState(next));
  }, []);

  useEffect(() => {
    applyVipThemeToDocument(isAdmin ? adminVipTheme.themeId : 'default');
  }, [isAdmin, adminVipTheme.themeId]);

  const handleSelectVipTheme = useCallback(
    (themeId: AdminVipThemeId) => {
      if (!isAdmin) return;
      setAdminVipTheme((prev) => {
        const next: AdminVipThemeConfig = { ...prev, themeId };
        saveAdminVipThemeConfig(next, undefined, true);
        return next;
      });
    },
    [isAdmin]
  );

  const handleToggleHomeAmbientBg = useCallback(() => {
    if (!isAdmin) return;
    setAdminVipTheme((prev) => {
      const next: AdminVipThemeConfig = {
        ...prev,
        homeAmbientBg: !prev.homeAmbientBg,
      };
      saveAdminVipThemeConfig(next, undefined, true);
      return next;
    });
  }, [isAdmin]);

  const handleToggleVipCelebration = useCallback(() => {
    if (!isAdmin) return;
    setAdminVipTheme((prev) => {
      const next: AdminVipThemeConfig = {
        ...prev,
        vipCelebration: !prev.vipCelebration,
      };
      saveAdminVipThemeConfig(next, undefined, true);
      return next;
    });
  }, [isAdmin]);

  const handleSelectPomodoroPreset = useCallback(
    (nextPresetId: PomodoroPresetId) => {
      if (!isAdmin) return;
      setPomodoroRunning(false);
      setPomodoroPresetId(nextPresetId);
      setPomodoroPhase('focus');
      setPomodoroSecondsLeft(getPhaseDurationSeconds(nextPresetId, 'focus'));
      setAdminFocusStats((prev) => {
        const next: AdminFocusStatsStore = { ...prev, lastPresetId: nextPresetId };
        saveAdminFocusStats(next, undefined, true);
        return next;
      });
    },
    [isAdmin]
  );

  const handleTogglePomodoroRun = useCallback(() => {
    if (!isAdmin) return;
    setPomodoroRunning((prev) => !prev);
  }, [isAdmin]);

  const handleResetPomodoro = useCallback(() => {
    if (!isAdmin) return;
    setPomodoroRunning(false);
    setPomodoroSecondsLeft(getPhaseDurationSeconds(pomodoroPresetId, pomodoroPhase));
  }, [isAdmin, pomodoroPresetId, pomodoroPhase]);

  const handleSwitchPomodoroPhase = useCallback(() => {
    if (!isAdmin) return;
    const nextPhase: PomodoroPhase = pomodoroPhase === 'focus' ? 'break' : 'focus';
    setPomodoroRunning(false);
    setPomodoroPhase(nextPhase);
    setPomodoroSecondsLeft(getPhaseDurationSeconds(pomodoroPresetId, nextPhase));
  }, [isAdmin, pomodoroPhase, pomodoroPresetId]);

  const handleToggleAmbientChannel = useCallback(
    (channelId: AmbientChannelId) => {
      if (!isAdmin) return;
      ambientFocusMixer.toggleChannel(channelId);
    },
    [isAdmin]
  );

  const handleSetAmbientVolume = useCallback(
    (channelId: AmbientChannelId, volume: number) => {
      if (!isAdmin) return;
      ambientFocusMixer.setChannelVolume(channelId, volume);
    },
    [isAdmin]
  );

  const handleStopAllAmbient = useCallback(() => {
    ambientFocusMixer.stopAll();
  }, []);

  // Pomodoro 1-second tick & completion Zen Bell + daily focus log
  useEffect(() => {
    if (!isAdmin || !pomodoroRunning) return;
    const timer = window.setInterval(() => {
      setPomodoroSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        // Phase completed!
        playZenBellChime();
        setPomodoroRunning(false);
        if (pomodoroPhase === 'focus') {
          const preset = getPomodoroPreset(pomodoroPresetId);
          setAdminFocusStats((prevStats) => {
            const updated = recordAdminFocusSession(
              prevStats,
              preset.focusMinutes,
              pomodoroPresetId
            );
            saveAdminFocusStats(updated, undefined, true);
            return updated;
          });
          setPomodoroPhase('break');
          return getPhaseDurationSeconds(pomodoroPresetId, 'break');
        }
        setPomodoroPhase('focus');
        return getPhaseDurationSeconds(pomodoroPresetId, 'focus');
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isAdmin, pomodoroRunning, pomodoroPhase, pomodoroPresetId]);

  const handleTrackWordStudied = useCallback(
    (wordCurriculum: HskCurriculum, lessonId: number, hanzi: string) => {
      const key = makeStudiedWordKey(wordCurriculum, lessonId, hanzi);
      const todayKey = toLocalDateKey();
      const beforeCount = getStudiedCountForDate(dailyStudyLog, todayKey);
      const { nextLog, added } = recordStudiedWord(dailyStudyLog, key, todayKey);
      if (!added) return;
      saveDailyStudyLog(nextLog);
      setDailyStudyLog(nextLog);
      const afterCount = getStudiedCountForDate(nextLog, todayKey);
      if (beforeCount < dailyGoal && afterCount >= dailyGoal) {
        triggerVipCelebration();
      }
    },
    [dailyStudyLog, dailyGoal, triggerVipCelebration]
  );

  const handleToggleLessonCompleted = useCallback(
    (lessonId: number) => {
      const wasCompleted = completedLessons.includes(lessonId);
      const next = toggleLessonCompleted(completedLessons, lessonId);
      saveCompletedLessons(curriculum, next);
      setCompletedLessons(next);
      if (!wasCompleted && next.includes(lessonId)) {
        triggerVipCelebration();
        setCoinWallet((prev) => {
          const res = awardLessonCompletionCoins(prev, curriculum, lessonId);
          if (res.delta <= 0) return prev;
          showCoinToast(res.delta, `Hoàn thành Bài ${lessonId}`);
          return saveCoinSkinWallet(res.next);
        });
      }
    },
    [completedLessons, curriculum, triggerVipCelebration, showCoinToast]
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
      hapticError();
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
      hapticSuccess();
      const cardCur = card.curriculum ?? curriculum;
      const cardLesson = card.lessonId ?? currentLessonId;
      const key = makeWrongWordKey(cardCur, cardLesson, card.hanzi);
      setWrongWordsMap((prev) => {
        if (!prev[key]) return prev;
        const next = recordCorrectReview(prev, key);
        saveWrongWordsMap(next);
        return next;
      });
      grantCoinsWithToast(COIN_REWARD_FLASHCARD_GOOD, 'Flashcard / SRS');
    },
    [curriculum, currentLessonId, grantCoinsWithToast]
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
      hapticSuccess();
      const cardCur = card.curriculum ?? curriculum;
      const cardLesson = card.lessonId ?? currentLessonId;
      const key = makeWrongWordKey(cardCur, cardLesson, card.hanzi);
      handleMarkWrongWordMasteredByKey(key);
      grantCoinsWithToast(COIN_REWARD_FLASHCARD_GOOD, 'Đã thuộc chắc');
    },
    [curriculum, currentLessonId, handleMarkWrongWordMasteredByKey, grantCoinsWithToast]
  );

  // Admin Pro #4: Cross-curriculum SRS summary across ALL loaded HSK 3 & HSK 4 vocabulary
  const hsk3AllLessonsMap = useMemo(
    () => (curriculum === 'hsk3' ? lessonsMap : loadCurriculumLessonsMap('hsk3')),
    [curriculum, lessonsMap, profileEpoch]
  );
  const hsk4AllLessonsMap = useMemo(
    () => (curriculum === 'hsk4' ? lessonsMap : loadCurriculumLessonsMap('hsk4')),
    [curriculum, lessonsMap, profileEpoch]
  );

  const allCurriculumFlashcards = useMemo(() => {
    return buildAllCurriculumFlashcards(hsk3AllLessonsMap, hsk4AllLessonsMap);
  }, [hsk3AllLessonsMap, hsk4AllLessonsMap]);

  const adminSrsSummary = useMemo(() => {
    if (!isAdmin) return null;
    return summarizeAdminSrsProgress(allCurriculumFlashcards, adminSrsMap);
  }, [isAdmin, allCurriculumFlashcards, adminSrsMap]);

  // Admin Pro #9: Timed Mock Exam & Skill Analytics state (strictly Admin-only)
  const [adminMockHistory, setAdminMockHistory] = useState<MockExamResultRecord[]>(() =>
    adminSession?.active ? loadAdminMockHistory(undefined, true) : []
  );
  const [mockTestOpen, setMockTestOpen] = useState(false);
  const [mockTestInitialTab, setMockTestInitialTab] = useState<MockStudioTab>('exam');
  const [aviatorGameOpen, setAviatorGameOpen] = useState(false);

  const completedHsk3Ids = useMemo(
    () => (curriculum === 'hsk3' ? completedLessons : loadCompletedLessons('hsk3')),
    [curriculum, completedLessons, profileEpoch]
  );
  const completedHsk4Ids = useMemo(
    () => (curriculum === 'hsk4' ? completedLessons : loadCompletedLessons('hsk4')),
    [curriculum, completedLessons, profileEpoch]
  );

  const handleOpenMockTestStudio = useCallback(
    (tab: MockStudioTab) => {
      if (!isAdmin) return;
      stopSpeaking();
      setActiveLookup(null);
      setAiTutorState({ open: false, selectedText: '' });
      setMockTestInitialTab(tab);
      setMockTestOpen(true);
    },
    [isAdmin]
  );

  const handleSaveMockResult = useCallback(
    (result: MockExamResultRecord) => {
      if (!isAdmin) return;
      const updated = appendAdminMockResult(result, undefined, true);
      setAdminMockHistory(updated);
      const reward = computeMockTestCoinReward(result.score100);
      grantCoinsWithToast(
        reward.total,
        reward.bonus > 0 ? 'Thi thử xuất sắc (≥80đ)' : 'Hoàn thành Thi thử'
      );
      if (result.score100 >= 80) {
        triggerVipCelebration();
      }
    },
    [isAdmin, triggerVipCelebration, grantCoinsWithToast]
  );

  const handlePushMockWrongsToSrs = useCallback(
    (examId: string, items: MockRelatedVocab[]): number => {
      if (!isAdmin) return 0;
      let pushed = 0;

      if (items.length > 0) {
        setAdminSrsMap((prev) => {
          const nextMap: AdminSrsMap = { ...prev };
          for (const item of items) {
            const key = makeSrsCardKey(item.course, item.lessonId, item.hanzi);
            nextMap[key] = computeNextSrsState(nextMap[key], 'again', {
              course: item.course,
              lessonId: item.lessonId,
              hanzi: item.hanzi,
            });
          }
          saveAdminSrsMap(nextMap, undefined, true);
          return nextMap;
        });

        setWrongWordsMap((prev) => {
          let next = prev;
          for (const item of items) {
            next = recordWrongWord(next, {
              curriculum: item.course,
              lessonId: item.lessonId,
              hanzi: item.hanzi,
              pinyin: item.pinyin,
              pos: item.pos,
              meaning: item.meaning,
              hanViet: item.hanViet,
              hskLevel: item.course === 'hsk4' ? 'HSK 4' : 'HSK 3',
              exampleCn: item.exampleCn,
              examplePinyin: item.examplePinyin,
              exampleVn: item.exampleVn,
            });
          }
          saveWrongWordsMap(next);
          return next;
        });

        pushed = items.length;
      }

      const updatedHistory = markMockResultPushedToSrs(examId, undefined, true);
      setAdminMockHistory(updatedHistory);
      return pushed;
    },
    [isAdmin]
  );

  const handleRateSrsCard = useCallback(
    (card: FlashcardItem, rating: SrsRating) => {
      if (!isAdmin) return;
      const cardCourse = card.curriculum ?? curriculum;
      const cardLesson = card.lessonId ?? currentLessonId;
      const key = makeSrsCardKey(cardCourse, cardLesson, card.hanzi);
      setAdminSrsMap((prev) => {
        const nextState = computeNextSrsState(prev[key], rating, {
          course: cardCourse,
          lessonId: cardLesson,
          hanzi: card.hanzi,
        });
        const nextMap: AdminSrsMap = { ...prev, [key]: nextState };
        saveAdminSrsMap(nextMap, undefined, true);
        return nextMap;
      });
    },
    [isAdmin, curriculum, currentLessonId]
  );

  const handleStartSrsReview = useCallback(() => {
    if (!isAdmin || !adminSrsSummary) return;
    if (adminSrsSummary.suggestedSessionDeck.length === 0) return;
    stopSpeaking();
    setActiveLookup(null);
    setAiTutorState({ open: false, selectedText: '' });
    setCustomFlashcardSession({
      title:
        adminSrsSummary.dueCount > 0
          ? `Ôn tập SRS hôm nay (${adminSrsSummary.dueCount} từ đến hạn)`
          : 'Khởi động phiên học SRS mới (HSK 3 & HSK 4)',
      subtitle:
        adminSrsSummary.dueCount > 0
          ? 'Thuật toán SM-2 chuẩn Anki · Tổng hợp HSK 3 & HSK 4'
          : 'Chọn 20 từ chưa học đầu tiên để bắt đầu lịch ôn ngắt quãng SM-2',
      kind: 'srs',
      initialCardMode: 'srs',
      deck: adminSrsSummary.suggestedSessionDeck,
    });
    setFlashcardOpen(true);
  }, [isAdmin, adminSrsSummary]);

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

  const [adminVocabVisualsEnabled, setAdminVocabVisualsEnabled] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('hanyu_admin_vocab_visuals_v1');
      if (saved === 'false') return false;
      return true;
    } catch {
      return true;
    }
  });

  const handleToggleAdminVocabVisuals = useCallback(() => {
    setAdminVocabVisualsEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('hanyu_admin_vocab_visuals_v1', String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const [slideFontSize, setSlideFontSize] = useState<SlideFontSize>(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_SLIDE_FONT_SIZE_KEY);
    } catch {
      // ignore storage read errors
    }
    return resolveInitialSlideFontSize(saved);
  });

  const [prismCursorMode, setPrismCursorMode] = useState<PrismCursorMode>(() =>
    loadPrismCursorMode()
  );

  const [touchEffectMode, setTouchEffectMode] = useState<TouchEffectMode>(() =>
    loadTouchEffectMode()
  );

  const [hapticEnabled, setHapticEnabled] = useState<boolean>(() =>
    loadHapticEnabled()
  );

  const [card3dFxEnabled, setCard3dFxEnabled] = useState<boolean>(() =>
    loadCard3dFxEnabled()
  );

  const [smoothMode, setSmoothMode] = useState<boolean>(() =>
    loadSmoothModeEnabled()
  );

  const effectiveGpu = useMemo(
    () =>
      computeEffectiveGpuEffects({
        smoothMode,
        prismCursorMode,
        card3dFxEnabled,
        homeAmbientBg: isAdmin && adminVipTheme.homeAmbientBg,
        vipCelebration: isAdmin && adminVipTheme.vipCelebration,
      }),
    [
      smoothMode,
      prismCursorMode,
      card3dFxEnabled,
      isAdmin,
      adminVipTheme.homeAmbientBg,
      adminVipTheme.vipCelebration,
    ]
  );

  const handleSetThemeMode = useCallback(
    (nextMode: ThemeMode, event?: React.MouseEvent<HTMLElement>) => {
      if (nextMode === themeMode) return;
      const origin = extractThemeRevealOrigin(event);
      runCircularThemeTransition(nextMode, origin, () => {
        setThemeMode(nextMode);
      });
    },
    [themeMode]
  );

  const [autoPronounce, setAutoPronounce] = useState<boolean>(() => {
    try {
      return resolveInitialAutoPronounce(
        window.localStorage.getItem(STORAGE_AUTO_PRONOUNCE_KEY)
      );
    } catch {
      return true;
    }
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

  // Pro Admin #8: Automatically duck all 4 ambient channels whenever lesson audio/TTS is playing
  useEffect(() => {
    ambientFocusMixer.setDucked(bgmState.isDucked);
  }, [bgmState.isDucked]);

  useEffect(() => {
    saveClickSoundType(clickSoundType);
  }, [clickSoundType]);

  // Install passive global pointer origin tracker for Effect #7 Liquid Modal Pop
  useEffect(() => {
    ensurePointerOriginTracker();
  }, []);

  // iOS Safari & Android Chrome Web Audio unlock on first touch/pointer gesture (strictly passive)
  useEffect(() => {
    const handleFirstGestureUnlock = () => {
      const running = unlockClickAudioContext();
      if (running) {
        document.removeEventListener('touchstart', handleFirstGestureUnlock, {
          capture: true,
        });
        document.removeEventListener('pointerdown', handleFirstGestureUnlock, {
          capture: true,
        });
      }
    };

    document.addEventListener('touchstart', handleFirstGestureUnlock, {
      capture: true,
      passive: true,
    });
    document.addEventListener('pointerdown', handleFirstGestureUnlock, {
      capture: true,
      passive: true,
    });
    return () => {
      document.removeEventListener('touchstart', handleFirstGestureUnlock, {
        capture: true,
      });
      document.removeEventListener('pointerdown', handleFirstGestureUnlock, {
        capture: true,
      });
    };
  }, []);

  // Global click sound across all interactive controls (6 acoustic styles or off)
  // Fires at 0ms on pointerdown + safe click fallback with 50ms dedupe for mobile & desktop
  useEffect(() => {
    if (clickSoundType === 'off') return;

    const handleGlobalPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (isInteractiveClickTarget(e.target)) {
        playClickSound(clickSoundType, { debounceMs: MOBILE_CLICK_DEDUPE_MS });
      }
    };

    const handleGlobalClick = (e: MouseEvent) => {
      if (isInteractiveClickTarget(e.target)) {
        playClickSound(clickSoundType, { debounceMs: MOBILE_CLICK_DEDUPE_MS });
      }
    };

    document.addEventListener('pointerdown', handleGlobalPointerDown, {
      capture: true,
      passive: true,
    });
    document.addEventListener('click', handleGlobalClick, {
      capture: true,
      passive: true,
    });
    return () => {
      document.removeEventListener('pointerdown', handleGlobalPointerDown, {
        capture: true,
      });
      document.removeEventListener('click', handleGlobalClick, {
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
    savePrismCursorMode(prismCursorMode);
  }, [prismCursorMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_AUTO_PRONOUNCE_KEY,
        autoPronounce ? 'true' : 'false'
      );
    } catch {
      // ignore storage quota errors
    }
  }, [autoPronounce]);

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
    const activeVipId = isAdmin ? adminVipTheme.themeId : 'default';
    applySystemThemeColor(themeMode, activeVipId);
  }, [themeMode, isAdmin, adminVipTheme.themeId]);

  useEffect(() => {
    saveTouchEffectMode(touchEffectMode);
  }, [touchEffectMode]);

  useEffect(() => {
    saveHapticEnabled(hapticEnabled);
  }, [hapticEnabled]);

  useEffect(() => {
    saveCard3dFxEnabled(card3dFxEnabled);
  }, [card3dFxEnabled]);

  useEffect(() => {
    saveSmoothModeEnabled(smoothMode);
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.smoothMode = smoothMode ? 'true' : 'false';
    }
  }, [smoothMode]);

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

  const handleTriggerAnalyticsSmartAction = useCallback(
    (action: SmartRecommendationAction) => {
      if (!isAdmin) return;
      setMockTestOpen(false);
      if (action === 'srs') {
        handleStartSrsReview();
        return;
      }
      // Jump straight into current lesson's target section (text for dictation/reading, grammar for grammar)
      const targetSection = action === 'grammar' ? 'grammar' : 'text';
      const targetIdx = slides.findIndex((s) =>
        action === 'grammar'
          ? s.type === 'grammar'
          : s.type === 'text_dialogue'
      );
      const fallbackIdx = slides.findIndex((s) => s.section === targetSection);
      const resolvedIdx = targetIdx >= 0 ? targetIdx : Math.max(0, fallbackIdx);
      setActiveView('lesson');
      setSlideDirection('none');
      setSlideIndex(resolvedIdx);
    },
    [isAdmin, handleStartSrsReview, slides]
  );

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
    if (currentSlide.type === 'ending' && !completedLessons.includes(currentLessonId)) {
      const next = markLessonCompleted(completedLessons, currentLessonId);
      saveCompletedLessons(curriculum, next);
      setCompletedLessons(next);
      triggerVipCelebration();
    }
  }, [currentSlide, activeView, flashcardOpen, currentLessonId, slideIndex, curriculum, completedLessons, triggerVipCelebration]);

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
    if (!activeProfile && !isAdmin) return;
    syncActiveProfileSnapshot();
  }, [
    activeProfile,
    isAdmin,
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
    prismCursorMode,
    autoPronounce,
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
    if (!activeProfile && !isAdmin) return;
    const flushVault = () => {
      syncActiveProfileSnapshot();
    };
    window.addEventListener('beforeunload', flushVault);
    document.addEventListener('visibilitychange', flushVault);
    return () => {
      window.removeEventListener('beforeunload', flushVault);
      document.removeEventListener('visibilitychange', flushVault);
    };
  }, [activeProfile, isAdmin]);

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

  // Keyboard navigation (Ctrl/Cmd + K Global Search, ← / → slides, Escape overlays)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSettingsOpen(false);
        setSoundCenterOpen(false);
        setActiveLookup(null);
        setGlobalSearchOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        if (globalSearchOpen) {
          setGlobalSearchOpen(false);
          return;
        }
        if (quickDrillOpen) {
          setQuickDrillOpen(false);
          return;
        }
        if (aiTutorState.open) {
          setAiTutorState((prev) => ({ ...prev, open: false }));
          return;
        }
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
        globalSearchOpen ||
        quickDrillOpen ||
        sidebarOpen ||
        flashcardOpen ||
        importerOpen ||
        settingsOpen ||
        soundCenterOpen ||
        profileModalOpen ||
        aiTutorState.open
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
    globalSearchOpen,
    quickDrillOpen,
    sidebarOpen,
    flashcardOpen,
    importerOpen,
    settingsOpen,
    soundCenterOpen,
    profileModalOpen,
    aiTutorState.open,
  ]);

  const handleUpdateSettings = (patch: Partial<ReadingSettings>) => {
    setReadingSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleWordClick = useCallback(
    (
      word: string,
      entry: DictionaryEntry,
      rect: { top: number; left: number; width: number; height: number }
    ) => {
      if (shouldAutoSpeakWordLookup(autoPronounce, word)) {
        speakAutoChinese(word, readingSettings.speechRate);
      }
      const vocabMatch = currentLesson.vocabulary.find((v) => v.hanzi === word);
      setActiveLookup({
        word,
        entry,
        example: vocabMatch?.examples[0],
        rect,
      });
    },
    [autoPronounce, currentLesson.vocabulary, readingSettings.speechRate]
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

  const handleToggleVocabWrongWord = useCallback(
    (vocab: VocabItem) => {
      const key = makeWrongWordKey(curriculum, currentLesson.id, vocab.hanzi);
      setWrongWordsMap((prev) => {
        const next = prev[key]
          ? markWrongWordMastered(prev, key)
          : recordWrongWord(prev, {
              curriculum,
              lessonId: currentLesson.id,
              hanzi: vocab.hanzi,
              pinyin: vocab.pinyin,
              pos: vocab.pos,
              meaning: vocab.meaning,
              hanViet: vocab.hanViet,
              hskLevel: vocab.hskLevel ?? activeMeta.defaultHskLevel,
              exampleCn: vocab.examples[0]?.cn,
              examplePinyin: vocab.examples[0]?.pinyin,
              exampleVn: vocab.examples[0]?.vn,
            });
        saveWrongWordsMap(next);
        return next;
      });
    },
    [curriculum, currentLesson.id, activeMeta.defaultHskLevel]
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

  const rehydrateAllStateFromStorage = useCallback(
    (nextIsAdmin: boolean = isAdmin, nextAdminVault?: AdminVaultNotesStore) => {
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
      if (nextIsAdmin) {
        const vaultToUse = nextAdminVault ?? loadAdminVaultNotes(undefined, true);
        setVocabNotes(projectAdminVocabNotesMap(vaultToUse, nextCurriculum));
      } else {
        setVocabNotes(loadVocabNotes(nextCurriculum));
      }
      setHomeworkProgressMap(loadHomeworkProgressMap(nextCurriculum));
      setCompletedLessons(loadCompletedLessons(nextCurriculum));
      setLessonFurthestSlides(loadLessonFurthestSlides(nextCurriculum));
      setDailyStudyLog(loadDailyStudyLog());
      setDailyGoal(loadDailyGoal());
      setWrongWordsMap(loadWrongWordsMap());
      const reloadedCoins = loadCoinSkinWallet();
      if (nextIsAdmin) {
        const checkedCoins = ensureAdminStarterCoins(reloadedCoins, true);
        setCoinWallet(
          checkedCoins.granted
            ? saveCoinSkinWallet(checkedCoins.next)
            : checkedCoins.next
        );
      } else {
        setCoinWallet(reloadedCoins);
      }
      setReadingSettings(parsePersistedReadingSettings(savedReadingRaw));
      setViewMode(resolveInitialViewMode(savedViewRaw, width));
      setThemeMode(resolveInitialTheme(savedThemeRaw));
      setSlideFontSize(resolveInitialSlideFontSize(savedFontRaw));
      setPrismCursorMode(loadPrismCursorMode());
      setTouchEffectMode(loadTouchEffectMode());
      setHapticEnabled(loadHapticEnabled());
      setCard3dFxEnabled(loadCard3dFxEnabled());
      try {
        setAutoPronounce(
          resolveInitialAutoPronounce(
            window.localStorage.getItem(STORAGE_AUTO_PRONOUNCE_KEY)
          )
        );
      } catch {
        setAutoPronounce(true);
      }
      setClickSoundType(loadClickSoundType());
      setExerciseScores({});
      setVisitedSlides(new Set());
      bgmPlayer.reloadFromStorage();
      setProfileEpoch((prev) => prev + 1);
    },
    [isAdmin]
  );

  // Cloud Sync (Supabase REST API — Phone <-> Laptop): track state mutations & rehydrate on pull
  const [cloudMutationEpoch, setCloudMutationEpoch] = useState(0);
  const cloudMutationMountedRef = useRef(false);

  useEffect(() => {
    if (!cloudMutationMountedRef.current) {
      cloudMutationMountedRef.current = true;
      return;
    }
    if (!activeProfile && !isAdmin) return;
    setCloudMutationEpoch((prev) => prev + 1);
  }, [
    adminVaultNotes,
    adminSrsMap,
    adminMockHistory,
    adminFocusStats,
    adminVipTheme,
    adminVocabVisualsEnabled,
    completedLessons,
    lessonFurthestSlides,
    dailyStudyLog,
    dailyGoal,
    wrongWordsMap,
    coinWallet,
    vocabNotes,
    bookmarks,
    homeworkProgressMap,
    readingSettings,
    viewMode,
    themeMode,
    slideFontSize,
    prismCursorMode,
    touchEffectMode,
    hapticEnabled,
    card3dFxEnabled,
    smoothMode,
    autoPronounce,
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
    if (typeof window === 'undefined') return;
    const onLeadChanged = (e: Event) => {
      const detail = (e as CustomEvent<{ source?: string }>).detail;
      if (detail?.source !== 'local') return;
      if (!activeProfile && !isAdmin) return;
      setCloudMutationEpoch((prev) => prev + 1);
    };
    window.addEventListener(AUTOSCROLL_LEAD_CHANGED_EVENT, onLeadChanged);
    return () => {
      window.removeEventListener(AUTOSCROLL_LEAD_CHANGED_EVENT, onLeadChanged);
    };
  }, [activeProfile, isAdmin]);

  const handleCloudPayloadApplied = useCallback(
    (role: CloudSyncRole) => {
      setSmoothMode(loadSmoothModeEnabled());
      if (typeof window !== 'undefined') {
        try {
          window.dispatchEvent(
            new CustomEvent(AUTOSCROLL_LEAD_CHANGED_EVENT, {
              detail: { seconds: loadAutoScrollLeadSec(), source: 'cloud' },
            })
          );
        } catch {
          // ignore
        }
      }
      if (role === 'admin') {
        const reloadedVault = loadAdminVaultNotes(undefined, true);
        const reloadedMeta = loadAdminVaultMeta(undefined, true);
        const reloadedSrs = loadAdminSrsMap(undefined, true);
        const reloadedMock = loadAdminMockHistory(undefined, true);
        const reloadedFocus = loadAdminFocusStats(undefined, true);
        const reloadedVipTheme = loadAdminVipThemeConfig(undefined, true);
        let reloadedVocabVisuals = true;
        try {
          reloadedVocabVisuals =
            window.localStorage.getItem('hanyu_admin_vocab_visuals_v1') !== 'false';
        } catch {
          reloadedVocabVisuals = true;
        }

        setAdminVaultNotes(reloadedVault);
        setAdminVaultMeta(reloadedMeta);
        setAdminSrsMap(reloadedSrs);
        setAdminMockHistory(reloadedMock);
        setAdminFocusStats(reloadedFocus);
        setPomodoroPresetId(reloadedFocus.lastPresetId);
        setAdminVipTheme(reloadedVipTheme);
        applyVipThemeToDocument(reloadedVipTheme.themeId);
        setAdminVocabVisualsEnabled(reloadedVocabVisuals);
        rehydrateAllStateFromStorage(true, reloadedVault);
        return;
      }

      rehydrateAllStateFromStorage(false);
    },
    [rehydrateAllStateFromStorage]
  );

  const {
    cloudConfig,
    cloudStatus,
    cloudIsOnline,
    cloudLastSyncedAt,
    cloudLastError,
    cloudPendingPush,
    cloudToast,
    handleSaveCloudConfig,
    handleResetDefaultCloudConfig,
    handleToggleCloudAutoSync,
    handleTestCloudConnection,
    handleManualCloudPush,
    handleManualCloudPull,
  } = useCloudSync({
    isAdmin,
    activeProfile,
    changeToken: `${isAdmin ? 'admin' : activeProfile?.id ?? 'guest'}:${cloudMutationEpoch}`,
    onCloudPayloadApplied: handleCloudPayloadApplied,
  });

  const handleSignInOrSwitchProfile = useCallback(
    (rawName: string): ProfileSwitchResult => {
      // Wipe Admin RAM states, stop Pomodoro/Ambient Mixer, and revert VIP theme immediately if leaving Admin mode
      if (isAdmin) {
        setVocabNotes({});
        setActiveLookup(null);
        setAdminSession(null);
        setAdminVaultNotes(createEmptyAdminVaultNotes());
        setAdminVaultMeta(null);
        setAdminSrsMap({});
        setAiTutorState({ open: false, selectedText: '' });
        setAdminMockHistory([]);
        setMockTestOpen(false);
        setPomodoroRunning(false);
        setPomodoroPhase('focus');
        setPomodoroPresetId('25_5');
        setPomodoroSecondsLeft(getPhaseDurationSeconds('25_5', 'focus'));
        setAdminFocusStats(createEmptyAdminFocusStats());
        setSoundCenterTab('sound');
        ambientFocusMixer.stopAll();
        setAdminVipTheme(DEFAULT_ADMIN_VIP_THEME_CONFIG);
        applyVipThemeToDocument('default');
        setVipCelebrationTrigger(0);
      }
      const result = signInOrSwitchProfile(rawName);
      if (!result.ok || !result.profile) return result;
      setActiveProfile(result.profile);
      setSavedProfiles(loadProfilesIndex());
      rehydrateAllStateFromStorage(false);
      return result;
    },
    [isAdmin, rehydrateAllStateFromStorage]
  );

  const handleAdminLogin = useCallback(
    async (username: string, password: string): Promise<AdminLoginResult> => {
      const res = await loginAdminAccount(username, password);
      if (!res.ok || !res.session) return res;

      // Ensure legacy migration has run at least once
      runOneTimeAdminVaultMigration(undefined, resolveVocabLessonIdFromBase);
      activateAdminProfileStorage();

      const loadedVault = loadAdminVaultNotes(undefined, true);
      const loadedMeta = loadAdminVaultMeta(undefined, true);
      const loadedSrs = loadAdminSrsMap(undefined, true);
      const loadedMockHistory = loadAdminMockHistory(undefined, true);
      const loadedFocus = loadAdminFocusStats(undefined, true);
      const loadedVipTheme = loadAdminVipThemeConfig(undefined, true);
      setAdminSession(res.session);
      setAdminVaultNotes(loadedVault);
      setAdminVaultMeta(loadedMeta);
      setAdminSrsMap(loadedSrs);
      setAdminMockHistory(loadedMockHistory);
      setAdminFocusStats(loadedFocus);
      setPomodoroPresetId(loadedFocus.lastPresetId);
      setPomodoroPhase('focus');
      setPomodoroSecondsLeft(getPhaseDurationSeconds(loadedFocus.lastPresetId, 'focus'));
      setPomodoroRunning(false);
      setAdminVipTheme(loadedVipTheme);
      applyVipThemeToDocument(loadedVipTheme.themeId);
      rehydrateAllStateFromStorage(true, loadedVault);
      return res;
    },
    [rehydrateAllStateFromStorage]
  );

  const handleAdminLogout = useCallback(() => {
    // 1. Immediately purge Admin notes & Pro states, stop Pomodoro/ambient audio & reset VIP theme BEFORE switching context
    setVocabNotes({});
    setActiveLookup(null);
    setAdminSession(null);
    setAdminVaultNotes(createEmptyAdminVaultNotes());
    setAdminVaultMeta(null);
    setAdminSrsMap({});
    setAiTutorState({ open: false, selectedText: '' });
    setAdminMockHistory([]);
    setMockTestOpen(false);
    setPomodoroRunning(false);
    setPomodoroPhase('focus');
    setPomodoroPresetId('25_5');
    setPomodoroSecondsLeft(getPhaseDurationSeconds('25_5', 'focus'));
    setAdminFocusStats(createEmptyAdminFocusStats());
    setSoundCenterTab('sound');
    ambientFocusMixer.stopAll();
    setAdminVipTheme(DEFAULT_ADMIN_VIP_THEME_CONFIG);
    applyVipThemeToDocument('default');
    setVipCelebrationTrigger(0);

    // 2. Persist Admin non-note vault, clear Admin session & restore regular profile or clean guest
    const restoredRegular = deactivateAdminProfileStorage();
    setActiveProfile(restoredRegular);
    setSavedProfiles(loadProfilesIndex());
    rehydrateAllStateFromStorage(false);
  }, [rehydrateAllStateFromStorage]);

  const handleExportAdminVault = useCallback(() => {
    if (!isAdmin) return;
    const payload = createAdminVaultBackupPayload();
    if (!payload) return;
    setAdminVaultMeta(payload.meta);
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = buildAdminVaultBackupFileName();
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [isAdmin]);

  const handleImportAdminVault = useCallback(
    (rawJson: string): AdminVaultImportResult => {
      if (!isAdmin) {
        return { ok: false, error: 'Chỉ tài khoản Admin mới có quyền khôi phục kho ghi chú.' };
      }
      const res = importAdminVaultBackupJson(rawJson);
      if (!res.ok) return res;
      const reloadedVault = loadAdminVaultNotes(undefined, true);
      const reloadedMeta = loadAdminVaultMeta(undefined, true);
      setAdminVaultNotes(reloadedVault);
      setAdminVaultMeta(reloadedMeta);
      setVocabNotes(projectAdminVocabNotesMap(reloadedVault, curriculum));
      return res;
    },
    [isAdmin, curriculum]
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
      rehydrateAllStateFromStorage(false);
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
      setVocabNotes(
        isAdmin
          ? projectAdminVocabNotesMap(adminVaultNotes, nextCurriculum)
          : loadVocabNotes(nextCurriculum)
      );
      setHomeworkProgressMap(loadHomeworkProgressMap(nextCurriculum));
      setCompletedLessons(loadCompletedLessons(nextCurriculum));
      setLessonFurthestSlides(loadLessonFurthestSlides(nextCurriculum));
      setExerciseScores({});
      setVisitedSlides(new Set());
      setReadingSettings((prev) => ({ ...prev, maskedSpeaker: null }));
    },
    [curriculum, currentLessonId, slideIndex, isAdmin, adminVaultNotes]
  );

  // Global Search (#3): 1-click jump across HSK 3 & HSK 4 straight to the exact lesson & slide
  const handleJumpToSearchResult = useCallback(
    (entry: GlobalSearchEntry) => {
      stopSpeaking();
      setGlobalSearchOpen(false);
      setActiveLookup(null);
      setFlashcardOpen(false);
      setCustomFlashcardSession(null);
      setSidebarOpen(false);

      if (entry.curriculum !== curriculum) {
        persistLastLessonId(curriculum, currentLessonId);
        persistSlideIndex(curriculum, currentLessonId, slideIndex);

        const nextLessonsMap = loadCurriculumLessonsMap(entry.curriculum);
        const targetLesson =
          nextLessonsMap[entry.lessonId] ??
          getBaseLessonsForCurriculum(entry.curriculum)[entry.lessonId] ??
          getBaseLessonsForCurriculum(entry.curriculum)[1];
        const targetSlideIdx = resolveSearchTargetSlideIndex(
          targetLesson,
          entry.slideTarget
        );
        const nextKeys = getCurriculumStorageKeys(entry.curriculum);

        setCurriculum(entry.curriculum);
        setLessonsMap(nextLessonsMap);
        setCurrentLessonId(targetLesson.id);
        setSlideDirection('none');
        setSlideIndex(targetSlideIdx);
        setBookmarks(loadFromStorage<BookmarkedWord[]>(nextKeys.bookmarks, []));
        setVocabNotes(
          isAdmin
            ? projectAdminVocabNotesMap(adminVaultNotes, entry.curriculum)
            : loadVocabNotes(entry.curriculum)
        );
        setHomeworkProgressMap(loadHomeworkProgressMap(entry.curriculum));
        setCompletedLessons(loadCompletedLessons(entry.curriculum));
        setLessonFurthestSlides(loadLessonFurthestSlides(entry.curriculum));
        setExerciseScores({});
        setVisitedSlides(new Set());
        setReadingSettings((prev) => ({ ...prev, maskedSpeaker: null }));
        setActiveView('lesson');
        return;
      }

      const targetLesson =
        lessonsMap[entry.lessonId] ??
        getBaseLessonsForCurriculum(curriculum)[entry.lessonId] ??
        lessonsMap[currentLessonId];
      if (!targetLesson) return;
      const targetSlideIdx = resolveSearchTargetSlideIndex(
        targetLesson,
        entry.slideTarget
      );
      setCurrentLessonId(targetLesson.id);
      setSlideDirection('forward');
      setSlideIndex(targetSlideIdx);
      setReadingSettings((prev) => ({ ...prev, maskedSpeaker: null }));
      setActiveView('lesson');
    },
    [curriculum, currentLessonId, slideIndex, isAdmin, adminVaultNotes, lessonsMap]
  );

  // Admin Vault (#9): 1-click jump from any Admin note straight to its exact course, lesson, and slide
  const handleJumpToAdminNote = useCallback(
    (note: FlattenedAdminNote) => {
      stopSpeaking();
      setProfileModalOpen(false);
      setActiveLookup(null);
      setFlashcardOpen(false);
      setCustomFlashcardSession(null);
      setSidebarOpen(false);

      const resolveNoteSlideIndex = (lesson: LessonData): number => {
        const slides = buildLessonSlides(lesson);
        if (note.slideType === 'study_summary') {
          const idx = slides.findIndex((s) => s.type === 'study_summary');
          if (idx >= 0) return idx;
        }
        if (note.slideType === 'vocab') {
          const idx = slides.findIndex((s) => s.type === 'vocab');
          if (idx >= 0) return idx;
        }
        const fallbackIdx = slides.findIndex((s) => s.type === 'vocab');
        return fallbackIdx >= 0 ? fallbackIdx : 0;
      };

      const targetLessonId = note.lessonId > 0 ? note.lessonId : 1;

      if (note.course !== curriculum) {
        persistLastLessonId(curriculum, currentLessonId);
        persistSlideIndex(curriculum, currentLessonId, slideIndex);

        const nextLessonsMap = loadCurriculumLessonsMap(note.course);
        const targetLesson =
          nextLessonsMap[targetLessonId] ??
          getBaseLessonsForCurriculum(note.course)[targetLessonId] ??
          getBaseLessonsForCurriculum(note.course)[1];
        const targetSlideIdx = resolveNoteSlideIndex(targetLesson);
        const nextKeys = getCurriculumStorageKeys(note.course);

        setCurriculum(note.course);
        setLessonsMap(nextLessonsMap);
        setCurrentLessonId(targetLesson.id);
        setSlideDirection('none');
        setSlideIndex(targetSlideIdx);
        setBookmarks(loadFromStorage<BookmarkedWord[]>(nextKeys.bookmarks, []));
        setVocabNotes(
          isAdmin
            ? projectAdminVocabNotesMap(adminVaultNotes, note.course)
            : loadVocabNotes(note.course)
        );
        setHomeworkProgressMap(loadHomeworkProgressMap(note.course));
        setCompletedLessons(loadCompletedLessons(note.course));
        setLessonFurthestSlides(loadLessonFurthestSlides(note.course));
        setExerciseScores({});
        setVisitedSlides(new Set());
        setReadingSettings((prev) => ({ ...prev, maskedSpeaker: null }));
        setActiveView('lesson');
        return;
      }

      const targetLesson =
        lessonsMap[targetLessonId] ??
        getBaseLessonsForCurriculum(curriculum)[targetLessonId] ??
        lessonsMap[currentLessonId];
      if (!targetLesson) return;
      const targetSlideIdx = resolveNoteSlideIndex(targetLesson);
      setCurrentLessonId(targetLesson.id);
      setSlideDirection('forward');
      setSlideIndex(targetSlideIdx);
      setReadingSettings((prev) => ({ ...prev, maskedSpeaker: null }));
      setActiveView('lesson');
    },
    [curriculum, currentLessonId, slideIndex, isAdmin, adminVaultNotes, lessonsMap]
  );

  // Study Notebook Export (#10): launch modal cleanly from Admin Vault or User Profile Modal
  const handleOpenStudyNotebookExport = useCallback(
    (preset?: StudyNotebookExportPreset) => {
      setProfileModalOpen(false);
      setStudyNotebookExportPreset(preset ?? null);
      setStudyNotebookExportOpen(true);
    },
    []
  );

  // Quick Drill 5-Minute Sprint (#6): record practiced words into Daily Study Log (Streak) & Wrong Words
  const handleCompleteQuickDrill = useCallback(
    (payload: QuickDrillCompletionPayload) => {
      if (payload.results.length === 0) return;
      const now = new Date();
      const todayKey = toLocalDateKey(now);

      setDailyStudyLog((prev) => {
        const beforeCount = getStudiedCountForDate(prev, todayKey);
        let next = prev;
        for (const item of payload.results) {
          const wordKey = makeStudiedWordKey(
            item.word.curriculum,
            item.word.lessonId,
            item.word.hanzi
          );
          const updated = recordStudiedWord(next, wordKey, todayKey);
          next = updated.nextLog;
        }
        saveDailyStudyLog(next);
        const afterCount = getStudiedCountForDate(next, todayKey);
        if (beforeCount < dailyGoal && afterCount >= dailyGoal) {
          triggerVipCelebration();
        }
        return next;
      });

      setWrongWordsMap((prev) => {
        let next = prev;
        for (const item of payload.results) {
          if (item.isCorrect) {
            const key = makeWrongWordKey(
              item.word.curriculum,
              item.word.lessonId,
              item.word.hanzi
            );
            next = recordCorrectReview(next, key);
          } else {
            next = recordWrongWord(next, {
              curriculum: item.word.curriculum,
              lessonId: item.word.lessonId,
              hanzi: item.word.hanzi,
              pinyin: item.word.pinyin,
              pos: item.word.pos,
              meaning: item.word.meaning,
              hanViet: item.word.hanViet,
              hskLevel: item.word.hskLevel,
              exampleCn: item.word.exampleCn,
              examplePinyin: item.word.examplePinyin,
              exampleVn: item.word.exampleVn,
            });
          }
        }
        saveWrongWordsMap(next);
        return next;
      });

      grantCoinsWithToast(COIN_REWARD_QUICK_DRILL, 'Luyện nhanh 5 phút');
    },
    [dailyGoal, triggerVipCelebration, grantCoinsWithToast]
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
            autoPronounce={autoPronounce}
            bookmarkedSet={bookmarkedSet}
            wrongWordSet={wrongWordHanziSet}
            vocabNotes={vocabNotes}
            isAdmin={isAdmin}
            showVisuals={isAdmin && adminVocabVisualsEnabled}
            onToggleVisuals={handleToggleAdminVocabVisuals}
            onToggleBookmark={handleToggleVocabBookmark}
            onToggleWrongWord={handleToggleVocabWrongWord}
            onSaveNote={handleSaveVocabNote}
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
            autoPronounce={autoPronounce}
            overlaysOpen={
              sidebarOpen ||
              flashcardOpen ||
              importerOpen ||
              settingsOpen ||
              soundCenterOpen ||
              profileModalOpen ||
              aiTutorState.open ||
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
            isAdmin={isAdmin}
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
          currentLesson.fillBlankWordBank.length === currentLesson.fillBlankItems.length &&
          ((sliceItems.length === 5 && currentLesson.fillBlankWordBank.length === 10) ||
            (sliceItems.length === 6 && currentLesson.fillBlankWordBank.length === 12))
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
            key={`${profileEpoch}-${isAdmin ? 'admin' : 'user'}-${curriculum}-${currentSlide.id}`}
            curriculum={curriculum}
            lessonId={currentLesson.id}
            summary={currentLesson.studySummary}
            dict={dict}
            vocabSet={vocabSet}
            pinyinMode={readingSettings.pinyinMode}
            speechRate={readingSettings.speechRate}
            onWordClick={handleWordClick}
            isAdmin={isAdmin}
            adminGoalNote={
              isAdmin
                ? getAdminStudySummaryNote(adminVaultNotes, curriculum, currentLesson.id)
                : ''
            }
            adminGoalNoteMeta={
              isAdmin
                ? getAdminStudySummaryNoteMeta(adminVaultNotes, curriculum, currentLesson.id)
                : undefined
            }
            onSaveAdminGoalNote={(noteText, meta) =>
              handleSaveAdminStudySummaryNote(curriculum, currentLesson.id, noteText, meta)
            }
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

  // Exclusive full-screen render for Game #5 (RoleplayGame):
  // Completely unmounts the main Header, Home Dashboard (Sảnh chờ), and Arcade Hub while open.
  if (isRoleplayOpen) {
    return (
      <Suspense
        fallback={
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: '100vw',
              height: '100vh',
              zIndex: 2147483647,
              backgroundColor: isDark ? '#0b1021' : '#f8fafc',
              opacity: 1,
              isolation: 'isolate',
            }}
            className="flex flex-col items-center justify-center gap-3"
          >
            <div className="w-10 h-10 rounded-full border-4 border-emerald-400/30 border-t-emerald-400 animate-spin" />
            <p
              className={`text-sm font-bold ${
                isDark ? 'text-slate-200' : 'text-slate-800'
              }`}
            >
              Đang mở Nhập vai giao tiếp...
            </p>
          </div>
        }
      >
        <RoleplayGame
          speechRate={readingSettings.speechRate}
          isDark={isDark}
          onBackToArcade={() => {
            setIsRoleplayOpen(false);
            if (isAdmin || activeProfile) {
              setCloudMutationEpoch((prev) => prev + 1);
            }
          }}
        />
      </Suspense>
    );
  }

  return (
    <MotionConfig reducedMotion={smoothMode ? 'always' : 'user'}>
    <div
      ref={stageRef}
      data-theme={themeMode}
      className={`h-[100dvh] md:h-[100dvh] md:min-h-screen w-full overflow-hidden flex flex-col transition-colors ${
        isDark
          ? 'bg-[#0b1120] text-slate-100'
          : 'bg-[#EEF3EC] text-slate-900'
      }`}
    >
      {/* Global ColorOS 17 Luminous Glass & Liquid Physics Layer */}
      <LiquidPhysicsLayer />
      <LiquidPrismCursor enabled={!aviatorGameOpen && effectiveGpu.prismCursorMode === 'lens'} />
      {!aviatorGameOpen && effectiveGpu.prismCursorMode === 'fluid' && (
        <Suspense fallback={null}>
          <FluidPrismCursor enabled isDark={isDark} />
        </Suspense>
      )}

      {/* Ultra-Slim Single-Row Top Header (Mobile < 768px: 1-row horizontally scrollable compact pill bar | Desktop >= 768px: 100% preserved) */}
      <header
        data-testid="app-header"
        className={`h-[38px] md:h-[52px] shrink-0 px-2 py-1 md:py-0 md:px-3 flex items-center border-b transition-colors z-30 ${
          isDark
            ? 'bg-[#0b1120] border-[#1e293b] text-slate-100'
            : 'bg-white border-slate-200/90 text-slate-900'
        }`}
      >
        <div className="flex items-center gap-1.5 md:justify-between md:gap-2 w-full min-w-0 overflow-x-auto md:overflow-visible no-scrollbar whitespace-nowrap">
        {/* Left: Home + Lesson Drawer + (Desktop-only HSK 3/4 Switcher & Section Navigation) */}
        <div className="contents md:flex md:items-center md:gap-1.5 md:min-w-0 md:flex-1">
          <button
            type="button"
            data-testid="nav-home-btn"
            onClick={() => scheduleWaterDropAction(handleGoHome)}
            aria-label="Quay về Sảnh chờ"
            title="Sảnh chờ"
            aria-current={activeView === 'home' && !flashcardOpen ? 'page' : undefined}
            className={`inline-flex items-center justify-center h-[28px] px-2.5 gap-1 rounded-full md:w-auto md:h-auto md:gap-1.5 md:px-2 md:py-1.5 md:rounded-xl border text-[11px] md:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeView === 'home' && !flashcardOpen
                ? 'oppo-water-btn-green text-white'
                : isDark
                  ? 'oppo-water-btn-soft-green text-[#86EFAC]'
                  : 'oppo-water-btn-soft-green text-[#2E7D32]'
            }`}
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            <span className="md:hidden">Sảnh</span>
            <span className="hidden md:inline">Sảnh chờ</span>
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
            title="Danh sách bài học & chọn HSK 3 / HSK 4"
            className={`oppo-water-btn-soft-green inline-flex items-center justify-center h-[28px] px-2.5 gap-1 rounded-full md:w-auto md:h-auto md:gap-1 md:px-2 md:py-1.5 md:rounded-xl border text-[11px] md:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isDark ? 'text-[#86EFAC]' : 'text-[#2E7D32]'
            }`}
          >
            <Menu className="w-3.5 h-3.5 shrink-0" />
            <span className="md:hidden">Danh sách</span>
            <span className="hidden md:inline">
              {activeView === 'lesson' ? `Bài ${currentLessonId}` : 'Danh sách bài'}
            </span>
            <ChevronDown className="hidden md:inline w-3.5 h-3.5 opacity-75 shrink-0" />
          </button>

          {/* Desktop/Tablet only HSK 3 | HSK 4 Switcher (hidden on mobile < 768px; available inside Sidebar drawer) */}
          <div className="hidden md:flex shrink-0">
            <CurriculumSwitcher
              curriculum={curriculum}
              onChange={handleChangeCurriculum}
              variant="header"
              isDark={isDark}
            />
          </div>

          {/* Desktop/Tablet In-Lesson Horizontal Section Navigation (>= 768px) */}
          {activeView === 'lesson' && (
            <nav
              ref={sectionNavRef}
              aria-label="Nhảy nhanh theo mục bài học"
              className="relative hidden md:flex items-center gap-0.5 xl:gap-1 overflow-x-auto no-scrollbar min-w-0"
            >
              <MorphingTabIndicator
                containerRef={sectionNavRef}
                activeKey={flashcardOpen ? null : currentSlide.section}
                variant="underline"
                className={isDark ? 'bg-[#86EFAC]' : 'bg-[#559E2D]'}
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
                          : 'text-[#2E7D32]'
                        : isDark
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          )}
        </div>

        {/* Right: Global Search, Flashcard, (Desktop AI Creator), Sound Center, Profile/Admin, Fullscreen, Settings */}
        <div className="contents md:flex md:items-center md:gap-1.5 md:shrink-0">
          <button
            type="button"
            data-testid="navbar-search-btn"
            onClick={() => {
              setSettingsOpen(false);
              setSoundCenterOpen(false);
              setActiveLookup(null);
              scheduleWaterDropAction(() => setGlobalSearchOpen(true));
            }}
            aria-label="Tìm kiếm toàn cục HSK 3 và HSK 4 (Ctrl+K)"
            title="Tìm kiếm toàn cục (Ctrl + K)"
            className={`inline-flex items-center justify-center h-[28px] px-2.5 gap-1 rounded-full md:w-8 md:h-8 md:p-0 md:rounded-xl border text-[11px] md:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              globalSearchOpen
                ? 'oppo-water-btn-green text-white'
                : isDark
                  ? 'oppo-water-btn text-slate-100'
                  : 'oppo-water-btn text-slate-800'
            }`}
          >
            <Search className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
            <span className="md:hidden">Tìm</span>
          </button>

          <button
            type="button"
            data-testid="nav-flashcard-btn"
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
            title="Flashcard ôn tập"
            aria-pressed={flashcardOpen}
            className={`relative inline-flex items-center justify-center h-[28px] px-2.5 gap-1 rounded-full md:w-auto md:h-auto md:gap-1.5 md:px-2 md:py-1.5 md:rounded-xl border text-[11px] md:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              flashcardOpen
                ? 'oppo-water-btn-green text-white'
                : isDark
                  ? 'oppo-water-btn-soft-green text-[#86EFAC]'
                  : 'oppo-water-btn-soft-green text-[#2E7D32]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span className="md:hidden">Thẻ</span>
            <span className="hidden md:inline">Flashcard</span>
            {bookmarks.length > 0 && (
              <span className="hidden md:inline tabular-nums font-extrabold">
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
          <div className="relative shrink-0">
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
              className={`relative inline-flex items-center justify-center h-[28px] px-2.5 gap-1 rounded-full md:w-8 md:h-8 md:p-0 md:rounded-xl border text-[11px] md:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                soundCenterOpen
                  ? 'oppo-water-btn-green text-white'
                  : bgmState.isPlaying
                    ? isDark
                      ? 'oppo-water-btn-soft-green text-[#86EFAC]'
                      : 'oppo-water-btn-soft-green text-[#2E7D32]'
                    : clickSoundType !== 'off'
                      ? isDark
                        ? 'oppo-water-btn text-sky-300'
                        : 'oppo-water-btn text-sky-600'
                      : isDark
                        ? 'oppo-water-btn text-slate-400'
                        : 'oppo-water-btn text-slate-500'
              }`}
            >
              <Music className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
              <span className="md:hidden">Nhạc</span>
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
              isAdmin={isAdmin}
              activeTab={soundCenterTab}
              onChangeTab={setSoundCenterTab}
              pomodoroPresetId={pomodoroPresetId}
              pomodoroPhase={pomodoroPhase}
              pomodoroSecondsLeft={pomodoroSecondsLeft}
              pomodoroRunning={pomodoroRunning}
              focusSummary={adminFocusSummary}
              ambientState={ambientState}
              onSelectPomodoroPreset={handleSelectPomodoroPreset}
              onTogglePomodoroRun={handleTogglePomodoroRun}
              onResetPomodoro={handleResetPomodoro}
              onSwitchPomodoroPhase={handleSwitchPomodoroPhase}
              onToggleAmbientChannel={handleToggleAmbientChannel}
              onSetAmbientVolume={handleSetAmbientVolume}
              onStopAllAmbient={handleStopAllAmbient}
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

          {/* User Profile / Admin Trigger */}
          <button
            type="button"
            data-testid="navbar-profile-btn"
            data-admin-active={isAdmin ? 'true' : 'false'}
            onClick={() => {
              setSettingsOpen(false);
              setSoundCenterOpen(false);
              scheduleWaterDropAction(() => setProfileModalOpen(true));
            }}
            aria-label={
              isAdmin
                ? `Tài khoản Admin ${ADMIN_DISPLAY_NAME} (bấm để mở quản trị & kho ghi chú)`
                : activeProfile
                  ? `Tài khoản ${activeProfile.name} (bấm để quản lý)`
                  : 'Nhập tên tài khoản để lưu dữ liệu riêng'
            }
            title={
              isAdmin
                ? `Đang đăng nhập Admin: ${ADMIN_DISPLAY_NAME}`
                : activeProfile
                  ? `Đang học với tài khoản: ${activeProfile.name}`
                  : 'Nhập tên để lưu tiến độ học riêng'
            }
            className={`inline-flex items-center justify-center h-[28px] px-2.5 gap-1 rounded-full md:w-auto md:h-auto md:gap-1 md:px-2 md:py-1.5 md:rounded-xl border text-[11px] md:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isAdmin ? 'md:max-w-[134px]' : 'md:max-w-[116px]'
            } ${
              profileModalOpen
                ? 'oppo-water-btn-green text-white'
                : isAdmin
                  ? isDark
                    ? 'bg-amber-950/60 border-amber-500/70 text-amber-200 hover:bg-amber-900/70'
                    : 'bg-amber-50 border-amber-400/90 text-amber-900 hover:bg-amber-100/80'
                  : activeProfile
                    ? isDark
                      ? 'oppo-water-btn-soft-green text-[#86EFAC]'
                      : 'oppo-water-btn-soft-green text-[#2E7D32]'
                    : isDark
                      ? 'oppo-water-btn text-slate-100'
                      : 'oppo-water-btn text-slate-800'
            }`}
          >
            {isAdmin ? (
              <span aria-hidden="true" className="text-xs leading-none shrink-0">
                👑
              </span>
            ) : (
              <User className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="md:hidden truncate max-w-[104px]">
              {isAdmin
                ? ADMIN_DISPLAY_NAME
                : activeProfile
                  ? activeProfile.name
                  : 'Tài khoản'}
            </span>
            <span className="hidden md:inline truncate">
              {isAdmin
                ? ADMIN_DISPLAY_NAME
                : activeProfile
                  ? activeProfile.name
                  : 'Nhập tên'}
            </span>
          </button>

          {/* User-Initiated Fullscreen Toggle (Desktop icon + Mobile pill beside Settings) */}
          <button
            type="button"
            data-testid="fullscreen-toggle-btn"
            aria-pressed={isFullscreen}
            aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            title={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            onClick={handleToggleFullscreen}
            className={`inline-flex items-center justify-center h-[28px] px-2.5 gap-1 rounded-full md:w-8 md:h-8 md:p-0 md:rounded-xl border text-[11px] md:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isFullscreen
                ? 'oppo-water-btn-green text-white'
                : isDark
                  ? 'oppo-water-btn text-slate-100'
                  : 'oppo-water-btn text-slate-800'
            }`}
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
            )}
            <span className="md:hidden">
              {isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            </span>
          </button>

          {/* Settings Popover Anchor & Trigger */}
          <div className="relative shrink-0">
            <button
              ref={settingsBtnRef}
              type="button"
              data-testid="settings-button"
              aria-label="Cài đặt bài giảng"
              title="Cài đặt"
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
              className={`inline-flex items-center justify-center h-[28px] px-2.5 gap-1 rounded-full md:w-auto md:h-auto md:gap-1.5 md:px-2 md:py-1.5 md:rounded-xl border text-[11px] md:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                settingsOpen
                  ? 'oppo-water-btn-green text-white'
                  : isDark
                    ? 'oppo-water-btn text-slate-100'
                    : 'oppo-water-btn text-slate-800'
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
              slideFontSize={slideFontSize}
              prismCursorMode={prismCursorMode}
              touchEffectMode={touchEffectMode}
              hapticEnabled={hapticEnabled}
              card3dFxEnabled={card3dFxEnabled}
              smoothMode={smoothMode}
              autoPronounce={autoPronounce}
              isAdmin={isAdmin}
              vipThemeConfig={isAdmin ? adminVipTheme : undefined}
              onSelectVipTheme={handleSelectVipTheme}
              onToggleHomeAmbientBg={handleToggleHomeAmbientBg}
              onToggleVipCelebration={handleToggleVipCelebration}
              anchorRef={settingsBtnRef}
              onUpdateSettings={handleUpdateSettings}
              onSetAutoPronounce={setAutoPronounce}
              onSetViewMode={handleSetViewMode}
              onSetThemeMode={handleSetThemeMode}
              onSetSlideFontSize={setSlideFontSize}
              onSetPrismCursorMode={setPrismCursorMode}
              onSetTouchEffectMode={setTouchEffectMode}
              onSetHapticEnabled={setHapticEnabled}
              onSetCard3dFxEnabled={setCard3dFxEnabled}
              onSetSmoothMode={setSmoothMode}
              onClose={() => setSettingsOpen(false)}
            />
          </div>
        </div>
        </div>
      </header>

      {/* Gentle Toast Notice when Fullscreen API is unsupported (e.g. iOS Safari) */}
      {fullscreenNotice && (
        <div
          role="status"
          data-testid="fullscreen-notice-toast"
          className="fixed top-[46px] md:top-[60px] left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 rounded-full bg-slate-900/95 text-white border border-slate-700/80 shadow-lg text-xs font-semibold whitespace-nowrap max-w-[92vw] truncate pointer-events-none"
        >
          {fullscreenNotice}
        </div>
      )}

      {/* Gentle Cloud Sync Toast Notification (above modals, never covers header) */}
      {cloudToast && (
        <div
          role="status"
          data-testid="cloud-sync-toast"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] px-4 py-2 rounded-full bg-slate-900/95 text-white border border-sky-500/50 shadow-xl text-xs font-bold whitespace-nowrap max-w-[92vw] truncate pointer-events-none"
        >
          {cloudToast}
        </div>
      )}

      {/* Slim Mobile-Only In-Lesson Section Jump Strip (< 768px) — keeps Top Navbar 100% pure 6 square icons */}
      {activeView === 'lesson' && !flashcardOpen && (
        <nav
          aria-label="Mục bài học trên điện thoại"
          data-testid="mobile-lesson-section-strip"
          className={`md:hidden shrink-0 flex items-center gap-1 px-2.5 py-1.5 border-b overflow-x-auto no-scrollbar ${
            isDark
              ? 'bg-[#172131] border-[#334155]'
              : 'bg-white/95 border-slate-200/80'
          }`}
        >
          {SECTION_NAV_ITEMS.map((item) => {
            const isActive = currentSlide.section === item.key;
            return (
              <button
                key={`mob-${item.key}`}
                type="button"
                data-testid={`mobile-nav-section-${item.key}`}
                onClick={() => goToSlide(sectionStarts[item.key])}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#559E2D] text-white shadow-2xs'
                    : isDark
                      ? 'text-slate-300 bg-slate-800/70'
                      : 'text-slate-600 bg-slate-100/90'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}

      {/* Main Stage — Home Dashboard OR Slide Canvas OR Focused Flashcard Studio */}
      <main
        data-testid="main-stage"
        data-depth-receded={
          sidebarOpen || importerOpen || (Boolean(activeLookup) && isMobileMode)
            ? 'true'
            : 'false'
        }
        className={`liquid-depth-stage flex-1 min-h-0 w-full overflow-hidden flex flex-col ${
          sidebarOpen || importerOpen || (Boolean(activeLookup) && isMobileMode)
            ? 'liquid-depth-recede'
            : ''
        } ${
          flashcardOpen || activeView === 'home'
            ? ''
            : 'p-0 md:flex-1 md:min-h-0 md:w-full md:flex md:flex-col md:items-center md:justify-center'
        }`}
      >
        {flashcardOpen ? (
          <div
            key="flashcard-view"
            data-testid="flashcard-scale-stage"
            data-slide-font-size={slideFontSize}
            style={
              {
                '--slide-font-scale': String(SLIDE_FONT_SCALE_MAP[slideFontSize]),
              } as React.CSSProperties
            }
            className="w-full h-full min-h-0 flex flex-col liquid-layer-push"
          >
            <FlashcardStudio
              key={`${profileEpoch}-${curriculum}-${customFlashcardSession?.kind ?? 'standard'}-${customFlashcardSession?.title ?? currentLesson.id}`}
              curriculum={curriculum}
              currentLesson={currentLesson}
              lessonsMap={lessonsMap}
              bookmarks={bookmarks}
              bookmarkedSet={bookmarkedSet}
              dict={dict}
              vocabSet={vocabSet}
              pinyinMode={readingSettings.pinyinMode}
              showTranslation={readingSettings.showTranslation}
              speechRate={readingSettings.speechRate}
              autoPronounce={autoPronounce}
              onSetAutoPronounce={setAutoPronounce}
              vocabNotes={vocabNotes}
              vocabNoteMetaMap={isAdmin ? adminVocabNoteMetaMap : undefined}
              isAdmin={isAdmin}
              initialCardMode={customFlashcardSession?.initialCardMode ?? 'normal'}
              srsMap={isAdmin ? adminSrsMap : undefined}
              onRateSrsCard={isAdmin ? handleRateSrsCard : undefined}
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
              srsSummary={isAdmin ? adminSrsSummary : null}
              onStartSrsReview={isAdmin ? handleStartSrsReview : undefined}
              mockHistory={isAdmin ? adminMockHistory : undefined}
              onOpenMockTestStudio={isAdmin ? handleOpenMockTestStudio : undefined}
              focusSummary={isAdmin ? adminFocusSummary : null}
              onOpenFocusPanel={
                isAdmin
                  ? () => {
                      setSettingsOpen(false);
                      setProfileModalOpen(false);
                      setSoundCenterTab('focus');
                      setSoundCenterOpen(true);
                    }
                  : undefined
              }
              homeAmbientBg={effectiveGpu.homeAmbientBgEnabled}
              vipThemeId={isAdmin ? adminVipTheme.themeId : 'default'}
              speechRate={readingSettings.speechRate}
              isDark={isDark}
              isMobileMode={isMobileMode}
              activeProfileName={isAdmin ? ADMIN_DISPLAY_NAME : (activeProfile?.name ?? null)}
              isAdmin={isAdmin}
              onOpenProfileModal={() => setProfileModalOpen(true)}
              onOpenQuickDrill={() => {
                stopSpeaking();
                setActiveLookup(null);
                setSettingsOpen(false);
                setSoundCenterOpen(false);
                setQuickDrillOpen(true);
              }}
              onOpenAviatorGame={() => {
                stopSpeaking();
                setActiveLookup(null);
                setSettingsOpen(false);
                setSoundCenterOpen(false);
                setAviatorGameOpen(true);
              }}
            />
          </div>
        ) : (
          <div
            ref={lessonStageRef}
            data-testid="lesson-content-stage"
            key={`slide-view-${profileEpoch}`}
            className={`w-full flex-1 min-h-0 flex flex-col ${
              slideLayerPopped ? 'liquid-layer-pop' : ''
            }`}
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
              hideCornerBadgeOnMobile={currentSlide.type === 'text_dialogue'}
              swipeDisabled={
                sidebarOpen ||
                settingsOpen ||
                soundCenterOpen ||
                profileModalOpen ||
                importerOpen ||
                flashcardOpen ||
                aviatorGameOpen ||
                mockTestOpen ||
                globalSearchOpen ||
                quickDrillOpen ||
                aiTutorState.open ||
                Boolean(activeLookup)
              }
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

      {/* Admin Pro #6: Floating Selection AI Tutor Trigger & Right Slide-Over Drawer */}
      {isAdmin && (
        <>
          <SelectionAiTutorButton
            enabled={
              isAdmin &&
              activeView === 'lesson' &&
              !flashcardOpen &&
              !aiTutorState.open &&
              !mockTestOpen &&
              !sidebarOpen &&
              !profileModalOpen &&
              !importerOpen
            }
            containerRef={lessonStageRef}
            onAskTutor={(selectedText) => {
              stopSpeaking();
              setActiveLookup(null);
              setAiTutorState({ open: true, selectedText });
            }}
          />
          <AiTutorDrawer
            open={aiTutorState.open}
            selectedText={aiTutorState.selectedText}
            context={{
              curriculum,
              lessonId: currentLesson.id,
              lessonTitleCn: currentLesson.titleCn,
              lessonTitleVn: currentLesson.titleVn,
              slideLabel: currentSlide.label,
            }}
            speechRate={readingSettings.speechRate}
            isDark={isDark}
            onSaveToAdminVault={(noteId, label, content) => {
              handleUpdateAdminVaultNote({
                course: curriculum,
                lessonId: currentLesson.id,
                slideType: 'slide_note',
                id: noteId,
                label,
                content,
              });
            }}
            onClose={() =>
              setAiTutorState((prev) => ({ ...prev, open: false }))
            }
          />
          {mockTestOpen && (
            <Suspense
              fallback={
                <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-3 bg-slate-950/75 text-white">
                  <div className="w-10 h-10 rounded-full border-4 border-amber-400/30 border-t-amber-400 animate-spin" />
                  <p className="text-sm font-bold">Đang tải Phòng thi thử &amp; Radar...</p>
                </div>
              }
            >
              <MockTestStudio
                open={mockTestOpen}
                initialTab={mockTestInitialTab}
                onClose={() => setMockTestOpen(false)}
                hsk3LessonsMap={hsk3AllLessonsMap}
                hsk4LessonsMap={hsk4AllLessonsMap}
                completedHsk3={completedHsk3Ids}
                completedHsk4={completedHsk4Ids}
                history={adminMockHistory}
                onSaveResult={handleSaveMockResult}
                onPushWrongItemsToSrs={handlePushMockWrongsToSrs}
                srsSummary={adminSrsSummary}
                speechRate={readingSettings.speechRate}
                isDark={isDark}
                onTriggerSmartAction={handleTriggerAnalyticsSmartAction}
              />
            </Suspense>
          )}
          <PomodoroMiniPill
            visible={isAdmin && pomodoroRunning && !soundCenterOpen && !settingsOpen}
            phase={pomodoroPhase}
            secondsLeft={pomodoroSecondsLeft}
            isRunning={pomodoroRunning}
            activeAmbientCount={ambientState.activeCount}
            isDark={isDark}
            onToggleRun={handleTogglePomodoroRun}
            onOpenFocusPanel={() => {
              setSettingsOpen(false);
              setProfileModalOpen(false);
              setSoundCenterTab('focus');
              setSoundCenterOpen(true);
            }}
          />
          {effectiveGpu.vipCelebrationEnabled && (
            <VipCelebrationCanvas
              triggerId={vipCelebrationTrigger}
              themeId={adminVipTheme.themeId}
            />
          )}
        </>
      )}

      {/* Interactive Click-to-Lookup Popover (Floating on 16:9, Bottom Sheet on 9:16) */}
      <WordLookupPopover
        lookup={activeLookup}
        speechRate={readingSettings.speechRate}
        isBookmarked={
          activeLookup ? bookmarkedSet.has(activeLookup.entry.hanzi) : false
        }
        note={activeLookup ? vocabNotes[activeLookup.entry.hanzi] ?? '' : ''}
        noteMeta={
          isAdmin && activeLookup
            ? adminVocabNoteMetaMap[activeLookup.entry.hanzi]
            : undefined
        }
        isAdmin={isAdmin}
        showVocabVisuals={isAdmin && adminVocabVisualsEnabled}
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

      {/* User Profile & Exclusive Admin Account Manager Modal */}
      <UserProfileModal
        open={profileModalOpen}
        isDark={isDark}
        activeProfile={activeProfile}
        savedProfiles={savedProfiles}
        adminSession={adminSession}
        adminVaultNotes={adminVaultNotes}
        adminVaultMeta={adminVaultMeta}
        cloudConfig={cloudConfig}
        cloudStatus={cloudStatus}
        cloudIsOnline={cloudIsOnline}
        cloudLastSyncedAt={cloudLastSyncedAt}
        cloudLastError={cloudLastError}
        cloudPendingPush={cloudPendingPush}
        onSaveCloudConfig={handleSaveCloudConfig}
        onResetDefaultCloudConfig={handleResetDefaultCloudConfig}
        onToggleCloudAutoSync={handleToggleCloudAutoSync}
        onTestCloudConnection={handleTestCloudConnection}
        onManualCloudPush={handleManualCloudPush}
        onManualCloudPull={handleManualCloudPull}
        onSignInOrSwitch={handleSignInOrSwitchProfile}
        onDeleteProfile={handleDeleteProfile}
        onExportBackup={handleExportProfileBackup}
        onImportBackup={handleImportProfileBackup}
        onAdminLogin={handleAdminLogin}
        onAdminLogout={handleAdminLogout}
        onUpdateAdminVaultNote={handleUpdateAdminVaultNote}
        onJumpToAdminNote={handleJumpToAdminNote}
        onOpenStudyNotebookExport={handleOpenStudyNotebookExport}
        onExportAdminVault={handleExportAdminVault}
        onImportAdminVault={handleImportAdminVault}
        onClose={() => setProfileModalOpen(false)}
      />

      {/* On-demand Mini Game Arcade Hub Overlay (lazy-loaded, never runs games in background) */}
      {aviatorGameOpen && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[75] flex flex-col items-center justify-center gap-3 bg-slate-950/80 text-white">
              <div className="w-10 h-10 rounded-full border-4 border-emerald-400/30 border-t-emerald-400 animate-spin" />
              <p className="text-sm font-bold">Đang mở Giải trí cùng Nguyên...</p>
            </div>
          }
        >
          <GameArcadeHub
            hsk3LessonsMap={hsk3AllLessonsMap}
            hsk4LessonsMap={hsk4AllLessonsMap}
            wrongWords={sortedWrongWords}
            speechRate={readingSettings.speechRate}
            isDark={isDark}
            isAdmin={isAdmin}
            coinWallet={coinWallet}
            onUnlockSkin={handleUnlockSkin}
            onEquipSkin={handleEquipSkin}
            onRecordGameWrongWord={handleRecordGameWrongWord}
            onAwardGameCoins={handleAwardGameCoins}
            onPushWrongWordsToSrs={handlePushGameWrongWordsToSrs}
            onOpenRoleplay={() => setIsRoleplayOpen(true)}
            onClose={() => {
              setAviatorGameOpen(false);
              if (isAdmin || activeProfile) {
                setCloudMutationEpoch((prev) => prev + 1);
              }
            }}
          />
        </Suspense>
      )}

      {/* Global Search Modal (#3 — Ctrl+K or 🔍 navbar trigger) */}
      <GlobalSearchModal
        isOpen={globalSearchOpen}
        onClose={() => setGlobalSearchOpen(false)}
        hsk3Lessons={hsk3AllLessonsMap}
        hsk4Lessons={hsk4AllLessonsMap}
        speechRate={readingSettings.speechRate}
        onSelectResult={handleJumpToSearchResult}
      />

      {/* Quick Drill 5-Minute Sprint Modal (#6 — 10-question daily sprint) */}
      <QuickDrillModal
        isOpen={quickDrillOpen}
        onClose={() => setQuickDrillOpen(false)}
        hsk3Lessons={hsk3AllLessonsMap}
        hsk4Lessons={hsk4AllLessonsMap}
        srsDueCards={isAdmin ? adminSrsSummary?.dueCards : undefined}
        wrongWords={sortedWrongWords}
        completedHsk3={completedHsk3Ids}
        completedHsk4={completedHsk4Ids}
        speechRate={readingSettings.speechRate}
        onCompleteSession={handleCompleteQuickDrill}
      />

      {/* Study Notebook Export Modal (#10 — A4 Print/PDF & Anki/Quizlet CSV) */}
      <StudyNotebookExportModal
        open={studyNotebookExportOpen}
        isDark={isDark}
        isAdmin={isAdmin}
        currentCurriculum={curriculum}
        currentLessonId={currentLessonId}
        adminVaultNotes={adminVaultNotes}
        wrongWords={sortedWrongWords}
        hsk3Lessons={hsk3AllLessonsMap}
        hsk4Lessons={hsk4AllLessonsMap}
        preset={studyNotebookExportPreset}
        onClose={() => setStudyNotebookExportOpen(false)}
      />

      {/* Floating Coin Reward Toast (+XX 🪙) */}
      {coinToast && (
        <div
          key={coinToast.id}
          data-testid="coin-reward-toast"
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-[95] pointer-events-none flex items-center gap-2 rounded-2xl px-3.5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white border border-amber-300/70 shadow-xl shadow-amber-900/30 animate-bounce"
        >
          <span className="text-base font-black tabular-nums whitespace-nowrap">
            +{coinToast.amount} 🪙
          </span>
          <span className="text-xs font-bold text-amber-50 whitespace-nowrap">
            {coinToast.label}
          </span>
        </div>
      )}

      {/* Subtle Offline Status Indicator Badge (visible only when offline) */}
      <OfflineStatusBadge />
    </div>
    </MotionConfig>
  );
}
