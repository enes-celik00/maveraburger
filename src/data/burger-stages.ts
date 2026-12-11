import type { SignatureTone } from "@/lib/design-tokens";

export interface HeroNarrativeBeat {
  id: string;
  /** Playback progress window [start, end) */
  range: [number, number];
  stepLabel: string;
  chapterName: string;
  headline: string;
  subtitle: string;
  accent: SignatureTone;
  isFinal?: boolean;
}

export const HERO_VIDEO = {
  alphaSrc: "/videos/mavera-burger-new-alpha-stage-Enes.mp4",
  posterImage: "/images/burger-stage-new-poster.webp",
  fallbackImage: "/images/burger-stage-new-final.webp",
  fallbackAlt: "Susamlı üst ekmeğiyle tamamlanmış Mavera Burger",
  durationSeconds: 9.1,
} as const;

/**
 * Narrative beats synchronized to the real assembly stages of mavera-burger-new-alpha-stage.mp4 (9.1s).
 */
export const HERO_BEATS: HeroNarrativeBeat[] = [
  {
    id: "start",
    range: [0, 0.27],
    stepLabel: "01",
    chapterName: "Başlangıç",
    headline: "Her şey burada başlar.",
    subtitle: "Kızarmış alt ekmek, imza sos ve taze turşu.",
    accent: "mustard",
  },
  {
    id: "patty",
    range: [0.27, 0.38],
    stepLabel: "02",
    chapterName: "Mühür",
    headline: "Lezzetin kalbi.",
    subtitle: "Yüksek ateşte mühürlenmiş sulu dana köfte.",
    accent: "cream",
  },
  {
    id: "layers",
    range: [0.38, 0.62],
    stepLabel: "03",
    chapterName: "Denge",
    headline: "Kat kat lezzet.",
    subtitle: "Eriyen peynir ve karamelize soğan uyumu.",
    accent: "mustard",
  },
  {
    id: "crispy",
    range: [0.62, 0.77],
    stepLabel: "04",
    chapterName: "Doku",
    headline: "Çıtır bir dokunuş.",
    subtitle: "Altın rengi ince kesim çıtır patatesler.",
    accent: "red",
  },
  {
    id: "final",
    range: [0.77, 1.01],
    stepLabel: "05",
    chapterName: "İmza Sunum",
    headline: "İmza lezzet hazır.",
    subtitle: "Susamlı üst ekmekle tamamlanan Mavera deneyimi.",
    accent: "mustard",
    isFinal: true,
  },
];
