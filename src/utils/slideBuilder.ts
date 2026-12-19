import { LessonData, SlideDescriptor, SlideSectionKey } from '../types/lesson';

const TEXT_GROUP_LABELS: Record<number, string> = {
  1: '生词 · 课文一',
  2: '生词 · 课文二',
  3: '生词 · 课文三',
  4: '生词 · 课文四',
};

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

  // 3. Section Divider 02: 生词 (Từ mới)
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

    // Group vocabulary by textGroup (1..4) and chunk into comfortable 4-5 row slides
    const groups = new Map<number, typeof lesson.vocabulary>();
    for (const item of lesson.vocabulary) {
      const g = item.textGroup || 1;
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g)!.push(item);
    }

    const sortedGroupIds = Array.from(groups.keys()).sort((a, b) => a - b);
    for (const groupId of sortedGroupIds) {
      const items = groups.get(groupId)!;
      const chunkSize = 4;
      const totalParts = Math.ceil(items.length / chunkSize);

      for (let i = 0; i < items.length; i += chunkSize) {
        const chunk = items.slice(i, i + chunkSize);
        const partNum = Math.floor(i / chunkSize) + 1;
        const baseLabel = TEXT_GROUP_LABELS[groupId] ?? `生词 · Phần ${groupId}`;
        const groupLabel = totalParts > 1 ? `${baseLabel} (${partNum}/${totalParts})` : baseLabel;

        slides.push({
          id: `l${lesson.id}-vocab-g${groupId}-p${partNum}`,
          type: 'vocab',
          section: 'vocab',
          label: `${groupLabel} (#${chunk[0].stt}–${chunk[chunk.length - 1].stt})`,
          vocabItems: chunk,
          vocabGroupLabel: groupLabel,
        });
      }
    }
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
      // Split 10 fill-blank items into two clean 5-item slides so nothing overflows 16:9
      const pageSize = 5;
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
  };

  const keys: SlideSectionKey[] = ['cover', 'warmup', 'vocab', 'grammar', 'text', 'practice'];
  for (const key of keys) {
    const idx = slides.findIndex((s) => s.section === key);
    if (idx !== -1) result[key] = idx;
  }

  return result;
}
