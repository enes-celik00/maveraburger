import type { Transition, Variants } from "motion/react";
import { MAVERA_MOTION } from "@/lib/design-tokens";

/**
 * Standard editorial easing curve for smooth, restrained motion.
 */
export const MAVERA_EASE = MAVERA_MOTION.ease;

export const MAVERA_TRANSITION: Transition = {
  duration: 0.55,
  ease: MAVERA_EASE,
};

export const MAVERA_VIEWPORT = {
  once: true,
  amount: 0.08,
} as const;

export const fadeUpVariants: Variants = {
  hidden: { opacity: 1, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: MAVERA_TRANSITION,
  },
};
