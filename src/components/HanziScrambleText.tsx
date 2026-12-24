import React, { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../utils/uiBatch3Motion';
import {
  computeHanziScrambleFrame,
  HANZI_SCRAMBLE_DURATION_MS,
} from '../utils/uiBatch4Motion';

export interface HanziScrambleTextProps {
  /** Target Chinese lesson title to reveal */
  text: string;
  /** Optional trigger key (e.g. `${curriculum}-${lessonId}`) to replay when switching lesson or HSK 3 <-> HSK 4 */
  triggerKey?: string | number;
  /** Duration in ms (default 380ms) */
  durationMs?: number;
  /** Optional custom settled content (e.g. InteractiveChineseText) rendered identically once locked */
  children?: React.ReactNode;
  className?: string;
  testId?: string;
}

/**
 * Effect #9 — Hanzi Scramble Reveal
 * Flips Hanzi characters swiftly through the curated elegant CJK pool over 380ms
 * and locks left-to-right onto the real lesson title while keeping punctuation,
 * spaces, and exact character count intact (zero width/height layout shift).
 */
export function HanziScrambleText({
  text,
  triggerKey,
  durationMs = HANZI_SCRAMBLE_DURATION_MS,
  children,
  className = '',
  testId = 'hanzi-scramble-text',
}: HanziScrambleTextProps) {
  const [displayText, setDisplayText] = useState<string>(text);
  const [isScrambling, setIsScrambling] = useState<boolean>(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (!text || prefersReducedMotion()) {
      setDisplayText(text);
      setIsScrambling(false);
      return;
    }

    const startTime = performance.now();
    let tick = 1;
    let lastTickTime = startTime;
    const safeDuration = Math.max(120, durationMs);

    setIsScrambling(true);
    setDisplayText(computeHanziScrambleFrame(text, 0, tick));

    const finishScramble = () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setDisplayText(text);
      setIsScrambling(false);
    };

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / safeDuration);

      if (progress >= 1) {
        finishScramble();
        return;
      }

      // Refresh glyph flip every ~34ms for crisp, legible calligraphy flip cadence
      if (now - lastTickTime >= 34) {
        tick += 1;
        lastTickTime = now;
        setDisplayText(computeHanziScrambleFrame(text, progress, tick));
      }

      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
    const safetyTimer = window.setTimeout(finishScramble, safeDuration + 45);

    return () => {
      window.clearTimeout(safetyTimer);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [text, triggerKey, durationMs]);

  if (!isScrambling && children !== undefined) {
    return (
      <span
        data-testid={testId}
        data-scrambling="false"
        className={`inline ${className}`}
      >
        {children}
      </span>
    );
  }

  return (
    <span
      data-testid={testId}
      data-scrambling={isScrambling ? 'true' : 'false'}
      className={`inline ${className}`}
    >
      {displayText}
    </span>
  );
}
