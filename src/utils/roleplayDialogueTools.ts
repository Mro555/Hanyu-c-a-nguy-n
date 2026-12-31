import { BASE_DICTIONARY } from '../data/dictionary';
import { INITIAL_LESSONS } from '../data/index';
import { HSK4_INITIAL_LESSONS } from '../data/hsk4/index';
import {
  ROLEPLAY_DICTIONARY,
  RoleplayHskLevel,
} from '../data/roleplayDictionary';
import { RoleplayDifficulty, TargetVocabItem } from '../types/roleplayGame';
import { formatPartOfSpeech } from './chinese';

export type { RoleplayHskLevel };

export type RoleplayFontSize = 'small' | 'medium' | 'large';

export interface RoleplayDisplayPrefs {
  fontSize: RoleplayFontSize;
  showPinyinByDifficulty: Partial<Record<RoleplayDifficulty, boolean>>;
  showViByDifficulty: Partial<Record<RoleplayDifficulty, boolean>>;
}

export interface RoleplayFontScale {
  hanzi: string;
  choiceHanzi: string;
  pinyin: string;
  vi: string;
  labelVi: string;
}

export interface RoleplayDictEntry {
  hanzi: string;
  pinyin: string;
  meaningVi: string;
  hanViet?: string;
  pos: string;
  hskLevel: RoleplayHskLevel;
  lessonRef?: string;
  sourceBadge: string;
  isTargetVocab?: boolean;
}

export interface RoleplayWordToken {
  text: string;
  isChinese: boolean;
  entry: RoleplayDictEntry | null;
  isTargetVocab?: boolean;
}

export const ROLEPLAY_PREFS_STORAGE_KEY = 'nguyen_hsk_roleplay_prefs_v1';

export const ROLEPLAY_FONT_SCALES: Record<RoleplayFontSize, RoleplayFontScale> = {
  small: {
    hanzi: 'text-base',
    choiceHanzi: 'text-base',
    pinyin: 'text-xs',
    vi: 'text-xs',
    labelVi: 'Nhỏ',
  },
  medium: {
    hanzi: 'text-lg md:text-xl',
    choiceHanzi: 'text-lg md:text-xl',
    pinyin: 'text-sm',
    vi: 'text-sm',
    labelVi: 'Vừa',
  },
  large: {
    hanzi: 'text-2xl md:text-3xl',
    choiceHanzi: 'text-2xl md:text-3xl',
    pinyin: 'text-base',
    vi: 'text-base',
    labelVi: 'To',
  },
};

export function createDefaultDisplayPrefs(): RoleplayDisplayPrefs {
  return {
    fontSize: 'medium',
    showPinyinByDifficulty: {},
    showViByDifficulty: {},
  };
}

export function getDefaultShowPinyin(difficulty: RoleplayDifficulty): boolean {
  return difficulty === 'easy' || difficulty === 'medium';
}

export function getDefaultShowVi(difficulty: RoleplayDifficulty): boolean {
  return difficulty === 'easy';
}

export function resolveShowPinyin(
  prefs: RoleplayDisplayPrefs,
  difficulty: RoleplayDifficulty
): boolean {
  const override = prefs.showPinyinByDifficulty[difficulty];
  return typeof override === 'boolean'
    ? override
    : getDefaultShowPinyin(difficulty);
}

export function resolveShowVi(
  prefs: RoleplayDisplayPrefs,
  difficulty: RoleplayDifficulty
): boolean {
  const override = prefs.showViByDifficulty[difficulty];
  return typeof override === 'boolean' ? override : getDefaultShowVi(difficulty);
}

export function loadRoleplayDisplayPrefs(): RoleplayDisplayPrefs {
  const fallback = createDefaultDisplayPrefs();
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(ROLEPLAY_PREFS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<RoleplayDisplayPrefs>;
    const fontSize: RoleplayFontSize =
      parsed.fontSize === 'small' ||
      parsed.fontSize === 'medium' ||
      parsed.fontSize === 'large'
        ? parsed.fontSize
        : 'medium';

    const sanitizeDiffMap = (
      obj: unknown
    ): Partial<Record<RoleplayDifficulty, boolean>> => {
      if (!obj || typeof obj !== 'object') return {};
      const record = obj as Record<string, unknown>;
      const out: Partial<Record<RoleplayDifficulty, boolean>> = {};
      (['easy', 'medium', 'hard'] as RoleplayDifficulty[]).forEach((diff) => {
        if (typeof record[diff] === 'boolean') {
          out[diff] = record[diff] as boolean;
        }
      });
      return out;
    };

    return {
      fontSize,
      showPinyinByDifficulty: sanitizeDiffMap(parsed.showPinyinByDifficulty),
      showViByDifficulty: sanitizeDiffMap(parsed.showViByDifficulty),
    };
  } catch {
    return fallback;
  }
}

export function saveRoleplayDisplayPrefs(
  prefs: RoleplayDisplayPrefs
): RoleplayDisplayPrefs {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(
        ROLEPLAY_PREFS_STORAGE_KEY,
        JSON.stringify(prefs)
      );
    } catch {
      // Ignore storage quota errors cleanly
    }
  }
  return prefs;
}

const CJK_CHAR_RE = /[\u4e00-\u9fff]/;

/**
 * Supplemental conversational single-character & everyday household vocabulary
 * so casual Roleplay lines (kitchen, family, market, school, park) always resolve cleanly.
 */
const CONVERSATIONAL_FALLBACK_DICT: Record<
  string,
  { pinyin: string; meaningVi: string; pos?: string }
> = {
  小原: { pinyin: 'Xiǎo Yuán', meaningVi: 'Tiểu Nguyên (tên nhân vật Nguyên)', pos: '专名' },
  做饭: { pinyin: 'zuòfàn', meaningVi: 'nấu cơm, nấu ăn', pos: '动' },
  洗菜: { pinyin: 'xǐcài', meaningVi: 'rửa rau', pos: '动' },
  切菜: { pinyin: 'qiēcài', meaningVi: 'thái rau', pos: '动' },
  端菜: { pinyin: 'duāncài', meaningVi: 'bưng món ăn', pos: '动' },
  吃饭: { pinyin: 'chīfàn', meaningVi: 'ăn cơm', pos: '动' },
  早饭: { pinyin: 'zǎofàn', meaningVi: 'bữa sáng', pos: '名' },
  午饭: { pinyin: 'wǔfàn', meaningVi: 'bữa trưa', pos: '名' },
  晚饭: { pinyin: 'wǎnfàn', meaningVi: 'bữa tối', pos: '名' },
  厨房: { pinyin: 'chúfáng', meaningVi: 'nhà bếp', pos: '名' },
  客厅: { pinyin: 'kètīng', meaningVi: 'phòng khách', pos: '名' },
  好吃: { pinyin: 'hǎochī', meaningVi: 'ngon (đồ ăn)', pos: '形' },
  好喝: { pinyin: 'hǎohē', meaningVi: 'ngon (đồ uống)', pos: '形' },
  辛苦: { pinyin: 'xīnkǔ', meaningVi: 'vất vả', pos: '形' },
  乖: { pinyin: 'guāi', meaningVi: 'ngoan, ngoan ngoãn', pos: '形' },
  妈: { pinyin: 'mā', meaningVi: 'mẹ, má', pos: '名' },
  爸: { pinyin: 'bà', meaningVi: 'bố, ba', pos: '名' },
  菜: { pinyin: 'cài', meaningVi: 'rau; món ăn', pos: '名' },
  饭: { pinyin: 'fàn', meaningVi: 'cơm, bữa ăn', pos: '名' },
  汤: { pinyin: 'tāng', meaningVi: 'canh, súp', pos: '名' },
  面: { pinyin: 'miàn', meaningVi: 'mì; bề mặt', pos: '名' },
  茶: { pinyin: 'chá', meaningVi: 'trà', pos: '名' },
  水: { pinyin: 'shuǐ', meaningVi: 'nước', pos: '名' },
  碗: { pinyin: 'wǎn', meaningVi: 'bát, chén', pos: '名' },
  筷: { pinyin: 'kuài', meaningVi: 'đũa', pos: '名' },
  桌: { pinyin: 'zhuō', meaningVi: 'bàn', pos: '名' },
  洗: { pinyin: 'xǐ', meaningVi: 'rửa, giặt', pos: '动' },
  切: { pinyin: 'qiē', meaningVi: 'cắt, thái', pos: '动' },
  炒: { pinyin: 'chǎo', meaningVi: 'xào', pos: '动' },
  煮: { pinyin: 'zhǔ', meaningVi: 'nấu, luộc', pos: '动' },
  香: { pinyin: 'xiāng', meaningVi: 'thơm', pos: '形' },
  辣: { pinyin: 'là', meaningVi: 'cay', pos: '形' },
  甜: { pinyin: 'tián', meaningVi: 'ngọt', pos: '形' },
  咸: { pinyin: 'xián', meaningVi: 'mặn', pos: '形' },
  酸: { pinyin: 'suān', meaningVi: 'chua', pos: '形' },
  热: { pinyin: 'rè', meaningVi: 'nóng', pos: '形' },
  冷: { pinyin: 'lěng', meaningVi: 'lạnh', pos: '形' },
  饿: { pinyin: 'è', meaningVi: 'đói', pos: '形' },
  饱: { pinyin: 'bǎo', meaningVi: 'no', pos: '形' },
  渴: { pinyin: 'kě', meaningVi: 'khát', pos: '形' },
  累: { pinyin: 'lèi', meaningVi: 'mệt', pos: '形' },
  忙: { pinyin: 'máng', meaningVi: 'bận', pos: '形' },
  钱: { pinyin: 'qián', meaningVi: 'tiền', pos: '名' },
  块: { pinyin: 'kuài', meaningVi: 'đồng (tệ), miếng', pos: '量' },
  玩: { pinyin: 'wán', meaningVi: 'chơi', pos: '动' },
  聊: { pinyin: 'liáo', meaningVi: 'trò chuyện, tán gẫu', pos: '动' },
  陪: { pinyin: 'péi', meaningVi: 'đi cùng, ở bên cạnh', pos: '动' },
  尝: { pinyin: 'cháng', meaningVi: 'nếm thử', pos: '动' },
  喂: { pinyin: 'wèi', meaningVi: 'alo; cho ăn', pos: '叹/动' },
  呀: { pinyin: 'ya', meaningVi: 'nhỉ, đấy, à (ngữ khí)', pos: '助' },
  啦: { pinyin: 'la', meaningVi: 'rồi đấy, nhé (ngữ khí)', pos: '助' },
  哦: { pinyin: 'ò', meaningVi: 'ồ, à (thán từ)', pos: '叹' },
  嗯: { pinyin: 'èn', meaningVi: 'ừm, vâng (thán từ)', pos: '叹' },
  哇: { pinyin: 'wa', meaningVi: 'oa, chà (thán từ)', pos: '叹' },
  呗: { pinyin: 'bei', meaningVi: 'thôi, chứ sao (ngữ khí)', pos: '助' },
  嘛: { pinyin: 'ma', meaningVi: 'mà, chứ (ngữ khí)', pos: '助' },
  挺: { pinyin: 'tǐng', meaningVi: 'khá, rất', pos: '副' },
  刚: { pinyin: 'gāng', meaningVi: 'vừa mới', pos: '副' },
  正: { pinyin: 'zhèng', meaningVi: 'đang; đúng lúc', pos: '副' },
  咱: { pinyin: 'zán', meaningVi: 'chúng ta, mình', pos: '代' },
  咱们: { pinyin: 'zánmen', meaningVi: 'chúng ta (bao gồm cả người nghe)', pos: '代' },
  行: { pinyin: 'xíng', meaningVi: 'được, ổn; đi', pos: '形/动' },
  棒: { pinyin: 'bàng', meaningVi: 'giỏi, tuyệt vời', pos: '形' },
  帅: { pinyin: 'shuài', meaningVi: 'đẹp trai, ngầu', pos: '形' },
  懂: { pinyin: 'dǒng', meaningVi: 'hiểu', pos: '动' },
  学: { pinyin: 'xué', meaningVi: 'học', pos: '动' },
  教: { pinyin: 'jiāo', meaningVi: 'dạy', pos: '动' },
  考: { pinyin: 'kǎo', meaningVi: 'thi, kiểm tra', pos: '动' },
  试: { pinyin: 'shì', meaningVi: 'thử', pos: '动' },
  选: { pinyin: 'xuǎn', meaningVi: 'chọn', pos: '动' },
  换: { pinyin: 'huàn', meaningVi: 'đổi, thay', pos: '动' },
  送: { pinyin: 'sòng', meaningVi: 'tặng, tiễn, giao', pos: '动' },
  借: { pinyin: 'jiè', meaningVi: 'mượn, cho mượn', pos: '动' },
  早: { pinyin: 'zǎo', meaningVi: 'sớm; chào buổi sáng', pos: '形' },
  晚: { pinyin: 'wǎn', meaningVi: 'muộn, tối', pos: '形' },
  近: { pinyin: 'jìn', meaningVi: 'gần', pos: '形' },
  远: { pinyin: 'yuǎn', meaningVi: 'xa', pos: '形' },
  清: { pinyin: 'qīng', meaningVi: 'rõ, trong', pos: '形' },
  准: { pinyin: 'zhǔn', meaningVi: 'chuẩn, chính xác', pos: '形' },
  您: { pinyin: 'nín', meaningVi: 'ngài, bác, ông/bà (kính trọng)', pos: '代' },
};

export function normalizeRoleplayHskLevel(raw?: string): RoleplayHskLevel {
  if (!raw) return 'Khẩu ngữ';
  const cleaned = raw.trim().toUpperCase();
  if (cleaned === 'HSK 1' || cleaned === 'HSK1') return 'HSK 1';
  if (cleaned === 'HSK 2' || cleaned === 'HSK2') return 'HSK 2';
  if (cleaned === 'HSK 3' || cleaned === 'HSK3') return 'HSK 3';
  if (cleaned === 'HSK 4' || cleaned === 'HSK4') return 'HSK 4';
  if (
    cleaned.startsWith('HSK 5') ||
    cleaned.startsWith('HSK5') ||
    cleaned.startsWith('HSK 6') ||
    cleaned.startsWith('HSK6') ||
    cleaned.startsWith('HSK 7')
  ) {
    return 'HSK 5+';
  }
  return 'Khẩu ngữ';
}

let cachedGlobalDict: Record<string, RoleplayDictEntry> | null = null;

/**
 * Lazily builds & caches the unified Roleplay lookup dictionary across:
 * 1) Conversational fallback entries
 * 2) BASE_DICTIONARY (HSK 1–3 comprehensive base lexicon)
 * 3) ROLEPLAY_DICTIONARY (complete supplemental Roleplay Đợt 1–6 lexicon with POS + HSK level)
 * 4) All 18 HSK 3 lessons (tagged `HSK 3 · Bài X`)
 * 5) All 20 HSK 4 lessons (tagged `HSK 4 · Bài X`)
 */
export function getGlobalRoleplayDictionary(): Record<string, RoleplayDictEntry> {
  if (cachedGlobalDict) return cachedGlobalDict;

  const map: Record<string, RoleplayDictEntry> = {};

  // Layer 1: Conversational fallback entries
  for (const [hanzi, info] of Object.entries(CONVERSATIONAL_FALLBACK_DICT)) {
    map[hanzi] = {
      hanzi,
      pinyin: info.pinyin,
      meaningVi: info.meaningVi,
      pos: formatPartOfSpeech(info.pos),
      hskLevel: 'Khẩu ngữ',
      sourceBadge: 'Khẩu ngữ',
    };
  }

  // Layer 2: App BASE_DICTIONARY
  for (const [hanzi, entry] of Object.entries(BASE_DICTIONARY)) {
    if (!hanzi) continue;
    const hskLevel = normalizeRoleplayHskLevel(entry.hskLevel);
    map[hanzi] = {
      hanzi: entry.hanzi || hanzi,
      pinyin: entry.pinyin,
      meaningVi: entry.meaning,
      hanViet: entry.hanViet,
      pos: formatPartOfSpeech(entry.pos),
      hskLevel,
      sourceBadge: entry.hskLevel ? `Từ điển ${entry.hskLevel}` : hskLevel,
    };
  }

  // Layer 3: Complete supplemental ROLEPLAY_DICTIONARY (Đợt 1–6)
  for (const [hanzi, entry] of Object.entries(ROLEPLAY_DICTIONARY)) {
    if (!hanzi) continue;
    const existing = map[hanzi];
    map[hanzi] = {
      hanzi: entry.hanzi || hanzi,
      pinyin: entry.pinyin,
      meaningVi: entry.meaningVi,
      hanViet: existing?.hanViet,
      pos: formatPartOfSpeech(entry.pos),
      hskLevel: entry.hskLevel,
      lessonRef: entry.lessonRef,
      sourceBadge: entry.lessonRef ?? entry.hskLevel,
    };
  }

  // Layer 4: All 18 HSK 3 lessons (with exact lesson badge)
  const hsk3Ids = Object.keys(INITIAL_LESSONS)
    .map(Number)
    .sort((a, b) => a - b);
  for (const lessonId of hsk3Ids) {
    const lesson = INITIAL_LESSONS[lessonId];
    if (!lesson || !Array.isArray(lesson.vocabulary)) continue;
    for (const v of lesson.vocabulary) {
      const key = v.hanzi.trim();
      if (!key) continue;
      map[key] = {
        hanzi: key,
        pinyin: v.pinyin,
        meaningVi: v.meaning,
        hanViet: v.hanViet ?? map[key]?.hanViet,
        pos: formatPartOfSpeech(v.pos),
        hskLevel: 'HSK 3',
        lessonRef: `HSK 3 · Bài ${lessonId}`,
        sourceBadge: `HSK 3 · Bài ${lessonId}`,
      };
    }
  }

  // Layer 5: All 20 HSK 4 lessons (with exact lesson badge; keep HSK 3 badge if already taught earlier unless missing)
  const hsk4Ids = Object.keys(HSK4_INITIAL_LESSONS)
    .map(Number)
    .sort((a, b) => a - b);
  for (const lessonId of hsk4Ids) {
    const lesson = HSK4_INITIAL_LESSONS[lessonId];
    if (!lesson || !Array.isArray(lesson.vocabulary)) continue;
    for (const v of lesson.vocabulary) {
      const key = v.hanzi.trim();
      if (!key) continue;
      const existing = map[key];
      // Preserve earlier HSK 3 lesson badge if already present, otherwise tag HSK 4 lesson
      if (existing && existing.sourceBadge.startsWith('HSK 3 · Bài')) {
        continue;
      }
      map[key] = {
        hanzi: key,
        pinyin: v.pinyin,
        meaningVi: v.meaning,
        hanViet: v.hanViet ?? existing?.hanViet,
        pos: formatPartOfSpeech(v.pos),
        hskLevel: 'HSK 4',
        lessonRef: `HSK 4 · Bài ${lessonId}`,
        sourceBadge: `HSK 4 · Bài ${lessonId}`,
      };
    }
  }

  cachedGlobalDict = map;
  return map;
}

/**
 * Resolves a scenario's targetVocab chip into a complete RoleplayDictEntry
 * with guaranteed pinyin, Vietnamese POS, meaningVi, and HSK level.
 */
export function resolveRoleplayTargetVocabEntry(
  item: TargetVocabItem,
  fallbackLessonRef?: string
): RoleplayDictEntry {
  const globalDict = getGlobalRoleplayDictionary();
  const key = item.hanzi.trim();
  const baseMatch = globalDict[key];

  const inferredLevel: RoleplayHskLevel =
    baseMatch?.hskLevel ??
    (fallbackLessonRef?.includes('HSK 4')
      ? 'HSK 4'
      : fallbackLessonRef?.includes('HSK 3')
        ? 'HSK 3'
        : 'Khẩu ngữ');

  const sourceBadge = baseMatch?.sourceBadge?.startsWith('HSK ')
    ? `Từ trọng tâm · ${baseMatch.sourceBadge}`
    : fallbackLessonRef
      ? `Từ trọng tâm · ${fallbackLessonRef}`
      : 'Từ trọng tâm';

  return {
    hanzi: key,
    pinyin: item.pinyin || baseMatch?.pinyin || '',
    meaningVi: item.meaningVi || baseMatch?.meaningVi || '',
    hanViet: baseMatch?.hanViet,
    pos: formatPartOfSpeech(baseMatch?.pos || 'Cụm giao tiếp'),
    hskLevel: inferredLevel,
    lessonRef: baseMatch?.lessonRef ?? fallbackLessonRef,
    sourceBadge,
    isTargetVocab: true,
  };
}

/**
 * Longest-match Chinese tokenizer for Roleplay dialogue lines & choices.
 * Priority: scenario targetVocab -> HSK 3 (18 lessons) + HSK 4 (20 lessons) + ROLEPLAY_DICTIONARY + BASE_DICTIONARY.
 * Non-CJK punctuation, spaces, and digits are preserved as non-interactive tokens.
 */
export function tokenizeRoleplayChinese(
  text: string,
  targetVocab: TargetVocabItem[] = [],
  maxWordLen = 8
): RoleplayWordToken[] {
  if (!text) return [];

  const globalDict = getGlobalRoleplayDictionary();
  const targetMap: Record<string, RoleplayDictEntry> = {};

  for (const item of targetVocab) {
    const key = item.hanzi.trim();
    if (!key) continue;
    targetMap[key] = resolveRoleplayTargetVocabEntry(item);
  }

  const tokens: RoleplayWordToken[] = [];
  let i = 0;

  while (i < text.length) {
    const ch = text[i];
    if (!CJK_CHAR_RE.test(ch)) {
      let j = i + 1;
      while (j < text.length && !CJK_CHAR_RE.test(text[j])) {
        j++;
      }
      tokens.push({
        text: text.slice(i, j),
        isChinese: false,
        entry: null,
      });
      i = j;
      continue;
    }

    const upper = Math.min(maxWordLen, text.length - i);
    let matchedToken: RoleplayWordToken | null = null;

    // Greedy longest-match: prefer targetVocab match at the same or longer length,
    // otherwise longest match from global HSK 3 + HSK 4 + Roleplay + base dictionary.
    for (let len = upper; len >= 1; len--) {
      const candidate = text.slice(i, i + len);
      // Ensure candidate contains only CJK chars (don't match across punctuation)
      if (!/^[\u4e00-\u9fff]+$/.test(candidate)) continue;

      if (targetMap[candidate]) {
        matchedToken = {
          text: candidate,
          isChinese: true,
          entry: targetMap[candidate],
          isTargetVocab: true,
        };
        break;
      }
      if (globalDict[candidate]) {
        matchedToken = {
          text: candidate,
          isChinese: true,
          entry: globalDict[candidate],
          isTargetVocab: false,
        };
        break;
      }
    }

    if (matchedToken) {
      tokens.push(matchedToken);
      i += matchedToken.text.length;
    } else {
      // Single Chinese char fallback (still clickable for TTS + contextual meaning)
      tokens.push({
        text: ch,
        isChinese: true,
        entry: null,
        isTargetVocab: false,
      });
      i += 1;
    }
  }

  return tokens;
}

/**
 * Slice tokenized segments cleanly to match a typewriter visible character count,
 * preserving whole-token metadata for every visible character.
 */
export function sliceTokensByCharCount(
  tokens: RoleplayWordToken[],
  visibleChars: number
): RoleplayWordToken[] {
  if (visibleChars <= 0) return [];
  const out: RoleplayWordToken[] = [];
  let remaining = visibleChars;

  for (const token of tokens) {
    if (remaining <= 0) break;
    if (token.text.length <= remaining) {
      out.push(token);
      remaining -= token.text.length;
    } else {
      out.push({
        ...token,
        text: token.text.slice(0, remaining),
      });
      remaining = 0;
    }
  }

  return out;
}
