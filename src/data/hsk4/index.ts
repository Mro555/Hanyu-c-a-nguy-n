import { LessonData, LessonOutline } from '../../types/lesson';
import { HSK4_BASE_OUTLINES, HSK4_VOLUME_SECTIONS } from './outlines';
import { createHsk4PlaceholderLesson } from './placeholderLesson';
import { HSK4_LESSON_1 } from './lesson01';
import { HSK4_LESSON_2 } from './lesson02';
import { HSK4_LESSON_3 } from './lesson03';
import { HSK4_LESSON_4 } from './lesson04';
import { HSK4_LESSON_5 } from './lesson05';
import { HSK4_LESSON_6 } from './lesson06';
import { HSK4_LESSON_7 } from './lesson07';
import { HSK4_LESSON_8 } from './lesson08';
import { HSK4_LESSON_9 } from './lesson09';
import { HSK4_LESSON_10 } from './lesson10';
import { HSK4_LESSON_11 } from './lesson11';
import { HSK4_LESSON_12 } from './lesson12';
import { HSK4_LESSON_13 } from './lesson13';
import { HSK4_LESSON_14 } from './lesson14';
import { HSK4_LESSON_15 } from './lesson15';
import { HSK4_LESSON_16 } from './lesson16';
import { HSK4_LESSON_17 } from './lesson17';
import { HSK4_LESSON_18 } from './lesson18';
import { HSK4_LESSON_19 } from './lesson19';
import { HSK4_LESSON_20 } from './lesson20';

export { HSK4_VOLUME_SECTIONS };

/**
 * Populated full-content HSK 4 lessons (complete 20/20 across Tập Thượng 4A & Tập Hạ 4B).
 */
const POPULATED_HSK4_LESSONS: Partial<Record<number, LessonData>> = {
  1: HSK4_LESSON_1,
  2: HSK4_LESSON_2,
  3: HSK4_LESSON_3,
  4: HSK4_LESSON_4,
  5: HSK4_LESSON_5,
  6: HSK4_LESSON_6,
  7: HSK4_LESSON_7,
  8: HSK4_LESSON_8,
  9: HSK4_LESSON_9,
  10: HSK4_LESSON_10,
  11: HSK4_LESSON_11,
  12: HSK4_LESSON_12,
  13: HSK4_LESSON_13,
  14: HSK4_LESSON_14,
  15: HSK4_LESSON_15,
  16: HSK4_LESSON_16,
  17: HSK4_LESSON_17,
  18: HSK4_LESSON_18,
  19: HSK4_LESSON_19,
  20: HSK4_LESSON_20,
};

export const HSK4_INITIAL_LESSONS: Record<number, LessonData> = Object.fromEntries(
  HSK4_BASE_OUTLINES.map((outline) => {
    const populated = POPULATED_HSK4_LESSONS[outline.id];
    const lesson: LessonData = populated
      ? { ...populated, curriculum: 'hsk4' }
      : createHsk4PlaceholderLesson(outline);
    return [outline.id, lesson];
  })
);

export const NEW_HSK4_OUTLINES: LessonOutline[] = HSK4_BASE_OUTLINES.map(
  (outline) => {
    const populated = POPULATED_HSK4_LESSONS[outline.id];
    if (populated && populated.isFullContent) {
      return {
        ...outline,
        titleCn: populated.titleCn,
        titlePinyin: populated.titlePinyin,
        titleVn: populated.titleVn,
        hasFullContent: true,
      };
    }
    return outline;
  }
);
