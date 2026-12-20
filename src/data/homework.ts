import { LessonData, VocabItem } from '../types/lesson';

export type HomeworkChoiceKey = 'A' | 'B' | 'C' | 'D';

export interface HomeworkTrueFalseQuestion {
  id: string;
  statementCn: string;
  statementPinyin?: string;
  statementVn: string;
  audioScriptCn: string;
  isTrue: boolean;
  explanationVn: string;
}

export interface HomeworkMcqOption {
  key: HomeworkChoiceKey;
  cn: string;
  pinyin?: string;
  vn?: string;
}

export interface HomeworkMcqQuestion {
  id: string;
  questionCn: string;
  questionPinyin?: string;
  questionVn: string;
  audioScriptCn?: string;
  options: HomeworkMcqOption[];
  correctKey: HomeworkChoiceKey;
  explanationVn: string;
}

export interface HomeworkFillBlankQuestion {
  id: string;
  before: string;
  after: string;
  vn: string;
  answer: string;
  explanationVn: string;
}

export interface HomeworkReorderQuestion {
  id: string;
  /** Scrambled phrase chunks shown to learner */
  tokens: string[];
  /** Canonical ordered chunks */
  answerTokens: string[];
  /** Full canonical Chinese sentence (with punctuation) */
  answerCn: string;
  vn: string;
  explanationVn: string;
}

export interface HomeworkGrammarMcqQuestion {
  id: string;
  promptCn: string;
  promptVn: string;
  options: { key: HomeworkChoiceKey; text: string }[];
  correctKey: HomeworkChoiceKey;
  explanationVn: string;
}

export interface LessonHomework {
  lessonId: number;
  titleCn: string;
  titleVn: string;
  audioPrimaryUrl: string;
  audioFallbackUrl: string;
  listening: {
    trueFalse: HomeworkTrueFalseQuestion[];
    mcq: HomeworkMcqQuestion[];
  };
  readingWriting: {
    fillBlankWordBank: string[];
    fillBlanks: HomeworkFillBlankQuestion[];
    reorder: HomeworkReorderQuestion[];
    grammarMcq: HomeworkGrammarMcqQuestion[];
  };
}

export interface HomeworkResponses {
  trueFalse: Record<string, boolean>;
  listeningMcq: Record<string, HomeworkChoiceKey>;
  fillBlank: Record<string, string>;
  reorder: Record<string, number[]>;
  grammarMcq: Record<string, HomeworkChoiceKey>;
}

export interface HomeworkItemGrade {
  answered: boolean;
  correct: boolean;
}

export interface HomeworkGradeResult {
  correct: number;
  total: number;
  percentage: number;
  listeningCorrect: number;
  listeningTotal: number;
  readingCorrect: number;
  readingTotal: number;
  itemResults: Record<string, HomeworkItemGrade>;
}

export interface HomeworkLessonProgress {
  lessonId: number;
  bestCorrect: number;
  total: number;
  bestPercentage: number;
  lastCorrect: number;
  attempts: number;
  completedAt: number;
}

export const STORAGE_HOMEWORK_PROGRESS_KEY = 'nhattam_hsk3_homework_progress_v1';

export const SBT_PLAYBACK_SPEEDS = [0.75, 1.0, 1.25] as const;

/**
 * Derive official SBT workbook audio URLs for a given lessonId (1..18).
 * Primary: /audio/sbt/${encodeURIComponent(`第${lessonId}课.mp3`)}
 * Fallback: /audio/sbt/sbt-${lessonId}.mp3
 */
export function getSbtAudioUrls(lessonId: number): {
  primary: string;
  fallback: string;
} {
  const safeId = Math.max(1, Math.floor(lessonId));
  return {
    primary: `/audio/sbt/${encodeURIComponent(`第${safeId}课.mp3`)}`,
    fallback: `/audio/sbt/sbt-${safeId}.mp3`,
  };
}

export function createEmptyHomeworkResponses(): HomeworkResponses {
  return {
    trueFalse: {},
    listeningMcq: {},
    fillBlank: {},
    reorder: {},
    grammarMcq: {},
  };
}

/**
 * Normalize Chinese text by removing punctuation and spaces for reorder grading.
 */
export function normalizeChineseForCompare(text: string): string {
  return text
    .replace(/[\s，。？！、：；“”"'（）()《》…,.?!:;—\-]/g, '')
    .trim();
}

/**
 * Count total questions and answered questions across both tabs.
 */
export function countHomeworkProgress(
  homework: LessonHomework,
  responses: HomeworkResponses
): {
  listeningAnswered: number;
  listeningTotal: number;
  readingAnswered: number;
  readingTotal: number;
  totalAnswered: number;
  totalQuestions: number;
} {
  const listeningTotal =
    homework.listening.trueFalse.length + homework.listening.mcq.length;
  const listeningAnswered =
    homework.listening.trueFalse.filter(
      (q) => typeof responses.trueFalse[q.id] === 'boolean'
    ).length +
    homework.listening.mcq.filter((q) => Boolean(responses.listeningMcq[q.id]))
      .length;

  const readingTotal =
    homework.readingWriting.fillBlanks.length +
    homework.readingWriting.reorder.length +
    homework.readingWriting.grammarMcq.length;

  const readingAnswered =
    homework.readingWriting.fillBlanks.filter((q) =>
      Boolean(responses.fillBlank[q.id]?.trim())
    ).length +
    homework.readingWriting.reorder.filter(
      (q) => (responses.reorder[q.id]?.length ?? 0) === q.tokens.length
    ).length +
    homework.readingWriting.grammarMcq.filter((q) =>
      Boolean(responses.grammarMcq[q.id])
    ).length;

  return {
    listeningAnswered,
    listeningTotal,
    readingAnswered,
    readingTotal,
    totalAnswered: listeningAnswered + readingAnswered,
    totalQuestions: listeningTotal + readingTotal,
  };
}

/**
 * Grade all homework sections deterministically.
 */
export function gradeHomework(
  homework: LessonHomework,
  responses: HomeworkResponses
): HomeworkGradeResult {
  const itemResults: Record<string, HomeworkItemGrade> = {};
  let listeningCorrect = 0;
  let readingCorrect = 0;

  for (const q of homework.listening.trueFalse) {
    const val = responses.trueFalse[q.id];
    const answered = typeof val === 'boolean';
    const correct = answered && val === q.isTrue;
    itemResults[q.id] = { answered, correct };
    if (correct) listeningCorrect += 1;
  }

  for (const q of homework.listening.mcq) {
    const val = responses.listeningMcq[q.id];
    const answered = Boolean(val);
    const correct = answered && val === q.correctKey;
    itemResults[q.id] = { answered, correct };
    if (correct) listeningCorrect += 1;
  }

  for (const q of homework.readingWriting.fillBlanks) {
    const val = (responses.fillBlank[q.id] ?? '').trim();
    const answered = val.length > 0;
    const correct = answered && val === q.answer.trim();
    itemResults[q.id] = { answered, correct };
    if (correct) readingCorrect += 1;
  }

  for (const q of homework.readingWriting.reorder) {
    const selectedIndices = responses.reorder[q.id] ?? [];
    const answered = selectedIndices.length > 0;
    const assembled = selectedIndices
      .map((idx) => q.tokens[idx] ?? '')
      .join('');
    const correct =
      selectedIndices.length === q.tokens.length &&
      normalizeChineseForCompare(assembled) ===
        normalizeChineseForCompare(q.answerCn);
    itemResults[q.id] = { answered, correct };
    if (correct) readingCorrect += 1;
  }

  for (const q of homework.readingWriting.grammarMcq) {
    const val = responses.grammarMcq[q.id];
    const answered = Boolean(val);
    const correct = answered && val === q.correctKey;
    itemResults[q.id] = { answered, correct };
    if (correct) readingCorrect += 1;
  }

  const listeningTotal =
    homework.listening.trueFalse.length + homework.listening.mcq.length;
  const readingTotal =
    homework.readingWriting.fillBlanks.length +
    homework.readingWriting.reorder.length +
    homework.readingWriting.grammarMcq.length;

  const total = listeningTotal + readingTotal;
  const correct = listeningCorrect + readingCorrect;
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    correct,
    total,
    percentage,
    listeningCorrect,
    listeningTotal,
    readingCorrect,
    readingTotal,
    itemResults,
  };
}

/**
 * Pure update helper for persisted per-lesson homework best score map.
 */
export function updateHomeworkProgressMap(
  currentMap: Record<number, HomeworkLessonProgress>,
  lessonId: number,
  grade: HomeworkGradeResult,
  now = Date.now()
): Record<number, HomeworkLessonProgress> {
  const prev = currentMap[lessonId];
  const isNewBest =
    !prev ||
    grade.percentage > prev.bestPercentage ||
    (grade.percentage === prev.bestPercentage && grade.correct > prev.bestCorrect);

  const nextEntry: HomeworkLessonProgress = {
    lessonId,
    bestCorrect: isNewBest ? grade.correct : prev.bestCorrect,
    total: grade.total,
    bestPercentage: isNewBest ? grade.percentage : prev.bestPercentage,
    lastCorrect: grade.correct,
    attempts: (prev?.attempts ?? 0) + 1,
    completedAt: now,
  };

  return {
    ...currentMap,
    [lessonId]: nextEntry,
  };
}

export function loadHomeworkProgressMap(): Record<number, HomeworkLessonProgress> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_HOMEWORK_PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, HomeworkLessonProgress>;
    const normalized: Record<number, HomeworkLessonProgress> = {};
    for (const [k, v] of Object.entries(parsed)) {
      const id = Number(k);
      if (Number.isFinite(id) && v && typeof v.bestCorrect === 'number') {
        normalized[id] = v;
      }
    }
    return normalized;
  } catch {
    return {};
  }
}

export function saveHomeworkProgressMap(
  map: Record<number, HomeworkLessonProgress>
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_HOMEWORK_PROGRESS_KEY,
      JSON.stringify(map)
    );
  } catch {
    // ignore storage quota errors
  }
}

/* ============================================================================
   CUSTOM WORKBOOK SETS (Extensible for detailed SBT workbook sets 1..18)
   ============================================================================ */

export const CUSTOM_HOMEWORK_MAP: Partial<Record<number, LessonHomework>> = {
  1: {
    lessonId: 1,
    titleCn: '第一课 · 课后作业',
    titleVn: 'Bài 1: Bạn ấy vừa cao vừa gầy',
    ...(() => {
      const urls = getSbtAudioUrls(1);
      return {
        audioPrimaryUrl: urls.primary,
        audioFallbackUrl: urls.fallback,
      };
    })(),
    listening: {
      trueFalse: [
        {
          id: 'hw1-tf-1',
          statementCn: '李文比杨同乐高，身高有一米八。',
          statementPinyin: 'Lǐ Wén bǐ Yáng Tónglè gāo, shēngāo yǒu yì mǐ bā.',
          statementVn: 'Lý Văn cao hơn Dương Đồng Lạc, chiều cao là 1 mét 8.',
          audioScriptCn:
            '王一雪：是长得有点儿像，但是他比同乐高，身高有一米八。',
          isTrue: true,
          explanationVn:
            'Đúng. Trong bài khóa 1, Vương Nhất Tuyết nói Lý Văn cao hơn Đồng Lạc và cao 1m8.',
        },
        {
          id: 'hw1-tf-2',
          statementCn: '白家月认识李文已经两年了。',
          statementPinyin: 'Bái Jiāyuè rènshi Lǐ Wén yǐjīng liǎng nián le.',
          statementVn: 'Bạch Gia Nguyệt đã quen Lý Văn được hai năm rồi.',
          audioScriptCn:
            '白家月：我刚来这儿就认识他了，已经认识三年了。',
          isTrue: false,
          explanationVn:
            'Sai. Bạch Gia Nguyệt quen Lý Văn ngay khi mới đến, tính đến nay đã quen được 3 năm (三年), không phải 2 năm.',
        },
        {
          id: 'hw1-tf-3',
          statementCn: '王一雪觉得杨同乐比白家月高一点儿。',
          statementPinyin: 'Wáng Yīxuě juéde Yáng Tónglè bǐ Bái Jiāyuè gāo yìdiǎnr.',
          statementVn: 'Vương Nhất Tuyết thấy Dương Đồng Lạc cao hơn Bạch Gia Nguyệt một chút.',
          audioScriptCn:
            '王一雪：我记得家月也很高，你俩谁高？——杨同乐：我比她高一点儿，但是她比我瘦。',
          isTrue: true,
          explanationVn:
            'Đúng. Dương Đồng Lạc xác nhận mình cao hơn Bạch Gia Nguyệt một chút, nhưng Gia Nguyệt gầy hơn.',
        },
      ],
      mcq: [
        {
          id: 'hw1-lmcq-1',
          questionCn: '刘明一开始以为照片里跟白家月在一起的是谁？',
          questionPinyin:
            'Liú Míng yì kāishǐ yǐwéi zhàopiàn lǐ gēn Bái Jiāyuè zài yìqǐ de shì shéi?',
          questionVn:
            'Ban đầu Lưu Minh tưởng người ở cùng Bạch Gia Nguyệt trong ảnh là ai?',
          audioScriptCn:
            '刘明：这是杨同乐吗？他怎么跟白家月在一起？我还以为是同乐呢。',
          options: [
            { key: 'A', cn: '李文', pinyin: 'Lǐ Wén', vn: 'Lý Văn' },
            { key: 'B', cn: '杨同乐', pinyin: 'Yáng Tónglè', vn: 'Dương Đồng Lạc' },
            { key: 'C', cn: '王一飞', pinyin: 'Wáng Yīfēi', vn: 'Vương Nhất Phi' },
            { key: 'D', cn: '陈天中', pinyin: 'Chén Tiānzhōng', vn: 'Trần Thiên Trung' },
          ],
          correctKey: 'B',
          explanationVn:
            'Lưu Minh tưởng nhầm Lý Văn là Dương Đồng Lạc vì hai người trông hơi giống nhau.',
        },
        {
          id: 'hw1-lmcq-2',
          questionCn: '白家月和李文每个周末常常一起做什么？',
          questionPinyin:
            'Bái Jiāyuè hé Lǐ Wén měi gè zhōumò chángcháng yìqǐ zuò shénme?',
          questionVn:
            'Bạch Gia Nguyệt và Lý Văn mỗi cuối tuần thường làm gì cùng nhau?',
          audioScriptCn:
            '白家月：我们俩每个周末都一起打网球，有时候还一起看电影。',
          options: [
            { key: 'A', cn: '打篮球', pinyin: 'dǎ lánqiú', vn: 'Chơi bóng rổ' },
            { key: 'B', cn: '学做饭', pinyin: 'xué zuòfàn', vn: 'Học nấu ăn' },
            { key: 'C', cn: '打网球', pinyin: 'dǎ wǎngqiú', vn: 'Đánh quần vợt' },
            { key: 'D', cn: '去爬山', pinyin: 'qù páshān', vn: 'Đi leo núi' },
          ],
          correctKey: 'C',
          explanationVn:
            'Mỗi cuối tuần hai người đều cùng nhau đánh quần vợt (打网球), thỉnh thoảng còn đi xem phim.',
        },
        {
          id: 'hw1-lmcq-3',
          questionCn: '根据课文四，白家月觉得李文的性格怎么样？',
          questionPinyin:
            'Gēnjù kèwén sì, Bái Jiāyuè juéde Lǐ Wén de xìnggé zěnmeyàng?',
          questionVn: 'Theo bài khóa 4, Bạch Gia Nguyệt thấy tính cách Lý Văn thế nào?',
          audioScriptCn:
            '他长得又高又瘦，性格非常友好，总是很热情地帮助别人。',
          options: [
            { key: 'A', cn: '有点儿害羞', pinyin: 'yǒudiǎnr hàixiū', vn: 'Hơi ngại ngùng' },
            { key: 'B', cn: '非常友好、热情', pinyin: 'fēicháng yǒuhǎo, rèqíng', vn: 'Rất thân thiện, nhiệt tình' },
            { key: 'C', cn: '不太爱说话', pinyin: 'bú tài ài shuōhuà', vn: 'Không thích nói chuyện' },
            { key: 'D', cn: '比较严肃', pinyin: 'bǐjiào yánsù', vn: 'Khá nghiêm túc' },
          ],
          correctKey: 'B',
          explanationVn:
            'Trong bài khóa 4, Lý Văn được miêu tả là người thân thiện và luôn nhiệt tình giúp đỡ mọi người.',
        },
      ],
    },
    readingWriting: {
      fillBlankWordBank: ['以为', '看上去', '性格', '友好'],
      fillBlanks: [
        {
          id: 'hw1-fb-1',
          before: '我还',
          after: '今天不上课呢，原来九点有汉语课。',
          vn: 'Tôi còn tưởng hôm nay không lên lớp, hóa ra 9 giờ có tiết tiếng Trung.',
          answer: '以为',
          explanationVn: '“以为” (tưởng rằng) dùng cho suy đoán không đúng với thực tế.',
        },
        {
          id: 'hw1-fb-2',
          before: '他们俩',
          after: '有点儿像，很多人都认错了。',
          vn: 'Hai người họ trông hơi giống nhau, rất nhiều người nhận nhầm rồi.',
          answer: '看上去',
          explanationVn: '“看上去” (trông có vẻ, nhìn bề ngoài) diễn tả đánh giá qua thị giác.',
        },
        {
          id: 'hw1-fb-3',
          before: '我的新同学',
          after: '很开朗，大家都很喜欢他。',
          vn: 'Bạn học mới của tôi tính cách rất cởi mở, ai cũng thích cậu ấy.',
          answer: '性格',
          explanationVn: '“性格” là danh từ nghĩa là tính cách.',
        },
        {
          id: 'hw1-fb-4',
          before: '这里的老师和同学都非常',
          after: '，经常帮助我。',
          vn: 'Thầy cô và bạn học ở đây đều rất thân thiện, thường xuyên giúp đỡ tôi.',
          answer: '友好',
          explanationVn: '“友好” là tính từ nghĩa là thân thiện, hữu nghị.',
        },
      ],
      reorder: [
        {
          id: 'hw1-ro-1',
          tokens: ['又瘦', '长得', '我的朋友', '又高'],
          answerTokens: ['我的朋友', '长得', '又高', '又瘦'],
          answerCn: '我的朋友长得又高又瘦。',
          vn: 'Bạn của tôi trông vừa cao vừa gầy.',
          explanationVn: 'Cấu trúc “主语 + 长得 + 又 A 又 B” mô tả hai đặc điểm ngoại hình song song.',
        },
        {
          id: 'hw1-ro-2',
          tokens: ['高一点儿', '弟弟', '比我', '但是我比他瘦'],
          answerTokens: ['弟弟', '比我', '高一点儿', '但是我比他瘦'],
          answerCn: '弟弟比我高一点儿，但是我比他瘦。',
          vn: 'Em trai cao hơn tôi một chút, nhưng tôi gầy hơn em ấy.',
          explanationVn: 'Câu so sánh “A 比 B + 形容词 + 一点儿” đặt trước vế tương phản “但是……”.',
        },
        {
          id: 'hw1-ro-3',
          tokens: ['以为', '我还', '你是', '北京人呢'],
          answerTokens: ['我还', '以为', '你是', '北京人呢'],
          answerCn: '我还以为你是北京人呢。',
          vn: 'Tôi còn tưởng bạn là người Bắc Kinh cơ đấy.',
          explanationVn: 'Trật tự chuẩn của câu dùng “以为”: Chủ ngữ + 还 + 以为 + mệnh đề + 呢.',
        },
      ],
      grammarMcq: [
        {
          id: 'hw1-gmcq-1',
          promptCn: 'Chọn câu dùng đúng cấu trúc “又……又……”:',
          promptVn: 'Biểu thị hai đặc điểm hoặc tính chất cùng tồn tại song song.',
          options: [
            { key: 'A', text: '这个西瓜又大又甜，非常好吃。' },
            { key: 'B', text: '他今天又去学校，又明天去公园。' },
            { key: 'C', text: '这件衣服又很便宜，又很漂亮。' },
            { key: 'D', text: '我又喜欢喝茶，不又喜欢喝咖啡。' },
          ],
          correctKey: 'A',
          explanationVn:
            'Trong “又 A 又 B”, A và B cùng chỉ đặc điểm của một đối tượng và không dùng kèm phó từ mức độ “很”.',
        },
        {
          id: 'hw1-gmcq-2',
          promptCn: 'Từ “以为” thường được dùng trong tình huống nào?',
          promptVn: 'Phân biệt “以为” với “觉得 / 认为”.',
          options: [
            { key: 'A', text: 'Nêu kế hoạch chắc chắn sẽ làm trong tương lai' },
            { key: 'B', text: 'Diễn tả điều người nói từng tưởng nhưng thực tế không phải vậy' },
            { key: 'C', text: 'Đưa ra yêu cầu hoặc mệnh lệnh lịch sự' },
            { key: 'D', text: 'So sánh mức độ cao thấp giữa hai sự vật' },
          ],
          correctKey: 'B',
          explanationVn:
            '“以为” biểu thị nhận định chủ quan ban đầu nhưng kết quả thực tế lại khác với suy nghĩ đó.',
        },
        {
          id: 'hw1-gmcq-3',
          promptCn: 'Điền thành phần đúng: “他比我_____，但是汉语说得比我好。”',
          promptVn: 'Chọn dạng đúng cho câu so sánh có bổ ngữ số lượng.',
          options: [
            { key: 'A', text: '很矮' },
            { key: 'B', text: '矮一点儿' },
            { key: 'C', text: '非常矮' },
            { key: 'D', text: '太矮了' },
          ],
          correctKey: 'B',
          explanationVn:
            'Trong câu chữ “比” không đặt “很 / 非常 / 太” trước tính từ; dùng “一点儿 / 多了 / 得多” sau tính từ.',
        },
      ],
    },
  },
};

/* ============================================================================
   DETERMINISTIC AUTO-GENERATOR FOR ANY LESSON (1..18 + Custom AI Lessons)
   ============================================================================ */

function deterministicPermute<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  if (arr.length <= 1) return arr;
  let state = (seed * 9301 + 49297) % 233280;
  for (let i = arr.length - 1; i > 0; i--) {
    state = (state * 9301 + 49297) % 233280;
    const j = state % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure order actually changed when possible
  const unchanged = arr.every((val, idx) => val === items[idx]);
  if (unchanged && arr.length > 1) {
    [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
  }
  return arr;
}

/**
 * Split a Chinese sentence into 3..5 readable semantic chunks for sentence-reordering exercises.
 */
function chunkChineseSentence(sentence: string, vocabList: VocabItem[]): string[] {
  const clean = sentence.replace(/[。？！?!]+$/g, '').trim();
  if (!clean) return [];

  // 1. If the sentence already has commas/clauses, split on commas first
  const clauses = clean
    .split(/[，,、；;：:]+/)
    .map((c) => c.trim())
    .filter(Boolean);

  if (clauses.length >= 3 && clauses.length <= 5) {
    return clauses;
  }

  // 2. Further split long clauses into 2-4 char semantic pieces, preserving lesson vocab intact
  const vocabHanzi = vocabList
    .map((v) => v.hanzi)
    .filter((h) => h.length >= 2)
    .sort((a, b) => b.length - a.length);

  const chunks: string[] = [];
  for (const clause of clauses) {
    if (clause.length <= 4) {
      chunks.push(clause);
      continue;
    }

    let cursor = 0;
    while (cursor < clause.length) {
      const rest = clause.slice(cursor);
      // Try matching a known vocab word at current position
      const matchedVocab = vocabHanzi.find((w) => rest.startsWith(w));
      if (matchedVocab && rest.length - matchedVocab.length !== 1) {
        chunks.push(matchedVocab);
        cursor += matchedVocab.length;
        continue;
      }

      const remaining = clause.length - cursor;
      if (remaining <= 4) {
        chunks.push(rest);
        break;
      }
      const step = remaining === 5 ? 2 : remaining >= 7 ? 3 : 2;
      chunks.push(clause.slice(cursor, cursor + step));
      cursor += step;
    }
  }

  // Merge if too many tiny chunks (> 5) so the puzzle stays pleasant and crisp
  while (chunks.length > 5) {
    let minPairIdx = 0;
    let minPairLen = Infinity;
    for (let i = 0; i < chunks.length - 1; i++) {
      const pairLen = chunks[i].length + chunks[i + 1].length;
      if (pairLen < minPairLen) {
        minPairLen = pairLen;
        minPairIdx = i;
      }
    }
    chunks.splice(minPairIdx, 2, chunks[minPairIdx] + chunks[minPairIdx + 1]);
  }

  return chunks;
}

function buildGeneratedHomework(lesson: LessonData): LessonHomework {
  const { primary, fallback } = getSbtAudioUrls(lesson.id);
  const allTexts = lesson.texts;
  const allChoiceQs = allTexts.flatMap((t) =>
    t.choiceQuestions.map((q) => ({ text: t, q }))
  );

  // --- 1A. Listening True/False (3 items from lesson texts & choice questions) ---
  const trueFalse: HomeworkTrueFalseQuestion[] = [];
  for (let i = 0; i < 3; i++) {
    const src = allChoiceQs[i];
    if (src) {
      const correctOpt = src.q.options.find((o) => o.key === src.q.correctKey);
      const wrongOpt = src.q.options.find((o) => o.key !== src.q.correctKey);
      const makeTrue = i % 2 === 0;
      const chosenOpt = makeTrue ? correctOpt : wrongOpt ?? correctOpt;
      const firstTwoLines = src.text.lines
        .slice(0, 2)
        .map((l) => (l.speaker ? `${l.speaker}：${l.cn}` : l.cn))
        .join(' ');

      trueFalse.push({
        id: `hw${lesson.id}-tf-${i + 1}`,
        statementCn: `${src.q.questionCn.replace(/[？?]+$/, '')} → ${chosenOpt?.cn ?? ''}`,
        statementPinyin: `${src.q.questionPinyin} ${chosenOpt?.pinyin ?? ''}`.trim(),
        statementVn: `${src.q.questionVn.replace(/\?+$/, '')}: ${chosenOpt?.vn ?? ''}.`,
        audioScriptCn: firstTwoLines || src.text.subtitleCn,
        isTrue: makeTrue,
        explanationVn: makeTrue
          ? `Đúng. Theo ${src.text.titleCn}, đáp án chính xác là “${correctOpt?.cn ?? ''}” (${correctOpt?.vn ?? ''}).`
          : `Sai. Theo ${src.text.titleCn}, thông tin đúng phải là “${correctOpt?.cn ?? ''}” (${correctOpt?.vn ?? ''}).`,
      });
    } else {
      const fallbackText = allTexts[i % Math.max(1, allTexts.length)];
      const sampleLine = fallbackText?.lines[0];
      trueFalse.push({
        id: `hw${lesson.id}-tf-${i + 1}`,
        statementCn: sampleLine?.cn ?? `${lesson.titleCn}。`,
        statementPinyin: sampleLine?.pinyin ?? lesson.titlePinyin,
        statementVn: sampleLine?.vn ?? lesson.titleVn,
        audioScriptCn: sampleLine?.cn ?? lesson.titleCn,
        isTrue: true,
        explanationVn: `Đúng. Câu này trùng khớp với nội dung ${fallbackText?.titleCn ?? 'bài học'}.`,
      });
    }
  }

  // --- 1B. Listening MCQ (3 items, A/B/C/D) ---
  const listeningMcq: HomeworkMcqQuestion[] = [];
  const mcqStartIdx = allChoiceQs.length >= 6 ? 3 : 0;
  for (let i = 0; i < 3; i++) {
    const src = allChoiceQs[(mcqStartIdx + i) % Math.max(1, allChoiceQs.length)];
    if (src) {
      const existingCn = new Set(src.q.options.map((o) => o.cn));
      // Add a plausible 4th distractor option D from lesson vocabulary/other options
      const extraVocab = lesson.vocabulary.find(
        (v) => !existingCn.has(v.hanzi) && v.hanzi.length >= 2
      );
      const optionD: HomeworkMcqOption = {
        key: 'D',
        cn: extraVocab ? `关于“${extraVocab.hanzi}”` : '课文里没有提到',
        pinyin: extraVocab ? `guānyú "${extraVocab.pinyin}"` : 'kèwén lǐ méiyǒu tídào',
        vn: extraVocab
          ? `Liên quan đến “${extraVocab.meaning}”`
          : 'Không được nhắc tới trong bài',
      };

      const options: HomeworkMcqOption[] = [
        ...src.q.options.map((o) => ({
          key: o.key as HomeworkChoiceKey,
          cn: o.cn,
          pinyin: o.pinyin,
          vn: o.vn,
        })),
        optionD,
      ];

      const correctOpt = options.find((o) => o.key === src.q.correctKey);
      const scriptSnippet = src.text.lines
        .slice(0, 3)
        .map((l) => (l.speaker ? `${l.speaker}：${l.cn}` : l.cn))
        .join(' ');

      listeningMcq.push({
        id: `hw${lesson.id}-lmcq-${i + 1}`,
        questionCn: src.q.questionCn,
        questionPinyin: src.q.questionPinyin,
        questionVn: src.q.questionVn,
        audioScriptCn: scriptSnippet,
        options,
        correctKey: src.q.correctKey,
        explanationVn: `Đáp án đúng là ${src.q.correctKey} (${correctOpt?.cn ?? ''} — ${correctOpt?.vn ?? ''}) theo ${src.text.titleCn}.`,
      });
    }
  }

  // --- 2A. Fill-in-the-blank (4 items drawn from lesson fillBlankItems or vocab examples) ---
  const fillBlanks: HomeworkFillBlankQuestion[] = [];
  const chosenFillSource = lesson.fillBlankItems.slice(0, 4);
  if (chosenFillSource.length >= 4) {
    chosenFillSource.forEach((item, idx) => {
      const vocabMatch = lesson.vocabulary.find((v) => v.hanzi === item.answer);
      fillBlanks.push({
        id: `hw${lesson.id}-fb-${idx + 1}`,
        before: item.before,
        after: item.after,
        vn: item.vn,
        answer: item.answer,
        explanationVn: vocabMatch
          ? `“${vocabMatch.hanzi}” (${vocabMatch.pinyin}) nghĩa là “${vocabMatch.meaning}”, phù hợp ngữ cảnh câu.`
          : `Đáp án chuẩn là “${item.answer}”.`,
      });
    });
  } else {
    // Fallback using vocab examples if fillBlankItems has < 4 items
    const usableVocab = lesson.vocabulary.filter(
      (v) => v.examples[0]?.cn.includes(v.hanzi)
    );
    usableVocab.slice(0, 4).forEach((v, idx) => {
      const ex = v.examples[0];
      const pos = ex.cn.indexOf(v.hanzi);
      fillBlanks.push({
        id: `hw${lesson.id}-fb-${idx + 1}`,
        before: ex.cn.slice(0, pos),
        after: ex.cn.slice(pos + v.hanzi.length),
        vn: ex.vn,
        answer: v.hanzi,
        explanationVn: `“${v.hanzi}” (${v.pinyin}): ${v.meaning}.`,
      });
    });
  }

  const fillBlankWordBank = deterministicPermute(
    Array.from(new Set(fillBlanks.map((fb) => fb.answer))),
    lesson.id * 17 + 3
  );

  // --- 2B. Sentence Reorder (3 items from grammar examples / vocab examples) ---
  const candidateSentences: { cn: string; vn: string; note: string }[] = [];
  for (const gp of lesson.grammar) {
    for (const ex of gp.examples) {
      const cleanLen = normalizeChineseForCompare(ex.cn).length;
      if (cleanLen >= 7 && cleanLen <= 18 && !ex.cn.includes('A：')) {
        candidateSentences.push({
          cn: ex.cn,
          vn: ex.vn,
          note: `Vận dụng cấu trúc ngữ pháp “${gp.titleCn}” (${gp.titleVn}).`,
        });
      }
    }
  }
  if (candidateSentences.length < 3) {
    for (const v of lesson.vocabulary) {
      const ex = v.examples[0];
      if (!ex) continue;
      const cleanLen = normalizeChineseForCompare(ex.cn).length;
      if (cleanLen >= 7 && cleanLen <= 18) {
        candidateSentences.push({
          cn: ex.cn,
          vn: ex.vn,
          note: `Câu mẫu sử dụng từ mới “${v.hanzi}” (${v.meaning}).`,
        });
      }
    }
  }

  const reorder: HomeworkReorderQuestion[] = [];
  const usedReorderCn = new Set<string>();
  for (const cand of candidateSentences) {
    if (reorder.length >= 3) break;
    if (usedReorderCn.has(cand.cn)) continue;
    const answerTokens = chunkChineseSentence(cand.cn, lesson.vocabulary);
    if (answerTokens.length < 3) continue;
    usedReorderCn.add(cand.cn);
    const shuffled = deterministicPermute(
      answerTokens,
      lesson.id * 31 + reorder.length * 7 + 5
    );
    reorder.push({
      id: `hw${lesson.id}-ro-${reorder.length + 1}`,
      tokens: shuffled,
      answerTokens,
      answerCn: cand.cn,
      vn: cand.vn,
      explanationVn: cand.note,
    });
  }

  // --- 2C. Grammar & Usage MCQ (3 items drawn from lesson grammar + vocabulary) ---
  const grammarMcq: HomeworkGrammarMcqQuestion[] = [];
  const keys: HomeworkChoiceKey[] = ['A', 'B', 'C', 'D'];

  for (let i = 0; i < Math.min(2, lesson.grammar.length); i++) {
    const gp = lesson.grammar[i];
    const correctEx = gp.examples[0];
    const otherGps = lesson.grammar.filter((g) => g.number !== gp.number);

    // Question type: Identify the correct usage / meaning of the grammar point
    const distractorMeanings = [
      ...otherGps.map((g) => `${g.titleVn}`),
      'Biểu thị hành động đã kết thúc hoàn toàn trong quá khứ',
      'Dùng để hỏi đường hoặc khoảng cách địa lý',
      'Biểu thị sự từ chối lịch sự trong hội thoại',
    ].filter((d) => d !== gp.titleVn);

    const uniqueDistractors = Array.from(new Set(distractorMeanings)).slice(0, 3);
    const rawOptions = [
      { text: gp.titleVn, isCorrect: true },
      ...uniqueDistractors.map((t) => ({ text: t, isCorrect: false })),
    ];
    const permuted = deterministicPermute(rawOptions, lesson.id * 43 + i * 11);
    const correctIdx = permuted.findIndex((o) => o.isCorrect);

    grammarMcq.push({
      id: `hw${lesson.id}-gmcq-${grammarMcq.length + 1}`,
      promptCn: correctEx
        ? `Điểm ngữ pháp “${gp.titleCn}” trong câu “${correctEx.cn}” dùng để làm gì?`
        : `Điểm ngữ pháp “${gp.titleCn}” trong bài có chức năng nào sau đây?`,
      promptVn: gp.explanationVn.split(/[.。]/)[0]?.trim()
        ? 'Chọn cách hiểu đúng nhất theo trọng tâm ngữ pháp của bài.'
        : 'Chọn phương án đúng nhất.',
      options: permuted.map((o, idx) => ({
        key: keys[idx],
        text: o.text,
      })),
      correctKey: keys[Math.max(0, correctIdx)],
      explanationVn: `${gp.titleCn}: ${gp.titleVn}. ${gp.explanationVn.slice(0, 140)}${gp.explanationVn.length > 140 ? '…' : ''}`,
    });
  }

  // Add a vocabulary-meaning / context MCQ so grammarMcq always has 3 items
  const vocabPool = lesson.vocabulary.filter((v) => v.meaning.trim().length > 0);
  while (grammarMcq.length < 3 && vocabPool.length >= 4) {
    const targetIdx = (lesson.id + grammarMcq.length * 3) % vocabPool.length;
    const target = vocabPool[targetIdx];
    const distractors = vocabPool
      .filter((v) => v.hanzi !== target.hanzi && v.meaning !== target.meaning)
      .slice(0, 3);
    if (distractors.length < 3) break;

    const rawOptions = [
      { text: target.meaning, isCorrect: true },
      ...distractors.map((d) => ({ text: d.meaning, isCorrect: false })),
    ];
    const permuted = deterministicPermute(
      rawOptions,
      lesson.id * 59 + grammarMcq.length * 13
    );
    const correctIdx = permuted.findIndex((o) => o.isCorrect);

    grammarMcq.push({
      id: `hw${lesson.id}-gmcq-${grammarMcq.length + 1}`,
      promptCn: `Từ mới “${target.hanzi}” (${target.pinyin}) trong Bài ${lesson.id} có nghĩa là gì?`,
      promptVn: target.examples[0]
        ? `Ví dụ: ${target.examples[0].cn}`
        : `Từ loại: ${target.pos}`,
      options: permuted.map((o, idx) => ({
        key: keys[idx],
        text: o.text,
      })),
      correctKey: keys[Math.max(0, correctIdx)],
      explanationVn: `“${target.hanzi}” (${target.pinyin}, ${target.pos}) nghĩa là “${target.meaning}”.`,
    });
  }

  return {
    lessonId: lesson.id,
    titleCn: `${lesson.lessonNumberCn} · 课后作业`,
    titleVn: `Bài ${lesson.id}: ${lesson.titleVn}`,
    audioPrimaryUrl: primary,
    audioFallbackUrl: fallback,
    listening: {
      trueFalse,
      mcq: listeningMcq,
    },
    readingWriting: {
      fillBlankWordBank,
      fillBlanks,
      reorder,
      grammarMcq,
    },
  };
}

/**
 * Retrieve custom homework set if configured for lesson.id; otherwise generate a complete,
 * high-quality lesson-scoped homework set from the lesson's vocabulary, grammar, and texts.
 */
export function getHomeworkForLesson(lesson: LessonData): LessonHomework {
  const custom = CUSTOM_HOMEWORK_MAP[lesson.id];
  if (custom) return custom;
  return buildGeneratedHomework(lesson);
}
