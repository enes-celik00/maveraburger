import { cn } from "@/lib/cn";
import type { SignatureTone } from "@/lib/design-tokens";
import {
  MAVERA_M_HEIGHT,
  MAVERA_M_VIEWBOX,
  MAVERA_M_WIDTH,
} from "./mavera-m-vector";
import { MAVERA_M_SYMBOL_ID } from "./SignatureSprite";

export const SIGNATURE_TONE_CLASS: Record<SignatureTone, string> = {
  mustard: "text-mavera-mustard",
  red: "text-mavera-red",
  cream: "text-mavera-cream",
  coffee: "text-mavera-coffee",
  white: "text-white",
};

export interface SignatureLineStaticProps {
  mode?: "static" | "hover";
  tone?: SignatureTone;
  active?: boolean;
  retracted?: boolean;
  className?: string;
}

/**
 * Lightweight, zero-Motion Mavera M signature mark for static and CSS-hover
 * contexts (Header, Footer, MobileNav, DigitalMenu, Showcase).
 * References the single shared SVG symbol to avoid repeating the 8.5 KB vector path.
 */
export function SignatureLineStatic({
  mode = "static",
  tone = "mustard",
  active = false,
  retracted = false,
  className,
}: SignatureLineStaticProps) {
  return (
    <svg
      viewBox={MAVERA_M_VIEWBOX}
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
      className={cn("h-5 w-7 shrink-0 overflow-visible", className)}
    >
      {mode === "hover" ? (
        <use
          href={`#${MAVERA_M_SYMBOL_ID}`}
          width={MAVERA_M_WIDTH}
          height={MAVERA_M_HEIGHT}
          className={cn(
            "transition-[clip-path,opacity] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
            active
              ? "opacity-100 [clip-path:inset(0_0%_0_0)]"
              : retracted
                ? "opacity-0 [clip-path:inset(0_100%_0_0)] group-hover:opacity-100 group-hover:[clip-path:inset(0_0%_0_0)] group-focus-visible:opacity-100 group-focus-visible:[clip-path:inset(0_0%_0_0)]"
                : "[clip-path:inset(0_28%_0_0)] group-hover:[clip-path:inset(0_0%_0_0)] group-focus-visible:[clip-path:inset(0_0%_0_0)]",
            SIGNATURE_TONE_CLASS[tone]
          )}
        />
      ) : (
        <use
          href={`#${MAVERA_M_SYMBOL_ID}`}
          width={MAVERA_M_WIDTH}
          height={MAVERA_M_HEIGHT}
          className={cn(
            retracted && !active ? "opacity-0" : "opacity-100",
            SIGNATURE_TONE_CLASS[tone]
          )}
        />
      )}
    </svg>
  );
}
