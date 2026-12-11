/**
 * Mavera Signature Design — Central Design Tokens
 *
 * Global Brand Color Strategy:
 * - Brand Burgundy (#641F2B):       ~45% — Primary brand identity & flagship surfaces
 * - Cream & Warm Cream (#F4EBDD / #E6DCCD): ~45% — Airy editorial content areas
 * - Dark Coffee (#3A2418):          ~5%  — Typographic ink & warm subtle accents
 * - Mustard (#C89A2B):              ~5%  — Selected highlights, primary CTAs, signature accents
 */

export const MAVERA_COLORS = {
  red: "#641F2B",
  redHover: "#521822",
  redDeep: "#43131C",
  cream: "#F4EBDD",
  creamWarm: "#E6DCCD",
  coffee: "#3A2418",
  mustard: "#C89A2B",
  white: "#FFFFFF",
} as const;

export const MAVERA_COLOR_MIX = {
  redRatio: 0.45,
  creamRatio: 0.45,
  coffeeRatio: 0.05,
  mustardRatio: 0.05,
} as const;

export const MAVERA_SPACING = {
  containerMax: "80rem",
} as const;

export const MAVERA_MOTION = {
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
  chapterDuration: 0.32,
  revealDuration: 0.6,
} as const;

export type SignatureTone = "mustard" | "red" | "cream" | "coffee" | "white";
