import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Play, Square, Users, Volume2 } from 'lucide-react';
import {
  DictionaryEntry,
  LessonText,
  PinyinDisplayMode,
} from '../../types/lesson';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';

interface TextDialogueSlideProps {
  lessonText: LessonText;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  showTranslation: boolean;
  speechRate: number;
  maskedSpeaker: string | null;
  onSetMaskedSpeaker: (speaker: string | null) => void;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
  isMobileMode?: boolean;
}

export function TextDialogueSlide({
  lessonText,
  dict,
  vocabSet,
  pinyinMode,
  showTranslation,
  speechRate,
  maskedSpeaker,
  onSetMaskedSpeaker,
  onWordClick,
  isMobileMode = false,
}: TextDialogueSlideProps) {
  const [activeLineId, setActiveLineId] = useState<string | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [peekTranslationIds, setPeekTranslationIds] = useState<Record<string, boolean>>({});
  const playCancelRef = useRef(false);

  useEffect(() => {
    playCancelRef.current = true;
    stopSpeaking();
    setIsPlayingAll(false);
    setActiveLineId(null);
    setPeekTranslationIds({});
    return () => {
      playCancelRef.current = true;
      stopSpeaking();
    };
  }, [lessonText.index]);

  const stopPlayback = () => {
    playCancelRef.current = true;
    stopSpeaking();
    setIsPlayingAll(false);
    setActiveLineId(null);
  };

  const playLineSequentially = (index: number) => {
    if (playCancelRef.current || index >= lessonText.lines.length) {
      setIsPlayingAll(false);
      setActiveLineId(null);
      return;
    }

    const line = lessonText.lines[index];
    setActiveLineId(line.id);

    // In Roleplay mode, if this speaker is masked, pause cleanly so the learner can speak!
    if (maskedSpeaker && line.speaker === maskedSpeaker) {
      const pauseMs = Math.max(1800, Math.min(4500, line.cn.length * 140));
      setTimeout(() => {
        if (!playCancelRef.current) {
          playLineSequentially(index + 1);
        }
      }, pauseMs);
      return;
    }

    speakChinese(line.cn, speechRate, () => {
      if (!playCancelRef.current) {
        setTimeout(() => playLineSequentially(index + 1), 280);
      }
    });
  };

  const handleTogglePlayAll = () => {
    if (isPlayingAll) {
      stopPlayback();
      return;
    }
    playCancelRef.current = false;
    setIsPlayingAll(true);
    playLineSequentially(0);
  };

  const handlePlaySingleLine = (lineId: string, cn: string) => {
    playCancelRef.current = true;
    setIsPlayingAll(false);
    setActiveLineId(lineId);
    speakChinese(cn, speechRate, () => {
      setActiveLineId((cur) => (cur === lineId ? null : cur));
    });
  };

  if (isMobileMode) {
    return (
      <div className="w-full h-full flex flex-col overflow-hidden">
        {/* Horizontal Top Bar (Replaces left vertical sidebar on 9:16) */}
        <div className="shrink-0 bg-[#FAFDF9] border-b-2 border-[#8CC63F]/60 px-4 py-2.5 pr-12 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="font-kaiti text-xl font-extrabold text-[#D32F2F] tracking-widest">
              {lessonText.titleCn}
            </span>
            <p className="font-cn text-xs font-bold text-slate-800 truncate">
              {lessonText.subtitleCn}
            </p>
          </div>

          <button
            type="button"
            onClick={handleTogglePlayAll}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full text-xs font-bold text-white shadow-xs transition-colors cursor-pointer whitespace-nowrap ${
              isPlayingAll
                ? 'bg-[#D32F2F] hover:bg-red-700'
                : 'bg-[#FF8F00] hover:bg-[#E65100]'
            }`}
          >
            {isPlayingAll ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Dừng</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Đọc bài ({speechRate}x)</span>
              </>
            )}
          </button>
        </div>

        {/* Full-Width Scrollable Dialogue Area */}
        <div className="flex-1 min-h-0 overflow-y-auto slide-scroll px-3.5 py-3 space-y-2.5">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium text-slate-500">
              {lessonText.subtitleVn} · Chạm từng từ Hán để tra nghĩa
            </p>

            {/* Horizontal Scrollable Roleplay Selector */}
            {!lessonText.isMonologue && lessonText.speakers.length >= 2 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <Users className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => onSetMaskedSpeaker(null)}
                  className={`px-2.5 py-1.5 min-h-[34px] rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    maskedSpeaker === null
                      ? 'bg-[#E8F5E9] border-[#559E2D] text-[#2E7D32]'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  Đọc đủ
                </button>
                {lessonText.speakers.slice(0, 3).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() =>
                      onSetMaskedSpeaker(maskedSpeaker === sp ? null : sp)
                    }
                    className={`px-2.5 py-1.5 min-h-[34px] rounded-lg text-xs font-bold font-cn border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      maskedSpeaker === sp
                        ? 'bg-[#FFC107] border-[#F59E0B] text-slate-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    Đóng vai {sp}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Alternating Red & Black Dialogue Lines with 19px Tap-Friendly Hanzi */}
          <div className="space-y-2.5">
            {lessonText.lines.map((line) => {
              const isRedSpeaker = line.speakerColor === 'red';
              const isSpeaking = activeLineId === line.id;
              const isMasked =
                Boolean(maskedSpeaker) && line.speaker === maskedSpeaker;
              const showLineVn = showTranslation || Boolean(peekTranslationIds[line.id]);

              return (
                <div
                  key={line.id}
                  data-speaking={isSpeaking ? 'true' : 'false'}
                  className={`rounded-xl px-3.5 py-3 border transition-all ${
                    isSpeaking
                      ? 'bg-[#FFF8E1] border-[#FFC107] shadow-xs'
                      : 'bg-white border-slate-200/90'
                  }`}
                >
                  {/* Top Row: Speaker Badge + Line Audio/Peek Actions */}
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    {!lessonText.isMonologue && line.speaker ? (
                      <span
                        className={`font-cn text-[15px] font-extrabold ${
                          isRedSpeaker ? 'text-[#D32F2F]' : 'text-slate-900'
                        }`}
                      >
                        {line.speaker}：
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-[#559E2D]">
                        Đoạn văn
                      </span>
                    )}

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handlePlaySingleLine(line.id, line.cn)}
                        aria-label={`Nghe câu của ${line.speaker ?? 'bài khóa'}`}
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                          isSpeaking
                            ? 'bg-[#FF8F00] text-white'
                            : 'bg-amber-50 text-[#FF8F00] hover:bg-amber-100'
                        }`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      {!showTranslation && (
                        <button
                          type="button"
                          onClick={() =>
                            setPeekTranslationIds((prev) => ({
                              ...prev,
                              [line.id]: !prev[line.id],
                            }))
                          }
                          aria-label="Hiện/ẩn dịch câu này"
                          className="w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 text-slate-500 hover:text-[#2E7D32] hover:bg-[#E8F5E9] transition-colors cursor-pointer"
                        >
                          {peekTranslationIds[line.id] ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Full-width 19px Tap-Friendly Segmented Chinese Text */}
                  <div
                    className={`transition-all ${
                      isMasked
                        ? 'opacity-20 blur-[3px] active:opacity-90 active:blur-0'
                        : 'opacity-100'
                    }`}
                  >
                    <InteractiveChineseText
                      text={line.cn}
                      dict={dict}
                      vocabSet={vocabSet}
                      pinyinMode={pinyinMode}
                      baseColorClass={
                        isRedSpeaker ? 'text-[#C62828]' : 'text-slate-900'
                      }
                      textSizeClass="text-[19px] leading-relaxed font-medium"
                      onWordClick={onWordClick}
                    />
                  </div>

                  {isMasked && (
                    <p className="text-xs font-semibold text-[#B45309] mt-1">
                      Lượt của bạn đóng vai {line.speaker}
                    </p>
                  )}

                  {showLineVn && (
                    <p className="text-[13px] text-slate-600 mt-1.5 leading-relaxed">
                      {line.vn}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex overflow-hidden">
      {/* Left Vertical Red Title Column */}
      <div className="w-14 sm:w-18 shrink-0 bg-[#FAFDF9] border-r-2 border-[#8CC63F]/60 flex flex-col items-center justify-center py-4">
        <span className="writing-vertical font-kaiti text-2xl sm:text-3xl font-extrabold text-[#D32F2F] tracking-[0.25em] select-none">
          {lessonText.titleCn}
        </span>
      </div>

      {/* Right Main Dialogue Area */}
      <div className="flex-1 min-w-0 flex flex-col px-5 sm:px-7 pt-3 pb-2.5 overflow-y-auto slide-scroll">
        {/* Top Controls: Subtitle + Orange Audio Play All + Roleplay Selector */}
        <div className="flex items-center justify-between gap-2 pr-16 mb-3 flex-wrap">
          <div>
            <h2 className="font-cn text-base sm:text-lg font-extrabold text-slate-900">
              {lessonText.subtitleCn}
            </h2>
            <p className="text-xs font-medium text-slate-500">
              {lessonText.subtitleVn} · Nhấn vào từng từ để tra nghĩa nhanh
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Roleplay / Shadowing Speaker Masking */}
            {!lessonText.isMonologue && lessonText.speakers.length >= 2 && (
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 border border-slate-200">
                <Users className="w-3.5 h-3.5 text-slate-500 ml-1" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => onSetMaskedSpeaker(null)}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                    maskedSpeaker === null
                      ? 'bg-white text-[#2E7D32] shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Đọc đủ
                </button>
                {lessonText.speakers.slice(0, 3).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() =>
                      onSetMaskedSpeaker(maskedSpeaker === sp ? null : sp)
                    }
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold font-cn transition-colors cursor-pointer ${
                      maskedSpeaker === sp
                        ? 'bg-[#FFC107] text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Đóng vai {sp}
                  </button>
                ))}
              </div>
            )}

            {/* Orange Play All Speaker Button */}
            <button
              type="button"
              onClick={handleTogglePlayAll}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-white shadow-xs transition-colors cursor-pointer whitespace-nowrap ${
                isPlayingAll
                  ? 'bg-[#D32F2F] hover:bg-red-700'
                  : 'bg-[#FF8F00] hover:bg-[#E65100]'
              }`}
            >
              {isPlayingAll ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Dừng đọc</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Đọc cả bài ({speechRate}x)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Dialogue Lines (Alternating Red & Black per Nhất Tâm Slide Standard) */}
        <div
          className={`space-y-2 flex-1 flex flex-col ${
            lessonText.lines.length >= 6 ? 'justify-start' : 'justify-center'
          }`}
        >
          {lessonText.lines.map((line) => {
            const isRedSpeaker = line.speakerColor === 'red';
            const isSpeaking = activeLineId === line.id;
            const isMasked =
              Boolean(maskedSpeaker) && line.speaker === maskedSpeaker;
            const showLineVn = showTranslation || Boolean(peekTranslationIds[line.id]);

            return (
              <div
                key={line.id}
                data-speaking={isSpeaking ? 'true' : 'false'}
                className={`rounded-lg px-3.5 py-2.5 border transition-all ${
                  isSpeaking
                    ? 'bg-[#FFF8E1] border-[#FFC107] shadow-xs'
                    : 'bg-white border-slate-200/80 hover:border-[#8CC63F]/60'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {/* Speaker Label */}
                  {!lessonText.isMonologue && line.speaker && (
                    <span
                      className={`shrink-0 font-cn text-sm sm:text-base font-extrabold min-w-[60px] pt-0.5 ${
                        isRedSpeaker ? 'text-[#D32F2F]' : 'text-slate-900'
                      }`}
                    >
                      {line.speaker}：
                    </span>
                  )}

                  {/* Interactive Segmented Text */}
                  <div className="flex-1 min-w-0">
                    <div
                      className={`transition-all ${
                        isMasked
                          ? 'opacity-20 blur-[3px] hover:opacity-80 hover:blur-0'
                          : 'opacity-100'
                      }`}
                    >
                      <InteractiveChineseText
                        text={line.cn}
                        dict={dict}
                        vocabSet={vocabSet}
                        pinyinMode={pinyinMode}
                        baseColorClass={
                          isRedSpeaker ? 'text-[#C62828]' : 'text-slate-900'
                        }
                        textSizeClass="text-[15px] sm:text-[17px] font-medium"
                        onWordClick={onWordClick}
                      />
                    </div>

                    {isMasked && (
                      <p className="text-[11px] font-semibold text-[#B45309] mt-0.5">
                        Lượt của bạn đóng vai {line.speaker} (di chuột vào câu để xem gợi ý)
                      </p>
                    )}

                    {showLineVn && (
                      <p className="text-xs sm:text-[13px] text-slate-600 mt-1 leading-snug">
                        {line.vn}
                      </p>
                    )}
                  </div>

                  {/* Line Actions: Play audio + Peek translation */}
                  <div className="shrink-0 flex items-center gap-1 pt-0.5">
                    <button
                      type="button"
                      onClick={() => handlePlaySingleLine(line.id, line.cn)}
                      aria-label={`Nghe câu của ${line.speaker ?? 'bài khóa'}`}
                      className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                        isSpeaking
                          ? 'bg-[#FF8F00] text-white'
                          : 'text-[#FF8F00] hover:bg-amber-50'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    {!showTranslation && (
                      <button
                        type="button"
                        onClick={() =>
                          setPeekTranslationIds((prev) => ({
                            ...prev,
                            [line.id]: !prev[line.id],
                          }))
                        }
                        aria-label="Hiện/ẩn dịch câu này"
                        className="p-1.5 rounded-full text-slate-400 hover:text-[#2E7D32] hover:bg-[#E8F5E9] transition-colors cursor-pointer"
                      >
                        {peekTranslationIds[line.id] ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
