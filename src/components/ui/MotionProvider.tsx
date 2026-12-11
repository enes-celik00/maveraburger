"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";

interface MotionProviderProps {
  children: ReactNode;
}

/**
 * Global Motion configuration respecting the visitor's reduced-motion preference.
 */
export function MotionProvider({ children }: MotionProviderProps) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
