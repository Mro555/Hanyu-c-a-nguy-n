/**
 * Browser SpeechRecognition (zh-CN) + MediaRecorder audio fallback helpers
 * for Speaking, Dialogue Roleplay, and Flashcard quick pronunciation practice.
 */

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function isAudioRecordingSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  );
}

export interface RecognitionController {
  stop: () => void;
}

export function startChineseRecognition(callbacks: {
  onInterim?: (transcript: string) => void;
  onFinal: (transcript: string) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}): RecognitionController | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    callbacks.onError('Trình duyệt chưa hỗ trợ nhận diện giọng nói tự động. Bạn có thể ghi âm và nghe lại bên dưới.');
    callbacks.onEnd();
    return null;
  }

  try {
    const recognition = new Ctor();
    recognition.lang = 'zh-CN';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let finalTranscript = '';

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        const piece = res[0]?.transcript ?? '';
        if (res.isFinal) {
          finalTranscript += piece;
        } else {
          interim += piece;
        }
      }
      if (interim) callbacks.onInterim?.(finalTranscript + interim);
      if (finalTranscript) callbacks.onFinal(finalTranscript);
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        callbacks.onError('Chưa có quyền truy cập Micro. Hãy cấp quyền Micro cho trình duyệt rồi thử lại.');
      } else if (event.error === 'no-speech') {
        callbacks.onError('Chưa nghe thấy giọng nói. Hãy bấm Micro và đọc rõ hơn nhé.');
      } else if (event.error !== 'aborted') {
        callbacks.onError(`Không thể nhận diện giọng nói (${event.error}). Hãy thử lại hoặc dùng ghi âm nghe lại.`);
      }
    };

    recognition.onend = () => {
      callbacks.onEnd();
    };

    recognition.start();
    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          // ignore already stopped
        }
      },
    };
  } catch {
    callbacks.onError('Không thể khởi động nhận diện giọng nói trên trình duyệt này.');
    callbacks.onEnd();
    return null;
  }
}

export interface AudioRecorderController {
  stop: () => void;
}

export async function startAudioRecording(callbacks: {
  onRecorded: (audioUrl: string) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}): Promise<AudioRecorderController | null> {
  if (!isAudioRecordingSupported()) {
    callbacks.onError('Trình duyệt hiện tại không hỗ trợ ghi âm Micro.');
    callbacks.onEnd();
    return null;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(stream);

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      if (chunks.length > 0) {
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        callbacks.onRecorded(url);
      }
      callbacks.onEnd();
    };

    recorder.onerror = () => {
      stream.getTracks().forEach((t) => t.stop());
      callbacks.onError('Có lỗi khi ghi âm. Vui lòng thử lại.');
      callbacks.onEnd();
    };

    recorder.start();
    return {
      stop: () => {
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
      },
    };
  } catch {
    callbacks.onError('Không thể mở Micro để ghi âm. Hãy kiểm tra quyền truy cập Micro.');
    callbacks.onEnd();
    return null;
  }
}
