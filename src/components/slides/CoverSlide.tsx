import { Clock, Volume2 } from 'lucide-react';
import {
  DictionaryEntry,
  HskCurriculum,
  LessonData,
  PinyinDisplayMode,
} from '../../types/lesson';
import { COVER_AIRPORT_IMAGE } from '../../data/lessonsData';
import { CURRICULUM_META } from '../../utils/curriculum';
import { speakChinese } from '../../utils/speech';
import { useIsSpeakingText } from '../../hooks/useActiveSpeech';
import { HanziScrambleText } from '../HanziScrambleText';
import { VoiceWaveBars } from '../shared/VoiceWaveBars';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';

interface CoverSlideProps {
  curriculum?: HskCurriculum;
  lesson: LessonData;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  speechRate: number;
  isMobileMode?: boolean;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
}

export function CoverSlide({
  curriculum,
  lesson,
  dict,
  vocabSet,
  speechRate,
  isMobileMode = false,
  onWordClick,
}: CoverSlideProps) {
  const activeCurriculum: HskCurriculum = curriculum ?? lesson.curriculum ?? 'hsk3';
  const meta = CURRICULUM_META[activeCurriculum];
  const hasCustomImage = Boolean(lesson.coverImage);
  const coverImg = lesson.coverImage || COVER_AIRPORT_IMAGE;
  const featuredWords = lesson.vocabulary.slice(0, 6);
  const isUpdatingPlaceholder =
    !lesson.isFullContent && featuredWords.length === 0 && lesson.texts.length === 0;
  const volumeLabel =
    activeCurriculum === 'hsk4'
      ? lesson.id <= 10
        ? 'HSK 4 Thượng · Tập 4A'
        : 'HSK 4 Hạ · Tập 4B'
      : null;

  const isTitleSpeaking = useIsSpeakingText(lesson.titleCn);
  const scrambleTriggerKey = `${activeCurriculum}-${lesson.id}-${lesson.titleCn}`;

  if (isMobileMode) {
    return (
      <div
        data-testid="cover-slide-root"
        className="relative w-full h-full flex flex-col px-5 pt-9 pb-5 overflow-y-auto slide-scroll bg-gradient-to-b from-white via-[#F9FCF7] to-[#EFF7EB] dark:bg-none dark:bg-[#181f26] text-center"
      >
        <div className="my-auto w-full flex flex-col items-center">
        <span className="font-kaiti text-2xl font-extrabold text-[#00796B] dark:text-[#5eead4] tracking-[0.2em]">
          {lesson.lessonNumberCn}
        </span>

        <p className="mt-1 text-xs font-semibold text-[#559E2D] dark:text-[#86efac] tracking-wide">
          {meta.fullTitleVn} · {meta.cnTitle}
          {volumeLabel ? ` · ${volumeLabel}` : ''}
        </p>

        <div
          data-voice-aura={isTitleSpeaking ? 'true' : 'false'}
          className={`mt-3 flex flex-col items-center gap-2 rounded-2xl px-3 py-1.5 transition-all ${
            isTitleSpeaking ? 'voice-aura-active border border-emerald-400/70 bg-emerald-50/40 dark:bg-emerald-950/30' : ''
          }`}
        >
          <h1 className="font-cn text-3xl font-extrabold text-slate-900 dark:text-slate-50 leading-snug tracking-tight">
            <HanziScrambleText
              text={lesson.titleCn}
              triggerKey={scrambleTriggerKey}
              testId="cover-hanzi-scramble"
            >
              <InteractiveChineseText
                text={lesson.titleCn}
                dict={dict}
                vocabSet={vocabSet}
                pinyinMode="none"
                textSizeClass="text-[30px] font-extrabold leading-snug"
                onWordClick={onWordClick}
              />
            </HanziScrambleText>
          </h1>

          <button
            type="button"
            onClick={() => speakChinese(lesson.titleCn, speechRate)}
            aria-label="Nghe đọc tiêu đề bài học"
            className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-full bg-[#FF8F00] text-white text-xs font-bold hover:bg-[#E65100] shadow-xs transition-colors cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            {isTitleSpeaking && <VoiceWaveBars tone="white" />}
            <span>Nghe tiêu đề</span>
          </button>
        </div>

        <p className="mt-3 text-base font-semibold text-[#00897B] dark:text-[#5eead4] leading-snug">
          {lesson.titlePinyin}
        </p>

        <p className="mt-1.5 text-base font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
          {lesson.titleVn}
        </p>

        <div className="mt-3 pt-2.5 border-t border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center gap-2.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span>{lesson.vocabulary.length} từ mới</span>
          <span aria-hidden="true">·</span>
          <span>{lesson.grammar.length} ngữ pháp</span>
          <span aria-hidden="true">·</span>
          <span>{lesson.texts.length} bài khóa</span>
        </div>

        {/* Illustration, Updating Notice, or Core Vocab Preview */}
        <div className="mt-4 w-full">
          {hasCustomImage ? (
            <div className="w-full aspect-[16/10] rounded-xl overflow-hidden border-2 border-[#8CC63F]/60 dark:border-[#86efac]/35 shadow-sm bg-[#F1F8E9] dark:bg-[#1a2d23]">
              <img
                src={coverImg}
                alt={`Minh họa chủ đề ${lesson.titleVn}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ) : isUpdatingPlaceholder ? (
            <div
              data-testid="cover-placeholder-notice"
              className="w-full rounded-xl border border-[#8CC63F]/70 dark:border-[#86efac]/30 bg-white/95 dark:bg-[#1e293b]/95 p-4 shadow-xs text-center space-y-2"
            >
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2E7D32] dark:text-[#86efac]">
                <Clock className="w-4 h-4 shrink-0" />
                <span>{volumeLabel ?? meta.shortLabel}</span>
              </div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Nội dung bài học đang được cập nhật...
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Từ mới, Ngữ pháp, Bài khóa và Bài tập về nhà của bài này sẽ sớm được bổ sung theo đúng chuẩn {meta.fullTitleVn}.
              </p>
            </div>
          ) : (
            <div className="w-full rounded-xl border border-[#8CC63F]/70 dark:border-[#86efac]/30 bg-white/95 dark:bg-[#1e293b]/95 p-3 shadow-xs text-left">
              <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-[#8CC63F]/30 dark:border-slate-700/80">
                <span className="font-kaiti text-sm font-extrabold text-[#2E7D32] dark:text-[#86efac]">
                  {lesson.lessonNumberCn} · 核心词汇
                </span>
                <span className="text-[11px] font-bold text-[#B45309] dark:text-[#fcd34d]">
                  Từ vựng trọng tâm
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {featuredWords.map((v) => (
                  <div
                    key={v.stt}
                    className="rounded-lg bg-[#FAFDF9] dark:bg-[#1a2d23] border border-[#8CC63F]/40 dark:border-[#86efac]/20 px-2.5 py-1.5"
                  >
                    <div className="font-cn text-base font-extrabold text-[#D32F2F] dark:text-[#f87171] leading-tight">
                      {v.hanzi}
                    </div>
                    <div className="text-[11px] font-semibold text-[#00897B] dark:text-[#5eead4] truncate">
                      {v.pinyin}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                      {v.meaning}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex items-center px-6 sm:px-10 py-6 overflow-y-auto slide-scroll bg-gradient-to-br from-white via-[#F9FCF7] to-[#EFF7EB]">
      {/* Left vertical teal lesson number (第一课) */}
      <div className="flex flex-col items-center justify-center pr-5 sm:pr-8 border-r-2 border-[#00897B]/25 self-stretch my-8">
        <span className="writing-vertical font-kaiti text-3xl sm:text-5xl font-bold tracking-[0.22em] text-[#00796B] select-none">
          {lesson.lessonNumberCn}
        </span>
      </div>

      {/* Center title block */}
      <div className="flex-1 min-w-0 px-5 sm:px-8 flex flex-col justify-center gap-3">
        <div className="text-xs sm:text-sm font-semibold text-[#559E2D] tracking-wide">
          {meta.fullTitleVn} · {meta.cnTitle}
          {volumeLabel ? ` · ${volumeLabel}` : ''}
        </div>

        <div
          data-voice-aura={isTitleSpeaking ? 'true' : 'false'}
          className={`flex items-start gap-3 rounded-2xl px-2.5 py-1.5 -mx-2.5 transition-all ${
            isTitleSpeaking ? 'voice-aura-active border border-emerald-400/70 bg-emerald-50/45 dark:bg-emerald-950/30' : ''
          }`}
        >
          <h1 className="font-cn text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight tracking-tight">
            <HanziScrambleText
              text={lesson.titleCn}
              triggerKey={scrambleTriggerKey}
              testId="cover-hanzi-scramble"
            >
              <InteractiveChineseText
                text={lesson.titleCn}
                dict={dict}
                vocabSet={vocabSet}
                pinyinMode="none"
                textSizeClass="text-3xl sm:text-[42px] font-extrabold"
                onWordClick={onWordClick}
              />
            </HanziScrambleText>
          </h1>
          <button
            type="button"
            onClick={() => speakChinese(lesson.titleCn, speechRate)}
            aria-label="Nghe đọc tiêu đề bài học"
            className="mt-1 shrink-0 min-w-9 h-9 px-2 rounded-full bg-[#FF8F00] text-white hover:bg-[#E65100] inline-flex items-center justify-center gap-1 shadow-sm transition-colors cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            {isTitleSpeaking && <VoiceWaveBars tone="white" />}
          </button>
        </div>

        <p className="text-lg sm:text-2xl font-semibold text-[#00897B] tracking-wide">
          {lesson.titlePinyin}
        </p>

        <p className="text-base sm:text-xl font-bold text-slate-800 mt-1">
          {lesson.titleVn}
        </p>

        <div className="mt-2 pt-3 border-t border-slate-200/80 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-600">
          <span>{lesson.vocabulary.length} từ mới</span>
          <span aria-hidden="true">·</span>
          <span>{lesson.grammar.length} điểm ngữ pháp</span>
          <span aria-hidden="true">·</span>
          <span>{lesson.texts.length} bài khóa</span>
        </div>
      </div>

      {/* Right editorial textbook illustration / updating card */}
      <div className="hidden md:flex w-[38%] shrink-0 items-center justify-center">
        {hasCustomImage ? (
          <div className="w-full aspect-[4/3] rounded-xl overflow-hidden border-2 border-[#8CC63F]/60 shadow-md bg-[#F1F8E9]">
            <img
              src={coverImg}
              alt={`Minh họa chủ đề ${lesson.titleVn}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        ) : isUpdatingPlaceholder ? (
          <div
            data-testid="cover-placeholder-notice"
            className="w-full aspect-[4/3] rounded-xl border-2 border-[#8CC63F]/70 shadow-md bg-gradient-to-br from-[#F7FBF4] via-white to-[#E8F5E9] p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between border-b border-[#8CC63F]/30 pb-2">
              <span className="font-kaiti text-lg font-extrabold text-[#2E7D32]">
                {lesson.lessonNumberCn} · {meta.shortLabel}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#FFC107] text-slate-900 text-[11px] font-extrabold">
                HSK 3.0
              </span>
            </div>

            <div className="flex flex-col items-center justify-center text-center px-2 py-3 space-y-2">
              <div className="w-10 h-10 rounded-full bg-[#E8F5E9] border border-[#8CC63F]/50 flex items-center justify-center text-[#2E7D32]">
                <Clock className="w-5 h-5" />
              </div>
              <p className="text-sm sm:text-base font-extrabold text-slate-800">
                Nội dung bài học đang được cập nhật...
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Khung {meta.fullTitleVn} đã sẵn sàng. Từ vựng, Ngữ pháp, Bài khóa và Sách Bài Tập sẽ sớm được nạp đầy đủ.
              </p>
            </div>

            <div className="text-[11px] font-semibold text-[#2E7D32] flex items-center justify-between pt-1.5 border-t border-[#8CC63F]/30">
              <span>{volumeLabel ?? meta.fullTitleVn}</span>
              <span className="text-slate-500">Slide 16:9</span>
            </div>
          </div>
        ) : (
          <div className="w-full aspect-[4/3] rounded-xl border-2 border-[#8CC63F]/70 shadow-md bg-gradient-to-br from-[#F7FBF4] via-white to-[#E8F5E9] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-[#8CC63F]/30 pb-2">
              <span className="font-kaiti text-lg font-extrabold text-[#2E7D32]">
                {lesson.lessonNumberCn} · 核心词汇
              </span>
              <span className="px-2 py-0.5 rounded bg-[#FFC107] text-slate-900 text-[11px] font-extrabold">
                HSK 3.0
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 my-2">
              {featuredWords.map((v) => (
                <div
                  key={v.stt}
                  className="rounded-lg bg-white/95 border border-[#8CC63F]/40 px-2.5 py-1.5 shadow-2xs"
                >
                  <div className="font-cn text-base font-extrabold text-[#D32F2F] leading-tight">
                    {v.hanzi}
                  </div>
                  <div className="text-[11px] font-semibold text-[#00897B] truncate">
                    {v.pinyin}
                  </div>
                  <div className="text-[10px] text-slate-600 truncate">
                    {v.meaning}
                  </div>
                </div>
              ))}
            </div>

            <div className="text-[11px] font-semibold text-[#2E7D32] flex items-center justify-between pt-1 border-t border-[#8CC63F]/30">
              <span>{lesson.grammar.map((g) => g.titleCn).slice(0, 1).join('')}</span>
              <span className="text-slate-500">Slide 16:9</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
