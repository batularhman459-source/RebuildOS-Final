import type { Transition } from 'motion/react';

/**
 * One motion system for the whole app. Every animation picks from these, so things
 * move the same way everywhere. Mirrors the --ease and --dur-* tokens in tokens.css.
 *
 *  - Things that follow a finger or move across the screen use springs (no bounce),
 *    so they keep the speed of the gesture and settle like iOS.
 *  - Things that appear use a short ease-out: quick start, soft landing.
 *  - Celebrations (a star, a count) may overshoot a little. Nothing else does.
 */

/** Quick start, long soft settle (CSS: --ease). */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
/** For things leaving: they speed up as they go. */
export const EASE_IN = [0.4, 0, 1, 1] as const;

export const DURATION = {
  /** Taps, ticks, small changes. */
  fast: 0.16,
  /** Things appearing or leaving. */
  base: 0.28,
  /** Bigger moments (a title, a full screen). */
  slow: 0.45,
} as const;

/** Pages sliding, sheets, the tour spotlight: iOS-like, no bounce. */
export const SPRING_MOVE: Transition = { type: 'spring', duration: 0.42, bounce: 0 };
/** Small things settling after a drag or a layout change. */
export const SPRING_SNAP: Transition = { type: 'spring', duration: 0.3, bounce: 0 };
/** Celebrations only: a star landing, a number ticking up. */
export const SPRING_POP: Transition = { type: 'spring', duration: 0.55, bounce: 0.35 };

export const APPEAR: Transition = { duration: DURATION.base, ease: EASE_OUT };
export const LEAVE: Transition = { duration: DURATION.fast, ease: EASE_IN };

/** Content arriving on a screen: a small rise and fade, staggered a little. */
export const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { ...APPEAR, delay },
});

/** Stagger for lists of things arriving together. */
export const STAGGER = 0.04;
