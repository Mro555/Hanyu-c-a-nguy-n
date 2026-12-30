import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  EyeOff,
  Headphones,
  RotateCcw,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import {
  DictionaryEntry,
  HskCurriculum,
  LessonData,
  PinyinDisplayMode,
} from '../../types/lesson';
import {
  countHomeworkProgress,
  createEmptyHomeworkResponses,
  GeneratedLessonHomework,
  getHomeworkForLesson,
  getHsk3ListeningPart1Data,
  gradeHomework,
  HomeworkChoiceKey,
  HomeworkGradeResult,
  HomeworkLessonProgress,
  HomeworkResponses,
  SbtPart1QuestionNum,
} from '../../data/homework';
import { CURRICULUM_META } from '../../utils/curriculum';
import {
  AiListeningController,
  AiListeningSpeed,
  AiPlaybackState,
  INITIAL_AI_PLAYBACK_STATE,
  isAiSpeechAvailable,
} from '../../utils/aiListeningPlayer';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';
import { AiListeningPlayerBar } from './AiListeningPlayerBar';
import { HomeworkAudioPlayer, SbtAudioStatus } from './HomeworkAudioPlayer';
import { VoiceWaveBars } from '../shared/VoiceWaveBars';
import { Hsk4WorkbookHomeworkView } from './Hsk4WorkbookHomeworkView';
import { SbtListeningPart1Section } from './SbtListeningPart1Section';
import SbtMockHomeworkView from './SbtMockHomeworkView';

interface HomeworkSlideProps {
  curriculum?: HskCurriculum;
  lesson: LessonData;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  showTranslation: boolean;
  savedProgress?: HomeworkLessonProgress | null;
  onSaveProgress: (lessonId: number, grade: HomeworkGradeResult) => void;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
  isMobileMode?: boolean;
}

type HomeworkTab = 'listening' | 'reading';

export function HomeworkSlide(props: HomeworkSlideProps) {
  const activeCurriculum: HskCurriculum =
    props.curriculum ?? props.lesson.curriculum ?? 'hsk3';

  const homework = useMemo(
    () => getHomeworkForLesson(props.lesson, activeCurriculum),
    [props.lesson, activeCurriculum]
  );

  if (homework.kind === 'sbt_mock') {
    return (
      <SbtMockHomeworkView
        lesson={props.lesson}
        homework={homework}
        isMobileMode={Boolean(props.isMobileMode)}
        savedProgress={props.savedProgress}
        onSaveResult={props.onSaveProgress}
      />
    );
  }

  if (homework.kind === 'hsk4_workbook') {
    return (
      <Hsk4WorkbookHomeworkView
        lesson={props.lesson}
        homework={homework}
        isMobileMode={Boolean(props.isMobileMode)}
        savedProgress={props.savedProgress}
        onSaveResult={props.onSaveProgress}
      />
    );
  }

  const isEmptyPlaceholder =
    !props.lesson.isFullContent &&
    props.lesson.vocabulary.length === 0 &&
    props.lesson.texts.length === 0;

  if (isEmptyPlaceholder) {
    const meta = CURRICULUM_META[activeCurriculum];
    return (
      <div
        data-testid="homework-slide"
        className="w-full h-full flex flex-col overflow-hidden bg-white dark:bg-[#141C24]"
      >
        <div
          data-no-slide-scale="true"
          className={`shrink-0 border-b border-slate-200/90 dark:border-slate-700/80 bg-[#FAFDF9] dark:bg-[#18212C] ${
            props.isMobileMode ? 'px-3 pt-2.5 pb-2 pr-14' : 'px-5 pt-2.5 pb-2 pr-16'
          }`}
        >
          <div className="flex items-baseline gap-2 flex-wrap">
            <h2 className="font-kaiti text-lg sm:text-xl font-black text-[#D32F2F] dark:text-[#F87171] leading-tight">
              课后作业
            </h2>
            <span className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100">
              Bài tập về nhà · {meta.shortLabel} Bài {props.lesson.id}
            </span>
            <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400">
              · {props.lesson.titleVn}
            </span>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto slide-scroll px-5 py-4 flex flex-col gap-4">
          <HomeworkAudioPlayer
            lessonId={props.lesson.id}
            primaryUrl={homework.audioPrimaryUrl}
            fallbackUrl={homework.audioFallbackUrl}
            isMobileMode={Boolean(props.isMobileMode)}
          />

          <div
            data-testid="homework-placeholder-notice"
            className="flex-1 flex items-center justify-center"
          >
            <div className="max-w-lg w-full rounded-2xl border border-[#8CC63F]/60 bg-[#FAFDF9] dark:bg-[#18242C] p-6 text-center space-y-2.5">
              <div className="w-10 h-10 mx-auto rounded-full bg-[#E8F5E9] dark:bg-[#1A3327] flex items-center justify-center text-[#2E7D32] dark:text-[#86EFAC]">
                <Clock className="w-5 h-5" />
              </div>
              <p className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-slate-100">
                Nội dung bài tập về nhà đang được cập nhật...
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Hệ thống bài tập 3 kỹ năng (Nghe · Đọc · Viết) cho {meta.fullTitleVn} · Bài {props.lesson.id} ({props.lesson.titleCn}) sẽ sớm được nạp đầy đủ.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <GeneratedHomeworkSlideBody {...props} homework={homework} />;
}

interface GeneratedHomeworkSlideBodyProps extends HomeworkSlideProps {
  homework: GeneratedLessonHomework;
}

function GeneratedHomeworkSlideBody({
  lesson,
  homework,
  dict,
  vocabSet,
  pinyinMode,
  showTranslation,
  savedProgress = null,
  onSaveProgress,
  onWordClick,
  isMobileMode = false,
}: GeneratedHomeworkSlideBodyProps) {
  const [activeTab, setActiveTab] = useState<HomeworkTab>('listening');
  const [responses, setResponses] = useState<HomeworkResponses>(() =>
    createEmptyHomeworkResponses()
  );
  const [selectedBlankId, setSelectedBlankId] = useState<string | null>(
    homework.readingWriting.fillBlanks[0]?.id ?? null
  );
  const [submitted, setSubmitted] = useState(false);
  const [showScripts, setShowScripts] = useState(false);
  const [audioStatus, setAudioStatus] = useState<SbtAudioStatus>('loading');
  const [aiSpeed, setAiSpeed] = useState<AiListeningSpeed>(1.0);
  const [aiPlayback, setAiPlayback] = useState<AiPlaybackState>(
    INITIAL_AI_PLAYBACK_STATE
  );

  const isAiMode = homework.audioMode === 'ai';
  const aiControllerRef = useRef<AiListeningController | null>(null);
  const aiSpeechSupported = useMemo(() => isAiSpeechAvailable(), []);

  useEffect(() => {
    if (!isAiMode) return;
    const controller = new AiListeningController((next) => setAiPlayback(next));
    aiControllerRef.current = controller;
    return () => {
      controller.destroy();
      aiControllerRef.current = null;
    };
  }, [isAiMode]);

  useEffect(() => {
    aiControllerRef.current?.setRate(aiSpeed);
  }, [aiSpeed]);

  useEffect(() => {
    if (activeTab !== 'listening') {
      aiControllerRef.current?.stop();
    }
  }, [activeTab]);

  // Reset active session state whenever lesson changes
  useEffect(() => {
    aiControllerRef.current?.stop();
    setResponses(createEmptyHomeworkResponses());
    setSelectedBlankId(homework.readingWriting.fillBlanks[0]?.id ?? null);
    setSubmitted(false);
    setShowScripts(false);
    setActiveTab('listening');
  }, [lesson.id, homework]);

  const generatedAiQueue = useMemo(() => {
    const tfItems = homework.listening.trueFalse.map((q) => ({
      id: q.id,
      audioScriptCn: q.audioScriptCn || q.statementCn,
    }));
    const mcqItems = homework.listening.mcq.map((q) => ({
      id: q.id,
      script: q.script,
      questionAudio: q.questionAudio ?? q.questionCn,
      audioScriptCn: q.audioScriptCn,
    }));
    return [...tfItems, ...mcqItems];
  }, [homework.listening]);

  const progress = useMemo(
    () => countHomeworkProgress(homework, responses),
    [homework, responses]
  );

  const gradeResult = useMemo(
    () => (submitted ? gradeHomework(homework, responses) : null),
    [submitted, homework, responses]
  );

  const usedFillWords = useMemo(
    () => new Set(Object.values(responses.fillBlank).filter(Boolean)),
    [responses.fillBlank]
  );

  const hsk3Part1Data = useMemo(
    () =>
      !isAiMode && homework.curriculum !== 'hsk4'
        ? getHsk3ListeningPart1Data(lesson.id)
        : null,
    [isAiMode, homework.curriculum, lesson.id]
  );

  const handleSetSbtPart1 = (
    num: SbtPart1QuestionNum,
    key: HomeworkChoiceKey
  ) => {
    setResponses((prev) => ({
      ...prev,
      sbtListening: { ...prev.sbtListening, [num]: key },
    }));
    if (submitted) setSubmitted(false);
  };

  const handleSetTrueFalse = (qId: string, value: boolean) => {
    setResponses((prev) => ({
      ...prev,
      trueFalse: { ...prev.trueFalse, [qId]: value },
    }));
    if (submitted) setSubmitted(false);
  };

  const handleSetListeningMcq = (qId: string, key: HomeworkChoiceKey) => {
    setResponses((prev) => ({
      ...prev,
      listeningMcq: { ...prev.listeningMcq, [qId]: key },
    }));
    if (submitted) setSubmitted(false);
  };

  const handlePickWordBank = (word: string) => {
    const blanks = homework.readingWriting.fillBlanks;
    const targetId =
      selectedBlankId ??
      blanks.find((b) => !responses.fillBlank[b.id])?.id ??
      blanks[0]?.id;
    if (!targetId) return;

    const nextFill = { ...responses.fillBlank, [targetId]: word };
    setResponses((prev) => ({ ...prev, fillBlank: nextFill }));
    if (submitted) setSubmitted(false);

    const nextEmpty = blanks.find((b) => b.id !== targetId && !nextFill[b.id]);
    if (nextEmpty) setSelectedBlankId(nextEmpty.id);
  };

  const handleClearBlank = (qId: string) => {
    setSelectedBlankId(qId);
    if (!responses.fillBlank[qId]) return;
    setResponses((prev) => {
      const next = { ...prev.fillBlank };
      delete next[qId];
      return { ...prev, fillBlank: next };
    });
    if (submitted) setSubmitted(false);
  };

  const handleToggleReorderToken = (qId: string, tokenIndex: number) => {
    setResponses((prev) => {
      const current = prev.reorder[qId] ?? [];
      const exists = current.includes(tokenIndex);
      const nextList = exists
        ? current.filter((idx) => idx !== tokenIndex)
        : [...current, tokenIndex];
      return {
        ...prev,
        reorder: { ...prev.reorder, [qId]: nextList },
      };
    });
    if (submitted) setSubmitted(false);
  };

  const handleResetReorderItem = (qId: string) => {
    setResponses((prev) => ({
      ...prev,
      reorder: { ...prev.reorder, [qId]: [] },
    }));
    if (submitted) setSubmitted(false);
  };

  const handleSetGrammarMcq = (qId: string, key: HomeworkChoiceKey) => {
    setResponses((prev) => ({
      ...prev,
      grammarMcq: { ...prev.grammarMcq, [qId]: key },
    }));
    if (submitted) setSubmitted(false);
  };

  const handleSubmit = () => {
    const result = gradeHomework(homework, responses);
    setSubmitted(true);
    onSaveProgress(lesson.id, result);
  };

  const handleResetAll = () => {
    setResponses(createEmptyHomeworkResponses());
    setSelectedBlankId(homework.readingWriting.fillBlanks[0]?.id ?? null);
    setSubmitted(false);
  };

  return (
    <div
      data-testid="homework-slide"
      className="w-full h-full flex flex-col overflow-hidden bg-white dark:bg-[#141C24]"
    >
      {/* Top Header Strip (pr-14 clears top-right Nhất Tâm badge) */}
      <div
        data-no-slide-scale="true"
        className={`shrink-0 border-b border-slate-200/90 dark:border-slate-700/80 bg-[#FAFDF9] dark:bg-[#18212C] ${
          isMobileMode ? 'px-3 pt-2.5 pb-2 pr-14' : 'px-5 pt-2.5 pb-2 pr-16'
        }`}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2 flex-wrap">
              <h2 className="font-kaiti text-lg sm:text-xl font-black text-[#D32F2F] dark:text-[#F87171] leading-tight">
                课后作业
              </h2>
              <span className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100">
                Bài tập về nhà · Bài {lesson.id}
              </span>
              <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400">
                · {lesson.titleVn}
              </span>
            </div>
          </div>

          {savedProgress && (
            <div
              data-testid="homework-saved-badge"
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#2E7D32] dark:text-[#86EFAC] tabular-nums whitespace-nowrap shrink-0 mr-1"
            >
              <Award className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FCD34D] shrink-0" />
              <span>
                Đã làm · Cao nhất {savedProgress.bestCorrect}/{savedProgress.total} (
                {savedProgress.bestPercentage}%)
              </span>
            </div>
          )}
        </div>

        {/* 2-Tab Segmented Switcher */}
        <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
          <div
            role="tablist"
            aria-label="Chọn phần bài tập về nhà"
            className={`${
              isMobileMode
                ? 'grid grid-cols-2 w-full'
                : 'grid grid-cols-2 w-full sm:w-auto sm:inline-flex'
            } items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 gap-0.5`}
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'listening'}
              data-testid="homework-tab-listening"
              onClick={() => setActiveTab('listening')}
              className={`min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'listening'
                  ? 'bg-[#559E2D] text-white shadow-2xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Headphones className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Nghe hiểu SBT</span>
              <span className="tabular-nums opacity-85 shrink-0">
                ({progress.listeningAnswered}/{progress.listeningTotal})
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reading'}
              data-testid="homework-tab-reading"
              onClick={() => setActiveTab('reading')}
              className={`min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'reading'
                  ? 'bg-[#559E2D] text-white shadow-2xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpenCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {isMobileMode ? 'Đọc & Vận dụng' : 'Đọc hiểu & Vận dụng'}
              </span>
              <span className="tabular-nums opacity-85 shrink-0">
                ({progress.readingAnswered}/{progress.readingTotal})
              </span>
            </button>
          </div>

          {activeTab === 'listening' && (
            <button
              type="button"
              aria-pressed={showScripts}
              data-testid="homework-script-toggle"
              onClick={() => setShowScripts((prev) => !prev)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                showScripts
                  ? 'bg-[#FFF8E1] border-[#F59E0B]/60 text-[#B45309] dark:bg-[#2F2513] dark:border-[#FBBF24]/45 dark:text-[#FCD34D]'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-[#559E2D] dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              {showScripts ? (
                <EyeOff className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Eye className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>
                {showScripts ? 'Ẩn lời thoại' : 'Lời thoại tham khảo'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Main Scrollable Exercise Body */}
      <div
        className={`flex-1 min-h-0 overflow-y-auto slide-scroll ${
          isMobileMode ? 'px-3.5 py-3 space-y-3.5' : 'px-5 py-3 space-y-4'
        }`}
      >
        {activeTab === 'listening' ? (
          <>
            {isAiMode ? (
              <AiListeningPlayerBar
                lessonId={lesson.id}
                totalQuestions={generatedAiQueue.length}
                playbackState={aiPlayback}
                speed={aiSpeed}
                showScripts={showScripts || submitted}
                isSpeechSupported={aiSpeechSupported}
                isMobileMode={isMobileMode}
                onPlayAll={() => {
                  aiControllerRef.current?.setRate(aiSpeed);
                  aiControllerRef.current?.playAll(generatedAiQueue);
                }}
                onPause={() => aiControllerRef.current?.pause()}
                onResume={() => aiControllerRef.current?.resume()}
                onStop={() => aiControllerRef.current?.stop()}
                onSpeedChange={setAiSpeed}
                onToggleScripts={() => setShowScripts((prev) => !prev)}
              />
            ) : (
              <>
                {/* SBT HTML5 Audio Player (HSK 3 MP3 mode) */}
                <HomeworkAudioPlayer
                  lessonId={lesson.id}
                  primaryUrl={homework.audioPrimaryUrl}
                  fallbackUrl={homework.audioFallbackUrl}
                  isMobileMode={isMobileMode}
                  onStatusChange={setAudioStatus}
                />

                {audioStatus === 'unavailable' && !showScripts && (
                  <p
                    data-no-slide-scale="true"
                    className="text-xs text-slate-500 dark:text-slate-400"
                  >
                    Gợi ý: Bạn có thể bật <strong>Lời thoại tham khảo</strong> ở góc trên để luyện làm câu hỏi Nghe hiểu ngay khi chưa tải file audio SBT.
                  </p>
                )}
              </>
            )}

            {/* HSK 3 SBT Part I: Câu 1–3 (4 thẻ minh họa A / B / C / D) for Lessons 16–18 */}
            {hsk3Part1Data && (
              <SbtListeningPart1Section
                lessonId={lesson.id}
                part1Data={hsk3Part1Data}
                sbtListening={responses.sbtListening}
                submitted={submitted}
                grade={gradeResult}
                isMobileMode={isMobileMode}
                onSelect={handleSetSbtPart1}
              />
            )}

            {/* Part 1A: True / False */}
            <section aria-label="Phần 1: Nghe và phán đoán Đúng hoặc Sai" className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#2E7D32] dark:text-[#86EFAC]">
                  Phần 1 · Phán đoán Đúng / Sai (判断对错)
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {homework.listening.trueFalse.length} câu
                </span>
              </div>

              <div className="space-y-2">
                {homework.listening.trueFalse.map((q, idx) => {
                  const picked = responses.trueFalse[q.id];
                  const res = gradeResult?.itemResults[q.id];
                  const isCorrect = submitted && res?.correct;
                  const isWrong = submitted && !res?.correct;

                  return (
                    <div
                      key={q.id}
                      data-testid={`hw-tf-${idx}`}
                      className={`rounded-xl border p-3 transition-colors ${
                        isCorrect
                          ? 'bg-[#E8F5E9] border-[#559E2D] dark:bg-[#173527] dark:border-[#4ADE80]/60'
                          : isWrong
                            ? 'bg-red-50 border-[#D32F2F] dark:bg-[#351B22] dark:border-[#F87171]/60'
                            : 'bg-white border-slate-200/90 dark:bg-[#1E293B] dark:border-slate-700/80'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 flex-wrap sm:flex-nowrap">
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <span
                            data-no-slide-scale="true"
                            className="mt-0.5 shrink-0 w-6 h-6 rounded-full bg-[#559E2D] text-white text-xs font-bold flex items-center justify-center tabular-nums"
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <InteractiveChineseText
                              text={q.statementCn}
                              dict={dict}
                              vocabSet={vocabSet}
                              pinyinMode={pinyinMode}
                              textSizeClass="text-sm sm:text-base font-semibold"
                              onWordClick={onWordClick}
                            />
                            {showTranslation && (
                              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                                {q.statementVn}
                              </p>
                            )}
                            {(showScripts || submitted) && q.audioScriptCn && (
                              <p className="mt-1.5 text-xs italic text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/80 rounded-lg px-2.5 py-1.5 border border-slate-200/70 dark:border-slate-700">
                                <span className="font-bold not-italic text-[#0277BD] dark:text-[#7DD3FC]">
                                  Lời thoại:{' '}
                                </span>
                                <span className="font-cn">{q.audioScriptCn}</span>
                              </p>
                            )}
                          </div>
                        </div>

                        {/* True / False Buttons (+ AI Speak button in AI mode) */}
                        <div
                          data-no-slide-scale="true"
                          className="flex items-center gap-1.5 shrink-0 self-end sm:self-start"
                        >
                          {isAiMode && (() => {
                            const isAiQPlaying =
                              aiPlayback.status === 'playing' &&
                              aiPlayback.activeQuestionId === q.id;
                            return (
                              <button
                                type="button"
                                disabled={!aiSpeechSupported}
                                aria-label={`Nghe câu ${idx + 1}`}
                                data-voice-aura={isAiQPlaying ? 'true' : 'false'}
                                onClick={() => {
                                  const item = generatedAiQueue[idx];
                                  if (!item) return;
                                  aiControllerRef.current?.setRate(aiSpeed);
                                  aiControllerRef.current?.playSingleQuestion(idx, item);
                                }}
                                className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                  isAiQPlaying
                                    ? 'voice-aura-active bg-[#2E7D32] border-[#1B5E20] text-white'
                                    : 'bg-[#F3FAF0] dark:bg-[#173024] border-[#8CC63F]/70 dark:border-[#4ADE80]/40 text-[#1B5E20] dark:text-[#86EFAC] hover:bg-[#559E2D] hover:text-white'
                                }`}
                              >
                                <Volume2 className="w-3.5 h-3.5 shrink-0" />
                                {isAiQPlaying && <VoiceWaveBars tone="white" />}
                                <span>Nghe</span>
                              </button>
                            );
                          })()}
                          {(() => {
                            const trueCorrect = submitted && q.isTrue === true;
                            const trueWrong = submitted && picked === true && q.isTrue !== true;
                            const falseCorrect = submitted && q.isTrue === false;
                            const falseWrong = submitted && picked === false && q.isTrue !== false;
                            return (
                              <>
                                <button
                                  type="button"
                                  aria-pressed={picked === true}
                                  aria-label={`Câu ${idx + 1}: Đúng`}
                                  data-testid={`hw-tf-${idx}-true`}
                                  onClick={() => handleSetTrueFalse(q.id, true)}
                                  className={`inline-flex items-center gap-1 min-h-[36px] px-3 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                    trueCorrect
                                      ? 'answer-opt-correct'
                                      : trueWrong
                                        ? 'answer-opt-wrong'
                                        : picked === true
                                          ? 'bg-[#FFF8E1] dark:bg-[#2F2513] border-[#F59E0B] text-amber-900 dark:text-amber-200'
                                          : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
                                  }`}
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Đúng</span>
                                </button>

                                <button
                                  type="button"
                                  aria-pressed={picked === false}
                                  aria-label={`Câu ${idx + 1}: Sai`}
                                  data-testid={`hw-tf-${idx}-false`}
                                  onClick={() => handleSetTrueFalse(q.id, false)}
                                  className={`inline-flex items-center gap-1 min-h-[36px] px-3 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                    falseCorrect
                                      ? 'answer-opt-correct'
                                      : falseWrong
                                        ? 'answer-opt-wrong'
                                        : picked === false
                                          ? 'bg-[#FFF8E1] dark:bg-[#2F2513] border-[#F59E0B] text-amber-900 dark:text-amber-200'
                                          : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-[#559E2D]'
                                  }`}
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>Sai</span>
                                </button>
                              </>
                            );
                          })()}
                        </div>
                      </div>

                      {submitted && (
                        <div
                          data-no-slide-scale="true"
                          className={`mt-2 pt-2 border-t text-xs flex items-start gap-1.5 ${
                            isCorrect
                              ? 'border-[#8CC63F]/40 text-[#2E7D32] dark:text-[#86EFAC]'
                              : 'border-red-200 dark:border-red-900/60 text-[#C62828] dark:text-[#FCA5A5]'
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          )}
                          <span>
                            <strong>
                              {isCorrect
                                ? 'Chính xác'
                                : `Chưa đúng (Đáp án: ${q.isTrue ? '✓ Đúng' : '✗ Sai'})`}
                              :
                            </strong>{' '}
                            {q.explanationVn}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Part 1B: Listening MCQ (A/B/C/D) */}
            <section aria-label="Phần 2: Trắc nghiệm Nghe hiểu" className="space-y-2.5 pb-2">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#2E7D32] dark:text-[#86EFAC]">
                  Phần 2 · Trắc nghiệm Nghe hiểu (听力选择 A / B / C / D)
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {homework.listening.mcq.length} câu
                </span>
              </div>

              <div className="space-y-2.5">
                {homework.listening.mcq.map((q, idx) => {
                  const picked = responses.listeningMcq[q.id];
                  const res = gradeResult?.itemResults[q.id];
                  const isCorrect = submitted && res?.correct;
                  const isWrong = submitted && !res?.correct;

                  return (
                    <div
                      key={q.id}
                      data-testid={`hw-lmcq-${idx}`}
                      className={`rounded-xl border p-3 transition-colors ${
                        isCorrect
                          ? 'bg-[#E8F5E9] border-[#559E2D] dark:bg-[#173527] dark:border-[#4ADE80]/60'
                          : isWrong
                            ? 'bg-red-50 border-[#D32F2F] dark:bg-[#351B22] dark:border-[#F87171]/60'
                            : 'bg-white border-slate-200/90 dark:bg-[#1E293B] dark:border-slate-700/80'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 mb-2">
                        <span
                          data-no-slide-scale="true"
                          className="mt-0.5 shrink-0 w-6 h-6 rounded-full bg-[#0277BD] text-white text-xs font-bold flex items-center justify-center tabular-nums"
                        >
                          {homework.listening.trueFalse.length + idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <InteractiveChineseText
                            text={q.questionCn}
                            dict={dict}
                            vocabSet={vocabSet}
                            pinyinMode={pinyinMode}
                            textSizeClass="text-sm sm:text-base font-bold"
                            onWordClick={onWordClick}
                          />
                          {showTranslation && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                              {q.questionVn}
                            </p>
                          )}
                          {(showScripts || submitted) && q.audioScriptCn && (
                            <p className="mt-1.5 text-xs italic text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/80 rounded-lg px-2.5 py-1.5 border border-slate-200/70 dark:border-slate-700">
                              <span className="font-bold not-italic text-[#0277BD] dark:text-[#7DD3FC]">
                                Lời thoại:{' '}
                              </span>
                              <span className="font-cn">{q.audioScriptCn}</span>
                            </p>
                          )}
                        </div>
                        {isAiMode && (() => {
                          const isAiQPlaying =
                            aiPlayback.status === 'playing' &&
                            aiPlayback.activeQuestionId === q.id;
                          return (
                            <button
                              type="button"
                              disabled={!aiSpeechSupported}
                              data-no-slide-scale="true"
                              aria-label={`Nghe câu ${homework.listening.trueFalse.length + idx + 1}`}
                              data-voice-aura={isAiQPlaying ? 'true' : 'false'}
                              onClick={() => {
                                const qIdx = homework.listening.trueFalse.length + idx;
                                const item = generatedAiQueue[qIdx];
                                if (!item) return;
                                aiControllerRef.current?.setRate(aiSpeed);
                                aiControllerRef.current?.playSingleQuestion(qIdx, item);
                              }}
                              className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                isAiQPlaying
                                  ? 'voice-aura-active bg-[#2E7D32] border-[#1B5E20] text-white'
                                  : 'bg-[#F3FAF0] dark:bg-[#173024] border-[#8CC63F]/70 dark:border-[#4ADE80]/40 text-[#1B5E20] dark:text-[#86EFAC] hover:bg-[#559E2D] hover:text-white'
                              }`}
                            >
                              <Volume2 className="w-3.5 h-3.5 shrink-0" />
                              {isAiQPlaying && <VoiceWaveBars tone="white" />}
                              <span>Nghe câu này</span>
                            </button>
                          );
                        })()}
                      </div>

                      <div
                        className={`grid gap-2 ${
                          isMobileMode ? 'grid-cols-1' : 'grid-cols-2'
                        }`}
                      >
                        {q.options.map((opt) => {
                          const isSelected = picked === opt.key;
                          const isOptCorrect = submitted && opt.key === q.correctKey;
                          const isOptWrongPick =
                            submitted && isSelected && opt.key !== q.correctKey;

                          return (
                            <button
                              key={opt.key}
                              type="button"
                              aria-pressed={isSelected}
                              data-testid={`hw-lmcq-${idx}-${opt.key}`}
                              onClick={() => handleSetListeningMcq(q.id, opt.key)}
                              className={`text-left rounded-lg border px-3 py-2 transition-colors cursor-pointer flex items-start gap-2 ${
                                isOptCorrect
                                  ? 'answer-opt-correct'
                                  : isOptWrongPick
                                    ? 'answer-opt-wrong'
                                    : isSelected
                                      ? 'bg-[#FFF8E1] border-[#F59E0B] text-slate-900 dark:bg-[#2F2513] dark:border-[#FBBF24] dark:text-slate-100'
                                      : 'bg-slate-50/70 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#559E2D]'
                              }`}
                            >
                              <span
                                data-no-slide-scale="true"
                                className={`shrink-0 w-5 h-5 rounded-md text-xs font-extrabold flex items-center justify-center mt-0.5 ${
                                  isOptCorrect
                                    ? 'answer-opt-correct-badge'
                                    : isOptWrongPick
                                      ? 'answer-opt-wrong-badge'
                                      : isSelected
                                        ? 'bg-[#D97706] text-white'
                                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600'
                                }`}
                              >
                                {opt.key}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="font-cn text-sm font-bold leading-snug">
                                  {opt.cn}
                                </p>
                                {showTranslation && opt.vn && (
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                    {opt.vn}
                                  </p>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {submitted && (
                        <div
                          data-no-slide-scale="true"
                          className={`mt-2 pt-2 border-t text-xs flex items-start gap-1.5 ${
                            isCorrect
                              ? 'border-[#8CC63F]/40 text-[#2E7D32] dark:text-[#86EFAC]'
                              : 'border-red-200 dark:border-red-900/60 text-[#C62828] dark:text-[#FCA5A5]'
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          )}
                          <span>
                            <strong>
                              {isCorrect
                                ? 'Chính xác'
                                : `Chưa đúng (Đáp án chuẩn: ${q.correctKey})`}
                              :
                            </strong>{' '}
                            {q.explanationVn}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        ) : (
          <>
            {/* Part 2A: Fill in the blank from Lesson Word Bank */}
            <section aria-label="Dạng 1: Điền từ mới thích hợp vào chỗ trống" className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#2E7D32] dark:text-[#86EFAC]">
                  Dạng 1 · Điền từ mới vào chỗ trống (选词填空)
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {homework.readingWriting.fillBlanks.length} câu
                </span>
              </div>

              {/* Word Bank */}
              <div className="rounded-xl bg-[#E1F5FE] dark:bg-[#162A3A] border border-[#81D4FA] dark:border-[#38BDF8]/30 px-3.5 py-2.5">
                <p
                  data-no-slide-scale="true"
                  className="text-[11px] font-bold text-[#01579B] dark:text-[#7DD3FC] mb-2"
                >
                  Ngân hàng từ của bài (chọn ô trống rồi bấm vào từ để điền):
                </p>
                <div className="flex flex-wrap gap-2">
                  {homework.readingWriting.fillBlankWordBank.map((word) => {
                    const isUsed = usedFillWords.has(word);
                    return (
                      <button
                        key={word}
                        type="button"
                        data-testid={`hw-wordbank-${word}`}
                        onClick={() => handlePickWordBank(word)}
                        className={`min-h-[36px] px-3 py-1 rounded-lg font-cn text-sm sm:text-base font-bold border transition-colors cursor-pointer ${
                          isUsed
                            ? 'bg-white/60 dark:bg-slate-900/50 border-slate-300 dark:border-slate-700 text-slate-400 line-through'
                            : 'bg-white dark:bg-slate-800 border-[#4FC3F7] text-slate-900 dark:text-slate-100 hover:bg-[#FFF8E1] hover:border-[#F59E0B]'
                        }`}
                      >
                        {word}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fill Blank Questions */}
              <div className="space-y-2">
                {homework.readingWriting.fillBlanks.map((q, idx) => {
                  const val = responses.fillBlank[q.id] ?? '';
                  const isFocused = selectedBlankId === q.id;
                  const res = gradeResult?.itemResults[q.id];
                  const isCorrect = submitted && res?.correct;
                  const isWrong = submitted && !res?.correct;

                  return (
                    <div
                      key={q.id}
                      data-testid={`hw-fb-${idx}`}
                      className={`rounded-xl border p-3 transition-colors ${
                        isCorrect
                          ? 'bg-[#E8F5E9] border-[#559E2D] dark:bg-[#173527] dark:border-[#4ADE80]/60'
                          : isWrong
                            ? 'bg-red-50 border-[#D32F2F] dark:bg-[#351B22] dark:border-[#F87171]/60'
                            : isFocused
                              ? 'bg-[#F5FBFF] border-[#0288D1] dark:bg-[#18293A] dark:border-[#38BDF8]'
                              : 'bg-white border-slate-200/90 dark:bg-[#1E293B] dark:border-slate-700/80'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          data-no-slide-scale="true"
                          className="mt-1 shrink-0 w-6 h-6 rounded-full bg-[#559E2D] text-white text-xs font-bold flex items-center justify-center tabular-nums"
                        >
                          {idx + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5">
                            {q.before && (
                              <InteractiveChineseText
                                text={q.before}
                                dict={dict}
                                vocabSet={vocabSet}
                                pinyinMode={pinyinMode}
                                textSizeClass="text-sm sm:text-base font-medium"
                                onWordClick={onWordClick}
                              />
                            )}
                            <button
                              type="button"
                              aria-label={`Ô trống điền từ câu ${idx + 1}`}
                              data-testid={`hw-fb-slot-${idx}`}
                              onClick={() => handleClearBlank(q.id)}
                              title={val ? 'Bấm để xóa hoặc chọn lại' : 'Chọn ô trống này'}
                              className={`inline-flex items-center justify-center min-w-[78px] min-h-[34px] px-2.5 py-0.5 rounded-md border-b-2 font-cn text-sm sm:text-base font-extrabold transition-colors cursor-pointer ${
                                isCorrect
                                  ? 'bg-[#DCFCE7] border-[#2E7D32] text-[#166534] dark:bg-[#14532D] dark:text-[#86EFAC]'
                                  : isWrong
                                    ? 'bg-red-100 border-[#D32F2F] text-[#B91C1C] dark:bg-[#4C1D24] dark:text-[#FCA5A5]'
                                    : isFocused
                                      ? 'bg-[#FFF8E1] border-[#F59E0B] text-slate-900 dark:bg-[#3A2D15] dark:text-[#FDE68A]'
                                      : 'bg-slate-100 border-slate-400 text-slate-800 dark:bg-slate-800 dark:text-slate-100'
                              }`}
                            >
                              {val || '______'}
                            </button>
                            {q.after && (
                              <InteractiveChineseText
                                text={q.after}
                                dict={dict}
                                vocabSet={vocabSet}
                                pinyinMode={pinyinMode}
                                textSizeClass="text-sm sm:text-base font-medium"
                                onWordClick={onWordClick}
                              />
                            )}
                          </div>
                          {showTranslation && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                              {q.vn}
                            </p>
                          )}
                          {submitted && (
                            <div
                              data-no-slide-scale="true"
                              className={`mt-2 pt-2 border-t text-xs flex items-start gap-1.5 ${
                                isCorrect
                                  ? 'border-[#8CC63F]/40 text-[#2E7D32] dark:text-[#86EFAC]'
                                  : 'border-red-200 dark:border-red-900/60 text-[#C62828] dark:text-[#FCA5A5]'
                              }`}
                            >
                              {isCorrect ? (
                                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                              ) : (
                                <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                              )}
                              <span>
                                <strong>
                                  {isCorrect
                                    ? 'Chính xác'
                                    : `Đáp án chuẩn: ${q.answer}`}
                                  .
                                </strong>{' '}
                                {q.explanationVn}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Part 2B: Reorder Scrambled Phrases into a Grammatical Sentence */}
            <section aria-label="Dạng 2: Sắp xếp cụm từ thành câu đúng ngữ pháp" className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#2E7D32] dark:text-[#86EFAC]">
                  Dạng 2 · Sắp xếp cụm từ thành câu hoàn chỉnh (连词成句)
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {homework.readingWriting.reorder.length} câu
                </span>
              </div>

              <div className="space-y-2.5">
                {homework.readingWriting.reorder.map((q, idx) => {
                  const selectedIndices = responses.reorder[q.id] ?? [];
                  const res = gradeResult?.itemResults[q.id];
                  const isCorrect = submitted && res?.correct;
                  const isWrong = submitted && !res?.correct;

                  return (
                    <div
                      key={q.id}
                      data-testid={`hw-reorder-${idx}`}
                      className={`rounded-xl border p-3 transition-colors ${
                        isCorrect
                          ? 'bg-[#E8F5E9] border-[#559E2D] dark:bg-[#173527] dark:border-[#4ADE80]/60'
                          : isWrong
                            ? 'bg-red-50 border-[#D32F2F] dark:bg-[#351B22] dark:border-[#F87171]/60'
                            : 'bg-white border-slate-200/90 dark:bg-[#1E293B] dark:border-slate-700/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            data-no-slide-scale="true"
                            className="shrink-0 w-6 h-6 rounded-full bg-[#D97706] text-white text-xs font-bold flex items-center justify-center tabular-nums"
                          >
                            {idx + 1}
                          </span>
                          <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                            Gợi ý nghĩa: <strong>{q.vn}</strong>
                          </p>
                        </div>

                        {selectedIndices.length > 0 && (
                          <button
                            type="button"
                            data-no-slide-scale="true"
                            onClick={() => handleResetReorderItem(q.id)}
                            aria-label={`Xếp lại câu ${idx + 1}`}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-[#D32F2F] dark:text-slate-400 cursor-pointer shrink-0"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Xếp lại</span>
                          </button>
                        )}
                      </div>

                      {/* Assembled Answer Tray */}
                      <div
                        data-testid={`hw-reorder-tray-${idx}`}
                        className="min-h-[44px] rounded-lg border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50/80 dark:bg-slate-900/50 px-2.5 py-1.5 flex flex-wrap items-center gap-1.5 mb-2"
                      >
                        {selectedIndices.length === 0 ? (
                          <span className="text-xs text-slate-400 dark:text-slate-500">
                            Bấm lần lượt các mảnh ghép bên dưới để tạo câu đúng...
                          </span>
                        ) : (
                          selectedIndices.map((tokIdx, orderPos) => (
                            <button
                              key={`${tokIdx}-${orderPos}`}
                              type="button"
                              onClick={() => handleToggleReorderToken(q.id, tokIdx)}
                              aria-label={`Bỏ mảnh ghép ${q.tokens[tokIdx]}`}
                              className="px-2.5 py-1 rounded-lg bg-[#559E2D] text-white font-cn text-sm font-bold hover:bg-[#2E7D32] transition-colors cursor-pointer"
                            >
                              {q.tokens[tokIdx]}
                            </button>
                          ))
                        )}
                      </div>

                      {/* Scrambled Token Bank */}
                      <div className="flex flex-wrap gap-1.5">
                        {q.tokens.map((tok, tokIdx) => {
                          const isPicked = selectedIndices.includes(tokIdx);
                          return (
                            <button
                              key={`${tok}-${tokIdx}`}
                              type="button"
                              disabled={isPicked}
                              data-testid={`hw-reorder-${idx}-tok-${tokIdx}`}
                              onClick={() => handleToggleReorderToken(q.id, tokIdx)}
                              className={`min-h-[34px] px-3 py-1 rounded-lg border font-cn text-sm font-bold transition-colors ${
                                isPicked
                                  ? 'bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-400 opacity-50 cursor-not-allowed'
                                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 hover:border-[#559E2D] hover:bg-[#F7FBF4] cursor-pointer'
                              }`}
                            >
                              {tok}
                            </button>
                          );
                        })}
                      </div>

                      {submitted && (
                        <div
                          data-no-slide-scale="true"
                          className={`mt-2 pt-2 border-t text-xs flex items-start gap-1.5 ${
                            isCorrect
                              ? 'border-[#8CC63F]/40 text-[#2E7D32] dark:text-[#86EFAC]'
                              : 'border-red-200 dark:border-red-900/60 text-[#C62828] dark:text-[#FCA5A5]'
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          )}
                          <span>
                            <strong>
                              {isCorrect
                                ? 'Chính xác'
                                : `Câu chuẩn: ${q.answerCn}`}
                              .
                            </strong>{' '}
                            {q.explanationVn}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Part 2C: Grammar & Structure Usage MCQ */}
            <section aria-label="Dạng 3: Trắc nghiệm Ngữ pháp và Cách dùng" className="space-y-2.5 pb-2">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#2E7D32] dark:text-[#86EFAC]">
                  Dạng 3 · Trắc nghiệm Ngữ pháp &amp; Cách dùng (语法选择)
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {homework.readingWriting.grammarMcq.length} câu
                </span>
              </div>

              <div className="space-y-2.5">
                {homework.readingWriting.grammarMcq.map((q, idx) => {
                  const picked = responses.grammarMcq[q.id];
                  const res = gradeResult?.itemResults[q.id];
                  const isCorrect = submitted && res?.correct;
                  const isWrong = submitted && !res?.correct;

                  return (
                    <div
                      key={q.id}
                      data-testid={`hw-gmcq-${idx}`}
                      className={`rounded-xl border p-3 transition-colors ${
                        isCorrect
                          ? 'bg-[#E8F5E9] border-[#559E2D] dark:bg-[#173527] dark:border-[#4ADE80]/60'
                          : isWrong
                            ? 'bg-red-50 border-[#D32F2F] dark:bg-[#351B22] dark:border-[#F87171]/60'
                            : 'bg-white border-slate-200/90 dark:bg-[#1E293B] dark:border-slate-700/80'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 mb-2">
                        <span
                          data-no-slide-scale="true"
                          className="mt-0.5 shrink-0 w-6 h-6 rounded-full bg-[#0277BD] text-white text-xs font-bold flex items-center justify-center tabular-nums"
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 font-cn leading-snug">
                            {q.promptCn}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {q.promptVn}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`grid gap-2 ${
                          isMobileMode ? 'grid-cols-1' : 'grid-cols-2'
                        }`}
                      >
                        {q.options.map((opt) => {
                          const isSelected = picked === opt.key;
                          const isOptCorrect = submitted && opt.key === q.correctKey;
                          const isOptWrongPick =
                            submitted && isSelected && opt.key !== q.correctKey;

                          return (
                            <button
                              key={opt.key}
                              type="button"
                              aria-pressed={isSelected}
                              data-testid={`hw-gmcq-${idx}-${opt.key}`}
                              onClick={() => handleSetGrammarMcq(q.id, opt.key)}
                              className={`text-left rounded-lg border px-3 py-2 transition-colors cursor-pointer flex items-start gap-2 ${
                                isOptCorrect
                                  ? 'answer-opt-correct'
                                  : isOptWrongPick
                                    ? 'answer-opt-wrong'
                                    : isSelected
                                      ? 'bg-[#FFF8E1] border-[#F59E0B] text-slate-900 dark:bg-[#2F2513] dark:border-[#FBBF24] dark:text-slate-100'
                                      : 'bg-slate-50/70 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#559E2D]'
                              }`}
                            >
                              <span
                                data-no-slide-scale="true"
                                className={`shrink-0 w-5 h-5 rounded-md text-xs font-extrabold flex items-center justify-center mt-0.5 ${
                                  isOptCorrect
                                    ? 'answer-opt-correct-badge'
                                    : isOptWrongPick
                                      ? 'answer-opt-wrong-badge'
                                      : isSelected
                                        ? 'bg-[#D97706] text-white'
                                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600'
                                }`}
                              >
                                {opt.key}
                              </span>
                              <span className="text-xs sm:text-sm font-semibold leading-snug font-cn">
                                {opt.text}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {submitted && (
                        <div
                          data-no-slide-scale="true"
                          className={`mt-2 pt-2 border-t text-xs flex items-start gap-1.5 ${
                            isCorrect
                              ? 'border-[#8CC63F]/40 text-[#2E7D32] dark:text-[#86EFAC]'
                              : 'border-red-200 dark:border-red-900/60 text-[#C62828] dark:text-[#FCA5A5]'
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          )}
                          <span>
                            <strong>
                              {isCorrect
                                ? 'Chính xác'
                                : `Chưa đúng (Đáp án chuẩn: ${q.correctKey})`}
                              :
                            </strong>{' '}
                            {q.explanationVn}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>

      {/* Bottom Sticky Submit & Score Bar (directly above < Trước / Sau >) */}
      <div
        data-testid="homework-action-bar"
        data-no-slide-scale="true"
        className="shrink-0 border-t border-slate-200/90 dark:border-slate-700/90 bg-white/95 dark:bg-[#18222F] px-3.5 sm:px-5 py-2 flex items-center justify-between gap-2 flex-wrap z-20"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {gradeResult ? (
            <div
              data-testid="homework-score-display"
              className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold tabular-nums ${
                gradeResult.percentage >= 80
                  ? 'text-[#2E7D32] dark:text-[#86EFAC]'
                  : gradeResult.percentage >= 50
                    ? 'text-[#B45309] dark:text-[#FCD34D]'
                    : 'text-[#D32F2F] dark:text-[#FCA5A5]'
              }`}
            >
              {gradeResult.percentage >= 80 ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <ClipboardCheck className="w-4 h-4 shrink-0" />
              )}
              <span>
                Kết quả: {gradeResult.correct}/{gradeResult.total} ({gradeResult.percentage}%)
              </span>
              <span className="hidden md:inline text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                · Nghe {gradeResult.listeningCorrect}/{gradeResult.listeningTotal} · Đọc &amp; Viết{' '}
                {gradeResult.readingCorrect}/{gradeResult.readingTotal}
              </span>
            </div>
          ) : (
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
              Đã làm {progress.totalAnswered}/{progress.totalQuestions} câu (cả 2 phần)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="homework-reset-btn"
            onClick={handleResetAll}
            className="oppo-water-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Làm lại</span>
          </button>

          <button
            type="button"
            data-testid="homework-submit-btn"
            onClick={handleSubmit}
            className="oppo-water-btn-green inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl border text-xs sm:text-sm font-extrabold text-white cursor-pointer whitespace-nowrap"
          >
            <ClipboardCheck className="w-4 h-4 shrink-0" />
            <span>Nộp bài &amp; Chấm điểm</span>
          </button>
        </div>
      </div>
    </div>
  );
}
