"use client";

import { memo, useCallback, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock, Flame } from "lucide-react";
import { SignatureLineStatic } from "@/components/signature/SignatureLineStatic";
import { Container } from "@/components/ui/Container";
import { BRAND } from "@/data/brand";
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  MENU_SERVICE_NOTES,
  MENU_UPDATED_AT,
} from "@/data/menu";
import { cn } from "@/lib/cn";
import type { MenuCategory, MenuCategorySlug, MenuItem } from "@/types/menu";

interface DigitalMenuClientProps {
  upgrades: {
    id: string;
    price: number;
    currency: string;
    headline: string;
    includes: string;
  }[];
}

const CHILI_PATH =
  "M9.6 2.2C9.7 3.4 9.2 4.3 8.5 5C10.9 5.5 12.2 7.6 11.7 10.6C11.2 13.5 8.8 15.8 5.2 16.2C4.5 16.3 4 15.8 4.2 15.1C4.8 13.4 5.9 11.9 6.3 9.7C6.6 8 6.4 6.1 7.6 5.1C8.2 4.4 8.6 3.5 8.5 2.4C8.4 1.8 9.5 1.7 9.6 2.2Z";
const CHILI_STEPS = [0, 1, 2, 3, 4] as const;

const ITEMS_BY_CATEGORY: Record<string, MenuItem[]> = (() => {
  const grouped: Record<string, MenuItem[]> = {};
  for (const cat of MENU_CATEGORIES) {
    grouped[cat.id] = [];
  }
  for (const item of MENU_ITEMS) {
    (grouped[item.categoryId] ??= []).push(item);
  }
  return grouped;
})();

const SpiceMeter = memo(function SpiceMeter({ level }: { level: number }) {
  return (
    <span
      role="img"
      aria-label={`Acılık seviyesi: 5 üzerinden ${level}`}
      title={`Acılık: ${level}/5`}
      className="inline-flex items-center align-middle"
    >
      <svg
        viewBox="0 0 90.667 18.667"
        fill="none"
        aria-hidden="true"
        className="h-3.5 w-[4.25rem]"
      >
        {CHILI_STEPS.map((idx) => (
          <path
            key={idx}
            d={CHILI_PATH}
            transform={`translate(${(idx * 18.667).toFixed(3)}, 0.333)`}
            fill={idx + 1 <= level ? "#B83326" : "rgba(58, 36, 24, 0.2)"}
          />
        ))}
      </svg>
    </span>
  );
});

const MenuCategorySection = memo(function MenuCategorySection({
  category,
  items,
}: {
  category: MenuCategory;
  items: MenuItem[];
}) {
  return (
    <section aria-labelledby={`cat-${category.slug}`} className="space-y-2">
      {/* Category Header */}
      <div className="border-b border-mavera-red/25 pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-lg tabular-nums text-mavera-mustard">
              {category.indexLabel}
            </span>
            <h2
              id={`cat-${category.slug}`}
              className="font-display text-2xl font-bold tracking-tight text-mavera-red sm:text-[1.95rem]"
            >
              {category.title}
            </h2>
          </div>

          <span className="font-display text-xs italic tabular-nums text-mavera-coffee/75">
            {items.length} ürün
          </span>
        </div>

        {category.note && (
          <p className="mt-1.5 text-xs italic text-mavera-coffee/74 sm:text-sm">
            ({category.note})
          </p>
        )}
      </div>

      {/* Product Rows (Cardless Editorial Ledger) */}
      <ul className="divide-y divide-mavera-coffee/12">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-start justify-between gap-4 py-4 sm:gap-8 sm:py-5"
          >
            <div className="flex min-w-0 flex-1 items-start gap-4">
              {item.imageSrc && (
                <div className="relative h-16 w-16 shrink-0 overflow-hidden bg-mavera-coffee/10 sm:h-20 sm:w-20">
                  <Image
                    src={item.imageSrc}
                    alt={item.imageAlt ?? item.name}
                    fill
                    sizes="80px"
                    className="object-cover object-center"
                  />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <h3 className="font-display text-[1.1rem] font-semibold leading-snug text-mavera-coffee sm:text-[1.22rem]">
                    {item.name}
                  </h3>

                  {item.note && (
                    <span className="text-xs italic text-mavera-coffee/68">
                      ({item.note})
                    </span>
                  )}

                  {typeof item.spiceLevel === "number" && (
                    <SpiceMeter level={item.spiceLevel} />
                  )}
                </div>

                {item.description && (
                  <p className="mt-1 max-w-[56ch] text-[0.875rem] leading-relaxed text-mavera-coffee/78 sm:text-[0.94rem]">
                    {item.description}
                  </p>
                )}
              </div>
            </div>

            <div className="shrink-0 pt-0.5 text-right font-display text-lg font-bold tabular-nums text-mavera-red sm:text-xl">
              {item.currency}
              {item.price}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
});

/**
 * Interactive, mobile-first editorial digital menu rendering all 41 Mavera products
 * with instant access (zero entrance animation gating), top-level upgrades & service notes,
 * sticky horizontal mobile category nav, spice meters, and clean cardless ledger rows.
 */
export function DigitalMenuClient({ upgrades }: DigitalMenuClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | MenuCategorySlug
  >("all");
  const listTopRef = useRef<HTMLDivElement>(null);

  const visibleCategories = useMemo(() => {
    if (selectedCategory === "all") return MENU_CATEGORIES;
    return MENU_CATEGORIES.filter((c) => c.slug === selectedCategory);
  }, [selectedCategory]);

  const handleSelectCategory = useCallback(
    (slug: "all" | MenuCategorySlug) => {
      setSelectedCategory(slug);
      window.requestAnimationFrame(() => {
        if (!listTopRef.current) return;
        const top = listTopRef.current.getBoundingClientRect().top;
        if (top < 90) {
          listTopRef.current.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      });
    },
    []
  );

  return (
    <div className="flex flex-1 flex-col bg-mavera-cream bg-paper-grain text-mavera-coffee">
      {/* Brand Red Masthead */}
      <div className="bg-mavera-red bg-paper-grain text-mavera-cream">
        <Container className="py-8 sm:py-11">
          <Link
            href="/"
            prefetch={false}
            className="inline-flex min-h-9 items-center gap-2 text-xs font-medium tracking-wide text-mavera-cream/78 transition-colors hover:text-mavera-mustard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-mavera-mustard" aria-hidden="true" />
            <span>Ana Sayfaya Dön</span>
          </Link>

          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-mavera-cream/75">
                <span
                  aria-hidden="true"
                  className="inline-block h-[1.5px] w-5 -rotate-6 bg-mavera-mustard"
                />
                <span>{BRAND.name} · Dijital Menü</span>
              </div>

              <h1 className="mt-2 font-display text-[2.1rem] font-bold leading-[1.06] tracking-[-0.025em] text-mavera-cream sm:text-[2.75rem]">
                Mavera{" "}
                <span className="font-semibold italic text-mavera-mustard">
                  Menüsü
                </span>
              </h1>

              <SignatureLineStatic
                mode="static"
                tone="mustard"
                className="mt-3.5 h-6 w-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-mavera-cream/16 pt-4 text-xs text-mavera-cream/80 lg:border-t-0 lg:pt-0">
              <span className="font-display italic text-mavera-cream/78">
                Menü Güncellenme Tarihi: {MENU_UPDATED_AT}
              </span>
            </div>
          </div>
        </Container>
      </div>

      {/* Top Editorial Info Band: 2. Menu Upgrade Options & 3. Service Notes */}
      <div className="border-b border-mavera-coffee/12">
        <Container className="py-5 sm:py-7">
          {/* Menu Upgrade Options (Brand Red Editorial Strip) */}
          <section
            aria-label="Menüye yükseltme seçenekleri"
            className="bg-mavera-red bg-paper-grain text-mavera-cream"
          >
            <div
              aria-hidden="true"
              className="h-[2px] w-full bg-gradient-to-r from-mavera-mustard via-mavera-mustard/50 to-transparent"
            />

            <div className="grid grid-cols-1 divide-y divide-mavera-cream/14 md:grid-cols-2 md:divide-x md:divide-y-0">
              {upgrades.map((upgrade) => (
                <div
                  key={upgrade.id}
                  className="flex flex-col justify-between gap-1.5 p-4.5 sm:p-6"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-display text-2xl font-bold tabular-nums text-mavera-mustard sm:text-[1.75rem]">
                      +{upgrade.currency}
                      {upgrade.price}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-mavera-cream/65">
                      Menü Seçeneği
                    </span>
                  </div>

                  <p className="mt-0.5 font-display text-[0.98rem] font-medium leading-snug text-mavera-cream sm:text-lg">
                    {upgrade.headline}
                  </p>

                  <p className="text-xs text-mavera-cream/80 sm:text-sm">
                    ({upgrade.includes})
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Service Notes (Fries, Spice & Service Time) */}
          <section
            aria-label="Servis bilgileri"
            className="mt-4 border-t border-mavera-red/16 pt-3.5 sm:mt-5 sm:pt-4"
          >
            <ul className="flex flex-col gap-1.5 text-xs leading-relaxed text-mavera-coffee/84 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-7 sm:gap-y-2 sm:text-sm">
              {MENU_SERVICE_NOTES.map((note) => {
                const isDuration = note.includes("Servis süresi");
                const Icon = isDuration ? Clock : Flame;
                return (
                  <li key={note} className="flex items-start gap-2 sm:items-center">
                    <Icon
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mavera-mustard sm:mt-0"
                      aria-hidden="true"
                    />
                    <span>{note}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        </Container>
      </div>

      {/* Sticky Category Navigation Bar (Horizontally Scrollable on Mobile) */}
      <div className="sticky top-[var(--header-height)] z-30 border-b border-mavera-coffee/14 bg-mavera-cream">
        <Container className="py-2.5 sm:py-3">
          <nav
            aria-label="Menü kategorileri"
            className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <button
              type="button"
              onClick={() => handleSelectCategory("all")}
              aria-pressed={selectedCategory === "all"}
              className={cn(
                "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold tracking-tight transition-colors duration-200 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard",
                selectedCategory === "all"
                  ? "bg-mavera-red text-mavera-cream"
                  : "border border-mavera-coffee/16 text-mavera-coffee/84 hover:border-mavera-red/45 hover:text-mavera-red"
              )}
            >
              <span>Tümü</span>
              <span
                className={cn(
                  "font-display text-[11px] italic tabular-nums",
                  selectedCategory === "all"
                    ? "text-xs not-italic text-mavera-mustard"
                    : "text-mavera-coffee/75"
                )}
              >
                {MENU_ITEMS.length}
              </span>
            </button>

            {MENU_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category.slug;
              const count = ITEMS_BY_CATEGORY[category.id]?.length ?? 0;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleSelectCategory(category.slug)}
                  aria-pressed={isActive}
                  className={cn(
                    "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold tracking-tight transition-colors duration-200 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard",
                    isActive
                      ? "bg-mavera-red text-mavera-cream"
                      : "border border-mavera-coffee/16 text-mavera-coffee/84 hover:border-mavera-red/45 hover:text-mavera-red"
                  )}
                >
                  <span>{category.title}</span>
                  <span
                    className={cn(
                      "font-display text-[11px] italic tabular-nums",
                      isActive ? "text-xs not-italic text-mavera-mustard" : "text-mavera-coffee/75"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </nav>
        </Container>
      </div>

      {/* Scroll anchor */}
      <div ref={listTopRef} className="scroll-mt-36" />

      {/* Menu Category Listings */}
      <Container className="py-10 sm:py-14 lg:py-16">
        <div className="space-y-12 sm:space-y-14">
          {visibleCategories.map((category) => (
            <MenuCategorySection
              key={category.id}
              category={category}
              items={ITEMS_BY_CATEGORY[category.id] ?? []}
            />
          ))}
        </div>
      </Container>
    </div>
  );
}
