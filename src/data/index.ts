import { LessonData, LessonOutline } from '../types/lesson';
import { LESSON_1, NEW_HSK3_OUTLINES as BASE_OUTLINES } from './lessonsData';
import { LESSON_2 } from './lesson02';
import { LESSON_3 } from './lesson03';
import { LESSON_4 } from './lesson04';
import { LESSON_5 } from './lesson05';
import { LESSON_6 } from './lesson06';
import { LESSON_7 } from './lesson07';
import { LESSON_8 } from './lesson08';
import { LESSON_9 } from './lesson09';
import { LESSON_10 } from './lesson10';
import { LESSON_11 } from './lesson11';
import { LESSON_12 } from './lesson12';
import { LESSON_13 } from './lesson13';
import { LESSON_14 } from './lesson14';
import { LESSON_15 } from './lesson15';
import { LESSON_16 } from './lesson16';
import { LESSON_17 } from './lesson17';
import { LESSON_18 } from './lesson18';

export {
  LESSON_1,
  LESSON_2,
  LESSON_3,
  LESSON_4,
  LESSON_5,
  LESSON_6,
  LESSON_7,
  LESSON_8,
  LESSON_9,
  LESSON_10,
  LESSON_11,
  LESSON_12,
  LESSON_13,
  LESSON_14,
  LESSON_15,
  LESSON_16,
  LESSON_17,
  LESSON_18,
};

export const INITIAL_LESSONS: Record<number, LessonData> = {
  1: LESSON_1,
  2: LESSON_2,
  3: LESSON_3,
  4: LESSON_4,
  5: LESSON_5,
  6: LESSON_6,
  7: LESSON_7,
  8: LESSON_8,
  9: LESSON_9,
  10: LESSON_10,
  11: LESSON_11,
  12: LESSON_12,
  13: LESSON_13,
  14: LESSON_14,
  15: LESSON_15,
  16: LESSON_16,
  17: LESSON_17,
  18: LESSON_18,
};

/**
 * Curriculum outline for New HSK 3 (HSK 3.0 - 新HSK教程3).
 * All 18/18 lessons are unlocked with 100% verbatim textbook slides.
 */
export const NEW_HSK3_OUTLINES: LessonOutline[] = BASE_OUTLINES.map((item) => {
  if (item.id === 1) {
    return { ...item, hasFullContent: true };
  }
  if (item.id === 2) {
    return {
      id: 2,
      lessonNumberCn: '第二课',
      titleCn: LESSON_2.titleCn,
      titlePinyin: LESSON_2.titlePinyin,
      titleVn: LESSON_2.titleVn,
      topicVn: 'Gọi món nhà hàng, đặt đồ ăn外卖, đại từ nghi vấn & văn hóa đũa',
      hasFullContent: true,
    };
  }
  if (item.id === 3) {
    return {
      id: 3,
      lessonNumberCn: '第三课',
      titleCn: LESSON_3.titleCn,
      titlePinyin: LESSON_3.titlePinyin,
      titleVn: LESSON_3.titleVn,
      topicVn: 'Khu dân cư, chuyển nhà, thẻ tín dụng, 挺/坏了/就-才 & tổng kết Bài 1–3',
      hasFullContent: true,
    };
  }
  if (item.id === 4) {
    return {
      id: 4,
      lessonNumberCn: '第四课',
      titleCn: LESSON_4.titleCn,
      titlePinyin: LESSON_4.titlePinyin,
      titleVn: LESSON_4.titleVn,
      topicVn: 'Du lịch thảo nguyên, khách sạn, 一…也/都不/没, A跟B(不)一样 & 除了…以外',
      hasFullContent: true,
    };
  }
  if (item.id === 5) {
    return {
      id: 5,
      lessonNumberCn: '第五课',
      titleCn: LESSON_5.titleCn,
      titlePinyin: LESSON_5.titlePinyin,
      titleVn: LESSON_5.titleVn,
      topicVn: 'Leo núi, chụp ảnh, âm nhạc, 得很, lặp lượng từ, câu tồn hiện (3) & ……了……就……',
      hasFullContent: true,
    };
  }
  if (item.id === 6) {
    return {
      id: 6,
      lessonNumberCn: '第六课',
      titleCn: LESSON_6.titleCn,
      titlePinyin: LESSON_6.titlePinyin,
      titleVn: LESSON_6.titleVn,
      topicVn: 'Đi tàu cao tốc, giao thông, 该……了, 如果……就……, 越来越, 12306 & tổng kết Bài 4–6',
      hasFullContent: true,
    };
  }
  if (item.id === 7) {
    return {
      id: 7,
      lessonNumberCn: '第七课',
      titleCn: LESSON_7.titleCn,
      titlePinyin: LESSON_7.titlePinyin,
      titleVn: LESSON_7.titleVn,
      topicVn: 'Mua sắm quần áo & hoa quả, câu liên động (2), A不比B…, 极了 & 不但……而且……',
      hasFullContent: true,
    };
  }
  if (item.id === 8) {
    return {
      id: 8,
      lessonNumberCn: '第八课',
      titleCn: LESSON_8.titleCn,
      titlePinyin: LESSON_8.titlePinyin,
      titleVn: LESSON_8.titleVn,
      topicVn: 'Sức khoẻ, khám bệnh & xuất viện, 下去, từ li hợp (2), bổ ngữ thời lượng (2) & 在中国看病',
      hasFullContent: true,
    };
  }
  if (item.id === 9) {
    return {
      id: 9,
      lessonNumberCn: '第九课',
      titleCn: LESSON_9.titleCn,
      titlePinyin: LESSON_9.titlePinyin,
      titleVn: LESSON_9.titleVn,
      topicVn: 'Thể thao, thi đấu & Olympic, 为了……, bổ ngữ khả năng, 越A越B & tổng kết Bài 7–9',
      hasFullContent: true,
    };
  }
  if (item.id === 10) {
    return {
      id: 10,
      lessonNumberCn: '第十课',
      titleCn: LESSON_10.titleCn,
      titlePinyin: LESSON_10.titlePinyin,
      titleVn: LESSON_10.titleVn,
      topicVn: 'Phương pháp học tập, thi cử, câu chữ 把 (1)(2), 在……上/中/下 & giáo dục bắt buộc Trung Quốc',
      hasFullContent: true,
    };
  }
  if (item.id === 11) {
    return {
      id: 11,
      lessonNumberCn: '第十一课',
      titleCn: LESSON_11.titleCn,
      titlePinyin: LESSON_11.titlePinyin,
      titleVn: LESSON_11.titleVn,
      topicVn: 'Công việc & văn phòng, 还是/或者, 看来, câu chữ 把 (3), 对……来说 & văn hóa công sở',
      hasFullContent: true,
    };
  }
  if (item.id === 12) {
    return {
      id: 12,
      lessonNumberCn: '第十二课',
      titleCn: LESSON_12.titleCn,
      titlePinyin: LESSON_12.titlePinyin,
      titleVn: LESSON_12.titleVn,
      topicVn: 'Thời tiết bốn mùa, 或者…或者…, 起来/下来, phó từ 就, 四季代表城市 & tổng kết Bài 10–12',
      hasFullContent: true,
    };
  }
  if (item.id === 13) {
    return {
      id: 13,
      lessonNumberCn: '第十三课',
      titleCn: LESSON_13.titleCn,
      titlePinyin: LESSON_13.titlePinyin,
      titleVn: LESSON_13.titleVn,
      topicVn: 'Hàng xóm & tiếp khách, ……的话就……, câu chữ 把 (4), 一边……一边…… & văn hóa làm khách',
      hasFullContent: true,
    };
  }
  if (item.id === 14) {
    return {
      id: 14,
      lessonNumberCn: '第十四课',
      titleCn: LESSON_14.titleCn,
      titlePinyin: LESSON_14.titlePinyin,
      titleVn: LESSON_14.titleVn,
      topicVn: 'Đời sống trường học & đêm hội, câu bị động 被 (1), 先……再/然后…… & ×什么（啊）',
      hasFullContent: true,
    };
  }
  if (item.id === 15) {
    return {
      id: 15,
      lessonNumberCn: '第十五课',
      titleCn: LESSON_15.titleCn,
      titlePinyin: LESSON_15.titlePinyin,
      titleVn: LESSON_15.titleVn,
      topicVn: 'Nam Kinh & sông Hoàng Hà, 根据, lặp số lượng, 在……看来, 不一会儿 & tổng kết Bài 13–15',
      hasFullContent: true,
    };
  }
  if (item.id === 16) {
    return {
      id: 16,
      lessonNumberCn: '第十六课',
      titleCn: LESSON_16.titleCn,
      titlePinyin: LESSON_16.titlePinyin,
      titleVn: LESSON_16.titleVn,
      topicVn: 'Động vật & gấu trúc, 一会儿……一会儿……, 关于, 一般来说, so sánh (11) & 大熊猫的“明星”生活',
      hasFullContent: true,
    };
  }
  if (item.id === 17) {
    return {
      id: 17,
      lessonNumberCn: '第十七课',
      titleCn: LESSON_17.titleCn,
      titlePinyin: LESSON_17.titlePinyin,
      titleVn: LESSON_17.titleVn,
      topicVn: 'Cảm xúc & chọn hướng đi, 向, phản vấn 不是……吗, ……更…… & 只有……才……',
      hasFullContent: true,
    };
  }
  if (item.id === 18) {
    return {
      id: 18,
      lessonNumberCn: '第十八课',
      titleCn: LESSON_18.titleCn,
      titlePinyin: LESSON_18.titlePinyin,
      titleVn: LESSON_18.titleVn,
      topicVn: 'Tết Nguyên đán & gói sủi cảo, số ước lượng, 刚才/刚刚, 只要……就……, 从……起 & tổng kết Bài 16–18',
      hasFullContent: true,
    };
  }
  return item;
});
