import type { HomeworkChoiceKey } from './homework';

export interface SbtListeningPart1Card {
  key: HomeworkChoiceKey;
  emoji: string;
  titleVn: string;
  keywordsCn?: string;
  isExample?: boolean;
}

export interface SbtListeningPart1LessonData {
  lessonId: number;
  cards: readonly [
    SbtListeningPart1Card,
    SbtListeningPart1Card,
    SbtListeningPart1Card,
    SbtListeningPart1Card,
  ];
  answers: Readonly<Record<1 | 2 | 3, HomeworkChoiceKey>>;
  hintsVn: Readonly<Record<1 | 2 | 3, string>>;
}

export const SBT_PART1_QUESTION_NUMBERS = [1, 2, 3] as const;
export type SbtPart1QuestionNum = (typeof SBT_PART1_QUESTION_NUMBERS)[number];

/**
 * Shared example card D (例如) across all 18 New HSK 3 (3.0) SBT lessons.
 */
export const SBT_PART1_EXAMPLE_CARD_D: SbtListeningPart1Card = {
  key: 'D',
  emoji: '📞',
  titleVn: 'Gọi điện tìm giám đốc Trương (đang họp)',
  keywordsCn: '打电话找张经理开会',
  isExample: true,
};

function makeLessonPart1(
  lessonId: number,
  cardA: Omit<SbtListeningPart1Card, 'key'>,
  cardB: Omit<SbtListeningPart1Card, 'key'>,
  cardC: Omit<SbtListeningPart1Card, 'key'>,
  answers: Record<SbtPart1QuestionNum, HomeworkChoiceKey>,
  hintsVn: Record<SbtPart1QuestionNum, string>
): SbtListeningPart1LessonData {
  return {
    lessonId,
    cards: [
      { key: 'A', ...cardA },
      { key: 'B', ...cardB },
      { key: 'C', ...cardC },
      SBT_PART1_EXAMPLE_CARD_D,
    ],
    answers,
    hintsVn,
  };
}

/**
 * Canonical 4-card A/B/C/D visual data, answer keys, and post-submit listening hints
 * for New HSK 3 (3.0) Workbook (SBT) Part I (Câu 1–3), Lessons 1–18.
 */
export const HSK3_LISTENING_PART1_MAP: Readonly<
  Record<number, SbtListeningPart1LessonData>
> = {
  1: makeLessonPart1(
    1,
    {
      emoji: '🛂',
      titleVn: 'Tìm hộ chiếu trong cặp sách',
      keywordsCn: '找护照 / 书包',
    },
    {
      emoji: '👩‍🏫',
      titleVn: 'Cô giáo mới trông rất trẻ',
      keywordsCn: '新老师 / 年轻',
    },
    {
      emoji: '🧳',
      titleVn: 'Vali hành lý đi du lịch',
      keywordsCn: '行李箱 / 旅游',
    },
    { 1: 'A', 2: 'C', 3: 'B' },
    {
      1: 'Hội thoại nhắc tới việc tìm hộ chiếu và nhớ ra đã để trong cặp sách (找护照 / 书包).',
      2: 'Hội thoại nói về việc chuẩn bị vali hành lý cho chuyến đi du lịch (行李箱 / 旅游).',
      3: 'Hội thoại nhận xét cô giáo mới trông rất trẻ (新老师 / 年轻).',
    }
  ),
  2: makeLessonPart1(
    2,
    {
      emoji: '🍜',
      titleVn: 'Nấu mì ăn liền',
      keywordsCn: '做方便面',
    },
    {
      emoji: '🛵',
      titleVn: 'Giao đồ ăn gọi ngoài',
      keywordsCn: '送外卖',
    },
    {
      emoji: '🥢',
      titleVn: 'Đôi đũa và cái bát',
      keywordsCn: '一双筷子和一个碗',
    },
    { 1: 'A', 2: 'C', 3: 'B' },
    {
      1: 'Hội thoại nói về việc ở nhà tự nấu mì ăn liền cho nhanh (做方便面).',
      2: 'Hội thoại nhắc tới việc lấy một đôi đũa và một cái bát (一双筷子和一个碗).',
      3: 'Hội thoại nói về người giao đồ ăn gọi ngoài mang cơm tới (送外卖).',
    }
  ),
  3: makeLessonPart1(
    3,
    {
      emoji: '❄️',
      titleVn: 'Bật điều hòa, đóng cửa',
      keywordsCn: '开空调 / 关门',
    },
    {
      emoji: '🧊',
      titleVn: 'Cửa tủ lạnh đang mở',
      keywordsCn: '冰箱门打开了',
    },
    {
      emoji: '📚',
      titleVn: 'Bê giúp chồng sách nặng',
      keywordsCn: '搬书',
    },
    { 1: 'B', 2: 'A', 3: 'C' },
    {
      1: 'Hội thoại nhắc nhau kiểm tra vì cửa tủ lạnh vẫn đang mở (冰箱门打开了).',
      2: 'Hội thoại nhắc bật điều hòa lên và đóng cửa phòng lại (开空调 / 关门).',
      3: 'Hội thoại nhờ người bê giúp chồng sách nặng vào phòng (搬书).',
    }
  ),
  4: makeLessonPart1(
    4,
    {
      emoji: '🐎',
      titleVn: 'Cưỡi ngựa trên thảo nguyên',
      keywordsCn: '去草原骑马',
    },
    {
      emoji: '🏨',
      titleVn: 'Phòng khách sạn gần biển đẹp',
      keywordsCn: '海边宾馆房间',
    },
    {
      emoji: '✈️',
      titleVn: 'Máy bay trễ chuyến 2 tiếng',
      keywordsCn: '飞机晚点',
    },
    { 1: 'C', 2: 'B', 3: 'A' },
    {
      1: 'Hội thoại báo chuyến bay bị trễ 2 tiếng nên chưa thể khởi hành đúng giờ (飞机晚点).',
      2: 'Hội thoại khen phòng khách sạn gần biển rất đẹp và thoải mái (海边宾馆房间).',
      3: 'Hội thoại dự định đi du lịch thảo nguyên để trải nghiệm cưỡi ngựa (去草原骑马).',
    }
  ),
  5: makeLessonPart1(
    5,
    {
      emoji: '👟',
      titleVn: 'Vào cửa hàng mua giày',
      keywordsCn: '鞋店买鞋',
    },
    {
      emoji: '☀️',
      titleVn: 'Trời nắng đẹp, ra ngoài đi dạo',
      keywordsCn: '出太阳 / 大晴天',
    },
    {
      emoji: '📷',
      titleVn: 'Máy ảnh bị hỏng không chụp được',
      keywordsCn: '相机坏了',
    },
    { 1: 'C', 2: 'B', 3: 'A' },
    {
      1: 'Hội thoại nói chiếc máy ảnh bị hỏng nên không thể chụp ảnh được (相机坏了).',
      2: 'Hội thoại rủ nhau ra ngoài đi dạo vì trời đã hửng nắng rất đẹp (出太阳 / 大晴天).',
      3: 'Hội thoại nói về việc vào cửa hàng chọn mua đôi giày mới (鞋店买鞋).',
    }
  ),
  6: makeLessonPart1(
    6,
    {
      emoji: '🛗',
      titleVn: 'Đứng đợi thang máy',
      keywordsCn: '等电梯',
    },
    {
      emoji: '🎧',
      titleVn: 'Chiếc tai nghe trên bàn',
      keywordsCn: '桌子上的耳机',
    },
    {
      emoji: '🎬',
      titleVn: 'Ở nhà xem phim ngày nghỉ',
      keywordsCn: '在家看电影',
    },
    { 1: 'A', 2: 'C', 3: 'B' },
    {
      1: 'Hội thoại nói đang đứng đợi thang máy lên tầng trên (等电梯).',
      2: 'Hội thoại kể ngày nghỉ cuối tuần ở nhà xem phim thư giãn (在家看电影).',
      3: 'Hội thoại hỏi và chỉ chiếc tai nghe đang đặt trên bàn (桌子上的耳机).',
    }
  ),
  7: makeLessonPart1(
    7,
    {
      emoji: '👗',
      titleVn: 'Chọn mua chiếc váy đẹp',
      keywordsCn: '选裙子',
    },
    {
      emoji: '🚲',
      titleVn: 'Đi thử chiếc xe đạp mới',
      keywordsCn: '骑自行车试试',
    },
    {
      emoji: '🪑',
      titleVn: 'Chọn bàn học (cỡ vừa, hơi thấp)',
      keywordsCn: '桌子大小高矮',
    },
    { 1: 'A', 2: 'C', 3: 'B' },
    {
      1: 'Hội thoại bàn chọn màu và kiểu dáng của chiếc váy đẹp (选裙子).',
      2: 'Hội thoại so sánh kích cỡ, độ cao thấp khi chọn chiếc bàn học (桌子大小高矮).',
      3: 'Hội thoại đề nghị đạp thử chiếc xe đạp mới xem có vừa không (骑自行车试试).',
    }
  ),
  8: makeLessonPart1(
    8,
    {
      emoji: '🏸',
      titleVn: 'Đánh bóng ở nhà thi đấu',
      keywordsCn: '体育馆打球',
    },
    {
      emoji: '💊',
      titleVn: 'Mấy loại thuốc bác sĩ kê',
      keywordsCn: '医生开的药',
    },
    {
      emoji: '🩺',
      titleVn: 'Bác sĩ khám chân bị đau',
      keywordsCn: '检查腿疼',
    },
    { 1: 'A', 2: 'C', 3: 'B' },
    {
      1: 'Hội thoại hẹn nhau đến nhà thi đấu đánh bóng rèn luyện sức khỏe (体育馆打球).',
      2: 'Hội thoại nói về việc đi gặp bác sĩ khám chân bị đau (检查腿疼).',
      3: 'Hội thoại nhắc cách uống mấy loại thuốc bác sĩ vừa kê đơn (医生开的药).',
    }
  ),
  9: makeLessonPart1(
    9,
    {
      emoji: '⚽',
      titleVn: 'Các bạn nam đá bóng ngoài sân',
      keywordsCn: '球场踢球',
    },
    {
      emoji: '📸',
      titleVn: 'Chụp ảnh cùng vận động viên',
      keywordsCn: '和运动员拍照',
    },
    {
      emoji: '📝',
      titleVn: 'Xem điểm thi cao, rất hài lòng',
      keywordsCn: '考试成绩满意',
    },
    { 1: 'C', 2: 'A', 3: 'B' },
    {
      1: 'Hội thoại nói kết quả điểm thi lần này cao nên rất hài lòng (考试成绩满意).',
      2: 'Hội thoại nhắc các bạn nam đang đá bóng sôi nổi ngoài sân cỏ (球场踢球).',
      3: 'Hội thoại kể việc hào hứng xin chụp ảnh kỷ niệm cùng vận động viên (和运动员拍照).',
    }
  ),
  10: makeLessonPart1(
    10,
    {
      emoji: '📅',
      titleVn: 'Thời khóa biểu Toán, Sử, Ngoại ngữ',
      keywordsCn: '数学/历史/外语课',
    },
    {
      emoji: '✍️',
      titleVn: 'Làm bài thi tiếng Trung',
      keywordsCn: '中文考试',
    },
    {
      emoji: '📖',
      titleVn: 'Đứng cửa lớp đợi trả sách cho cô',
      keywordsCn: '教室门口还课本',
    },
    { 1: 'A', 2: 'B', 3: 'C' },
    {
      1: 'Hội thoại xem thời khóa biểu các môn Toán, Lịch sử và Ngoại ngữ (数学/历史/外语课).',
      2: 'Hội thoại nhắc tới việc chuẩn bị làm bài thi tiếng Trung (中文考试).',
      3: 'Hội thoại nói đang đứng ở cửa lớp đợi trả lại sách giáo khoa cho cô (教室门口还课本).',
    }
  ),
  11: makeLessonPart1(
    11,
    {
      emoji: '👥',
      titleVn: 'Giám đốc đang họp trong phòng họp',
      keywordsCn: '会议室开会',
    },
    {
      emoji: '💻',
      titleVn: 'Laptop mới mua tuần trước',
      keywordsCn: '新笔记本电脑',
    },
    {
      emoji: '🛫',
      titleVn: 'Rời khỏi Trung Quốc chiều qua',
      keywordsCn: '离开中国',
    },
    { 1: 'C', 2: 'B', 3: 'A' },
    {
      1: 'Hội thoại nhắc người đó đã bay rời khỏi Trung Quốc từ chiều hôm qua (离开中国).',
      2: 'Hội thoại giới thiệu chiếc laptop mới mua hồi tuần trước (新笔记本电脑).',
      3: 'Hội thoại báo giám đốc hiện đang họp bên trong phòng họp (会议室开会).',
    }
  ),
  12: makeLessonPart1(
    12,
    {
      emoji: '☀️',
      titleVn: 'Trời nắng gắt nóng nhất',
      keywordsCn: '大太阳 / 最热',
    },
    {
      emoji: '🌸',
      titleVn: 'Mùa xuân trăm hoa đua nở',
      keywordsCn: '春天花开了',
    },
    {
      emoji: '☔',
      titleVn: 'Trời sắp mưa, mua ô',
      keywordsCn: '要下雨买雨伞',
    },
    { 1: 'C', 2: 'B', 3: 'A' },
    {
      1: 'Hội thoại thấy trời sắp mưa nên nhắc nhau đi mua hoặc mang theo ô (要下雨买雨伞).',
      2: 'Hội thoại khen mùa xuân thời tiết dễ chịu và trăm hoa đua nở (春天花开了).',
      3: 'Hội thoại nói hôm nay trời nắng gắt và nóng nhất trong mấy ngày gần đây (大太阳 / 最热).',
    }
  ),
  13: makeLessonPart1(
    13,
    {
      emoji: '🎂',
      titleVn: 'Tiệc sinh nhật vui vẻ cùng bạn',
      keywordsCn: '生日晚会',
    },
    {
      emoji: '🛋️',
      titleVn: 'Ngồi sofa xem TV & trò chuyện',
      keywordsCn: '沙发上看电视聊天',
    },
    {
      emoji: '🎁',
      titleVn: 'Tặng hộp quà mang về',
      keywordsCn: '送礼物',
    },
    { 1: 'A', 2: 'C', 3: 'B' },
    {
      1: 'Hội thoại kể về buổi tiệc sinh nhật rất vui vẻ cùng bạn bè (生日晚会).',
      2: 'Hội thoại nói về việc chuẩn bị và tặng hộp quà mang về (送礼物).',
      3: 'Hội thoại mô tả mọi người ngồi trên sofa vừa xem TV vừa trò chuyện (沙发上看电视聊天).',
    }
  ),
  14: makeLessonPart1(
    14,
    {
      emoji: '📕',
      titleVn: 'Cuốn từ điển mượn ở thư viện',
      keywordsCn: '图书馆借的词典',
    },
    {
      emoji: '🎤',
      titleVn: 'Biểu diễn hát tiếng Trung',
      keywordsCn: '晚会唱中文歌',
    },
    {
      emoji: '🏆',
      titleVn: 'Tiết mục của lớp đạt giải Nhất',
      keywordsCn: '节目得第一名',
    },
    { 1: 'A', 2: 'B', 3: 'C' },
    {
      1: 'Hội thoại nhắc cuốn từ điển này là mượn từ thư viện về tra cứu (图书馆借的词典).',
      2: 'Hội thoại nói về tiết mục lên sân khấu biểu diễn hát bài tiếng Trung (晚会唱中文歌).',
      3: 'Hội thoại chúc mừng tiết mục của lớp đã xuất sắc giành giải Nhất (节目得第一名).',
    }
  ),
  15: makeLessonPart1(
    15,
    {
      emoji: '🎮',
      titleVn: 'Các bé chơi trò chơi trong phòng',
      keywordsCn: '房间里做游戏',
    },
    {
      emoji: '📸',
      titleVn: 'Chụp ảnh ở điểm tham quan',
      keywordsCn: '景点照照片',
    },
    {
      emoji: '🎨',
      titleVn: 'Dạy trẻ vẽ trên bãi cỏ công viên',
      keywordsCn: '草地上画画',
    },
    { 1: 'A', 2: 'B', 3: 'C' },
    {
      1: 'Hội thoại nói các em nhỏ đang vui vẻ chơi trò chơi ở trong phòng (房间里做游戏).',
      2: 'Hội thoại nói về việc chụp ảnh kỷ niệm tại điểm tham quan (景点照照片).',
      3: 'Hội thoại kể cô giáo đang dạy trẻ vẽ tranh trên bãi cỏ công viên (草地上画画).',
    }
  ),
  16: makeLessonPart1(
    16,
    {
      emoji: '🎟️',
      titleVn: 'Xếp hàng đông mua vé cuối tuần',
      keywordsCn: '排队买票',
    },
    {
      emoji: '🐶',
      titleVn: 'Nuôi cún con / chó nhỏ',
      keywordsCn: '养小狗',
    },
    {
      emoji: '🐼',
      titleVn: 'Gấu trúc lớn leo trèo dễ thương',
      keywordsCn: '大熊猫爬上跳下',
    },
    { 1: 'C', 2: 'B', 3: 'A' },
    {
      1: 'Hội thoại khen chú gấu trúc lớn leo trèo lên xuống vô cùng dễ thương (大熊猫爬上跳下).',
      2: 'Hội thoại nói về chuyện nuôi một chú cún con / chó nhỏ ở nhà (养小狗).',
      3: 'Hội thoại nói cuối tuần rất đông người xếp hàng chờ mua vé (排队买票).',
    }
  ),
  17: makeLessonPart1(
    17,
    {
      emoji: '🧹',
      titleVn: 'Nhà mới chưa dọn dẹp xong',
      keywordsCn: '新家还没打扫',
    },
    {
      emoji: '🪫',
      titleVn: 'Điện thoại hết pin tắt nguồn',
      keywordsCn: '手机没电关机',
    },
    {
      emoji: '🎬',
      titleVn: 'Xem phim thấy sợ, đổi phim khác',
      keywordsCn: '害怕换电影',
    },
    { 1: 'B', 2: 'A', 3: 'C' },
    {
      1: 'Hội thoại giải thích không liên lạc được vì điện thoại hết pin tắt nguồn (手机没电关机).',
      2: 'Hội thoại nói nhà mới chuyển sang vẫn chưa kịp dọn dẹp sạch sẽ (新家还没打扫).',
      3: 'Hội thoại nói bộ phim đang xem hơi đáng sợ nên muốn đổi phim khác (害怕换电影).',
    }
  ),
  18: makeLessonPart1(
    18,
    {
      emoji: '🖼️',
      titleVn: 'Hình A (SBT Bài 18)',
      keywordsCn: '第18课 · 图 A',
    },
    {
      emoji: '🖼️',
      titleVn: 'Hình B (SBT Bài 18)',
      keywordsCn: '第18课 · 图 B',
    },
    {
      emoji: '🖼️',
      titleVn: 'Hình C (SBT Bài 18)',
      keywordsCn: '第18课 · 图 C',
    },
    { 1: 'B', 2: 'C', 3: 'A' },
    {
      1: 'Nghe kỹ nội dung Câu 1 trong Audio SBT Bài 18 — đối chiếu với Hình B (SBT Bài 18).',
      2: 'Nghe kỹ nội dung Câu 2 trong Audio SBT Bài 18 — đối chiếu với Hình C (SBT Bài 18).',
      3: 'Nghe kỹ nội dung Câu 3 trong Audio SBT Bài 18 — đối chiếu với Hình A (SBT Bài 18).',
    }
  ),
};

export function getHsk3ListeningPart1Data(
  lessonId: number
): SbtListeningPart1LessonData | null {
  return HSK3_LISTENING_PART1_MAP[lessonId] ?? null;
}

export function getListeningPart1ItemId(
  lessonId: number,
  num: SbtPart1QuestionNum
): string {
  return `sbt${lessonId}-q${num}`;
}

/**
 * Returns the sorted question numbers (1..3) currently assigned to a given card key (A/B/C/D).
 */
export function getAssignedQuestionsForCard(
  sbtListening: Record<number, HomeworkChoiceKey>,
  cardKey: HomeworkChoiceKey
): SbtPart1QuestionNum[] {
  const assigned: SbtPart1QuestionNum[] = [];
  for (const num of SBT_PART1_QUESTION_NUMBERS) {
    if (sbtListening[num] === cardKey) {
      assigned.push(num);
    }
  }
  return assigned;
}
