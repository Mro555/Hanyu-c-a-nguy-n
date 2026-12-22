/**
 * Client helper & pure utilities for the Selection-Based AI Tutor (Admin Pro #6).
 *
 * Security / Architecture:
 * - Never calls Gemini directly from the browser; always proxies through `/api/ai-tutor`
 *   and `/api/ai-tutor/followup` on `server.ts`.
 */

import { HskCurriculum } from '../types/lesson';

export const AI_TUTOR_MIN_CHARS = 1;
export const AI_TUTOR_MAX_CHARS = 120;

export interface AiTutorContext {
  curriculum: HskCurriculum;
  lessonId: number;
  lessonTitleCn: string;
  lessonTitleVn: string;
  slideLabel?: string;
}

export interface AiTutorComparisonItem {
  term: string;
  pinyin: string;
  differenceVn: string;
}

export interface AiTutorExampleItem {
  cn: string;
  pinyin: string;
  vn: string;
}

export interface AiTutorMiniQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanationVn: string;
}

export interface AiTutorStructuredResult {
  selectedText: string;
  pinyin: string;
  explanationVn: string;
  comparisons: AiTutorComparisonItem[];
  examples: AiTutorExampleItem[];
  miniQuiz: AiTutorMiniQuiz;
}

export interface AiTutorFollowUpMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  exampleCn?: string;
  examplePinyin?: string;
  exampleVn?: string;
}

const HANZI_REGEX = /[\u4e00-\u9fff]/;

/**
 * Checks whether a string contains at least one Chinese character.
 */
export function containsChineseText(raw: string): boolean {
  return HANZI_REGEX.test(raw);
}

/**
 * Validates and normalizes highlighted text for the Selection AI Tutor trigger.
 * Accepts 1–120 trimmed characters containing at least one Hanzi character.
 */
export function normalizeTutorSelection(raw: string): string | null {
  const cleaned = raw
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(
      /([\u4e00-\u9fff，。！？、；：“”‘’（）《》])\s+(?=[\u4e00-\u9fff，。！？、；：“”‘’（）《》])/g,
      '$1'
    )
    .trim();
  if (
    cleaned.length < AI_TUTOR_MIN_CHARS ||
    cleaned.length > AI_TUTOR_MAX_CHARS
  ) {
    return null;
  }
  if (!containsChineseText(cleaned)) {
    return null;
  }
  return cleaned;
}

/**
 * Formats an AI Tutor explanation (+ optional follow-up Q&A) into clean Markdown-free
 * plain text suitable for 1-click saving into the Admin Notes Vault (`hanyu_admin_vault_notes_v1`).
 */
export function formatTutorResultForAdminVault(
  selectedText: string,
  context: AiTutorContext,
  result: AiTutorStructuredResult,
  followUps: AiTutorFollowUpMessage[] = []
): string {
  const courseLabel = context.curriculum === 'hsk4' ? 'HSK 4' : 'HSK 3';
  const lines: string[] = [
    `[Gia sư AI · ${courseLabel} Bài ${context.lessonId}] ${selectedText}${
      result.pinyin ? ` (${result.pinyin})` : ''
    }`,
    '',
    `1. Giải thích & Cách dùng:`,
    result.explanationVn.trim(),
  ];

  if (result.comparisons.length > 0) {
    lines.push('', '2. Phân biệt dễ nhầm:');
    for (const c of result.comparisons) {
      lines.push(
        `- ${c.term}${c.pinyin ? ` (${c.pinyin})` : ''}: ${c.differenceVn}`
      );
    }
  }

  if (result.examples.length > 0) {
    lines.push('', '3. Ví dụ đời sống:');
    result.examples.forEach((ex, i) => {
      lines.push(`${i + 1}) ${ex.cn}`);
      if (ex.pinyin) lines.push(`   ${ex.pinyin}`);
      if (ex.vn) lines.push(`   → ${ex.vn}`);
    });
  }

  if (followUps.length > 0) {
    lines.push('', '4. Hỏi thêm:');
    for (const msg of followUps) {
      const prefix = msg.role === 'user' ? 'Hỏi' : 'Đáp';
      lines.push(`- ${prefix}: ${msg.content}`);
    }
  }

  return lines.join('\n').trim();
}

/**
 * Calls the server-side Gemini endpoint for a structured 4-section explanation.
 */
export async function requestAiTutorExplanation(
  selectedText: string,
  context: AiTutorContext,
  signal?: AbortSignal
): Promise<AiTutorStructuredResult> {
  const response = await fetch('/api/ai-tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      selectedText,
      curriculum: context.curriculum,
      lessonId: context.lessonId,
      lessonTitleCn: context.lessonTitleCn,
      lessonTitleVn: context.lessonTitleVn,
      slideLabel: context.slideLabel,
    }),
    signal,
  });

  const payload = (await response.json().catch(() => ({}))) as {
    result?: AiTutorStructuredResult;
    error?: string;
  };

  if (!response.ok || !payload.result) {
    throw new Error(
      payload.error || 'Không thể kết nối Gia sư AI. Vui lòng thử lại sau.'
    );
  }

  return payload.result;
}

/**
 * Sends a follow-up question inside the same AI Tutor drawer.
 */
export async function requestAiTutorFollowUp(
  params: {
    selectedText: string;
    context: AiTutorContext;
    initialExplanationVn: string;
    history: { role: 'user' | 'assistant'; content: string }[];
    question: string;
  },
  signal?: AbortSignal
): Promise<{
  answerVn: string;
  exampleCn?: string;
  examplePinyin?: string;
  exampleVn?: string;
}> {
  const response = await fetch('/api/ai-tutor/followup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      selectedText: params.selectedText,
      curriculum: params.context.curriculum,
      lessonId: params.context.lessonId,
      lessonTitleCn: params.context.lessonTitleCn,
      lessonTitleVn: params.context.lessonTitleVn,
      initialExplanationVn: params.initialExplanationVn,
      history: params.history,
      question: params.question,
    }),
    signal,
  });

  const payload = (await response.json().catch(() => ({}))) as {
    answerVn?: string;
    exampleCn?: string;
    examplePinyin?: string;
    exampleVn?: string;
    error?: string;
  };

  if (!response.ok || !payload.answerVn) {
    throw new Error(
      payload.error || 'Gia sư AI không thể trả lời câu hỏi này lúc này.'
    );
  }

  return {
    answerVn: payload.answerVn,
    exampleCn: payload.exampleCn,
    examplePinyin: payload.examplePinyin,
    exampleVn: payload.exampleVn,
  };
}
