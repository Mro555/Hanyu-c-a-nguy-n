import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Lightbulb,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import { DictionaryEntry, HskCurriculum, LessonText } from '../../types/lesson';
import {
  AdminDictationTextRecord,
  buildDictationHint,
  buildDictationHistoryKey,
  DictationGradeResult,
  gradeDictationAnswer,
  loadAdminDictationHistory,
  saveAdminDictationSentenceScore,
} from '../../utils/dictationEngine';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import { useIsSpeakingText } from '../../hooks/useActiveSpeech';
import { VoiceWaveBars } from '../shared/VoiceWaveBars';
import { TonePinyin } from '../shared/TonePinyin';

interface DictationProPanelProps {
  curriculum: HskCurriculum;
  lessonId: number;
  activeText: LessonText;
  dict: Record<string, DictionaryEntry>;
  resolvedAudioUrl: string;
  isPlayingFullAudio: boolean;
  onToggleFullAudio: () => void;
  isAdmin: boolean;
  isMobileMode?: boolean;
}

const SPEED_OPTIONS = [0.75, 1.0, 1.2] as const;

export function DictationProPanel({
  curriculum,
  lessonId,
  activeText,
  dict,
  resolvedAudioUrl,
  isPlayingFullAudio,
  onToggleFullAudio,
  isAdmin,
  isMobileMode = false,
}: DictationProPanelProps) {
  const lines = activeText.lines;
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [speed, setSpeed] = useState<(typeof SPEED_OPTIONS)[number]>(1.0);
  const [userInput, setUserInput] = useState('');
  const [hintCount, setHintCount] = useState(0);
  const [gradeResult, setGradeResult] = useState<DictationGradeResult | null>(null);
  const [isSpeakingSentence, setIsSpeakingSentence] = useState(false);
  const [historyRecord, setHistoryRecord] = useState<AdminDictationTextRecord | null>(
    null
  );
  const inputRef = useRef<HTMLInputElement | null>(null);
  const gradeResultRef = useRef<HTMLDivElement | null>(null);

  const historyKey = useMemo(
    () => buildDictationHistoryKey(curriculum, lessonId, activeText.index),
    [curriculum, lessonId, activeText.index]
  );

  // Reset panel state when switching passage
  useEffect(() => {
    setSentenceIndex(0);
    setUserInput('');
    setHintCount(0);
    setGradeResult(null);
    setIsSpeakingSentence(false);
    stopSpeaking();

    if (isAdmin) {
      const map = loadAdminDictationHistory(undefined, true);
      setHistoryRecord(map[historyKey] ?? null);
    } else {
      setHistoryRecord(null);
    }
  }, [historyKey, isAdmin]);

  const currentLine = lines[sentenceIndex] ?? lines[0];
  const isSpeechActiveOnLine = useIsSpeakingText(currentLine?.cn);
  const effectiveSpeaking = isSpeakingSentence || isSpeechActiveOnLine;

  const hintInfo = useMemo(
    () =>
      currentLine
        ? buildDictationHint(currentLine.cn, hintCount)
        : { revealedDisplay: '', revealedCount: 0, totalChars: 0, hasMore: false },
    [currentLine, hintCount]
  );

  const handleSpeakCurrent = useCallback(() => {
    if (!currentLine) return;
    setIsSpeakingSentence(true);
    speakChinese(currentLine.cn, speed, () => {
      setIsSpeakingSentence(false);
    });
  }, [currentLine, speed]);

  const handleSelectSentence = useCallback((nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= lines.length) return;
    stopSpeaking();
    setIsSpeakingSentence(false);
    setSentenceIndex(nextIdx);
    setUserInput('');
    setHintCount(0);
    setGradeResult(null);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  }, [lines.length]);

  const handleCheck = useCallback(() => {
    if (!currentLine || !userInput.trim()) return;
    const result = gradeDictationAnswer(
      currentLine.cn,
      currentLine.pinyin,
      userInput,
      dict
    );
    setGradeResult(result);
    window.setTimeout(() => {
      gradeResultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);

    if (isAdmin) {
      const updated = saveAdminDictationSentenceScore(
        {
          curriculum,
          lessonId,
          textIndex: activeText.index,
          textTitle: `${activeText.titleCn}${activeText.subtitleCn ? ` · ${activeText.subtitleCn}` : ''}`,
          lineId: currentLine.id,
          accuracy: result.accuracy,
          totalSentences: lines.length,
        },
        undefined,
        true
      );
      if (updated) {
        setHistoryRecord(updated);
      }
    }
  }, [
    currentLine,
    userInput,
    dict,
    isAdmin,
    curriculum,
    lessonId,
    activeText.index,
    activeText.titleCn,
    activeText.subtitleCn,
    lines.length,
  ]);

  const handleRetrySentence = useCallback(() => {
    setUserInput('');
    setGradeResult(null);
    setHintCount(0);
    window.setTimeout(() => inputRef.current?.focus(), 30);
  }, []);

  if (!isAdmin || !currentLine) {
    return null;
  }

  const completedCount = historyRecord?.completedSentences ?? 0;
  const progressPercent =
    lines.length > 0 ? Math.round(((sentenceIndex + 1) / lines.length) * 100) : 0;

  return (
    <div
      data-testid="dictation-pro-panel"
      className={`flex flex-col gap-2.5 rounded-2xl border-2 border-emerald-500/35 dark:border-emerald-500/40 bg-white/95 dark:bg-[#0F172A]/90 shadow-sm ${
        isMobileMode ? 'p-3' : 'p-3.5 sm:p-4'
      }`}
    >
      {/* Top Row: Progress & Admin Score History */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300/80 dark:border-amber-700/60 text-amber-800 dark:text-amber-200 text-xs font-extrabold whitespace-nowrap">
            <span aria-hidden="true">✍️</span>
            <span>Chép chính tả Pro</span>
          </span>
          <span
            data-testid="dictation-progress-label"
            className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100 tabular-nums"
          >
            Câu {sentenceIndex + 1}/{lines.length}
          </span>
        </div>

        {/* Admin Saved Score History */}
        <div
          data-testid="dictation-admin-history"
          className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-[11px] font-bold text-emerald-800 dark:text-emerald-200 tabular-nums"
        >
          <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          {historyRecord ? (
            <span>
              Cao nhất: <strong>{historyRecord.bestAccuracy}%</strong> · Đã chép{' '}
              <strong>
                {completedCount}/{lines.length}
              </strong>
            </span>
          ) : (
            <span>Chưa có điểm bài này · Tự động lưu Admin</span>
          )}
        </div>
      </div>

      {/* Slim Sentence Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#559E2D] to-[#8CC63F] transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Audio Control Deck: Play/Repeat Sentence + Speed 0.75x/1.0x/1.2x + Optional Full MP3 */}
      <div
        data-voice-aura={effectiveSpeaking ? 'true' : 'false'}
        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAFDF8] dark:bg-slate-900/70 border border-emerald-200/70 dark:border-slate-700/80 px-3 py-2.5 transition-all ${
          effectiveSpeaking ? 'voice-aura-active' : ''
        }`}
      >
        <div className="flex items-center flex-wrap gap-2">
          <button
            type="button"
            data-testid="dictation-play-sentence-btn"
            onClick={handleSpeakCurrent}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
              effectiveSpeaking
                ? 'bg-[#2E7D32] text-white border-[#2E7D32]'
                : 'bg-[#559E2D] hover:bg-[#3F7D20] text-white border-[#559E2D]'
            }`}
          >
            {effectiveSpeaking ? (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <VoiceWaveBars tone="white" />
              </>
            ) : (
              <Repeat className="w-3.5 h-3.5" />
            )}
            <span>{effectiveSpeaking ? 'Đang đọc...' : 'Lặp câu'}</span>
          </button>

          {/* Speed Segmented Buttons */}
          <div
            role="group"
            aria-label="Tốc độ đọc câu chép chính tả"
            className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5"
          >
            {SPEED_OPTIONS.map((rate) => {
              const active = speed === rate;
              return (
                <button
                  key={rate}
                  type="button"
                  data-testid={`dictation-speed-${rate}`}
                  aria-pressed={active}
                  onClick={() => setSpeed(rate)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-extrabold tabular-nums transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#559E2D] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {rate === 0.75 ? '0.75x' : `${rate.toFixed(1)}x`}
                </button>
              );
            })}
          </div>

          {currentLine.speaker && (
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-1 rounded-lg">
              Nhân vật: <strong className="font-cn">{currentLine.speaker}</strong>
            </span>
          )}
        </div>

        {/* Original Full-Passage MP3 Option */}
        {resolvedAudioUrl && (
          <button
            type="button"
            data-testid="dictation-full-mp3-btn"
            onClick={onToggleFullAudio}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
              isPlayingFullAudio
                ? 'bg-amber-500 text-white border-amber-500'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
            }`}
            title="Phát/Tạm dừng file MP3 gốc của toàn bộ bài khóa"
          >
            {isPlayingFullAudio ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <Headphones className="w-3.5 h-3.5" />
            <span>{isPlayingFullAudio ? 'Dừng MP3 gốc' : 'MP3 bài gốc'}</span>
          </button>
        )}
      </div>

      {/* Progressive Hint Display (when triggered) */}
      {hintCount > 0 && (
        <div
          data-testid="dictation-hint-box"
          className="rounded-xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-300/70 dark:border-amber-700/60 px-3.5 py-2.5 flex items-center justify-between gap-3 flex-wrap"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="font-cn text-lg sm:text-xl font-bold tracking-wider text-amber-950 dark:text-amber-100 break-all">
              {hintInfo.revealedDisplay}
            </span>
          </div>
          <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 tabular-nums shrink-0">
            Gợi ý {hintInfo.revealedCount}/{hintInfo.totalChars} chữ
          </span>
        </div>
      )}

      {/* Input & Action Row */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleCheck();
        }}
        className="flex flex-col gap-2"
      >
        <label htmlFor="dictation-pro-input" className="sr-only">
          Nhập chữ Hán hoặc Pinyin bạn nghe được
        </label>
        <input
          id="dictation-pro-input"
          ref={inputRef}
          data-testid="dictation-input"
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder="Gõ Chữ Hán (VD: 周末你有什么打算) hoặc Pinyin không dấu (zhoumo ni you shenme dasuan)..."
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#559E2D] dark:focus:border-emerald-400 transition-colors"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center flex-wrap gap-2">
            <button
              type="submit"
              data-testid="dictation-check-btn"
              disabled={!userInput.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#559E2D] hover:bg-[#3F7D20] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Kiểm tra</span>
            </button>

            <button
              type="button"
              data-testid="dictation-hint-btn"
              disabled={!hintInfo.hasMore}
              onClick={() => setHintCount((prev) => prev + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/50 disabled:opacity-45 disabled:cursor-not-allowed text-amber-900 dark:text-amber-200 text-xs font-extrabold transition-colors cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Gợi ý 1 chữ</span>
            </button>

            {(userInput || gradeResult || hintCount > 0) && (
              <button
                type="button"
                data-testid="dictation-reset-btn"
                onClick={handleRetrySentence}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Làm lại</span>
              </button>
            )}
          </div>

          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Hỗ trợ cả <strong>Chữ Hán</strong> & <strong>Pinyin</strong> · Nhấn{' '}
            <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-[10px] font-bold">
              Enter
            </kbd>
          </span>
        </div>
      </form>

      {/* Grading Diff Output */}
      {gradeResult && (
        <div
          ref={gradeResultRef}
          data-testid="dictation-grade-result"
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/85 dark:bg-slate-900/80 p-3 flex flex-col gap-2.5"
        >
          {/* Score & Accessible Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                data-testid="dictation-accuracy-badge"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs sm:text-sm font-extrabold tabular-nums border ${
                  gradeResult.accuracy >= 90
                    ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700'
                    : gradeResult.accuracy >= 60
                      ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700'
                      : 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-700'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Chính xác: {gradeResult.accuracy}%</span>
              </span>
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                {gradeResult.mode === 'hanzi' ? 'Chấm Chữ Hán' : 'Chấm Pinyin'} (
                {gradeResult.correctCount}/{gradeResult.targetCount})
              </span>
            </div>

            {/* Dual-Coded Legend (Glyph + Text + Color) */}
            <div className="flex items-center flex-wrap gap-2 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                <span>✓</span> Đúng ({gradeResult.correctCount})
              </span>
              <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300">
                <span>✕</span> Sai ({gradeResult.wrongCount})
              </span>
              <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                <span>＋</span> Thiếu ({gradeResult.missingCount})
              </span>
            </div>
          </div>

          {/* Character/Syllable Diff Tokens */}
          <div
            data-testid="dictation-diff-tokens"
            className="flex flex-wrap items-end gap-1.5 py-1"
          >
            {gradeResult.tokens.map((tok, i) => {
              if (tok.status === 'correct') {
                return (
                  <span
                    key={`ok-${i}`}
                    data-diff-status="correct"
                    className={`${
                      gradeResult.mode === 'hanzi' ? 'font-cn text-lg' : 'text-sm'
                    } inline-flex items-center px-1.5 py-0.5 rounded-lg bg-emerald-100/90 dark:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100 font-bold`}
                  >
                    {tok.text}
                  </span>
                );
              }
              if (tok.status === 'wrong') {
                return (
                  <span
                    key={`wrong-${i}`}
                    data-diff-status="wrong"
                    title={tok.expected ? `Đáp án đúng: ${tok.expected}` : 'Từ thừa/sai'}
                    className="inline-flex flex-col items-center px-1.5 py-0.5 rounded-lg bg-rose-100/90 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-700"
                  >
                    <span
                      className={`${
                        gradeResult.mode === 'hanzi' ? 'font-cn text-lg' : 'text-sm'
                      } text-rose-700 dark:text-rose-300 font-bold line-through decoration-2 leading-tight`}
                    >
                      {tok.text}
                    </span>
                    {tok.expected && (
                      <span
                        className={`${
                          gradeResult.mode === 'hanzi' ? 'font-cn text-xs' : 'text-[10px]'
                        } text-emerald-700 dark:text-emerald-300 font-extrabold leading-tight`}
                      >
                        → {tok.expected}
                      </span>
                    )}
                  </span>
                );
              }
              return (
                <span
                  key={`miss-${i}`}
                  data-diff-status="missing"
                  title="Chữ bị thiếu"
                  className={`${
                    gradeResult.mode === 'hanzi' ? 'font-cn text-lg' : 'text-sm'
                  } inline-flex items-center px-1.5 py-0.5 rounded-lg bg-amber-100/95 dark:bg-amber-950/70 border border-dashed border-amber-400 dark:border-amber-600 text-amber-900 dark:text-amber-200 font-bold`}
                >
                  ＋{tok.text}
                </span>
              );
            })}
          </div>

          {/* Original Answer Reference Card */}
          <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-700/80 flex flex-col gap-0.5">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Đáp án gốc
            </span>
            <p className="font-cn text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
              {currentLine.cn}
            </p>
            {currentLine.pinyin && (
              <p className="text-xs sm:text-sm font-semibold">
                <TonePinyin pinyin={currentLine.pinyin} colored={true} />
              </p>
            )}
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 italic">
              {currentLine.vn}
            </p>
          </div>
        </div>
      )}

      {/* Sentence Navigation Footer */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          data-testid="dictation-prev-sentence-btn"
          disabled={sentenceIndex <= 0}
          onClick={() => handleSelectSentence(sentenceIndex - 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Câu trước</span>
        </button>

        {/* Per-sentence pill dots */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
          {lines.map((line, idx) => {
            const savedScore = historyRecord?.sentenceScores?.[line.id];
            const isCurrent = idx === sentenceIndex;
            return (
              <button
                key={line.id}
                type="button"
                onClick={() => handleSelectSentence(idx)}
                title={
                  savedScore !== undefined
                    ? `Câu ${idx + 1} · Điểm cao nhất: ${savedScore}%`
                    : `Chuyển sang Câu ${idx + 1}`
                }
                className={`min-w-[26px] h-6 px-1.5 rounded-lg text-[11px] font-extrabold tabular-nums border transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-[#559E2D] text-white border-[#559E2D]'
                    : savedScore !== undefined
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-testid="dictation-next-sentence-btn"
          disabled={sentenceIndex >= lines.length - 1}
          onClick={() => handleSelectSentence(sentenceIndex + 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>Câu tiếp</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
