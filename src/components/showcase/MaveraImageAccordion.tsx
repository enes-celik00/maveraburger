"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { SignatureLineStatic } from "@/components/signature/SignatureLineStatic";
import {
  ACCORDION_PRODUCTS,
  type ShowcaseProduct,
} from "@/data/showcase-products";
import { cn } from "@/lib/cn";

const HOVER_INTENT_MS = 95;
const DRAG_THRESHOLD_PX = 8;

interface MaveraImageAccordionProps {
  products?: ShowcaseProduct[];
  sectionId?: string;
  headingAs?: "h1" | "h2";
}

/**
 * MAVERA Image Accordion
 * - Başlangıçta hiçbir panel açık değildir (`activeId = null`); tüm paneller eşit genişlikte başlar.
 * - Tüm burgerlerin üst ekmek tepe noktaları ortak yatay hizada hizalanır; doğal en-boy oranları korunur.
 * - Kapalı paneller hafif WebP önizleme varyantını (`thumbSrc`), açık panel yüksek çözünürlüklü WebP'yi (`imageSrc`) yükler.
 * - Fare vitrin dışına çıktığında veya Escape tuşuna basıldığında tüm paneller başlangıç durumuna döner.
 */
export function MaveraImageAccordion({
  products = ACCORDION_PRODUCTS,
  sectionId = "urunlerimiz",
  headingAs = "h2",
}: MaveraImageAccordionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const desktopPanelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerGestureRef = useRef<{
    x: number;
    y: number;
    scrollLeft: number;
    moved: boolean;
  } | null>(null);

  const [isNearViewport, setIsNearViewport] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || isNearViewport) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "220px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isNearViewport]);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const activeIndex = activeId
    ? products.findIndex((p) => p.id === activeId)
    : -1;
  const activeProduct = activeIndex >= 0 ? products[activeIndex] : null;
  const totalCount = products.length;
  const totalLabel = String(totalCount).padStart(2, "0");

  const cancelHoverTimer = useCallback(() => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (activeId === null) return;
    const onWindowKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        cancelHoverTimer();
        setActiveId(null);
      }
    };
    window.addEventListener("keydown", onWindowKeyDown);
    return () => window.removeEventListener("keydown", onWindowKeyDown);
  }, [activeId, cancelHoverTimer]);

  const scheduleHoverOpen = useCallback(
    (id: string) => {
      cancelHoverTimer();
      hoverTimerRef.current = setTimeout(() => {
        setActiveId(id);
      }, HOVER_INTENT_MS);
    },
    [cancelHoverTimer]
  );

  const handleDesktopTrackLeave = useCallback(() => {
    cancelHoverTimer();
    setActiveId(null);
  }, [cancelHoverTimer]);

  const handleDesktopPanelClick = useCallback(
    (id: string) => {
      cancelHoverTimer();
      setActiveId(id);
    },
    [cancelHoverTimer]
  );

  const handleMobilePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const track = mobileTrackRef.current;
      pointerGestureRef.current = {
        x: e.clientX,
        y: e.clientY,
        scrollLeft: track?.scrollLeft ?? 0,
        moved: false,
      };
    },
    []
  );

  const handleMobilePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const g = pointerGestureRef.current;
      if (!g || g.moved) return;
      const track = mobileTrackRef.current;
      const scrollDelta = Math.abs((track?.scrollLeft ?? 0) - g.scrollLeft);
      if (
        Math.abs(e.clientX - g.x) > DRAG_THRESHOLD_PX ||
        Math.abs(e.clientY - g.y) > DRAG_THRESHOLD_PX ||
        scrollDelta > 4
      ) {
        g.moved = true;
      }
    },
    []
  );

  const handleMobilePointerCancel = useCallback(() => {
    pointerGestureRef.current = null;
  }, []);

  const selectMobileProduct = useCallback(
    (id: string | null) => {
      setActiveId(id);
      if (!id) return;
      const track = mobileTrackRef.current;
      const idx = products.findIndex((p) => p.id === id);
      if (track && idx >= 0) {
        const isSm = window.innerWidth >= 640;
        const isMd = window.innerWidth >= 768;
        const closedW = isMd ? 80 : isSm ? 72 : 66;
        const expandedW = isMd ? 372 : isSm ? 332 : 276;
        const targetLeft = Math.max(
          0,
          idx * closedW - (track.clientWidth - expandedW) / 2
        );
        track.scrollTo({
          left: targetLeft,
          behavior: "smooth",
        });
      }
    },
    [products]
  );

  const handleMobilePanelTap = useCallback(
    (id: string) => {
      const g = pointerGestureRef.current;
      pointerGestureRef.current = null;
      if (g?.moved) return;
      selectMobileProduct(activeId === id ? null : id);
    },
    [activeId, selectMobileProduct]
  );

  const stepProduct = useCallback(
    (delta: 1 | -1, isMobile = false) => {
      if (products.length === 0) return;
      const baseIdx = activeIndex >= 0 ? activeIndex : delta === 1 ? -1 : 0;
      const nextIdx = (baseIdx + delta + products.length) % products.length;
      const nextId = products[nextIdx].id;
      if (isMobile) {
        selectMobileProduct(nextId);
      } else {
        setActiveId(nextId);
      }
    },
    [activeIndex, products, selectMobileProduct]
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key === "Escape") {
        if (activeId !== null) {
          event.preventDefault();
          cancelHoverTimer();
          setActiveId(null);
        }
        return;
      }

      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        const delta = event.key === "ArrowRight" ? 1 : -1;
        const baseIdx = activeIndex >= 0 ? activeIndex : delta === 1 ? -1 : 0;
        const nextIdx = (baseIdx + delta + products.length) % products.length;
        const nextId = products[nextIdx].id;
        desktopPanelRefs.current[nextId]?.focus();
        if (activeId !== null) {
          setActiveId(nextId);
        }
      } else if (event.key === "Home") {
        event.preventDefault();
        const firstId = products[0]?.id;
        if (firstId) {
          desktopPanelRefs.current[firstId]?.focus();
          if (activeId !== null) setActiveId(firstId);
        }
      } else if (event.key === "End") {
        event.preventDefault();
        const lastId = products[products.length - 1]?.id;
        if (lastId) {
          desktopPanelRefs.current[lastId]?.focus();
          if (activeId !== null) setActiveId(lastId);
        }
      }
    },
    [activeId, activeIndex, cancelHoverTimer, products]
  );

  if (products.length === 0) {
    return null;
  }

  const HeadingTag = headingAs;
  const progressPercent =
    activeIndex >= 0 ? ((activeIndex + 1) / totalCount) * 100 : 0;

  return (
    <section
      ref={sectionRef}
      id={sectionId}
      aria-labelledby={`${sectionId}-baslik`}
      aria-roledescription="MAVERA ürün vitrini"
      onKeyDown={handleKeyDown}
      className="relative w-full scroll-mt-[var(--header-height)] overflow-x-clip bg-mavera-red bg-paper-grain text-mavera-cream focus:outline-none"
    >
      {/* Genişletilmiş vitrin konteyneri (yalnızca bu bölümün genişliği) */}
      <div className="mx-auto w-full max-w-[94rem] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        {/* TOP EDITORIAL BAR */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-mavera-cream/16 pb-5 lg:mb-8">
          <div>
            <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-mavera-mustard">
              <span
                aria-hidden="true"
                className="inline-block h-[1.5px] w-5 -rotate-6 bg-mavera-mustard"
              />
              <span>Mavera Seçkisi</span>
            </div>
            <HeadingTag
              id={`${sectionId}-baslik`}
              className="mt-2 font-display text-2xl font-bold tracking-tight text-mavera-cream sm:text-3xl lg:text-[2.35rem]"
            >
              Mutfaktan Seçkiler
            </HeadingTag>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <div
              aria-live="polite"
              className="flex items-baseline gap-1.5 font-display tabular-nums"
            >
              <span className="text-xl font-semibold italic text-mavera-mustard sm:text-2xl">
                {activeProduct ? activeProduct.indexLabel : "—"}
              </span>
              <span className="text-sm text-mavera-cream/75">
                / {totalLabel}
              </span>
            </div>

            <Link
              href="/menu"
              className="group hidden min-h-10 flex-col items-start justify-center py-1 text-sm font-semibold text-mavera-cream transition-colors hover:text-mavera-mustard focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mavera-mustard sm:inline-flex"
            >
              <span className="inline-flex items-center gap-2">
                <span>Menüyü İncele</span>
                <ArrowRight
                  className="h-4 w-4 text-mavera-mustard transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
              <SignatureLineStatic
                mode="hover"
                tone="mustard"
                retracted
                className="mt-0.5 h-3.5 w-6"
              />
            </Link>
          </div>
        </div>

        {/* ── DESKTOP (lg+): TÜM PANELLER EŞİT GENİŞLİKTE KAPALI BAŞLAR ─────────────────── */}
        <div className="hidden lg:block">
          <div
            role="region"
            aria-label="Mavera burger vitrini"
            onMouseLeave={handleDesktopTrackLeave}
            className="flex h-[540px] w-full overflow-hidden border-y border-mavera-cream/16 xl:h-[580px]"
          >
            {products.map((product) => {
              const isActive = product.id === activeProduct?.id;
              const isAnyActive = activeProduct !== null;

              return (
                <button
                  key={product.id}
                  ref={(el) => {
                    desktopPanelRefs.current[product.id] = el;
                  }}
                  type="button"
                  aria-expanded={isActive}
                  aria-label={`${product.indexLabel}. ${product.title} · ${product.category} — ${product.description}`}
                  onMouseEnter={() => scheduleHoverOpen(product.id)}
                  onClick={() => handleDesktopPanelClick(product.id)}
                  className={cn(
                    "group relative flex h-full cursor-pointer flex-col overflow-hidden border-l border-mavera-cream/14 text-left first:border-l-0",
                    "transition-[flex-grow,background-color] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    "focus-visible:z-30 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-mavera-mustard",
                    isActive
                      ? "min-w-[380px] flex-[9.2_1_0%] bg-transparent xl:min-w-[460px]"
                      : isAnyActive
                        ? "min-w-[36px] flex-[1_1_0%] bg-mavera-red-deep/20 hover:bg-mavera-red-deep/5 xl:min-w-[46px]"
                        : "min-w-[44px] flex-[1_1_0%] bg-transparent hover:bg-mavera-red-hover/35"
                  )}
                >
                  {/* TOP AREA: Closed Rotated Label vs Expanded Product Info */}
                  <div className="relative z-20 h-[168px] w-full shrink-0 px-3 pt-4 xl:h-[178px] xl:px-6 xl:pt-5">
                    {/* Closed Strip Label */}
                    <div
                      aria-hidden={isActive}
                      className={cn(
                        "absolute inset-x-0 top-4 flex flex-col items-center gap-2 transition-opacity duration-200 motion-reduce:transition-none",
                        isActive
                          ? "pointer-events-none opacity-0"
                          : "opacity-100"
                      )}
                    >
                      <span className="font-display text-[10px] font-semibold italic tabular-nums text-mavera-mustard">
                        {product.indexLabel}
                      </span>
                      <span className="[writing-mode:vertical-rl] rotate-180 max-h-[126px] overflow-hidden text-ellipsis whitespace-nowrap text-[11px] font-medium tracking-[0.11em] text-mavera-cream/78 transition-colors group-hover:text-mavera-cream">
                        {product.title}
                      </span>
                    </div>

                    {/* Expanded Panel Header */}
                    <div
                      className={cn(
                        "flex h-full flex-col justify-start transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none",
                        isActive
                          ? "translate-y-0 opacity-100 delay-75"
                          : "pointer-events-none translate-y-2 opacity-0"
                      )}
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-mavera-mustard">
                        {product.indexLabel} · {product.category}
                      </span>

                      <h3 className="mt-1.5 font-display text-[1.7rem] font-bold leading-[1.08] tracking-[-0.02em] text-mavera-cream xl:text-[2.05rem]">
                        {product.title}
                      </h3>

                      <p className="mt-2.5 max-w-[38ch] text-[0.875rem] leading-[1.58] text-mavera-cream/88 xl:text-[0.935rem]">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  {/* BURGER STAGE: Üst ekmek tepe noktaları `origin-top` ile aynı yatay seviyeden başlar */}
                  <div className="relative z-10 w-full flex-1">
                    {/* Subtle ambient lift behind burger */}
                    <div
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none",
                        isActive ? "opacity-100" : "opacity-35"
                      )}
                      style={{
                        background:
                          "radial-gradient(ellipse 68% 66% at 50% 44%, rgba(244,235,221,0.06) 0%, rgba(244,235,221,0.02) 46%, transparent 74%)",
                      }}
                    />

                    {/* Fixed-width centered container aligned at top-2 with top-center scale origin */}
                    <div
                      className={cn(
                        "pointer-events-none absolute top-2 left-1/2 flex w-[266px] items-start justify-center transition-[transform,opacity,filter] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none xl:w-[300px]",
                        isActive
                          ? "opacity-100 brightness-100"
                          : isAnyActive
                            ? "opacity-68 brightness-[0.88] group-hover:opacity-92"
                            : "opacity-94 brightness-96 group-hover:opacity-100"
                      )}
                      style={{
                        transformOrigin: "top center",
                        transform: `translateX(calc(-50% + ${product.visualAlign.offsetX}px)) translateY(${product.visualAlign.offsetY}px) scale(${isActive ? product.visualAlign.openScale : product.visualAlign.closedScale})`,
                      }}
                    >
                      {/* Lightweight strip thumbnail (always underneath to avoid blank flicker) */}
                      {isNearViewport && (
                        <Image
                          src={product.thumbSrc}
                          alt={isActive ? "" : product.title}
                          aria-hidden={isActive}
                          width={product.width}
                          height={product.height}
                          loading="lazy"
                          sizes="320px"
                          className="h-auto w-full object-contain object-top"
                        />
                      )}

                      {/* High-res WebP loaded on demand ONLY when panel is active */}
                      {isNearViewport && isActive && (
                        <Image
                          src={product.imageSrc}
                          alt={product.imageAlt}
                          width={product.width}
                          height={product.height}
                          loading="eager"
                          sizes="(max-width: 1280px) 360px, 420px"
                          className="absolute top-0 left-0 h-auto w-full object-contain object-top"
                        />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Desktop Footer Controls & Hint */}
          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => stepProduct(-1, false)}
                aria-label="Önceki burger"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-mavera-cream/26 bg-mavera-red text-mavera-cream transition-colors duration-200 hover:border-mavera-mustard hover:bg-mavera-red-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => stepProduct(1, false)}
                aria-label="Sonraki burger"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-mavera-cream/26 bg-mavera-red text-mavera-cream transition-colors duration-200 hover:border-mavera-mustard hover:bg-mavera-red-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="ml-1 flex items-center gap-2.5">
                <div className="h-[2px] w-28 overflow-hidden rounded-full bg-mavera-cream/20">
                  <div
                    className="h-full rounded-full bg-mavera-mustard transition-[width] duration-300 ease-out"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="font-display text-xs italic text-mavera-cream/75">
                  {activeProduct
                    ? activeProduct.title
                    : `${totalLabel} seçili burger — incelemek için üzerine gelin`}
                </span>
              </div>
            </div>

            <p className="text-xs tracking-[0.06em] text-mavera-cream/75">
              {activeProduct
                ? "Kapatmak için fareyi dışarı çıkarın veya Esc tuşuna basın"
                : "Enter / Space ile açın · Ok tuşlarıyla gezin"}
            </p>
          </div>
        </div>

        {/* ── MOBILE & TABLET (< lg): YATAY KAYDIRILABİLİR, DOKUNARAK AÇILAN ACCORDION ── */}
        <div className="lg:hidden">
          <div
            ref={mobileTrackRef}
            role="region"
            aria-label="Mavera burger vitrini"
            onPointerDown={handleMobilePointerDown}
            onPointerMove={handleMobilePointerMove}
            onPointerCancel={handleMobilePointerCancel}
            className="showcase-scroll-track flex h-[460px] w-full flex-nowrap overflow-x-auto overscroll-x-contain border-y border-mavera-cream/16 sm:h-[490px] md:h-[510px]"
          >
            {products.map((product) => {
              const isActive = product.id === activeProduct?.id;
              const isAnyActive = activeProduct !== null;

              return (
                <div
                  key={`mobile-${product.id}`}
                  className={cn(
                    "relative flex h-full shrink-0 flex-col overflow-hidden border-l border-mavera-cream/14 text-left first:border-l-0",
                    "transition-[width,background-color] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    isActive
                      ? "w-[276px] bg-transparent sm:w-[332px] md:w-[372px]"
                      : isAnyActive
                        ? "w-[60px] bg-mavera-red-deep/20 sm:w-[68px] md:w-[76px]"
                        : "w-[66px] bg-transparent sm:w-[72px] md:w-[80px]"
                  )}
                >
                  {/* Full-panel tap trigger (never wraps nested interactive close button) */}
                  <button
                    type="button"
                    aria-expanded={isActive}
                    aria-label={`${product.indexLabel}. ${product.title}`}
                    onClick={() => handleMobilePanelTap(product.id)}
                    className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-mavera-mustard"
                  />

                  {/* Top Area */}
                  <div className="pointer-events-none relative z-20 h-[168px] w-full shrink-0 px-3.5 pt-4 sm:px-4">
                    {/* Closed Strip Label */}
                    <div
                      aria-hidden={isActive}
                      className={cn(
                        "absolute inset-x-0 top-4 flex flex-col items-center gap-2 transition-opacity duration-200 motion-reduce:transition-none",
                        isActive ? "opacity-0" : "opacity-100"
                      )}
                    >
                      <span className="font-display text-[10px] font-semibold italic tabular-nums text-mavera-mustard">
                        {product.indexLabel}
                      </span>
                      <span className="[writing-mode:vertical-rl] rotate-180 max-h-[122px] overflow-hidden text-ellipsis whitespace-nowrap text-[11px] font-medium tracking-[0.1em] text-mavera-cream/80">
                        {product.title}
                      </span>
                    </div>

                    {/* Expanded Info + Close Button */}
                    <div
                      className={cn(
                        "flex h-full flex-col justify-start transition-opacity duration-300 motion-reduce:transition-none",
                        isActive ? "opacity-100 delay-75" : "opacity-0"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-mavera-mustard">
                          {product.indexLabel} · {product.category}
                        </span>

                        {isActive && (
                          <button
                            type="button"
                            onClick={() => setActiveId(null)}
                            aria-label="Ürün önizlemesini kapat"
                            className="pointer-events-auto relative z-30 -mt-1 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-mavera-cream/25 bg-mavera-red-deep/75 text-mavera-cream/85 transition-colors hover:border-mavera-mustard hover:text-mavera-mustard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <h3 className="mt-1 font-display text-[1.35rem] font-bold leading-[1.1] tracking-[-0.02em] text-mavera-cream sm:text-[1.55rem]">
                        {product.title}
                      </h3>

                      <p className="mt-2 text-[0.8rem] leading-[1.52] text-mavera-cream/88 sm:text-[0.86rem]">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  {/* Top-crown aligned unstretched Burger Stage */}
                  <div className="pointer-events-none relative z-0 w-full flex-1">
                    <div
                      className={cn(
                        "absolute top-1 left-1/2 flex w-[204px] items-start justify-center transition-[transform,opacity] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:w-[244px] md:w-[270px]",
                        isActive
                          ? "opacity-100"
                          : isAnyActive
                            ? "opacity-68 brightness-[0.88]"
                            : "opacity-94"
                      )}
                      style={{
                        transformOrigin: "top center",
                        transform: `translateX(calc(-50% + ${product.visualAlign.offsetX}px)) translateY(${product.visualAlign.offsetY}px) scale(${isActive ? product.visualAlign.openScale : product.visualAlign.closedScale})`,
                      }}
                    >
                      {isNearViewport && (
                        <Image
                          src={product.thumbSrc}
                          alt={isActive ? "" : product.title}
                          aria-hidden={isActive}
                          width={product.width}
                          height={product.height}
                          loading="lazy"
                          sizes="280px"
                          className="h-auto w-full object-contain object-top"
                        />
                      )}

                      {isNearViewport && isActive && (
                        <Image
                          src={product.imageSrc}
                          alt={product.imageAlt}
                          width={product.width}
                          height={product.height}
                          loading="eager"
                          sizes="360px"
                          className="absolute top-0 left-0 h-auto w-full object-contain object-top"
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile Controls & Menu CTA */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => stepProduct(-1, true)}
                aria-label="Önceki burger"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-mavera-cream/26 bg-mavera-red text-mavera-cream transition-colors duration-200 hover:border-mavera-mustard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => stepProduct(1, true)}
                aria-label="Sonraki burger"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-mavera-cream/26 bg-mavera-red text-mavera-cream transition-colors duration-200 hover:border-mavera-mustard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="ml-1 flex items-center gap-2">
                <div className="h-[2px] w-14 overflow-hidden rounded-full bg-mavera-cream/20 sm:w-20">
                  <div
                    className="h-full rounded-full bg-mavera-mustard transition-[width] duration-300 ease-out"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="font-display text-xs italic tabular-nums text-mavera-cream/75">
                  <span className="text-mavera-mustard">
                    {activeProduct ? activeProduct.indexLabel : "—"}
                  </span>
                  <span> / {totalLabel}</span>
                </span>
              </div>
            </div>

            <Link
              href="/menu"
              className="group inline-flex min-h-11 flex-col items-start justify-center py-1 text-sm font-semibold text-mavera-cream transition-colors hover:text-mavera-mustard focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mavera-mustard"
            >
              <span className="inline-flex items-center gap-2">
                <span>Menüyü İncele</span>
                <ArrowRight
                  className="h-4 w-4 text-mavera-mustard transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
              <SignatureLineStatic
                mode="hover"
                tone="mustard"
                retracted
                className="mt-0.5 h-3.5 w-6"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
