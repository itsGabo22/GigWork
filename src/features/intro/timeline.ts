/**
 * Intro timeline (seconds, measured from the moment the scene is ready). Shared by the 3D scene,
 * the 2D fallback and the overlay so all three stay in sync. Total ≈ 3 s.
 */
export const T = {
  /** Static splash mark retreats into depth while the scene fades in. */
  handoff: 0.35,
  /** G flies in from depth and settles with an overshoot. */
  gIn: { start: 0.15, end: 1.05 },
  /** Briefcase pops inside the G. */
  briefcase: { start: 0.75, end: 1.25 },
  /** Speed lines sweep in from the left, staggered. */
  lines: { start: 0.95, stagger: 0.11, duration: 0.45 },
  /** Soft light sweep across the G. */
  sweep: { start: 1.45, end: 2.15 },
  /** Crossfade to the flat logo + wordmark + tagline. */
  finale: { start: 2.05, duration: 0.45 },
  /** Overlay fades out to the first screen. */
  exit: { start: 2.85, duration: 0.35 },
  /** Reduced motion: static fade timings. */
  reduced: { finale: 0.25, exit: 1.35, fade: 0.35 },
  /** Give up on GL if the canvas isn't ready by then (→ 2D fallback). */
  glTimeout: 2.0,
} as const;

/** Size of the mark (dp) relative to the screen width, shared by 3D, 2D and the finale. */
export const MARK_WIDTH_RATIO = 0.6;
/** Mark width / height in mark units (from scripts/brand/geometry.mjs). */
export const MARK_UNITS = { width: 2.64, height: 2.0 } as const;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const progress = (t: number, start: number, end: number) =>
  clamp01((t - start) / (end - start));
export const easeOutCubic = (x: number) => 1 - (1 - x) ** 3;
/** Overshoot easing (Penner's back-out). */
export const easeOutBack = (x: number, s = 1.9) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2;
