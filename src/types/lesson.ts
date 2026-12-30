export type PinyinDisplayMode = 'all' | 'vocab' | 'none';

export type SlideViewMode = 'desktop' | 'mobile';

export type ThemeMode = 'light' | 'dark';

export type SlideFontSize = 'small' | 'medium' | 'large';

export type HskCurriculum = 'hsk3' | 'hsk4';

export type Hsk4VolumeGroup = '4A' | '4B';

export type SlideSectionKey =
  | 'cover'
  | 'warmup'
  | 'vocab'
  | 'grammar'
  | 'text'
  | 'practice'
  | 'homework';

export interface DictionaryEntry {
  hanzi: string;
  pinyin: string;
  meaning: string;
  hanViet?: string;
  pos: string;
  hskLevel: string;
}

export interface ExampleSentence {
  cn: string;
  pinyin: string;
  vn: string;
  highlight?: string;
}

export interface VocabItem {
  stt: number;
  hanzi: string;
  pinyin: string;
  pos: string;
  meaning: string;
  hanViet?: string;
  hskLevel?: string;
  textGroup: number; // 1..4
  examples: ExampleSentence[];
  xiaoyuNote?: {
    title: string;
    content: string;
    formula?: string;
  };
}

export interface WarmupMatchItem {
  id: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  iconName:
    | 'camera'
    | 'luggage'
    | 'user'
    | 'ruler'
    | 'passport'
    | 'plane'
    | 'utensils'
    | 'cup'
    | 'leaf'
    | 'cake'
    | 'drumstick'
    | 'icecream'
    | 'bath'
    | 'wind'
    | 'refrigerator'
    | 'washingMachine'
    | 'lamp'
    | 'flower'
    | 'hotel'
    | 'moon'
    | 'waves'
    | 'sheep'
    | 'horse'
    | 'sun'
    | 'mountain'
    | 'shoe'
    | 'music'
    | 'tree'
    | 'train'
    | 'ticket'
    | 'headphones'
    | 'crossroad'
    | 'trafficLight'
    | 'sofa'
    | 'watermelon'
    | 'banana'
    | 'bike'
    | 'skirt'
    | 'coins'
    | 'shorts'
    | 'ear'
    | 'thermometer'
    | 'hospital'
    | 'heartPulse'
    | 'scale'
    | 'trophy'
    | 'target'
    | 'award'
    | 'dumbbell'
    | 'flag'
    | 'circleDot'
    | 'briefcase'
    | 'presentation'
    | 'calculator'
    | 'fileCheck'
    | 'bookOpen'
    | 'users'
    | 'laptop'
    | 'mail'
    | 'snowflake'
    | 'cloudRain'
    | 'ship'
    | 'umbrella'
    | 'gift'
    | 'home'
    | 'palette'
    | 'newspaper'
    | 'library'
    | 'tablet'
    | 'graduationCap'
    | 'gamepad2';
  label: string;
}

export interface WarmupQuestion {
  cn: string;
  pinyin: string;
  vn: string;
}

export interface GrammarTableRow {
  cells: string[];
}

export interface GrammarPracticeItem {
  prompt: string;
  promptPinyin?: string;
  promptVn: string;
  options?: string[];
  answer: string;
}

export interface GrammarPoint {
  number: number;
  titleCn: string;
  titleVn: string;
  explanationVn: string;
  formulaHeaders: string[];
  formulaRows: GrammarTableRow[];
  examples: ExampleSentence[];
  practice: GrammarPracticeItem[];
}

export interface DialogueLine {
  id: string;
  speaker?: string;
  speakerColor?: 'red' | 'black';
  cn: string;
  pinyin: string;
  vn: string;
  startTime?: number;
  endTime?: number;
}

export interface ChoiceQuestion {
  id: string;
  questionCn: string;
  questionPinyin: string;
  questionVn: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; cn: string; pinyin: string; vn: string }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
}

export interface OpenQuestion {
  id: string;
  questionCn: string;
  questionPinyin: string;
  questionVn: string;
  answerCn: string;
  answerVn: string;
}

export interface LessonText {
  index: number;
  titleCn: string; // e.g., 课文一
  subtitleCn: string;
  subtitleVn: string;
  audioUrl?: string;
  isMonologue?: boolean;
  speakers: string[];
  lines: DialogueLine[];
  choiceQuestions: ChoiceQuestion[];
  openQuestions: OpenQuestion[];
}

export interface FillBlankItem {
  id: number;
  before: string;
  after: string;
  pinyin: string;
  vn: string;
  answer: string;
}

export interface ClassroomActivity {
  id: string;
  titleVn: string;
  titleCn: string;
  scenarioVn: string;
  roles: string[];
  keyWords: string[];
  sampleDialogue: { speaker: string; cn: string; vn: string }[];
}

export interface CultureEgg {
  titleCn: string;
  titleVn: string;
  contentVn: string;
  culturalTips: { cn: string; pinyin: string; vn: string }[];
}

export interface LessonData {
  id: number;
  lessonNumberCn: string; // 第一课
  titleCn: string;
  titlePinyin: string;
  titleVn: string;
  coverImage?: string;
  activityImage?: string;
  curriculum?: HskCurriculum;
  isFullContent: boolean;
  isCustom?: boolean;
  objectives: string[];
  warmupMatches: WarmupMatchItem[];
  warmupQuestions: WarmupQuestion[];
  vocabulary: VocabItem[];
  grammar: GrammarPoint[];
  texts: LessonText[];
  fillBlankWordBank: string[];
  fillBlankItems: FillBlankItem[];
  activities: ClassroomActivity[];
  cultureEgg: CultureEgg;
  studySummary?: StudySummaryData;
}

export interface StudySummaryGrammarItem {
  id: string;
  lessonRef: string;
  titleCn: string;
  titleVn: string;
  exampleCn: string;
  exampleVn: string;
}

export interface StudySummaryData {
  rangeTitleCn: string;
  rangeTitleVn: string;
  vocabLessonsSummary: { lessonLabel: string; count: number; sampleWords: string[] }[];
  grammarChecklist: StudySummaryGrammarItem[];
}

export interface LessonOutline {
  id: number;
  lessonNumberCn: string;
  titleCn: string;
  titlePinyin: string;
  titleVn: string;
  topicVn: string;
  hasFullContent: boolean;
  isCustom?: boolean;
  volumeGroup?: Hsk4VolumeGroup;
}

export type SlideType =
  | 'cover'
  | 'warmup'
  | 'divider'
  | 'vocab'
  | 'grammar'
  | 'text_comprehension'
  | 'text_dialogue'
  | 'exercise_fillblank'
  | 'activity_culture'
  | 'study_summary'
  | 'ending'
  | 'homework';

export interface SlideDescriptor {
  id: string;
  type: SlideType;
  section: SlideSectionKey;
  label: string;
  dividerNumber?: string;
  dividerTitleCn?: string;
  dividerSubtitleVn?: string;
  vocabItems?: VocabItem[];
  vocabGroupLabel?: string;
  grammarPoint?: GrammarPoint;
  lessonText?: LessonText;
  fillBlankSlice?: { start: number; end: number; pageLabel: string };
}

export interface BookmarkedWord {
  hanzi: string;
  pinyin: string;
  meaning: string;
  hanViet?: string;
  pos: string;
  hskLevel: string;
  example?: ExampleSentence;
  lessonId?: number;
  savedAt: number;
}

export interface ReadingSettings {
  pinyinMode: PinyinDisplayMode;
  showTranslation: boolean;
  speechRate: number;
  teacherMode: boolean;
  maskedSpeaker: string | null;
}

export interface ActiveWordLookup {
  word: string;
  entry: DictionaryEntry;
  example?: ExampleSentence;
  rect: { top: number; left: number; width: number; height: number };
}
