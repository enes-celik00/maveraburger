import Link from "next/link";
import { ArrowRight, Clock, QrCode } from "lucide-react";
import { SignatureLine } from "@/components/signature";
import { Container } from "@/components/ui/Container";
import { BRAND } from "@/data/brand";
import { MENU_CATEGORIES, MENU_ITEMS, MENU_UPDATED_AT } from "@/data/menu";

/**
 * Homepage Digital Menu Booklet Composition:
 * Warm Cream (#E6DCCD) outer ground framing a physical-menu-cover invitation
 * (Brand-Red #A30A0A cover spine paired with a Cream #F4EBDD inner category sheet).
 */
export function QrMenuCtaSection() {
  return (
    <section
      aria-labelledby="qr-menu-baslik"
      className="relative w-full bg-mavera-cream-warm bg-paper-grain text-mavera-coffee"
    >
      <Container className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto grid max-w-5xl grid-cols-1 overflow-hidden border border-mavera-red/18 lg:grid-cols-12">
          {/* Left Brand-Red Physical Menu Cover (5 cols) */}
          <div className="relative flex flex-col justify-between bg-mavera-red bg-paper-grain p-7 text-mavera-cream sm:p-9 lg:col-span-5 lg:p-10">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-mavera-mustard via-mavera-mustard/50 to-transparent"
            />

            <div>
              <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-mavera-mustard">
                <span
                  aria-hidden="true"
                  className="inline-block h-[1.5px] w-5 -rotate-6 bg-mavera-mustard"
                />
                <span>Dijital Menü</span>
              </div>

              <h2
                id="qr-menu-baslik"
                className="mt-3.5 font-display text-[1.9rem] font-bold leading-[1.08] tracking-[-0.02em] text-mavera-cream sm:text-[2.35rem]"
              >
                Mavera menüsünü{" "}
                <span className="font-semibold italic text-mavera-mustard">
                  keşfedin.
                </span>
              </h2>

              <SignatureLine
                mode="reveal"
                tone="mustard"
                className="mt-4 h-6 w-9"
              />

              <p className="mt-4 max-w-[36ch] text-sm leading-[1.7] text-mavera-cream/84 sm:text-[0.96rem]">
                Güncel {MENU_ITEMS.length} ürünlü Mavera seçkisini telefonunuzdan
                hızlıca inceleyin.
              </p>
            </div>

            <div className="mt-8 space-y-4">
              <Link
                href="/menu"
                className="group inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-mavera-mustard px-6 py-3 text-sm font-semibold tracking-tight text-mavera-coffee transition-colors duration-200 hover:bg-[#d8aa38] sm:w-auto sm:text-base focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-mavera-mustard"
              >
                <QrCode className="h-4 w-4" aria-hidden="true" />
                <span>Dijital Menüyü Aç</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <p className="inline-flex items-center gap-1.5 text-xs text-mavera-cream/74">
                <Clock className="h-3.5 w-3.5 text-mavera-mustard" aria-hidden="true" />
                <span>Servis süresi 15-20 dakikadır.</span>
              </p>
            </div>
          </div>

          {/* Right Cream Inner Menu Sheet (7 cols) */}
          <div className="flex flex-col justify-between bg-mavera-cream bg-paper-grain p-7 text-mavera-coffee sm:p-9 lg:col-span-7 lg:p-10">
            <div>
              <div className="flex items-baseline justify-between gap-4 border-b border-mavera-red/18 pb-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-mavera-red">
                  {BRAND.name} · Menü İçeriği
                </span>
                <span className="font-display text-xs italic text-mavera-coffee/70">
                  {MENU_UPDATED_AT}
                </span>
              </div>

              <ul className="divide-y divide-mavera-coffee/12">
                {MENU_CATEGORIES.map((category) => {
                  const count = MENU_ITEMS.filter(
                    (i) => i.categoryId === category.id
                  ).length;

                  return (
                    <li
                      key={category.id}
                      className="flex items-baseline justify-between py-3 text-sm sm:text-[0.96rem]"
                    >
                      <span className="flex items-baseline gap-3.5">
                        <span className="font-display text-xs italic tabular-nums text-mavera-mustard">
                          {category.indexLabel}
                        </span>
                        <span className="font-display font-semibold text-mavera-red">
                          {category.title}
                        </span>
                      </span>
                      <span className="font-display text-xs italic tabular-nums text-mavera-coffee/72">
                        {count} çeşit
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-mavera-red/18 pt-4 text-xs text-mavera-coffee/75">
              <span>Hamburger ve tavuk burgerlerde patates servisi dahildir.</span>
              <Link
                href="/menu"
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-mavera-red transition-colors hover:text-mavera-mustard"
              >
                <span>Tümünü Gör</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
