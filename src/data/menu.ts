import type { MenuCategory, MenuItem, MenuUpgradeOption } from "@/types/menu";

/**
 * Mavera Burger — Merkezi Dijital Menü Verisi
 * Kaynak: referances/mavera-menu.pdf (Sayfa 2, Güncellenme Tarihi: 20.07.2026)
 *
 * Fiyat, içerik, acılık seviyesi veya gelecekteki ürün fotoğrafı (imageSrc)
 * değişiklikleri yalnızca bu dosyadan yapılır; bileşen kodu düzenlenmez.
 */
export const MENU_UPDATED_AT = "20.07.2026";

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: "hamburger",
    slug: "hamburger",
    indexLabel: "01",
    title: "Hamburger",
    note: "Bir adet hamburger köftesi 120 gramdır.",
  },
  {
    id: "tavuk-burger",
    slug: "tavuk-burger",
    indexLabel: "02",
    title: "Tavuk Burger",
  },
  {
    id: "tavuk-kase",
    slug: "tavuk-kase",
    indexLabel: "03",
    title: "Tavuk Kase",
  },
  {
    id: "atistirmalik",
    slug: "atistirmalik",
    indexLabel: "04",
    title: "Atıştırmalık",
  },
  {
    id: "ekstralar",
    slug: "ekstralar",
    indexLabel: "05",
    title: "Ekstralar",
  },
  {
    id: "icecek",
    slug: "icecek",
    indexLabel: "06",
    title: "İçecek",
  },
  {
    id: "sos",
    slug: "sos",
    indexLabel: "07",
    title: "Sos",
  },
];

export const MENU_ITEMS: MenuItem[] = [
  // ── 01. HAMBURGER (10 ürün) ─────────────────────────────────────────────
  {
    id: "mavera-burger",
    categoryId: "hamburger",
    name: "Mavera Burger",
    price: 450,
    currency: "₺",
    spiceLevel: 3,
    description:
      "hamburger köftesi, özel sos (orta acı), cheddar, karamelize soğan, kibrit patates, turşu",
  },
  {
    id: "truflu-burger",
    categoryId: "hamburger",
    name: "Trüflü Burger",
    price: 450,
    currency: "₺",
    description:
      "hamburger köftesi, trüflü mayonez, cheddar, karamelize soğan, turşu",
  },
  {
    id: "ma-chili",
    categoryId: "hamburger",
    name: "Ma'chili",
    price: 475,
    currency: "₺",
    spiceLevel: 4,
    description:
      "hamburger köftesi, acı biber reçeli, cheddar, roka, mayonez, turşu",
  },
  {
    id: "ma-cherry",
    categoryId: "hamburger",
    name: "Ma'cherry",
    price: 475,
    currency: "₺",
    description: "hamburger köftesi, vişne reçeli, tulum peyniri, roka",
  },
  {
    id: "tiftik-burger",
    categoryId: "hamburger",
    name: "Tiftik Burger",
    price: 575,
    currency: "₺",
    description:
      "tiftik kaburga eti (70g), cheddar, barbekü sos, karamelize soğan, kibrit patates, turşu",
  },
  {
    id: "chili-tiftik-burger",
    categoryId: "hamburger",
    name: "Chili Tiftik Burger",
    price: 595,
    currency: "₺",
    spiceLevel: 4,
    description:
      "tiftik kaburga eti (70g), cheddar, acı biber reçeli, barbekü sos, kibrit patates, turşu",
  },
  {
    id: "mega-tiftik-burger",
    categoryId: "hamburger",
    name: "Mega Tiftik Burger",
    price: 725,
    currency: "₺",
    description:
      "tiftik kaburga eti (70g), hamburger köftesi, cheddar, karamelize soğan, kibrit patates, barbekü sos, turşu",
  },
  {
    id: "klasik-burger",
    categoryId: "hamburger",
    name: "Klasik Burger",
    price: 410,
    currency: "₺",
    description:
      "hamburger köftesi, domates, karamelize soğan, göbek marul, ketçap, mayonez, turşu",
  },
  {
    id: "cheeseburger",
    categoryId: "hamburger",
    name: "Cheeseburger",
    price: 430,
    currency: "₺",
    description:
      "hamburger köftesi, cheddar, karamelize soğan, göbek marul, ketçap, mayonez, turşu",
  },
  {
    id: "barbeku-burger",
    categoryId: "hamburger",
    name: "Barbekü Burger",
    price: 420,
    currency: "₺",
    description:
      "hamburger köftesi, barbekü sos, karamelize soğan, göbek marul, mayonez, turşu",
  },

  // ── 02. TAVUK BURGER (5 ürün) ───────────────────────────────────────────
  {
    id: "mavera-tavuk-burger",
    categoryId: "tavuk-burger",
    name: "Mavera Tavuk Burger",
    price: 400,
    currency: "₺",
    spiceLevel: 3,
    description:
      "kemiksiz çıtır tavuk, özel sos (orta acı), cheddar, göbek marul, turşu",
  },
  {
    id: "tavuk-burger",
    categoryId: "tavuk-burger",
    name: "Tavuk Burger",
    price: 365,
    currency: "₺",
    description: "kemiksiz çıtır tavuk, göbek marul, ketçap, mayonez, turşu",
  },
  {
    id: "chili-tavuk-burger",
    categoryId: "tavuk-burger",
    name: "Chili Tavuk Burger",
    price: 420,
    currency: "₺",
    spiceLevel: 4,
    description:
      "kemiksiz çıtır tavuk, acı biber reçeli, cheddar, göbek marul, mayonez, turşu",
  },
  {
    id: "cheddarli-tavuk-burger",
    categoryId: "tavuk-burger",
    name: "Cheddarlı Tavuk Burger",
    price: 385,
    currency: "₺",
    description:
      "kemiksiz çıtır tavuk, cheddar, göbek marul, ketçap, mayonez, turşu",
  },
  {
    id: "barbeku-tavuk-burger",
    categoryId: "tavuk-burger",
    name: "Barbekü Tavuk Burger",
    price: 375,
    currency: "₺",
    description:
      "kemiksiz çıtır tavuk, barbekü sos, göbek marul, mayonez, turşu",
  },

  // ── 03. TAVUK KASE (3 ürün) ─────────────────────────────────────────────
  {
    id: "tavuk-kase",
    categoryId: "tavuk-kase",
    name: "Tavuk Kase",
    price: 350,
    currency: "₺",
    description: "dilimlenmiş çıtır tavuk, patates kızartması, turşu, ranch sos",
  },
  {
    id: "mavera-tavuk-kase",
    categoryId: "tavuk-kase",
    name: "Mavera Tavuk Kase",
    price: 370,
    currency: "₺",
    spiceLevel: 3,
    description:
      "dilimlenmiş çıtır tavuk, patates kızartması, turşu, özel sos (orta acı)",
  },
  {
    id: "sebzeli-tavuk-kase",
    categoryId: "tavuk-kase",
    name: "Sebzeli Tavuk Kase",
    price: 360,
    currency: "₺",
    description:
      "dilimlenmiş çıtır tavuk, patates kızartması, salata, turşu, ranch sos",
  },

  // ── 04. ATIŞTIRMALIK (7 ürün) ───────────────────────────────────────────
  {
    id: "patates-kizartmasi",
    categoryId: "atistirmalik",
    name: "Patates Kızartması",
    note: "tek kişilik",
    price: 90,
    currency: "₺",
  },
  {
    id: "patates-kova",
    categoryId: "atistirmalik",
    name: "Patates Kova",
    price: 160,
    currency: "₺",
  },
  {
    id: "6li-sogan-halkasi",
    categoryId: "atistirmalik",
    name: "6'lı Soğan Halkası",
    price: 110,
    currency: "₺",
  },
  {
    id: "12li-sogan-halkasi",
    categoryId: "atistirmalik",
    name: "12'li Soğan Halkası",
    price: 200,
    currency: "₺",
  },
  {
    id: "4lu-mozzarella-cubugu",
    categoryId: "atistirmalik",
    name: "4'lü Mozzarella Çubuğu",
    price: 150,
    currency: "₺",
  },
  {
    id: "8li-mozzarella-cubugu",
    categoryId: "atistirmalik",
    name: "8'li Mozzarella Çubuğu",
    price: 270,
    currency: "₺",
  },
  {
    id: "karisik-kova",
    categoryId: "atistirmalik",
    name: "Karışık Kova",
    price: 325,
    currency: "₺",
    description: "4 adet mozzarella çubuğu, 4 adet soğan halkası, patates kızartması",
  },

  // ── 05. EKSTRALAR (3 ürün) ──────────────────────────────────────────────
  {
    id: "ekstra-hamburger-koftesi",
    categoryId: "ekstralar",
    name: "+ Hamburger Köftesi",
    price: 250,
    currency: "₺",
  },
  {
    id: "ekstra-cheddar-peyniri",
    categoryId: "ekstralar",
    name: "+ Cheddar Peyniri",
    price: 20,
    currency: "₺",
  },
  {
    id: "ekstra-kemiksiz-citir-tavuk",
    categoryId: "ekstralar",
    name: "+ Kemiksiz Çıtır Tavuk",
    price: 185,
    currency: "₺",
  },

  // ── 06. İÇECEK (7 ürün) ─────────────────────────────────────────────────
  {
    id: "el-yapimi-limonata",
    categoryId: "icecek",
    name: "El Yapımı Limonata",
    price: 160,
    currency: "₺",
  },
  {
    id: "kutu-icecekler",
    categoryId: "icecek",
    name: "Kutu İçecekler",
    price: 100,
    currency: "₺",
  },
  {
    id: "litre-icecekler",
    categoryId: "icecek",
    name: "Litre İçecekler",
    price: 160,
    currency: "₺",
  },
  {
    id: "turk-kahvesi",
    categoryId: "icecek",
    name: "Türk Kahvesi",
    price: 120,
    currency: "₺",
  },
  {
    id: "sade-soda",
    categoryId: "icecek",
    name: "Sade Soda",
    price: 50,
    currency: "₺",
  },
  {
    id: "sise-ayran",
    categoryId: "icecek",
    name: "Şişe Ayran",
    price: 85,
    currency: "₺",
  },
  {
    id: "su",
    categoryId: "icecek",
    name: "Su",
    price: 35,
    currency: "₺",
  },

  // ── 07. SOS (6 ürün) ────────────────────────────────────────────────────
  {
    id: "aci-biber-receli",
    categoryId: "sos",
    name: "Acı Biber Reçeli",
    price: 50,
    currency: "₺",
  },
  {
    id: "truflu-mayonez",
    categoryId: "sos",
    name: "Trüflü Mayonez",
    price: 30,
    currency: "₺",
  },
  {
    id: "barbeku-sos",
    categoryId: "sos",
    name: "Barbekü Sos",
    price: 30,
    currency: "₺",
  },
  {
    id: "ranch-sos",
    categoryId: "sos",
    name: "Ranch Sos",
    price: 30,
    currency: "₺",
  },
  {
    id: "balli-hardal",
    categoryId: "sos",
    name: "Ballı Hardal",
    price: 30,
    currency: "₺",
  },
  {
    id: "aci-sos",
    categoryId: "sos",
    name: "Acı Sos",
    price: 30,
    currency: "₺",
  },
];

export const MENU_UPGRADES: MenuUpgradeOption[] = [
  {
    id: "upgrade-single",
    price: 150,
    currency: "₺",
    headline: "Fark ile ürünlerinizi menüye çevirebilirsiniz.",
    includes: "+4 soğan halkası, kutu içecek",
  },
  {
    id: "upgrade-double",
    price: 260,
    currency: "₺",
    headline: "Fark ile ürünlerinizi ikili menüye çevirebilirsiniz.",
    includes: "+8 soğan halkası, litre içecek",
  },
];

export const MENU_SERVICE_NOTES: string[] = [
  "Hamburger ve tavuk burger çeşitleri patates kızartması ile servis edilir.",
  "Patates kızartması baharatlı olarak servis edilir.",
  "Servis süresi 15-20 dakikadır.",
];
