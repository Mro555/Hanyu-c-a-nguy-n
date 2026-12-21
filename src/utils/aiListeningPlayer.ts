/**
 * AI Listening Engine (Web Speech API zh-CN) for HSK 4 Homework (课后作业 · 一、听力).
 *
 * Pure voice-ranking, pitch-differentiation, and playback-queue builders are separated
 * from the browser SpeechSynthesis controller so all scheduling & voice rules are
 * deterministically unit-tested in Node.
 */

import { acquireBgmDuck, releaseBgmDuck } from './bgmPlayer';

const AI_LISTENING_DUCK_SOURCE = 'ai-listening';

export type HomeworkAudioMode = 'mp3' | 'ai';

export type AiListeningSpeaker = 'A' | 'B' | 'Narrator';

export interface AiListeningScriptLine {
  speaker: AiListeningSpeaker;
  text: string;
  pinyin?: string;
  translation?: string;
}

export type AiListeningSpeed = 0.8 | 1.0 | 1.2;

export const AI_LISTENING_SPEEDS: readonly {
  rate: AiListeningSpeed;
  label: string;
  shortLabel: string;
}[] = [
  { rate: 0.8, label: 'Chậm', shortLabel: '0.8x' },
  { rate: 1.0, label: 'Chuẩn', shortLabel: '1.0x' },
  { rate: 1.2, label: 'Nhanh', shortLabel: '1.2x' },
] as const;

export const AI_TURN_PAUSE_MS = 1200;
export const AI_QUESTION_PAUSE_MS = 2000;
export const AI_INTRO_PAUSE_MS = 850;

export interface AiPlaybackSegment {
  questionIndex: number;
  questionId: string;
  lineIndex: number | null;
  speaker: AiListeningSpeaker;
  text: string;
  pauseAfterMs: number;
  isIntro?: boolean;
  isQuestion?: boolean;
}

export interface VoiceLike {
  name: string;
  lang: string;
  localService?: boolean;
}

export interface AiPlaybackState {
  status: 'idle' | 'playing' | 'paused';
  mode: 'all' | 'single' | null;
  activeQuestionId: string | null;
  activeQuestionIndex: number | null;
  activeLineIndex: number | null;
  currentSegmentIndex: number;
  totalSegments: number;
}

export const INITIAL_AI_PLAYBACK_STATE: AiPlaybackState = {
  status: 'idle',
  mode: null,
  activeQuestionId: null,
  activeQuestionIndex: null,
  activeLineIndex: null,
  currentSegmentIndex: 0,
  totalSegments: 0,
};

/**
 * Distinct pitch curve per speaker so learners can distinguish dialogue turns
 * cleanly even when a browser exposes only one Mandarin voice.
 */
export function getSpeakerPitch(speaker: AiListeningSpeaker): number {
  switch (speaker) {
    case 'A':
      return 1.08;
    case 'B':
      return 0.9;
    case 'Narrator':
    default:
      return 1.0;
  }
}

/**
 * Score a Web Speech voice for naturalness in Simplified Mandarin (zh-CN).
 * Returns -1 for non-Chinese voices.
 */
export function scoreChineseVoice(voice: VoiceLike): number {
  const lang = (voice.lang || '').toLowerCase().replace('_', '-');
  const name = (voice.name || '').toLowerCase();

  if (!lang.startsWith('zh') && !name.includes('chinese') && !name.includes('普通话')) {
    return -1;
  }

  let score = 0;

  // Strongly prefer Mainland Mandarin (zh-CN)
  if (lang === 'zh-cn') score += 50;
  else if (lang.startsWith('zh-cn')) score += 45;
  else if (lang === 'zh' || lang === 'zh-hans') score += 35;
  else if (lang === 'zh-tw' || lang === 'zh-hk') score += 15;
  else score += 10;

  // Prefer high-quality neural / natural voices
  if (name.includes('xiaoxiao')) score += 45;
  else if (name.includes('yunxi')) score += 42;
  else if (name.includes('xiaoyi') || name.includes('yunjian') || name.includes('xiaochen')) {
    score += 38;
  } else if (name.includes('google') && (name.includes('普通话') || lang === 'zh-cn')) {
    score += 36;
  } else if (name.includes('natural') || name.includes('online')) {
    score += 30;
  } else if (name.includes('tingting') || name.includes('ting-ting') || name.includes('sinji')) {
    score += 24;
  } else if (name.includes('huihui') || name.includes('yaoyao') || name.includes('kangkang')) {
    score += 18;
  }

  return score;
}

/**
 * Rank available Chinese voices from most natural to least natural.
 */
export function rankChineseVoices<T extends VoiceLike>(voices: ReadonlyArray<T>): T[] {
  return voices
    .map((voice, idx) => ({ voice, score: scoreChineseVoice(voice), idx }))
    .filter((entry) => entry.score >= 0)
    .sort((a, b) => b.score - a.score || a.idx - b.idx)
    .map((entry) => entry.voice);
}

/**
 * Pick the best Chinese voice for a given speaker role.
 * - `A` & `Narrator`: top-ranked zh-CN voice (e.g. Microsoft Xiaoxiao / Google 普通话).
 * - `B`: prefers a second distinct zh-CN voice (especially male voice like Yunxi / Kangkang / Yunjian)
 *   so dialogues sound naturally two-voiced; falls back to the primary voice (with lower pitch).
 */
export function pickSpeakerVoice<T extends VoiceLike>(
  voices: ReadonlyArray<T>,
  speaker: AiListeningSpeaker
): T | null {
  const ranked = rankChineseVoices(voices);
  if (ranked.length === 0) return null;

  if (speaker === 'B' && ranked.length >= 2) {
    const maleSecondary = ranked.find((v, idx) => {
      if (idx === 0) return false;
      const n = v.name.toLowerCase();
      return (
        n.includes('yunxi') ||
        n.includes('yunjian') ||
        n.includes('yunyang') ||
        n.includes('kangkang') ||
        n.includes('male')
      );
    });
    if (maleSecondary) return maleSecondary;
    return ranked[1];
  }

  return ranked[0];
}

/**
 * Convert a single question's script + optional questionAudio into timed speech segments.
 */
export function buildQuestionPlaybackQueue(
  questionIndex: number,
  questionId: string,
  script: ReadonlyArray<AiListeningScriptLine>,
  questionAudio?: string,
  options?: {
    includeIntro?: boolean;
    endPauseMs?: number;
  }
): AiPlaybackSegment[] {
  const includeIntro = options?.includeIntro ?? true;
  const endPauseMs = options?.endPauseMs ?? AI_QUESTION_PAUSE_MS;
  const segments: AiPlaybackSegment[] = [];

  const validLines = script.filter((line) => line.text.trim().length > 0);
  const trimmedQuestionAudio = (questionAudio ?? '').trim();

  if (validLines.length === 0 && !trimmedQuestionAudio) {
    return segments;
  }

  if (includeIntro) {
    segments.push({
      questionIndex,
      questionId,
      lineIndex: null,
      speaker: 'Narrator',
      text: `第${questionIndex + 1}题`,
      pauseAfterMs: AI_INTRO_PAUSE_MS,
      isIntro: true,
    });
  }

  const shouldAppendQuestionAudio =
    trimmedQuestionAudio.length > 0 &&
    !validLines.some((line) => line.text.trim() === trimmedQuestionAudio);

  validLines.forEach((line, idx) => {
    const isLastTurn =
      idx === validLines.length - 1 && !shouldAppendQuestionAudio;
    segments.push({
      questionIndex,
      questionId,
      lineIndex: idx,
      speaker: line.speaker,
      text: line.text.trim(),
      pauseAfterMs: isLastTurn ? endPauseMs : AI_TURN_PAUSE_MS,
      isQuestion: line.speaker === 'Narrator' && line.text.trim().startsWith('问'),
    });
  });

  if (shouldAppendQuestionAudio) {
    segments.push({
      questionIndex,
      questionId,
      lineIndex: validLines.length,
      speaker: 'Narrator',
      text: trimmedQuestionAudio,
      pauseAfterMs: endPauseMs,
      isQuestion: true,
    });
  }

  return segments;
}

export interface AiListeningQueueItem {
  id: string;
  script?: ReadonlyArray<AiListeningScriptLine>;
  questionAudio?: string;
  audioScriptCn?: string;
}

/**
 * Build a full sequential playback queue for an entire Listening section (第1题 → 第N题).
 */
export function buildFullListeningQueue(
  items: ReadonlyArray<AiListeningQueueItem>
): AiPlaybackSegment[] {
  const allSegments: AiPlaybackSegment[] = [];

  items.forEach((item, idx) => {
    const resolvedScript: AiListeningScriptLine[] =
      item.script && item.script.length > 0
        ? [...item.script]
        : item.audioScriptCn?.trim()
          ? [{ speaker: 'Narrator', text: item.audioScriptCn.trim() }]
          : [];

    const isLastQuestion = idx === items.length - 1;
    const questionSegments = buildQuestionPlaybackQueue(
      idx,
      item.id,
      resolvedScript,
      item.questionAudio,
      {
        includeIntro: true,
        endPauseMs: isLastQuestion ? 0 : AI_QUESTION_PAUSE_MS,
      }
    );
    allSegments.push(...questionSegments);
  });

  return allSegments;
}

export function isAiSpeechAvailable(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

/**
 * Stateful Web Speech API controller that manages sequential utterance playback,
 * inter-turn pauses, speaker voice/pitch differentiation, pause/resume, speed changes,
 * and reliable teardown on unmount or lesson/tab switches.
 */
export class AiListeningController {
  private queue: AiPlaybackSegment[] = [];
  private cursor = 0;
  private rate: AiListeningSpeed = 1.0;
  private runToken = 0;
  private pauseTimer: ReturnType<typeof setTimeout> | null = null;
  private state: AiPlaybackState = { ...INITIAL_AI_PLAYBACK_STATE };
  private onStateChange: (next: AiPlaybackState) => void;

  constructor(onStateChange: (next: AiPlaybackState) => void) {
    this.onStateChange = onStateChange;
  }

  public getState(): AiPlaybackState {
    return this.state;
  }

  public setRate(rate: AiListeningSpeed): void {
    this.rate = rate;
  }

  private emit(partial: Partial<AiPlaybackState>): void {
    this.state = { ...this.state, ...partial };
    this.onStateChange(this.state);
  }

  private clearPendingTimer(): void {
    if (this.pauseTimer !== null) {
      clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
  }

  private cancelBrowserSpeech(): void {
    if (isAiSpeechAvailable()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore cancellation errors on unsupported environments
      }
    }
  }

  public stop(): void {
    this.runToken += 1;
    this.clearPendingTimer();
    this.cancelBrowserSpeech();
    releaseBgmDuck(AI_LISTENING_DUCK_SOURCE);
    this.queue = [];
    this.cursor = 0;
    this.emit({ ...INITIAL_AI_PLAYBACK_STATE });
  }

  public pause(): void {
    if (this.state.status !== 'playing') return;
    // Cancel active utterance cleanly and keep cursor at current segment so resume
    // works deterministically across all Chromium/WebKit/Firefox builds.
    this.runToken += 1;
    this.clearPendingTimer();
    this.cancelBrowserSpeech();
    releaseBgmDuck(AI_LISTENING_DUCK_SOURCE);
    this.emit({ status: 'paused' });
  }

  public resume(): void {
    if (this.state.status !== 'paused' || this.queue.length === 0) return;
    if (this.cursor >= this.queue.length) {
      this.stop();
      return;
    }
    const token = ++this.runToken;
    acquireBgmDuck(AI_LISTENING_DUCK_SOURCE);
    this.emit({ status: 'playing' });
    this.speakCurrentSegment(token);
  }

  public playAll(items: ReadonlyArray<AiListeningQueueItem>): void {
    const segments = buildFullListeningQueue(items);
    if (segments.length === 0) {
      this.stop();
      return;
    }
    this.startQueue(segments, 'all');
  }

  public playSingleQuestion(
    questionIndex: number,
    item: AiListeningQueueItem
  ): void {
    const resolvedScript: AiListeningScriptLine[] =
      item.script && item.script.length > 0
        ? [...item.script]
        : item.audioScriptCn?.trim()
          ? [{ speaker: 'Narrator', text: item.audioScriptCn.trim() }]
          : [];

    const segments = buildQuestionPlaybackQueue(
      questionIndex,
      item.id,
      resolvedScript,
      item.questionAudio,
      {
        includeIntro: true,
        endPauseMs: 0,
      }
    );

    if (segments.length === 0) {
      this.stop();
      return;
    }
    this.startQueue(segments, 'single');
  }

  private startQueue(segments: AiPlaybackSegment[], mode: 'all' | 'single'): void {
    this.runToken += 1;
    const token = this.runToken;
    this.clearPendingTimer();
    this.cancelBrowserSpeech();

    this.queue = segments;
    this.cursor = 0;
    acquireBgmDuck(AI_LISTENING_DUCK_SOURCE);

    const first = segments[0];
    this.emit({
      status: 'playing',
      mode,
      activeQuestionId: first.questionId,
      activeQuestionIndex: first.questionIndex,
      activeLineIndex: first.lineIndex,
      currentSegmentIndex: 0,
      totalSegments: segments.length,
    });

    if (!isAiSpeechAvailable()) {
      // Graceful fallback when speechSynthesis is unavailable (e.g., headless CI)
      this.pauseTimer = setTimeout(() => {
        if (token !== this.runToken) return;
        this.stop();
      }, 600);
      return;
    }

    this.speakCurrentSegment(token);
  }

  private speakCurrentSegment(token: number): void {
    if (token !== this.runToken) return;
    if (this.cursor >= this.queue.length) {
      this.stop();
      return;
    }

    const segment = this.queue[this.cursor];
    this.emit({
      status: 'playing',
      activeQuestionId: segment.questionId,
      activeQuestionIndex: segment.questionIndex,
      activeLineIndex: segment.lineIndex,
      currentSegmentIndex: this.cursor,
      totalSegments: this.queue.length,
    });

    const utterance = new SpeechSynthesisUtterance(segment.text);
    utterance.lang = 'zh-CN';
    utterance.rate = this.rate;
    utterance.pitch = getSpeakerPitch(segment.speaker);

    const voices = window.speechSynthesis.getVoices();
    const chosenVoice = pickSpeakerVoice(voices, segment.speaker);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    const advance = () => {
      if (token !== this.runToken) return;
      const delay = segment.pauseAfterMs;
      this.cursor += 1;

      if (this.cursor >= this.queue.length) {
        this.stop();
        return;
      }

      if (delay > 0) {
        this.pauseTimer = setTimeout(() => {
          this.pauseTimer = null;
          this.speakCurrentSegment(token);
        }, delay);
      } else {
        this.speakCurrentSegment(token);
      }
    };

    utterance.onend = advance;
    utterance.onerror = (ev) => {
      // Ignore expected interruptions caused by cancel() during stop/pause/restart
      if (ev.error === 'interrupted' || ev.error === 'canceled') return;
      advance();
    };

    window.speechSynthesis.speak(utterance);
  }

  public destroy(): void {
    this.stop();
  }
}
