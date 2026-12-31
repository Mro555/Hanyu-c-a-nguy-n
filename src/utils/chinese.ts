import {
  ChoiceQuestion,
  DictionaryEntry,
  FillBlankItem,
  HskCurriculum,
  LessonData,
  VocabItem,
} from '../types/lesson';

export type PinyinTone = 1 | 2 | 3 | 4 | 5;

export interface ToneSyllable {
  text: string;
  tone: PinyinTone;
}

export interface TextSegment {
  text: string;
  isChinese: boolean;
  entry?: DictionaryEntry;
  isNewVocab?: boolean;
}

const TONE_1_CHARS = /[āēīōūǖĀĒĪŌŪǕ]/;
const TONE_2_CHARS = /[áéíóúǘÁÉÍÓÚǗ]/;
const TONE_3_CHARS = /[ǎěǐǒǔǚǍĚǏǑǓǙ]/;
const TONE_4_CHARS = /[àèìòùǜÀÈÌÒÙǛ]/;
const CJK_REGEX = /[\u4e00-\u9fff]/;

/**
 * Detect Mandarin tone (1-4, or 5 for neutral tone) from a pinyin syllable.
 */
export function detectPinyinTone(syllable: string): PinyinTone {
  if (TONE_1_CHARS.test(syllable)) return 1;
  if (TONE_2_CHARS.test(syllable)) return 2;
  if (TONE_3_CHARS.test(syllable)) return 3;
  if (TONE_4_CHARS.test(syllable)) return 4;
  return 5;
}

/**
 * Split a pinyin string into syllable tokens with individual tone numbers
 * for 4-tone color-coded rendering.
 */
export function splitPinyinSyllables(pinyin: string): ToneSyllable[] {
  const cleaned = pinyin.trim();
  if (!cleaned) return [];

  // Split by whitespace or hyphen while keeping natural word grouping
  const rawTokens = cleaned.split(/(\s+|-)/).filter(Boolean);
  const result: ToneSyllable[] = [];

  for (const token of rawTokens) {
    if (/^\s+$/.test(token) || token === '-') {
      result.push({ text: token, tone: 5 });
      continue;
    }

    // Sub-split merged multi-syllable pinyin (e.g., "yǐwéi", "shēngāo", "fúwùtái")
    // using standard Mandarin syllable boundary heuristics
    const subSyllables = splitMergedPinyinWord(token);
    for (const sub of subSyllables) {
      result.push({
        text: sub,
        tone: detectPinyinTone(sub),
      });
    }
  }

  return result;
}

const PINYIN_SYLLABLE_RE =
  /([bpmfdtnlgkhjqxrzcsyw]?h?[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+(?:ng|n|r)?(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]))/gi;

function splitMergedPinyinWord(word: string): string[] {
  // If apostrophe is present (e.g. kě'ài / xī'ān), split around it
  if (word.includes("'")) {
    return word.split("'").flatMap((part) => splitMergedPinyinWord(part));
  }

  // Only attempt splitting if the word contains more than one tone mark or is long
  const matches = word.match(PINYIN_SYLLABLE_RE);
  if (!matches || matches.join('').length !== word.length) {
    return [word];
  }
  return matches;
}

export function getToneColorClass(tone: PinyinTone): string {
  switch (tone) {
    case 1:
      return 'text-[#D32F2F]'; // Thanh 1: Đỏ
    case 2:
      return 'text-[#D97706]'; // Thanh 2: Vàng/Cam
    case 3:
      return 'text-[#2E7D32]'; // Thanh 3: Xanh lá
    case 4:
      return 'text-[#1D4ED8]'; // Thanh 4: Xanh dương
    case 5:
    default:
      return 'text-slate-500'; // Thanh nhẹ: Xám
  }
}

export function getToneLabelVn(tone: PinyinTone): string {
  switch (tone) {
    case 1:
      return 'Thanh 1';
    case 2:
      return 'Thanh 2';
    case 3:
      return 'Thanh 3';
    case 4:
      return 'Thanh 4';
    default:
      return 'Thanh nhẹ';
  }
}

const POS_VIETNAMESE_MAP: Record<string, string> = {
  // Danh từ
  名: 'Danh từ',
  dt: 'Danh từ',
  n: 'Danh từ',
  // Động từ
  动: 'Động từ',
  đgt: 'Động từ',
  v: 'Động từ',
  // Tính từ
  形: 'Tính từ',
  tt: 'Tính từ',
  adj: 'Tính từ',
  // Phó từ
  副: 'Phó từ',
  phó: 'Phó từ',
  adv: 'Phó từ',
  // Đại từ
  代: 'Đại từ',
  đt: 'Đại từ',
  pron: 'Đại từ',
  // Lượng từ
  量: 'Lượng từ',
  lượng: 'Lượng từ',
  m: 'Lượng từ',
  // Số từ
  数: 'Số từ',
  số: 'Số từ',
  num: 'Số từ',
  // Số lượng từ
  数量: 'Số lượng từ',
  sl: 'Số lượng từ',
  // Giới từ
  介: 'Giới từ',
  giới: 'Giới từ',
  prep: 'Giới từ',
  // Liên từ
  连: 'Liên từ',
  liên: 'Liên từ',
  conj: 'Liên từ',
  // Trợ từ
  助: 'Trợ từ',
  trợ: 'Trợ từ',
  part: 'Trợ từ',
  // Động từ năng nguyện
  能愿: 'Động từ năng nguyện',
  助动: 'Động từ năng nguyện',
  đtnn: 'Động từ năng nguyện',
  // Thán từ
  叹: 'Thán từ',
  ct: 'Thán từ',
  int: 'Thán từ',
  // Từ tượng thanh
  拟声: 'Từ tượng thanh',
  tượng: 'Từ tượng thanh',
  // Tiền tố / Hậu tố
  前缀: 'Tiền tố',
  ttố: 'Tiền tố',
  后缀: 'Hậu tố',
  htố: 'Hậu tố',
  词缀: 'Hậu tố',
  // Danh từ riêng
  专名: 'Danh từ riêng',
  专: 'Danh từ riêng',
  // Các nhóm mở rộng thường gặp trong giáo trình New HSK 3
  动宾: 'Cụm động tân',
  词组: 'Cụm từ',
  短语: 'Cụm từ',
  成语: 'Thành ngữ',
  补: 'Bổ ngữ',
  字: 'Chữ Hán',
  词: 'Từ vựng',
};

/**
 * Normalize Chinese or abbreviated part-of-speech tags into full Vietnamese labels.
 * Automatically splits compound POS values (e.g. "动/名" -> "Động từ / Danh từ").
 */
export function formatPartOfSpeech(pos?: string): string {
  if (!pos || !pos.trim()) return 'Từ vựng';

  const parts = pos
    .split(/[/、,]/)
    .map((segment) => segment.trim())
    .filter(Boolean);

  if (parts.length === 0) return 'Từ vựng';

  const translated: string[] = [];
  for (const part of parts) {
    const normalizedKey = part.replace(/\.+$/, '').trim().toLowerCase();
    const mapped =
      POS_VIETNAMESE_MAP[part] ??
      POS_VIETNAMESE_MAP[normalizedKey] ??
      part;
    if (!translated.includes(mapped)) {
      translated.push(mapped);
    }
  }

  return translated.join(' / ');
}

/**
 * Build a merged lookup dictionary prioritizing lesson-specific vocabulary entries
 * over the base HSK 1-3 dictionary.
 */
export function buildMergedDictionary(
  baseDict: Record<string, DictionaryEntry>,
  lessonVocab: VocabItem[]
): { dict: Record<string, DictionaryEntry>; vocabSet: Set<string> } {
  const dict: Record<string, DictionaryEntry> = { ...baseDict };
  const vocabSet = new Set<string>();

  for (const item of lessonVocab) {
    vocabSet.add(item.hanzi);
    dict[item.hanzi] = {
      hanzi: item.hanzi,
      pinyin: item.pinyin,
      meaning: item.meaning,
      hanViet: item.hanViet ?? baseDict[item.hanzi]?.hanViet,
      pos: item.pos,
      hskLevel: item.hskLevel ?? 'HSK 3',
    };
  }

  return { dict, vocabSet };
}

/**
 * Greedy longest-match Chinese word segmenter (up to 4 chars per word).
 * Preserves punctuation, blanks (____), spaces, and Latin text cleanly.
 */
export function segmentChineseText(
  text: string,
  dict: Record<string, DictionaryEntry>,
  vocabSet: Set<string> = new Set(),
  maxWordLen = 4
): TextSegment[] {
  const segments: TextSegment[] = [];
  let i = 0;

  while (i < text.length) {
    const ch = text[i];
    if (!CJK_REGEX.test(ch)) {
      // Collect contiguous non-CJK characters
      let j = i + 1;
      while (j < text.length && !CJK_REGEX.test(text[j])) {
        j++;
      }
      segments.push({ text: text.slice(i, j), isChinese: false });
      i = j;
      continue;
    }

    let matched = false;
    const upper = Math.min(maxWordLen, text.length - i);
    for (let len = upper; len >= 1; len--) {
      const candidate = text.slice(i, i + len);
      if (dict[candidate]) {
        segments.push({
          text: candidate,
          isChinese: true,
          entry: dict[candidate],
          isNewVocab: vocabSet.has(candidate),
        });
        i += len;
        matched = true;
        break;
      }
    }

    if (!matched) {
      segments.push({
        text: ch,
        isChinese: true,
        entry: {
          hanzi: ch,
          pinyin: '',
          meaning: 'Chữ Hán',
          pos: '字',
          hskLevel: 'HSK 3',
        },
        isNewVocab: vocabSet.has(ch),
      });
      i += 1;
    }
  }

  return segments;
}

/**
 * Split a sentence into chunks marking exact occurrences of a target highlight phrase.
 */
export function splitHighlightParts(
  sentence: string,
  highlight?: string
): { text: string; highlighted: boolean }[] {
  if (!highlight || !sentence.includes(highlight)) {
    return [{ text: sentence, highlighted: false }];
  }
  const parts = sentence.split(highlight);
  const result: { text: string; highlighted: boolean }[] = [];
  parts.forEach((part, idx) => {
    if (part) result.push({ text: part, highlighted: false });
    if (idx < parts.length - 1) {
      result.push({ text: highlight, highlighted: true });
    }
  });
  return result;
}

/**
 * Extract individual unique Chinese characters from a word for HanziWriter stroke practice.
 */
export function extractHanziChars(word: string): string[] {
  return Array.from(word).filter((ch) => CJK_REGEX.test(ch));
}

export interface GradeSummary {
  correct: number;
  total: number;
  percentage: number;
  details: Record<string | number, boolean>;
}

export function gradeFillBlank(
  items: FillBlankItem[],
  userAnswers: Record<number, string>
): GradeSummary {
  const details: Record<number, boolean> = {};
  let correct = 0;

  for (const item of items) {
    const chosen = (userAnswers[item.id] ?? '').trim();
    const isCorrect = chosen === item.answer.trim();
    details[item.id] = isCorrect;
    if (isCorrect) correct++;
  }

  const total = items.length;
  return {
    correct,
    total,
    percentage: total > 0 ? Math.round((correct / total) * 100) : 0,
    details,
  };
}

export function gradeChoiceQuiz(
  questions: ChoiceQuestion[],
  userAnswers: Record<string, string>
): GradeSummary {
  const details: Record<string, boolean> = {};
  let correct = 0;

  for (const q of questions) {
    const isCorrect = userAnswers[q.id] === q.correctKey;
    details[q.id] = isCorrect;
    if (isCorrect) correct++;
  }

  const total = questions.length;
  return {
    correct,
    total,
    percentage: total > 0 ? Math.round((correct / total) * 100) : 0,
    details,
  };
}

/**
 * Validate and normalize an AI-generated JSON lesson payload into a clean LessonData object.
 */
export function validateAndNormalizeLesson(
  raw: unknown,
  fallbackId: number,
  curriculum: HskCurriculum = 'hsk3'
): LessonData {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Dữ liệu JSON bài học không hợp lệ.');
  }

  const maxLessonId = curriculum === 'hsk4' ? 20 : 18;
  const defaultLevelLabel = curriculum === 'hsk4' ? 'HSK 4' : 'HSK 3';
  const data = raw as Partial<LessonData>;
  const id =
    typeof data.id === 'number' && data.id >= 1 && data.id <= maxLessonId
      ? data.id
      : fallbackId;
  const titleCn = (data.titleCn ?? '').trim();
  if (!titleCn) {
    throw new Error('Thiếu tiêu đề tiếng Trung (titleCn) trong dữ liệu bài học.');
  }

  const vocab: VocabItem[] = Array.isArray(data.vocabulary)
    ? data.vocabulary
        .filter((v) => v && typeof v.hanzi === 'string' && v.hanzi.trim().length > 0)
        .map((v, idx) => ({
          stt: typeof v.stt === 'number' ? v.stt : idx + 1,
          hanzi: v.hanzi.trim(),
          pinyin: (v.pinyin ?? '').trim(),
          pos: (v.pos ?? '词').trim(),
          meaning: (v.meaning ?? '').trim(),
          hanViet: v.hanViet?.trim(),
          hskLevel: v.hskLevel ?? defaultLevelLabel,
          textGroup: typeof v.textGroup === 'number' ? v.textGroup : Math.min(4, Math.floor(idx / 6) + 1),
          examples: Array.isArray(v.examples) && v.examples.length > 0
            ? v.examples.map((ex) => ({
                cn: ex.cn ?? '',
                pinyin: ex.pinyin ?? '',
                vn: ex.vn ?? '',
                highlight: ex.highlight ?? v.hanzi.trim(),
              }))
            : [{ cn: v.hanzi.trim(), pinyin: v.pinyin ?? '', vn: v.meaning ?? '', highlight: v.hanzi.trim() }],
          xiaoyuNote: v.xiaoyuNote,
        }))
    : [];

  const texts = Array.isArray(data.texts)
    ? data.texts.map((t, idx) => ({
        index: typeof t.index === 'number' ? t.index : idx + 1,
        titleCn: t.titleCn || `课文${['一', '二', '三', '四'][idx] ?? idx + 1}`,
        subtitleCn: t.subtitleCn || '',
        subtitleVn: t.subtitleVn || '',
        isMonologue: Boolean(t.isMonologue),
        speakers: Array.isArray(t.speakers) ? t.speakers : [],
        lines: Array.isArray(t.lines)
          ? t.lines.map((line, lIdx) => ({
              id: line.id || `t${idx + 1}-${lIdx + 1}`,
              speaker: line.speaker,
              speakerColor: line.speakerColor ?? (lIdx % 2 === 0 ? 'red' : 'black'),
              cn: line.cn || '',
              pinyin: line.pinyin || '',
              vn: line.vn || '',
            }))
          : [],
        choiceQuestions: Array.isArray(t.choiceQuestions) ? t.choiceQuestions : [],
        openQuestions: Array.isArray(t.openQuestions) ? t.openQuestions : [],
      }))
    : [];

  return {
    id,
    lessonNumberCn: data.lessonNumberCn?.trim() || `第${id}课`,
    titleCn,
    titlePinyin: data.titlePinyin?.trim() || '',
    titleVn:
      data.titleVn?.trim() ||
      `Bài học New ${defaultLevelLabel} (tạo bằng AI)`,
    coverImage: data.coverImage,
    activityImage: data.activityImage,
    curriculum,
    isFullContent: true,
    isCustom: true,
    objectives:
      Array.isArray(data.objectives) && data.objectives.length > 0
        ? data.objectives
        : ['Nắm vững từ vựng, ngữ pháp và hội thoại trọng tâm của bài học.'],
    warmupMatches: Array.isArray(data.warmupMatches) ? data.warmupMatches : [],
    warmupQuestions: Array.isArray(data.warmupQuestions) ? data.warmupQuestions : [],
    vocabulary: vocab,
    grammar: Array.isArray(data.grammar)
      ? data.grammar.map((g, idx) => ({
          ...g,
          number: typeof g.number === 'number' ? g.number : idx + 1,
          formulaHeaders: Array.isArray(g.formulaHeaders) ? g.formulaHeaders : ['Cấu trúc', 'Giải thích'],
          formulaRows: Array.isArray(g.formulaRows) ? g.formulaRows : [],
          examples: Array.isArray(g.examples) ? g.examples : [],
          practice: Array.isArray(g.practice) ? g.practice : [],
        }))
      : [],
    texts,
    fillBlankWordBank: Array.isArray(data.fillBlankWordBank) ? data.fillBlankWordBank : [],
    fillBlankItems: Array.isArray(data.fillBlankItems) ? data.fillBlankItems : [],
    activities: Array.isArray(data.activities) ? data.activities : [],
    cultureEgg: data.cultureEgg ?? {
      titleCn: '小语的彩蛋',
      titleVn: 'Góc văn hóa Trung Hoa',
      contentVn: 'Ghi chú văn hóa mở rộng theo chủ đề bài học.',
      culturalTips: [],
    },
  };
}
