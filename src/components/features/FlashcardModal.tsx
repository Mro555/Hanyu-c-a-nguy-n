import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { BookmarkedWord, VocabItem } from '../../types/lesson';
import { formatPartOfSpeech } from '../../utils/chinese';
import { speakChinese } from '../../utils/speech';
import { hapticSuccess } from '../../utils/haptics';
import { useIsSpeakingText } from '../../hooks/useActiveSpeech';
import { TonePinyin } from '../shared/TonePinyin';
import { VoiceWaveBars } from '../shared/VoiceWaveBars';
import { HoloTiltCard } from '../HoloTiltCard';
import {
  MasteredParticles,
  MasteredParticlesHandle,
} from '../MasteredParticles';

interface FlashcardModalProps {
  open: boolean;
  lessonTitle: string;
  lessonVocab: VocabItem[];
  bookmarks: BookmarkedWord[];
  speechRate: number;
  onClose: () => void;
  onRemoveBookmark: (hanzi: string) => void;
}

interface CardItem {
  hanzi: string;
  pinyin: string;
  meaning: string;
  hanViet?: string;
  pos: string;
  exampleCn?: string;
  exampleVn?: string;
}

export function FlashcardModal({
  open,
  lessonTitle,
  lessonVocab,
  bookmarks,
  speechRate,
  onClose,
  onRemoveBookmark,
}: FlashcardModalProps) {
  const [sourceTab, setSourceTab] = useState<'lesson' | 'bookmarks'>('lesson');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [shuffledOrder, setShuffledOrder] = useState<number[] | null>(null);
  const [mastered, setMastered] = useState<Set<string>>(new Set());
  const cardStageRef = useRef<HTMLDivElement | null>(null);
  const particlesRef = useRef<MasteredParticlesHandle | null>(null);

  const cards: CardItem[] = useMemo(() => {
    const raw: CardItem[] =
      sourceTab === 'lesson'
        ? lessonVocab.map((v) => ({
            hanzi: v.hanzi,
            pinyin: v.pinyin,
            meaning: v.meaning,
            hanViet: v.hanViet,
            pos: v.pos,
            exampleCn: v.examples[0]?.cn,
            exampleVn: v.examples[0]?.vn,
          }))
        : bookmarks.map((b) => ({
            hanzi: b.hanzi,
            pinyin: b.pinyin,
            meaning: b.meaning,
            hanViet: b.hanViet,
            pos: b.pos,
            exampleCn: b.example?.cn,
            exampleVn: b.example?.vn,
          }));

    if (shuffledOrder && shuffledOrder.length === raw.length) {
      return shuffledOrder.map((idx) => raw[idx]).filter(Boolean);
    }
    return raw;
  }, [sourceTab, lessonVocab, bookmarks, shuffledOrder]);

  useEffect(() => {
    setCurrentIndex(0);
    setFlipped(false);
    setShuffledOrder(null);
  }, [sourceTab, open]);

  const activeCard = cards[currentIndex] ?? cards[0];
  const isCardSpeaking = useIsSpeakingText(activeCard?.hanzi);

  if (!open) return null;

  const handleFlip = () => {
    const nextFlipped = !flipped;
    setFlipped(nextFlipped);
    if (nextFlipped && autoSpeak && activeCard) {
      speakChinese(activeCard.hanzi, speechRate);
    }
  };

  const handleNext = () => {
    if (cards.length === 0) return;
    setFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const handlePrev = () => {
    if (cards.length === 0) return;
    setFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const handleShuffle = () => {
    const indices = cards.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    setShuffledOrder(indices);
    setCurrentIndex(0);
    setFlipped(false);
  };

  const toggleMastered = (hanzi: string) => {
    const willMaster = !mastered.has(hanzi);
    setMastered((prev) => {
      const next = new Set(prev);
      if (next.has(hanzi)) next.delete(hanzi);
      else next.add(hanzi);
      return next;
    });
    if (willMaster) {
      hapticSuccess();
      const rect = cardStageRef.current?.getBoundingClientRect();
      if (rect) {
        particlesRef.current?.triggerBurst(
          { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
          { x: Math.min(window.innerWidth - 64, rect.right - 20), y: Math.max(40, rect.top - 72) },
          28
        );
      }
      if (cards.length > 1) {
        setFlipped(false);
        setCurrentIndex((prev) => (prev + 1) % cards.length);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Ôn tập Flashcard và Sổ từ vựng"
    >
      <MasteredParticles ref={particlesRef} />
      <div className="w-full max-w-2xl rounded-2xl bg-white border-2 border-[#2E7D32] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#559E2D] text-white px-5 py-3.5 flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold">
              Ôn tập Flashcard & Sổ từ vựng
            </h2>
            <p className="text-xs text-white/90">{lessonTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại Flashcard"
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs & Options */}
        <div className="px-5 py-3 bg-[#F7FBF4] border-b border-slate-200 flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex rounded-lg bg-white border border-slate-200 p-1">
            <button
              type="button"
              onClick={() => setSourceTab('lesson')}
              className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                sourceTab === 'lesson'
                  ? 'bg-[#559E2D] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Từ mới bài học ({lessonVocab.length})
            </button>
            <button
              type="button"
              onClick={() => setSourceTab('bookmarks')}
              className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                sourceTab === 'bookmarks'
                  ? 'bg-[#559E2D] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sổ từ đã lưu ({bookmarks.length})
            </button>
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={autoSpeak}
                onChange={(e) => setAutoSpeak(e.target.checked)}
                className="accent-[#559E2D]"
              />
              <span>Tự phát âm khi lật</span>
            </label>
            <button
              type="button"
              onClick={handleShuffle}
              disabled={cards.length < 2}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-[#559E2D] disabled:opacity-50 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Trộn thẻ</span>
            </button>
          </div>
        </div>

        {/* Card Stage */}
        <div className="p-5 flex-1 overflow-y-auto slide-scroll">
          {cards.length === 0 ? (
            <div className="py-12 text-center">
              <BookmarkCheck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">
                Sổ từ vựng chưa có từ nào được lưu
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Nhấn vào bất kỳ chữ Hán nào trên slide rồi chọn “Lưu sổ từ” để thêm vào đây.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2.5 tabular-nums">
                <span>
                  Thẻ {currentIndex + 1} / {cards.length}
                </span>
                <span>Đã thuộc: {mastered.size} từ</span>
              </div>

              {/* 3D Flip Card — Outer Holo Tilt isolated from inner rotateY(180deg) flip */}
              <HoloTiltCard foilRoundedClass="rounded-xl">
              <div ref={cardStageRef} className="perspective-1000 w-full h-64">
                <div
                  className={`relative w-full h-full transition-transform duration-500 preserve-3d ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Front: Hanzi */}
                  <div className="absolute inset-0 backface-hidden rounded-xl border-2 border-[#8CC63F] bg-gradient-to-br from-white to-[#F7FBF4] shadow-md flex flex-col items-center justify-center p-6">
                    <span className="text-xs font-semibold text-slate-400 mb-2">
                      Mặt trước · Nhấn lật thẻ để xem Pinyin & Nghĩa
                    </span>
                    <button
                      type="button"
                      onClick={handleFlip}
                      data-voice-aura={isCardSpeaking ? 'true' : 'false'}
                      className={`font-cn text-5xl sm:text-6xl font-black text-slate-900 hover:text-[#2E7D32] transition-all cursor-pointer rounded-2xl px-3 py-1 ${
                        isCardSpeaking ? 'voice-aura-active border border-emerald-400/70 bg-emerald-50/45' : ''
                      }`}
                    >
                      {activeCard.hanzi}
                    </button>
                    <div className="mt-5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => speakChinese(activeCard.hanzi, speechRate)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FF8F00] text-white text-xs font-bold hover:bg-[#E65100] cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5 shrink-0" />
                        {isCardSpeaking && <VoiceWaveBars tone="white" />}
                        <span>Nghe phát âm</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleFlip}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#559E2D] text-white text-xs font-bold hover:bg-[#2E7D32] cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>Lật thẻ</span>
                      </button>
                    </div>
                  </div>

                  {/* Back: Tone Pinyin + Meaning + Example */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-xl border-2 border-[#4FC3F7] bg-gradient-to-br from-white to-[#F5FBFF] shadow-md flex flex-col items-center justify-center p-6 text-center">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-cn text-2xl font-extrabold text-slate-900">
                        {activeCard.hanzi}
                      </span>
                      <span className="text-xs font-bold text-[#2E7D32]">
                        ({formatPartOfSpeech(activeCard.pos)})
                      </span>
                    </div>

                    <div className="text-xl font-extrabold mb-1">
                      <TonePinyin pinyin={activeCard.pinyin} colored={true} />
                    </div>

                    <p className="text-base font-bold text-slate-900">
                      {activeCard.meaning}
                    </p>
                    {activeCard.hanViet && (
                      <p className="text-xs text-slate-500 mt-0.5">
                        Hán-Việt: {activeCard.hanViet}
                      </p>
                    )}

                    {activeCard.exampleCn && (
                      <div className="mt-3 w-full max-w-md rounded-lg bg-white border border-slate-200 px-3 py-2 text-left">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-cn text-sm font-medium text-slate-900">
                            {activeCard.exampleCn}
                          </p>
                          <button
                            type="button"
                            onClick={() => speakChinese(activeCard.exampleCn!, speechRate)}
                            aria-label="Nghe câu ví dụ Flashcard"
                            className="p-1 text-[#FF8F00] hover:bg-amber-50 rounded cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {activeCard.exampleVn && (
                          <p className="text-xs text-slate-600 mt-0.5">
                            {activeCard.exampleVn}
                          </p>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleFlip}
                      className="mt-3 text-xs font-semibold text-[#0277BD] hover:underline cursor-pointer"
                    >
                      Lật lại mặt chữ Hán
                    </button>
                  </div>
                </div>
              </div>
              </HoloTiltCard>

              {/* Navigation Controls */}
              <div className="mt-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Thẻ trước</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleMastered(activeCard.hanzi)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      mastered.has(activeCard.hanzi)
                        ? 'bg-[#E8F5E9] border-[#2E7D32] text-[#2E7D32]'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-[#559E2D]'
                    }`}
                  >
                    {mastered.has(activeCard.hanzi) ? '✓ Đã thuộc' : 'Đánh dấu đã thuộc'}
                  </button>

                  {sourceTab === 'bookmarks' && (
                    <button
                      type="button"
                      onClick={() => {
                        onRemoveBookmark(activeCard.hanzi);
                        setCurrentIndex(0);
                      }}
                      aria-label={`Xóa ${activeCard.hanzi} khỏi sổ từ`}
                      className="p-2 rounded-lg border border-red-200 text-[#D32F2F] hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#559E2D] text-white text-xs font-bold hover:bg-[#2E7D32] cursor-pointer"
                >
                  <span>Thẻ tiếp</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
