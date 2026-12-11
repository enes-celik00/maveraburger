"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, QrCode } from "lucide-react";
import { MobileNav } from "@/components/layout/MobileNav";
import { SignatureLineStatic } from "@/components/signature/SignatureLineStatic";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { HEADER_NAV_ITEMS } from "@/data/navigation";
import { cn } from "@/lib/cn";

const SECTION_IDS = ["hakkimizda", "urunlerimiz", "iletisim"] as const;

/**
 * Sticky cream Mavera header featuring:
 * - Three-zone balanced desktop layout (Red Logo | Red Links | Red & Mustard CTA)
 * - Logo-derived red SVG M signature hover, keyboard focus, and active link underline
 * - Solid #F4EBDD cream background with subtle 1px divider line
 * - Touch-friendly mobile header and accessible scroll-locked drawer
 */
export function Header() {
  const pathname = usePathname();
  const [activeHomeHref, setActiveHomeHref] = useState<string>("/");

  useEffect(() => {
    if (pathname !== "/") {
      return;
    }

    const updateActiveSection = () => {
      const scrollY = window.scrollY;
      const offset = 160;
      let resolved = "/";

      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + scrollY - offset;
        if (scrollY >= top) {
          resolved = `/#${id}`;
        }
      }

      setActiveHomeHref(resolved);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    return () => window.removeEventListener("scroll", updateActiveSection);
  }, [pathname]);

  const effectiveActiveHref = pathname === "/" ? activeHomeHref : "";
  const isMenuActive = pathname === "/menu";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-mavera-red/16 bg-mavera-cream text-mavera-red">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-mavera-red focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-mavera-cream"
      >
        Ana içeriğe geç
      </a>

      <Container>
        <div className="flex h-[var(--header-height)] items-center justify-between gap-3 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-6">
          {/* Left: Official Mavera Red Logo on Cream */}
          <div className="justify-self-start py-1.5">
            <Logo size="header" tone="red" priority />
          </div>

          {/* Center: Balanced Editorial Links with Red M Signature & Hover */}
          <nav
            aria-label="Ana navigasyon"
            className="hidden items-center justify-self-center gap-6 md:flex lg:gap-9"
          >
            {HEADER_NAV_ITEMS.map((item) => {
              const isActive = effectiveActiveHref === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={pathname === "/" ? undefined : false}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "group relative inline-flex items-center whitespace-nowrap py-1.5 text-[0.9375rem] font-semibold tracking-[-0.01em] text-mavera-red transition-colors duration-200 hover:text-mavera-red-hover focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mavera-red",
                    isActive && "text-mavera-red"
                  )}
                >
                  <span>{item.label}</span>
                  <SignatureLineStatic
                    mode="hover"
                    tone="red"
                    retracted
                    active={isActive}
                    className="pointer-events-none absolute left-1/2 -bottom-2.5 h-2.5 w-5 -translate-x-1/2"
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right: Desktop Brand-Red, Cream & Mustard CTA */}
          <div className="hidden justify-self-end md:flex">
            <Link
              href="/menu"
              aria-current={isMenuActive ? "page" : undefined}
              className={cn(
                "group inline-flex min-h-11 items-center gap-2.5 whitespace-nowrap rounded-full bg-mavera-red px-6 py-2.5 text-sm font-semibold tracking-tight text-mavera-cream transition-colors duration-200 hover:bg-mavera-red-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-mavera-red",
                isMenuActive && "ring-1 ring-mavera-mustard/85"
              )}
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-mavera-mustard transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
              <span>Menüyü Keşfet</span>
              <ArrowRight
                className="h-4 w-4 text-mavera-mustard transition-transform duration-200 ease-out group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          {/* Mobile Actions: Quick QR Menu Access + Clean Menu Toggle */}
          <div className="flex items-center gap-2 md:hidden">
            <Link
              href="/menu"
              aria-label="QR Menüye git"
              aria-current={isMenuActive ? "page" : undefined}
              className={cn(
                "inline-flex min-h-10 items-center gap-1.5 rounded-full bg-mavera-red px-3.5 py-1.5 text-xs font-semibold tracking-tight text-mavera-cream transition-colors duration-200 hover:bg-mavera-red-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-red",
                isMenuActive && "ring-1 ring-mavera-mustard/85"
              )}
            >
              <QrCode className="h-3.5 w-3.5 text-mavera-mustard" aria-hidden="true" />
              <span>Menü</span>
            </Link>
            <MobileNav items={HEADER_NAV_ITEMS} activeHref={effectiveActiveHref} />
          </div>
        </div>
      </Container>
    </header>
  );
}
