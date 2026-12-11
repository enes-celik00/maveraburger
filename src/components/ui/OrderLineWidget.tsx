"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, Phone, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";
import { BRAND } from "@/data/brand";
import { cn } from "@/lib/cn";

const WHATSAPP_PREFILL_TEXT = "Merhaba, sipariş vermek istiyorum.";
const WHATSAPP_ORDER_URL = `${BRAND.contact.whatsappUrl}?text=${encodeURIComponent(
  WHATSAPP_PREFILL_TEXT
)}`;

/**
 * Minimal floating order contact widget ("Sipariş Hattı").
 * Contains no chatbot, tracking, external widget script, or persistent attention animations.
 * Routes visitors directly to Mavera Burger's WhatsApp or phone line.
 */
export function OrderLineWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (rootRef.current && target && !rootRef.current.contains(target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div
      ref={rootRef}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-[35] flex max-w-[calc(100vw-2rem)] flex-col items-end max-[359px]:bottom-[max(0.5rem,env(safe-area-inset-bottom))] max-[359px]:right-[max(0.5rem,env(safe-area-inset-right))] max-[359px]:max-w-[calc(100vw-1rem)] lg:bottom-[max(1.625rem,env(safe-area-inset-bottom))] lg:right-[max(1.625rem,env(safe-area-inset-right))]"
    >
      {isOpen && (
        <div
          id={panelId}
          role="region"
          aria-label="Sipariş Hattı seçenekleri"
          className="mb-2.5 w-[min(calc(100vw-2rem),18.25rem)] overflow-hidden rounded-[var(--radius-md)] border border-mavera-mustard/40 bg-mavera-red bg-paper-grain text-mavera-cream shadow-[0_12px_28px_rgba(28,10,14,0.34)] motion-safe:animate-[mavera-panel-in_160ms_ease-out]"
        >
          <div
            aria-hidden="true"
            className="h-[2px] w-full bg-gradient-to-r from-mavera-mustard via-mavera-mustard/55 to-transparent"
          />

          <div className="p-4 sm:p-4.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mavera-mustard">
                  Sipariş Hattı
                </p>
                <p className="mt-1 font-display text-[1.18rem] font-semibold tracking-tight tabular-nums text-mavera-cream">
                  {BRAND.contact.phoneDisplay}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-label="Sipariş panelini kapat"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-mavera-cream/22 text-mavera-cream/80 transition-colors hover:border-mavera-mustard hover:text-mavera-mustard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3.5 flex flex-col gap-2">
              <a
                href={WHATSAPP_ORDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-11 w-full items-center justify-between gap-2 rounded-full bg-mavera-mustard px-4 py-2 text-[0.8125rem] font-semibold tracking-tight text-mavera-coffee transition-colors duration-150 hover:bg-[#d8aa38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard"
              >
                <span className="inline-flex items-center gap-2">
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>WhatsApp&apos;tan Sipariş Ver</span>
                </span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>

              <a
                href={BRAND.contact.phoneHref}
                className="group inline-flex min-h-11 w-full items-center justify-between gap-2 rounded-full border border-mavera-cream/28 bg-mavera-red-deep/45 px-4 py-2 text-[0.8125rem] font-semibold tracking-tight text-mavera-cream transition-colors duration-150 hover:border-mavera-mustard hover:text-mavera-mustard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard"
              >
                <span className="inline-flex items-center gap-2">
                  <Phone
                    className="h-4 w-4 shrink-0 text-mavera-mustard"
                    aria-hidden="true"
                  />
                  <span>Telefonla Sipariş Ver</span>
                </span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 text-mavera-mustard/85 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={
          isOpen
            ? "Sipariş Hattı panelini kapat"
            : "Sipariş Hattı seçeneklerini aç"
        }
        title="Sipariş Hattı"
        className={cn(
          "inline-flex min-h-11 items-center gap-2 rounded-full border bg-mavera-red px-4 py-2 text-xs font-semibold tracking-tight text-mavera-cream shadow-[0_6px_18px_rgba(28,10,14,0.24)] transition-colors duration-150 hover:bg-mavera-red-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard max-[359px]:h-11 max-[359px]:w-11 max-[359px]:justify-center max-[359px]:px-0 sm:px-4.5 sm:text-[0.8125rem]",
          isOpen
            ? "border-mavera-mustard bg-mavera-red-hover"
            : "border-mavera-mustard/50 hover:border-mavera-mustard"
        )}
      >
        <WhatsAppIcon className="h-4 w-4 shrink-0 text-mavera-mustard" />
        <span className="max-[359px]:sr-only">Sipariş Hattı</span>
      </button>
    </div>
  );
}
