import { useEffect, useState } from 'react';
import { BookCheck, CheckSquare, Square, Volume2 } from 'lucide-react';
import {
  DictionaryEntry,
  HskCurriculum,
  PinyinDisplayMode,
  StudySummaryData,
} from '../../types/lesson';
import { getStudySummaryStorageKey } from '../../utils/curriculum';
import { speakChinese } from '../../utils/speech';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';
import { AdminNoteMeta, AdminNoteTagId } from '../../utils/adminAuthVault';
import { AdminNoteTagPicker } from '../features/AdminNoteTagPicker';

interface StudySummarySlideProps {
  curriculum?: HskCurriculum;
  lessonId: number;
  summary: StudySummaryData;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  speechRate: number;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
  isAdmin?: boolean;
  adminGoalNote?: string;
  adminGoalNoteMeta?: AdminNoteMeta;
  onSaveAdminGoalNote?: (
    note: string,
    meta?: { tags?: AdminNoteTagId[]; pinned?: boolean }
  ) => void;
  isMobileMode?: boolean;
}

interface SummaryProgressState {
  understood: Record<string, boolean>;
  canUse: Record<string, boolean>;
  goalNote: string;
}

const DEFAULT_PROGRESS: SummaryProgressState = {
  understood: {},
  canUse: {},
  goalNote: '',
};

export function StudySummarySlide({
  curriculum = 'hsk3',
  lessonId,
  summary,
  dict,
  vocabSet,
  pinyinMode,
  speechRate,
  onWordClick,
  isAdmin = false,
  adminGoalNote = '',
  adminGoalNoteMeta,
  onSaveAdminGoalNote,
  isMobileMode = false,
}: StudySummarySlideProps) {
  const storageKey = getStudySummaryStorageKey(lessonId, curriculum);

  const [progress, setProgress] = useState<SummaryProgressState>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SummaryProgressState>;
        return {
          understood: parsed.understood ?? {},
          canUse: parsed.canUse ?? {},
          goalNote: isAdmin ? '' : (parsed.goalNote ?? ''),
        };
      }
    } catch {
      // ignore storage read errors
    }
    return DEFAULT_PROGRESS;
  });

  useEffect(() => {
    try {
      // Never leak Admin goalNote into public study summary keys
      const toStore: SummaryProgressState = isAdmin
        ? { ...progress, goalNote: '' }
        : progress;
      window.localStorage.setItem(storageKey, JSON.stringify(toStore));
    } catch {
      // ignore storage quota errors
    }
  }, [progress, storageKey, isAdmin]);

  const activeGoalNote = isAdmin ? adminGoalNote : progress.goalNote;
  const activeAdminTags = adminGoalNoteMeta?.tags ?? [];
  const activeAdminPinned = adminGoalNoteMeta?.pinned === true;

  const handleGoalNoteChange = (nextValue: string) => {
    if (isAdmin && onSaveAdminGoalNote) {
      onSaveAdminGoalNote(nextValue, {
        tags: activeAdminTags,
        pinned: activeAdminPinned,
      });
    } else {
      setProgress((prev) => ({ ...prev, goalNote: nextValue }));
    }
  };

  const handleAdminMetaChange = (metaUpdate: {
    tags?: AdminNoteTagId[];
    pinned?: boolean;
  }) => {
    if (!isAdmin || !onSaveAdminGoalNote) return;
    const baseText = activeGoalNote.trim()
      ? activeGoalNote
      : `Ghi chú ôn tập Bài ${lessonId}`;
    onSaveAdminGoalNote(baseText, {
      tags: metaUpdate.tags ?? activeAdminTags,
      pinned: metaUpdate.pinned ?? activeAdminPinned,
    });
  };

  const toggleFlag = (field: 'understood' | 'canUse', id: string) => {
    setProgress((prev) => ({
      ...prev,
      [field]: {
        ...prev[field],
        [id]: !prev[field][id],
      },
    }));
  };

  const totalGrammar = summary.grammarChecklist.length;
  const understoodCount = summary.grammarChecklist.filter(
    (g) => progress.understood[g.id]
  ).length;
  const canUseCount = summary.grammarChecklist.filter(
    (g) => progress.canUse[g.id]
  ).length;
  const totalVocab = summary.vocabLessonsSummary.reduce(
    (sum, item) => sum + item.count,
    0
  );
  const lessonRangeLabel = `Bài ${Math.max(1, lessonId - 2)}–${lessonId}`;
  const notePlaceholder =
    lessonId === 3
      ? 'Ví dụ: Luyện phân biệt 就 và 才, ôn lại câu 又……又…… và viết chữ 筷子, 卫生间...'
      : lessonId === 6
      ? 'Ví dụ: Ôn cấu trúc 一……也/都不, 除了……以外, 如果……就…… và viết chữ 锻炼, 充电宝...'
      : 'Ghi chú những điểm ngữ pháp và từ vựng bạn cần ôn tập thêm...';

  if (isMobileMode) {
    return (
      <div className="w-full h-full flex flex-col px-4 py-3 overflow-y-auto slide-scroll gap-3">
        {/* Top Banner + Counters */}
        <div className="pr-11 space-y-1.5 shrink-0">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#4FC3F7] text-slate-900 font-cn text-sm font-extrabold shadow-2xs">
            {summary.rangeTitleCn}
          </span>
          <p className="text-xs font-semibold text-slate-600">
            {summary.rangeTitleVn}
          </p>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="px-2.5 py-0.5 rounded-md bg-[#E8F5E9] text-[#2E7D32] border border-[#8CC63F]/60 tabular-nums">
              理解: {understoodCount}/{totalGrammar}
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-[#FFF8E1] text-[#B45309] border border-[#FFC107]/70 tabular-nums">
              会用: {canUseCount}/{totalGrammar}
            </span>
          </div>
        </div>

        {/* Vertical Grammar Self-Check Cards (Replaces 4-column table) */}
        <div className="space-y-2.5">
          {summary.grammarChecklist.map((item) => {
            const isUnderstood = Boolean(progress.understood[item.id]);
            const isCanUse = Boolean(progress.canUse[item.id]);
            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-[#E8F5E9] text-[#2E7D32] font-cn font-bold text-xs">
                    {item.lessonRef}
                  </span>
                  <span className="font-cn font-extrabold text-[#D32F2F] text-sm">
                    {item.titleCn}
                  </span>
                </div>
                <p className="text-xs text-slate-600 font-medium leading-snug">
                  {item.titleVn}
                </p>

                <div className="flex items-start justify-between gap-2 rounded-lg bg-[#FAFDF9] border border-slate-200/80 px-3 py-2">
                  <InteractiveChineseText
                    text={item.exampleCn}
                    dict={dict}
                    vocabSet={vocabSet}
                    pinyinMode={pinyinMode}
                    textSizeClass="text-[16px] leading-relaxed font-medium"
                    onWordClick={onWordClick}
                  />
                  <button
                    type="button"
                    onClick={() => speakChinese(item.exampleCn, speechRate)}
                    aria-label={`Nghe ví dụ ${item.titleCn}`}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-amber-50 text-[#FF8F00] hover:bg-amber-100 cursor-pointer shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Large Touch-Friendly Self-Check Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => toggleFlag('understood', item.id)}
                    aria-pressed={isUnderstood}
                    aria-label={`Đánh dấu đã hiểu ${item.titleCn}`}
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isUnderstood
                        ? 'bg-[#E8F5E9] border-[#559E2D] text-[#2E7D32]'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    {isUnderstood ? (
                      <CheckSquare className="w-4 h-4 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 shrink-0" />
                    )}
                    <span className="font-cn">理解</span>
                    <span>Đã hiểu</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleFlag('canUse', item.id)}
                    aria-pressed={isCanUse}
                    aria-label={`Đánh dấu đã biết dùng ${item.titleCn}`}
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isCanUse
                        ? 'bg-[#FFF8E1] border-[#FFC107] text-[#B45309]'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    {isCanUse ? (
                      <CheckSquare className="w-4 h-4 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 shrink-0" />
                    )}
                    <span className="font-cn">会用</span>
                    <span>Biết dùng</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Vocabulary Overview Box */}
        <div className="rounded-xl border border-[#8CC63F]/70 bg-[#FAFDF9] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <BookCheck className="w-4 h-4 text-[#2E7D32]" />
              <h3 className="text-sm font-extrabold text-[#2E7D32]">
                Tổng hợp từ mới ({lessonRangeLabel})
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded bg-[#559E2D] text-white text-xs font-extrabold tabular-nums">
              {totalVocab} từ
            </span>
          </div>

          <div className="space-y-2">
            {summary.vocabLessonsSummary.map((vItem) => (
              <div
                key={vItem.lessonLabel}
                className="rounded-lg bg-white border border-slate-200/80 p-2.5"
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-800 mb-1.5">
                  <span className="font-cn">{vItem.lessonLabel}</span>
                  <span className="text-[#2E7D32] tabular-nums">
                    {vItem.count} từ
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {vItem.sampleWords.map((word) => (
                    <span
                      key={word}
                      className="px-2 py-0.5 rounded bg-[#F1F8E9] border border-[#8CC63F]/50 font-cn text-xs font-bold text-slate-800"
                    >
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Editable Self-Reflection Box */}
        <div className="rounded-xl border-2 border-[#FFC107] bg-[#FFFDF2] p-3.5 flex flex-col gap-1.5">
          <label
            htmlFor={`summary-goal-${lessonId}`}
            className="flex items-center justify-between gap-2 flex-wrap font-cn text-sm font-extrabold text-[#B45309]"
          >
            <span>我需要努力的 · Ghi chú ôn tập</span>
            {isAdmin && (
              <span
                data-testid="admin-note-badge"
                className="font-sans inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-200/80 text-amber-950 text-[10px] font-extrabold"
              >
                🔒 Ghi chú riêng của Admin
              </span>
            )}
          </label>
          {isAdmin && (
            <AdminNoteTagPicker
              selectedTags={activeAdminTags}
              pinned={activeAdminPinned}
              onChangeTags={(nextTags) => handleAdminMetaChange({ tags: nextTags })}
              onChangePinned={(nextPinned) => handleAdminMetaChange({ pinned: nextPinned })}
              compact={true}
            />
          )}
          <textarea
            id={`summary-goal-${lessonId}`}
            data-testid={`summary-goal-textarea-${lessonId}`}
            value={activeGoalNote}
            onChange={(e) => handleGoalNoteChange(e.target.value)}
            placeholder={notePlaceholder}
            className="w-full min-h-[88px] resize-none rounded-lg border border-amber-300/80 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#559E2D]"
          />
          <p className="text-[11px] text-amber-800/80 font-medium">
            {isAdmin
              ? 'Lưu trực tiếp vào Kho ghi chú riêng của Admin (cách ly hoàn toàn).'
              : 'Tự động lưu tiến độ tự đánh giá trên trình duyệt của bạn.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col px-5 sm:px-7 pt-2.5 pb-2 overflow-y-auto slide-scroll">
      {/* Top Sky-Blue Banner */}
      <div className="flex items-center justify-between gap-2 pr-14 mb-2 shrink-0 flex-wrap">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="px-4 py-1 rounded-full bg-[#4FC3F7] text-slate-900 font-cn text-sm sm:text-base font-extrabold shadow-2xs">
            {summary.rangeTitleCn}
          </span>
          <span className="text-xs font-semibold text-slate-600">
            {summary.rangeTitleVn}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-bold">
          <span className="px-2 py-0.5 rounded bg-[#E8F5E9] text-[#2E7D32] border border-[#8CC63F]/60 tabular-nums">
            理解: {understoodCount}/{totalGrammar}
          </span>
          <span className="px-2 py-0.5 rounded bg-[#FFF8E1] text-[#B45309] border border-[#FFC107]/70 tabular-nums">
            会用: {canUseCount}/{totalGrammar}
          </span>
        </div>
      </div>

      {/* Main Content Grid: Left Grammar Checklist Table + Right Vocab Summary & Self-Note */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
        {/* Left: 9 Grammar Points Self-Check Table */}
        <div className="lg:col-span-8 flex flex-col min-h-0">
          <div className="rounded-lg border border-slate-200 overflow-hidden bg-white shadow-2xs flex-1 flex flex-col">
            <div className="overflow-y-auto slide-scroll flex-1">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 z-10 bg-[#B3E5FC] text-slate-900">
                  <tr>
                    <th className="py-1.5 px-2 font-extrabold w-14 border-b border-[#81D4FA]">
                      Bài
                    </th>
                    <th className="py-1.5 px-2 font-extrabold border-b border-[#81D4FA]">
                      Điểm ngữ pháp & Ví dụ trọng tâm (Nhấn chữ Hán để tra)
                    </th>
                    <th className="py-1.5 px-1.5 font-extrabold text-center w-14 border-b border-[#81D4FA]">
                      <span className="font-cn">理解</span>
                      <span className="block text-[9px] font-semibold text-slate-700">
                        Đã hiểu
                      </span>
                    </th>
                    <th className="py-1.5 px-1.5 font-extrabold text-center w-14 border-b border-[#81D4FA]">
                      <span className="font-cn">会用</span>
                      <span className="block text-[9px] font-semibold text-slate-700">
                        Biết dùng
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {summary.grammarChecklist.map((item) => {
                    const isUnderstood = Boolean(progress.understood[item.id]);
                    const isCanUse = Boolean(progress.canUse[item.id]);
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-[#F7FBF4] transition-colors"
                      >
                        <td className="py-1.5 px-2 align-top">
                          <span className="inline-block px-1.5 py-0.5 rounded bg-[#E8F5E9] text-[#2E7D32] font-cn font-bold text-[11px] whitespace-nowrap">
                            {item.lessonRef}
                          </span>
                        </td>
                        <td className="py-1.5 px-2 align-top">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-cn font-extrabold text-[#D32F2F] text-xs">
                              {item.titleCn}
                            </span>
                            <span className="text-[11px] text-slate-600 font-medium">
                              — {item.titleVn}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 mt-0.5">
                            <InteractiveChineseText
                              text={item.exampleCn}
                              dict={dict}
                              vocabSet={vocabSet}
                              pinyinMode={pinyinMode}
                              textSizeClass="text-xs font-medium"
                              onWordClick={onWordClick}
                            />
                            <button
                              type="button"
                              onClick={() => speakChinese(item.exampleCn, speechRate)}
                              aria-label={`Nghe ví dụ ${item.titleCn}`}
                              className="p-0.5 text-[#FF8F00] hover:bg-amber-50 rounded cursor-pointer shrink-0"
                            >
                              <Volume2 className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                        <td className="py-1.5 px-1.5 text-center align-middle">
                          <button
                            type="button"
                            onClick={() => toggleFlag('understood', item.id)}
                            aria-pressed={isUnderstood}
                            aria-label={`Đánh dấu đã hiểu ${item.titleCn}`}
                            className={`p-1 rounded transition-colors cursor-pointer ${
                              isUnderstood
                                ? 'text-[#2E7D32] bg-[#E8F5E9]'
                                : 'text-slate-300 hover:text-slate-500'
                            }`}
                          >
                            {isUnderstood ? (
                              <CheckSquare className="w-4 h-4" />
                            ) : (
                              <Square className="w-4 h-4" />
                            )}
                          </button>
                        </td>
                        <td className="py-1.5 px-1.5 text-center align-middle">
                          <button
                            type="button"
                            onClick={() => toggleFlag('canUse', item.id)}
                            aria-pressed={isCanUse}
                            aria-label={`Đánh dấu đã biết dùng ${item.titleCn}`}
                            className={`p-1 rounded transition-colors cursor-pointer ${
                              isCanUse
                                ? 'text-[#D97706] bg-[#FFF8E1]'
                                : 'text-slate-300 hover:text-slate-500'
                            }`}
                          >
                            {isCanUse ? (
                              <CheckSquare className="w-4 h-4" />
                            ) : (
                              <Square className="w-4 h-4" />
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Vocab Totals (Bài 1–3) + Editable Study Goal Note */}
        <div className="lg:col-span-4 flex flex-col gap-2.5 min-h-0">
          {/* Vocabulary Overview Box */}
          <div className="rounded-lg border border-[#8CC63F]/70 bg-[#FAFDF9] p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <BookCheck className="w-4 h-4 text-[#2E7D32]" />
                <h3 className="text-xs font-extrabold text-[#2E7D32]">
                  Tổng hợp từ mới ({lessonRangeLabel})
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#559E2D] text-white text-[11px] font-extrabold tabular-nums">
                {totalVocab} từ
              </span>
            </div>

            <div className="space-y-2">
              {summary.vocabLessonsSummary.map((vItem) => (
                <div
                  key={vItem.lessonLabel}
                  className="rounded bg-white border border-slate-200/80 px-2.5 py-1.5"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-800 mb-1">
                    <span className="font-cn">{vItem.lessonLabel}</span>
                    <span className="text-[#2E7D32] tabular-nums">
                      {vItem.count} từ
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {vItem.sampleWords.map((word) => (
                      <span
                        key={word}
                        className="px-1.5 py-0.5 rounded bg-[#F1F8E9] border border-[#8CC63F]/50 font-cn text-[11px] font-bold text-slate-800"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Editable Self-Reflection Box (我需要努力的) */}
          <div className="flex-1 rounded-lg border-2 border-[#FFC107] bg-[#FFFDF2] p-3 flex flex-col">
            <label
              htmlFor={`summary-goal-${lessonId}`}
              className="flex items-center justify-between gap-1.5 flex-wrap font-cn text-xs font-extrabold text-[#B45309] mb-1"
            >
              <span>我需要努力的 · Ghi chú phần cần ôn tập thêm</span>
              {isAdmin && (
                <span
                  data-testid="admin-note-badge"
                  className="font-sans inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-950 text-[10px] font-extrabold"
                >
                  🔒 Ghi chú riêng của Admin
                </span>
              )}
            </label>
            {isAdmin && (
              <div className="mb-1.5">
                <AdminNoteTagPicker
                  selectedTags={activeAdminTags}
                  pinned={activeAdminPinned}
                  onChangeTags={(nextTags) => handleAdminMetaChange({ tags: nextTags })}
                  onChangePinned={(nextPinned) => handleAdminMetaChange({ pinned: nextPinned })}
                  compact={true}
                />
              </div>
            )}
            <textarea
              id={`summary-goal-${lessonId}`}
              data-testid={`summary-goal-textarea-${lessonId}`}
              value={activeGoalNote}
              onChange={(e) => handleGoalNoteChange(e.target.value)}
              placeholder={notePlaceholder}
              className="flex-1 w-full resize-none rounded border border-amber-300/80 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#559E2D]"
            />
            <p className="text-[10px] text-amber-800/80 mt-1 font-medium">
              {isAdmin
                ? 'Lưu trực tiếp vào Kho ghi chú riêng của Admin (cách ly hoàn toàn).'
                : 'Tự động lưu tiến độ tự đánh giá trên trình duyệt của bạn.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
