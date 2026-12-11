"use client";

import { useId } from "react";
import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/cn";
import { MAVERA_MOTION, type SignatureTone } from "@/lib/design-tokens";
import {
  MAVERA_M_HEIGHT,
  MAVERA_M_SIGNATURE_PATH,
  MAVERA_M_VIEWBOX,
  MAVERA_M_WIDTH,
} from "./mavera-m-vector";
import {
  SIGNATURE_TONE_CLASS,
  SignatureLineStatic,
} from "./SignatureLineStatic";

export type SignatureLineMode = "static" | "reveal" | "hover" | "scroll";

interface SignatureLineProps {
  mode?: SignatureLineMode;
  tone?: SignatureTone;
  /** Required when mode="scroll"; drives left-to-right organic M reveal */
  progress?: MotionValue<number>;
  /** Keeps the signature mark visible (e.g. for active navigation links) */
  active?: boolean;
  /** When true in hover mode, starts hidden until hovered, focused, or active */
  retracted?: boolean;
  className?: string;
}

function ScrollSignatureM({
  progress,
  tone,
}: {
  progress: MotionValue<number>;
  tone: SignatureTone;
}) {
  const clipId = useId();
  const revealX = useTransform(progress, [0, 1], [-MAVERA_M_WIDTH, 0]);

  return (
    <>
      <defs>
        <clipPath id={clipId}>
          <motion.rect
            x={0}
            y={0}
            width={MAVERA_M_WIDTH}
            height={MAVERA_M_HEIGHT}
            style={{ x: revealX }}
          />
        </clipPath>
      </defs>

      {/* Subtle ghost track */}
      <path
        d={MAVERA_M_SIGNATURE_PATH}
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        className={cn("opacity-20", SIGNATURE_TONE_CLASS[tone])}
      />

      {/* Synchronized progressive M fill */}
      <path
        d={MAVERA_M_SIGNATURE_PATH}
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        clipPath={`url(#${clipId})`}
        className={SIGNATURE_TONE_CLASS[tone]}
      />
    </>
  );
}

/**
 * Reusable Mavera Signature vector derived directly from the organic M form
 * of the official new logo (without the "burger" wordmark).
 */
export function SignatureLine({
  mode = "reveal",
  tone = "mustard",
  progress,
  active = false,
  retracted = false,
  className,
}: SignatureLineProps) {
  const prefersReducedMotion = useReducedMotion();
  const effectiveMode: SignatureLineMode = prefersReducedMotion ? "static" : mode;
  const clipId = useId();

  if (effectiveMode === "static" || effectiveMode === "hover") {
    return (
      <SignatureLineStatic
        mode={effectiveMode}
        tone={tone}
        active={active}
        retracted={retracted}
        className={className}
      />
    );
  }

  return (
    <svg
      viewBox={MAVERA_M_VIEWBOX}
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
      className={cn("h-5 w-7 shrink-0 overflow-visible", className)}
    >
      {effectiveMode === "scroll" && progress ? (
        <ScrollSignatureM progress={progress} tone={tone} />
      ) : (
        <>
          <defs>
            <clipPath id={clipId}>
              <motion.rect
                x={0}
                y={0}
                width={MAVERA_M_WIDTH}
                height={MAVERA_M_HEIGHT}
                initial={{ x: -MAVERA_M_WIDTH }}
                whileInView={{ x: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  duration: MAVERA_MOTION.revealDuration,
                  ease: MAVERA_MOTION.ease,
                }}
              />
            </clipPath>
          </defs>
          <path
            d={MAVERA_M_SIGNATURE_PATH}
            fill="currentColor"
            fillRule="evenodd"
            clipRule="evenodd"
            clipPath={`url(#${clipId})`}
            className={SIGNATURE_TONE_CLASS[tone]}
          />
        </>
      )}
    </svg>
  );
}
