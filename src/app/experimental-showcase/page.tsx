import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MaveraImageAccordion } from "@/components/showcase/MaveraImageAccordion";
import { Container } from "@/components/ui/Container";
import { BRAND } from "@/data/brand";

export const metadata: Metadata = {
  title: "Deneysel Vitrin — MAVERA Image Accordion",
  description: `${BRAND.name} yeni nesil MAVERA Image Accordion ürün vitrini deneysel önizleme sayfası.`,
  robots: {
    index: false,
    follow: false,
  },
};

export default function ExperimentalShowcasePage() {
  return (
    <div className="flex flex-1 flex-col bg-mavera-red text-mavera-cream">
      {/* Subtle Experimental Preview Header Bar */}
      <div className="border-b border-mavera-cream/14 bg-mavera-red-deep/80">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs text-mavera-cream/78">
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-mavera-mustard" />
            <span>
              Deneysel Önizleme: MAVERA Image Accordion (Ana sayfa vitrini korunmaktadır)
            </span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-mavera-mustard transition-colors hover:text-mavera-cream"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ana Sayfaya Dön</span>
          </Link>
        </Container>
      </div>

      {/* Main MAVERA Image Accordion Showcase */}
      <MaveraImageAccordion headingAs="h1" />
    </div>
  );
}
