/**
 * Mavera Burger — Salt Okunur Menü ve Vitrin Veri Bütünlüğü Doğrulama Scripti
 *
 * Kullanım: node scripts/validate-menu.mjs  (veya: npm run validate:menu)
 * - Mevcut devDependencies içindeki `typescript` paketini kullanır; ek bağımlılık gerektirmez.
 * - Hiçbir menü, vitrin veya kaynak dosyayı değiştirmez (strictly read-only).
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");

function loadTsModule(relPath, customMocks = {}) {
  const absPath = path.join(ROOT, relPath);
  const source = fs.readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: absPath,
  });

  const mod = { exports: {} };
  const localRequire = (specifier) => {
    if (specifier in customMocks) return customMocks[specifier];
    return require(specifier);
  };

  const wrapped = new vm.Script(
    `(function(exports, require, module, __filename, __dirname) {\n${outputText}\n})`,
    { filename: absPath }
  );
  const fn = wrapped.runInThisContext();
  fn(mod.exports, localRequire, mod, absPath, path.dirname(absPath));
  return mod.exports;
}

function publicAssetExists(webPath) {
  if (typeof webPath !== "string" || !webPath.startsWith("/")) return false;
  const rel = webPath.replace(/^\/+/, "");
  return fs.existsSync(path.join(PUBLIC_DIR, rel));
}

function main() {
  const errors = [];
  const warnings = [];

  const menuMod = loadTsModule("src/data/menu.ts");
  const showcaseMod = loadTsModule("src/data/showcase-products.ts", {
    "@/data/menu": menuMod,
  });
  const stagesMod = loadTsModule("src/data/burger-stages.ts");

  const {
    MENU_UPDATED_AT,
    MENU_CATEGORIES,
    MENU_ITEMS,
    MENU_UPGRADES,
    MENU_SERVICE_NOTES,
  } = menuMod;

  const {
    SHOWCASE_PRODUCT_SEEDS,
    ACCORDION_PRODUCTS,
    EXCLUDED_SHOWCASE_PRODUCTS,
  } = showcaseMod;

  const { HERO_VIDEO } = stagesMod;

  // 1. Üst düzey sabit kontrolleri
  if (typeof MENU_UPDATED_AT !== "string" || !/^\d{2}\.\d{2}\.\d{4}$/.test(MENU_UPDATED_AT)) {
    errors.push(`MENU_UPDATED_AT geçersiz biçimde: "${MENU_UPDATED_AT}" (beklenen: GG.AA.YYYY)`);
  }
  if (!Array.isArray(MENU_CATEGORIES) || MENU_CATEGORIES.length === 0) {
    errors.push("MENU_CATEGORIES boş veya dizi değil.");
  }
  if (!Array.isArray(MENU_ITEMS) || MENU_ITEMS.length === 0) {
    errors.push("MENU_ITEMS boş veya dizi değil.");
  }
  if (!Array.isArray(MENU_UPGRADES) || MENU_UPGRADES.length === 0) {
    errors.push("MENU_UPGRADES boş veya dizi değil.");
  }
  if (!Array.isArray(MENU_SERVICE_NOTES) || MENU_SERVICE_NOTES.length === 0) {
    errors.push("MENU_SERVICE_NOTES boş veya dizi değil.");
  }

  // 2. Kategori doğrulaması
  const categoryIds = new Set();
  const categorySlugs = new Set();
  const categoryLabels = new Set();

  for (const cat of MENU_CATEGORIES ?? []) {
    if (!cat.id || typeof cat.id !== "string") {
      errors.push(`Geçersiz kategori id: ${JSON.stringify(cat)}`);
      continue;
    }
    if (categoryIds.has(cat.id)) {
      errors.push(`Yinelenen kategori id: "${cat.id}"`);
    }
    categoryIds.add(cat.id);

    if (!cat.slug || categorySlugs.has(cat.slug)) {
      errors.push(`Eksik veya yinelenen kategori slug: "${cat.slug}"`);
    }
    categorySlugs.add(cat.slug);

    if (cat.id !== cat.slug) {
      errors.push(`Kategori id ve slug eşleşmiyor: id="${cat.id}", slug="${cat.slug}"`);
    }
    if (!cat.indexLabel || categoryLabels.has(cat.indexLabel)) {
      errors.push(`Eksik veya yinelenen kategori indexLabel: "${cat.indexLabel}" (${cat.id})`);
    }
    categoryLabels.add(cat.indexLabel);

    if (!cat.title || typeof cat.title !== "string" || !cat.title.trim()) {
      errors.push(`Eksik kategori başlığı: "${cat.id}"`);
    }
  }

  // 3. Menü ürünleri doğrulaması
  const itemIds = new Set();
  const itemsByCategory = new Map();
  for (const catId of categoryIds) itemsByCategory.set(catId, 0);

  for (const item of MENU_ITEMS ?? []) {
    if (!item.id || typeof item.id !== "string" || !item.id.trim()) {
      errors.push(`Eksik ürün id: ${JSON.stringify(item)}`);
      continue;
    }
    if (itemIds.has(item.id)) {
      errors.push(`Yinelenen ürün id: "${item.id}"`);
    }
    itemIds.add(item.id);

    if (!item.name || typeof item.name !== "string" || !item.name.trim()) {
      errors.push(`Eksik veya boş ürün ismi: "${item.id}"`);
    }
    if (!item.categoryId || !categoryIds.has(item.categoryId)) {
      errors.push(`Geçersiz kategori bağlantısı: "${item.id}" -> "${item.categoryId}"`);
    } else {
      itemsByCategory.set(item.categoryId, (itemsByCategory.get(item.categoryId) ?? 0) + 1);
    }

    if (typeof item.price !== "number" || !Number.isFinite(item.price) || item.price <= 0) {
      errors.push(`Geçersiz veya negatif/sıfır fiyat: "${item.id}" -> ${String(item.price)}`);
    }
    if (item.currency !== "₺") {
      errors.push(`Geçersiz para birimi: "${item.id}" -> "${String(item.currency)}"`);
    }
    if (
      item.spiceLevel !== undefined &&
      (!Number.isInteger(item.spiceLevel) || item.spiceLevel < 1 || item.spiceLevel > 5)
    ) {
      errors.push(`Geçersiz spiceLevel (1-5 arası tam sayı olmalı): "${item.id}" -> ${String(item.spiceLevel)}`);
    }
    if (item.imageSrc !== undefined && !publicAssetExists(item.imageSrc)) {
      errors.push(`Bozuk ürün görseli yolu (MENU_ITEMS): "${item.id}" -> "${item.imageSrc}"`);
    }
  }

  for (const [catId, count] of itemsByCategory.entries()) {
    if (count === 0) {
      warnings.push(`Kategori içinde hiç ürün yok: "${catId}"`);
    }
  }

  // 4. Yükseltme seçenekleri ve servis notları doğrulaması
  const upgradeIds = new Set();
  for (const up of MENU_UPGRADES ?? []) {
    if (!up.id || upgradeIds.has(up.id)) {
      errors.push(`Eksik veya yinelenen yükseltme id: "${up.id}"`);
    }
    upgradeIds.add(up.id);
    if (typeof up.price !== "number" || !Number.isFinite(up.price) || up.price <= 0) {
      errors.push(`Geçersiz yükseltme fiyatı: "${up.id}" -> ${String(up.price)}`);
    }
    if (up.currency !== "₺") {
      errors.push(`Geçersiz yükseltme para birimi: "${up.id}" -> "${String(up.currency)}"`);
    }
    if (!up.headline?.trim() || !up.includes?.trim()) {
      errors.push(`Eksik yükseltme metni: "${up.id}"`);
    }
  }

  for (const [idx, note] of (MENU_SERVICE_NOTES ?? []).entries()) {
    if (typeof note !== "string" || !note.trim()) {
      errors.push(`Boş servis notu (indeks ${idx})`);
    }
  }

  // 5. Ana sayfa vitrini (SHOWCASE_PRODUCT_SEEDS) ile tutarlılık ve görsel doğrulaması
  const seedIds = new Set();
  const accordionOrders = new Set();

  for (const seed of SHOWCASE_PRODUCT_SEEDS ?? []) {
    if (!seed.id || seedIds.has(seed.id)) {
      errors.push(`Eksik veya yinelenen vitrin ürün id: "${seed.id}"`);
    }
    seedIds.add(seed.id);

    if (accordionOrders.has(seed.accordionOrder)) {
      errors.push(`Yinelenen accordionOrder: ${seed.accordionOrder} (${seed.id})`);
    }
    accordionOrders.add(seed.accordionOrder);

    if (seed.menuItemId) {
      if (!itemIds.has(seed.menuItemId)) {
        errors.push(
          `Ana sayfa vitrininde geçersiz menuItemId referansı: "${seed.id}" -> "${seed.menuItemId}"`
        );
      }
    } else if (seed.menuMatchStatus !== "unmatched") {
      errors.push(`"${seed.id}" için menuItemId eksik (menuMatchStatus: "${seed.menuMatchStatus}")`);
    }

    if (seed.inAccordion && (!seed.menuItemId || seed.menuMatchStatus !== "exact")) {
      warnings.push(
        `Aktif Accordion ürünü "${seed.id}" birebir menü eşleşmesine sahip değil (${seed.menuMatchStatus}).`
      );
    }

    if (!publicAssetExists(seed.imageSrc)) {
      errors.push(`Bozuk vitrin görseli (imageSrc): "${seed.id}" -> "${seed.imageSrc}"`);
    }
    if (!publicAssetExists(seed.thumbSrc)) {
      errors.push(`Bozuk vitrin küçük görseli (thumbSrc): "${seed.id}" -> "${seed.thumbSrc}"`);
    }
    const sourcePath = path.join(PUBLIC_DIR, "images", "products", "source", seed.sourceFilename || "");
    if (!seed.sourceFilename || !fs.existsSync(sourcePath)) {
      errors.push(`Eksik kaynak ürün fotoğrafı: "${seed.id}" -> "public/images/products/source/${seed.sourceFilename}"`);
    }
  }

  // 6. Kilitli Hero medya varlıklarının varlığı
  for (const [label, webPath] of [
    ["HERO_VIDEO.alphaSrc", HERO_VIDEO?.alphaSrc],
    ["HERO_VIDEO.posterImage", HERO_VIDEO?.posterImage],
    ["HERO_VIDEO.fallbackImage", HERO_VIDEO?.fallbackImage],
  ]) {
    if (!publicAssetExists(webPath)) {
      errors.push(`Eksik Hero medya varlığı (${label}): "${webPath}"`);
    }
  }

  // Özet çıktı
  console.log("=== MAVERA MENÜ & VİTRİN VERİ DOĞRULAMA RAPORU ===");
  console.log(`Güncellenme Tarihi : ${MENU_UPDATED_AT}`);
  console.log(`Kategoriler        : ${MENU_CATEGORIES.length}`);
  console.log(`Menü Ürünleri      : ${MENU_ITEMS.length}`);
  console.log(
    `Yükseltmeler       : ${MENU_UPGRADES.map((u) => `${u.id} (+${u.currency}${u.price})`).join(", ")}`
  );
  console.log(
    `Vitrin Accordion   : ${ACCORDION_PRODUCTS.length} aktif / ${EXCLUDED_SHOWCASE_PRODUCTS.length} vitrin dışı`
  );
  console.log("Kategori Dağılımı  :");
  for (const cat of MENU_CATEGORIES) {
    console.log(`  - ${cat.indexLabel}. ${cat.title} (${cat.id}): ${itemsByCategory.get(cat.id)} ürün`);
  }

  if (warnings.length > 0) {
    console.log("\nUyarılar:");
    for (const w of warnings) console.log(`  [UYARI] ${w}`);
  }

  if (errors.length > 0) {
    console.error("\nHatalar:");
    for (const err of errors) console.error(`  [HATA] ${err}`);
    process.exit(1);
  }

  console.log("\nSONUÇ: TÜM MENÜ VE VİTRİN VERİ KONTROLLERİ BAŞARIYLA GEÇTİ (0 HATA).");
}

main();
