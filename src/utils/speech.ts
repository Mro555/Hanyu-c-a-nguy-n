/**
 * Web Speech API wrapper for Mandarin Chinese (zh-CN) pronunciation & dialogue playback,
 * with a shared reactive active-speech store powering Effect #10 (Active Voice Aura).
 */

import { acquireBgmDuck, releaseBgmDuck } from './bgmPlayer';
import {
  estimateSpeechSafetyTimeoutMs,
  normalizeSpeechKey,
} from './uiBatch4Motion';

const TTS_DUCK_SOURCE = 'tts-speech';

export interface ActiveSpeechSnapshot {
  text: string | null;
  utteranceId: number;
}

type SpeechListener = (snapshot: ActiveSpeechSnapshot) => void;

const listeners = new Set<SpeechListener>();
let currentSnapshot: ActiveSpeechSnapshot = { text: null, utteranceId: 0 };
let safetyTimer: ReturnType<typeof setTimeout> | null = null;

function clearSafetyTimer(): void {
  if (safetyTimer !== null) {
    clearTimeout(safetyTimer);
    safetyTimer = null;
  }
}

function emitSpeechSnapshot(next: ActiveSpeechSnapshot): void {
  currentSnapshot = next;
  listeners.forEach((fn) => {
    try {
      fn(currentSnapshot);
    } catch {
      // ignore subscriber errors
    }
  });
}

export function getActiveSpeechSnapshot(): ActiveSpeechSnapshot {
  return currentSnapshot;
}

export function subscribeActiveSpeech(listener: SpeechListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function clearActiveSpeech(expectedUtteranceId?: number): void {
  if (
    expectedUtteranceId !== undefined &&
    currentSnapshot.utteranceId !== expectedUtteranceId
  ) {
    return;
  }
  clearSafetyTimer();
  if (currentSnapshot.text !== null) {
    emitSpeechSnapshot({ text: null, utteranceId: currentSnapshot.utteranceId });
  }
}

/**
 * Manually sets active speech text (useful for HTML5 audio sync or automated tests)
 * and guarantees clean teardown on clear/timeout.
 */
export function setActiveSpeechText(text: string | null, timeoutMs?: number): number {
  clearSafetyTimer();
  const nextId = currentSnapshot.utteranceId + 1;
  const normalized = text ? normalizeSpeechKey(text) : null;
  emitSpeechSnapshot({
    text: normalized || null,
    utteranceId: nextId,
  });
  if (normalized && timeoutMs && timeoutMs > 0) {
    safetyTimer = setTimeout(() => {
      clearActiveSpeech(nextId);
    }, timeoutMs);
  }
  return nextId;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  clearSafetyTimer();
  const nextId = currentSnapshot.utteranceId + 1;
  emitSpeechSnapshot({ text: null, utteranceId: nextId });
  releaseBgmDuck(TTS_DUCK_SOURCE);
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
}

function getChineseVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase() === 'zh-cn') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('zh')) ||
    null
  );
}

export function speakChinese(
  text: string,
  rate = 1.0,
  onEnd?: () => void,
  onError?: () => void
): void {
  const cleanText = normalizeSpeechKey(text);
  if (!isSpeechSupported() || !cleanText) {
    clearActiveSpeech();
    releaseBgmDuck(TTS_DUCK_SOURCE);
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  acquireBgmDuck(TTS_DUCK_SOURCE);

  const safeRate = Math.max(0.5, Math.min(1.5, rate));
  const myId = setActiveSpeechText(
    cleanText,
    estimateSpeechSafetyTimeoutMs(cleanText, safeRate)
  );

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'zh-CN';
  utterance.rate = safeRate;

  const voice = getChineseVoice();
  if (voice) {
    utterance.voice = voice;
  }

  let finished = false;
  const finish = (errored: boolean) => {
    if (finished) return;
    finished = true;
    clearActiveSpeech(myId);
    if (currentSnapshot.utteranceId === myId) {
      releaseBgmDuck(TTS_DUCK_SOURCE);
    }
    if (errored) {
      onError?.();
    }
    onEnd?.();
  };

  utterance.onend = () => finish(false);
  utterance.onerror = () => finish(true);

  window.speechSynthesis.speak(utterance);
}
