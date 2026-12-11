import Link from "next/link";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { CopyrightYear } from "@/components/layout/CopyrightYear";
import { SignatureLineStatic } from "@/components/signature/SignatureLineStatic";
import {
  MAVERA_M_HEIGHT,
  MAVERA_M_VIEWBOX,
  MAVERA_M_WIDTH,
} from "@/components/signature/mavera-m-vector";
import { MAVERA_M_SYMBOL_ID } from "@/components/signature/SignatureSprite";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/BrandIcons";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { BRAND } from "@/data/brand";
import { FOOTER_NAV_ITEMS } from "@/data/navigation";

/**
 * Mavera Signature Footer:
 * Commanding brand-red (#A30A0A) brand closing featuring the white
 * Mavera logo, subtle organic M background signature watermark, balanced nav &
 * contact links, and compact vertical rhythm.
 */
export function Footer() {
  const { contact } = BRAND;

  return (
    <footer className="relative mt-auto overflow-hidden border-t-2 border-mavera-mustard/75 bg-mavera-red bg-paper-grain text-mavera-cream">
      {/* Subtle Organic Mavera M Signature Watermark */}
      <svg
        viewBox={MAVERA_M_VIEWBOX}
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 bottom-0 h-full w-auto max-w-[68%] select-none text-white/[0.055]"
        preserveAspectRatio="xMaxYMid meet"
      >
        <use
          href={`#${MAVERA_M_SYMBOL_ID}`}
          width={MAVERA_M_WIDTH}
          height={MAVERA_M_HEIGHT}
        />
      </svg>

      <Container className="relative z-10 py-12 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-10">
          {/* Brand Closing Column (5 cols) */}
          <div className="flex flex-col items-start space-y-5 md:col-span-5">
            <Logo size="footer" tone="white" />

            <p className="max-w-[26ch] font-display text-xl leading-snug text-mavera-cream sm:text-2xl">
              {BRAND.slogan}
            </p>
          </div>

          {/* Navigation Column with M Signature Hover (3 cols) */}
          <div className="space-y-3.5 md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-mavera-mustard">
              Keşfet
            </p>
            <nav aria-label="Alt navigasyon" className="flex flex-col items-start gap-0.5">
              {FOOTER_NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={
                    item.href === "/" || item.href.startsWith("/#")
                      ? false
                      : undefined
                  }
                  className="group relative inline-flex min-h-11 items-center gap-2 py-1.5 text-[0.95rem] font-medium text-mavera-cream/88 transition-colors duration-200 hover:text-mavera-cream focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-mavera-mustard"
                >
                  <span>{item.label}</span>
                  <SignatureLineStatic
                    mode="hover"
                    tone="mustard"
                    retracted
                    className="pointer-events-none h-3.5 w-5 shrink-0"
                  />
                </Link>
              ))}
            </nav>
          </div>

          {/* Centralized Verified Contact Channels Column (4 cols) */}
          <div className="space-y-3.5 md:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-mavera-mustard">
              İletişim
            </p>
            <ul className="space-y-1 text-[0.95rem] text-mavera-cream/90">
              <li>
                <a
                  href={contact.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-11 items-center gap-3 py-1.5 transition-colors hover:text-mavera-mustard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard"
                >
                  <MapPin
                    className="h-4 w-4 shrink-0 text-mavera-mustard"
                    aria-hidden="true"
                  />
                  <span>
                    {contact.businessName} · {contact.mapsCtaLabel}
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-mavera-mustard/85 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </li>

              <li>
                <a
                  href={contact.phoneHref}
                  className="inline-flex min-h-11 items-center gap-3 py-1.5 transition-colors hover:text-mavera-mustard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard"
                >
                  <Phone
                    className="h-4 w-4 shrink-0 text-mavera-mustard"
                    aria-hidden="true"
                  />
                  <span>{contact.phoneDisplay}</span>
                </a>
              </li>

              <li>
                <a
                  href={contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-11 items-center gap-3 py-1.5 transition-colors hover:text-mavera-mustard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0 text-mavera-mustard" />
                  <span>{contact.whatsappCtaLabel}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-mavera-mustard/85 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </li>

              <li>
                <a
                  href={contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-11 items-center gap-3 py-1.5 transition-colors hover:text-mavera-mustard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard"
                >
                  <InstagramIcon className="h-4 w-4 shrink-0 text-mavera-mustard" />
                  <span>{contact.instagramHandle}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-mavera-mustard/85 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-mavera-cream/16 pt-5 text-xs text-mavera-cream/74 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CopyrightYear /> {BRAND.displayName}. Tüm hakları saklıdır.
          </p>
          <p className="font-display text-sm tracking-wide text-mavera-mustard">
            {BRAND.displayName}
          </p>
        </div>
      </Container>
    </footer>
  );
}
