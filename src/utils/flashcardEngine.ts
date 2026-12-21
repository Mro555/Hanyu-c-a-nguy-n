import {
  BookmarkedWord,
  DictionaryEntry,
  HskCurriculum,
  LessonData,
} from '../types/lesson';

export type FlashcardScope = 'current' | 'bookmarks' | 'all';

export type FlashcardStudyMode =
  | 'flashcard'
  | 'combined'
  | 'speaking'
  | 'dialogue'
  | 'grammar'
  | 'reading'
  | 'learn'
  | 'test_game'
  | 'dictation';

export interface FlashcardItem {
  hanzi: string;
  pinyin: string;
  pos: string;
  meaning: string;
  hanViet?: string;
  hskLevel?: string;
  exampleCn?: string;
  examplePinyin?: string;
  exampleVn?: string;
  lessonId?: number;
  curriculum?: HskCurriculum;
  wrongCount?: number;
}

export interface SpokenCharDiff {
  char: string;
  matched: boolean;
}

export interface SpokenEvalResult {
  diffs: SpokenCharDiff[];
  matchedCount: number;
  totalCount: number;
  accuracy: number;
}

export interface CombinedQuestion {
  id: string;
  kind: 'flip' | 'choice' | 'dictation' | 'fill_example';
  card: FlashcardItem;
  options?: string[];
  correctAnswer: string;
  sentenceBefore?: string;
  sentenceAfter?: string;
  sentenceVn?: string;
}

export interface MatchTile {
  id: string;
  pairKey: string;
  kind: 'hanzi' | 'meaning';
  text: string;
  subText?: string;
}

const CJK_CHAR_RE = /[\u4e00-\u9fff]/;

const PINYIN_DIACRITIC_MAP: Record<string, string> = {
  ā: 'a', á: 'a', ǎ: 'a', à: 'a',
  ē: 'e', é: 'e', ě: 'e', è: 'e',
  ī: 'i', í: 'i', ǐ: 'i', ì: 'i',
  ō: 'o', ó: 'o', ǒ: 'o', ò: 'o',
  ū: 'u', ú: 'u', ǔ: 'u', ù: 'u',
  ǖ: 'u', ǘ: 'u', ǚ: 'u', ǜ: 'u', ü: 'u',
};

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Build a deduplicated flashcard deck based on the selected study scope.
 */
export function buildFlashcardDeck(
  scope: FlashcardScope,
  currentLesson: LessonData,
  bookmarks: BookmarkedWord[],
  lessonsMap: Record<number, LessonData>
): FlashcardItem[] {
  const seen = new Set<string>();
  const deck: FlashcardItem[] = [];

  const pushUnique = (item: FlashcardItem) => {
    const key = item.hanzi.trim();
    if (!key || seen.has(key)) return;
    seen.add(key);
    deck.push(item);
  };

  if (scope === 'current') {
    for (const v of currentLesson.vocabulary) {
      pushUnique({
        hanzi: v.hanzi,
        pinyin: v.pinyin,
        pos: v.pos,
        meaning: v.meaning,
        hanViet: v.hanViet,
        hskLevel: v.hskLevel ?? 'HSK 3',
        exampleCn: v.examples[0]?.cn,
        examplePinyin: v.examples[0]?.pinyin,
        exampleVn: v.examples[0]?.vn,
        lessonId: currentLesson.id,
      });
    }
    return deck;
  }

  if (scope === 'bookmarks') {
    for (const b of bookmarks) {
      pushUnique({
        hanzi: b.hanzi,
        pinyin: b.pinyin,
        pos: b.pos,
        meaning: b.meaning,
        hanViet: b.hanViet,
        hskLevel: b.hskLevel ?? 'HSK 3',
        exampleCn: b.example?.cn,
        examplePinyin: b.example?.pinyin,
        exampleVn: b.example?.vn,
        lessonId: b.lessonId,
      });
    }
    return deck;
  }

  // scope === 'all': all loaded lessons sorted by lesson id
  const sortedLessons = Object.values(lessonsMap).sort((a, b) => a.id - b.id);
  for (const lesson of sortedLessons) {
    for (const v of lesson.vocabulary) {
      pushUnique({
        hanzi: v.hanzi,
        pinyin: v.pinyin,
        pos: v.pos,
        meaning: v.meaning,
        hanViet: v.hanViet,
        hskLevel: v.hskLevel ?? 'HSK 3',
        exampleCn: v.examples[0]?.cn,
        examplePinyin: v.examples[0]?.pinyin,
        exampleVn: v.examples[0]?.vn,
        lessonId: lesson.id,
      });
    }
  }
  return deck;
}

/**
 * Strip punctuation and whitespace, keeping CJK characters and digits/letters for exact Chinese comparison.
 */
export function normalizeChineseForCompare(text: string): string {
  return text
    .replace(/[\s，。！？、；：“”‘’（）().,!?;:\-—…·《》【】\[\]]+/g, '')
    .trim();
}

/**
 * Strip tone marks, spaces, and punctuation from a Pinyin string for flexible comparison.
 */
export function normalizePinyinForCompare(text: string): string {
  return text
    .toLowerCase()
    .split('')
    .map((ch) => PINYIN_DIACRITIC_MAP[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Compare spoken Chinese text against a target Chinese word/sentence character by character.
 * Uses Longest Common Subsequence (LCS) over CJK characters so a single extra/missed syllable
 * does not misalign the entire rest of the sentence.
 */
export function diffSpokenChinese(target: string, spoken: string): SpokenEvalResult {
  const targetChars = Array.from(target).filter((ch) => CJK_CHAR_RE.test(ch));
  const spokenChars = Array.from(spoken).filter((ch) => CJK_CHAR_RE.test(ch));

  const n = targetChars.length;
  const m = spokenChars.length;
  if (n === 0) {
    return { diffs: [], matchedCount: 0, totalCount: 0, accuracy: 0 };
  }

  // Standard LCS DP table
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      if (targetChars[i] === spokenChars[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const matchedFlags = new Array<boolean>(n).fill(false);
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (targetChars[i] === spokenChars[j]) {
      matchedFlags[i] = true;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }

  const diffs: SpokenCharDiff[] = targetChars.map((char, idx) => ({
    char,
    matched: matchedFlags[idx],
  }));
  const matchedCount = diffs.filter((d) => d.matched).length;
  const accuracy = Math.round((matchedCount / n) * 100);

  return { diffs, matchedCount, totalCount: n, accuracy };
}

/**
 * Check if a learner's dictation/typed input matches the target Hanzi OR Pinyin (with/without tone marks).
 */
export function checkDictationAnswer(
  userInput: string,
  targetHanzi: string,
  targetPinyin: string
): boolean {
  const trimmed = userInput.trim();
  if (!trimmed) return false;

  const cleanInputCn = normalizeChineseForCompare(trimmed);
  const cleanTargetCn = normalizeChineseForCompare(targetHanzi);
  if (cleanTargetCn && cleanInputCn === cleanTargetCn) {
    return true;
  }

  const cleanInputPy = normalizePinyinForCompare(trimmed);
  const cleanTargetPy = normalizePinyinForCompare(targetPinyin);
  if (cleanTargetPy && cleanInputPy === cleanTargetPy) {
    return true;
  }

  return false;
}

/**
 * Build 4 distinct answer choices containing the correct answer plus distractors from the deck.
 */
export function buildMultipleChoiceOptions(
  correctValue: string,
  candidatePool: string[],
  count = 4,
  rng: () => number = Math.random
): string[] {
  const uniqueDistractors = Array.from(
    new Set(
      candidatePool
        .map((v) => v.trim())
        .filter((v) => v.length > 0 && v !== correctValue.trim())
    )
  );
  const picked = shuffleArray(uniqueDistractors, rng).slice(0, Math.max(0, count - 1));
  return shuffleArray([correctValue, ...picked], rng);
}

/**
 * Build a mixed Combined study session (flip -> multiple choice -> dictation -> fill example).
 */
export function buildCombinedSession(
  deck: FlashcardItem[],
  maxItems = 12,
  rng: () => number = Math.random
): CombinedQuestion[] {
  if (deck.length === 0) return [];
  const sampled = shuffleArray(deck, rng).slice(0, Math.min(maxItems, deck.length));
  const meaningPool = deck.map((c) => c.meaning);
  const hanziPool = deck.map((c) => c.hanzi);

  return sampled.map((card, idx) => {
    const slot = idx % 4;
    if (slot === 0) {
      return {
        id: `comb-flip-${idx}-${card.hanzi}`,
        kind: 'flip',
        card,
        correctAnswer: card.meaning,
      };
    }
    if (slot === 1) {
      return {
        id: `comb-choice-${idx}-${card.hanzi}`,
        kind: 'choice',
        card,
        options: buildMultipleChoiceOptions(card.meaning, meaningPool, 4, rng),
        correctAnswer: card.meaning,
      };
    }
    if (slot === 2) {
      return {
        id: `comb-dict-${idx}-${card.hanzi}`,
        kind: 'dictation',
        card,
        options: buildMultipleChoiceOptions(card.hanzi, hanziPool, 4, rng),
        correctAnswer: card.hanzi,
      };
    }

    // slot === 3: fill in example sentence if available, otherwise choice
    if (card.exampleCn && card.exampleCn.includes(card.hanzi)) {
      const splitIdx = card.exampleCn.indexOf(card.hanzi);
      return {
        id: `comb-fill-${idx}-${card.hanzi}`,
        kind: 'fill_example',
        card,
        options: buildMultipleChoiceOptions(card.hanzi, hanziPool, 4, rng),
        correctAnswer: card.hanzi,
        sentenceBefore: card.exampleCn.slice(0, splitIdx),
        sentenceAfter: card.exampleCn.slice(splitIdx + card.hanzi.length),
        sentenceVn: card.exampleVn,
      };
    }

    return {
      id: `comb-choice-fb-${idx}-${card.hanzi}`,
      kind: 'choice',
      card,
      options: buildMultipleChoiceOptions(card.meaning, meaningPool, 4, rng),
      correctAnswer: card.meaning,
    };
  });
}

/**
 * Build shuffled matching tiles (Hanzi + Meaning) for the Match Game.
 */
export function buildMatchPairs(
  deck: FlashcardItem[],
  pairCount = 6,
  rng: () => number = Math.random
): MatchTile[] {
  const chosen = shuffleArray(deck, rng).slice(0, Math.min(pairCount, deck.length));
  const tiles: MatchTile[] = [];
  chosen.forEach((card, idx) => {
    const pairKey = `pair-${idx}-${card.hanzi}`;
    tiles.push({
      id: `${pairKey}-h`,
      pairKey,
      kind: 'hanzi',
      text: card.hanzi,
      subText: card.pinyin,
    });
    tiles.push({
      id: `${pairKey}-m`,
      pairKey,
      kind: 'meaning',
      text: card.meaning,
    });
  });
  return shuffleArray(tiles, rng);
}

/**
 * Segment a Chinese phrase/sentence into clickable tiles for the Dictation tile-assembly mode.
 * For short words (<= 4 chars), splits into individual characters so the learner actively orders them.
 * For longer sentences, segments by dictionary words so tile count stays ergonomic (4–12 tiles).
 */
export function buildDictationTiles(
  sentence: string,
  dict: Record<string, DictionaryEntry>,
  rng: () => number = Math.random
): { ordered: string[]; shuffled: { id: string; text: string }[] } {
  const clean = normalizeChineseForCompare(sentence);
  const chars = Array.from(clean).filter((ch) => CJK_CHAR_RE.test(ch));
  if (chars.length <= 4) {
    const ordered = chars;
    const tileObjs = ordered.map((text, idx) => ({ id: `t-${idx}-${text}`, text }));
    return { ordered, shuffled: ensureNotIdenticalOrder(tileObjs, ordered, rng) };
  }

  // Segment longer sentences greedily using dictionary up to length 3
  const ordered: string[] = [];
  let i = 0;
  while (i < chars.length) {
    let matched = false;
    const upper = Math.min(3, chars.length - i);
    for (let len = upper; len >= 2; len--) {
      const cand = chars.slice(i, i + len).join('');
      if (dict[cand]) {
        ordered.push(cand);
        i += len;
        matched = true;
        break;
      }
    }
    if (!matched) {
      ordered.push(chars[i]);
      i += 1;
    }
  }

  const tileObjs = ordered.map((text, idx) => ({ id: `t-${idx}-${text}`, text }));
  return { ordered, shuffled: ensureNotIdenticalOrder(tileObjs, ordered, rng) };
}

function ensureNotIdenticalOrder(
  tiles: { id: string; text: string }[],
  ordered: string[],
  rng: () => number
): { id: string; text: string }[] {
  if (tiles.length <= 1) return tiles;
  let shuffled = shuffleArray(tiles, rng);
  if (shuffled.map((t) => t.text).join('') === ordered.join('')) {
    shuffled = [...shuffled.slice(1), shuffled[0]];
  }
  return shuffled;
}

/* ============================================================================
   LƯỢT A PURE HELPERS — Speaking Reflection, Dialogue Tracker, Grammar Cloze
   ============================================================================ */

export interface SpeakingSampleReply {
  cn: string;
  pinyin: string;
  vn: string;
}

export interface SpeakingPromptItem {
  id: string;
  questionCn: string;
  questionPinyin: string;
  questionVn: string;
  targetCard: FlashcardItem;
  levelLabel: string;
  hintVn: string;
  sampleReplies: SpeakingSampleReply[];
}

export interface SpeakingEvalFeedback {
  usedTargetWord: boolean;
  isCompleteSentence: boolean;
  score: number;
  feedbackVn: string;
}

export interface GrammarClozeItem {
  id: string;
  before: string;
  after: string;
  fullSentenceCn: string;
  sentencePinyin: string;
  sentenceVn: string;
  answer: string;
  answerPinyin: string;
  answerPos?: string;
  answerMeaning?: string;
  grammarTitleCn: string;
  grammarTitleVn: string;
  explanationVn: string;
  formulaSummary?: string;
  sourceLabel: string;
}

export interface OfflineDialogueTurn {
  aiCn: string;
  aiPinyin: string;
  aiVn: string;
  hintVn: string;
  suggestedReplies: SpeakingSampleReply[];
}

/**
 * Generate situational Speaking reflection prompts for each target word in the deck.
 * Pulls natural questions from the lesson's texts, warmup, and target vocab examples.
 */
export function buildSpeakingPrompts(
  deck: FlashcardItem[],
  lesson: LessonData
): SpeakingPromptItem[] {
  if (deck.length === 0) return [];

  const openQuestions = lesson.texts.flatMap((t) =>
    t.openQuestions.map((q) => ({
      cn: q.questionCn,
      pinyin: q.questionPinyin,
      vn: q.questionVn,
      answerCn: q.answerCn,
      answerVn: q.answerVn,
    }))
  );

  const warmupQs = lesson.warmupQuestions;

  return deck.map((card, idx) => {
    // 1. Try matching an open question or lesson dialogue line that naturally connects to this word
    const matchingOpen = openQuestions.find(
      (q) => q.cn.includes(card.hanzi) || q.answerCn.includes(card.hanzi)
    );
    const matchingLine = lesson.texts
      .flatMap((t) => t.lines)
      .find((l) => l.cn.includes(card.hanzi));

    let questionCn: string;
    let questionPinyin: string;
    let questionVn: string;

    if (matchingOpen) {
      questionCn = matchingOpen.cn;
      questionPinyin = matchingOpen.pinyin;
      questionVn = matchingOpen.vn;
    } else if (warmupQs.length > 0 && idx < warmupQs.length) {
      questionCn = warmupQs[idx].cn;
      questionPinyin = warmupQs[idx].pinyin;
      questionVn = warmupQs[idx].vn;
    } else if (card.pos.includes('动') || card.pos.includes('đgt')) {
      questionCn = `你平时什么时候会用到“${card.hanzi}”？请说一个生活中的句子。`;
      questionPinyin = `Nǐ píngshí shénme shíhou huì yòngdào "${card.pinyin}"? Qǐng shuō yí ge shēnghuó zhōng de jùzi.`;
      questionVn = `Thường ngày khi nào bạn hay dùng đến “${card.hanzi}” (${card.meaning})? Hãy nói một câu trong đời sống.`;
    } else if (card.pos.includes('形') || card.pos.includes('tt')) {
      questionCn = `你觉得什么人或什么地方很“${card.hanzi}”？说说你的看法吧。`;
      questionPinyin = `Nǐ juéde shénme rén huò shénme dìfang hěn "${card.pinyin}"? Shuōshuo nǐ de kànfǎ ba.`;
      questionVn = `Bạn thấy người nào hoặc nơi nào rất “${card.hanzi}” (${card.meaning})? Hãy chia sẻ suy nghĩ của bạn.`;
    } else {
      questionCn = `关于“${card.hanzi}”，你能结合${lesson.titleCn}的话题说一句话吗？`;
      questionPinyin = `Guānyú "${card.pinyin}", nǐ néng jiéhé ${lesson.titlePinyin} de huàtí shuō yí jù huà ma?`;
      questionVn = `Về từ “${card.hanzi}” (${card.meaning}), bạn có thể kết hợp chủ đề bài học nói một câu không?`;
    }

    const samples: SpeakingSampleReply[] = [];
    if (card.exampleCn) {
      samples.push({
        cn: card.exampleCn,
        pinyin: card.examplePinyin ?? '',
        vn: card.exampleVn ?? '',
      });
    }
    if (matchingOpen?.answerCn && matchingOpen.answerCn !== card.exampleCn) {
      samples.push({
        cn: matchingOpen.answerCn,
        pinyin: '',
        vn: matchingOpen.answerVn,
      });
    }
    if (matchingLine && !samples.some((s) => s.cn === matchingLine.cn)) {
      samples.push({
        cn: matchingLine.cn,
        pinyin: matchingLine.pinyin,
        vn: matchingLine.vn,
      });
    }
    if (samples.length < 2) {
      samples.push({
        cn: `我觉得“${card.hanzi}”在生活中很常用。`,
        pinyin: `Wǒ juéde "${card.pinyin}" zài shēnghuó zhōng hěn chángyòng.`,
        vn: `Tôi thấy từ “${card.hanzi}” (${card.meaning}) rất hay dùng trong cuộc sống.`,
      });
    }

    const hintVn = card.exampleVn
      ? `Gợi ý tình huống: Hãy diễn đạt ý tương tự “${card.exampleVn}” và đưa từ 「${card.hanzi}」 (${card.meaning}) vào câu.`
      : `Gợi ý cấu trúc: Chủ ngữ + (thời gian/phó từ) + ${card.hanzi} (${card.meaning}) + thành phần bổ sung.`;

    return {
      id: `spk-${lesson.id}-${idx}-${card.hanzi}`,
      questionCn,
      questionPinyin,
      questionVn,
      targetCard: card,
      levelLabel: card.hskLevel ?? 'HSK 3',
      hintVn,
      sampleReplies: samples.slice(0, 3),
    };
  });
}

/**
 * Evaluate a learner's spoken or typed Speaking response against the target word.
 */
export function evaluateSpeakingResponse(
  userAnswer: string,
  targetHanzi: string,
  targetPinyin: string
): SpeakingEvalFeedback {
  const trimmed = userAnswer.trim();
  if (!trimmed) {
    return {
      usedTargetWord: false,
      isCompleteSentence: false,
      score: 0,
      feedbackVn: 'Bạn chưa nhập hoặc nói câu trả lời. Hãy thử nói một câu có chứa từ mục tiêu nhé!',
    };
  }

  const cleanCn = normalizeChineseForCompare(trimmed);
  const cleanTargetCn = normalizeChineseForCompare(targetHanzi);
  const cleanPy = normalizePinyinForCompare(trimmed);
  const cleanTargetPy = normalizePinyinForCompare(targetPinyin);

  const usedByHanzi = Boolean(cleanTargetCn && cleanCn.includes(cleanTargetCn));
  const usedByPinyin = Boolean(cleanTargetPy && cleanPy.includes(cleanTargetPy));
  const usedTargetWord = usedByHanzi || usedByPinyin;

  const cjkCount = Array.from(cleanCn).filter((ch) => CJK_CHAR_RE.test(ch)).length;
  const isCompleteSentence = cjkCount >= Math.max(4, cleanTargetCn.length + 2) || trimmed.split(/\s+/).length >= 4;

  if (usedTargetWord && isCompleteSentence) {
    return {
      usedTargetWord: true,
      isCompleteSentence: true,
      score: 100,
      feedbackVn: `Tuyệt vời! Bạn đã dùng chính xác từ 「${targetHanzi}」 trong một câu phản xạ hoàn chỉnh và tự nhiên.`,
    };
  }

  if (usedTargetWord) {
    return {
      usedTargetWord: true,
      isCompleteSentence: false,
      score: 80,
      feedbackVn: `Tốt lắm, bạn đã dùng đúng từ 「${targetHanzi}」! Hãy thử mở rộng thêm chủ ngữ hoặc hoàn cảnh để câu sinh động hơn nhé.`,
    };
  }

  return {
    usedTargetWord: false,
    isCompleteSentence,
    score: 40,
    feedbackVn: `Câu trả lời của bạn chưa xuất hiện từ mục tiêu 「${targetHanzi}」 (${targetPinyin}). Hãy thử lồng từ này vào câu nhé!`,
  };
}

/**
 * Detect which target vocabulary words appear in a learner's spoken or typed dialogue utterance.
 */
export function detectUsedTargetWords(
  utterance: string,
  targetCards: FlashcardItem[]
): string[] {
  const cleanCn = normalizeChineseForCompare(utterance);
  const cleanPy = normalizePinyinForCompare(utterance);
  if (!cleanCn && !cleanPy) return [];

  const matched: string[] = [];
  for (const card of targetCards) {
    const tCn = normalizeChineseForCompare(card.hanzi);
    const tPy = normalizePinyinForCompare(card.pinyin);
    if ((tCn && cleanCn.includes(tCn)) || (tPy && cleanPy.includes(tPy))) {
      matched.push(card.hanzi);
    }
  }
  return matched;
}

/**
 * Build a lesson-grounded scripted dialogue fallback (used only when learner explicitly selects offline textbook mode).
 */
export function buildOfflineLessonDialogue(
  lesson: LessonData,
  targetCards: FlashcardItem[],
  scenarioIdx = 0
): OfflineDialogueTurn[] {
  const texts = lesson.texts.filter((t) => t.lines.length > 0);
  const chosenText = texts.length > 0 ? texts[scenarioIdx % texts.length] : null;
  const turns: OfflineDialogueTurn[] = [];

  if (chosenText) {
    for (let i = 0; i < chosenText.lines.length; i += 2) {
      const aiLine = chosenText.lines[i];
      const replyLine = chosenText.lines[i + 1];
      const focusWord = targetCards[turns.length % Math.max(1, targetCards.length)];
      const suggestions: SpeakingSampleReply[] = [];
      if (replyLine) {
        suggestions.push({
          cn: replyLine.cn,
          pinyin: replyLine.pinyin,
          vn: replyLine.vn,
        });
      }
      if (focusWord?.exampleCn && !suggestions.some((s) => s.cn === focusWord.exampleCn)) {
        suggestions.push({
          cn: focusWord.exampleCn,
          pinyin: focusWord.examplePinyin ?? '',
          vn: focusWord.exampleVn ?? '',
        });
      }
      turns.push({
        aiCn: aiLine.cn,
        aiPinyin: aiLine.pinyin,
        aiVn: aiLine.vn,
        hintVn: replyLine
          ? `Gợi ý trả lời theo ngữ cảnh: “${replyLine.vn}”`
          : focusWord
            ? `Hãy trả lời tự nhiên và thử dùng từ 「${focusWord.hanzi}」 (${focusWord.meaning}).`
            : 'Hãy trả lời tự nhiên bằng tiếng Trung HSK 3.',
        suggestedReplies: suggestions,
      });
    }
  }

  if (turns.length === 0) {
    const firstWord = targetCards[0];
    turns.push({
      aiCn: `你好！今天我们来聊聊“${lesson.titleCn}”，你准备好了吗？`,
      aiPinyin: `Nǐ hǎo! Jīntiān wǒmen lái liáoliao "${lesson.titlePinyin}", nǐ zhǔnbèi hǎo le ma?`,
      aiVn: `Chào bạn! Hôm nay chúng ta cùng trò chuyện về chủ đề “${lesson.titleVn}”, bạn sẵn sàng chưa?`,
      hintVn: firstWord
        ? `Hãy chào lại và thử dùng từ 「${firstWord.hanzi}」 (${firstWord.meaning}).`
        : 'Hãy chào lại và giới thiệu ý của bạn bằng tiếng Trung.',
      suggestedReplies: [
        {
          cn: '准备好了，我们开始吧！',
          pinyin: 'Zhǔnbèi hǎo le, wǒmen kāishǐ ba!',
          vn: 'Tôi sẵn sàng rồi, chúng ta bắt đầu nhé!',
        },
      ],
    });
  }

  return turns;
}

/**
 * Build a unified Fill-in-the-Blank Grammar & Structure practice deck from the lesson's
 * grammar examples, grammar practice items, and fillBlankItems.
 */
export function buildGrammarClozeDeck(
  lesson: LessonData,
  dict: Record<string, DictionaryEntry>
): GrammarClozeItem[] {
  const items: GrammarClozeItem[] = [];
  const seenKey = new Set<string>();

  const pushUnique = (item: GrammarClozeItem) => {
    const key = `${item.before}|${item.answer}|${item.after}`;
    if (!item.answer.trim() || seenKey.has(key)) return;
    seenKey.add(key);
    items.push(item);
  };

  // 1. Auto-blank grammar examples using their highlight target
  for (const gp of lesson.grammar) {
    const formulaSummary =
      gp.formulaRows.length > 0
        ? gp.formulaRows
            .slice(0, 2)
            .map((r) => r.cells.filter(Boolean).join(' + '))
            .join(' | ')
        : undefined;

    for (let ei = 0; ei < gp.examples.length; ei++) {
      const ex = gp.examples[ei];
      const rawTarget = (ex.highlight || '').trim();
      if (!rawTarget) continue;

      // Support single contiguous highlight or first clause before ellipsis/slash
      const candidateTargets = rawTarget
        .split(/[…/、，,\s]+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 1);

      const matchedTarget = candidateTargets.find((t) => ex.cn.includes(t));
      if (!matchedTarget) continue;

      const idx = ex.cn.indexOf(matchedTarget);
      if (idx === -1) continue;

      const dictEntry = dict[matchedTarget];
      pushUnique({
        id: `gcl-ex-${lesson.id}-${gp.number}-${ei}`,
        before: ex.cn.slice(0, idx),
        after: ex.cn.slice(idx + matchedTarget.length),
        fullSentenceCn: ex.cn,
        sentencePinyin: ex.pinyin,
        sentenceVn: ex.vn,
        answer: matchedTarget,
        answerPinyin: dictEntry?.pinyin ?? '',
        answerPos: dictEntry?.pos,
        answerMeaning: dictEntry?.meaning,
        grammarTitleCn: gp.titleCn,
        grammarTitleVn: gp.titleVn,
        explanationVn: gp.explanationVn,
        formulaSummary,
        sourceLabel: `小语讲堂 ${gp.number}`,
      });
    }

    // 2. Grammar practice items containing blanks (____ or （ ）)
    for (let pi = 0; pi < gp.practice.length; pi++) {
      const pr = gp.practice[pi];
      const blankMatch = pr.prompt.match(/_{2,}|（\s*）|\(\s*\)/);
      if (blankMatch && blankMatch.index !== undefined) {
        const before = pr.prompt.slice(0, blankMatch.index);
        const after = pr.prompt.slice(blankMatch.index + blankMatch[0].length);
        const dictEntry = dict[pr.answer];
        pushUnique({
          id: `gcl-pr-${lesson.id}-${gp.number}-${pi}`,
          before,
          after,
          fullSentenceCn: `${before}${pr.answer}${after}`,
          sentencePinyin: '',
          sentenceVn: pr.promptVn,
          answer: pr.answer,
          answerPinyin: dictEntry?.pinyin ?? '',
          answerPos: dictEntry?.pos,
          answerMeaning: dictEntry?.meaning,
          grammarTitleCn: gp.titleCn,
          grammarTitleVn: gp.titleVn,
          explanationVn: gp.explanationVn,
          formulaSummary,
          sourceLabel: `Bài tập Ngữ pháp ${gp.number}`,
        });
      }
    }
  }

  // 3. Lesson fill-in-the-blank items (选词填空)
  for (const fb of lesson.fillBlankItems) {
    const dictEntry = dict[fb.answer];
    const vocabMatch = lesson.vocabulary.find((v) => v.hanzi === fb.answer);
    pushUnique({
      id: `gcl-fb-${lesson.id}-${fb.id}`,
      before: fb.before,
      after: fb.after,
      fullSentenceCn: `${fb.before}${fb.answer}${fb.after}`,
      sentencePinyin: fb.pinyin,
      sentenceVn: fb.vn,
      answer: fb.answer,
      answerPinyin: vocabMatch?.pinyin ?? dictEntry?.pinyin ?? '',
      answerPos: vocabMatch?.pos ?? dictEntry?.pos,
      answerMeaning: vocabMatch?.meaning ?? dictEntry?.meaning,
      grammarTitleCn: `选词填空 · Câu ${fb.id}`,
      grammarTitleVn: 'Điền từ đúng ngữ cảnh & cấu trúc câu',
      explanationVn: vocabMatch
        ? `Từ 「${vocabMatch.hanzi}」 (${vocabMatch.pinyin}) có nghĩa là “${vocabMatch.meaning}”, phù hợp với ngữ cảnh câu.`
        : `Đáp án chuẩn theo bài học là 「${fb.answer}」.`,
      sourceLabel: '选词填空',
    });
  }

  return items;
}

/**
 * Grade a Grammar fill-in-the-blank user response (accepts Hanzi OR Pinyin if available).
 */
export function checkGrammarClozeAnswer(
  userInput: string,
  item: GrammarClozeItem
): boolean {
  return checkDictationAnswer(userInput, item.answer, item.answerPinyin);
}

/* ============================================================================
   LƯỢT B PURE HELPERS — Reading Cloze, 2x Smart Learn, Dictation, Mini-Games, Combined Path
   ============================================================================ */

export interface ReadingClozeSegment {
  type: 'text' | 'blank';
  text?: string;
  blankId?: string;
  answer?: string;
  pinyin?: string;
  meaningHint?: string;
  pos?: string;
}

export interface ReadingClozeLine {
  id: string;
  speaker?: string;
  speakerColor?: 'red' | 'black';
  cn: string;
  pinyin: string;
  vn: string;
  segments: ReadingClozeSegment[];
  blankIds: string[];
}

export interface ReadingWordBankItem {
  blankId: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  pos?: string;
}

export interface ReadingMcOption {
  key: 'A' | 'B' | 'C' | 'D';
  cn: string;
  pinyin: string;
  vn: string;
}

export interface ReadingMcQuestion {
  id: string;
  questionCn: string;
  questionPinyin: string;
  questionVn: string;
  options: ReadingMcOption[];
  correctKey: 'A' | 'B' | 'C' | 'D';
}

export interface ReadingPassagePack {
  textIndex: number;
  titleCn: string;
  subtitleCn: string;
  subtitleVn: string;
  lines: ReadingClozeLine[];
  wordBank: ReadingWordBankItem[];
  questions: ReadingMcQuestion[];
}

function getShortVietnameseHint(meaning: string): string {
  const cleaned = meaning
    .replace(/\([^)]*\)/g, '')
    .split(/[;；/]/)[0]
    .trim();
  if (!cleaned) return meaning.trim();
  const cap = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return cap.length > 26 ? `${cap.slice(0, 24)}…` : cap;
}

/**
 * Build an interactive Reading/Listening Cloze + 4-option A/B/C/D comprehension pack
 * from any lesson's 课文 (1–4). Automatically blanks key new vocabulary words inline
 * with Vietnamese meaning placeholders and guarantees A/B/C/D options.
 */
export function buildReadingClozePassage(
  lesson: LessonData,
  textIdx: number,
  dict: Record<string, DictionaryEntry>
): ReadingPassagePack | null {
  const targetText = lesson.texts[textIdx];
  if (!targetText) return null;

  // Prioritize lesson vocabulary belonging to this textGroup, then any lesson vocab, longest first
  const groupVocab = lesson.vocabulary.filter((v) => v.textGroup === targetText.index);
  const otherVocab = lesson.vocabulary.filter((v) => v.textGroup !== targetText.index);
  const prioritizedVocab = [...groupVocab, ...otherVocab].sort((a, b) => {
    const aInGroup = a.textGroup === targetText.index ? 1 : 0;
    const bInGroup = b.textGroup === targetText.index ? 1 : 0;
    if (aInGroup !== bInGroup) return bInGroup - aInGroup;
    return b.hanzi.length - a.hanzi.length;
  });

  const usedWords = new Set<string>();
  const wordBank: ReadingWordBankItem[] = [];
  let blankSeq = 0;

  const clozeLines: ReadingClozeLine[] = targetText.lines.map((line) => {
    // Pick up to 1–2 important vocabulary occurrences per line (preferring unused target words)
    const candidates: { start: number; end: number; hanzi: string; pinyin: string; meaning: string; pos?: string }[] = [];

    for (const v of prioritizedVocab) {
      if (candidates.length >= 2) break;
      if (v.hanzi.length < 1) continue;
      if (usedWords.has(v.hanzi) && candidates.length >= 1) continue;

      const idx = line.cn.indexOf(v.hanzi);
      if (idx === -1) continue;
      const end = idx + v.hanzi.length;
      const overlaps = candidates.some((c) => !(end <= c.start || idx >= c.end));
      if (overlaps) continue;

      candidates.push({
        start: idx,
        end,
        hanzi: v.hanzi,
        pinyin: v.pinyin,
        meaning: v.meaning,
        pos: v.pos,
      });
      usedWords.add(v.hanzi);
    }

    // Fallback: if a line had no lesson vocab match and total blanks are still low, try a 2-char dict entry
    if (candidates.length === 0 && wordBank.length < 6) {
      const dictKeys = Object.keys(dict)
        .filter((k) => k.length >= 2 && line.cn.includes(k) && !usedWords.has(k))
        .sort((a, b) => b.length - a.length);
      if (dictKeys.length > 0) {
        const picked = dictKeys[0];
        const entry = dict[picked];
        const idx = line.cn.indexOf(picked);
        if (idx !== -1 && entry) {
          candidates.push({
            start: idx,
            end: idx + picked.length,
            hanzi: picked,
            pinyin: entry.pinyin,
            meaning: entry.meaning,
            pos: entry.pos,
          });
          usedWords.add(picked);
        }
      }
    }

    candidates.sort((a, b) => a.start - b.start);

    const segments: ReadingClozeSegment[] = [];
    const blankIds: string[] = [];
    let cursor = 0;

    for (const cand of candidates) {
      if (cand.start > cursor) {
        segments.push({ type: 'text', text: line.cn.slice(cursor, cand.start) });
      }
      blankSeq += 1;
      const blankId = `rc-${lesson.id}-${targetText.index}-b${blankSeq}`;
      const meaningHint = getShortVietnameseHint(cand.meaning);
      segments.push({
        type: 'blank',
        blankId,
        answer: cand.hanzi,
        pinyin: cand.pinyin,
        meaningHint,
        pos: cand.pos,
      });
      blankIds.push(blankId);
      wordBank.push({
        blankId,
        hanzi: cand.hanzi,
        pinyin: cand.pinyin,
        meaning: cand.meaning,
        pos: cand.pos,
      });
      cursor = cand.end;
    }

    if (cursor < line.cn.length) {
      segments.push({ type: 'text', text: line.cn.slice(cursor) });
    }

    return {
      id: line.id,
      speaker: line.speaker,
      speakerColor: line.speakerColor,
      cn: line.cn,
      pinyin: line.pinyin,
      vn: line.vn,
      segments,
      blankIds,
    };
  });

  // Build 4-choice A/B/C/D comprehension questions with register-matched distractors
  const phraseDistractors: { cn: string; pinyin: string; vn: string }[] = [];
  const sentenceDistractors: { cn: string; pinyin: string; vn: string }[] = [];

  for (const t of lesson.texts) {
    if (t.index === targetText.index) continue;
    for (const oq of t.openQuestions) {
      if (oq.answerCn.length >= 8 && oq.answerCn.length <= 40) {
        sentenceDistractors.push({ cn: oq.answerCn, pinyin: '', vn: oq.answerVn });
      }
    }
    for (const ln of t.lines) {
      if (ln.cn.length >= 8 && ln.cn.length <= 36 && !ln.cn.endsWith('？') && !ln.cn.endsWith('?')) {
        sentenceDistractors.push({ cn: ln.cn, pinyin: ln.pinyin, vn: ln.vn });
      }
    }
    for (const cq of t.choiceQuestions) {
      for (const opt of cq.options) {
        phraseDistractors.push({ cn: opt.cn, pinyin: opt.pinyin, vn: opt.vn });
      }
    }
  }

  const neutralFourthFallbacks: { cn: string; pinyin: string; vn: string }[] = [
    {
      cn: '文中没有提到',
      pinyin: 'Wénzhōng méiyǒu tídào',
      vn: 'Bài khóa không đề cập',
    },
    {
      cn: '以上都不对',
      pinyin: 'Yǐshàng dōu bú duì',
      vn: 'Các đáp án trên đều không đúng',
    },
    {
      cn: '他们还不确定',
      pinyin: 'Tāmen hái bú quèdìng',
      vn: 'Họ vẫn chưa chắc chắn',
    },
  ];

  const usedFourthCn = new Set<string>();

  const questions: ReadingMcQuestion[] = targetText.choiceQuestions.map((cq, qIdx) => {
    const baseOpts: ReadingMcOption[] = cq.options.map((o) => ({
      key: o.key,
      cn: o.cn,
      pinyin: o.pinyin,
      vn: o.vn,
    }));

    const existingCn = new Set(baseOpts.map((o) => o.cn));
    const avgLen =
      baseOpts.reduce((sum, o) => sum + o.cn.length, 0) / Math.max(1, baseOpts.length);
    const isColorQuestion =
      cq.questionCn.includes('颜色') || baseOpts.some((o) => o.cn.endsWith('色的'));

    // Only reuse color distractors for color questions; otherwise match option length or use neutral distractor
    const matchedDistractor = phraseDistractors.find((d) => {
      if (existingCn.has(d.cn) || usedFourthCn.has(d.cn)) return false;
      const dIsColor = d.cn.endsWith('色的');
      if (dIsColor && !isColorQuestion) return false;
      return Math.abs(d.cn.length - avgLen) <= Math.max(4, Math.round(avgLen * 0.6));
    });

    const fourthCandidate =
      matchedDistractor ??
      neutralFourthFallbacks[qIdx % neutralFourthFallbacks.length];
    usedFourthCn.add(fourthCandidate.cn);

    if (baseOpts.length === 3) {
      baseOpts.push({
        key: 'D',
        cn: fourthCandidate.cn,
        pinyin: fourthCandidate.pinyin,
        vn: fourthCandidate.vn,
      });
    }

    return {
      id: cq.id,
      questionCn: cq.questionCn,
      questionPinyin: cq.questionPinyin,
      questionVn: cq.questionVn,
      options: baseOpts,
      correctKey: cq.correctKey,
    };
  });

  // Augment with openQuestion converted to a 4-option question if fewer than 3 questions
  if (questions.length < 3 && targetText.openQuestions.length > 0) {
    for (let oi = 0; oi < targetText.openQuestions.length && questions.length < 3; oi++) {
      const oq = targetText.openQuestions[oi];
      const used = new Set<string>([oq.answerCn]);
      const wrongs: { cn: string; pinyin: string; vn: string }[] = [];
      for (const cand of sentenceDistractors) {
        if (wrongs.length >= 3) break;
        if (!used.has(cand.cn)) {
          used.add(cand.cn);
          wrongs.push(cand);
        }
      }
      const openFallbacks = [
        {
          cn: '文中没有提到这个情况。',
          pinyin: 'Wénzhōng méiyǒu tídào zhège qíngkuàng.',
          vn: 'Trong bài không nhắc đến tình huống này.',
        },
        {
          cn: '他们今天有别的事情，所以不去。',
          pinyin: 'Tāmen jīntiān yǒu bié de shìqing, suǒyǐ bú qù.',
          vn: 'Hôm nay họ có việc khác nên không đi.',
        },
        {
          cn: '大家觉得时间太晚了，打算改天再说。',
          pinyin: 'Dàjiā juéde shíjiān tài wǎn le, dǎsuàn gǎitiān zài shuō.',
          vn: 'Mọi người thấy muộn quá nên định hôm khác tính sau.',
        },
      ];
      let fbIdx = 0;
      while (wrongs.length < 3 && fbIdx < openFallbacks.length) {
        const fb = openFallbacks[fbIdx++];
        if (!used.has(fb.cn)) {
          used.add(fb.cn);
          wrongs.push(fb);
        }
      }

      const rawOptions = [
        { cn: oq.answerCn, pinyin: '', vn: oq.answerVn, isRight: true },
        ...wrongs.map((w) => ({ ...w, isRight: false })),
      ];
      // Deterministic rotation based on question index so correct answer varies across A/B/C/D
      const shift = (targetText.index + oi) % 4;
      const rotated = [...rawOptions.slice(shift), ...rawOptions.slice(0, shift)];
      const keys: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
      const correctIdx = rotated.findIndex((r) => r.isRight);

      questions.push({
        id: `rc-oq-${lesson.id}-${targetText.index}-${oq.id}`,
        questionCn: oq.questionCn,
        questionPinyin: oq.questionPinyin,
        questionVn: oq.questionVn,
        options: rotated.map((r, ri) => ({
          key: keys[ri],
          cn: r.cn,
          pinyin: r.pinyin,
          vn: r.vn,
        })),
        correctKey: keys[Math.max(0, correctIdx)],
      });
    }
  }

  return {
    textIndex: textIdx,
    titleCn: targetText.titleCn,
    subtitleCn: targetText.subtitleCn,
    subtitleVn: targetText.subtitleVn,
    lines: clozeLines,
    wordBank,
    questions,
  };
}

/**
 * Normalize Vietnamese text for forgiving semantic matching (lowercase, strip accents & punctuation).
 */
export function normalizeVietnameseForCompare(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Check if a learner's Vietnamese answer matches the card's Vietnamese meaning.
 * Accepts full meaning, any slash/comma/semicolon synonym variant, or accentless Vietnamese.
 */
export function checkVietnameseMeaningAnswer(
  userInput: string,
  targetMeaning: string
): boolean {
  const normUser = normalizeVietnameseForCompare(userInput);
  if (!normUser || normUser.length < 2) return false;

  const normFull = normalizeVietnameseForCompare(targetMeaning);
  if (normUser === normFull) return true;

  // Split target meaning into acceptable synonym chunks (e.g. "cho rằng, tưởng rằng (nhầm)")
  const withoutParens = targetMeaning.replace(/\([^)]*\)/g, ' ');
  const variants = [
    targetMeaning,
    withoutParens,
    ...targetMeaning.split(/[,;；/·]+/),
    ...withoutParens.split(/[,;；/·]+/),
  ]
    .map((v) => normalizeVietnameseForCompare(v))
    .filter((v) => v.length >= 2);

  const userWords = normUser.split(' ');

  for (const variant of variants) {
    if (normUser === variant) return true;
    // Allow matching when user provides a core phrase >= 3 chars matching a variant or vice versa
    if (normUser.length >= 3 && variant.length >= 3) {
      if (variant.includes(normUser) && normUser.length >= variant.length * 0.45) {
        return true;
      }
      if (normUser.includes(variant) && variant.length >= normUser.length * 0.55) {
        return true;
      }
      // Whole-word match inside short 2-word Vietnamese phrase (e.g., "sốt" inside "bị sốt")
      const variantWords = variant.split(' ');
      if (
        variantWords.length <= 2 &&
        userWords.every((uw) => variantWords.includes(uw)) &&
        normUser.length >= 3
      ) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Check dictation answer with strict Hanzi-only option OR flexible Hanzi + Pinyin option.
 */
export function checkDictationWithMode(
  userInput: string,
  targetHanzi: string,
  targetPinyin: string,
  acceptPinyin: boolean
): boolean {
  const trimmed = userInput.trim();
  if (!trimmed) return false;

  const cleanInputCn = normalizeChineseForCompare(trimmed);
  const cleanTargetCn = normalizeChineseForCompare(targetHanzi);
  if (cleanTargetCn && cleanInputCn === cleanTargetCn) {
    return true;
  }

  if (!acceptPinyin) return false;

  const cleanInputPy = normalizePinyinForCompare(trimmed);
  const cleanTargetPy = normalizePinyinForCompare(targetPinyin);
  return Boolean(cleanTargetPy && cleanInputPy === cleanTargetPy);
}

/**
 * Smart 2-correct-times mastery queue state transition for LearnMode.
 * Each word must be answered correctly TWICE (`hits === 2`) to be mastered.
 * Wrong or "I don't know" pushes the word back into the queue soon to reinforce memory.
 */
export interface LearnQueueState {
  queue: string[]; // ordered hanzi keys
  hits: Record<string, number>; // 0, 1, or 2
  completedWords: string[];
  attempts: number;
}

export function createInitialLearnState(
  deck: FlashcardItem[],
  rng: () => number = Math.random
): LearnQueueState {
  const ordered = shuffleArray(deck, rng).map((c) => c.hanzi);
  const hits: Record<string, number> = {};
  for (const h of ordered) hits[h] = 0;
  return {
    queue: ordered,
    hits,
    completedWords: [],
    attempts: 0,
  };
}

export function advanceLearnQueueState(
  state: LearnQueueState,
  wasCorrect: boolean
): LearnQueueState {
  if (state.queue.length === 0) return state;
  const [current, ...rest] = state.queue;
  const nextHits = { ...state.hits };
  const nextCompleted = [...state.completedWords];
  let nextQueue: string[];

  if (wasCorrect) {
    const newHitCount = (nextHits[current] ?? 0) + 1;
    nextHits[current] = newHitCount;
    if (newHitCount >= 2) {
      if (!nextCompleted.includes(current)) {
        nextCompleted.push(current);
      }
      nextQueue = rest;
    } else {
      // Needs 1 more correct recall: schedule 3–4 items later for spaced reinforcement
      const insertAt = Math.min(rest.length, 3);
      nextQueue = [...rest.slice(0, insertAt), current, ...rest.slice(insertAt)];
    }
  } else {
    // Wrong or "I don't know": reset progress on this word to 0 and re-insert soon
    nextHits[current] = 0;
    const insertAt = Math.min(rest.length, 2);
    nextQueue = [...rest.slice(0, insertAt), current, ...rest.slice(insertAt)];
  }

  return {
    queue: nextQueue,
    hits: nextHits,
    completedWords: nextCompleted,
    attempts: state.attempts + 1,
  };
}

/* ============================================================================
   TEST/GAME MINI-GAME QUESTION BUILDERS
   ============================================================================ */

export interface DesertStageQuestion {
  id: string;
  stageNumber: number;
  promptType: 'hanzi_to_vn' | 'vn_to_hanzi';
  card: FlashcardItem;
  options: string[];
  correctAnswer: string;
}

export function buildDesertStageQuestions(
  deck: FlashcardItem[],
  stageCount = 8,
  rng: () => number = Math.random
): DesertStageQuestion[] {
  if (deck.length === 0) return [];
  const sampled = shuffleArray(deck, rng).slice(0, Math.min(stageCount, deck.length));
  const meaningPool = deck.map((d) => d.meaning);
  const hanziPool = deck.map((d) => d.hanzi);

  return sampled.map((card, idx) => {
    const promptType = idx % 2 === 0 ? 'hanzi_to_vn' : 'vn_to_hanzi';
    const correctAnswer = promptType === 'hanzi_to_vn' ? card.meaning : card.hanzi;
    const pool = promptType === 'hanzi_to_vn' ? meaningPool : hanziPool;
    return {
      id: `desert-${idx}-${card.hanzi}`,
      stageNumber: idx + 1,
      promptType,
      card,
      options: buildMultipleChoiceOptions(correctAnswer, pool, 4, rng),
      correctAnswer,
    };
  });
}

export interface GateSmashRound {
  id: string;
  roundNumber: number;
  card: FlashcardItem;
  askMode: 'meaning' | 'hanzi';
  gates: { id: string; label: string; subLabel?: string; isCorrect: boolean }[];
}

export function buildGateSmashRounds(
  deck: FlashcardItem[],
  roundCount = 10,
  rng: () => number = Math.random
): GateSmashRound[] {
  if (deck.length === 0) return [];
  const sampled = shuffleArray(deck, rng).slice(0, Math.min(roundCount, deck.length));

  return sampled.map((card, idx) => {
    const askMode = idx % 2 === 0 ? 'meaning' : 'hanzi';
    const others = shuffleArray(
      deck.filter((d) => d.hanzi !== card.hanzi),
      rng
    ).slice(0, 2);

    const rawGates = [card, ...others].map((c, gi) => ({
      id: `gate-${idx}-${gi}-${c.hanzi}`,
      label: askMode === 'meaning' ? c.meaning : c.hanzi,
      subLabel: askMode === 'hanzi' ? c.pinyin : undefined,
      isCorrect: c.hanzi === card.hanzi,
    }));

    return {
      id: `smash-${idx}-${card.hanzi}`,
      roundNumber: idx + 1,
      card,
      askMode,
      gates: shuffleArray(rawGates, rng),
    };
  });
}

/* ============================================================================
   COMBINED STUDY PATH (Học -> Nghe Chép -> Ngữ pháp -> Speaking)
   ============================================================================ */

export type CombinedPathStep =
  | {
      id: string;
      stage: 'learn';
      label: string;
      card: FlashcardItem;
      direction: 'hanzi_to_vn' | 'vn_to_hanzi';
    }
  | {
      id: string;
      stage: 'dictation';
      label: string;
      card: FlashcardItem;
    }
  | {
      id: string;
      stage: 'grammar';
      label: string;
      grammarItem: GrammarClozeItem;
    }
  | {
      id: string;
      stage: 'speaking';
      label: string;
      speakingItem: SpeakingPromptItem;
    };

/**
 * Build a smooth 4-skill interleaved path for the "Kết hợp (Đề xuất)" mode:
 * Học (gõ từ) -> Nghe Chép (nghe gõ chữ Hán) -> Ngữ pháp (điền chỗ trống) -> Speaking (đọc/nói dùng từ).
 */
export function buildCombinedPathSession(
  deck: FlashcardItem[],
  lesson: LessonData,
  dict: Record<string, DictionaryEntry>,
  cycles = 3,
  rng: () => number = Math.random
): CombinedPathStep[] {
  if (deck.length === 0) return [];

  const shuffledCards = shuffleArray(deck, rng);
  const grammarItems = shuffleArray(buildGrammarClozeDeck(lesson, dict), rng);
  const speakingItems = shuffleArray(buildSpeakingPrompts(deck, lesson), rng);

  const steps: CombinedPathStep[] = [];
  let cardCursor = 0;
  let grammarCursor = 0;
  let speakingCursor = 0;

  const pickCard = () => {
    const c = shuffledCards[cardCursor % shuffledCards.length];
    cardCursor += 1;
    return c;
  };

  for (let c = 0; c < cycles; c++) {
    // 1. Học (gõ từ)
    const learnCard = pickCard();
    steps.push({
      id: `cp-learn-${c}-${learnCard.hanzi}`,
      stage: 'learn',
      label: 'Học · Gõ từ',
      card: learnCard,
      direction: c % 2 === 0 ? 'vn_to_hanzi' : 'hanzi_to_vn',
    });

    // 2. Nghe Chép (nghe gõ chữ Hán)
    const dictCard = pickCard();
    steps.push({
      id: `cp-dict-${c}-${dictCard.hanzi}`,
      stage: 'dictation',
      label: 'Nghe Chép · Gõ tiếng Trung',
      card: dictCard,
    });

    // 3. Ngữ pháp (điền chỗ trống)
    if (grammarItems.length > 0) {
      const gItem = grammarItems[grammarCursor % grammarItems.length];
      grammarCursor += 1;
      steps.push({
        id: `cp-gram-${c}-${gItem.id}`,
        stage: 'grammar',
        label: 'Ngữ pháp · Điền chỗ trống',
        grammarItem: gItem,
      });
    }

    // 4. Speaking (đọc / nói dùng từ)
    if (speakingItems.length > 0) {
      const sItem = speakingItems[speakingCursor % speakingItems.length];
      speakingCursor += 1;
      steps.push({
        id: `cp-spk-${c}-${sItem.id}`,
        stage: 'speaking',
        label: 'Speaking · Phản xạ dùng từ',
        speakingItem: sItem,
      });
    }
  }

  return steps;
}


