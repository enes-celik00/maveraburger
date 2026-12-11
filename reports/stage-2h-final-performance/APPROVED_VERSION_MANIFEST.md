# MAVERA BURGER — ONAYLI SÜRÜM MANİFESTOSU (AŞAMA 2H)

**Tarih:** 2026-12-11  
**Proje:** Mavera Burger (`Next.js 16.5.0`, `React 19.3.1`, `Turbopack`)  
**Durum:** Kullanıcı tarafından fiziksel telefon ve masaüstü cihazlarda test edilip onaylanmış nihai performans sürümü; kaynak kod, CSS, medya veya bağımlılık değiştirilmeden kilitlenmiştir.

---

## 1. ONAYLI SÜRÜM YEDEĞİ

- **Arşiv Dosyası:** `backups/mavera-final-performance-approved-2026-12-11.zip`
- **Arşiv SHA-256:** `5F6F5AD658DEBACCB1BE9B567EEFC529F3156CBE939E11BB622C81DC5CEDEC1B`
- **Arşiv Boyutu:** `21.710.243` bayt (~`20.70 MB`)
- **Sıkıştırılmamış Toplam Veri:** `23.640.862` bayt (~`22.55 MB`)
- **Toplam Girdi Sayısı:** `126` dosya
- **Bütünlük Doğrulaması:** `System.IO.Compression.ZipFile::OpenRead` ile arşivdeki tüm `126` girdi akışı sonuna kadar okunarak sıfır hata (`ZIP_OK`) doğrulandı.

### Yedek Kapsamı
- `src/` (`39` dosya — tüm uygulama sayfaları, bileşenler, veri dosyaları, kütüphane ve tip tanımları)
- `public/` (`77` dosya — `23.125.548` bayt / `22.05 MB` — aktif video, görseller, logolar ve ürün fotoğraf arşivi)
- `scripts/` (`1` dosya — `prepare-showcase-images.mjs`)
- Kök yapılandırma ve kilit dosyaları (`9` dosya): `.gitignore`, `AGENTS.md`, `eslint.config.mjs`, `next.config.ts`, `next-env.d.ts`, `package.json`, `package-lock.json`, `README.md`, `tsconfig.json`

### Dışlanan Alanlar ve Güvenlik Kontrolü
- `node_modules/`, `.next/`, `backups/`, `reports/`, `.git/` arşiv dışında bırakılmıştır.
- Proje kökünde `.env*` dosyası bulunmamaktadır; kaynak kodunda (`src/`) gömülü gizli anahtar veya hassas ortam değişkeni tespit edilmemiştir.
- Önceki yedek arşivlerinin ve manifest dosyalarının hiçbiri değiştirilmemiştir, silinmemiştir. GitHub kullanılmamıştır.

---

## 2. KORUNAN ÖNCEKİ YEDEKLER

`backups/` klasöründe mevcut önceki tüm yedekler olduğu gibi korunmaktadır:
- `mavera-pre-experimental-showcase-2026-12-08.zip`
- `mavera-pre-final-accordion-2026-12-08.zip`
- `mavera-pre-final-polish-2026-12-09.zip`
- `mavera-final-approved-design-2026-12-09.zip`
- `mavera-pre-hero-mobile-fix-2026-12-09.zip`
- `mavera-post-mobile-hero-approved-2026-12-09.zip`
- `mavera-pre-low-risk-performance-optimization-2026-12-10.zip`
- `mavera-pre-digital-menu-optimization-2026-12-10.zip`

---

## 3. KİLİTLİ DOSYA VE MEDYA BÜTÜNLÜK TABLOSU

| Bileşen / Varlık | Boyut (Bayt) | SHA-256 |
|---|---:|---|
| `src/components/sections/HeroSection.tsx` | `45.115` | `E29ADF2FCA3A6A7D3D40B9015D9FC29ECE2644EDE1091BA06495866C9203F2A3` |
| `src/data/burger-stages.ts` | `1.927` | `6B1DBC4F4421527AC85EE612D2BED9FD0F1455E74D9A7ECA0653AF68B04F7DA1` |
| `src/components/signature/SignatureLine.tsx` | `3.888` | `6E791392FD7252F8728F68469457AE59BB3782B9FBB8812EDBBB2B62F849B436` |
| `src/components/signature/SignatureLineStatic.tsx` | `2.327` | `131191537096F127D0D8E90FE604B3ADF05359B2A40F125FBC1BC2D10E5CAC10` |
| `src/components/signature/SignatureSprite.tsx` | `972` | `D64D20B33983CCDC15079AFF46FD425593638F080EE00EBDC495A605C2E5EBD4` |
| `public/videos/mavera-burger-new-alpha-stage-Enes.mp4` | `3.577.825` | `DE7A1662C4375811CDE271CAB6ADA8946658F84A63007C2EA8638376CAEA753D` |
| `public/images/burger-stage-new-poster.webp` | `33.992` | `A15B09492003BC58DBB69E308D31D92DD9671BA128E5AC019591690700B633EE` |
| `public/images/burger-stage-new-final.webp` | `66.708` | `454A761CB4693CB06B76B1CBF95D6B341ED75CBDB1E418C8DB39EBFA156AD19D` |

---

## 4. ÇALIŞMA ORTAMI VE ÇALIŞAN SUNUCU DURUMU

- **Aktif Üretim Rotaları (`next build`):** `/`, `/_not-found`, `/experimental-showcase`, `/menu` (tümü statik ön-üretimli).
- **Toplam Çalışma Dosyası (`node_modules`, `.next`, `backups`, `reports` hariç):** `129` dosya, `24.936.591` bayt (~`23.78 MB`).
- **Production Sunucusu:** `0.0.0.0:3001` üzerinde `next start -p 3001 -H 0.0.0.0` çalışır durumda bırakılmıştır (`/` ve `/menu` HTTP `200`).
