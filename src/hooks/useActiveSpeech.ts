import { useSyncExternalStore } from 'react';
import {
  ActiveSpeechSnapshot,
  getActiveSpeechSnapshot,
  subscribeActiveSpeech,
} from '../utils/speech';
import { matchesActiveSpeechText } from '../utils/uiBatch4Motion';

/**
 * Subscribes to the shared active Chinese speech utterance state (#10 Active Voice Aura).
 * Updates instantaneously when `speakChinese`, `speakAutoChinese`, or `stopSpeaking` runs.
 */
export function useActiveSpeech(): ActiveSpeechSnapshot {
  return useSyncExternalStore(
    subscribeActiveSpeech,
    getActiveSpeechSnapshot,
    getActiveSpeechSnapshot
  );
}

/**
 * Convenience hook returning true if `candidateText` is currently being spoken aloud.
 */
export function useIsSpeakingText(candidateText: string | null | undefined): boolean {
  const snapshot = useActiveSpeech();
  return matchesActiveSpeechText(snapshot.text, candidateText);
}
