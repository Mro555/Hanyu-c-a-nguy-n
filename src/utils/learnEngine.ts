import {
  checkDictationAnswer,
  FlashcardItem,
  normalizeVietnameseForCompare,
  shuffleArray,
} from './flashcardEngine';

export type LearnGradeStatus = 'exact' | 'partial' | 'wrong';

export interface LearnGradeResult {
  status: LearnGradeStatus;
  /** Whether the algorithm counts this answer as correct by default (exact or partial). */
  isCorrect: boolean;
  /** Distinct Vietnamese meanings parsed from the card (for display/debugging). */
  parsedMeanings: string[];
  /** Number of target meaning parts matched by the learner's input. */
  matchedPartCount: number;
}

export interface LearnWordProgress {
  passedFirstRound: boolean;
  /** Remaining consecutive correct answers required to master this word (after Round 1). */
  remainingStreak: number;
  everWrong: boolean;
}

export interface LearnSessionState {
  allWords: string[];
  firstRoundQueue: string[];
  progress: Record<string, LearnWordProgress>;
  currentWord: string | null;
  lastAskedWord: string | null;
  masteredWords: string[];
  answeredCount: number;
  correctCount: number;
}

export interface LearnSegmentInfo {
  index: number;
  /** Number of filled mini-slots in this segment (0..7). */
  filledSlots: number;
  /** Total mini-slots in this segment (always 7). */
  totalSlots: number;
  /** True once all 7 answers in this segment are completed (or session finished). */
  isCompleted: boolean;
  /** True if this is the segment currently being filled. */
  isCurrent: boolean;
}

export const LEARN_SEGMENT_SIZE = 7;

/**
 * Normalize a Vietnamese string for Learn Mode grading:
 * lowercase, strip accents/punctuation/extra spaces while keeping alphanumeric tokens.
 */
function normalizeLearnVietnamese(text: string): string {
  return normalizeVietnameseForCompare(text);
}

/**
 * Split a Vietnamese meaning string by comma `,`, semicolon `;` / `；`, or slash `/`
 * into distinct clean candidate meanings (preserving both raw and parenthetical-stripped variants).
 */
export function parseVietnameseMeanings(targetMeaning: string): string[] {
  const rawParts = targetMeaning
    .split(/[,;；/]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);

  const unique: string[] = [];
  const seenNorm = new Set<string>();
  for (const part of rawParts) {
    const norm = normalizeLearnVietnamese(part);
    if (!norm || seenNorm.has(norm)) continue;
    seenNorm.add(norm);
    unique.push(part);
  }
  return unique;
}

/**
 * Check if a normalized user meaning chunk matches a target meaning part
 * (allowing optional parenthetical explanations in the target part to be omitted).
 */
function doesChunkMatchMeaningPart(normUserChunk: string, rawTargetPart: string): boolean {
  if (!normUserChunk) return false;
  const normRaw = normalizeLearnVietnamese(rawTargetPart);
  const normNoParens = normalizeLearnVietnamese(
    rawTargetPart.replace(/\([^)]*\)/g, ' ')
  );

  if (normRaw && normUserChunk === normRaw) return true;
  if (normNoParens && normUserChunk === normNoParens) return true;

  // Forgiving check for single-word core inside a short 2-word Vietnamese verb/noun phrase (e.g. "sốt" -> "bị sốt")
  const candidates = [normNoParens, normRaw].filter((c) => c.length >= 2);
  for (const cand of candidates) {
    if (normUserChunk.length >= 3 && cand.length >= 3) {
      const candWords = cand.split(' ');
      const userWords = normUserChunk.split(' ');
      if (
        candWords.length <= 2 &&
        userWords.every((uw) => candWords.includes(uw)) &&
        normUserChunk.length >= cand.length * 0.45
      ) {
        return true;
      }
    }
  }

  return false;
}

/**
 * 3-state Vietnamese meaning grader for Learn Mode:
 * - 'exact': matches the entire meaning (or all distinct meaning parts in any order, or the sole meaning).
 * - 'partial': target has >= 2 meanings and user accurately entered a non-empty strict subset of them.
 * - 'wrong': empty, unrelated, or contains unmatched incorrect parts.
 */
export function gradeVietnameseMeaningAnswer(
  userInput: string,
  targetMeaning: string
): LearnGradeResult {
  const parsedMeanings = parseVietnameseMeanings(targetMeaning);
  const normUserFull = normalizeLearnVietnamese(userInput);

  if (!normUserFull) {
    return {
      status: 'wrong',
      isCorrect: false,
      parsedMeanings,
      matchedPartCount: 0,
    };
  }

  const normTargetFull = normalizeLearnVietnamese(targetMeaning);
  const normTargetNoParens = normalizeLearnVietnamese(
    targetMeaning.replace(/\([^)]*\)/g, ' ')
  );

  // 1. Direct full match (case, punctuation, extra whitespace, optional parenthetical note)
  if (
    (normTargetFull && normUserFull === normTargetFull) ||
    (normTargetNoParens && normUserFull === normTargetNoParens)
  ) {
    return {
      status: 'exact',
      isCorrect: true,
      parsedMeanings,
      matchedPartCount: Math.max(1, parsedMeanings.length),
    };
  }

  // 2. Single-meaning card: any match to that sole meaning counts as 'exact'
  if (parsedMeanings.length <= 1) {
    const sole = parsedMeanings[0] ?? targetMeaning;
    const matched = doesChunkMatchMeaningPart(normUserFull, sole);
    return {
      status: matched ? 'exact' : 'wrong',
      isCorrect: matched,
      parsedMeanings,
      matchedPartCount: matched ? 1 : 0,
    };
  }

  // 3. Multi-meaning card: split user's answer by `,`, `;`, `/` and match each chunk
  const userChunks = userInput
    .split(/[,;；/]+/)
    .map((c) => normalizeLearnVietnamese(c))
    .filter((c) => c.length > 0);

  if (userChunks.length === 0) {
    return {
      status: 'wrong',
      isCorrect: false,
      parsedMeanings,
      matchedPartCount: 0,
    };
  }

  const matchedIndices = new Set<number>();
  let allUserChunksValid = true;

  for (const chunk of userChunks) {
    let chunkMatchedAny = false;
    for (let i = 0; i < parsedMeanings.length; i++) {
      if (doesChunkMatchMeaningPart(chunk, parsedMeanings[i])) {
        matchedIndices.add(i);
        chunkMatchedAny = true;
      }
    }
    if (!chunkMatchedAny) {
      allUserChunksValid = false;
      break;
    }
  }

  // Fallback: user may have typed multiple meanings separated by spaces instead of commas (e.g. "sau này sau khi")
  if (!allUserChunksValid && userChunks.length === 1) {
    const joinedTargetNoParens = parsedMeanings
      .map((m) => normalizeLearnVietnamese(m.replace(/\([^)]*\)/g, ' ')))
      .filter(Boolean)
      .join(' ');
    if (joinedTargetNoParens && normUserFull === joinedTargetNoParens) {
      return {
        status: 'exact',
        isCorrect: true,
        parsedMeanings,
        matchedPartCount: parsedMeanings.length,
      };
    }
  }

  if (!allUserChunksValid || matchedIndices.size === 0) {
    return {
      status: 'wrong',
      isCorrect: false,
      parsedMeanings,
      matchedPartCount: 0,
    };
  }

  if (matchedIndices.size >= parsedMeanings.length) {
    return {
      status: 'exact',
      isCorrect: true,
      parsedMeanings,
      matchedPartCount: matchedIndices.size,
    };
  }

  return {
    status: 'partial',
    isCorrect: true,
    parsedMeanings,
    matchedPartCount: matchedIndices.size,
  };
}

/**
 * Grade Learn Mode input for either direction ('hanzi_to_vn' or 'vn_to_hanzi').
 */
export function gradeLearnAnswer(
  direction: 'hanzi_to_vn' | 'vn_to_hanzi',
  userInput: string,
  card: Pick<FlashcardItem, 'hanzi' | 'pinyin' | 'meaning'>
): LearnGradeResult {
  if (direction === 'hanzi_to_vn') {
    return gradeVietnameseMeaningAnswer(userInput, card.meaning);
  }
  const ok = checkDictationAnswer(userInput, card.hanzi, card.pinyin);
  return {
    status: ok ? 'exact' : 'wrong',
    isCorrect: ok,
    parsedMeanings: [card.hanzi],
    matchedPartCount: ok ? 1 : 0,
  };
}

/**
 * Initialize a smart Learn Mode session:
 * - Shuffles all N words for Round 1 sweep (`passedFirstRound: false`).
 * - Asks all N words once before entering random non-adjacent review rounds.
 */
export function createLearnSessionState(
  deck: FlashcardItem[],
  rng: () => number = Math.random
): LearnSessionState {
  const uniqueWords = Array.from(
    new Set(deck.map((c) => c.hanzi.trim()).filter(Boolean))
  );
  const shuffled = shuffleArray(uniqueWords, rng);
  const progress: Record<string, LearnWordProgress> = {};
  for (const w of shuffled) {
    progress[w] = {
      passedFirstRound: false,
      remainingStreak: 0,
      everWrong: false,
    };
  }

  return {
    allWords: shuffled,
    firstRoundQueue: shuffled.slice(1),
    progress,
    currentWord: shuffled[0] ?? null,
    lastAskedWord: null,
    masteredWords: [],
    answeredCount: 0,
    correctCount: 0,
  };
}

/**
 * Advance the Learn Mode session after the learner finishes reviewing feedback
 * (using the final effective verdict after any Tab override).
 *
 * Rules:
 * - Round 1 (`!passedFirstRound`):
 *   - Correct -> `remainingStreak = 1` (1 non-adjacent confirmation later).
 *   - Wrong   -> `remainingStreak = 2` (2 consecutive non-adjacent confirmations later).
 * - Round 2+ (`passedFirstRound`):
 *   - Correct -> `remainingStreak -= 1`; when `0`, word is mastered!
 *   - Wrong   -> reset `remainingStreak = 2`!
 * - Selection:
 *   - Finish all N words of Round 1 first.
 *   - Then pick randomly from words with `remainingStreak > 0`, NEVER picking `lastAskedWord`
 *     back-to-back unless only 1 unmastered word remains in the entire deck.
 */
export function advanceLearnSessionState(
  state: LearnSessionState,
  effectiveCorrect: boolean,
  rng: () => number = Math.random
): LearnSessionState {
  if (!state.currentWord) return state;

  const word = state.currentWord;
  const prevProgress = state.progress[word] ?? {
    passedFirstRound: false,
    remainingStreak: 0,
    everWrong: false,
  };

  const nextProgress: Record<string, LearnWordProgress> = { ...state.progress };
  const nextMastered = [...state.masteredWords];

  if (!prevProgress.passedFirstRound) {
    nextProgress[word] = {
      passedFirstRound: true,
      remainingStreak: effectiveCorrect ? 1 : 2,
      everWrong: !effectiveCorrect,
    };
  } else if (effectiveCorrect) {
    const nextStreak = Math.max(0, prevProgress.remainingStreak - 1);
    nextProgress[word] = {
      ...prevProgress,
      remainingStreak: nextStreak,
    };
    if (nextStreak === 0 && !nextMastered.includes(word)) {
      nextMastered.push(word);
    }
  } else {
    nextProgress[word] = {
      ...prevProgress,
      remainingStreak: 2,
      everWrong: true,
    };
  }

  const nextAnsweredCount = state.answeredCount + 1;
  const nextCorrectCount = state.correctCount + (effectiveCorrect ? 1 : 0);
  const nextLastAskedWord = word;

  // Step 1: Finish sweeping all N words in Round 1 first
  if (state.firstRoundQueue.length > 0) {
    return {
      allWords: state.allWords,
      firstRoundQueue: state.firstRoundQueue.slice(1),
      progress: nextProgress,
      currentWord: state.firstRoundQueue[0],
      lastAskedWord: nextLastAskedWord,
      masteredWords: nextMastered,
      answeredCount: nextAnsweredCount,
      correctCount: nextCorrectCount,
    };
  }

  // Step 2: Random non-adjacent selection among unmastered words (`remainingStreak > 0`)
  const remainingCandidates = state.allWords.filter((w) => {
    const p = nextProgress[w];
    return p && p.passedFirstRound && p.remainingStreak > 0;
  });

  let nextWord: string | null = null;
  if (remainingCandidates.length === 1) {
    nextWord = remainingCandidates[0];
  } else if (remainingCandidates.length > 1) {
    const nonAdjacent = remainingCandidates.filter((w) => w !== nextLastAskedWord);
    const pool = nonAdjacent.length > 0 ? nonAdjacent : remainingCandidates;
    const pickIdx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
    nextWord = pool[pickIdx];
  }

  return {
    allWords: state.allWords,
    firstRoundQueue: [],
    progress: nextProgress,
    currentWord: nextWord,
    lastAskedWord: nextLastAskedWord,
    masteredWords: nextMastered,
    answeredCount: nextAnsweredCount,
    correctCount: nextCorrectCount,
  };
}

/**
 * Compute dynamic expected total questions (`Total`):
 * - Every word not yet asked in Round 1 requires at least 2 questions (1 in Round 1 + 1 in Round 2).
 * - Every word past Round 1 requires `remainingStreak` more questions.
 * - Whenever a wrong answer adds extra repeats, `Total` automatically increases!
 */
export function getExpectedTotalQuestions(state: LearnSessionState): number {
  let remaining = 0;
  for (const w of state.allWords) {
    const p = state.progress[w];
    if (!p || !p.passedFirstRound) {
      remaining += 2;
    } else {
      remaining += p.remainingStreak;
    }
  }
  return state.answeredCount + remaining;
}

/**
 * Compute multi-stage progress bar data where every stage (segment) contains exactly 7 mini-slots.
 * Once 7 answers in a stage are completed (or the whole session is finished), the stage turns solid green.
 */
export function getLearnSegmentProgress(
  answeredCount: number,
  expectedTotalQuestions: number,
  isFinished = false,
  segmentSize = LEARN_SEGMENT_SIZE
): LearnSegmentInfo[] {
  const safeTotal = Math.max(1, expectedTotalQuestions, answeredCount);
  const totalSegments = Math.max(1, Math.ceil(safeTotal / segmentSize));
  const currentSegmentIdx = Math.min(
    totalSegments - 1,
    Math.floor(answeredCount / segmentSize)
  );

  return Array.from({ length: totalSegments }, (_, index) => {
    const segStart = index * segmentSize;
    const segEnd = segStart + segmentSize;
    const isCompleted = isFinished || answeredCount >= segEnd;
    const filledSlots = isCompleted
      ? segmentSize
      : Math.max(0, Math.min(segmentSize, answeredCount - segStart));
    const isCurrent = !isFinished && index === currentSegmentIdx;

    return {
      index,
      filledSlots,
      totalSlots: segmentSize,
      isCompleted,
      isCurrent,
    };
  });
}
