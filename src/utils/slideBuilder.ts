import { LessonData, SlideDescriptor, SlideSectionKey } from '../types/lesson';

/**
 * Expand a LessonData record into the ordered sequence of 16:9 Nhất Tâm slides.
 */
export function buildLessonSlides(lesson: LessonData): SlideDescriptor[] {
  const slides: SlideDescriptor[] = [];

  // 1. Cover Slide
  slides.push({
    id: `l${lesson.id}-cover`,
    type: 'cover',
    section: 'cover',
    label: 'Bìa bài học',
  });

  // 2. Warmup Slide (一、热身)
  slides.push({
    id: `l${lesson.id}-warmup`,
    type: 'warmup',
    section: 'warmup',
    label: '一、热身 · Khởi động',
  });

  // 3. Section Divider 02: 生词 (Từ mới) + Single Consolidated Vocab Slide (100% of lesson vocabulary)
  if (lesson.vocabulary.length > 0) {
    slides.push({
      id: `l${lesson.id}-div-vocab`,
      type: 'divider',
      section: 'vocab',
      label: '02 · 生词 (Từ mới)',
      dividerNumber: '02',
      dividerTitleCn: '生词',
      dividerSubtitleVn: `Từ mới trọng tâm (${lesson.vocabulary.length} từ)`,
    });

    const allVocab = [...lesson.vocabulary];
    const groupLabel = `生词 · 全课 (${allVocab.length} từ)`;

    slides.push({
      id: `l${lesson.id}-vocab-all`,
      type: 'vocab',
      section: 'vocab',
      label: `生词 · Từ mới (${allVocab.length} từ)`,
      vocabItems: allVocab,
      vocabGroupLabel: groupLabel,
    });
  }

  // 4. Section Divider 03: 语法 (Ngữ pháp)
  if (lesson.grammar.length > 0) {
    slides.push({
      id: `l${lesson.id}-div-grammar`,
      type: 'divider',
      section: 'grammar',
      label: '03 · 语法 (Ngữ pháp)',
      dividerNumber: '03',
      dividerTitleCn: '语法',
      dividerSubtitleVn: `Điểm ngữ pháp trọng tâm (${lesson.grammar.length} mục)`,
    });

    for (const gp of lesson.grammar) {
      slides.push({
        id: `l${lesson.id}-grammar-${gp.number}`,
        type: 'grammar',
        section: 'grammar',
        label: `小语讲堂 ${gp.number}: ${gp.titleCn}`,
        grammarPoint: gp,
      });
    }
  }

  // 5. Section Divider 04: 课文 (Bài khóa)
  if (lesson.texts.length > 0) {
    slides.push({
      id: `l${lesson.id}-div-text`,
      type: 'divider',
      section: 'text',
      label: '04 · 课文 (Bài khóa)',
      dividerNumber: '04',
      dividerTitleCn: '课文',
      dividerSubtitleVn: `Nghe hiểu & Hội thoại (${lesson.texts.length} bài khóa)`,
    });

    for (const text of lesson.texts) {
      if (text.choiceQuestions.length > 0 || text.openQuestions.length > 0) {
        slides.push({
          id: `l${lesson.id}-text-${text.index}-comp`,
          type: 'text_comprehension',
          section: 'text',
          label: `${text.titleCn} · Nghe & Đọc hiểu`,
          lessonText: text,
        });
      }

      slides.push({
        id: `l${lesson.id}-text-${text.index}-dialogue`,
        type: 'text_dialogue',
        section: 'text',
        label: `${text.titleCn} · ${text.subtitleVn || 'Nội dung bài khóa'}`,
        lessonText: text,
      });
    }
  }

  // 6. Section Divider 05: 练习 (Luyện tập & Hoạt động)
  if (lesson.fillBlankItems.length > 0 || lesson.activities.length > 0) {
    slides.push({
      id: `l${lesson.id}-div-practice`,
      type: 'divider',
      section: 'practice',
      label: '05 · 练习 (Luyện tập)',
      dividerNumber: '05',
      dividerTitleCn: '练习',
      dividerSubtitleVn: 'Bài tập tổng hợp & Hoạt động lớp học',
    });

    if (lesson.fillBlankItems.length > 0) {
      // Split 10-item exercises into 5+5 and 12-item HSK 4 exercises into 6+6
      const pageSize = lesson.fillBlankItems.length === 12 ? 6 : 5;
      for (let i = 0; i < lesson.fillBlankItems.length; i += pageSize) {
        const end = Math.min(i + pageSize, lesson.fillBlankItems.length);
        slides.push({
          id: `l${lesson.id}-fillblank-${i + 1}-${end}`,
          type: 'exercise_fillblank',
          section: 'practice',
          label: `综合练习 · 选词填空 (${i + 1}–${end})`,
          fillBlankSlice: {
            start: i,
            end,
            pageLabel: `Câu ${i + 1} – ${end} / ${lesson.fillBlankItems.length}`,
          },
        });
      }
    }

    if (lesson.activities.length > 0 || lesson.cultureEgg) {
      slides.push({
        id: `l${lesson.id}-activity-culture`,
        type: 'activity_culture',
        section: 'practice',
        label: '课堂活动 & 小语的彩蛋',
      });
    }
  }

  // 6b. Study Summary Slide (学习小结) if provided
  if (lesson.studySummary) {
    const startLesson = Math.max(1, lesson.id - 2);
    slides.push({
      id: `l${lesson.id}-study-summary`,
      type: 'study_summary',
      section: 'practice',
      label: `学习小结 · Tổng kết Bài ${startLesson}–${lesson.id}`,
    });
  }

  // 7. Ending Slide
  slides.push({
    id: `l${lesson.id}-ending`,
    type: 'ending',
    section: 'practice',
    label: 'Tổng kết bài học',
  });

  // 8. Homework Slide (课后作业 · Bài tập về nhà)
  slides.push({
    id: `l${lesson.id}-homework`,
    type: 'homework',
    section: 'homework',
    label: `课后作业 · Bài tập về nhà (Bài ${lesson.id})`,
  });

  return slides;
}

/**
 * Find the first slide index belonging to each quick-jump section.
 */
export function getSectionStartIndices(
  slides: SlideDescriptor[]
): Record<SlideSectionKey, number> {
  const result: Record<SlideSectionKey, number> = {
    cover: 0,
    warmup: 0,
    vocab: 0,
    grammar: 0,
    text: 0,
    practice: 0,
    homework: Math.max(0, slides.length - 1),
  };

  const keys: SlideSectionKey[] = [
    'cover',
    'warmup',
    'vocab',
    'grammar',
    'text',
    'practice',
    'homework',
  ];
  for (const key of keys) {
    if (key === 'vocab') {
      const directVocabIdx = slides.findIndex((s) => s.type === 'vocab');
      if (directVocabIdx !== -1) {
        result.vocab = directVocabIdx;
        continue;
      }
    }
    const idx = slides.findIndex((s) => s.section === key);
    if (idx !== -1) result[key] = idx;
  }

  return result;
}
