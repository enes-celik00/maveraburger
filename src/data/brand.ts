import type { BrandIdentity } from "@/types";

/**
 * Central editable brand identity, verified contact links, and approved story copy.
 * Both ContactSection and Footer consume BRAND.contact from this single source of truth.
 */
export const BRAND: BrandIdentity = {
  name: "MAVERA BURGER",
  displayName: "Mavera Burger",
  slogan: "Lezzetin keşfedilmemiş hâli Mavera'da.",
  shortDescription:
    "Mavera Burger — Lezzetin keşfedilmemiş hâli Mavera'da. Özgün lezzetler ve özenle hazırlanan burger deneyimi.",
  locale: "tr_TR",
  contact: {
    businessName: "Mavera Burger",
    addressLine: "Hacıkasım Mahallesi 29/B, 34980 Şile/İstanbul",
    mapsUrl:
      "https://www.google.com/maps/place//data=!4m2!3m1!1s0x409e33002212c52b:0xbdfe2a3e7caf2e51",
    mapsCtaLabel: "Yol Tarifi Al",
    workingHoursLabel: "Çalışma Saatleri",
    workingHoursValue: "12.00 – 02.00",
    workingHoursNote: "Kapanış ertesi gün 02.00",
    phoneDisplay: "+90 538 688 11 35",
    phoneHref: "tel:+905386881135",
    whatsappDisplay: "+90 538 688 11 35",
    whatsappUrl: "https://wa.me/905386881135",
    whatsappCtaLabel: "WhatsApp'tan Yaz",
    instagramHandle: "@mavera.burger",
    instagramUrl: "https://www.instagram.com/mavera.burger/",
    instagramCtaLabel: "Instagram'da Keşfet",
  },
  about: {
    eyebrow: "Hakkımızda",
    heading: "Lezzetin ardındaki hikâye.",
    lead: "Mavera Burger, sıcak restoran atmosferini güçlü tatlar ve yalın bir mutfak disipliniyle buluşturur.",
    body: "Her katmanı ayrı özenle hazırlanan burgerlerimizde lezzet; seçilmiş malzeme, doğru pişirme ısısı ve karakterli bir sunum anlayışıyla şekillenir.",
    missionTitle: "Misyonumuz",
    missionBody:
      "Her misafirimize taze hazırlanmış, dengeli ve akılda kalıcı bir burger deneyimini samimi bir atmosferde sunmak.",
    visionTitle: "Vizyonumuz",
    visionBody:
      "Özgün reçeteleri ve tutarlı kalite anlayışıyla bölgenin tercih edilen butik burger durağı olmak.",
    businessInfoNote:
      "Kuruluş hikâyesi, çalışma saatleri ve şube bilgileri onaylandığında bu alanda paylaşılacaktır.",
  },
};
