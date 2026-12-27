/**
 * Quick Drill 5-Minute Sprint Engine (#6).
 *
 * Generates a 10-question mixed sprint from real learner data:
 * - Up to 4 SRS due words (when available)
 * - Up to 3 wrong words (from wrongWordsMap)
 * - Remainder filled from completed lessons first, then loaded HSK 3/4 vocabulary
 *
 * Interleaves 3 active recall question formats:
 * 1. `meaning_mc`: Hanzi -> choose Vietnamese meaning (4 options)
 * 2. `listening_mc`: Audio zh-CN -> choose Hanzi (4 options)
 * 3. `short_fill`: Context sentence with `____` blank -> type Hanzi/toneless Pinyin OR tap a quick chip
 */

import { HskCurriculum, LessonData } from '../types/lesson';
import { FlashcardItem } from './flashcardEngine';
import { normalizePinyinCompact } from './globalSearchEngine';
import { WrongWordRecord } from './studyProgress';

export const QUICK_DRILL_TOTAL = 10;
export const MAX_SRS_DUE_SLOTS = 4;
export const MAX_WRONG_SLOTS = 3;

export type QuickDrillSource =
  | 'srs_due'
  | 'wrong_word'
  | 'completed_lesson'
  | 'curriculum_pool';

export type QuickDrillQuestionType =
  | 'meaning_mc'
  | 'listening_mc'
  | 'short_fill';

export interface QuickDrillWord {
  hanzi: string;
  pinyin: string;
  pos: string;
  meaning: string;
  hanViet?: string;
  hskLevel: string;
  curriculum: HskCurriculum;
  lessonId: number;
  exampleCn?: string;
  examplePinyin?: string;
  exampleVn?: string;
  source: QuickDrillSource;
}

export interface QuickDrillOption {
  id: string;
  label: string;
  sublabel?: string;
  isCorrect: boolean;
}

export interface QuickDrillQuestion {
  index: number; // 0..9
  id: string;
  type: QuickDrillQuestionType;
  word: QuickDrillWord;
  options: QuickDrillOption[]; // 4 options for meaning_mc & listening_mc, 4 quick chips for short_fill
  fillSentenceCn?: string; // e.g. "我已经办好 ____ 了。"
  fillSentenceVn?: string;
  fillSentenceFullCn?: string;
}

export interface QuickDrillSessionParams {
  hsk3Lessons: Record<number, LessonData>;
  hsk4Lessons: Record<number, LessonData>;
  srsDueCards?: FlashcardItem[];
  wrongWords?: WrongWordRecord[];
  completedHsk3?: number[];
  completedHsk4?: number[];
  totalQuestions?: number;
  seed?: number;
}

export interface QuickDrillSessionResult {
  questions: QuickDrillQuestion[];
  sourceCounts: Record<QuickDrillSource, number>;
}

const QUESTION_TYPE_CADENCE: QuickDrillQuestionType[] = [
  'meaning_mc',
  'listening_mc',
  'short_fill',
  'meaning_mc',
  'listening_mc',
  'short_fill',
  'meaning_mc',
  'listening_mc',
  'short_fill',
  'meaning_mc',
];

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function collectPoolWords(
  hsk3Lessons: Record<number, LessonData>,
  hsk4Lessons: Record<number, LessonData>
): QuickDrillWord[] {
  const pool: QuickDrillWord[] = [];
  const seen = new Set<string>();

  const ingest = (curriculum: HskCurriculum, map: Record<number, LessonData>) => {
    const defaultHsk = curriculum === 'hsk4' ? 'HSK 4' : 'HSK 3';
    const sorted = Object.values(map).sort((a, b) => a.id - b.id);
    for (const lesson of sorted) {
      for (const vocab of lesson.vocabulary ?? []) {
        const hanzi = vocab.hanzi?.trim();
        if (!hanzi || seen.has(hanzi)) continue;
        seen.add(hanzi);

        // Prefer an example sentence that actually contains the target hanzi for short_fill
        let matchingExample = vocab.examples?.find((ex) => ex.cn.includes(hanzi));
        if (!matchingExample) {
          for (const text of lesson.texts ?? []) {
            const matchingLine = text.lines?.find((l) => l.cn.includes(hanzi));
            if (matchingLine) {
              matchingExample = {
                cn: matchingLine.cn,
                pinyin: matchingLine.pinyin,
                vn: matchingLine.vn,
              };
              break;
            }
          }
        }
        const fallbackExample = matchingExample ?? vocab.examples?.[0];

        pool.push({
          hanzi,
          pinyin: vocab.pinyin ?? '',
          pos: vocab.pos ?? '',
          meaning: vocab.meaning ?? '',
          hanViet: vocab.hanViet,
          hskLevel: vocab.hskLevel ?? defaultHsk,
          curriculum,
          lessonId: lesson.id,
          exampleCn: fallbackExample?.cn,
          examplePinyin: fallbackExample?.pinyin,
          exampleVn: fallbackExample?.vn,
          source: 'curriculum_pool',
        });
      }
    }
  };

  ingest('hsk3', hsk3Lessons);
  ingest('hsk4', hsk4Lessons);
  return pool;
}

function buildBlankedSentence(word: QuickDrillWord): {
  blankedCn: string;
  fullCn: string;
  vn: string;
} {
  if (word.exampleCn && word.exampleCn.includes(word.hanzi)) {
    return {
      blankedCn: word.exampleCn.replace(word.hanzi, ' ____ '),
      fullCn: word.exampleCn,
      vn: word.exampleVn || word.meaning,
    };
  }
  const posTag = word.pos ? ` (${word.pos})` : '';
  return {
    blankedCn: `请写出对应词语：____${posTag}`,
    fullCn: word.hanzi,
    vn: word.meaning,
  };
}

/**
 * Checks whether a user's typed short-fill response matches the target Hanzi
 * OR its toneless/toned Pinyin (case & whitespace insensitive).
 */
export function checkShortFillAnswer(
  userInput: string,
  targetHanzi: string,
  targetPinyin: string
): boolean {
  const cleaned = userInput.trim();
  if (!cleaned) return false;
  if (cleaned === targetHanzi.trim()) return true;

  const inputCompact = normalizePinyinCompact(cleaned);
  const targetCompact = normalizePinyinCompact(targetPinyin);
  if (inputCompact.length > 0 && targetCompact.length > 0 && inputCompact === targetCompact) {
    return true;
  }
  return false;
}

/**
 * Builds a complete 10-question mixed Quick Drill sprint session.
 */
export function buildQuickDrillSession({
  hsk3Lessons,
  hsk4Lessons,
  srsDueCards = [],
  wrongWords = [],
  completedHsk3 = [],
  completedHsk4 = [],
  totalQuestions = QUICK_DRILL_TOTAL,
  seed = Date.now(),
}: QuickDrillSessionParams): QuickDrillSessionResult {
  const rng = createSeededRandom(seed);
  const fullPool = collectPoolWords(hsk3Lessons, hsk4Lessons);
  const poolByHanzi = new Map<string, QuickDrillWord>();
  for (const w of fullPool) {
    poolByHanzi.set(w.hanzi, w);
  }

  const targetCount = Math.min(Math.max(1, totalQuestions), fullPool.length);
  const selected: QuickDrillWord[] = [];
  const usedHanzi = new Set<string>();

  const tryPick = (word: QuickDrillWord, source: QuickDrillSource): boolean => {
    const hanzi = word.hanzi.trim();
    if (!hanzi || usedHanzi.has(hanzi) || selected.length >= targetCount) {
      return false;
    }
    const enriched = poolByHanzi.get(hanzi);
    usedHanzi.add(hanzi);
    selected.push({
      ...(enriched ?? word),
      source,
    });
    return true;
  };

  // 1. Priority A: Up to 4 SRS due cards
  let srsPicked = 0;
  for (const card of shuffleWithRng(srsDueCards, rng)) {
    if (srsPicked >= MAX_SRS_DUE_SLOTS) break;
    const ok = tryPick(
      {
        hanzi: card.hanzi,
        pinyin: card.pinyin,
        pos: card.pos,
        meaning: card.meaning,
        hanViet: card.hanViet,
        hskLevel: card.hskLevel || (card.curriculum === 'hsk4' ? 'HSK 4' : 'HSK 3'),
        curriculum: card.curriculum ?? 'hsk3',
        lessonId: card.lessonId ?? 1,
        exampleCn: card.exampleCn,
        examplePinyin: card.examplePinyin,
        exampleVn: card.exampleVn,
        source: 'srs_due',
      },
      'srs_due'
    );
    if (ok) srsPicked += 1;
  }

  // 2. Priority B: Up to 3 wrong words (most frequent mistakes first with gentle shuffle)
  let wrongPicked = 0;
  const sortedWrongs = [...wrongWords].sort((a, b) => b.wrongCount - a.wrongCount);
  for (const ww of sortedWrongs) {
    if (wrongPicked >= MAX_WRONG_SLOTS) break;
    const ok = tryPick(
      {
        hanzi: ww.hanzi,
        pinyin: ww.pinyin,
        pos: ww.pos,
        meaning: ww.meaning,
        hanViet: ww.hanViet,
        hskLevel: ww.hskLevel || (ww.curriculum === 'hsk4' ? 'HSK 4' : 'HSK 3'),
        curriculum: ww.curriculum,
        lessonId: ww.lessonId,
        exampleCn: ww.exampleCn,
        examplePinyin: ww.examplePinyin,
        exampleVn: ww.exampleVn,
        source: 'wrong_word',
      },
      'wrong_word'
    );
    if (ok) wrongPicked += 1;
  }

  // 3. Priority C: Random words from completed lessons
  const completed3Set = new Set(completedHsk3);
  const completed4Set = new Set(completedHsk4);
  const completedPool = fullPool.filter(
    (w) =>
      (w.curriculum === 'hsk3' && completed3Set.has(w.lessonId)) ||
      (w.curriculum === 'hsk4' && completed4Set.has(w.lessonId))
  );
  for (const w of shuffleWithRng(completedPool, rng)) {
    if (selected.length >= targetCount) break;
    tryPick(w, 'completed_lesson');
  }

  // 4. Priority D: Fallback from all loaded HSK 3/4 lessons
  for (const w of shuffleWithRng(fullPool, rng)) {
    if (selected.length >= targetCount) break;
    tryPick(w, 'curriculum_pool');
  }

  // Shuffle final selected order so SRS / wrong / general words feel naturally mixed
  const orderedWords = shuffleWithRng(selected, rng);

  const sourceCounts: Record<QuickDrillSource, number> = {
    srs_due: 0,
    wrong_word: 0,
    completed_lesson: 0,
    curriculum_pool: 0,
  };

  const questions: QuickDrillQuestion[] = orderedWords.map((word, index) => {
    sourceCounts[word.source] += 1;
    const type = QUESTION_TYPE_CADENCE[index % QUESTION_TYPE_CADENCE.length];

    // Pick 3 unique distractors from the full vocabulary pool
    const distractorCandidates = shuffleWithRng(
      fullPool.filter(
        (cand) =>
          cand.hanzi !== word.hanzi &&
          cand.meaning.trim().toLowerCase() !== word.meaning.trim().toLowerCase()
      ),
      rng
    ).slice(0, 3);

    if (type === 'meaning_mc') {
      const options = shuffleWithRng(
        [
          {
            id: `${index}-correct`,
            label: word.meaning,
            isCorrect: true,
          },
          ...distractorCandidates.map((d, dIdx) => ({
            id: `${index}-dist-${dIdx}`,
            label: d.meaning,
            isCorrect: false,
          })),
        ],
        rng
      );
      return {
        index,
        id: `qd-${index}-${word.hanzi}`,
        type,
        word,
        options,
      };
    }

    if (type === 'listening_mc') {
      const options = shuffleWithRng(
        [
          {
            id: `${index}-correct`,
            label: word.hanzi,
            sublabel: word.pinyin,
            isCorrect: true,
          },
          ...distractorCandidates.map((d, dIdx) => ({
            id: `${index}-dist-${dIdx}`,
            label: d.hanzi,
            sublabel: d.pinyin,
            isCorrect: false,
          })),
        ],
        rng
      );
      return {
        index,
        id: `qd-${index}-${word.hanzi}`,
        type,
        word,
        options,
      };
    }

    // short_fill
    const blankInfo = buildBlankedSentence(word);
    const quickChips = shuffleWithRng(
      [
        {
          id: `${index}-chip-correct`,
          label: word.hanzi,
          sublabel: word.pinyin,
          isCorrect: true,
        },
        ...distractorCandidates.map((d, dIdx) => ({
          id: `${index}-chip-dist-${dIdx}`,
          label: d.hanzi,
          sublabel: d.pinyin,
          isCorrect: false,
        })),
      ],
      rng
    );

    return {
      index,
      id: `qd-${index}-${word.hanzi}`,
      type,
      word,
      options: quickChips,
      fillSentenceCn: blankInfo.blankedCn,
      fillSentenceVn: blankInfo.vn,
      fillSentenceFullCn: blankInfo.fullCn,
    };
  });

  return { questions, sourceCounts };
}
