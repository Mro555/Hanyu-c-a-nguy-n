/**
 * Pure 3D Proximity Wave physics for the 18-Lesson Curriculum Sidebar (Mục lục).
 * Inspired by tactile 3D wave surfaces (deriva): smooth GPU-only translate3d/scale/rotateX
 * ripple across the hovered lesson row and its ±2 vertical neighbors at 60fps.
 */

export interface SidebarWaveTransform {
  translateX: number;
  translateZ: number;
  scale: number;
  rotateXDeg: number;
  /** 0..1 visual emphasis intensity (1 on directly hovered row, tapering across ±2 neighbors) */
  elevation: number;
  isDirectHover: boolean;
}

export interface SidebarWaveSpringState {
  /** Smoothly interpolated floating-point row index currently at the wave crest */
  currentFocus: number | null;
  /** 0..1 envelope amplitude (smoothly fades to 0 when pointer leaves the list) */
  strength: number;
  /** True while the animation loop still needs frames to settle */
  active: boolean;
}

export function createInitialSidebarWaveState(): SidebarWaveSpringState {
  return {
    currentFocus: null,
    strength: 0,
    active: false,
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function samplePiecewise(absDist: number, v0: number, v1: number, v2: number): number {
  if (absDist <= 0) return v0;
  if (absDist < 1) return lerp(v0, v1, absDist);
  if (absDist < 2) return lerp(v1, v2, absDist - 1);
  if (absDist < 3) return lerp(v2, 0, absDist - 2);
  return 0;
}

/**
 * Computes the exact 3D wave transform for a lesson row given the current wave crest focus
 * and overall wave envelope strength (0..1).
 * - |d| = 0: translateX(8px), scale(1.035), rotateX(0deg)
 * - |d| = 1: translateX(4px), scale(1.015), rotateX(±3deg)
 * - |d| = 2: translateX(1.5px), scale(1.004), rotateX(±1.1deg)
 * - |d| >= 3: flat resting state
 */
export function computeSidebarWaveTransform(
  itemIndex: number,
  waveFocus: number | null,
  strength: number
): SidebarWaveTransform {
  const clampedStrength = Math.max(0, Math.min(1, Number.isFinite(strength) ? strength : 0));
  if (waveFocus === null || !Number.isFinite(waveFocus) || clampedStrength <= 0.002) {
    return {
      translateX: 0,
      translateZ: 0,
      scale: 1,
      rotateXDeg: 0,
      elevation: 0,
      isDirectHover: false,
    };
  }

  const signedDist = itemIndex - waveFocus;
  const absDist = Math.abs(signedDist);

  if (absDist >= 3) {
    return {
      translateX: 0,
      translateZ: 0,
      scale: 1,
      rotateXDeg: 0,
      elevation: 0,
      isDirectHover: false,
    };
  }

  const translateX = samplePiecewise(absDist, 8, 4, 1.5) * clampedStrength;
  const translateZ = samplePiecewise(absDist, 14, 6, 2) * clampedStrength;
  const scaleDelta = samplePiecewise(absDist, 0.035, 0.015, 0.004) * clampedStrength;
  const elevation = samplePiecewise(absDist, 1, 0.45, 0.16) * clampedStrength;

  // Tilt neighbors away from the wave crest for authentic 3D wave curvature
  const tiltMagnitude = samplePiecewise(absDist, 0, 3, 1.1) * clampedStrength;
  const rotateXDeg = absDist < 0.05 ? 0 : Math.sign(signedDist) * tiltMagnitude;

  return {
    translateX,
    translateZ,
    scale: 1 + scaleDelta,
    rotateXDeg,
    elevation,
    isDirectHover: absDist < 0.48 && clampedStrength > 0.35,
  };
}

/**
 * Advances the wave spring one frame toward the hovered row index (or flattens to 0 when null).
 * Automatically sets `active: false` once settled so the RAF loop consumes zero CPU at rest.
 */
export function stepSidebarWaveSpring(
  state: SidebarWaveSpringState,
  targetIndex: number | null,
  focusDamping = 0.3,
  strengthDamping = 0.28
): SidebarWaveSpringState {
  if (targetIndex === null) {
    const nextStrength = state.strength * (1 - strengthDamping);
    if (nextStrength < 0.004) {
      return {
        currentFocus: null,
        strength: 0,
        active: false,
      };
    }
    return {
      currentFocus: state.currentFocus,
      strength: nextStrength,
      active: true,
    };
  }

  const nextFocus =
    state.currentFocus === null
      ? targetIndex
      : lerp(state.currentFocus, targetIndex, focusDamping);
  const nextStrength = lerp(state.strength, 1, strengthDamping);

  const focusSettled = Math.abs(nextFocus - targetIndex) < 0.003;
  const strengthSettled = Math.abs(1 - nextStrength) < 0.003;

  return {
    currentFocus: focusSettled ? targetIndex : nextFocus,
    strength: strengthSettled ? 1 : nextStrength,
    active: !(focusSettled && strengthSettled),
  };
}

/**
 * Formats a SidebarWaveTransform into a GPU-composited CSS transform string.
 */
export function formatWaveTransformCss(t: SidebarWaveTransform): string {
  if (t.elevation <= 0.001) {
    return 'translate3d(0px, 0px, 0px) scale(1) rotateX(0deg)';
  }
  return `translate3d(${t.translateX.toFixed(2)}px, 0px, ${t.translateZ.toFixed(2)}px) scale(${t.scale.toFixed(4)}) rotateX(${t.rotateXDeg.toFixed(2)}deg)`;
}
