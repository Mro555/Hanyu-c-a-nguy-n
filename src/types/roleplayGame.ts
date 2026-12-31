export type RoleplayLevel = 'HSK3' | 'HSK4';

export type RoleplayDifficulty = 'easy' | 'medium' | 'hard';

export type NpcExpression =
  | 'neutral'
  | 'happy'
  | 'love'
  | 'confused'
  | 'annoyed'
  | 'surprised';

export type NpcGroup = 'core' | 'expanded';

export interface NpcExpressionMeta {
  emoji: string;
  labelVi: string;
  moodColor: string;
}

export interface NpcCharacter {
  id: string;
  nameVi: string;
  nameZh: string;
  pinyin: string;
  group: NpcGroup;
  roleTag: string;
  personalityVi: string;
  defaultEmoji: string;
  expressions: Record<NpcExpression, NpcExpressionMeta>;
  /** 0 for 8 core NPCs; > 0 for 6 expanded NPCs unlocked via EXP after completing all 8 core NPCs */
  unlockExpCost: number;
  preferredLocationIds: string[];
}

export interface LocationConfig {
  id: string;
  nameVi: string;
  nameZh: string;
  pinyin: string;
  emoji: string;
  atmosphereVi: string;
  themeGradient: string;
  badgeColor: string;
}

export interface TargetVocabItem {
  hanzi: string;
  pinyin: string;
  meaningVi: string;
}

export interface DialogueChoice {
  id: string;
  textZh: string;
  pinyin: string;
  meaningVi: string;
  isCorrect: boolean;
  npcExpression: NpcExpression;
  npcReplyZh: string;
  npcReplyPinyin: string;
  npcReplyVi: string;
  feedbackVi: string;
}

export interface DialogueTurn {
  id: string;
  npcLineZh: string;
  npcLinePinyin: string;
  npcLineVi: string;
  contextHintVi: string;
  choices: [DialogueChoice, DialogueChoice, DialogueChoice];
}

export interface RoleplayScenario {
  id: string;
  titleVi: string;
  titleZh: string;
  level: RoleplayLevel;
  difficulty: RoleplayDifficulty;
  lessonRef: string;
  targetVocab: TargetVocabItem[];
  npcId: string;
  locationId: string;
  unlockExpCost: number;
  rewardExp: number;
  introVi: string;
  turns: DialogueTurn[];
}

export interface RoleplayProgress {
  /** Current spendable Confidence EXP ("EXP Tự tin") */
  exp: number;
  /** Lifetime cumulative EXP earned */
  totalEarnedExp: number;
  completedScenarioIds: string[];
  /** Unique IDs among the 8 core NPCs whose dialogue has been completed at least once */
  completedCoreNpcIds: string[];
  /** Expanded NPC IDs unlocked with EXP (only allowed once completedCoreNpcIds.length >= 8) */
  unlockedNpcIds: string[];
  /** Scenarios with unlockExpCost > 0 that have been unlocked with EXP */
  unlockedScenarioIds: string[];
  /** Best star rating (1–3) achieved per scenario ID */
  bestStarsByScenario: Record<string, number>;
}
