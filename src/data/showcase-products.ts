import { MENU_CATEGORIES, MENU_ITEMS } from "@/data/menu";

export type MenuMatchStatus = "exact" | "derived-double" | "unmatched";

export interface ShowcaseVisualAlign {
  /** Kapalı panel şeridinde tüm üst ve alt ekmek sınırlarını eşitleyen orantılı ölçek */
  closedScale: number;
  /** Açık panelde tüm malzemelerin kırpılmadan tam görünmesini sağlayan orantılı ölçek */
  openScale: number;
  /** Yatay merkezleme mikro ayarı (px) */
  offsetX?: number;
  /** Üst taç hizalama mikro ayarı (px) */
  offsetY?: number;
}

export interface ShowcaseProductSeed {
  id: string;
  /** MENU_ITEMS içindeki resmi menü kimliği (varsa başlık, kategori ve açıklama otomatik bağlanır) */
  menuItemId?: string;
  menuMatchStatus: MenuMatchStatus;
  menuMatchNote?: string;
  /** Çift katlı varyasyonlarda taban menü içeriğinin önüne çift kat ibaresi ekler */
  isDouble?: boolean;
  /** Bu ürünün Image Accordion vitrininde gösterilip gösterilmeyeceğini belirler */
  inAccordion: boolean;
  /** Vitrin içi sıralama numarası */
  accordionOrder: number;
  /** Vitrin dışında bırakılma gerekçesi (raporlama ve bakım için) */
  exclusionReason?: string;
  /** Görsel alfa sınırlarına göre kapalı/açık panel hizalama ve ağırlık parametreleri */
  visualAlign?: ShowcaseVisualAlign;
  title?: string;
  category?: string;
  description?: string;
  sourceFilename: string;
  imageSrc: string;
  thumbSrc: string;
  imageAlt: string;
  width: number;
  height: number;
}

export interface ShowcaseProduct {
  id: string;
  menuItemId?: string;
  menuMatchStatus: MenuMatchStatus;
  menuMatchNote?: string;
  inAccordion: boolean;
  accordionOrder: number;
  exclusionReason?: string;
  visualAlign: Required<ShowcaseVisualAlign>;
  /** Vitrin içi 1 tabanlı dinamik sıra etiketi (örn. "01") */
  indexLabel: string;
  category: string;
  title: string;
  description: string;
  price?: number;
  currency?: "₺";
  spiceLevel?: 1 | 2 | 3 | 4 | 5;
  sourceFilename: string;
  imageSrc: string;
  thumbSrc: string;
  imageAlt: string;
  width: number;
  height: number;
}

const MENU_ITEM_MAP = new Map(MENU_ITEMS.map((item) => [item.id, item]));
const MENU_CATEGORY_MAP = new Map(
  MENU_CATEGORIES.map((cat) => [cat.id, cat.title])
);

function formatSentence(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  const firstUpper =
    trimmed.charAt(0).toLocaleUpperCase("tr-TR") + trimmed.slice(1);
  return firstUpper.endsWith(".") ? firstUpper : `${firstUpper}.`;
}

/**
 * Genişletilebilir Merkezi Vitrin Kataloğu (22 güncel görselin tamamı tanımlıdır).
 * - Vitrine hangi ürünlerin çıkacağı ve sırası yalnızca `inAccordion` / `accordionOrder` ile yönetilir.
 * - Görsel boyutları ve `visualAlign` değerleri `scripts/prepare-showcase-images.mjs` ile ölçülen
 *   gerçek alfa sınırlarına göre kapalı panellerde üst & alt ekmekleri aynı yatay seviyeye hizalar.
 */
export const SHOWCASE_PRODUCT_SEEDS: ShowcaseProductSeed[] = [
  // ── VİTRİNDE SERGİLENEN 14 SEÇİLİ BURGER ──────────────────────────────────
  {
    id: "mavera-burger",
    menuItemId: "mavera-burger",
    menuMatchStatus: "exact",
    inAccordion: true,
    accordionOrder: 1,
    visualAlign: { closedScale: 0.996, openScale: 0.996, offsetX: 0, offsetY: -3 },
    sourceFilename: "Mavera Burger.jpg",
    imageSrc: "/images/products/optimized/mavera-burger.webp",
    thumbSrc: "/images/products/optimized/thumbs/mavera-burger.webp",
    imageAlt:
      "Susamlı ekmeği, kibrit patatesi, erimiş cheddar peyniri ve özel sosuyla Mavera Burger",
    width: 1023,
    height: 1100,
  },
  {
    id: "ma-chili",
    menuItemId: "ma-chili",
    menuMatchStatus: "exact",
    inAccordion: true,
    accordionOrder: 2,
    visualAlign: { closedScale: 1.148, openScale: 1.1, offsetX: 0, offsetY: -3 },
    sourceFilename: "Ma_chili.jpg",
    imageSrc: "/images/products/optimized/ma-chili.webp",
    thumbSrc: "/images/products/optimized/thumbs/ma-chili.webp",
    imageAlt:
      "Siyah susamlı ekmeği, acı biber reçeli ve taze rokasıyla Ma'chili burger",
    width: 1100,
    height: 1027,
  },
  {
    id: "truflu-burger",
    menuItemId: "truflu-burger",
    menuMatchStatus: "exact",
    inAccordion: true,
    accordionOrder: 3,
    visualAlign: { closedScale: 1.14, openScale: 1.06, offsetX: 0, offsetY: -3 },
    sourceFilename: "Trüflü Burger.jpg",
    imageSrc: "/images/products/optimized/truflu-burger.webp",
    thumbSrc: "/images/products/optimized/thumbs/truflu-burger.webp",
    imageAlt: "Trüflü mayonez ve karamelize soğanlı Trüflü Burger",
    width: 1100,
    height: 1035,
  },
  {
    id: "tiftik-burger",
    menuItemId: "tiftik-burger",
    menuMatchStatus: "exact",
    inAccordion: true,
    accordionOrder: 4,
    visualAlign: { closedScale: 1.186, openScale: 1.12, offsetX: 0, offsetY: -4 },
    sourceFilename: "Tiftik Burger.jpg",
    imageSrc: "/images/products/optimized/tiftik-burger.webp",
    thumbSrc: "/images/products/optimized/thumbs/tiftik-burger.webp",
    imageAlt:
      "Tiftik kaburga eti, barbekü sosu ve kibrit patatesiyle Tiftik Burger",
    width: 1100,
    height: 996,
  },
  {
    id: "ma-cherry",
    menuItemId: "ma-cherry",
    menuMatchStatus: "exact",
    inAccordion: true,
    accordionOrder: 5,
    visualAlign: { closedScale: 1.107, openScale: 1.04, offsetX: 0, offsetY: -4 },
    sourceFilename: "Ma_cherry.jpg",
    imageSrc: "/images/products/optimized/ma-cherry.webp",
    thumbSrc: "/images/products/optimized/thumbs/ma-cherry.webp",
    imageAlt:
      "Siyah susamlı ekmeği, vişne reçeli ve tulum peyniriyle Ma'cherry burger",
    width: 1100,
    height: 1068,
  },
  {
    id: "chili-tiftik-burger",
    menuItemId: "chili-tiftik-burger",
    menuMatchStatus: "exact",
    inAccordion: true,
    accordionOrder: 6,
    visualAlign: { closedScale: 1.186, openScale: 1.12, offsetX: 0, offsetY: -4 },
    sourceFilename: "Chili Tiftik Burger.jpg",
    imageSrc: "/images/products/optimized/chili-tiftik-burger.webp",
    thumbSrc: "/images/products/optimized/thumbs/chili-tiftik-burger.webp",
    imageAlt: "Acı biber reçeli ve tiftik kaburga etli Chili Tiftik Burger",
    width: 1100,
    height: 996,
  },
  {
    id: "klasik-burger",
    menuItemId: "klasik-burger",
    menuMatchStatus: "exact",
    inAccordion: true,
    accordionOrder: 7,
    visualAlign: { closedScale: 1.046, openScale: 1.046, offsetX: 0, offsetY: -3 },
    sourceFilename: "Klasik Burger.jpg",
    imageSrc: "/images/products/optimized/klasik-burger.webp",
    thumbSrc: "/images/products/optimized/thumbs/klasik-burger.webp",
    imageAlt: "Taze domates, göbek marul ve ızgara köftesiyle Klasik Burger",
    width: 1075,
    height: 1100,
  },
  {
    id: "cheeseburger",
    menuItemId: "cheeseburger",
    menuMatchStatus: "exact",
    inAccordion: true,
    accordionOrder: 8,
    visualAlign: { closedScale: 1.15, openScale: 1.08, offsetX: 0, offsetY: -3 },
    sourceFilename: "Cheeseburger.jpg",
    imageSrc: "/images/products/optimized/cheeseburger.webp",
    thumbSrc: "/images/products/optimized/thumbs/cheeseburger.webp",
    imageAlt: "Erimiş cheddar peyniri ve karamelize soğanıyla Cheeseburger",
    width: 1100,
    height: 1024,
  },
  {
    id: "barbeku-burger",
    menuItemId: "barbeku-burger",
    menuMatchStatus: "exact",
    inAccordion: true,
    accordionOrder: 9,
    visualAlign: { closedScale: 1.167, openScale: 1.08, offsetX: 0, offsetY: -3 },
    sourceFilename: "Barbekü Burger.jpg",
    imageSrc: "/images/products/optimized/barbeku-burger.webp",
    thumbSrc: "/images/products/optimized/thumbs/barbeku-burger.webp",
    imageAlt: "Barbekü sosu ve karamelize soğanıyla Barbekü Burger",
    width: 1100,
    height: 1012,
  },
  {
    id: "mavera-tavuk-burger",
    menuItemId: "mavera-tavuk-burger",
    menuMatchStatus: "exact",
    inAccordion: true,
    accordionOrder: 10,
    visualAlign: { closedScale: 1.431, openScale: 1.2, offsetX: 0, offsetY: -5 },
    sourceFilename: "Mavera Tavuk Burger.jpg",
    imageSrc: "/images/products/optimized/mavera-tavuk-burger.webp",
    thumbSrc: "/images/products/optimized/thumbs/mavera-tavuk-burger.webp",
    imageAlt:
      "Kemiksiz çıtır tavuk, özel sos ve cheddar peynirli Mavera Tavuk Burger",
    width: 1100,
    height: 831,
  },
  {
    id: "tavuk-burger",
    menuItemId: "tavuk-burger",
    menuMatchStatus: "exact",
    inAccordion: true,
    accordionOrder: 11,
    visualAlign: { closedScale: 1.462, openScale: 1.22, offsetX: 0, offsetY: -5 },
    sourceFilename: "Tavuk Burger.jpg",
    imageSrc: "/images/products/optimized/tavuk-burger.webp",
    thumbSrc: "/images/products/optimized/thumbs/tavuk-burger.webp",
    imageAlt: "Kemiksiz çıtır tavuk ve göbek marullu Tavuk Burger",
    width: 1100,
    height: 813,
  },
  {
    id: "chili-tavuk-burger",
    menuItemId: "chili-tavuk-burger",
    menuMatchStatus: "exact",
    inAccordion: true,
    accordionOrder: 12,
    visualAlign: { closedScale: 1.403, openScale: 1.22, offsetX: 0, offsetY: -4 },
    sourceFilename: "Chili Tavuk Burger.jpg",
    imageSrc: "/images/products/optimized/chili-tavuk-burger.webp",
    thumbSrc: "/images/products/optimized/thumbs/chili-tavuk-burger.webp",
    imageAlt: "Acı biber reçeli ve çıtır tavuklu Chili Tavuk Burger",
    width: 1100,
    height: 844,
  },
  {
    id: "cheddarli-tavuk-burger",
    menuItemId: "cheddarli-tavuk-burger",
    menuMatchStatus: "exact",
    inAccordion: true,
    accordionOrder: 13,
    visualAlign: { closedScale: 1.593, openScale: 1.26, offsetX: 0, offsetY: -5 },
    sourceFilename: "Cheddarlı Tavuk Burger.jpg",
    imageSrc: "/images/products/optimized/cheddarli-tavuk-burger.webp",
    thumbSrc: "/images/products/optimized/thumbs/cheddarli-tavuk-burger.webp",
    imageAlt: "Çıtır tavuk ve erimiş cheddar peynirli Cheddarlı Tavuk Burger",
    width: 1100,
    height: 748,
  },
  {
    id: "barbeku-tavuk-burger",
    menuItemId: "barbeku-tavuk-burger",
    menuMatchStatus: "exact",
    inAccordion: true,
    accordionOrder: 14,
    visualAlign: { closedScale: 1.464, openScale: 1.22, offsetX: 0, offsetY: -4 },
    sourceFilename: "Barbekü Tavuk Burger.jpg",
    imageSrc: "/images/products/optimized/barbeku-tavuk-burger.webp",
    thumbSrc: "/images/products/optimized/thumbs/barbeku-tavuk-burger.webp",
    imageAlt: "Kemiksiz çıtır tavuk ve barbekü soslu Barbekü Tavuk Burger",
    width: 1100,
    height: 811,
  },

  // ── VİTRİN DIŞINDA TUTULAN ÜRÜNLER (inAccordion: false) ──────────────────
  {
    id: "duble-mavera-burger",
    menuItemId: "mavera-burger",
    menuMatchStatus: "derived-double",
    menuMatchNote:
      "Dijital menüde ayrı duble satırı yerine '+ Hamburger Köftesi' ekstrası ile sunulur.",
    title: "Duble Mavera Burger",
    isDouble: true,
    inAccordion: false,
    accordionOrder: 15,
    exclusionReason:
      "Son vitrin revizyonunda 14 ürünlük seçki sadeleştirmesi kapsamında vitrinden çıkarıldı (kaynak dosya ve menü korundu).",
    sourceFilename: "Duble Mavera Burger.jpg",
    imageSrc: "/images/products/optimized/duble-mavera-burger.webp",
    thumbSrc: "/images/products/optimized/thumbs/duble-mavera-burger.webp",
    imageAlt:
      "Çift katlı köftesi, çift cheddar ve kibrit patatesiyle Duble Mavera Burger",
    width: 1093,
    height: 1100,
  },
  {
    id: "duble-klasik-burger",
    menuItemId: "klasik-burger",
    menuMatchStatus: "derived-double",
    menuMatchNote:
      "Dijital menüde ayrı duble satırı yerine '+ Hamburger Köftesi' ekstrası ile sunulur.",
    title: "Duble Klasik Burger",
    isDouble: true,
    inAccordion: false,
    accordionOrder: 16,
    exclusionReason:
      "Son vitrin revizyonunda 14 ürünlük seçki sadeleştirmesi kapsamında vitrinden çıkarıldı (kaynak dosya ve menü korundu).",
    sourceFilename: "Duble Klasik Burger.jpg",
    imageSrc: "/images/products/optimized/duble-klasik-burger.webp",
    thumbSrc: "/images/products/optimized/thumbs/duble-klasik-burger.webp",
    imageAlt: "Çift katlı ızgara köftesi ve taze sebzeleriyle Duble Klasik Burger",
    width: 1006,
    height: 1100,
  },
  {
    id: "mega-tiftik-burger",
    menuItemId: "mega-tiftik-burger",
    menuMatchStatus: "exact",
    inAccordion: false,
    accordionOrder: 17,
    exclusionReason:
      "Mega burger kategorisinde olduğu için vitrin seçkisinin dışında tutuldu.",
    sourceFilename: "Mega Tiftik Burger.jpg",
    imageSrc: "/images/products/optimized/mega-tiftik-burger.webp",
    thumbSrc: "/images/products/optimized/thumbs/mega-tiftik-burger.webp",
    imageAlt:
      "Tiftik kaburga eti ve hamburger köftesini birleştiren Mega Tiftik Burger",
    width: 1100,
    height: 1003,
  },
  {
    id: "tavuk-kase",
    menuItemId: "tavuk-kase",
    menuMatchStatus: "exact",
    inAccordion: false,
    accordionOrder: 18,
    exclusionReason:
      "Tavuk kase ürünü olduğu için burger vitrininin dışında tutuldu.",
    sourceFilename: "Tavuk Kase.jpg",
    imageSrc: "/images/products/optimized/tavuk-kase.webp",
    thumbSrc: "/images/products/optimized/thumbs/tavuk-kase.webp",
    imageAlt:
      "Seramik kasede dilimlenmiş çıtır tavuk, patates kızartması, turşu ve ranch soslu Tavuk Kase",
    width: 1100,
    height: 780,
  },
  {
    id: "mavera-sosyete",
    menuMatchStatus: "unmatched",
    menuMatchNote:
      "Dijital menü verisinde 'Mavera Sosyete' kaydı bulunmamaktadır.",
    inAccordion: false,
    accordionOrder: 19,
    exclusionReason:
      "Sosisli/aperatif sunumu ve dijital menüde karşılığı bulunmaması nedeniyle vitrin dışı bırakıldı.",
    title: "Mavera Sosyete",
    category: "Özel Seçki",
    description:
      "Bu ürün için dijital menüde tanımlı içerik bilgisi henüz bulunmamaktadır.",
    sourceFilename: "Mavera Sosyete.jpg",
    imageSrc: "/images/products/optimized/mavera-sosyete.webp",
    thumbSrc: "/images/products/optimized/thumbs/mavera-sosyete.webp",
    imageAlt: "Mavera mutfağından Mavera Sosyete sunumu",
    width: 1095,
    height: 1100,
  },
  {
    id: "duble-cheeseburger",
    menuItemId: "cheeseburger",
    menuMatchStatus: "derived-double",
    inAccordion: false,
    accordionOrder: 20,
    exclusionReason:
      "14 panellik dengeli seçki kapsamında tekli Cheeseburger ile temsil edildi.",
    title: "Duble Cheeseburger",
    isDouble: true,
    sourceFilename: "Duble Cheeseburger.jpg",
    imageSrc: "/images/products/optimized/duble-cheeseburger.webp",
    thumbSrc: "/images/products/optimized/thumbs/duble-cheeseburger.webp",
    imageAlt:
      "Çift katlı köfte ve çift kat erimiş cheddar peynirli Duble Cheeseburger",
    width: 1100,
    height: 1078,
  },
  {
    id: "duble-tavuk-burger",
    menuItemId: "tavuk-burger",
    menuMatchStatus: "derived-double",
    inAccordion: false,
    accordionOrder: 21,
    exclusionReason:
      "14 panellik dengeli seçki kapsamında tekli Tavuk Burger ile temsil edildi.",
    title: "Duble Tavuk Burger",
    isDouble: true,
    sourceFilename: "Duble Tavuk Burger.jpg",
    imageSrc: "/images/products/optimized/duble-tavuk-burger.webp",
    thumbSrc: "/images/products/optimized/thumbs/duble-tavuk-burger.webp",
    imageAlt:
      "Çift katlı kemiksiz çıtır tavuk ve taze marullu Duble Tavuk Burger",
    width: 1100,
    height: 910,
  },
  {
    id: "duble-cheddarli-tavuk-burger",
    menuItemId: "cheddarli-tavuk-burger",
    menuMatchStatus: "derived-double",
    inAccordion: false,
    accordionOrder: 22,
    exclusionReason:
      "14 panellik dengeli seçki kapsamında tekli Cheddarlı Tavuk Burger ile temsil edildi.",
    title: "Duble Cheddarlı Tavuk Burger",
    isDouble: true,
    sourceFilename: "Duble Cheddarlı Tavuk Burger.jpg",
    imageSrc: "/images/products/optimized/duble-cheddarli-tavuk-burger.webp",
    thumbSrc:
      "/images/products/optimized/thumbs/duble-cheddarli-tavuk-burger.webp",
    imageAlt:
      "Çift katlı çıtır tavuk ve çift cheddar peynirli Duble Cheddarlı Tavuk Burger",
    width: 1100,
    height: 925,
  },
];

function resolveSeed(seed: ShowcaseProductSeed, index: number): ShowcaseProduct {
  const linked = seed.menuItemId
    ? MENU_ITEM_MAP.get(seed.menuItemId)
    : undefined;

  const category =
    seed.category ??
    (linked ? MENU_CATEGORY_MAP.get(linked.categoryId) : undefined) ??
    "Burger";

  const title = seed.title ?? linked?.name ?? seed.id;
  const baseDesc = seed.description ?? linked?.description ?? "";
  const description =
    seed.isDouble && baseDesc
      ? `Çift katlı — ${baseDesc.endsWith(".") ? baseDesc : `${baseDesc}.`}`
      : formatSentence(baseDesc);

  return {
    id: seed.id,
    menuItemId: seed.menuItemId,
    menuMatchStatus: seed.menuMatchStatus,
    menuMatchNote: seed.menuMatchNote,
    inAccordion: seed.inAccordion,
    accordionOrder: seed.accordionOrder,
    exclusionReason: seed.exclusionReason,
    visualAlign: {
      closedScale: seed.visualAlign?.closedScale ?? 1,
      openScale: seed.visualAlign?.openScale ?? 1,
      offsetX: seed.visualAlign?.offsetX ?? 0,
      offsetY: seed.visualAlign?.offsetY ?? 0,
    },
    indexLabel: String(index + 1).padStart(2, "0"),
    category,
    title,
    description,
    price: !seed.isDouble ? linked?.price : undefined,
    currency: !seed.isDouble ? linked?.currency : undefined,
    spiceLevel: linked?.spiceLevel,
    sourceFilename: seed.sourceFilename,
    imageSrc: seed.imageSrc,
    thumbSrc: seed.thumbSrc,
    imageAlt: seed.imageAlt,
    width: seed.width,
    height: seed.height,
  };
}

export const ACCORDION_PRODUCTS: ShowcaseProduct[] = SHOWCASE_PRODUCT_SEEDS.filter(
  (s) => s.inAccordion
)
  .sort((a, b) => a.accordionOrder - b.accordionOrder)
  .map((seed, idx) => resolveSeed(seed, idx));

export const EXCLUDED_SHOWCASE_PRODUCTS: ShowcaseProduct[] =
  SHOWCASE_PRODUCT_SEEDS.filter((s) => !s.inAccordion)
    .sort((a, b) => a.accordionOrder - b.accordionOrder)
    .map((seed, idx) => resolveSeed(seed, idx));
