# Backup Manifest — Mavera Burger (Pre-Experimental Showcase)

- **Created at:** 2026-12-08
- **Archive:** `backups/mavera-pre-experimental-showcase-2026-12-08.zip`
- **Included:**
  - `src/` (tüm sayfa, bileşen, veri ve stil dosyaları)
  - `public/images/processed/products/` (mevcut 18 ürün görseli)
  - `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`

## Geri Dönüş (Revert) Talimatı
Ana sayfadaki mevcut çalışan ürün vitrinine (`FeaturedProductsSection`) ve mevcut sayfalara bu deneysel çalışma sırasında **dokunulmamıştır**.
Deneysel sayfayı (`/experimental-showcase`) kaldırmak veya eski duruma tamamen dönmek için:
1. `src/app/experimental-showcase/`, `src/components/showcase/` (deneysel bileşenler), `src/data/showcase-products.ts` ve `public/images/products/optimized/` dosyalarını silebilirsiniz, veya
2. Gerekirse `backups/mavera-pre-experimental-showcase-2026-12-08.zip` arşivini proje köküne geri açabilirsiniz.
