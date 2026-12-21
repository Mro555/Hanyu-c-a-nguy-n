/**
 * Web Speech API wrapper for Mandarin Chinese (zh-CN) pronunciation & dialogue playback.
 */

import { acquireBgmDuck, releaseBgmDuck } from './bgmPlayer';

const TTS_DUCK_SOURCE = 'tts-speech';

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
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
  if (!isSpeechSupported() || !text.trim()) {
    releaseBgmDuck(TTS_DUCK_SOURCE);
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  acquireBgmDuck(TTS_DUCK_SOURCE);
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'zh-CN';
  utterance.rate = Math.max(0.5, Math.min(1.5, rate));

  const voice = getChineseVoice();
  if (voice) {
    utterance.voice = voice;
  }

  utterance.onend = () => {
    releaseBgmDuck(TTS_DUCK_SOURCE);
    onEnd?.();
  };
  utterance.onerror = () => {
    releaseBgmDuck(TTS_DUCK_SOURCE);
    onError?.();
    onEnd?.();
  };

  window.speechSynthesis.speak(utterance);
}
