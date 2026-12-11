"use client";

import { ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
import { SignatureLine } from "@/components/signature";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/BrandIcons";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { BRAND } from "@/data/brand";

/**
 * Editorial Contact Section (#iletisim):
 * Balanced cream (#F4EBDD) and brand-red (#641F2B) asymmetric two-column layout
 * featuring open address, operating hours, and verified direct channels.
 */
export function ContactSection() {
  const { contact } = BRAND;

  const clickableChannels = [
    {
      id: "phone",
      label: "Telefon",
      value: contact.phoneDisplay,
      actionText: "Hemen Ara",
      href: contact.phoneHref,
      external: false,
      icon: Phone,
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      value: contact.whatsappDisplay,
      actionText: contact.whatsappCtaLabel,
      href: contact.whatsappUrl,
      external: true,
      icon: WhatsAppIcon,
    },
    {
      id: "instagram",
      label: "Instagram",
      value: contact.instagramHandle,
      actionText: contact.instagramCtaLabel,
      href: contact.instagramUrl,
      external: true,
      icon: InstagramIcon,
    },
  ] as const;

  return (
    <section
      id="iletisim"
      aria-labelledby="iletisim-baslik"
      className="relative w-full scroll-mt-[var(--header-height)] border-t border-mavera-red/14 bg-mavera-cream bg-paper-grain text-mavera-coffee"
    >
      <Container className="py-14 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* LEFT EDITORIAL INVITATION (5 cols) */}
          <Reveal className="flex flex-col items-start text-left lg:col-span-5">
            <h2
              id="iletisim-baslik"
              className="font-display text-[2rem] font-bold leading-[1.06] tracking-[-0.025em] text-mavera-red sm:text-[2.6rem] lg:text-[3.1rem]"
            >
              Lezzeti yerinde{" "}
              <span className="font-semibold italic text-mavera-coffee">
                keşfedin.
              </span>
            </h2>

            <SignatureLine
              mode="reveal"
              tone="red"
              className="mt-5 h-7 w-10"
            />

            <p className="mt-5 max-w-[38ch] text-base leading-[1.68] text-mavera-coffee/86">
              Mavera deneyimi bir ziyaretten daha fazlası. Sizi de bekliyoruz.
            </p>

            <div className="mt-7">
              <a
                href={contact.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-mavera-red px-7 py-3 text-sm font-semibold tracking-tight text-mavera-cream transition-colors duration-200 hover:bg-mavera-red-hover sm:text-base focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-mavera-mustard"
              >
                <MapPin
                  className="h-4 w-4 text-mavera-mustard"
                  aria-hidden="true"
                />
                <span>{contact.mapsCtaLabel}</span>
                <ArrowUpRight
                  className="h-4 w-4 text-mavera-mustard transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </Reveal>

          {/* RIGHT INTEGRATED BRAND-RED CONTACT PANEL (7 cols) */}
          <Reveal delay={0.06} className="lg:col-span-7">
            <div className="relative overflow-hidden bg-mavera-red bg-paper-grain text-mavera-cream">
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-mavera-mustard via-mavera-mustard/50 to-transparent"
              />

              <ul className="divide-y divide-mavera-cream/16">
                {/* 1. Konum ve Açık Adres */}
                <li>
                  <a
                    href={contact.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-[76px] flex-col justify-between gap-2 px-6 py-4.5 transition-colors duration-200 hover:bg-mavera-red-hover sm:flex-row sm:items-center sm:gap-6 sm:px-8 sm:py-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-mavera-mustard"
                  >
                    <div className="flex items-start gap-4">
                      <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center border border-mavera-cream/18 text-mavera-mustard">
                        <MapPin className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
                      </span>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mavera-cream/74">
                          Konum
                        </p>
                        <p className="mt-0.5 font-display text-[1.22rem] font-semibold tracking-tight text-mavera-cream sm:text-[1.42rem]">
                          {contact.businessName}
                        </p>
                        <p className="mt-1 max-w-[34ch] text-[0.8125rem] leading-snug text-mavera-cream/84 sm:text-sm">
                          {contact.addressLine}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center pl-14 sm:pl-0">
                      <span className="inline-flex min-h-9 items-center gap-1.5 text-[0.95rem] font-semibold text-mavera-mustard transition-colors group-hover:text-mavera-cream">
                        <span>{contact.mapsCtaLabel}</span>
                        <ArrowUpRight
                          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </a>
                </li>

                {/* 2. Çalışma Saatleri */}
                <li>
                  <div className="flex min-h-[76px] flex-col justify-between gap-2 px-6 py-4.5 sm:flex-row sm:items-center sm:gap-6 sm:px-8 sm:py-5">
                    <div className="flex items-start gap-4 sm:items-center">
                      <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center border border-mavera-cream/18 text-mavera-mustard sm:mt-0">
                        <Clock className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
                      </span>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mavera-cream/74">
                          {contact.workingHoursLabel}
                        </p>
                        <p className="mt-0.5 font-display text-[1.22rem] font-semibold tracking-tight tabular-nums text-mavera-cream sm:text-[1.42rem]">
                          {contact.workingHoursValue}
                        </p>
                        <p className="mt-0.5 text-[0.8125rem] leading-snug text-mavera-cream/74 sm:text-sm">
                          {contact.workingHoursNote}
                        </p>
                      </div>
                    </div>
                  </div>
                </li>

                {/* 3. Telefon, 4. WhatsApp, 5. Instagram */}
                {clickableChannels.map((channel) => {
                  const Icon = channel.icon;
                  return (
                    <li key={channel.id}>
                      <a
                        href={channel.href}
                        {...(channel.external
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        className="group flex min-h-[76px] flex-col justify-between gap-2 px-6 py-4.5 transition-colors duration-200 hover:bg-mavera-red-hover sm:flex-row sm:items-center sm:gap-6 sm:px-8 sm:py-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-mavera-mustard"
                      >
                        <div className="flex items-start gap-4 sm:items-center">
                          <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center border border-mavera-cream/18 text-mavera-mustard sm:mt-0">
                            <Icon className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
                          </span>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mavera-cream/74">
                              {channel.label}
                            </p>
                            <p className="mt-0.5 font-display text-[1.22rem] font-semibold tracking-tight text-mavera-cream sm:text-[1.42rem]">
                              {channel.value}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center pl-14 sm:pl-0">
                          <span className="inline-flex min-h-9 items-center gap-1.5 text-[0.95rem] font-semibold text-mavera-mustard transition-colors group-hover:text-mavera-cream">
                            <span>{channel.actionText}</span>
                            <ArrowUpRight
                              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
