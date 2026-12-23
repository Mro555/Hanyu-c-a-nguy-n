/**
 * Pure touch & pointer elastic jelly-button helpers for mobile + desktop.
 * Uses GPU-friendly translate3d (±6px max) + squash/stretch scaling,
 * and releases automatically during vertical scroll gestures.
 */

import { computeRubberBandOffset } from './liquidPhysics';

export type ElasticPressVariant = 'button' | 'card';

export const ELASTIC_BUTTON_SQUASH = {
  scaleX: 0.95,
  scaleY: 1.04,
} as const;

export const ELASTIC_CARD_SQUASH = {
  scaleX: 0.97,
  scaleY: 1.02,
} as const;

export const ELASTIC_MAX_PULL_BUTTON = 6;
export const ELASTIC_MAX_PULL_CARD = 5;
export const ELASTIC_SCROLL_CANCEL_DY_PX = 26;
export const WATER_DROP_RIPPLE_DURATION_MS = 450;

export const ELASTIC_PRESS_SELECTOR =
  'button:not(:disabled):not([aria-disabled="true"]):not([role="switch"]):not(.ios-no-press):not([data-liquid-managed="true"]), [role="button"]:not([aria-disabled="true"]):not(.ios-no-press):not([data-liquid-managed="true"]), .ios-card-press:not([aria-disabled="true"]):not([data-liquid-managed="true"])';

export interface ElasticDragState {
  x: number;
  y: number;
  pullScaleX: number;
  pullScaleY: number;
  combinedScaleX: number;
  combinedScaleY: number;
  shouldCancelForScroll: boolean;
}

/**
 * Computes directional rubber-band pull and jelly squash/stretch for a held pointer.
 * Keeps displacement smoothly clamped within ±6px (buttons) or ±5px (cards) and
 * detects intentional vertical scrolling so touch scroll is never impeded.
 */
export function computeElasticDragState(
  dx: number,
  dy: number,
  variant: ElasticPressVariant = 'button',
  pointerType: string = 'touch'
): ElasticDragState {
  const maxPull =
    variant === 'card' ? ELASTIC_MAX_PULL_CARD : ELASTIC_MAX_PULL_BUTTON;
  const baseSquash =
    variant === 'card' ? ELASTIC_CARD_SQUASH : ELASTIC_BUTTON_SQUASH;

  const isTouchLike = pointerType === 'touch' || pointerType === 'pen';
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  const shouldCancelForScroll =
    isTouchLike && absY > ELASTIC_SCROLL_CANCEL_DY_PX && absY > absX * 1.25;

  const rb = computeRubberBandOffset(dx, dy, maxPull, 0.34);

  return {
    x: rb.x,
    y: rb.y,
    pullScaleX: rb.scaleX,
    pullScaleY: rb.scaleY,
    combinedScaleX: Number((baseSquash.scaleX * rb.scaleX).toFixed(4)),
    combinedScaleY: Number((baseSquash.scaleY * rb.scaleY).toFixed(4)),
    shouldCancelForScroll,
  };
}

/**
 * Determines whether a DOM event target should activate the global elastic press effect.
 * Always ignores <canvas> game surfaces and disabled/opted-out elements.
 */
export function findElasticPressTarget(
  target: EventTarget | null
): HTMLElement | null {
  if (!target || typeof Element === 'undefined' || !(target instanceof Element)) {
    return null;
  }

  // Never intercept interactive game canvases or explicitly opted-out regions
  if (target.tagName === 'CANVAS' || target.closest('canvas, [data-no-elastic="true"]')) {
    return null;
  }

  const matched = target.closest<HTMLElement>(ELASTIC_PRESS_SELECTOR);
  if (!matched) return null;

  if (
    matched.hasAttribute('disabled') ||
    matched.getAttribute('aria-disabled') === 'true'
  ) {
    return null;
  }

  return matched;
}
