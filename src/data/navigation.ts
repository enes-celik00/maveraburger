import type { NavItem } from "@/types";

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  {
    label: "Ana Sayfa",
    href: "/",
  },
  {
    label: "Hakkımızda",
    href: "/#hakkimizda",
  },
  {
    label: "Ürünlerimiz",
    href: "/#urunlerimiz",
  },
  {
    label: "QR Menü",
    href: "/menu",
  },
  {
    label: "İletişim",
    href: "/#iletisim",
  },
];

/**
 * Header navigation links omitting the duplicate /menu link because
 * "Menüyü Keşfet" serves as the dedicated primary menu action.
 */
export const HEADER_NAV_ITEMS: NavItem[] = PRIMARY_NAV_ITEMS.filter(
  (item) => item.href !== "/menu"
);

/**
 * Footer navigation links featuring the full 5-item destination set including "Dijital Menü".
 */
export const FOOTER_NAV_ITEMS: NavItem[] = [
  {
    label: "Ana Sayfa",
    href: "/",
  },
  {
    label: "Hakkımızda",
    href: "/#hakkimizda",
  },
  {
    label: "Ürünlerimiz",
    href: "/#urunlerimiz",
  },
  {
    label: "Dijital Menü",
    href: "/menu",
  },
  {
    label: "İletişim",
    href: "/#iletisim",
  },
];
