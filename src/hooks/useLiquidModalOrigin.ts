import { useLayoutEffect, useState } from 'react';
import {
  computeLiquidModalOrigin,
  ensurePointerOriginTracker,
  getLastPointerOrigin,
  RectLike,
} from '../utils/uiBatch3Motion';

interface UseLiquidModalOriginOptions {
  open: boolean;
  panelRef: React.RefObject<HTMLElement | null>;
  /** Optional explicit trigger button ref or rect fallback if opened programmatically */
  anchorRef?: React.RefObject<HTMLElement | null>;
  anchorRect?: RectLike | null;
  fallbackOrigin?: string;
}

/**
 * Effect #7 helper: computes CSS `transform-origin` aiming the modal/popover scale
 * directly at the button/word coordinate that triggered it.
 */
export function useLiquidModalOrigin({
  open,
  panelRef,
  anchorRef,
  anchorRect,
  fallbackOrigin = '50% 50%',
}: UseLiquidModalOriginOptions): string {
  const [origin, setOrigin] = useState<string>(fallbackOrigin);

  useLayoutEffect(() => {
    ensurePointerOriginTracker();
    if (!open) return;

    const panelEl = panelRef.current;
    if (!panelEl) {
      setOrigin(fallbackOrigin);
      return;
    }

    const panelRect = panelEl.getBoundingClientRect();

    // Priority: fresh global pointerdown coordinate -> explicit anchorRect center -> anchorRef center -> fallback
    let targetPoint: { x: number; y: number } | null = getLastPointerOrigin();
    if (!targetPoint && anchorRect) {
      targetPoint = {
        x: anchorRect.left + anchorRect.width / 2,
        y: anchorRect.top + anchorRect.height / 2,
      };
    } else if (!targetPoint && anchorRef?.current) {
      const r = anchorRef.current.getBoundingClientRect();
      targetPoint = {
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
      };
    }

    const computed = computeLiquidModalOrigin(panelRect, targetPoint, fallbackOrigin);
    setOrigin(computed);
  }, [open, panelRef, anchorRef, anchorRect, fallbackOrigin]);

  return origin;
}
