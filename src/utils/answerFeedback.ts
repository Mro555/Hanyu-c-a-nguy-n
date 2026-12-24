/**
 * Pure, theme-immune answer feedback state resolver & TextDialogue compact mode helpers.
 *
 * Guarantees across ALL exercises (Mobile & Desktop, Light & Dark, and ALL VIP Themes):
 * - Correct option ALWAYS resolves to 'correct' (hard-locked emerald green via .answer-opt-correct).
 * - When user selects a wrong option, ONLY that single selected wrong option resolves to 'wrong'
 *   (hard-locked crimson red via .answer-opt-wrong), while the true correct option simultaneously
 *   resolves to 'correct' (green) for instant side-by-side comparison.
 * - Unselected distractors stay 'neutral'.
 */

export type OptionFeedbackState = 'correct' | 'wrong' | 'selected' | 'neutral';

export interface OptionFeedbackInput {
  revealed: boolean;
  isCorrectOption: boolean;
  isSelected: boolean;
}

export function resolveOptionFeedbackState({
  revealed,
  isCorrectOption,
  isSelected,
}: OptionFeedbackInput): OptionFeedbackState {
  if (revealed) {
    if (isCorrectOption) return 'correct';
    if (isSelected) return 'wrong';
    return 'neutral';
  }
  return isSelected ? 'selected' : 'neutral';
}

export function getAnswerOptionClassName(
  state: OptionFeedbackState,
  neutralClass: string,
  selectedClass = 'bg-[#FFF8E1] dark:bg-[#2F2513] border-[#F59E0B] dark:border-[#FBBF24] text-slate-900 dark:text-slate-100'
): string {
  switch (state) {
    case 'correct':
      return 'answer-opt-correct font-bold';
    case 'wrong':
      return 'answer-opt-wrong font-bold';
    case 'selected':
      return selectedClass;
    case 'neutral':
    default:
      return neutralClass;
  }
}

export function getAnswerBadgeClassName(
  state: OptionFeedbackState,
  neutralBadgeClass: string,
  selectedBadgeClass = 'bg-[#D97706] text-white'
): string {
  switch (state) {
    case 'correct':
      return 'answer-opt-correct-badge';
    case 'wrong':
      return 'answer-opt-wrong-badge';
    case 'selected':
      return selectedBadgeClass;
    case 'neutral':
    default:
      return neutralBadgeClass;
  }
}

export interface TextDialogueCompactModeInput {
  mobileTab: 'text' | 'vocab';
  autoScroll: boolean;
  proMode: 'normal' | 'native' | 'dictation';
}

/**
 * Determines whether the circular logo button beside the Bài khóa title should display
 * an active glowing status dot (when Native/Dictation/Auto-scroll or Vocab tab is active).
 */
export function getTextDialogueLogoDotStatus({
  mobileTab,
  autoScroll,
  proMode,
}: TextDialogueCompactModeInput): { active: boolean; tone: 'amber' | 'emerald' | 'none' } {
  if (proMode !== 'normal') {
    return { active: true, tone: 'amber' };
  }
  if (autoScroll || mobileTab === 'vocab') {
    return { active: true, tone: 'emerald' };
  }
  return { active: false, tone: 'none' };
}
