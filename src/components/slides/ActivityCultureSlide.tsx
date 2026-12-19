import { Volume2 } from 'lucide-react';
import {
  DictionaryEntry,
  LessonData,
  PinyinDisplayMode,
} from '../../types/lesson';
import { ACTIVITY_PASSPORT_IMAGE } from '../../data/lessonsData';
import { speakChinese } from '../../utils/speech';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';

interface ActivityCultureSlideProps {
  lesson: LessonData;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  speechRate: number;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
  isMobileMode?: boolean;
}

export function ActivityCultureSlide({
  lesson,
  dict,
  vocabSet,
  pinyinMode,
  speechRate,
  onWordClick,
  isMobileMode = false,
}: ActivityCultureSlideProps) {
  const actImg = lesson.activityImage || ACTIVITY_PASSPORT_IMAGE;

  if (isMobileMode) {
    return (
      <div className="w-full h-full flex flex-col px-4 py-3 overflow-y-auto slide-scroll gap-3">
        {/* Top Banner */}
        <div className="pr-11 flex flex-col gap-1 shrink-0">
          <span className="self-start px-3.5 py-1 rounded-full bg-[#4FC3F7] text-slate-900 font-cn text-sm font-extrabold">
            课堂活动 & 小语的彩蛋
          </span>
          <span className="text-xs font-semibold text-slate-600">
            Hoạt động giao tiếp & Góc văn hóa Trung Hoa
          </span>
        </div>

        {/* Classroom Activities Stacked Vertically */}
        <div className="flex flex-col gap-3">
          {lesson.activities.map((act, idx) => (
            <div
              key={act.id}
              className="rounded-xl border border-[#8CC63F]/70 bg-[#FAFDF9] p-3.5 space-y-2.5"
            >
              <div className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0 w-6 h-6 rounded-full bg-[#559E2D] text-white text-xs font-bold flex items-center justify-center tabular-nums">
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-[#2E7D32] leading-snug">
                    {act.titleVn}
                  </h3>
                  <span className="font-cn text-xs font-bold text-[#D32F2F]">
                    {act.titleCn}
                  </span>
                </div>
              </div>

              <p className="text-[13px] text-slate-700 leading-relaxed">
                {act.scenarioVn}
              </p>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-bold text-slate-600">Từ khóa:</span>
                {act.keyWords.map((kw) => (
                  <span
                    key={kw}
                    className="font-cn font-bold text-[#D32F2F] bg-white border border-red-200 px-2 py-0.5 rounded-md"
                  >
                    {kw}
                  </span>
                ))}
              </div>

              {act.sampleDialogue.length > 0 && (
                <div className="rounded-lg bg-white border border-slate-200 p-2.5 space-y-2">
                  {act.sampleDialogue.map((line, lIdx) => (
                    <div key={lIdx} className="flex items-start gap-2">
                      <span
                        className={`font-bold text-xs shrink-0 mt-1 ${
                          lIdx % 2 === 0 ? 'text-[#D32F2F]' : 'text-slate-900'
                        }`}
                      >
                        {line.speaker}:
                      </span>
                      <div className="flex-1 min-w-0">
                        <InteractiveChineseText
                          text={line.cn}
                          dict={dict}
                          vocabSet={vocabSet}
                          pinyinMode={pinyinMode}
                          textSizeClass="text-[16px] leading-relaxed"
                          onWordClick={onWordClick}
                        />
                        <span className="block text-xs text-slate-500 mt-0.5">
                          {line.vn}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakChinese(line.cn, speechRate)}
                        aria-label={`Nghe mẫu hội thoại ${line.speaker}`}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[#FF8F00] bg-amber-50 hover:bg-amber-100 cursor-pointer shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Artwork & Culture Egg */}
        {lesson.activityImage && (
          <div className="w-full h-40 rounded-xl overflow-hidden border border-slate-200 bg-[#F1F8E9] shrink-0">
            <img
              src={actImg}
              alt={`Minh họa hoạt động ${lesson.titleVn}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="rounded-xl border-2 border-[#FFC107] bg-[#FFFDF2] p-3.5 space-y-2.5">
          <div>
            <h3 className="font-cn text-base font-extrabold text-[#B45309] mb-1">
              {lesson.cultureEgg.titleCn}
            </h3>
            <p className="text-sm font-bold text-slate-800 mb-1">
              {lesson.cultureEgg.titleVn}
            </p>
            <p className="text-[13px] text-slate-700 leading-relaxed">
              {lesson.cultureEgg.contentVn}
            </p>
          </div>

          {lesson.cultureEgg.culturalTips.length > 0 && (
            <div className="pt-2 border-t border-[#FFC107]/40 space-y-2">
              {lesson.cultureEgg.culturalTips.map((tip, idx) => (
                <div
                  key={idx}
                  className="bg-white/95 px-3 py-2 rounded-lg border border-amber-200/80 space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <InteractiveChineseText
                      text={tip.cn}
                      dict={dict}
                      vocabSet={vocabSet}
                      pinyinMode={pinyinMode}
                      baseColorClass="text-[#D32F2F]"
                      textSizeClass="text-[16px] leading-relaxed font-bold"
                      onWordClick={onWordClick}
                    />
                    <button
                      type="button"
                      onClick={() => speakChinese(tip.cn, speechRate)}
                      aria-label={`Nghe câu văn hóa ${idx + 1}`}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#FF8F00] bg-amber-50 hover:bg-amber-100 cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs font-medium text-slate-700">{tip.vn}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col px-5 sm:px-7 pt-3 pb-2.5 overflow-y-auto slide-scroll">
      {/* Top Banner */}
      <div className="flex items-center gap-2.5 pr-16 mb-2.5">
        <span className="px-4 py-1 rounded-full bg-[#4FC3F7] text-slate-900 font-cn text-sm sm:text-base font-extrabold">
          课堂活动 & 小语的彩蛋
        </span>
        <span className="text-xs font-semibold text-slate-600">
          Hoạt động giao tiếp theo nhóm & Góc văn hóa Trung Hoa
        </span>
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 flex-1 min-h-0">
        {/* Left: 2 Classroom Roleplay Activities */}
        <div className="lg:col-span-7 flex flex-col gap-2.5 justify-between">
          {lesson.activities.map((act, idx) => (
            <div
              key={act.id}
              className="rounded-lg border border-[#8CC63F]/70 bg-[#FAFDF9] p-3 flex-1 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-5 h-5 rounded-full bg-[#559E2D] text-white text-xs font-bold flex items-center justify-center tabular-nums">
                    {idx + 1}
                  </span>
                  <h3 className="text-xs sm:text-sm font-extrabold text-[#2E7D32]">
                    {act.titleVn}
                  </h3>
                  <span className="font-cn text-xs font-bold text-[#D32F2F] hidden sm:inline">
                    ({act.titleCn})
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-snug mb-2">
                  {act.scenarioVn}
                </p>
              </div>

              {/* Key words & sample exchange */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-bold text-slate-600">Từ khóa gợi ý:</span>
                  {act.keyWords.map((kw) => (
                    <span
                      key={kw}
                      className="font-cn font-bold text-[#D32F2F] bg-white border border-red-200 px-1.5 py-0.5 rounded"
                    >
                      {kw}
                    </span>
                  ))}
                </div>

                {act.sampleDialogue.length > 0 && (
                  <div className="rounded bg-white border border-slate-200 px-2.5 py-1.5 space-y-1">
                    {act.sampleDialogue.map((line, lIdx) => (
                      <div key={lIdx} className="flex items-start gap-1.5 text-xs">
                        <span
                          className={`font-bold shrink-0 ${
                            lIdx % 2 === 0 ? 'text-[#D32F2F]' : 'text-slate-900'
                          }`}
                        >
                          {line.speaker}:
                        </span>
                        <div className="flex-1 min-w-0">
                          <InteractiveChineseText
                            text={line.cn}
                            dict={dict}
                            vocabSet={vocabSet}
                            pinyinMode={pinyinMode}
                            textSizeClass="text-xs sm:text-[13px]"
                            onWordClick={onWordClick}
                          />
                          <span className="block text-[11px] text-slate-500">
                            {line.vn}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakChinese(line.cn, speechRate)}
                          aria-label={`Nghe mẫu hội thoại ${line.speaker}`}
                          className="p-0.5 text-[#FF8F00] hover:bg-amber-50 rounded cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Right: Artwork (when provided) + 小语的彩蛋 Culture Box */}
        <div className="lg:col-span-5 flex flex-col gap-2.5">
          {lesson.activityImage && (
            <div className="w-full h-36 sm:h-40 rounded-lg overflow-hidden border border-slate-200 bg-[#F1F8E9] shrink-0">
              <img
                src={actImg}
                alt={`Minh họa hoạt động ${lesson.titleVn}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="flex-1 rounded-lg border-2 border-[#FFC107] bg-[#FFFDF2] p-3 flex flex-col justify-between">
            <div>
              <h3 className="font-cn text-sm font-extrabold text-[#B45309] mb-1">
                {lesson.cultureEgg.titleCn}
              </h3>
              <p className="text-xs font-bold text-slate-800 mb-1">
                {lesson.cultureEgg.titleVn}
              </p>
              <p className="text-xs text-slate-700 leading-relaxed">
                {lesson.cultureEgg.contentVn}
              </p>
            </div>

            {lesson.cultureEgg.culturalTips.length > 0 && (
              <div className="mt-2 pt-2 border-t border-[#FFC107]/40 grid grid-cols-1 gap-1.5">
                {lesson.cultureEgg.culturalTips.map((tip, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-0.5 text-xs bg-white/90 px-2.5 py-1.5 rounded border border-amber-200/70"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <InteractiveChineseText
                        text={tip.cn}
                        dict={dict}
                        vocabSet={vocabSet}
                        pinyinMode={pinyinMode}
                        baseColorClass="text-[#D32F2F]"
                        textSizeClass="text-xs sm:text-[13px] font-bold"
                        onWordClick={onWordClick}
                      />
                      <button
                        type="button"
                        onClick={() => speakChinese(tip.cn, speechRate)}
                        aria-label={`Nghe câu văn hóa ${idx + 1}`}
                        className="p-0.5 text-[#FF8F00] hover:bg-amber-50 rounded cursor-pointer shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-[11px] font-medium text-slate-700">
                      {tip.vn}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
