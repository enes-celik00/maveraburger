export type MenuCategorySlug =
  | "hamburger"
  | "tavuk-burger"
  | "tavuk-kase"
  | "atistirmalik"
  | "ekstralar"
  | "icecek"
  | "sos";

export interface MenuCategory {
  id: MenuCategorySlug;
  slug: MenuCategorySlug;
  indexLabel: string;
  title: string;
  note?: string;
}

export interface MenuItem {
  id: string;
  categoryId: MenuCategorySlug;
  name: string;
  price: number;
  currency: "₺";
  description?: string;
  note?: string;
  /** Acılık seviyesi (5 üzerinden, PDF'deki biber ölçeği) */
  spiceLevel?: 1 | 2 | 3 | 4 | 5;
  /** İleride gerçek ürün fotoğrafı eklendiğinde kullanılacak opsiyonel yol */
  imageSrc?: string;
  imageAlt?: string;
  isAvailable?: boolean;
}

export interface MenuUpgradeOption {
  id: string;
  price: number;
  currency: "₺";
  headline: string;
  includes: string;
}
