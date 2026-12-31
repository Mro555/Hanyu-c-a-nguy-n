import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Lightbulb,
  Lock,
  Map as MapIcon,
  MessageCircle,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Type,
  Unlock,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import {
  CORE_NPCS,
  EXPANDED_NPCS,
  LOCATION_BY_ID,
  NPC_BY_ID,
  ROLEPLAY_LOCATIONS,
} from '../data/roleplayCharactersAndLocations';
import { ALL_ROLEPLAY_SCENARIOS } from '../data/roleplayScenarios';
import {
  AMBIENT_GREETINGS,
  EDGE_PORTAL_LEFT_X,
  EDGE_PORTAL_RIGHT_X,
  INTERACTION_RADIUS_PCT,
  clampPlayerX,
  countPlayableScenariosAtLocation,
  findNearestNpcInRange,
  getEffectiveSceneNpcs,
  getInitialLocationForLevel,
  getScenariosForNpcAtLocation,
  getSceneWorldNode,
} from '../data/roleplayWorldConfig';
import {
  DialogueChoice,
  NpcCharacter,
  NpcExpression,
  RoleplayDifficulty,
  RoleplayLevel,
  RoleplayProgress,
  RoleplayScenario,
} from '../types/roleplayGame';
import {
  DIFFICULTY_META,
  HARD_HINT_EXP_PENALTY,
  ScenarioCompletionSummary,
  calculateTurnExp,
  canUnlockExpandedNpc,
  canUnlockScenario,
  completeRoleplayScenario,
  getCoreNpcProgress,
  isExpandedGroupEligible,
  isNpcUnlocked,
  isScenarioUnlocked,
  loadRoleplayProgress,
  saveRoleplayProgress,
  shuffleChoices,
  unlockExpandedNpc,
  unlockScenarioWithExp,
} from '../utils/roleplayEngine';
import {
  ROLEPLAY_FONT_SCALES,
  RoleplayDisplayPrefs,
  RoleplayFontSize,
  RoleplayWordToken,
  loadRoleplayDisplayPrefs,
  resolveShowPinyin,
  resolveShowVi,
  saveRoleplayDisplayPrefs,
  tokenizeRoleplayChinese,
} from '../utils/roleplayDialogueTools';
import { speakChinese, stopSpeaking } from '../utils/speech';
import { playGameSfx } from '../utils/gameAudio';
import { CharacterSticker } from './roleplay/CharacterSticker';
import { SceneBackground } from './roleplay/SceneBackground';
import {
  ActiveLookupPayload,
  InteractiveChineseText,
  WordLookupPopover,
} from './roleplay/RoleplayWordLookup';

export interface RoleplayGameProps {
  speechRate: number;
  isDark?: boolean;
  onBackToArcade: () => void;
  onProgressUpdated?: (progress: RoleplayProgress) => void;
}

type WorldMode = 'explore' | 'scenario_picker' | 'dialogue' | 'ambient' | 'result';
type DrawerType = 'none' | 'map' | 'roster';

interface ActiveDialogueState {
  scenario: RoleplayScenario;
  difficulty: RoleplayDifficulty;
  turnIndex: number;
  shuffledChoicesByTurn: DialogueChoice[][];
  wrongChoiceIdsOnTurn: string[];
  correctChoiceOnTurn: DialogueChoice | null;
  npcExpression: NpcExpression;
  playerExpression: NpcExpression;
  activeFeedback: {
    type: 'wrong' | 'correct';
    npcReplyZh: string;
    npcReplyPinyin: string;
    npcReplyVi: string;
    feedbackVi: string;
    earnedExp?: number;
  } | null;
  showMediumTranslation: boolean;
  usedHardHintOnTurn: boolean;
  turnExpTotal: number;
  totalWrongAttempts: number;
  hintsUsedCount: number;
  expressionPulseKey: number;
}

const CHOICE_LETTERS = ['A', 'B', 'C'] as const;
const WALK_SPEED_PCT_PER_SEC = 34;

export function RoleplayGame({
  speechRate,
  onBackToArcade,
  onProgressUpdated,
}: RoleplayGameProps) {
  const [progress, setProgress] = useState<RoleplayProgress>(() =>
    loadRoleplayProgress()
  );
  const [selectedLevel, setSelectedLevel] = useState<RoleplayLevel>('HSK3');
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<RoleplayDifficulty>('easy');

  // 2D World Exploration state
  const [mode, setMode] = useState<WorldMode>('explore');
  const [activeDrawer, setActiveDrawer] = useState<DrawerType>('none');
  const [currentLocationId, setCurrentLocationId] = useState<string>(() =>
    getInitialLocationForLevel('HSK3')
  );
  const [playerX, setPlayerX] = useState<number>(
    () => getSceneWorldNode(getInitialLocationForLevel('HSK3')).defaultPlayerX
  );
  const [playerFacing, setPlayerFacing] = useState<'left' | 'right'>('right');
  const [isWalking, setIsWalking] = useState<boolean>(false);
  const [isSceneFading, setIsSceneFading] = useState<boolean>(false);

  // Dialogue / Ambient / Picker / Result state
  const [pickerState, setPickerState] = useState<{
    npc: NpcCharacter;
    scenarios: RoleplayScenario[];
  } | null>(null);
  const [ambientNpc, setAmbientNpc] = useState<NpcCharacter | null>(null);
  const [dialogue, setDialogue] = useState<ActiveDialogueState | null>(null);
  const [resultState, setResultState] = useState<{
    scenario: RoleplayScenario;
    summary: ScenarioCompletionSummary;
    difficultyPlayed: RoleplayDifficulty;
  } | null>(null);

  // Typewriter & floating EXP feedback
  const [typedCount, setTypedCount] = useState<number>(0);
  const [expPopup, setExpPopup] = useState<{ id: number; amount: number } | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Dialogue Display Preferences (persisted to localStorage) & Word Lookup Popover
  const [displayPrefs, setDisplayPrefs] = useState<RoleplayDisplayPrefs>(() =>
    loadRoleplayDisplayPrefs()
  );
  const [lookupMode, setLookupMode] = useState<boolean>(false);
  const [activeLookup, setActiveLookup] = useState<ActiveLookupPayload | null>(
    null
  );

  // Compact viewport detection for responsive sticker sizing
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  // Refs for smooth 60fps exploration movement loop
  const playerXRef = useRef<number>(playerX);
  const heldDirRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });
  const walkTargetXRef = useRef<number | null>(null);
  const pendingInteractNpcIdRef = useRef<string | null>(null);
  const sceneStageRef = useRef<HTMLDivElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const expTimerRef = useRef<number | null>(null);

  useEffect(() => {
    playerXRef.current = playerX;
  }, [playerX]);

  useEffect(() => {
    const onResize = () => setIsCompactViewport(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Lock background page scroll cleanly while RoleplayGame is open
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      stopSpeaking();
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (expTimerRef.current) window.clearTimeout(expTimerRef.current);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  const triggerExpPopup = useCallback((amount: number) => {
    if (amount <= 0) return;
    setExpPopup({ id: Date.now(), amount });
    if (expTimerRef.current) window.clearTimeout(expTimerRef.current);
    expTimerRef.current = window.setTimeout(() => {
      setExpPopup(null);
    }, 1550);
  }, []);

  const persistProgress = useCallback(
    (next: RoleplayProgress) => {
      const saved = saveRoleplayProgress(next);
      setProgress(saved);
      onProgressUpdated?.(saved);
    },
    [onProgressUpdated]
  );

  const speakZh = useCallback(
    (text: string) => {
      if (!text) return;
      stopSpeaking();
      speakChinese(text, speechRate);
    },
    [speechRate]
  );

  // Display preference handlers (persisted in nguyen_hsk_roleplay_prefs_v1)
  const handleChangeFontSize = useCallback((size: RoleplayFontSize) => {
    setDisplayPrefs((prev) =>
      saveRoleplayDisplayPrefs({
        ...prev,
        fontSize: size,
      })
    );
  }, []);

  const handleTogglePinyin = useCallback((difficulty: RoleplayDifficulty) => {
    setDisplayPrefs((prev) => {
      const nextVal = !resolveShowPinyin(prev, difficulty);
      const updated = saveRoleplayDisplayPrefs({
        ...prev,
        showPinyinByDifficulty: {
          ...prev.showPinyinByDifficulty,
          [difficulty]: nextVal,
        },
      });
      if (difficulty === 'hard' && nextVal) {
        setDialogue((curr) =>
          curr && curr.difficulty === 'hard' && !curr.usedHardHintOnTurn
            ? {
                ...curr,
                usedHardHintOnTurn: true,
                hintsUsedCount: curr.hintsUsedCount + 1,
              }
            : curr
        );
      }
      return updated;
    });
  }, []);

  const handleToggleVi = useCallback((difficulty: RoleplayDifficulty) => {
    setDisplayPrefs((prev) => {
      const nextVal = !resolveShowVi(prev, difficulty);
      const updated = saveRoleplayDisplayPrefs({
        ...prev,
        showViByDifficulty: {
          ...prev.showViByDifficulty,
          [difficulty]: nextVal,
        },
      });
      if (difficulty === 'hard' && nextVal) {
        setDialogue((curr) =>
          curr && curr.difficulty === 'hard' && !curr.usedHardHintOnTurn
            ? {
                ...curr,
                usedHardHintOnTurn: true,
                hintsUsedCount: curr.hintsUsedCount + 1,
              }
            : curr
        );
      }
      return updated;
    });
  }, []);

  const handleInspectChoiceWords = useCallback(
    (choice: DialogueChoice, letter: string) => {
      const tokens = tokenizeRoleplayChinese(
        choice.textZh,
        dialogue?.scenario.targetVocab
      );
      const firstMeaningful =
        tokens.find((t) => t.isChinese && t.entry) ??
        tokens.find((t) => t.isChinese);
      if (!firstMeaningful) return;
      setActiveLookup({
        word: firstMeaningful.entry?.hanzi ?? firstMeaningful.text,
        entry: firstMeaningful.entry,
        contextSentenceZh: choice.textZh,
        contextSentenceVi: choice.meaningVi,
        breakdownTokens: tokens,
        choiceLabel: letter,
      });
    },
    [dialogue?.scenario.targetVocab]
  );

  const handleSelectBreakdownToken = useCallback((token: RoleplayWordToken) => {
    setActiveLookup((prev) =>
      prev
        ? {
            ...prev,
            word: token.entry?.hanzi ?? token.text,
            entry: token.entry,
          }
        : prev
    );
  }, []);

  const coreProgress = useMemo(() => getCoreNpcProgress(progress), [progress]);
  const expandedEligible = useMemo(
    () => isExpandedGroupEligible(progress),
    [progress]
  );

  const sceneNode = useMemo(
    () => getSceneWorldNode(currentLocationId),
    [currentLocationId]
  );
  const effectiveSceneNpcs = useMemo(
    () =>
      getEffectiveSceneNpcs(
        currentLocationId,
        ALL_ROLEPLAY_SCENARIOS,
        selectedLevel
      ),
    [currentLocationId, selectedLevel]
  );
  const currentLocation =
    LOCATION_BY_ID[currentLocationId] ?? ROLEPLAY_LOCATIONS[0];
  const prevLocation = LOCATION_BY_ID[sceneNode.prevLocationId];
  const nextLocation = LOCATION_BY_ID[sceneNode.nextLocationId];

  const nearestNpcPlacement = useMemo(
    () =>
      findNearestNpcInRange(
        playerX,
        effectiveSceneNpcs,
        INTERACTION_RADIUS_PCT
      ),
    [effectiveSceneNpcs, playerX]
  );
  const nearestNpc = nearestNpcPlacement
    ? NPC_BY_ID[nearestNpcPlacement.npcId] ?? null
    : null;

  const isNearLeftEdge = playerX <= EDGE_PORTAL_LEFT_X;
  const isNearRightEdge = playerX >= EDGE_PORTAL_RIGHT_X;

  // Fade-to-black scene travel
  const travelToLocation = useCallback(
    (targetLocationId: string, spawnX?: number) => {
      const targetNode = getSceneWorldNode(targetLocationId);
      stopSpeaking();
      walkTargetXRef.current = null;
      pendingInteractNpcIdRef.current = null;
      heldDirRef.current = { left: false, right: false };
      setIsWalking(false);
      setActiveDrawer('none');
      setMode('explore');
      setDialogue(null);
      setAmbientNpc(null);
      setPickerState(null);
      setResultState(null);

      setIsSceneFading(true);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = window.setTimeout(() => {
        setCurrentLocationId(targetNode.locationId);
        const nextX = clampPlayerX(spawnX ?? targetNode.defaultPlayerX);
        playerXRef.current = nextX;
        setPlayerX(nextX);
        setPlayerFacing(nextX > 50 ? 'left' : 'right');
        setIsSceneFading(false);
      }, 190);
    },
    []
  );

  // Switch HSK level smoothly
  const handleSelectLevel = useCallback(
    (lvl: RoleplayLevel) => {
      setSelectedLevel(lvl);
      if (mode === 'explore') {
        const countHere = countPlayableScenariosAtLocation(
          ALL_ROLEPLAY_SCENARIOS,
          currentLocationId,
          lvl
        );
        if (countHere === 0) {
          const bestLoc = getInitialLocationForLevel(lvl);
          if (bestLoc !== currentLocationId) {
            travelToLocation(bestLoc);
          }
        }
      }
    },
    [currentLocationId, mode, travelToLocation]
  );

  // Start a specific full scenario
  const startScenario = useCallback(
    (scenario: RoleplayScenario, diffOverride?: RoleplayDifficulty) => {
      const npc = NPC_BY_ID[scenario.npcId];
      if (npc && !isNpcUnlocked(progress, npc)) {
        showToast(
          expandedEligible
            ? `Mở khóa ${npc.nameVi} bằng ${npc.unlockExpCost} EXP Tự tin trước nhé!`
            : `Cần hoàn thành đủ 8/8 nhân vật gốc trước khi mở khóa ${npc.nameVi}.`
        );
        return;
      }
      if (!isScenarioUnlocked(progress, scenario, npc)) {
        showToast(
          `Kịch bản này cần mở khóa bằng ${scenario.unlockExpCost} EXP Tự tin.`
        );
        return;
      }
      const difficulty = diffOverride ?? selectedDifficulty;
      const shuffledChoicesByTurn = scenario.turns.map((turn) =>
        shuffleChoices(turn.choices)
      );

      walkTargetXRef.current = null;
      pendingInteractNpcIdRef.current = null;
      heldDirRef.current = { left: false, right: false };
      setIsWalking(false);
      setActiveDrawer('none');
      setPickerState(null);
      setAmbientNpc(null);
      setResultState(null);
      setDialogue({
        scenario,
        difficulty,
        turnIndex: 0,
        shuffledChoicesByTurn,
        wrongChoiceIdsOnTurn: [],
        correctChoiceOnTurn: null,
        npcExpression: 'neutral',
        playerExpression: 'neutral',
        activeFeedback: null,
        showMediumTranslation: false,
        usedHardHintOnTurn: false,
        turnExpTotal: 0,
        totalWrongAttempts: 0,
        hintsUsedCount: 0,
        expressionPulseKey: 1,
      });
      setMode('dialogue');
      if (scenario.turns[0]) {
        speakZh(scenario.turns[0].npcLineZh);
      }
    },
    [expandedEligible, progress, selectedDifficulty, showToast, speakZh]
  );

  // Unlock an expanded NPC with EXP (only allowed after 8/8 core NPCs)
  const handleUnlockNpc = useCallback(
    (npc: NpcCharacter) => {
      const check = canUnlockExpandedNpc(progress, npc);
      if (!check.ok) {
        if (check.reason === 'need_all_core_npcs') {
          showToast(
            `Cần hoàn thành đủ 8/8 nhân vật gốc (còn thiếu ${check.missingCoreCount} người).`
          );
        } else if (check.reason === 'insufficient_exp') {
          showToast(
            `Cần thêm ${check.missingExp} EXP Tự tin để mở khóa ${npc.nameVi}.`
          );
        }
        return;
      }
      const res = unlockExpandedNpc(progress, npc);
      if (res.ok) {
        persistProgress(res.progress);
        playGameSfx('win');
        showToast(`🎉 Đã mở khóa nhân vật ${npc.nameVi} (${npc.nameZh})!`);
      }
    },
    [persistProgress, progress, showToast]
  );

  const handleUnlockScenario = useCallback(
    (scenario: RoleplayScenario) => {
      const res = unlockScenarioWithExp(progress, scenario);
      if (!res.ok) {
        const check = canUnlockScenario(progress, scenario);
        if (check.reason === 'insufficient_exp') {
          showToast(
            `Cần thêm ${check.missingExp} EXP Tự tin để mở khóa kịch bản này.`
          );
        }
        return;
      }
      persistProgress(res.progress);
      playGameSfx('win');
      showToast(`🔓 Đã mở khóa "${scenario.titleVi}"!`);
    },
    [persistProgress, progress, showToast]
  );

  // Interact with a specific NPC in the current 2D scene
  const interactWithNpc = useCallback(
    (npcId: string) => {
      const npc = NPC_BY_ID[npcId];
      if (!npc) return;

      // Locked expanded NPC check
      if (!isNpcUnlocked(progress, npc)) {
        if (expandedEligible) {
          handleUnlockNpc(npc);
        } else {
          showToast(
            `🔒 ${npc.nameVi} đang khóa — hoàn thành đủ 8/8 nhân vật gốc (${coreProgress.completedCount}/8) để mở khóa bằng ${npc.unlockExpCost} EXP!`
          );
        }
        return;
      }

      const matching = getScenariosForNpcAtLocation(
        ALL_ROLEPLAY_SCENARIOS,
        npc.id,
        currentLocationId,
        selectedLevel
      );

      if (matching.length === 1) {
        const only = matching[0];
        if (isScenarioUnlocked(progress, only, npc)) {
          startScenario(only);
        } else {
          setPickerState({ npc, scenarios: matching });
          setMode('scenario_picker');
        }
        return;
      }

      if (matching.length > 1) {
        setPickerState({ npc, scenarios: matching });
        setMode('scenario_picker');
        return;
      }

      // No full scenario for this NPC at this location+level yet -> authentic Ambient Greeting!
      walkTargetXRef.current = null;
      pendingInteractNpcIdRef.current = null;
      heldDirRef.current = { left: false, right: false };
      setIsWalking(false);
      setAmbientNpc(npc);
      setMode('ambient');
      const greeting = AMBIENT_GREETINGS[npc.id];
      if (greeting) {
        speakZh(greeting.lineZh);
      }
    },
    [
      coreProgress.completedCount,
      currentLocationId,
      expandedEligible,
      handleUnlockNpc,
      progress,
      selectedLevel,
      showToast,
      speakZh,
      startScenario,
    ]
  );

  // Active text for Typewriter reveal in dialogue & ambient modes
  const activeTypewriterText = useMemo(() => {
    if (mode === 'ambient' && ambientNpc) {
      return AMBIENT_GREETINGS[ambientNpc.id]?.lineZh ?? '';
    }
    if (mode === 'dialogue' && dialogue) {
      if (dialogue.activeFeedback) {
        return dialogue.activeFeedback.npcReplyZh;
      }
      return dialogue.scenario.turns[dialogue.turnIndex]?.npcLineZh ?? '';
    }
    return '';
  }, [ambientNpc, dialogue, mode]);

  useEffect(() => {
    if (!activeTypewriterText) {
      setTypedCount(0);
      return;
    }
    setTypedCount(0);
    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      setTypedCount(current);
      if (current >= activeTypewriterText.length) {
        window.clearInterval(timer);
      }
    }, 24);
    return () => window.clearInterval(timer);
  }, [activeTypewriterText]);

  const revealAllTextNow = useCallback(() => {
    if (activeTypewriterText && typedCount < activeTypewriterText.length) {
      setTypedCount(activeTypewriterText.length);
    }
  }, [activeTypewriterText, typedCount]);

  // 60fps Exploration Movement Loop (keyboard + touch hold + click-to-walk)
  useEffect(() => {
    if (mode !== 'explore' || activeDrawer !== 'none' || isSceneFading) {
      setIsWalking(false);
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let dir = 0;
      if (heldDirRef.current.left && !heldDirRef.current.right) {
        dir = -1;
        walkTargetXRef.current = null;
        pendingInteractNpcIdRef.current = null;
      } else if (heldDirRef.current.right && !heldDirRef.current.left) {
        dir = 1;
        walkTargetXRef.current = null;
        pendingInteractNpcIdRef.current = null;
      } else if (walkTargetXRef.current !== null) {
        const diff = walkTargetXRef.current - playerXRef.current;
        if (Math.abs(diff) <= 0.9) {
          const snapped = clampPlayerX(walkTargetXRef.current);
          playerXRef.current = snapped;
          setPlayerX(snapped);
          walkTargetXRef.current = null;
          setIsWalking(false);
          if (pendingInteractNpcIdRef.current) {
            const targetNpc = pendingInteractNpcIdRef.current;
            pendingInteractNpcIdRef.current = null;
            interactWithNpc(targetNpc);
          }
        } else {
          dir = diff > 0 ? 1 : -1;
        }
      }

      if (dir !== 0) {
        const nextX = clampPlayerX(
          playerXRef.current + dir * WALK_SPEED_PCT_PER_SEC * dt
        );
        if (Math.abs(nextX - playerXRef.current) > 0.01) {
          playerXRef.current = nextX;
          setPlayerX(nextX);
          setPlayerFacing(dir > 0 ? 'right' : 'left');
          setIsWalking(true);
        } else {
          setIsWalking(false);
          walkTargetXRef.current = null;
        }
      } else if (walkTargetXRef.current === null) {
        setIsWalking(false);
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeDrawer, interactWithNpc, isSceneFading, mode]);

  // Keyboard controls for 2D Exploration & Quick Close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeLookup) {
          setActiveLookup(null);
          return;
        }
        if (activeDrawer !== 'none') {
          setActiveDrawer('none');
          return;
        }
        if (mode !== 'explore') {
          stopSpeaking();
          setMode('explore');
          setDialogue(null);
          setAmbientNpc(null);
          setPickerState(null);
          setResultState(null);
          setActiveLookup(null);
          return;
        }
      }

      if (mode !== 'explore' || activeDrawer !== 'none' || isSceneFading) return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        heldDirRef.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        heldDirRef.current.right = true;
      } else if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') {
        if (nearestNpc) {
          e.preventDefault();
          interactWithNpc(nearestNpc.id);
        } else if (isNearLeftEdge && prevLocation) {
          e.preventDefault();
          travelToLocation(prevLocation.id, 84);
        } else if (isNearRightEdge && nextLocation) {
          e.preventDefault();
          travelToLocation(nextLocation.id, 16);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        heldDirRef.current.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        heldDirRef.current.right = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    activeDrawer,
    activeLookup,
    interactWithNpc,
    isNearLeftEdge,
    isNearRightEdge,
    isSceneFading,
    mode,
    nearestNpc,
    nextLocation,
    prevLocation,
    travelToLocation,
  ]);

  // Click/Tap anywhere on the 2D ground to walk Nguyên there
  const handleStagePointerDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (mode !== 'explore' || activeDrawer !== 'none' || isSceneFading) return;
      const rect = sceneStageRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      pendingInteractNpcIdRef.current = null;
      walkTargetXRef.current = clampPlayerX(pct);
    },
    [activeDrawer, isSceneFading, mode]
  );

  // Click/Tap directly on an NPC sprite -> walk close and interact automatically
  const handleNpcSpriteClick = useCallback(
    (e: React.MouseEvent, npcId: string, npcXPct: number) => {
      e.stopPropagation();
      if (mode !== 'explore' || activeDrawer !== 'none' || isSceneFading) return;
      const dist = Math.abs(playerXRef.current - npcXPct);
      if (dist <= INTERACTION_RADIUS_PCT + 2) {
        interactWithNpc(npcId);
      } else {
        const stopOffset = playerXRef.current < npcXPct ? -9 : 9;
        pendingInteractNpcIdRef.current = npcId;
        walkTargetXRef.current = clampPlayerX(npcXPct + stopOffset);
      }
    },
    [activeDrawer, interactWithNpc, isSceneFading, mode]
  );

  // Handle selecting an RPG dialogue choice
  const handleSelectChoice = useCallback(
    (choice: DialogueChoice) => {
      if (!dialogue || dialogue.correctChoiceOnTurn) return;
      if (dialogue.wrongChoiceIdsOnTurn.includes(choice.id)) return;

      if (choice.isCorrect) {
        const hadWrong = dialogue.wrongChoiceIdsOnTurn.length > 0;
        const hardAssistActive =
          dialogue.difficulty === 'hard' &&
          (dialogue.usedHardHintOnTurn ||
            resolveShowPinyin(displayPrefs, 'hard') ||
            resolveShowVi(displayPrefs, 'hard'));
        const earnedTurnExp = calculateTurnExp(
          dialogue.scenario.level,
          hadWrong,
          hardAssistActive
        );
        playGameSfx('correct');
        triggerExpPopup(earnedTurnExp);
        speakZh(choice.npcReplyZh);

        setDialogue((prev) =>
          prev
            ? {
                ...prev,
                correctChoiceOnTurn: choice,
                npcExpression: choice.npcExpression,
                playerExpression: 'happy',
                turnExpTotal: prev.turnExpTotal + earnedTurnExp,
                expressionPulseKey: prev.expressionPulseKey + 1,
                activeFeedback: {
                  type: 'correct',
                  npcReplyZh: choice.npcReplyZh,
                  npcReplyPinyin: choice.npcReplyPinyin,
                  npcReplyVi: choice.npcReplyVi,
                  feedbackVi: choice.feedbackVi,
                  earnedExp: earnedTurnExp,
                },
              }
            : prev
        );
      } else {
        playGameSfx('wrong');
        speakZh(choice.npcReplyZh);

        setDialogue((prev) =>
          prev
            ? {
                ...prev,
                wrongChoiceIdsOnTurn: [...prev.wrongChoiceIdsOnTurn, choice.id],
                totalWrongAttempts: prev.totalWrongAttempts + 1,
                npcExpression: choice.npcExpression,
                playerExpression: 'confused',
                expressionPulseKey: prev.expressionPulseKey + 1,
                activeFeedback: {
                  type: 'wrong',
                  npcReplyZh: choice.npcReplyZh,
                  npcReplyPinyin: choice.npcReplyPinyin,
                  npcReplyVi: choice.npcReplyVi,
                  feedbackVi: choice.feedbackVi,
                },
              }
            : prev
        );
      }
    },
    [dialogue, displayPrefs, speakZh, triggerExpPopup]
  );

  // Advance to next dialogue turn or complete scenario
  const handleAdvanceTurn = useCallback(() => {
    if (!dialogue || !dialogue.correctChoiceOnTurn) return;
    const isLastTurn = dialogue.turnIndex >= dialogue.scenario.turns.length - 1;

    if (!isLastTurn) {
      const nextTurnIndex = dialogue.turnIndex + 1;
      const nextTurn = dialogue.scenario.turns[nextTurnIndex];
      setDialogue((prev) =>
        prev
          ? {
              ...prev,
              turnIndex: nextTurnIndex,
              wrongChoiceIdsOnTurn: [],
              correctChoiceOnTurn: null,
              npcExpression: 'neutral',
              playerExpression: 'neutral',
              activeFeedback: null,
              showMediumTranslation: false,
              usedHardHintOnTurn: false,
              expressionPulseKey: prev.expressionPulseKey + 1,
            }
          : prev
      );
      if (nextTurn) {
        speakZh(nextTurn.npcLineZh);
      }
      return;
    }

    // Complete scenario & persist EXP + Core NPC progress
    const { nextProgress, summary } = completeRoleplayScenario(
      progress,
      dialogue.scenario,
      {
        difficultyPlayed: dialogue.difficulty,
        turnExpTotal: dialogue.turnExpTotal,
        totalWrongAttempts: dialogue.totalWrongAttempts,
        hintsUsedCount: dialogue.hintsUsedCount,
      }
    );
    persistProgress(nextProgress);
    playGameSfx('win');
    stopSpeaking();
    setResultState({
      scenario: dialogue.scenario,
      summary,
      difficultyPlayed: dialogue.difficulty,
    });
    setDialogue(null);
    setMode('result');
  }, [dialogue, persistProgress, progress, speakZh]);

  const activeDialogueNpc = dialogue
    ? NPC_BY_ID[dialogue.scenario.npcId] ?? null
    : null;
  const activeTurn = dialogue
    ? dialogue.scenario.turns[dialogue.turnIndex] ?? null
    : null;
  const activeTurnChoices = dialogue
    ? dialogue.shuffledChoicesByTurn[dialogue.turnIndex] ?? []
    : [];

  // Unified Display Preferences (Font Size + Pinyin + Vietnamese) synced with difficulty
  const activeDifficultyForPrefs: RoleplayDifficulty =
    dialogue?.difficulty ?? selectedDifficulty;
  const fontScale = ROLEPLAY_FONT_SCALES[displayPrefs.fontSize];
  const showPinyinInDialogue = resolveShowPinyin(
    displayPrefs,
    activeDifficultyForPrefs
  );
  const showViInDialogue = resolveShowVi(displayPrefs, activeDifficultyForPrefs);
  const isViewingHardHint =
    dialogue?.difficulty === 'hard' &&
    (dialogue.usedHardHintOnTurn || showPinyinInDialogue || showViInDialogue);

  const spriteSize = isCompactViewport ? 94 : 132;
  const portraitSize = isCompactViewport ? 100 : 148;

  // Compact 3-option Display Toolbar reused cleanly in Dialogue & Ambient modes
  const renderDisplayToolbar = (
    diffForToolbar: RoleplayDifficulty,
    showLookupToggle: boolean
  ) => (
    <div
      data-testid="rp-display-toolbar"
      onClick={(e) => e.stopPropagation()}
      className="flex flex-wrap items-center gap-1.5"
    >
      {/* 1. Font Size: Nhỏ | Vừa | To */}
      <div
        role="group"
        aria-label="Cỡ chữ hội thoại"
        className="flex items-center p-0.5 rounded-xl border border-white/15"
        style={{ backgroundColor: 'rgba(15, 23, 42, 0.85)' }}
      >
        <Type className="w-3 h-3 text-slate-400 mx-1.5 shrink-0 hidden sm:block" />
        {(['small', 'medium', 'large'] as RoleplayFontSize[]).map((sz) => (
          <button
            key={sz}
            type="button"
            data-testid={`rp-font-${sz}`}
            aria-pressed={displayPrefs.fontSize === sz}
            onClick={() => handleChangeFontSize(sz)}
            className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold transition-colors ${
              displayPrefs.fontSize === sz
                ? 'bg-amber-400 text-slate-950 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {ROLEPLAY_FONT_SCALES[sz].labelVi}
          </button>
        ))}
      </div>

      {/* 2. Pinyin: Bật / Tắt */}
      <button
        type="button"
        data-testid="rp-toggle-pinyin"
        aria-pressed={showPinyinInDialogue}
        onClick={() => handleTogglePinyin(diffForToolbar)}
        className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border transition-colors flex items-center gap-1 ${
          showPinyinInDialogue
            ? 'bg-amber-400/20 border-amber-300/50 text-amber-200'
            : 'bg-slate-900/80 border-white/15 text-slate-400 hover:text-slate-200'
        }`}
      >
        <span>Pinyin: {showPinyinInDialogue ? 'Bật' : 'Tắt'}</span>
      </button>

      {/* 3. Dịch: Bật / Tắt */}
      <button
        type="button"
        data-testid="rp-toggle-vi"
        aria-pressed={showViInDialogue}
        onClick={() => handleToggleVi(diffForToolbar)}
        className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border transition-colors flex items-center gap-1 ${
          showViInDialogue
            ? 'bg-sky-500/20 border-sky-300/50 text-sky-200'
            : 'bg-slate-900/80 border-white/15 text-slate-400 hover:text-slate-200'
        }`}
      >
        {showViInDialogue ? (
          <Eye className="w-3 h-3 shrink-0" />
        ) : (
          <EyeOff className="w-3 h-3 shrink-0" />
        )}
        <span>Dịch: {showViInDialogue ? 'Bật' : 'Tắt'}</span>
      </button>

      {/* Optional Word Lookup Mode toggle for direct word clicks on Choices A/B/C */}
      {showLookupToggle && (
        <button
          type="button"
          data-testid="rp-toggle-lookup-mode"
          aria-pressed={lookupMode}
          onClick={() => setLookupMode((prev) => !prev)}
          title="Bật để bấm trực tiếp vào từng chữ Hán trên cả 3 phương án A/B/C mà không chọn nhầm đáp án"
          className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border transition-colors flex items-center gap-1 ${
            lookupMode
              ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200'
              : 'bg-slate-900/80 border-white/15 text-slate-300 hover:text-white'
          }`}
        >
          <Search className="w-3 h-3 shrink-0" />
          <span>{lookupMode ? 'Đang tra từ' : 'Tra từ'}</span>
        </button>
      )}
    </div>
  );

  // Hard 100% opaque fullscreen Portal root — zero background bleed guaranteed
  const content = (
    <div
      data-testid="roleplay-game-overlay"
      className="text-slate-100 select-none font-sans"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 2147483647,
        backgroundColor: '#0c1021',
        opacity: 1,
        overflow: 'hidden',
        isolation: 'isolate',
      }}
    >
      {/* LAYER 1: LIVING 2D SCENE BACKGROUND */}
      <SceneBackground locationId={currentLocationId} playerX={playerX} />

      {/* LAYER 2: 2D SIDE-SCROLLING EXPLORATION STAGE */}
      <div
        ref={sceneStageRef}
        onClick={handleStagePointerDown}
        data-testid="rp-exploration-stage"
        className={`absolute inset-0 transition-opacity duration-200 ${
          mode === 'explore'
            ? 'cursor-pointer opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      >
        {/* Placed NPC Sprites in the current location */}
        {effectiveSceneNpcs.map((placement) => {
          const npc = NPC_BY_ID[placement.npcId];
          if (!npc) return null;
          const unlocked = isNpcUnlocked(progress, npc);
          const scenariosHere = getScenariosForNpcAtLocation(
            ALL_ROLEPLAY_SCENARIOS,
            npc.id,
            currentLocationId,
            selectedLevel
          );
          const unlockedScenariosHere = unlocked
            ? scenariosHere.filter((s) => isScenarioUnlocked(progress, s, npc))
            : [];
          const lowestLockedScenario = unlocked
            ? scenariosHere
                .filter((s) => !isScenarioUnlocked(progress, s, npc))
                .sort((a, b) => a.unlockExpCost - b.unlockExpCost)[0] ?? null
            : null;
          const hasPlayableScenario = unlocked && scenariosHere.length > 0;
          const hasReadyScenario = unlockedScenariosHere.length > 0;
          const hasOnlyLockedScenario =
            hasPlayableScenario && !hasReadyScenario && Boolean(lowestLockedScenario);
          const isBefriended =
            npc.group === 'core' && progress.completedCoreNpcIds.includes(npc.id);
          const isNearest =
            mode === 'explore' && nearestNpcPlacement?.npcId === npc.id;
          // NPC gently turns to face Nguyên when Nguyên walks past
          const dynamicFacing: 'left' | 'right' =
            playerX < placement.xPct ? 'left' : 'right';

          return (
            <div
              key={`${currentLocationId}-${npc.id}`}
              data-testid={`rp-npc-sprite-${npc.id}`}
              onClick={(e) => handleNpcSpriteClick(e, npc.id, placement.xPct)}
              className="absolute flex flex-col items-center cursor-pointer group"
              style={{
                left: `${placement.xPct}%`,
                bottom: isCompactViewport ? '14%' : '13%',
                transform: 'translateX(-50%)',
                zIndex: isNearest ? 24 : 18,
              }}
            >
              {/* Floating Proximity Interaction Bubble */}
              {isNearest && (
                <button
                  type="button"
                  data-testid={`rp-interact-bubble-${npc.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    interactWithNpc(npc.id);
                  }}
                  className={`mb-1.5 px-3 py-1.5 rounded-xl border-2 shadow-xl text-xs sm:text-sm font-bold whitespace-nowrap flex items-center gap-1.5 transition-transform hover:scale-105 active:scale-95 ${
                    !unlocked
                      ? 'bg-slate-900/95 border-amber-400/70 text-amber-200'
                      : hasReadyScenario
                        ? 'bg-amber-400 border-amber-100 text-slate-950'
                        : hasOnlyLockedScenario
                          ? 'bg-indigo-600 border-amber-200 text-white'
                          : 'bg-sky-950/95 border-sky-300/80 text-sky-100'
                  }`}
                >
                  {!unlocked ? (
                    expandedEligible ? (
                      <>
                        <Unlock className="w-3.5 h-3.5" />
                        Mở khóa ({npc.unlockExpCost} EXP)
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        Khóa · Cần 8/8 gốc ({coreProgress.completedCount}/8)
                      </>
                    )
                  ) : hasReadyScenario ? (
                    <>
                      <MessageCircle className="w-3.5 h-3.5" />
                      Bắt chuyện [E]
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950/15 font-extrabold">
                        {unlockedScenariosHere.length > 1
                          ? `${unlockedScenariosHere.length} kịch bản`
                          : unlockedScenariosHere[0].lessonRef}
                      </span>
                    </>
                  ) : hasOnlyLockedScenario && lowestLockedScenario ? (
                    <>
                      <Unlock className="w-3.5 h-3.5 text-amber-300" />
                      Mở bằng {lowestLockedScenario.unlockExpCost} EXP
                    </>
                  ) : (
                    <>
                      <MessageCircle className="w-3.5 h-3.5" />
                      Chào hỏi [E]
                    </>
                  )}
                </button>
              )}

              {/* Subtle Quest Indicator Dot when not in proximity */}
              {!isNearest && mode === 'explore' && hasReadyScenario && (
                <div className="mb-1 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black shadow-md animate-bounce">
                  ★ {selectedLevel}
                  {scenariosHere.length > 1 ? ` · ${scenariosHere.length}` : ''}
                </div>
              )}
              {!isNearest &&
                mode === 'explore' &&
                hasOnlyLockedScenario &&
                lowestLockedScenario && (
                  <div className="mb-1 px-2 py-0.5 rounded-full bg-indigo-600/95 border border-amber-300/60 text-amber-100 text-[10px] font-black shadow-md">
                    🔓 {lowestLockedScenario.unlockExpCost} EXP
                  </div>
                )}

              {/* Multi-expression SVG Vinyl Sticker Sprite */}
              <div className="transition-transform duration-150 group-hover:scale-105">
                <CharacterSticker
                  characterId={npc.id}
                  variant="sprite"
                  expression={
                    !unlocked
                      ? 'neutral'
                      : isNearest && hasPlayableScenario
                        ? 'happy'
                        : 'neutral'
                  }
                  facing={dynamicFacing}
                  isLocked={!unlocked}
                  size={spriteSize}
                />
              </div>

              {/* Clean Nameplate under NPC */}
              <div className="mt-0.5 px-2.5 py-0.5 rounded-full bg-slate-950/80 border border-white/20 text-[11px] sm:text-xs font-bold text-white flex items-center gap-1 shadow-md whitespace-nowrap">
                {!unlocked && <Lock className="w-3 h-3 text-amber-300" />}
                <span>{npc.nameVi}</span>
                <span className="text-amber-200/90 font-normal">· {npc.nameZh}</span>
                {isBefriended && (
                  <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                )}
              </div>
            </div>
          );
        })}

        {/* Controllable Protagonist: Nguyên */}
        <div
          data-testid="rp-player-sprite"
          className="absolute flex flex-col items-center pointer-events-none"
          style={{
            left: `${playerX}%`,
            bottom: isCompactViewport ? '12.5%' : '11.5%',
            transform: 'translateX(-50%)',
            zIndex: 22,
          }}
        >
          <CharacterSticker
            characterId="player"
            variant="sprite"
            expression="neutral"
            facing={playerFacing}
            isWalking={isWalking}
            size={Math.round(spriteSize * 1.04)}
          />
          <div className="mt-0.5 px-2.5 py-0.5 rounded-full bg-orange-600/90 border border-amber-200/70 text-[11px] font-extrabold text-white shadow-md">
            Nguyên · 小原
          </div>
        </div>

        {/* Left & Right Scene Edge Travel Portals (Explore Mode only) */}
        {mode === 'explore' && activeDrawer === 'none' && prevLocation && (
          <button
            type="button"
            data-testid="rp-portal-prev"
            onClick={(e) => {
              e.stopPropagation();
              travelToLocation(prevLocation.id, 84);
            }}
            className={`absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-30 px-2.5 py-2 rounded-xl border backdrop-blur-md transition-all flex items-center gap-1.5 text-xs font-bold shadow-lg ${
              isNearLeftEdge
                ? 'bg-amber-400 border-amber-100 text-slate-950 scale-105'
                : 'bg-slate-950/65 border-white/20 text-slate-100 hover:bg-slate-900/90'
            }`}
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">
              {prevLocation.emoji} {prevLocation.nameVi}
            </span>
          </button>
        )}

        {mode === 'explore' && activeDrawer === 'none' && nextLocation && (
          <button
            type="button"
            data-testid="rp-portal-next"
            onClick={(e) => {
              e.stopPropagation();
              travelToLocation(nextLocation.id, 16);
            }}
            className={`absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-30 px-2.5 py-2 rounded-xl border backdrop-blur-md transition-all flex items-center gap-1.5 text-xs font-bold shadow-lg ${
              isNearRightEdge
                ? 'bg-amber-400 border-amber-100 text-slate-950 scale-105'
                : 'bg-slate-950/65 border-white/20 text-slate-100 hover:bg-slate-900/90'
            }`}
          >
            <span className="hidden sm:inline">
              {nextLocation.emoji} {nextLocation.nameVi}
            </span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        )}
      </div>

      {/* LAYER 3: MINIMALIST FLOATING TOP HUD (div role="banner" — never <header>) */}
      {!(isCompactViewport && (mode === 'dialogue' || mode === 'ambient')) && (
      <div
        role="banner"
        data-testid="rp-top-hud"
        className="absolute top-0 left-0 right-0 z-40 px-2.5 sm:px-4 pt-2.5 sm:pt-3 pointer-events-none"
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Left HUD Cluster: Exit + Location + 10-Location Map */}
          <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
            <button
              type="button"
              data-testid="rp-exit-btn"
              onClick={() => {
                stopSpeaking();
                onBackToArcade();
              }}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-white/20 text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 shadow-lg backdrop-blur-md transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">Thoát</span>
            </button>

            <button
              type="button"
              data-testid="rp-open-map"
              onClick={() =>
                setActiveDrawer((d) => (d === 'map' ? 'none' : 'map'))
              }
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-amber-300/35 text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 shadow-lg backdrop-blur-md transition-colors"
            >
              <MapIcon className="w-4 h-4 text-amber-300 shrink-0" />
              <span>
                {currentLocation.emoji} {currentLocation.nameVi}
              </span>
              <span className="hidden md:inline text-amber-200/85 font-normal">
                · {currentLocation.nameZh}
              </span>
            </button>
          </div>

          {/* Right HUD Cluster: Level + Difficulty + EXP + 8/8 Core Roster */}
          <div className="flex items-center flex-wrap gap-1.5 sm:gap-2 pointer-events-auto">
            {/* HSK 3 / HSK 4 Toggle */}
            <div className="flex items-center p-0.5 rounded-xl bg-slate-950/85 border border-white/15 shadow-lg backdrop-blur-md">
              {(['HSK3', 'HSK4'] as RoleplayLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  data-testid={`rp-level-${lvl}`}
                  onClick={() => handleSelectLevel(lvl)}
                  className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-extrabold transition-colors ${
                    selectedLevel === lvl
                      ? 'bg-amber-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {lvl === 'HSK3' ? 'HSK 3' : 'HSK 4'}
                </button>
              ))}
            </div>

            {/* Difficulty Toggle */}
            <div className="flex items-center p-0.5 rounded-xl bg-slate-950/85 border border-white/15 shadow-lg backdrop-blur-md">
              {(['easy', 'medium', 'hard'] as RoleplayDifficulty[]).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  data-testid={`rp-diff-${diff}`}
                  onClick={() => {
                    setSelectedDifficulty(diff);
                    if (dialogue) {
                      setDialogue((prev) =>
                        prev ? { ...prev, difficulty: diff } : prev
                      );
                    }
                  }}
                  className={`px-2 py-1 rounded-lg text-[11px] sm:text-xs font-bold transition-colors ${
                    selectedDifficulty === diff
                      ? 'bg-indigo-500 text-white shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {DIFFICULTY_META[diff].shortVi}
                </button>
              ))}
            </div>

            {/* EXP Badge */}
            <div
              data-testid="rp-exp-badge"
              className="px-2.5 py-1.5 rounded-xl bg-slate-950/85 border border-amber-400/40 text-xs font-extrabold text-amber-300 flex items-center gap-1 shadow-lg backdrop-blur-md"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{progress.exp} EXP</span>
            </div>

            {/* 8/8 Core Roster Drawer Trigger */}
            <button
              type="button"
              data-testid="rp-open-roster"
              onClick={() =>
                setActiveDrawer((d) => (d === 'roster' ? 'none' : 'roster'))
              }
              className="px-2.5 py-1.5 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-emerald-400/40 text-xs font-extrabold text-emerald-200 flex items-center gap-1.5 shadow-lg backdrop-blur-md transition-colors"
            >
              <Users className="w-3.5 h-3.5 text-emerald-300" />
              <span>
                8 gốc: {coreProgress.completedCount}/{coreProgress.totalRequired}
              </span>
            </button>
          </div>
        </div>
      </div>
      )}

      {/* LAYER 4: BOTTOM EXPLORATION CONTROLS (Explore mode only) */}
      {mode === 'explore' && activeDrawer === 'none' && (
        <div className="absolute bottom-3 left-3 right-3 z-30 flex items-end justify-between gap-2 pointer-events-none">
          {/* Touch & Mouse Press-and-Hold Movement Arrows */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              aria-label="Đi sang trái"
              data-testid="rp-move-left"
              onPointerDown={() => {
                heldDirRef.current.left = true;
              }}
              onPointerUp={() => {
                heldDirRef.current.left = false;
              }}
              onPointerLeave={() => {
                heldDirRef.current.left = false;
              }}
              onPointerCancel={() => {
                heldDirRef.current.left = false;
              }}
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-slate-950/75 hover:bg-slate-900 active:scale-95 border border-white/25 text-white flex items-center justify-center shadow-xl backdrop-blur-md"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              aria-label="Đi sang phải"
              data-testid="rp-move-right"
              onPointerDown={() => {
                heldDirRef.current.right = true;
              }}
              onPointerUp={() => {
                heldDirRef.current.right = false;
              }}
              onPointerLeave={() => {
                heldDirRef.current.right = false;
              }}
              onPointerCancel={() => {
                heldDirRef.current.right = false;
              }}
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-slate-950/75 hover:bg-slate-900 active:scale-95 border border-white/25 text-white flex items-center justify-center shadow-xl backdrop-blur-md"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Center Control Hint Pill */}
          <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/70 border border-white/15 text-xs text-slate-200 backdrop-blur-md shadow-lg">
            <Compass className="w-3.5 h-3.5 text-amber-300" />
            <span>
              Dùng <strong>← → / A D</strong> hoặc chạm vào cảnh để di chuyển ·
              Bấm vào nhân vật hoặc <strong>[E]</strong> để nói chuyện
            </span>
          </div>

          {/* Right Quick Action Button */}
          <div className="pointer-events-auto">
            {nearestNpc ? (
              <button
                type="button"
                data-testid="rp-quick-talk-btn"
                onClick={() => interactWithNpc(nearestNpc.id)}
                className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-extrabold shadow-xl flex items-center gap-1.5 transition-transform active:scale-95"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Nói chuyện: {nearestNpc.nameVi}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveDrawer('map')}
                className="px-3.5 py-2.5 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border border-white/20 text-slate-100 text-xs sm:text-sm font-bold shadow-xl backdrop-blur-md flex items-center gap-1.5"
              >
                <MapIcon className="w-4 h-4 text-amber-300" />
                <span>10 địa điểm</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* LAYER 5A: INLINE SCENARIO PICKER (When NPC has multiple scenarios at location) */}
      {mode === 'scenario_picker' && pickerState && (
        <div className="absolute inset-0 z-50 bg-[#090d1c]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#11172f] border-2 border-amber-300/35 shadow-2xl p-5">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <CharacterSticker
                  characterId={pickerState.npc.id}
                  variant="portrait"
                  expression="happy"
                  size={68}
                />
                <div>
                  <h3 className="text-lg font-extrabold text-white">
                    {pickerState.npc.nameVi} · {pickerState.npc.nameZh}
                  </h3>
                  <p className="text-xs text-amber-200/85">
                    Chọn kịch bản hội thoại ({selectedLevel})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPickerState(null);
                  setMode('explore');
                }}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
              {pickerState.scenarios.map((sc) => {
                const unlocked = isScenarioUnlocked(progress, sc, pickerState.npc);
                const bestStars = progress.bestStarsByScenario[sc.id] ?? 0;
                return (
                  <div
                    key={sc.id}
                    className="p-3.5 rounded-2xl bg-slate-900/90 border border-white/15 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-amber-300 font-bold">
                        <span>{sc.lessonRef}</span>
                        <span>· {DIFFICULTY_META[sc.difficulty].shortVi}</span>
                        <span>· +{sc.rewardExp} EXP</span>
                        {bestStars > 0 && (
                          <span className="text-yellow-300">
                            {'★'.repeat(bestStars)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-extrabold text-white truncate mt-0.5">
                        {sc.titleVi} ({sc.titleZh})
                      </p>
                      <p className="text-xs text-slate-300 line-clamp-2 mt-0.5">
                        {sc.introVi}
                      </p>
                    </div>
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => startScenario(sc)}
                        className="shrink-0 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold"
                      >
                        Bắt đầu
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleUnlockScenario(sc)}
                        className="shrink-0 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1"
                      >
                        <Unlock className="w-3.5 h-3.5" />
                        {sc.unlockExpCost} EXP
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* LAYER 5B: CINEMATIC AMBIENT GREETING MODE (For NPCs awaiting full batch scripts) */}
      {mode === 'ambient' && ambientNpc && (
        <div
          data-testid="rp-ambient-dialogue"
          className="absolute inset-0 z-50 flex flex-col p-3 sm:p-5 pt-16 sm:pt-20 overflow-y-auto"
          style={{ backgroundColor: 'rgba(6, 10, 22, 0.42)' }}
        >
          <div className="max-w-4xl w-full mx-auto relative mt-auto pt-4 sm:pt-8">
            {/* Dual Character Portraits */}
            <div className="flex items-end justify-between px-3 sm:px-8 -mb-3 relative z-10 pointer-events-none">
              <div className="opacity-85">
                <CharacterSticker
                  characterId="player"
                  variant="portrait"
                  expression="happy"
                  size={portraitSize}
                />
              </div>
              <div className="scale-105">
                <CharacterSticker
                  characterId={ambientNpc.id}
                  variant="portrait"
                  expression={
                    AMBIENT_GREETINGS[ambientNpc.id]?.expression ?? 'happy'
                  }
                  size={portraitSize}
                />
              </div>
            </div>

            {/* Bottom Dark Translucent Glass Dialogue Box */}
            <div
              onClick={revealAllTextNow}
              className="relative z-20 rounded-3xl p-4 sm:p-5"
              style={{
                backgroundColor: 'rgba(9, 14, 28, 0.84)',
                backdropFilter: 'blur(14px)',
                WebkitBackdropFilter: 'blur(14px)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.55)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-white/12">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 text-xs sm:text-sm font-black">
                    {ambientNpc.nameVi} · {ambientNpc.nameZh}
                  </span>
                  <span className="text-xs text-amber-200/90 font-semibold">
                    {ambientNpc.roleTag}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {renderDisplayToolbar(selectedDifficulty, false)}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const g = AMBIENT_GREETINGS[ambientNpc.id];
                      if (g) speakZh(g.lineZh);
                    }}
                    className="px-2.5 py-1 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-300/40 text-sky-200 text-xs font-bold flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Nghe
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      stopSpeaking();
                      setActiveLookup(null);
                      setAmbientNpc(null);
                      setMode('explore');
                    }}
                    className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200"
                    aria-label="Đóng chào hỏi"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {AMBIENT_GREETINGS[ambientNpc.id] && (
                <div
                  className="p-3.5 rounded-2xl space-y-1.5 mb-4"
                  style={{
                    backgroundColor: 'rgba(15, 23, 42, 0.78)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                  }}
                >
                  <p
                    className={`${fontScale.hanzi} font-extrabold tracking-wide leading-snug`}
                    style={{ color: '#ffffff' }}
                  >
                    <InteractiveChineseText
                      text={AMBIENT_GREETINGS[ambientNpc.id].lineZh}
                      visibleChars={typedCount}
                      contextSentenceVi={AMBIENT_GREETINGS[ambientNpc.id].lineVi}
                      onLookupWord={setActiveLookup}
                      showCursor={
                        typedCount <
                        AMBIENT_GREETINGS[ambientNpc.id].lineZh.length
                      }
                    />
                  </p>
                  {showPinyinInDialogue && (
                    <p
                      className={`${fontScale.pinyin} font-medium`}
                      style={{ color: '#fde68a' }}
                    >
                      {AMBIENT_GREETINGS[ambientNpc.id].pinyin}
                    </p>
                  )}
                  {showViInDialogue && (
                    <p
                      className={`${fontScale.vi}`}
                      style={{ color: '#e2e8f0' }}
                    >
                      “{AMBIENT_GREETINGS[ambientNpc.id].lineVi}”
                    </p>
                  )}
                </div>
              )}

              <div
                className="p-3 rounded-2xl border border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                style={{ backgroundColor: 'rgba(15, 23, 42, 0.85)' }}
              >
                <p className="text-xs text-slate-300">
                  Kịch bản hội thoại đầy đủ cho{' '}
                  <strong className="text-amber-200">{ambientNpc.nameVi}</strong> ở{' '}
                  <strong>{currentLocation.nameVi}</strong> ({selectedLevel}) đang
                  chờ nạp ở chặng tiếp theo.
                </p>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLevel('HSK3');
                      travelToLocation('o_bep');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/40 text-amber-200 text-xs font-bold"
                  >
                    🍳 Gặp Mẹ (HSK 3)
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLevel('HSK4');
                      travelToLocation('phong_khach');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-300/40 text-indigo-200 text-xs font-bold"
                  >
                    🛋️ Gặp Bố (HSK 4)
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      stopSpeaking();
                      setActiveLookup(null);
                      setAmbientNpc(null);
                      setMode('explore');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold"
                  >
                    Tiếp tục dạo chơi
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAYER 5C: CINEMATIC RPG DIALOGUE MODE */}
      {mode === 'dialogue' && dialogue && activeDialogueNpc && activeTurn && (
        <div
          data-testid="rp-cinematic-dialogue"
          className="absolute inset-0 z-50 flex flex-col p-2.5 sm:p-5 pt-4 sm:pt-20 overflow-y-auto"
          style={{ backgroundColor: 'rgba(6, 10, 22, 0.38)' }}
        >
          <div className="max-w-4xl w-full mx-auto relative mt-auto sm:mt-auto pt-2 sm:pt-6">
            {/* Floating +EXP Popup */}
            {expPopup && (
              <div
                key={expPopup.id}
                data-testid="rp-exp-popup"
                className="rp-exp-pop absolute left-1/2 -top-6 z-40 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 font-black text-sm shadow-2xl border-2 border-amber-100 pointer-events-none"
              >
                +{expPopup.amount} EXP Tự tin ✨
              </div>
            )}

            {/* Dual Large Expressive Sticker Portraits above Dialogue Box (safely below Top HUD) */}
            <div
              data-testid="rp-dialogue-portraits"
              className="flex items-end justify-between px-2 sm:px-8 -mb-3 sm:-mb-4 relative z-10 pointer-events-none"
            >
              {/* Player Portrait (Left) */}
              <div className="flex flex-col items-center">
                <CharacterSticker
                  key={`player-${dialogue.expressionPulseKey}`}
                  characterId="player"
                  variant="portrait"
                  expression={dialogue.playerExpression}
                  size={portraitSize}
                />
              </div>

              {/* Active NPC Portrait (Right) with Expression Mood Tag */}
              <div className="flex flex-col items-center">
                <div
                  data-testid="rp-npc-expression-badge"
                  className="mb-1 px-2.5 py-0.5 rounded-full bg-slate-950/90 border border-amber-300/50 text-[11px] font-bold text-amber-200 shadow-lg"
                >
                  {activeDialogueNpc.expressions[dialogue.npcExpression].emoji}{' '}
                  {activeDialogueNpc.expressions[dialogue.npcExpression].labelVi}
                </div>
                <CharacterSticker
                  key={`npc-${dialogue.expressionPulseKey}`}
                  characterId={activeDialogueNpc.id}
                  variant="portrait"
                  expression={dialogue.npcExpression}
                  size={portraitSize}
                />
              </div>
            </div>

            {/* Bottom Dark Translucent Glass Dialogue Box */}
            <div
              data-testid="rp-dialogue-box"
              onClick={revealAllTextNow}
              className="relative z-20 rounded-3xl p-3.5 sm:p-5"
              style={{
                backgroundColor: 'rgba(9, 14, 28, 0.84)',
                backdropFilter: 'blur(14px)',
                WebkitBackdropFilter: 'blur(14px)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.55)',
              }}
            >
              {/* Dialogue Header Strip + 3 Display Options Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-white/12">
                <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
                  <span className="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 text-xs sm:text-sm font-black shadow">
                    {activeDialogueNpc.nameVi} · {activeDialogueNpc.nameZh}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-white/10 text-[11px] font-bold text-amber-200">
                    {dialogue.scenario.lessonRef}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-indigo-500/25 border border-indigo-400/35 text-[11px] font-bold text-indigo-200">
                    Lượt {dialogue.turnIndex + 1}/{dialogue.scenario.turns.length}
                  </span>
                  {isViewingHardHint && (
                    <span
                      data-testid="rp-hard-hint-active-badge"
                      className="px-2 py-0.5 rounded-lg bg-rose-500/25 border border-rose-400/45 text-[10px] font-bold text-rose-200 flex items-center gap-1"
                    >
                      <Lightbulb className="w-3 h-3" />
                      Đang xem gợi ý (-{HARD_HINT_EXP_PENALTY} EXP)
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {renderDisplayToolbar(dialogue.difficulty, true)}

                  <button
                    type="button"
                    data-testid="rp-speak-npc-line"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakZh(
                        dialogue.activeFeedback
                          ? dialogue.activeFeedback.npcReplyZh
                          : activeTurn.npcLineZh
                      );
                    }}
                    className="px-2.5 py-1 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-300/40 text-sky-200 text-xs font-bold flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Nghe
                  </button>

                  <button
                    type="button"
                    data-testid="rp-leave-dialogue"
                    onClick={(e) => {
                      e.stopPropagation();
                      stopSpeaking();
                      setActiveLookup(null);
                      setLookupMode(false);
                      setDialogue(null);
                      setMode('explore');
                    }}
                    className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200"
                    aria-label="Rời hội thoại"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Click-to-lookup & Speak Target Vocab Chips */}
              {dialogue.scenario.targetVocab.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2">
                  <span className="text-[11px] font-bold text-slate-300 shrink-0">
                    Từ trọng tâm:
                  </span>
                  {dialogue.scenario.targetVocab.map((v) => (
                    <button
                      key={v.hanzi}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakZh(v.hanzi);
                        setActiveLookup({
                          word: v.hanzi,
                          entry: {
                            hanzi: v.hanzi,
                            pinyin: v.pinyin,
                            meaningVi: v.meaningVi,
                            sourceBadge: `Từ trọng tâm · ${dialogue.scenario.lessonRef}`,
                            isTargetVocab: true,
                          },
                          contextSentenceZh: activeTurn.npcLineZh,
                          contextSentenceVi: activeTurn.npcLineVi,
                        });
                      }}
                      className="shrink-0 px-2 py-0.5 rounded-lg bg-white/10 hover:bg-amber-400/25 border border-white/15 text-xs text-amber-100 flex items-center gap-1 transition-colors"
                    >
                      <span className="font-bold">{v.hanzi}</span>
                      {showPinyinInDialogue && (
                        <span
                          className="text-[10px]"
                          style={{ color: '#fde68a' }}
                        >
                          {v.pinyin}
                        </span>
                      )}
                    </button>
                  ))}
                  <span className="text-[10px] text-slate-400 shrink-0 ml-auto hidden md:inline">
                    💡 Bấm vào từ chữ Hán bất kỳ để tra nghĩa
                  </span>
                </div>
              )}

              {/* Active NPC Line or Reaction Reply (High-Contrast Dark Inner Card + Click-to-Lookup) */}
              <div className="mb-3">
                {dialogue.activeFeedback ? (
                  <div
                    data-testid="rp-npc-feedback-box"
                    className="p-3 sm:p-3.5 rounded-2xl"
                    style={
                      dialogue.activeFeedback.type === 'correct'
                        ? {
                            backgroundColor: 'rgba(20, 83, 45, 0.82)',
                            border: '1.5px solid #22c55e',
                          }
                        : {
                            backgroundColor: 'rgba(127, 29, 29, 0.80)',
                            border: '1.5px solid #ef4444',
                          }
                    }
                  >
                    <p
                      className={`${fontScale.hanzi} font-extrabold leading-snug`}
                      style={{ color: '#ffffff' }}
                    >
                      <InteractiveChineseText
                        text={dialogue.activeFeedback.npcReplyZh}
                        targetVocab={dialogue.scenario.targetVocab}
                        visibleChars={typedCount}
                        contextSentenceVi={dialogue.activeFeedback.npcReplyVi}
                        highlightClickable={lookupMode}
                        onLookupWord={setActiveLookup}
                        showCursor={
                          typedCount < dialogue.activeFeedback.npcReplyZh.length
                        }
                      />
                    </p>
                    {showPinyinInDialogue && (
                      <p
                        className={`${fontScale.pinyin} font-medium mt-1`}
                        style={{ color: '#fde68a' }}
                      >
                        {dialogue.activeFeedback.npcReplyPinyin}
                      </p>
                    )}
                    {showViInDialogue && (
                      <p
                        className={`${fontScale.vi} mt-0.5`}
                        style={{ color: '#e2e8f0' }}
                      >
                        “{dialogue.activeFeedback.npcReplyVi}”
                      </p>
                    )}
                    <p
                      className={`text-xs sm:text-sm font-bold mt-1.5 ${
                        dialogue.activeFeedback.type === 'correct'
                          ? 'text-emerald-200'
                          : 'text-rose-100'
                      }`}
                    >
                      {dialogue.activeFeedback.type === 'correct' ? '✅ ' : '💡 '}
                      {dialogue.activeFeedback.feedbackVi}
                    </p>
                  </div>
                ) : (
                  <div
                    data-testid="rp-npc-line-box"
                    className="p-3 sm:p-3.5 rounded-2xl"
                    style={{
                      backgroundColor: 'rgba(15, 23, 42, 0.78)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                    }}
                  >
                    <p
                      data-testid="rp-npc-line-zh"
                      className={`${fontScale.hanzi} font-extrabold leading-snug`}
                      style={{ color: '#ffffff' }}
                    >
                      <InteractiveChineseText
                        text={activeTurn.npcLineZh}
                        targetVocab={dialogue.scenario.targetVocab}
                        visibleChars={typedCount}
                        contextSentenceVi={activeTurn.npcLineVi}
                        highlightClickable={lookupMode}
                        onLookupWord={setActiveLookup}
                        showCursor={typedCount < activeTurn.npcLineZh.length}
                      />
                    </p>
                    {showPinyinInDialogue && (
                      <p
                        data-testid="rp-npc-line-pinyin"
                        className={`${fontScale.pinyin} font-medium mt-1`}
                        style={{ color: '#fde68a' }}
                      >
                        {activeTurn.npcLinePinyin}
                      </p>
                    )}
                    {showViInDialogue && (
                      <p
                        data-testid="rp-npc-line-vi"
                        className={`${fontScale.vi} mt-0.5`}
                        style={{ color: '#e2e8f0' }}
                      >
                        “{activeTurn.npcLineVi}”
                      </p>
                    )}
                    <p className="text-[11px] sm:text-xs text-sky-200/95 mt-1.5">
                      🎯 {activeTurn.contextHintVi}
                    </p>
                  </div>
                )}
              </div>

              {/* Lookup mode hint banner when active */}
              {lookupMode && (
                <div className="mb-2 px-3 py-1.5 rounded-xl bg-emerald-500/18 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold flex items-center justify-between gap-2">
                  <span>
                    🔍 Chế độ tra từ đang bật: bấm vào bất kỳ từ chữ Hán nào trên A/B/C để tra nghĩa mà không chọn nhầm đáp án.
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLookupMode(false);
                    }}
                    className="shrink-0 px-2 py-0.5 rounded-lg bg-emerald-400/25 hover:bg-emerald-400/40 text-emerald-100"
                  >
                    Xong
                  </button>
                </div>
              )}

              {/* 3 Shuffled RPG Choices (Dark Translucent Default + High-Contrast Green/Red Feedback) */}
              <div className="grid grid-cols-1 gap-2">
                {activeTurnChoices.map((choice, idx) => {
                  const letter = CHOICE_LETTERS[idx] ?? 'A';
                  const isWrongPicked = dialogue.wrongChoiceIdsOnTurn.includes(
                    choice.id
                  );
                  const isCorrectPicked =
                    dialogue.correctChoiceOnTurn?.id === choice.id;
                  const isDisabled =
                    Boolean(dialogue.correctChoiceOnTurn) || isWrongPicked;

                  const optionClasses = isCorrectPicked
                    ? 'answer-opt-correct'
                    : isWrongPicked
                      ? 'answer-opt-wrong'
                      : 'hover:brightness-115';

                  const optionStyle: React.CSSProperties = isCorrectPicked
                    ? {
                        backgroundColor: 'rgba(20, 83, 45, 0.88)',
                        border: '2px solid #22c55e',
                        color: '#dcfce7',
                      }
                    : isWrongPicked
                      ? {
                          backgroundColor: 'rgba(127, 29, 29, 0.85)',
                          border: '2px solid #ef4444',
                          color: '#fee2e2',
                        }
                      : {
                          backgroundColor: 'rgba(15, 23, 42, 0.88)',
                          border: '1px solid rgba(255, 255, 255, 0.16)',
                          color: '#ffffff',
                        };

                  const badgeClasses = isCorrectPicked
                    ? 'answer-opt-correct-badge'
                    : isWrongPicked
                      ? 'answer-opt-wrong-badge'
                      : 'bg-amber-400/20 text-amber-200 border border-amber-300/40';

                  return (
                    <div
                      key={choice.id}
                      data-testid={`rp-choice-${idx}`}
                      data-is-correct={choice.isCorrect ? 'true' : 'false'}
                      role="button"
                      tabIndex={isDisabled ? -1 : 0}
                      aria-disabled={isDisabled}
                      style={optionStyle}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isDisabled) handleSelectChoice(choice);
                      }}
                      onKeyDown={(e) => {
                        if (
                          !isDisabled &&
                          (e.key === 'Enter' || e.key === ' ')
                        ) {
                          e.preventDefault();
                          handleSelectChoice(choice);
                        }
                      }}
                      className={`w-full text-left p-2.5 sm:p-3 rounded-2xl transition-all flex items-center justify-between gap-2.5 ${optionClasses} ${
                        isDisabled ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <span
                          className={`w-7 h-7 rounded-xl text-xs font-black flex items-center justify-center shrink-0 mt-0.5 ${badgeClasses}`}
                        >
                          {isCorrectPicked ? (
                            <Check className="w-4 h-4" />
                          ) : isWrongPicked ? (
                            <X className="w-4 h-4" />
                          ) : (
                            letter
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`${fontScale.choiceHanzi} font-bold leading-snug`}
                            style={{
                              color: isCorrectPicked
                                ? '#dcfce7'
                                : isWrongPicked
                                  ? '#fee2e2'
                                  : '#ffffff',
                            }}
                          >
                            <InteractiveChineseText
                              text={choice.textZh}
                              targetVocab={dialogue.scenario.targetVocab}
                              contextSentenceVi={choice.meaningVi}
                              insideInteractiveParent={true}
                              enableDirectWordClick={lookupMode}
                              highlightClickable={lookupMode}
                              onLookupWord={setActiveLookup}
                            />
                          </p>
                          {showPinyinInDialogue && (
                            <p
                              className={`${fontScale.pinyin} font-medium mt-0.5`}
                              style={{
                                color: isCorrectPicked
                                  ? '#bbf7d0'
                                  : isWrongPicked
                                    ? '#fecaca'
                                    : '#fde68a',
                              }}
                            >
                              {choice.pinyin}
                            </p>
                          )}
                          {showViInDialogue && (
                            <p
                              className={`${fontScale.vi}`}
                              style={{
                                color: isCorrectPicked
                                  ? '#ecfdf5'
                                  : isWrongPicked
                                    ? '#fef2f2'
                                    : '#e2e8f0',
                              }}
                            >
                              {choice.meaningVi}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          data-testid={`rp-choice-lookup-${idx}`}
                          aria-label={`Tra từ phương án ${letter}`}
                          title={`Tách & tra từng từ trong phương án ${letter}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleInspectChoiceWords(choice, letter);
                          }}
                          className="p-2 rounded-xl bg-black/25 hover:bg-amber-400/25 border border-white/10 text-amber-200 transition-colors"
                        >
                          <Search className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Nghe phương án ${letter}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            speakZh(choice.textZh);
                          }}
                          className="p-2 rounded-xl bg-black/25 hover:bg-sky-500/30 border border-white/10 text-current transition-colors"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Continue Button once Correct Choice is Selected */}
              {dialogue.correctChoiceOnTurn && (
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    data-testid="rp-next-turn-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveLookup(null);
                      handleAdvanceTurn();
                    }}
                    className="px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-xl flex items-center gap-2 transition-transform active:scale-95"
                  >
                    <span>
                      {dialogue.turnIndex >= dialogue.scenario.turns.length - 1
                        ? 'Hoàn thành & Nhận EXP'
                        : 'Tiếp tục hội thoại'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* LAYER 5D: COMPACT CINEMATIC RESULT OVERLAY */}
      {mode === 'result' && resultState && (
        <div
          data-testid="rp-result-overlay"
          className="absolute inset-0 z-50 bg-[#090d1c]/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <div className="w-full max-w-2xl rounded-3xl bg-[#11172f] border-2 border-amber-300/45 shadow-2xl p-5 sm:p-6 my-auto max-h-[90vh] flex flex-col">
            <div className="flex flex-col sm:flex-row items-center gap-4 pb-4 border-b border-white/10">
              <CharacterSticker
                characterId={resultState.scenario.npcId}
                variant="portrait"
                expression="happy"
                size={104}
              />
              <div className="text-center sm:text-left flex-1">
                <div className="flex items-center justify-center sm:justify-start gap-1 mb-1">
                  {[1, 2, 3].map((starNum) => (
                    <Star
                      key={starNum}
                      className={`w-6 h-6 ${
                        starNum <= resultState.summary.stars
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-600'
                      }`}
                    />
                  ))}
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  Hoàn thành hội thoại!
                </h2>
                <p className="text-xs sm:text-sm text-amber-200/90 mt-0.5">
                  {resultState.scenario.titleVi} · {resultState.scenario.lessonRef}
                </p>
                {resultState.summary.newlyBefriendedCoreNpc && (
                  <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-extrabold">
                    🎉 Đã làm quen với{' '}
                    {NPC_BY_ID[resultState.scenario.npcId]?.nameVi} (
                    {resultState.summary.coreNpcCompletedCount}/
                    {resultState.summary.coreNpcTotalRequired} nhân vật gốc)
                  </div>
                )}
              </div>

              <div className="px-4 py-3 rounded-2xl bg-amber-400/15 border border-amber-300/40 text-center shrink-0">
                <div className="text-[11px] font-bold text-amber-200 uppercase">
                  Tổng nhận
                </div>
                <div className="text-2xl font-black text-amber-300">
                  +{resultState.summary.totalEarnedExp}
                </div>
                <div className="text-[11px] font-bold text-amber-100">
                  EXP Tự tin
                </div>
              </div>
            </div>

            {/* EXP Breakdown */}
            <div className="grid grid-cols-3 gap-2 my-3 text-center">
              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-white/10">
                <div className="text-[11px] text-slate-400">Lượt thoại</div>
                <div className="text-sm font-black text-white">
                  +{resultState.summary.turnExpTotal} EXP
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-white/10">
                <div className="text-[11px] text-slate-400">Hoàn thành</div>
                <div className="text-sm font-black text-white">
                  +{resultState.summary.completionBonusExp} EXP
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-white/10">
                <div className="text-[11px] text-slate-400">Combo 0 sai</div>
                <div className="text-sm font-black text-emerald-300">
                  +{resultState.summary.zeroErrorBonusExp} EXP
                </div>
              </div>
            </div>

            {/* Scrollable Canonical Transcript */}
            <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1 my-2">
              <div className="text-xs font-extrabold text-amber-200 uppercase tracking-wider">
                Ôn lại đoạn hội thoại chuẩn
              </div>
              {resultState.scenario.turns.map((turn, idx) => {
                const best = turn.choices.find((c) => c.isCorrect);
                return (
                  <div
                    key={turn.id}
                    className="p-3 rounded-2xl bg-slate-900/85 border border-white/10 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-amber-300">
                          Lượt {idx + 1} ·{' '}
                          {NPC_BY_ID[resultState.scenario.npcId]?.nameVi}:
                        </span>
                        <p className="text-sm font-bold text-white">
                          {turn.npcLineZh}
                        </p>
                        <p className="text-xs text-slate-400">{turn.npcLineVi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakZh(turn.npcLineZh)}
                        className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sky-200 shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {best && (
                      <div className="flex items-start justify-between gap-2 pl-3 border-l-2 border-emerald-400">
                        <div>
                          <span className="text-[11px] font-bold text-emerald-300">
                            Nguyên đáp:
                          </span>
                          <p className="text-sm font-bold text-emerald-100">
                            {best.textZh}
                          </p>
                          <p className="text-xs text-slate-300">
                            {best.meaningVi}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakZh(best.textZh)}
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-200 shrink-0"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() =>
                  startScenario(
                    resultState.scenario,
                    resultState.difficultyPlayed
                  )
                }
                className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                Chơi lại
              </button>
              <button
                type="button"
                data-testid="rp-result-back-world"
                onClick={() => {
                  setResultState(null);
                  setMode('explore');
                }}
                className="px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-black shadow-lg"
              >
                Quay lại bối cảnh
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LAYER 6A: 10-LOCATION MAP DRAWER */}
      {activeDrawer === 'map' && (
        <div
          data-testid="rp-map-drawer"
          className="absolute inset-0 z-50 bg-[#090d1c]/86 flex items-center justify-center p-3 sm:p-5"
        >
          <div className="w-full max-w-4xl rounded-3xl bg-[#11172f] border-2 border-amber-300/40 shadow-2xl p-4 sm:p-6 max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-white/10">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                  <MapIcon className="w-5 h-5 text-amber-300" />
                  Bản đồ 10 Địa điểm · 城市地图
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Chọn bất kỳ địa điểm nào để di chuyển ngay · Đang xem:{' '}
                  <strong className="text-amber-300">{selectedLevel}</strong>
                </p>
              </div>
              <button
                type="button"
                data-testid="rp-close-drawer"
                onClick={() => setActiveDrawer('none')}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 overflow-y-auto pr-1">
              {ROLEPLAY_LOCATIONS.map((loc) => {
                const mapNpcs = getEffectiveSceneNpcs(
                  loc.id,
                  ALL_ROLEPLAY_SCENARIOS,
                  selectedLevel
                );
                const scenarioCount = countPlayableScenariosAtLocation(
                  ALL_ROLEPLAY_SCENARIOS,
                  loc.id,
                  selectedLevel
                );
                const isHere = loc.id === currentLocationId;

                return (
                  <button
                    key={loc.id}
                    type="button"
                    data-testid={`rp-map-loc-${loc.id}`}
                    onClick={() => travelToLocation(loc.id)}
                    className={`text-left p-3.5 rounded-2xl border-2 transition-all ${
                      isHere
                        ? 'bg-amber-400/20 border-amber-300 shadow-lg'
                        : 'bg-slate-900/90 hover:bg-slate-800/95 border-white/10 hover:border-amber-300/45'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-extrabold text-white">
                        {loc.emoji} {loc.nameVi}
                      </span>
                      {scenarioCount > 0 ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                          ★ {scenarioCount} kịch bản
                        </span>
                      ) : isHere ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-400/25 text-emerald-200 text-[10px] font-bold">
                          Đang ở đây
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-amber-200/85 font-semibold mt-0.5">
                      {loc.nameZh} ({loc.pinyin})
                    </p>
                    <p className="text-[11px] text-slate-300 line-clamp-2 mt-1">
                      {loc.atmosphereVi}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {mapNpcs.map((p) => {
                        const npc = NPC_BY_ID[p.npcId];
                        if (!npc) return null;
                        return (
                          <span
                            key={p.npcId}
                            className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] text-slate-200"
                          >
                            {npc.nameVi}
                          </span>
                        );
                      })}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* LAYER 6B: 14-CHARACTER ROSTER & EXP UNLOCK DRAWER */}
      {activeDrawer === 'roster' && (
        <div
          data-testid="rp-roster-drawer"
          className="absolute inset-0 z-50 bg-[#090d1c]/86 flex items-center justify-center p-3 sm:p-5"
        >
          <div className="w-full max-w-4xl rounded-3xl bg-[#11172f] border-2 border-emerald-400/40 shadow-2xl p-4 sm:p-6 max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-white/10">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-emerald-300" />
                  Sổ tay Nhân vật (14 người) · 人物图鉴
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Đã làm quen{' '}
                  <strong className="text-emerald-300">
                    {coreProgress.completedCount}/{coreProgress.totalRequired}
                  </strong>{' '}
                  nhân vật gốc · Bạn có{' '}
                  <strong className="text-amber-300">
                    {progress.exp} EXP Tự tin
                  </strong>
                </p>
              </div>
              <button
                type="button"
                data-testid="rp-close-roster"
                onClick={() => setActiveDrawer('none')}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-5 pr-1">
              {/* Group 1: 8 Core NPCs */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-emerald-300">
                    Nhóm 1 · 8 Nhân vật Gốc (Mở sẵn từ đầu)
                  </h3>
                  <span className="text-xs font-bold text-slate-300">
                    {coreProgress.percent}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden mb-3">
                  <div
                    className="h-full bg-emerald-400 transition-all"
                    style={{ width: `${coreProgress.percent}%` }}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {CORE_NPCS.map((npc) => {
                    const done = progress.completedCoreNpcIds.includes(npc.id);
                    const homeLoc = npc.preferredLocationIds[0] ?? 'o_nha';
                    return (
                      <div
                        key={npc.id}
                        className={`p-3 rounded-2xl border flex flex-col items-center text-center ${
                          done
                            ? 'bg-emerald-950/40 border-emerald-400/50'
                            : 'bg-slate-900/90 border-white/10'
                        }`}
                      >
                        <CharacterSticker
                          characterId={npc.id}
                          variant="portrait"
                          expression={done ? 'happy' : 'neutral'}
                          size={64}
                        />
                        <div className="mt-1.5 text-sm font-extrabold text-white">
                          {npc.nameVi} · {npc.nameZh}
                        </div>
                        <div className="text-[11px] text-slate-300">
                          {npc.roleTag}
                        </div>
                        <div className="mt-2 w-full flex items-center justify-between gap-1">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              done
                                ? 'bg-emerald-400/20 text-emerald-200'
                                : 'bg-white/10 text-slate-300'
                            }`}
                          >
                            {done ? '✓ Đã quen' : 'Chưa xong'}
                          </span>
                          <button
                            type="button"
                            onClick={() => travelToLocation(homeLoc)}
                            className="px-2 py-0.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 text-amber-200 text-[11px] font-bold"
                          >
                            Tới gặp
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Group 2: 6 Expanded NPCs (Hard-Locked behind 8/8 Core NPCs) */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-amber-300">
                    Nhóm 2 · 6 Nhân vật Mở rộng (Mở khóa bằng EXP Tự tin)
                  </h3>
                  {!expandedEligible && (
                    <span className="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[11px] font-bold flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      Cần hoàn thành đủ 8/8 nhân vật gốc để mở khóa
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {EXPANDED_NPCS.map((npc) => {
                    const unlocked = isNpcUnlocked(progress, npc);
                    const unlockCheck = canUnlockExpandedNpc(progress, npc);
                    const homeLoc = npc.preferredLocationIds[0] ?? 'tren_xe';
                    return (
                      <div
                        key={npc.id}
                        data-testid={`rp-expanded-npc-${npc.id}`}
                        className={`p-3 rounded-2xl border flex items-center gap-3 ${
                          unlocked
                            ? 'bg-amber-950/30 border-amber-400/45'
                            : 'bg-slate-900/90 border-white/10'
                        }`}
                      >
                        <CharacterSticker
                          characterId={npc.id}
                          variant="portrait"
                          expression={unlocked ? 'happy' : 'neutral'}
                          isLocked={!unlocked}
                          size={60}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-extrabold text-white truncate">
                            {npc.nameVi} · {npc.nameZh}
                          </div>
                          <div className="text-[11px] text-slate-300 truncate">
                            {npc.roleTag}
                          </div>
                          <div className="mt-2">
                            {unlocked ? (
                              <button
                                type="button"
                                onClick={() => travelToLocation(homeLoc)}
                                className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-extrabold"
                              >
                                Tới gặp ngay
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={!unlockCheck.ok}
                                onClick={() => handleUnlockNpc(npc)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
                                  unlockCheck.ok
                                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                                    : 'bg-white/10 text-slate-400 cursor-not-allowed'
                                }`}
                              >
                                <Lock className="w-3 h-3" />
                                {!expandedEligible
                                  ? `Khóa · ${npc.unlockExpCost} EXP`
                                  : `Dùng ${npc.unlockExpCost} EXP`}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAYER 7: INTERACTIVE WORD LOOKUP POPOVER (z-[70] above Dialogue Box) */}
      {activeLookup && (
        <WordLookupPopover
          lookup={activeLookup}
          onSelectBreakdownToken={handleSelectBreakdownToken}
          onSpeak={speakZh}
          onClose={() => setActiveLookup(null)}
        />
      )}

      {/* TOAST BANNER */}
      {toastMessage && (
        <div
          data-testid="rp-toast"
          className="absolute top-16 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-2xl bg-slate-950/95 border border-amber-300/60 text-amber-100 text-xs sm:text-sm font-bold shadow-2xl max-w-[92vw] text-center"
        >
          {toastMessage}
        </div>
      )}

      {/* FADE-TO-BLACK SCENE TRANSITION CURTAIN */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-200"
        style={{
          zIndex: 80,
          backgroundColor: '#070a18',
          opacity: isSceneFading ? 1 : 0,
        }}
      />
    </div>
  );

  if (typeof document === 'undefined') return content;
  return createPortal(content, document.body);
}

export default RoleplayGame;
