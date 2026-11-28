import type { Variants } from 'framer-motion';

/**
 * Shared Motion System — single source of truth for all GhostProof animations.
 * Uses transform & opacity only; respects prefers-reduced-motion via MotionConfig.
 */

export const MOTION_DURATION = {
  fast: 0.12,
  base: 0.2,
  slow: 0.35,
  countUp: 0.75,
} as const;

export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SPRING_TACTILE = {
  type: 'spring' as const,
  stiffness: 400,
  damping: 32,
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: MOTION_DURATION.base, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    transition: { duration: MOTION_DURATION.fast, ease: EASE_OUT },
  },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATION.base, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    y: 4,
    transition: { duration: MOTION_DURATION.fast, ease: EASE_OUT },
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.98 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: MOTION_DURATION.base, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    transition: { duration: MOTION_DURATION.fast, ease: EASE_OUT },
  },
};

export const popoverScale: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: -4 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: MOTION_DURATION.fast, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: -4,
    transition: { duration: MOTION_DURATION.fast, ease: EASE_OUT },
  },
};

export const drawerLeft: Variants = {
  hidden: { x: '-100%', opacity: 0.9 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: MOTION_DURATION.base, ease: EASE_OUT },
  },
  exit: {
    x: '-100%',
    opacity: 0.9,
    transition: { duration: MOTION_DURATION.base, ease: EASE_OUT },
  },
};

export function staggerRowTransition(index: number, cap = 8) {
  return {
    duration: MOTION_DURATION.base,
    ease: EASE_OUT,
    delay: Math.min(index, cap) * 0.05,
  };
}
