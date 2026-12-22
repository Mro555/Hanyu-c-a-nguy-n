import { DictionaryEntry, HskCurriculum } from '../types/lesson';
import { loadAdminSession } from './adminAuthVault';
import { StorageLike } from './userProfileStorage';

export const ADMIN_DICTATION_HISTORY_KEY = 'hanyu_admin_dictation_history_v1';

export type DictationInputMode = 'hanzi' | 'pinyin';
export type DictationDiffStatus = 'correct' | 'wrong' | 'missing';

export interface DictationDiffToken {
  status: DictationDiffStatus;
  /** The displayed token (user's char/syllable for correct/wrong, expected char/syllable for missing) */
  text: string;
  /** When status === 'wrong' due to substitution, the expected target token */
  expected?: string;
}

export interface DictationGradeResult {
  mode: DictationInputMode;
  accuracy: number; // 0..100
  correctCount: number;
  targetCount: number;
  wrongCount: number;
  missingCount: number;
  isPerfect: boolean;
  tokens: DictationDiffToken[];
  expectedTokens: string[];
  userTokens: string[];
}

export interface DictationHintResult {
  revealedDisplay: string;
  revealedCount: number;
  totalChars: number;
  hasMore: boolean;
}

export interface AdminDictationTextRecord {
  curriculum: HskCurriculum;
  lessonId: number;
  textIndex: number;
  textTitle: string;
  bestAccuracy: number;
  lastAccuracy: number;
  completedSentences: number;
  totalSentences: number;
  attempts: number;
  updatedAt: number;
  sentenceScores: Record<string, number>;
}

export type AdminDictationHistoryMap = Record<string, AdminDictationTextRecord>;

function getSafeStorage(storage?: StorageLike): StorageLike | null {
  if (storage) return storage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

const CJK_CHAR_REGEX = /[\u4e00-\u9fff]/;

const PINYIN_DIACRITIC_MAP: Record<string, string> = {
  ā: 'a',
  á: 'a',
  ǎ: 'a',
  à: 'a',
  ē: 'e',
  é: 'e',
  ě: 'e',
  è: 'e',
  ī: 'i',
  í: 'i',
  ǐ: 'i',
  ì: 'i',
  ō: 'o',
  ó: 'o',
  ǒ: 'o',
  ò: 'o',
  ū: 'u',
  ú: 'u',
  ǔ: 'u',
  ù: 'u',
  ǖ: 'u',
  ǘ: 'u',
  ǚ: 'u',
  ǜ: 'u',
  ü: 'u',
  ń: 'n',
  ň: 'n',
  ǹ: 'n',
  ḿ: 'm',
};

/**
 * Valid standard Mandarin Pinyin syllables (tone-stripped, ü -> u/v), sorted longest-first
 * for greedy splitting when a user types tone-free Pinyin without spaces (e.g. "womenqu").
 */
const VALID_PINYIN_SYLLABLES = [
  'zhuang', 'chuang', 'shuang',
  'qiang', 'xiang', 'jiang', 'niang', 'liang', 'guang', 'kuang', 'huang',
  'qiong', 'xiong', 'jiong', 'zhong', 'chong', 'shong', 'zhang', 'chang', 'shang',
  'zheng', 'cheng', 'sheng', 'zhuan', 'chuan', 'shuan', 'zhuai', 'chuai', 'shuai',
  'bang', 'pang', 'mang', 'fang', 'dang', 'tang', 'nang', 'lang', 'gang', 'kang', 'hang',
  'zang', 'cang', 'sang', 'rang', 'yang', 'wang',
  'beng', 'peng', 'meng', 'feng', 'deng', 'teng', 'neng', 'leng', 'geng', 'keng', 'heng',
  'zeng', 'ceng', 'seng', 'reng', 'weng',
  'bing', 'ping', 'ming', 'ding', 'ting', 'ning', 'ling', 'jing', 'qing', 'xing', 'ying',
  'dong', 'tong', 'nong', 'long', 'gong', 'kong', 'hong', 'zong', 'cong', 'song', 'rong', 'yong',
  'bian', 'pian', 'mian', 'dian', 'tian', 'nian', 'lian', 'jian', 'qian', 'xian',
  'biao', 'piao', 'miao', 'diao', 'tiao', 'niao', 'liao', 'jiao', 'qiao', 'xiao',
  'duan', 'tuan', 'nuan', 'luan', 'guan', 'kuan', 'huan', 'zuan', 'cuan', 'suan', 'ruan', 'yuan',
  'juan', 'quan', 'xuan', 'zhai', 'chai', 'shai', 'zhei', 'shei', 'zhao', 'chao', 'shao',
  'zhou', 'chou', 'shou', 'zhan', 'chan', 'shan', 'zhen', 'chen', 'shen',
  'zhua', 'chua', 'shua', 'zhuo', 'chuo', 'shuo', 'zhui', 'chui', 'shui', 'zhun', 'chun', 'shun',
  'guai', 'kuai', 'huai',
  'bai', 'pai', 'mai', 'dai', 'tai', 'nai', 'lai', 'gai', 'kai', 'hai', 'zai', 'cai', 'sai',
  'bei', 'pei', 'mei', 'fei', 'dei', 'nei', 'lei', 'gei', 'kei', 'hei', 'zei', 'wei',
  'bao', 'pao', 'mao', 'dao', 'tao', 'nao', 'lao', 'gao', 'kao', 'hao', 'zao', 'cao', 'sao', 'rao', 'yao',
  'pou', 'mou', 'fou', 'dou', 'tou', 'nou', 'lou', 'gou', 'kou', 'hou', 'zou', 'cou', 'sou', 'rou', 'you',
  'ban', 'pan', 'man', 'fan', 'dan', 'tan', 'nan', 'lan', 'gan', 'kan', 'han', 'zan', 'can', 'san', 'ran', 'yan', 'wan',
  'ben', 'pen', 'men', 'fen', 'den', 'nen', 'gen', 'ken', 'hen', 'zen', 'cen', 'sen', 'ren', 'wen',
  'bin', 'pin', 'min', 'nin', 'lin', 'jin', 'qin', 'xin', 'yin',
  'bie', 'pie', 'mie', 'die', 'tie', 'nie', 'lie', 'jie', 'qie', 'xie', 'yue', 'nue', 'lue', 'nve', 'lve', 'jue', 'que', 'xue',
  'diu', 'niu', 'liu', 'jiu', 'qiu', 'xiu',
  'duo', 'tuo', 'nuo', 'luo', 'guo', 'kuo', 'huo', 'zuo', 'cuo', 'suo', 'ruo',
  'dui', 'tui', 'gui', 'kui', 'hui', 'zui', 'cui', 'sui', 'rui',
  'dun', 'tun', 'nun', 'lun', 'gun', 'kun', 'hun', 'zun', 'cun', 'sun', 'run', 'jun', 'qun', 'xun', 'yun',
  'gua', 'kua', 'hua', 'jia', 'qia', 'xia', 'lia', 'dia',
  'zhi', 'chi', 'shi', 'zha', 'cha', 'sha', 'zhe', 'che', 'she', 'zhu', 'chu', 'shu',
  'ang', 'eng', 'ong',
  'ba', 'pa', 'ma', 'fa', 'da', 'ta', 'na', 'la', 'ga', 'ka', 'ha', 'za', 'ca', 'sa', 'ya', 'wa',
  'bo', 'po', 'mo', 'fo', 'lo', 'yo', 'wo',
  'me', 'de', 'te', 'ne', 'le', 'ge', 'ke', 'he', 'ze', 'ce', 'se', 're', 'ye',
  'bi', 'pi', 'mi', 'di', 'ti', 'ni', 'li', 'ji', 'qi', 'xi', 'zi', 'ci', 'si', 'ri', 'yi',
  'bu', 'pu', 'mu', 'fu', 'du', 'tu', 'nu', 'lu', 'gu', 'ku', 'hu', 'zu', 'cu', 'su', 'ru', 'ju', 'qu', 'xu', 'yu', 'wu',
  'nv', 'lv',
  'ai', 'ei', 'ao', 'ou', 'an', 'en', 'er',
  'a', 'o', 'e',
];

const PINYIN_SYLLABLE_SET = new Set(VALID_PINYIN_SYLLABLES);

/**
 * Strips punctuation and whitespace, keeping Chinese characters and ASCII digits/letters
 * that appear inside Chinese sentences (e.g. "2024", "HSK").
 */
export function extractChineseTokens(text: string): string[] {
  const cleaned = (text ?? '').trim();
  const tokens: string[] = [];
  for (const ch of cleaned) {
    if (CJK_CHAR_REGEX.test(ch) || /[0-9]/.test(ch)) {
      tokens.push(ch);
    }
  }
  return tokens;
}

/**
 * Normalizes a Pinyin string by removing tone marks and converting ü/v -> u.
 */
export function stripPinyinDiacritics(input: string): string {
  const lower = (input ?? '').toLowerCase();
  let out = '';
  for (const ch of lower) {
    out += PINYIN_DIACRITIC_MAP[ch] ?? ch;
  }
  // Normalize 'v' used as ü in typing (lv -> lu, nv -> nu, lve -> lue, nve -> nue)
  return out
    .replace(/u:/g, 'u')
    .replace(/([ln])v/g, '$1u');
}

function splitConcatenatedPinyinWord(word: string): string[] {
  const clean = word.replace(/[1-5]/g, '');
  if (!clean) return [];
  if (PINYIN_SYLLABLE_SET.has(clean)) return [clean];

  // Dynamic programming / greedy split into valid Mandarin syllables
  const n = clean.length;
  const dp: (string[] | null)[] = new Array(n + 1).fill(null);
  dp[0] = [];

  for (let i = 0; i < n; i++) {
    if (!dp[i]) continue;
    // Try longer syllables first (max length 6)
    for (let len = Math.min(6, n - i); len >= 1; len--) {
      const slice = clean.slice(i, i + len);
      if (PINYIN_SYLLABLE_SET.has(slice)) {
        const candidate = [...dp[i]!, slice];
        const existing = dp[i + len];
        // Prefer fewer syllables (longer matches)
        if (!existing || candidate.length < existing.length) {
          dp[i + len] = candidate;
        }
      }
    }
  }

  if (dp[n]) {
    return dp[n]!;
  }

  // Fallback: return whole chunk if not cleanly splittable
  return [clean];
}

/**
 * Tokenizes a Pinyin string (with tone marks, tone numbers, spaces, or even unspaced)
 * into clean lowercase tone-free syllables.
 */
export function tokenizePinyinSyllables(pinyin: string): string[] {
  const normalized = stripPinyinDiacritics(pinyin)
    .replace(/[^a-z0-9\s'-]/g, ' ')
    .replace(/['-]/g, ' ')
    .trim();

  if (!normalized) return [];

  const rawChunks = normalized.split(/\s+/).filter(Boolean);
  const syllables: string[] = [];

  for (const chunk of rawChunks) {
    // Handle inline tone numbers like "ni3hao3" -> ["ni", "hao"]
    const numberedParts = chunk
      .split(/([a-z]+[1-5])/g)
      .map((p) => p.trim())
      .filter(Boolean);

    for (const part of numberedParts) {
      if (/^[0-9]+$/.test(part)) {
        syllables.push(part);
      } else {
        const stripped = part.replace(/[1-5]$/g, '');
        const split = splitConcatenatedPinyinWord(stripped);
        syllables.push(...split);
      }
    }
  }

  return syllables;
}

/**
 * Detects whether the learner typed Hanzi or Pinyin.
 */
export function detectDictationInputMode(userInput: string): DictationInputMode {
  return CJK_CHAR_REGEX.test(userInput ?? '') ? 'hanzi' : 'pinyin';
}

/**
 * Fallback Pinyin derivation from dictionary if a DialogueLine has an empty `pinyin` string.
 */
export function deriveFallbackPinyin(
  targetCn: string,
  dict?: Record<string, DictionaryEntry>
): string {
  if (!dict) return '';
  const chars = extractChineseTokens(targetCn);
  return chars
    .map((ch) => dict[ch]?.pinyin ?? '')
    .filter(Boolean)
    .join(' ');
}

/**
 * Computes Longest Common Subsequence (LCS) alignment between target tokens and user tokens
 * to generate exact green (correct), red (wrong), and yellow (missing) diff tokens.
 */
function alignTokensWithLcs(
  target: string[],
  user: string[]
): {
  tokens: DictationDiffToken[];
  correctCount: number;
  wrongCount: number;
  missingCount: number;
} {
  const m = target.length;
  const n = user.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (target[i] === user[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  type RawOp =
    | { type: 'match'; text: string }
    | { type: 'missing'; expected: string }
    | { type: 'extra'; actual: string };

  const ops: RawOp[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (target[i] === user[j]) {
      ops.push({ type: 'match', text: target[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ type: 'missing', expected: target[i] });
      i++;
    } else {
      ops.push({ type: 'extra', actual: user[j] });
      j++;
    }
  }
  while (i < m) {
    ops.push({ type: 'missing', expected: target[i] });
    i++;
  }
  while (j < n) {
    ops.push({ type: 'extra', actual: user[j] });
    j++;
  }

  // Pair adjacent missing + extra runs into clean substitutions (wrong token with expected hint)
  const tokens: DictationDiffToken[] = [];
  let correctCount = 0;
  let wrongCount = 0;
  let missingCount = 0;

  let idx = 0;
  while (idx < ops.length) {
    const op = ops[idx];
    if (op.type === 'match') {
      tokens.push({ status: 'correct', text: op.text });
      correctCount++;
      idx++;
      continue;
    }

    // Collect contiguous non-match block
    const missings: string[] = [];
    const extras: string[] = [];
    while (idx < ops.length && ops[idx].type !== 'match') {
      const cur = ops[idx];
      if (cur.type === 'missing') missings.push(cur.expected);
      if (cur.type === 'extra') extras.push(cur.actual);
      idx++;
    }

    const pairCount = Math.min(missings.length, extras.length);
    for (let k = 0; k < pairCount; k++) {
      tokens.push({
        status: 'wrong',
        text: extras[k],
        expected: missings[k],
      });
      wrongCount++;
    }
    for (let k = pairCount; k < extras.length; k++) {
      tokens.push({
        status: 'wrong',
        text: extras[k],
      });
      wrongCount++;
    }
    for (let k = pairCount; k < missings.length; k++) {
      tokens.push({
        status: 'missing',
        text: missings[k],
        expected: missings[k],
      });
      missingCount++;
    }
  }

  return { tokens, correctCount, wrongCount, missingCount };
}

/**
 * Grades a learner's Dictation attempt (Hanzi OR Pinyin) against the target dialogue sentence.
 */
export function gradeDictationAnswer(
  targetCn: string,
  targetPinyin: string,
  userInput: string,
  dict?: Record<string, DictionaryEntry>
): DictationGradeResult {
  const trimmedInput = (userInput ?? '').trim();
  const mode = detectDictationInputMode(trimmedInput);

  if (mode === 'hanzi') {
    const expectedTokens = extractChineseTokens(targetCn);
    const userTokens = extractChineseTokens(trimmedInput);
    const aligned = alignTokensWithLcs(expectedTokens, userTokens);
    const denom = Math.max(expectedTokens.length, userTokens.length, 1);
    const accuracy =
      expectedTokens.length === 0
        ? 100
        : Math.round((aligned.correctCount / denom) * 100);
    return {
      mode,
      accuracy,
      correctCount: aligned.correctCount,
      targetCount: expectedTokens.length,
      wrongCount: aligned.wrongCount,
      missingCount: aligned.missingCount,
      isPerfect:
        aligned.wrongCount === 0 &&
        aligned.missingCount === 0 &&
        expectedTokens.length > 0,
      tokens: aligned.tokens,
      expectedTokens,
      userTokens,
    };
  }

  // Pinyin grading mode
  const effectivePinyin =
    (targetPinyin ?? '').trim() || deriveFallbackPinyin(targetCn, dict);
  const expectedTokens = tokenizePinyinSyllables(effectivePinyin);
  const userTokens = tokenizePinyinSyllables(trimmedInput);
  const aligned = alignTokensWithLcs(expectedTokens, userTokens);
  const denom = Math.max(expectedTokens.length, userTokens.length, 1);
  const accuracy =
    expectedTokens.length === 0
      ? 100
      : Math.round((aligned.correctCount / denom) * 100);

  return {
    mode,
    accuracy,
    correctCount: aligned.correctCount,
    targetCount: expectedTokens.length,
    wrongCount: aligned.wrongCount,
    missingCount: aligned.missingCount,
    isPerfect:
      aligned.wrongCount === 0 &&
      aligned.missingCount === 0 &&
      expectedTokens.length > 0,
    tokens: aligned.tokens,
    expectedTokens,
    userTokens,
  };
}

/**
 * Builds a progressive 1-character-at-a-time hint string for `💡 Gợi ý 1 chữ`.
 */
export function buildDictationHint(
  targetCn: string,
  revealedCount: number
): DictationHintResult {
  const totalChars = extractChineseTokens(targetCn).length;
  const clamped = Math.max(0, Math.min(revealedCount, totalChars));

  let seenChars = 0;
  let revealedDisplay = '';
  for (const ch of (targetCn ?? '').trim()) {
    if (CJK_CHAR_REGEX.test(ch) || /[0-9]/.test(ch)) {
      seenChars++;
      if (seenChars <= clamped) {
        revealedDisplay += ch;
      } else {
        revealedDisplay += '＿';
      }
    } else {
      // Preserve natural Chinese punctuation so sentence rhythm is visible
      revealedDisplay += ch;
    }
  }

  return {
    revealedDisplay,
    revealedCount: clamped,
    totalChars,
    hasMore: clamped < totalChars,
  };
}

export function buildDictationHistoryKey(
  curriculum: HskCurriculum,
  lessonId: number,
  textIndex: number
): string {
  return `${curriculum}:${lessonId}:${textIndex}`;
}

/**
 * Loads Admin's isolated Dictation score history.
 * Strictly returns `{}` if not authenticated as Admin.
 */
export function loadAdminDictationHistory(
  storage?: StorageLike,
  requireAdminSession = true
): AdminDictationHistoryMap {
  if (requireAdminSession && !loadAdminSession(storage)) {
    return {};
  }
  const st = getSafeStorage(storage);
  if (!st) return {};
  try {
    const raw = st.getItem(ADMIN_DICTATION_HISTORY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as AdminDictationHistoryMap;
  } catch {
    return {};
  }
}

/**
 * Saves an Admin sentence dictation score into `hanyu_admin_dictation_history_v1`.
 * Strictly blocked if not Admin.
 */
export function saveAdminDictationSentenceScore(
  params: {
    curriculum: HskCurriculum;
    lessonId: number;
    textIndex: number;
    textTitle: string;
    lineId: string;
    accuracy: number;
    totalSentences: number;
  },
  storage?: StorageLike,
  requireAdminSession = true
): AdminDictationTextRecord | null {
  if (requireAdminSession && !loadAdminSession(storage)) {
    return null;
  }
  const st = getSafeStorage(storage);
  if (!st) return null;

  const map = loadAdminDictationHistory(st, false);
  const key = buildDictationHistoryKey(
    params.curriculum,
    params.lessonId,
    params.textIndex
  );
  const existing = map[key];

  const clampedAcc = Math.max(0, Math.min(100, Math.round(params.accuracy)));
  const prevScores = existing?.sentenceScores ?? {};
  const nextSentenceScores: Record<string, number> = {
    ...prevScores,
    [params.lineId]: Math.max(prevScores[params.lineId] ?? 0, clampedAcc),
  };

  const scoreValues = Object.values(nextSentenceScores);
  const completedSentences = scoreValues.length;
  const avgBest =
    scoreValues.length > 0
      ? Math.round(scoreValues.reduce((s, v) => s + v, 0) / scoreValues.length)
      : clampedAcc;

  const nextRecord: AdminDictationTextRecord = {
    curriculum: params.curriculum,
    lessonId: params.lessonId,
    textIndex: params.textIndex,
    textTitle: params.textTitle,
    bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, avgBest),
    lastAccuracy: clampedAcc,
    completedSentences: Math.min(completedSentences, params.totalSentences),
    totalSentences: params.totalSentences,
    attempts: (existing?.attempts ?? 0) + 1,
    updatedAt: Date.now(),
    sentenceScores: nextSentenceScores,
  };

  map[key] = nextRecord;
  try {
    st.setItem(ADMIN_DICTATION_HISTORY_KEY, JSON.stringify(map));
  } catch {
    return null;
  }
  return nextRecord;
}
