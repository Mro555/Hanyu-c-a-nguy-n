import { useEffect, useState } from 'react';
import { Bookmark, BookmarkCheck, Volume2 } from 'lucide-react';
import {
  DictionaryEntry,
  PinyinDisplayMode,
  VocabItem,
} from '../../types/lesson';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';
import { TonePinyin } from '../shared/TonePinyin';
import { HanziStrokeBox } from '../shared/HanziStrokeBox';
import { formatPartOfSpeech } from '../../utils/chinese';
import { speakChinese } from '../../utils/speech';

interface VocabSlideProps {
  items: VocabItem[];
  groupLabel: string;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  showTranslation: boolean;
  speechRate: number;
  bookmarkedSet: Set<string>;
  isMobileMode?: boolean;
  onToggleBookmark: (vocab: VocabItem) => void;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
}

export function VocabSlide({
  items,
  groupLabel,
  dict,
  vocabSet,
  pinyinMode,
  showTranslation,
  speechRate,
  bookmarkedSet,
  isMobileMode = false,
  onToggleBookmark,
  onWordClick,
}: VocabSlideProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    setSelectedIdx(0);
  }, [items]);

  const activeVocab = items[selectedIdx] ?? items[0];
  if (!activeVocab) return null;

  if (isMobileMode) {
    return (
      <div className="w-full h-full flex flex-col px-4 pt-3 pb-5 overflow-y-auto slide-scroll gap-3.5">
        {/* Top Section Tag */}
        <div className="flex items-center justify-between pr-12 shrink-0">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#559E2D] text-white font-cn font-bold text-sm">
            {groupLabel}
          </span>
        </div>

        {/* Vertical Vocabulary Cards (replaces 5-column horizontal table in 9:16) */}
        <div className="space-y-2">
          {items.map((item, idx) => {
            const isSelected = idx === selectedIdx;
            const isSaved = bookmarkedSet.has(item.hanzi);
            return (
              <div
                key={item.stt}
                onClick={() => setSelectedIdx(idx)}
                className={`rounded-xl border p-3 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFFDE7] border-[#FFC107] shadow-xs ring-1 ring-[#FFC107]/60'
                    : 'bg-white border-slate-200 hover:border-[#8CC63F]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-400 tabular-nums">
                        #{item.stt}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedIdx(idx);
                          const rect = e.currentTarget.getBoundingClientRect();
                          onWordClick(
                            item.hanzi,
                            dict[item.hanzi] ?? {
                              hanzi: item.hanzi,
                              pinyin: item.pinyin,
                              meaning: item.meaning,
                              hanViet: item.hanViet,
                              pos: item.pos,
                              hskLevel: item.hskLevel ?? 'HSK 3',
                            },
                            {
                              top: rect.top,
                              left: rect.left,
                              width: rect.width,
                              height: rect.height,
                            }
                          );
                        }}
                        className={`font-cn text-2xl font-extrabold leading-none hover:underline cursor-pointer ${
                          isSelected ? 'text-[#D32F2F]' : 'text-slate-900'
                        }`}
                      >
                        {item.hanzi}
                      </button>
                      <span className="text-sm font-bold">
                        <TonePinyin pinyin={item.pinyin} colored={true} />
                      </span>
                      <span className="text-xs font-bold text-[#2E7D32] bg-[#E8F5E9] px-2 py-0.5 rounded">
                        {formatPartOfSpeech(item.pos)}
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm font-semibold text-slate-800 leading-snug">
                      {item.meaning}
                      {item.hanViet && (
                        <span className="ml-1.5 text-xs text-slate-500 font-normal">
                          ({item.hanViet})
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Thumb-Friendly Audio & Bookmark */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakChinese(item.hanzi, speechRate);
                      }}
                      aria-label={`Phát âm ${item.hanzi}`}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#FF8F00] bg-amber-50/70 hover:bg-amber-100 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBookmark(item);
                      }}
                      aria-label={isSaved ? `Bỏ lưu ${item.hanzi}` : `Lưu ${item.hanzi} vào sổ từ`}
                      className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg cursor-pointer ${
                        isSaved
                          ? 'text-[#2E7D32] bg-[#E8F5E9]'
                          : 'text-slate-400 bg-slate-50 hover:text-[#2E7D32]'
                      }`}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Examples Block (Placed ON TOP above 米字格) */}
        <div className="rounded-xl border border-slate-200 bg-[#FAFDF9] p-3.5 space-y-2.5">
          <div className="flex items-baseline gap-2 flex-wrap border-b border-slate-200/70 pb-2">
            <span className="font-cn text-xl font-extrabold text-[#D32F2F]">
              {activeVocab.hanzi}
            </span>
            <span className="text-sm font-bold">
              <TonePinyin pinyin={activeVocab.pinyin} colored={true} />
            </span>
            <span className="text-xs text-slate-500">· Câu ví dụ minh họa</span>
          </div>

          <ol className="space-y-3">
            {activeVocab.examples.map((ex, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1 shrink-0 w-5 h-5 rounded-full bg-[#559E2D] text-white text-xs font-bold flex items-center justify-center tabular-nums">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-1.5">
                    <div className="flex-1 min-w-0">
                      <InteractiveChineseText
                        text={ex.cn}
                        dict={dict}
                        vocabSet={vocabSet}
                        pinyinMode={pinyinMode}
                        highlight={ex.highlight ?? activeVocab.hanzi}
                        textSizeClass="text-[18px] leading-relaxed"
                        onWordClick={onWordClick}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => speakChinese(ex.cn, speechRate)}
                      aria-label={`Nghe câu ví dụ ${idx + 1}`}
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full text-[#FF8F00] hover:bg-amber-50 cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  {showTranslation && (
                    <p className="text-xs text-slate-600 leading-relaxed mt-1">
                      {ex.vn}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>

          {activeVocab.xiaoyuNote && (
            <div className="rounded-lg bg-[#FFF8E1] border border-[#FFC107] px-3 py-2.5 text-xs">
              <p className="font-bold text-[#B45309] mb-1">
                {activeVocab.xiaoyuNote.title}
              </p>
              <p className="text-slate-700 leading-relaxed">
                {activeVocab.xiaoyuNote.content}
              </p>
              {activeVocab.xiaoyuNote.formula && (
                <p className="mt-1 font-cn font-semibold text-[#D32F2F]">
                  {activeVocab.xiaoyuNote.formula}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Interactive 米字格 Stroke Order Box (Directly BELOW examples) */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-col items-center">
          <p className="text-xs font-bold text-[#2E7D32] mb-2 tracking-wide">
            Luyện viết chữ Hán (米字格) · {activeVocab.hanzi}
          </p>
          <HanziStrokeBox word={activeVocab.hanzi} size={164} />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col px-5 sm:px-7 pt-2.5 pb-2 overflow-y-auto slide-scroll">
      {/* Top Section Tag (with right clearance for Nhất Tâm badge) */}
      <div className="flex items-center justify-between pr-14 min-h-[38px] mb-1.5 shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center px-3.5 py-0.5 rounded-full bg-[#559E2D] text-white font-cn font-bold text-sm">
            {groupLabel}
          </span>
          <span className="text-xs text-slate-500 hidden sm:inline">
            Nhấn vào từng dòng để xem ví dụ và luyện viết chữ Hán (米字格)
          </span>
        </div>
      </div>

      {/* Top Half: Standard 5-Column Vocabulary Table (#B3E5FC Header) */}
      <div className="rounded-md border border-[#81D4FA] overflow-hidden shrink-0">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-[#B3E5FC] text-slate-900 text-[11px] sm:text-xs font-bold">
              <th className="py-1.5 px-2.5 w-11 text-center border-r border-[#81D4FA]">STT</th>
              <th className="py-1.5 px-3 w-[16%] border-r border-[#81D4FA]">TỪ VỰNG</th>
              <th className="py-1.5 px-3 w-[18%] border-r border-[#81D4FA]">PINYIN</th>
              <th className="py-1.5 px-2.5 w-[16%] text-center border-r border-[#81D4FA]">TỪ LOẠI</th>
              <th className="py-1.5 px-3">DỊCH NGHĨA</th>
              <th className="py-1.5 px-2 w-22 text-center whitespace-nowrap">THAO TÁC</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-xs sm:text-[13px]">
            {items.map((item, idx) => {
              const isSelected = idx === selectedIdx;
              const isSaved = bookmarkedSet.has(item.hanzi);
              return (
                <tr
                  key={item.stt}
                  onClick={() => setSelectedIdx(idx)}
                  className={`transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#FFFDE7]'
                      : 'bg-white hover:bg-[#F1F8E9]/70'
                  }`}
                >
                  <td className="py-1.5 px-2 text-center font-bold text-slate-600 tabular-nums border-r border-slate-200">
                    {item.stt}
                  </td>
                  <td className="py-1.5 px-3 border-r border-slate-200">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedIdx(idx);
                        const rect = e.currentTarget.getBoundingClientRect();
                        onWordClick(
                          item.hanzi,
                          dict[item.hanzi] ?? {
                            hanzi: item.hanzi,
                            pinyin: item.pinyin,
                            meaning: item.meaning,
                            hanViet: item.hanViet,
                            pos: item.pos,
                            hskLevel: item.hskLevel ?? 'HSK 3',
                          },
                          {
                            top: rect.top,
                            left: rect.left,
                            width: rect.width,
                            height: rect.height,
                          }
                        );
                      }}
                      className={`font-cn text-base sm:text-lg font-extrabold hover:underline cursor-pointer ${
                        isSelected ? 'text-[#D32F2F]' : 'text-slate-900'
                      }`}
                    >
                      {item.hanzi}
                    </button>
                  </td>
                  <td className="py-1.5 px-3 font-medium border-r border-slate-200">
                    <TonePinyin pinyin={item.pinyin} colored={true} />
                  </td>
                  <td className="py-1.5 px-2.5 text-center text-xs font-bold text-[#2E7D32] border-r border-slate-200 leading-snug">
                    {formatPartOfSpeech(item.pos)}
                  </td>
                  <td className="py-1.5 px-3 text-slate-800 font-medium">
                    {item.meaning}
                    {item.hanViet && (
                      <span className="ml-1.5 text-[11px] text-slate-500 font-normal">
                        ({item.hanViet})
                      </span>
                    )}
                  </td>
                  <td className="py-1 px-2 text-center">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakChinese(item.hanzi, speechRate);
                        }}
                        aria-label={`Phát âm ${item.hanzi}`}
                        className="p-1 rounded text-[#FF8F00] hover:bg-amber-50 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBookmark(item);
                        }}
                        aria-label={isSaved ? `Bỏ lưu ${item.hanzi}` : `Lưu ${item.hanzi} vào sổ từ`}
                        className={`p-1 rounded cursor-pointer ${
                          isSaved
                            ? 'text-[#2E7D32] bg-[#E8F5E9]'
                            : 'text-slate-400 hover:text-[#2E7D32]'
                        }`}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="w-3.5 h-3.5" />
                        ) : (
                          <Bookmark className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Bottom Half: Left Examples + 小语助力 | Right 米字格 Stroke Order */}
      <div className="mt-2 grid grid-cols-1 md:grid-cols-12 gap-3 flex-1 min-h-0 items-stretch">
        {/* Bottom Left: Examples & XiaoYu Note */}
        <div className="md:col-span-8 flex flex-col justify-between gap-1.5 rounded-lg border border-slate-200 bg-[#FAFDF9] p-2.5">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <span className="font-cn text-lg font-extrabold text-[#D32F2F]">
                  {activeVocab.hanzi}
                </span>
                <span className="text-xs font-semibold">
                  <TonePinyin pinyin={activeVocab.pinyin} colored={true} />
                </span>
                <span className="text-xs text-slate-500">· Câu ví dụ minh họa</span>
              </div>
            </div>

            <ol className="space-y-2">
              {activeVocab.examples.map((ex, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-[#559E2D] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <InteractiveChineseText
                        text={ex.cn}
                        dict={dict}
                        vocabSet={vocabSet}
                        pinyinMode={pinyinMode}
                        highlight={ex.highlight ?? activeVocab.hanzi}
                        textSizeClass="text-sm sm:text-[15px]"
                        onWordClick={onWordClick}
                      />
                      <button
                        type="button"
                        onClick={() => speakChinese(ex.cn, speechRate)}
                        aria-label={`Nghe câu ví dụ ${idx + 1}`}
                        className="p-0.5 rounded text-[#FF8F00] hover:bg-amber-50 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {showTranslation && (
                      <p className="text-xs text-slate-600 leading-snug mt-0.5">
                        {ex.vn}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Optional Yellow 小语助力 Note Box */}
          {activeVocab.xiaoyuNote && (
            <div className="rounded-md bg-[#FFF8E1] border border-[#FFC107] px-3 py-2 text-xs">
              <p className="font-bold text-[#B45309] mb-0.5">
                {activeVocab.xiaoyuNote.title}
              </p>
              <p className="text-slate-700 leading-snug">
                {activeVocab.xiaoyuNote.content}
              </p>
              {activeVocab.xiaoyuNote.formula && (
                <p className="mt-1 font-cn font-semibold text-[#D32F2F]">
                  {activeVocab.xiaoyuNote.formula}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Bottom Right: Interactive 米字格 Stroke Order */}
        <div className="md:col-span-4 rounded-lg border border-slate-200 bg-white p-2.5 flex flex-col items-center justify-center">
          <p className="text-[11px] font-bold text-[#2E7D32] mb-1.5 tracking-wide">
            Luyện viết chữ Hán (米字格)
          </p>
          <HanziStrokeBox word={activeVocab.hanzi} size={118} />
        </div>
      </div>
    </div>
  );
}
