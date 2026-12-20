import React from 'react';
import { useLiquidPress, UseLiquidPressOptions } from '../../hooks/useLiquidPress';

export interface LiquidButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    UseLiquidPressOptions {
  luminousSurface?: boolean;
}

/**
 * Shared LiquidButton primitive combining ColorOS 17 Luminous Glass hover reflection,
 * radial touch glow ripple, elastic spring press/rebound, and rubber-band drag stretch.
 */
export const LiquidButton = React.forwardRef<HTMLButtonElement, LiquidButtonProps>(
  function LiquidButton(
    {
      className = '',
      variant = 'button',
      maxPull = 6,
      disableRipple = false,
      disablePull = false,
      luminousSurface = true,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onPointerLeave,
      children,
      ...rest
    },
    ref
  ) {
    const { bind } = useLiquidPress<HTMLButtonElement>({
      variant,
      maxPull,
      disableRipple,
      disablePull,
    });

    const variantClass = variant === 'card' ? 'ios-card-press' : '';
    const surfaceClass = luminousSurface ? 'liquid-surface' : '';

    return (
      <button
        ref={ref}
        data-liquid-managed="true"
        className={`${variantClass} ${surfaceClass} ${className}`.trim()}
        onPointerDown={(e) => {
          bind.onPointerDown(e);
          onPointerDown?.(e);
        }}
        onPointerMove={(e) => {
          bind.onPointerMove(e);
          onPointerMove?.(e);
        }}
        onPointerUp={(e) => {
          bind.onPointerUp(e);
          onPointerUp?.(e);
        }}
        onPointerCancel={(e) => {
          bind.onPointerCancel(e);
          onPointerCancel?.(e);
        }}
        onPointerLeave={(e) => {
          bind.onPointerLeave(e);
          onPointerLeave?.(e);
        }}
        {...rest}
      >
        {children}
      </button>
    );
  }
);
