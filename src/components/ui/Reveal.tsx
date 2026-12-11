"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { fadeUpVariants, MAVERA_VIEWPORT } from "@/lib/motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Subtle viewport reveal wrapper for editorial sections.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  return (
    <motion.div
      variants={fadeUpVariants}
      initial="hidden"
      whileInView="visible"
      viewport={MAVERA_VIEWPORT}
      transition={{ delay }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
