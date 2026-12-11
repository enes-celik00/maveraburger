"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { SignatureLine } from "@/components/signature";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { BRAND } from "@/data/brand";
import { MAVERA_MOTION } from "@/lib/design-tokens";
import { MAVERA_VIEWPORT } from "@/lib/motion";

const EDITORIAL_PILLARS = [
  {
    index: "01",
    title: BRAND.about.missionTitle,
    body: BRAND.about.missionBody,
  },
  {
    index: "02",
    title: BRAND.about.visionTitle,
    body: BRAND.about.visionBody,
  },
] as const;

/**
 * Editorial Story Section (#hakkimizda):
 * Cream (#F4EBDD) Hakkımızda asymmetric spread with Mavera interior photography,
 * transitioning into a compact Warm Cream (#E6DCCD) Mission & Vision band and
 * bridged into Brand Red (#A30A0A) Ürünlerimiz via an organic M-inspired curve.
 */
export function BrandIntroSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="hakkimizda"
      aria-labelledby="hakkimizda-baslik"
      className="relative w-full scroll-mt-[var(--header-height)] bg-mavera-cream bg-paper-grain text-mavera-coffee"
    >
      {/* Subtle threshold transitioning from Hero (#A30A0A) to Cream (#F4EBDD) */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-2 w-full bg-gradient-to-b from-mavera-red/12 to-transparent"
      />

      <Container className="py-12 sm:py-16 lg:py-20">
        {/* TOP SPREAD — Cream Left Story + Brand-Red Right Editorial Visual Plate */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          <Reveal className="flex flex-col items-start text-left lg:col-span-7">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-mavera-red">
              <span
                aria-hidden="true"
                className="inline-block h-[1.5px] w-5 -rotate-6 bg-mavera-mustard"
              />
              <span>{BRAND.about.eyebrow}</span>
            </div>

            <h2
              id="hakkimizda-baslik"
              className="mt-3.5 font-display text-[2rem] font-bold leading-[1.06] tracking-[-0.025em] text-mavera-red sm:text-[2.6rem] lg:text-[3.25rem]"
            >
              Lezzetin ardındaki{" "}
              <span className="font-semibold italic text-mavera-coffee">
                hikâye.
              </span>
            </h2>

            <SignatureLine
              mode="reveal"
              tone="red"
              className="mt-4 h-7 w-10"
            />

            <p className="mt-5 max-w-[46ch] font-display text-[1.15rem] font-medium leading-[1.45] text-mavera-coffee sm:text-[1.28rem]">
              {BRAND.about.lead}
            </p>

            <p className="mt-3.5 max-w-[54ch] text-[0.975rem] leading-[1.7] text-mavera-coffee/84 sm:text-base">
              {BRAND.about.body}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-6">
              <Link
                href="/#urunlerimiz"
                className="group inline-flex min-h-11 items-center gap-2.5 rounded-full bg-mavera-red px-6 py-2.5 text-sm font-semibold tracking-tight text-mavera-cream transition-colors duration-200 hover:bg-mavera-red-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-mavera-mustard"
              >
                <span>Ürünleri İncele</span>
                <ArrowRight
                  className="h-4 w-4 text-mavera-mustard transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <Link
                href="/menu"
                className="group inline-flex min-h-11 flex-col items-start justify-center py-1 text-sm font-semibold text-mavera-red transition-colors hover:text-mavera-red-deep"
              >
                <span>Menüyü Keşfet</span>
                <SignatureLine
                  mode="hover"
                  tone="red"
                  retracted
                  className="mt-0.5 h-3.5 w-6"
                />
              </Link>
            </div>
          </Reveal>

          {/* Right Column: Editorial 4:5 Restaurant Interior Photograph */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MAVERA_VIEWPORT}
            transition={{
              duration: 0.55,
              ease: MAVERA_MOTION.ease,
            }}
            className="lg:col-span-5"
          >
            <figure className="mx-auto w-full max-w-[440px] lg:mx-0 lg:max-w-none">
              <div className="relative aspect-[4/5] w-full overflow-hidden border border-mavera-red/12 bg-mavera-cream-warm/45">
                <Image
                  src="/images/mavera-interior.webp"
                  alt="Mavera Burger restoran iç mekânı; sıcak sarkıt ve aplik aydınlatmalı duvarlar, bordo oturma bankı, hardal sarısı sandalyeler, ahşap masalar ve desenli zemin"
                  width={1122}
                  height={1402}
                  loading="lazy"
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 440px, 500px"
                  className="h-full w-full object-cover object-center"
                />
              </div>

              <figcaption className="mt-3.5 flex items-center justify-between gap-4 border-t border-mavera-red/14 pt-2.5">
                <span className="text-xs font-medium tracking-[0.04em] text-mavera-coffee/82 sm:text-[0.8125rem]">
                  Mavera Salon
                </span>
                <SignatureLine
                  mode="reveal"
                  tone="red"
                  className="h-4 w-6 shrink-0 opacity-85"
                />
              </figcaption>
            </figure>
          </motion.div>
        </div>

        {/* COMPACT TYPOGRAPHY-LED MISSION & VISION BAND — Warm Cream (#E6DCCD) */}
        <div className="mt-11 bg-mavera-cream-warm bg-paper-grain sm:mt-13">
          <div className="grid grid-cols-1 divide-y divide-mavera-red/16 md:grid-cols-2 md:divide-x md:divide-y-0">
            {EDITORIAL_PILLARS.map((pillar, idx) => (
              <Reveal
                key={pillar.index}
                delay={idx * 0.06}
                className="px-6 py-7 sm:px-9 sm:py-8 lg:px-10 lg:py-9"
              >
                <article className="flex flex-col items-start text-left">
                  <div className="flex w-full items-center gap-4">
                    <span className="font-display text-sm font-semibold italic tabular-nums text-mavera-mustard">
                      {pillar.index}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-px flex-1 bg-mavera-red/20"
                    />
                  </div>

                  <h3 className="mt-3.5 font-display text-[1.4rem] font-bold leading-tight tracking-tight text-mavera-red sm:text-[1.6rem]">
                    {pillar.title}
                  </h3>

                  <p className="mt-2 max-w-[44ch] text-[0.95rem] leading-[1.65] text-mavera-coffee/86 sm:text-base">
                    {pillar.body}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>

      {/* Organic M-Inspired Wave Brand Transition into Brand-Red Ürünlerimiz */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative h-10 w-full overflow-hidden sm:h-14"
      >
        <svg
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0,48 C240,14 480,10 680,34 C880,54 1140,8 1440,16 L1440,56 L0,56 Z"
            className="fill-mavera-red"
          />
          <path
            d="M0,43 C240,9 480,5 680,29 C880,49 1140,3 1440,11"
            fill="none"
            stroke="#C89A2B"
            strokeWidth="1.5"
            strokeOpacity="0.6"
          />
        </svg>
      </div>
    </section>
  );
}
