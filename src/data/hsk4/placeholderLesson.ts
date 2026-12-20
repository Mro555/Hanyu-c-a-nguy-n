import { LessonData, LessonOutline } from '../../types/lesson';

/**
 * Create a clean, type-safe placeholder LessonData record for an HSK 4 lesson
 * whose full textbook content will be populated in upcoming batches.
 * Compatible 100% with SlideFrame, FlashcardStudio, and HomeworkSlide.
 */
export function createHsk4PlaceholderLesson(outline: LessonOutline): LessonData {
  const volumeLabel =
    outline.volumeGroup === '4B' ? 'Tập Hạ (4B)' : 'Tập Thượng (4A)';

  return {
    id: outline.id,
    lessonNumberCn: outline.lessonNumberCn,
    titleCn: outline.titleCn,
    titlePinyin: outline.titlePinyin,
    titleVn: outline.titleVn,
    curriculum: 'hsk4',
    isFullContent: false,
    objectives: [
      `Nội dung bài học đang được cập nhật cho Giáo trình New HSK 4 (3.0) — ${volumeLabel}.`,
      'Từ mới (生词), điểm ngữ pháp (语法), bài khóa có audio đồng bộ (课文) và Bài tập về nhà (课后作业) sẽ tự động hiển thị ngay khi được nạp.',
    ],
    warmupMatches: [],
    warmupQuestions: [],
    vocabulary: [],
    grammar: [],
    texts: [],
    fillBlankWordBank: [],
    fillBlankItems: [],
    activities: [],
    cultureEgg: {
      titleCn: '小语的彩蛋',
      titleVn: 'Nội dung đang được cập nhật',
      contentVn:
        'Nội dung bài học và góc văn hóa của bài HSK 4 này đang được cập nhật.',
      culturalTips: [],
    },
  };
}
