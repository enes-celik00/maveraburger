"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, QrCode, X } from "lucide-react";
import { SignatureLineStatic } from "@/components/signature/SignatureLineStatic";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { BRAND } from "@/data/brand";
import { cn } from "@/lib/cn";
import type { NavItem } from "@/types";

interface MobileNavProps {
  items: NavItem[];
  activeHref?: string;
}

const DRAWER_TRANSITION_MS = 240;

function checkReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Accessible cream and brand-red mobile navigation drawer with non-destructive scroll locking
 * so the underlying Hero burger scroll stage never advances or jumps while open.
 */
export function MobileNav({ items, activeHref = "/" }: MobileNavProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const drawerId = useId();

  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerScrollRef = useRef<HTMLDivElement>(null);
  const savedScrollYRef = useRef(0);
  const wasOpenRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);
  const enterRafRef = useRef<number | null>(null);

  const unlockScroll = useCallback(() => {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    document.documentElement.style.overscrollBehavior = "";
  }, []);

  const openDrawer = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    setIsOpen(true);
    setIsRendered(true);
    if (checkReducedMotion()) {
      setIsVisible(true);
      return;
    }
    setIsVisible(false);
    enterRafRef.current = window.requestAnimationFrame(() => {
      enterRafRef.current = window.requestAnimationFrame(() => {
        setIsVisible(true);
      });
    });
  }, []);

  const closeDrawer = useCallback(
    (restoreFocus = false) => {
      if (enterRafRef.current !== null) {
        window.cancelAnimationFrame(enterRafRef.current);
        enterRafRef.current = null;
      }
      setIsOpen(false);
      setIsVisible(false);
      unlockScroll();
      if (restoreFocus) {
        window.requestAnimationFrame(() => {
          triggerRef.current?.focus();
        });
      }
      if (checkReducedMotion()) {
        setIsRendered(false);
      } else {
        if (exitTimerRef.current !== null) {
          window.clearTimeout(exitTimerRef.current);
        }
        exitTimerRef.current = window.setTimeout(() => {
          setIsRendered(false);
          exitTimerRef.current = null;
        }, DRAWER_TRANSITION_MS);
      }
    },
    [unlockScroll]
  );

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      if (enterRafRef.current !== null) window.cancelAnimationFrame(enterRafRef.current);
    };
  }, []);

  // Close drawer automatically on route changes
  useEffect(() => {
    if (isOpen) {
      queueMicrotask(() => closeDrawer(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Manage scroll freeze, Escape key, viewport resize cleanup, and focus handoff
  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        unlockScroll();
        const savedY = savedScrollYRef.current;
        if (Math.abs(window.scrollY - savedY) > 1) {
          window.scrollTo({ top: savedY, behavior: "instant" });
        }
      }
      return;
    }

    wasOpenRef.current = true;
    savedScrollYRef.current = window.scrollY;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none";

    // Move focus cleanly to close button once mounted
    const focusRaf = window.requestAnimationFrame(() => {
      closeRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer(true);
      }
    };

    const preventBackgroundScroll = (event: Event) => {
      const target = event.target as Node | null;
      const scroller = drawerScrollRef.current;
      if (scroller && target && scroller.contains(target)) {
        // Allow inner drawer scrolling only if drawer content actually overflows
        if (scroller.scrollHeight > scroller.clientHeight + 2) {
          return;
        }
      }
      event.preventDefault();
    };

    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const handleDesktopBreakpoint = (e: MediaQueryListEvent) => {
      if (e.matches) closeDrawer(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("wheel", preventBackgroundScroll, { passive: false });
    window.addEventListener("touchmove", preventBackgroundScroll, { passive: false });
    mediaQuery.addEventListener("change", handleDesktopBreakpoint);

    return () => {
      window.cancelAnimationFrame(focusRaf);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("wheel", preventBackgroundScroll);
      window.removeEventListener("touchmove", preventBackgroundScroll);
      mediaQuery.removeEventListener("change", handleDesktopBreakpoint);
      unlockScroll();
    };
  }, [isOpen, closeDrawer, unlockScroll]);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    closeDrawer(false);
    const reduced = checkReducedMotion();
    if (pathname === "/" && href.startsWith("/#")) {
      event.preventDefault();
      const targetId = href.slice(2);
      window.requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
        }
      });
    } else if (pathname === "/" && href === "/") {
      event.preventDefault();
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      });
    }
  };

  return (
    <div className="md:hidden">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (isOpen ? closeDrawer(true) : openDrawer())}
        aria-expanded={isOpen}
        aria-controls={drawerId}
        aria-label={isOpen ? "Menüyü kapat" : "Menüyü aç"}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-mavera-red/25 bg-mavera-cream text-mavera-red transition-colors duration-200 hover:border-mavera-red/50 hover:bg-mavera-red/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-red"
      >
        {isOpen ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      {isRendered && (
        <div
          id={drawerId}
          role="dialog"
          aria-modal="true"
          aria-label="Mobil navigasyon menüsü"
          className={cn(
            "fixed inset-0 z-50 flex flex-col bg-mavera-cream bg-paper-grain text-mavera-red transition-[opacity,transform] duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            isVisible
              ? "opacity-100 translate-y-0"
              : "pointer-events-none opacity-0 -translate-y-2"
          )}
        >
            {/* Top Drawer Header matching main header height & alignment */}
            <div className="border-b border-mavera-red/16">
              <Container>
                <div className="flex h-[var(--header-height)] items-center justify-between gap-3">
                  <Logo
                    size="header"
                    tone="red"
                    href="/"
                    onClick={() => closeDrawer(false)}
                  />
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={() => closeDrawer(true)}
                    aria-label="Menüyü kapat"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-mavera-red/25 bg-mavera-cream text-mavera-red transition-colors duration-200 hover:border-mavera-red/50 hover:bg-mavera-red/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-red"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </Container>
            </div>

            {/* Scrollable Editorial Drawer Content */}
            <div
              ref={drawerScrollRef}
              className="flex flex-1 flex-col justify-between overflow-y-auto py-8"
            >
              <Container className="flex flex-1 flex-col justify-between gap-10">
                <div>
                  <div className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-mavera-red/75">
                    <span
                      aria-hidden="true"
                      className="inline-block h-[1.5px] w-5 -rotate-6 bg-mavera-mustard"
                    />
                    <span>{BRAND.name}</span>
                  </div>

                  <nav aria-label="Mobil navigasyon" className="flex flex-col">
                    {items.map((item, idx) => {
                      const isActive =
                        pathname === "/menu"
                          ? false
                          : activeHref === item.href;

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          aria-current={isActive ? "page" : undefined}
                          onClick={(e) => handleLinkClick(e, item.href)}
                          className={cn(
                            "group flex min-h-14 items-center justify-between border-b border-mavera-red/14 py-3.5 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-red",
                            isActive
                              ? "text-mavera-red"
                              : "text-mavera-red hover:text-mavera-red-hover"
                          )}
                        >
                          <span className="flex items-baseline gap-4">
                            <span className="font-display text-xs italic tabular-nums text-mavera-mustard">
                              0{idx + 1}
                            </span>
                            <span className="font-display text-[1.65rem] font-semibold leading-tight tracking-tight">
                              {item.label}
                            </span>
                          </span>

                          <SignatureLineStatic
                            mode="hover"
                            tone="red"
                            retracted
                            active={isActive}
                            className="h-4 w-6"
                          />
                        </Link>
                      );
                    })}
                  </nav>
                </div>

                {/* Bottom Action Area */}
                <div className="space-y-5 border-t border-mavera-red/16 pt-6">
                  <Link
                    href="/menu"
                    onClick={() => closeDrawer(false)}
                    className="group flex min-h-13 w-full items-center justify-between rounded-full bg-mavera-red px-6 py-3.5 text-base font-semibold tracking-tight text-mavera-cream transition-colors duration-200 hover:bg-mavera-red-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-mavera-red"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <QrCode
                        className="h-4 w-4 text-mavera-mustard"
                        aria-hidden="true"
                      />
                      <span>Menüyü Keşfet</span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-mavera-mustard transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>

                  <div className="flex items-center justify-between gap-4">
                    <p className="font-display text-sm italic text-mavera-red/78">
                      {BRAND.slogan}
                    </p>
                    <SignatureLineStatic
                      mode="static"
                      tone="red"
                      className="h-4 w-6 opacity-80"
                    />
                  </div>
                </div>
              </Container>
            </div>
          </div>
      )}
    </div>
  );
}
