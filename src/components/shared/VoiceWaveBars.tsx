/**
 * Effect #10 — Mini 3-bar Animated Sound Wave Indicator
 * Placed right beside the speaker icon (🔊) while its word or sentence is actively speaking.
 * Pure GPU `transform: scaleY(...)`, zero layout jitter, respects `prefers-reduced-motion`.
 */
export interface VoiceWaveBarsProps {
  className?: string;
  tone?: 'jade' | 'gold' | 'white';
}

export function VoiceWaveBars({
  className = '',
  tone = 'jade',
}: VoiceWaveBarsProps) {
  const barColor =
    tone === 'white'
      ? 'bg-white'
      : tone === 'gold'
        ? 'bg-amber-500 dark:bg-amber-300'
        : 'bg-emerald-500 dark:bg-emerald-300';

  return (
    <span
      aria-hidden="true"
      data-testid="voice-wave-bars"
      className={`voice-wave-bars inline-flex items-end gap-[2px] h-3.5 shrink-0 ${className}`}
    >
      <span className={`voice-wave-bar voice-wave-bar-1 ${barColor}`} />
      <span className={`voice-wave-bar voice-wave-bar-2 ${barColor}`} />
      <span className={`voice-wave-bar voice-wave-bar-3 ${barColor}`} />
    </span>
  );
}
