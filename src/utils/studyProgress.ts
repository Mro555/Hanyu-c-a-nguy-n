import { HskCurriculum, LessonData } from '../types/lesson';
import { FlashcardItem } from './flashcardEngine';

export const STREAK_MIN_WORDS_PER_DAY = 10;
export const MAX_FREEZES_PER_MONTH = 2;

export type DailyGoalOption = 10 | 20 | 30;
export const DAILY_GOAL_OPTIONS: DailyGoalOption[] = [10, 20, 30];

export const STORAGE_DAILY_STUDY_KEY = 'chinese_nguyen_daily_study_v1';
export const STORAGE_DAILY_GOAL_KEY = 'chinese_nguyen_daily_goal_v1';
export const STORAGE_WRONG_WORDS_KEY = 'chinese_nguyen_wrong_words_v1';

export function getCompletedLessonsStorageKey(curriculum: HskCurriculum): string {
  return curriculum === 'hsk4'
    ? 'hsk4_completed_lessons_v1'
    : 'hsk3_completed_lessons_v1';
}

export type DailyStudyLog = Record<string, string[]>;

export interface StreakStats {
  currentStreak: number;
  todayCount: number;
  todayQualified: boolean;
  freezeUsedThisMonth: number;
  freezeRemainingThisMonth: number;
  maxFreezesPerMonth: number;
  frozenDateKeys: string[];
}

export interface HeatmapCell {
  dateKey: string;
  formattedDate: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  isFuture: boolean;
  isToday: boolean;
  isFrozen: boolean;
  dayOfWeek: number; // 0 = Mon .. 6 = Sun
}

export interface HeatmapMonthLabel {
  colIndex: number;
  label: string;
}

export interface ActivityHeatmapData {
  weeks: HeatmapCell[][];
  monthLabels: HeatmapMonthLabel[];
  totalWordsInRange: number;
  activeDaysInRange: number;
}

export interface WrongWordRecord {
  key: string; // `${curriculum}_${lessonId}_${hanzi}`
  curriculum: HskCurriculum;
  lessonId: number;
  hanzi: string;
  pinyin: string;
  pos: string;
  meaning: string;
  hanViet?: string;
  hskLevel?: string;
  exampleCn?: string;
  examplePinyin?: string;
  exampleVn?: string;
  wrongCount: number;
  correctStreak: number;
  lastWrongAt: number;
}

export type WrongWordsMap = Record<string, WrongWordRecord>;

export interface WrongWordInput {
  curriculum: HskCurriculum;
  lessonId: number;
  hanzi: string;
  pinyin: string;
  pos: string;
  meaning: string;
  hanViet?: string;
  hskLevel?: string;
  exampleCn?: string;
  examplePinyin?: string;
  exampleVn?: string;
}

const VN_WEEKDAYS = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function toLocalDateKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + deltaDays);
  return toLocalDateKey(dt);
}

export function formatVietnameseFullDate(date: Date = new Date()): string {
  const weekday = VN_WEEKDAYS[date.getDay()] ?? 'Thứ Hai';
  return `${weekday}, ${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export function formatVietnameseShortDate(dateKey: string): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function getGreetingForHour(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Chào buổi sáng';
  if (hour >= 12 && hour < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

export function makeStudiedWordKey(
  curriculum: HskCurriculum,
  lessonId: number,
  hanzi: string
): string {
  return `${curriculum}_${lessonId}_${hanzi.trim()}`;
}

export function makeWrongWordKey(
  curriculum: HskCurriculum,
  lessonId: number,
  hanzi: string
): string {
  return `${curriculum}_${lessonId}_${hanzi.trim()}`;
}

export function getStudiedCountForDate(log: DailyStudyLog, dateKey: string): number {
  const arr = log[dateKey];
  return Array.isArray(arr) ? arr.length : 0;
}

export function recordStudiedWord(
  log: DailyStudyLog,
  wordKey: string,
  dateKey: string = toLocalDateKey()
): { nextLog: DailyStudyLog; added: boolean } {
  const normalized = wordKey.trim();
  if (!normalized) return { nextLog: log, added: false };
  const existing = Array.isArray(log[dateKey]) ? log[dateKey] : [];
  if (existing.includes(normalized)) {
    return { nextLog: log, added: false };
  }
  return {
    nextLog: {
      ...log,
      [dateKey]: [...existing, normalized],
    },
    added: true,
  };
}

/**
 * Compute consecutive study streak (>= 10 unique words/day) with automatic Streak Freeze
 * (up to 2 missed days protected automatically per calendar month).
 */
export function computeStreakStats(
  log: DailyStudyLog,
  today: Date = new Date()
): StreakStats {
  const todayKey = toLocalDateKey(today);
  const currentMonthPrefix = todayKey.slice(0, 7); // YYYY-MM
  const todayCount = getStudiedCountForDate(log, todayKey);
  const todayQualified = todayCount >= STREAK_MIN_WORDS_PER_DAY;

  // Earliest qualifying day so we never burn streak freezes on dates prior to user's study history
  const qualifyingDates = Object.keys(log)
    .filter((k) => getStudiedCountForDate(log, k) >= STREAK_MIN_WORDS_PER_DAY && k <= todayKey)
    .sort();

  if (qualifyingDates.length === 0) {
    return {
      currentStreak: 0,
      todayCount,
      todayQualified,
      freezeUsedThisMonth: 0,
      freezeRemainingThisMonth: MAX_FREEZES_PER_MONTH,
      maxFreezesPerMonth: MAX_FREEZES_PER_MONTH,
      frozenDateKeys: [],
    };
  }

  const earliestQualifyingDate = qualifyingDates[0];
  let streak = todayQualified ? 1 : 0;
  let cursorKey = shiftDateKey(todayKey, -1);

  const freezesByMonth: Record<string, number> = {};
  const frozenDateKeys: string[] = [];

  // Walk backward day by day until earliest qualifying date (max 400 days safety cap)
  for (let steps = 0; steps < 400; steps++) {
    if (cursorKey < earliestQualifyingDate) break;

    const count = getStudiedCountForDate(log, cursorKey);
    if (count >= STREAK_MIN_WORDS_PER_DAY) {
      streak += 1;
      cursorKey = shiftDateKey(cursorKey, -1);
      continue;
    }

    // Missed day: can we bridge it with an auto-freeze if there is an earlier qualifying day?
    const hasEarlierQualifying = qualifyingDates[0] < cursorKey;
    const monthKey = cursorKey.slice(0, 7);
    const usedInMonth = freezesByMonth[monthKey] ?? 0;

    if (hasEarlierQualifying && usedInMonth < MAX_FREEZES_PER_MONTH) {
      // Only commit freeze if bridging actually reaches an active study day within remaining freezes
      freezesByMonth[monthKey] = usedInMonth + 1;
      frozenDateKeys.push(cursorKey);
      cursorKey = shiftDateKey(cursorKey, -1);
      continue;
    }

    break;
  }

  // If the user hasn't studied today AND no qualifying day was reached even after checking yesterday/freezes,
  // don't falsely report freezes used for a dead streak.
  const effectiveFrozen = streak > 0 ? frozenDateKeys : [];
  const freezeUsedThisMonth = effectiveFrozen.filter((k) =>
    k.startsWith(currentMonthPrefix)
  ).length;

  return {
    currentStreak: streak,
    todayCount,
    todayQualified,
    freezeUsedThisMonth: Math.min(MAX_FREEZES_PER_MONTH, freezeUsedThisMonth),
    freezeRemainingThisMonth: Math.max(0, MAX_FREEZES_PER_MONTH - freezeUsedThisMonth),
    maxFreezesPerMonth: MAX_FREEZES_PER_MONTH,
    frozenDateKeys: effectiveFrozen,
  };
}

export function getHeatmapIntensityLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count < 5) return 1;
  if (count < 10) return 2;
  if (count < 20) return 3;
  return 4;
}

/**
 * Build GitHub-style Mon..Sun heatmap grid spanning `weeksCount` weeks ending on the week of `today`.
 */
export function buildActivityHeatmap(
  log: DailyStudyLog,
  today: Date = new Date(),
  weeksCount = 22,
  frozenDateKeys: string[] = []
): ActivityHeatmapData {
  const todayKey = toLocalDateKey(today);
  const frozenSet = new Set(frozenDateKeys);

  // Convert JS getDay (0=Sun..6=Sat) to Monday-first (0=Mon..6=Sun)
  const todayDowMon = (today.getDay() + 6) % 7;
  const endSundayKey = shiftDateKey(todayKey, 6 - todayDowMon);
  const startMondayKey = shiftDateKey(endSundayKey, -(weeksCount * 7 - 1));

  const weeks: HeatmapCell[][] = [];
  const monthLabels: HeatmapMonthLabel[] = [];
  let lastLabeledMonth = -1;
  let lastLabelCol = -3;
  let totalWordsInRange = 0;
  let activeDaysInRange = 0;

  for (let w = 0; w < weeksCount; w++) {
    const weekCells: HeatmapCell[] = [];
    for (let d = 0; d < 7; d++) {
      const dateKey = shiftDateKey(startMondayKey, w * 7 + d);
      const isFuture = dateKey > todayKey;
      const count = isFuture ? 0 : getStudiedCountForDate(log, dateKey);
      if (!isFuture && count > 0) {
        totalWordsInRange += count;
        activeDaysInRange += 1;
      }

      weekCells.push({
        dateKey,
        formattedDate: formatVietnameseShortDate(dateKey),
        count,
        level: isFuture ? 0 : getHeatmapIntensityLevel(count),
        isFuture,
        isToday: dateKey === todayKey,
        isFrozen: !isFuture && frozenSet.has(dateKey),
        dayOfWeek: d,
      });
    }

    // Label month on first column or when a new month starts in this week (using Thursday or first day of week)
    const repDate = parseDateKey(weekCells[0].dateKey);
    const firstOfMonthInWeek = weekCells.find((c) => c.dateKey.endsWith('-01'));
    const monthNum = firstOfMonthInWeek
      ? Number(firstOfMonthInWeek.dateKey.slice(5, 7))
      : repDate.getMonth() + 1;

    if (w === 0 || (firstOfMonthInWeek && monthNum !== lastLabeledMonth)) {
      if (w === 0 || w - lastLabelCol >= 2) {
        monthLabels.push({
          colIndex: w,
          label: `Th${monthNum}`,
        });
        lastLabeledMonth = monthNum;
        lastLabelCol = w;
      }
    }

    weeks.push(weekCells);
  }

  return {
    weeks,
    monthLabels,
    totalWordsInRange,
    activeDaysInRange,
  };
}

// --- Completed Lessons helpers ---

export function markLessonCompleted(list: number[], lessonId: number): number[] {
  if (list.includes(lessonId)) return list;
  return [...list, lessonId].sort((a, b) => a - b);
}

export function toggleLessonCompleted(list: number[], lessonId: number): number[] {
  if (list.includes(lessonId)) {
    return list.filter((id) => id !== lessonId);
  }
  return [...list, lessonId].sort((a, b) => a - b);
}

// --- Wrong Words tracker ---

export function recordWrongWord(
  map: WrongWordsMap,
  input: WrongWordInput,
  now: number = Date.now()
): WrongWordsMap {
  const key = makeWrongWordKey(input.curriculum, input.lessonId, input.hanzi);
  const existing = map[key];
  return {
    ...map,
    [key]: {
      key,
      curriculum: input.curriculum,
      lessonId: input.lessonId,
      hanzi: input.hanzi,
      pinyin: input.pinyin || existing?.pinyin || '',
      pos: input.pos || existing?.pos || '',
      meaning: input.meaning || existing?.meaning || '',
      hanViet: input.hanViet ?? existing?.hanViet,
      hskLevel: input.hskLevel ?? existing?.hskLevel,
      exampleCn: input.exampleCn ?? existing?.exampleCn,
      examplePinyin: input.examplePinyin ?? existing?.examplePinyin,
      exampleVn: input.exampleVn ?? existing?.exampleVn,
      wrongCount: (existing?.wrongCount ?? 0) + 1,
      correctStreak: 0,
      lastWrongAt: now,
    },
  };
}

/**
 * Record a correct review for a word. If it exists in wrong-words map:
 * increments `correctStreak`; reaching 2 consecutive correct answers removes it from wrong words.
 */
export function recordCorrectReview(
  map: WrongWordsMap,
  key: string
): WrongWordsMap {
  const existing = map[key];
  if (!existing) return map;

  const nextStreak = existing.correctStreak + 1;
  if (nextStreak >= 2) {
    const next = { ...map };
    delete next[key];
    return next;
  }

  return {
    ...map,
    [key]: {
      ...existing,
      correctStreak: nextStreak,
    },
  };
}

export function markWrongWordMastered(
  map: WrongWordsMap,
  key: string
): WrongWordsMap {
  if (!map[key]) return map;
  const next = { ...map };
  delete next[key];
  return next;
}

export function getSortedWrongWords(
  map: WrongWordsMap,
  curriculumFilter?: HskCurriculum
): WrongWordRecord[] {
  return Object.values(map)
    .filter(
      (item) =>
        item.wrongCount >= 1 &&
        (!curriculumFilter || item.curriculum === curriculumFilter)
    )
    .sort((a, b) => {
      if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
      return b.lastWrongAt - a.lastWrongAt;
    });
}

// --- Custom Flashcard Deck Builders ---

export function buildMultiLessonFlashcardDeck(
  curriculum: HskCurriculum,
  lessonIds: number[],
  lessonsMap: Record<number, LessonData>
): FlashcardItem[] {
  const sortedIds = [...new Set(lessonIds)].sort((a, b) => a - b);
  const seen = new Set<string>();
  const deck: FlashcardItem[] = [];

  for (const id of sortedIds) {
    const lesson = lessonsMap[id];
    if (!lesson || !Array.isArray(lesson.vocabulary)) continue;
    for (const v of lesson.vocabulary) {
      if (seen.has(v.hanzi)) continue;
      seen.add(v.hanzi);
      deck.push({
        hanzi: v.hanzi,
        pinyin: v.pinyin,
        pos: v.pos,
        meaning: v.meaning,
        hanViet: v.hanViet,
        hskLevel: v.hskLevel ?? (curriculum === 'hsk4' ? 'HSK 4' : 'HSK 3'),
        exampleCn: v.examples[0]?.cn,
        examplePinyin: v.examples[0]?.pinyin,
        exampleVn: v.examples[0]?.vn,
        lessonId: lesson.id,
        curriculum,
      });
    }
  }

  return deck;
}

export function buildWrongWordsFlashcardDeck(
  wrongWords: WrongWordRecord[]
): FlashcardItem[] {
  return wrongWords.map((w) => ({
    hanzi: w.hanzi,
    pinyin: w.pinyin,
    pos: w.pos,
    meaning: w.meaning,
    hanViet: w.hanViet,
    hskLevel: w.hskLevel ?? (w.curriculum === 'hsk4' ? 'HSK 4' : 'HSK 3'),
    exampleCn: w.exampleCn,
    examplePinyin: w.examplePinyin,
    exampleVn: w.exampleVn,
    lessonId: w.lessonId,
    curriculum: w.curriculum,
    wrongCount: w.wrongCount,
  }));
}

// --- Safe localStorage I/O ---

export function loadDailyStudyLog(): DailyStudyLog {
  try {
    const raw = window.localStorage.getItem(STORAGE_DAILY_STUDY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as DailyStudyLog) : {};
  } catch {
    return {};
  }
}

export function saveDailyStudyLog(log: DailyStudyLog): void {
  try {
    window.localStorage.setItem(STORAGE_DAILY_STUDY_KEY, JSON.stringify(log));
  } catch {
    // ignore storage errors
  }
}

export function loadDailyGoal(): DailyGoalOption {
  try {
    const raw = Number(window.localStorage.getItem(STORAGE_DAILY_GOAL_KEY));
    if (raw === 10 || raw === 20 || raw === 30) return raw;
  } catch {
    // ignore
  }
  return 10;
}

export function saveDailyGoal(goal: DailyGoalOption): void {
  try {
    window.localStorage.setItem(STORAGE_DAILY_GOAL_KEY, String(goal));
  } catch {
    // ignore
  }
}

export function loadCompletedLessons(curriculum: HskCurriculum): number[] {
  try {
    const raw = window.localStorage.getItem(getCompletedLessonsStorageKey(curriculum));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.map(Number).filter((n) => Number.isFinite(n) && n > 0))].sort(
      (a, b) => a - b
    );
  } catch {
    return [];
  }
}

export function saveCompletedLessons(
  curriculum: HskCurriculum,
  list: number[]
): void {
  try {
    window.localStorage.setItem(
      getCompletedLessonsStorageKey(curriculum),
      JSON.stringify(list)
    );
  } catch {
    // ignore
  }
}

export function loadWrongWordsMap(): WrongWordsMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_WRONG_WORDS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as WrongWordsMap) : {};
  } catch {
    return {};
  }
}

export function saveWrongWordsMap(map: WrongWordsMap): void {
  try {
    window.localStorage.setItem(STORAGE_WRONG_WORDS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}
