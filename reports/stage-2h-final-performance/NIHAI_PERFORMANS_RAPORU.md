# MAVERA BURGER — AŞAMA 2H: NİHAİ PERFORMANS ÖLÇÜMÜ VE ONAYLI SÜRÜM RAPORU

**Tarih:** 2026-12-11  
**Proje:** Mavera Burger (`Next.js 16.5.0`, `React 19.3.1`, `Turbopack`)  
**Durum:** Aşama 2F sonrası sürüm kullanıcı tarafından fiziksel telefon ve masaüstü cihazlarda onaylanmıştır. Aşama 2G GPU optimizasyonu iptal edilmiş; Aşama 2H kapsamında kod, CSS, medya veya bağımlılık değiştirilmeden nihai yedekleme, kilit ve doğrulama tamamlanmıştır.

---

## 1. YÖNETİCİ ÖZETİ VE KESİN KARAR

- **Onaylı Görsel & İşlevsel Durum:** Burger animasyonu akıcı çalışmaktadır; animasyonun görsel kalitesi, mobil tasarım, `14` ürünlü Accordion, `41` ürünlü dijital menü ve `7` kategori filtreleme geçişleri kullanıcı tarafından onaylanmıştır.
- **Değişiklik Yasağı Uyumu:** Bu aşamada kaynak kod (`src/`), CSS, video, görsel ve bağımlılıklarda (`package.json`) **hiçbir değişiklik yapılmamıştır**; hiçbir dosya silinmemiştir; GitHub kullanılmamıştır.
- **İlgili Teslim Belgeleri:**
  - [APPROVED_VERSION_MANIFEST.md](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2h-final-performance/APPROVED_VERSION_MANIFEST.md)
  - [ANIMATION_QUALITY_LOCK.md](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2h-final-performance/ANIMATION_QUALITY_LOCK.md)
  - [YAYIN_ONCESI_KALAN_ISLER.md](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2h-final-performance/YAYIN_ONCESI_KALAN_ISLER.md)
  - [measurements-final.json](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2h-final-performance/measurements-final.json)
  - [e2e-verification.json](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2h-final-performance/e2e-verification.json)

---

## 2. ONAYLI SÜRÜM YEDEĞİ VE KİLİT ÖZETİ

- **Yedek:** `backups/mavera-final-performance-approved-2026-12-11.zip`
- **Bütünlük & SHA-256:** `126` girdi akışı okunarak doğrulandı (`ZIP_OK`, `21.710.243` bayt arşiv / `23.640.862` bayt sıkıştırılmamış).
  - Arşiv SHA-256: `5F6F5AD658DEBACCB1BE9B567EEFC529F3156CBE939E11BB622C81DC5CEDEC1B`
- **Önceki Yedekler:** Tamamı dokunulmadan korundu.
- **Animasyon Kilidi:** `HeroSection.tsx` (`E29ADF2FCA3A6A7D3D40B9015D9FC29ECE2644EDE1091BA06495866C9203F2A3`) ve `mavera-burger-new-alpha-stage-Enes.mp4` (`DE7A1662C4375811CDE271CAB6ADA8946658F84A63007C2EA8638376CAEA753D`) SHA-256 değerleri Aşama 2F raporuyla birebir eşleşmiştir. Tüm 8 kilit dosyasının hash ve teknik özellikleri [ANIMATION_QUALITY_LOCK.md](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2h-final-performance/ANIMATION_QUALITY_LOCK.md) belgesinde kayıtlıdır.

---

## 3. ÖLÇÜM ARACI KONTROLÜ VE METODOLOJİ

- **Lighthouse CLI `13.7.0` Kontrolü:** Makinede global `lighthouse` komutu veya proje `node_modules\lighthouse` paketi kurulu değildir; `npm-cache\_npx` altında yalnızca `chrome-devtools-mcp` içindeki `lighthouse-devtools-mcp-bundle.js` bulunmaktadır (bağımsız CLI olarak çalışmaz ve önceki denetimlerde performans denetimleri için *Shim Audit* döndürmüştür). Bağımlılık değişikliği yasak olduğu için yeni paket kurulmamıştır.
- **Uygulanan Ölçüm Sistemi:** Aşama 2F ile birebir aynı **`HeadlessChrome/158.0.8127.110` + CDP (`Tracing`, `Network`, `Profiler.takePreciseCoverage`, `PerformanceObserver`, `Emulation`)** düzeneği izole production sunucusu (`127.0.0.1:3162`) üzerinde çalıştırılmıştır:
  - **Mobil (`n=5`):** `412×915`, DPR `2`, `4× CPU` yavaşlatma, `Slow 4G` (`150 ms` RTT, `1.6 Mbps` indirme, `750 Kbps` yükleme), önbellek kapalı.
  - **Masaüstü (`n=3`):** `1440×900`, DPR `1`, `1× CPU`, `10240 kbps` / `40 ms RTT`, önbellek kapalı.
- **Metodoloji Kuralı:** Bu rapordaki CDP ölçümleri **Lighthouse puanı olarak sunulmamıştır** ve **tahmini Lighthouse puanı üretilmemiştir**. Aşama 1 (`Lighthouse 13.7.0`) ile Aşama 2E/2F/2H (`Chrome 158 + CDP`) metrikleri farklı araç/koşul ürünleri oldukları için doğrudan eşdeğer kabul edilmemiştir.

---

## 4. NİHAİ PERFORMANS ÖLÇÜMLERİ (AŞAMA 2H — `Chrome 158 + CDP`)

### 4.1. Dört Senaryo Özeti (Minimum / Medyan / Maksimum)

| Senaryo | FCP (ms) | LCP (ms) | TBT (ms) | CLS | Toplam Aktarım | İstek | JS / CSS / Font / HTML (Transfer) | LCP Öğesi |
|---|---:|---:|---:|---:|---:|---:|---|---|
| **Ana Sayfa Masaüstü (`/`, `n=3`)** | `416.8` / **`441.6`** / `474.8` | `420` / **`444`** / `476` | `0` / **`0`** / `0` | `0` | `572.3 KB` | `28` | JS `232.9 KB` (`11`) · CSS `17.8 KB` (`1`) · Font `201.9 KB` (`6`) · HTML `27.7 KB` | `IMG` (`poster.webp&w=750`) |
| **Ana Sayfa Mobil (`/`, `n=5`)** | `1570.0` / **`1576.4`** / `1683.9` | `1764` / **`1768`** / `1844` | `130.8` / **`239.8`** / `250.0` | `0` | `600.2 KB` | `27` | JS `232.9 KB` (`11`) · CSS `17.8 KB` (`1`) · Font `201.9 KB` (`6`) · HTML `27.7 KB` | `IMG` (`poster.webp&w=828`) |
| **Dijital Menü Masaüstü (`/menu`, `n=3`)** | `371.5` / **`382.3`** / `412.4` | `372` / **`384`** / `416` | `0` / **`0`** / `5.5` | `0` | `409.8 KB` | `19` | JS `161.6 KB` (`8`) · CSS `17.8 KB` (`1`) · Font `201.9 KB` (`6`) · HTML `19.2 KB` (`103.4 KB` ham) | `H1` (`Mavera Menüsü`) |
| **Dijital Menü Mobil (`/menu`, `n=5`)** | `1497.7` / **`1537.6`** / `1644.5` | `1500` / **`1540`** / `1648` | `141.7` / **`230.6`** / `263.4` | `0` | `409.8 KB` | `19` | JS `161.6 KB` (`8`) · CSS `17.8 KB` (`1`) · Font `201.9 KB` (`6`) · HTML `19.2 KB` (`103.4 KB` ham) | `DIV` (`data:image/png` grain) |

### 4.2. Ek Ayrıntılar (Kullanılmayan JS ve Kategori Filtreleme)
- **Dijital Menü JS Kapsamı (`Profiler.takePreciseCoverage`):** Toplam ham JS `519.1 KB`, kullanılmayan ham JS `293.9 KB` (`%56.6` — ağırlıklı ReactDOM `147.4 KB` ve Next Router `93.5 KB`; `Motion` paketinden `0 KB`).
- **Ana Sayfa JS Kapsamı (`Profiler.takePreciseCoverage`):** Toplam ham JS `744.7 KB`, kullanılmayan ham JS `400.1 KB` (`%53.7`).
- **Dijital Menü Kategori Filtreleme (`4× CPU`, `n=5`):**
  - `"Hamburger"` filtresine geçiş: Min `30.6 ms` / Medyan **`31.7 ms`** / Maks `38.5 ms`
  - `"Tümü"` görünümüne dönüş: Min `38.3 ms` / Medyan **`51.2 ms`** / Maks `93.6 ms`
  - `Paint` medyanı: `138.4 ms` (`116.9–178.1 ms`), `UpdateLayoutTree` medyanı: `109.3 ms`, `Layout` medyanı: `8.8 ms`
  - Uzun görevler (`>50 ms`): **`0` adet** (`5/5` koşunun tamamında sıfır uzun görev).

### 4.3. Tarihsel Bağlam (Ölçüm Araçları Ayrı Tutularak)
- **Aşama 1 (`Lighthouse 13.7.0`, gerçek puanlar — sonraki kod değişiklikleri öncesi başlangıç referansı):**
  - Ana Sayfa Masaüstü: Perf `100`, Accessibility `100`, Best Practices `100`, SEO `100`
  - Ana Sayfa Mobil: Perf `96`, Accessibility `100`, Best Practices `100`, SEO `100`
  - Dijital Menü Masaüstü: Perf `100`, Accessibility `96`, Best Practices `100`, SEO `100`
  - Dijital Menü Mobil: Perf `88`, Accessibility `96`, Best Practices `100`, SEO `100`
- **CDP Ölçüm Zinciri (`Chrome 158 + CDP`, Aşama 2E Baseline → 2F → 2H Onaylı):**
  - `/menu` Mobil FCP/LCP medyanı: `1790.9 / 1792 ms` (2E baseline) → `1573.9 / 1576 ms` (2F baseline) → **`1537.6 / 1540 ms`** (2H)
  - `/menu` Mobil JS Transferi: `236.3 KB` (`11` dosya) → **`161.6 KB`** (`8` dosya, `-%31.6`)
  - `/menu` Mobil Toplam Ağ / İstek: `491.5 KB` (`27` istek, 2E baseline) → **`409.8 KB` (`19` istek, `-%16.6` transfer / `-8` istek)**

---

## 5. PROJE TEMİZLİĞİ VE OPTİMİZASYON KAZANIMLARI ÖZETİ

Aşama 1'den Aşama 2H'ye kadar doğrulanan kazanımlar:

1. **Kullanılmayan Medya Dosyaları (`Aşama 2C`):** `50` adet kullanılmayan eski medya dosyası kaldırıldı (`public/` kökündeki `18` eski ürün `.jpg` dosyası, `7` eski taslak/logo/PNG dosyası, `24` eski `public/images/processed/*` varlığı ve eski `mavera-burger-new-alpha-stage.mp4`).
2. **Kullanılmayan Kod Dosyaları (`Aşama 2C`):** `6` ölü kod/veri dosyası (`FeaturedProductsSection.tsx`, `featured-products.ts`, `Button.tsx`, `RetroAccent.tsx`, `Section.tsx`, `SectionHeading.tsx`) ve kullanılmayan CSS/motion tanımları temizlendi.
3. **`public/` Klasörü Boyutu Azalması:** `68.59 MB` (`127` dosya) → **`22.05 MB` (`77` dosya, `-46.54 MB`)**. *(Not: Bu azalma tarayıcının zaten indirmediği eski dosyaların temizlenmesinden doğan depo/dağıtım tasarrufudur; tek başına çalışma zamanı yükleme hızını artırmaz.)*
4. **Dijital Menü JavaScript Kazanımları (`Aşama 2F`):** `MotionProvider`, `MobileNav` ve `SignatureLineStatic` ayrıştırması + `/` bağlantılarında `prefetch={false}` ile `/menu` JS transferi `236.4 KB → 161.6 KB` (`-74.8 KB`), ham JS kapsamı `752.1 KB → 519.1 KB` (`-233.0 KB`), kullanılmayan ham JS `502.2 KB → 293.9 KB` (`-208.3 KB`) düştü.
5. **HTML Boyutu Kazanımları (`Aşama 2F`):** Tek `<symbol>` + `<use>` M imzası ile `menu.html` ham boyutu `163.878 B → 105.888 B` (`-57.990 B` / `-%35.4`), `index.html` ham boyutu `319.474 B → 244.265 B` (`-75.209 B` / `-%23.5`) küçüldü.
6. **Ağ İsteği Azalması (`Aşama 2E + 2F`):** `showcase.css` birleştirmesi, Footer logo `priority` kaldırması, `Motion` izolasyonu ve arka plan `/` prefetch kapatmasıyla `/menu` istek sayısı `27` (2E baseline) → **`19`** (`-8` istek), `/` istek sayısı `30` → **`27–28`** seviyesine indi.
7. **Kategori Filtreleme Performansı (`Aşama 2F`):** `ITEMS_BY_CATEGORY`, `React.memo`, tek-SVG `SpiceMeter` ve `rAF` kaydırma ertelemesiyle `4× CPU` altında uzun görev sayısı `1 → 0`, `"Hamburger"` geçişi `50.3 → 31.7 ms` (2H medyanı), `"Tümü"` dönüşü `71.2 → 51.2 ms` (2H medyanı) iyileşti.
8. **Mobil Animasyon Uyumluluğu (`Aşama 2B + 2E`):** Tam boyutlu `opacity-[0.004]` `<video>` yerleşimi, `preload="auto"`, `muted`/`playsInline`/`webkit-playsinline` zorlaması, poster `fetchPriority="high"` + `preload`, WebGL alfa matte temizleme shader'ı, stall watchdog (`2500/4800 ms`) ve dokunma/bekleme/ekran-dışı durdurma ile fiziksel telefonlarda akıcı oynatma sağlandı.
9. **Görsel Kalite Koruma Sonuçları:** Marka renkleri (`#641F2B`, `#F4EBDD`, `#C89A2B`, `#3A2418`), tipografi (`Fraunces` + `Plus Jakarta Sans`), `128×128` raster kâğıt dokusu (`ort. piksel farkı ~0.5 / 255`), `41` ürünlü menü, `14` ürünlü Accordion ve animasyon kalitesi eksiksiz korundu.

---

## 6. NİHAİ TEKNİK VE İŞLEVSEL DOĞRULAMA SONUÇLARI

| Kontrol | Araç / Yöntem | Sonuç |
|---|---|---|
| `npx tsc --noEmit` | TypeScript CLI | **Geçti** (`0` hata) |
| `npm run lint` | ESLint | **Geçti** (`0` hata / uyarı) |
| `npm run build` | Next `16.5.0` Turbopack | **Geçti** (`/`, `/_not-found`, `/experimental-showcase`, `/menu`) |
| HTTP `200` (`http://127.0.0.1:3001/`) | `Invoke-WebRequest` | **Geçti** (`200`) |
| HTTP `200` (`http://127.0.0.1:3001/menu`) | `Invoke-WebRequest` | **Geçti** (`200`) |
| Eksik Görsel ve Medya Kontrolü | `src/` ↔ `public/` taraması (`51` referans) | **Geçti** (`0` eksik dosya) |
| Console / Hydration / Ağ Hataları | Chrome CDP (`desktop` + `mobile`, `/` + `/menu`) | **Geçti** (`0` hata) |
| Hero Animasyon Regresyon Testi | Chrome CDP (`e2e-verification.json`) | **Geçti** (`readyState: 4`, `1.12 -> 2.32 s`, M `clipPath` aktif, `Pause/Play` aktif) |
| `14` Ürünlü Accordion | Chrome CDP | **Geçti** (`panelCount: 14`, başlangıç `0` açık, tıklama sonrası `1` açık) |
| `41` Ürünlü Dijital Menü & Fiyatlar | Chrome CDP | **Geçti** (`44` `li` = `3` servis notu + `41` ürün, `+₺150` / `+₺260`, son ürün `"Acı Sos ₺30"`) |
| `7` Kategori Filtreleme | Chrome CDP | **Geçti** (`Tümü: 41`, `Hamburger: 10`, `Tavuk Burger: 5`, `Tavuk Kase: 3`, `Atıştırmalık: 7`, `Ekstralar: 3`, `İçecek: 7`, `Sos: 6`) |
| Mobil Navbar | Chrome CDP (`390×844`) | **Geçti** (`overflowX: false`, `opened: true`, `lockedOverflow: "hidden"`, `4` link, `Escape` ile kapanış + kilit açılışı) |
| Sipariş Hattı (`OrderLineWidget`) | Chrome CDP | **Geçti** (açılış/kapanış, `wa.me/905386881135` ve `tel:+905386881135`) |
| Footer & İletişim Bağlantıları | Chrome CDP | **Geçti** (`watermark 628×456 px`, beyaz logo `naturalWidth: 204`, `tel:`, `wa.me`, `maps`, `instagram`) |
| Menü → Ana Sayfa Dönüş | Chrome CDP (`"Ana Sayfaya Dön"`) | **Geçti** (`pathname: "/"`, `readyState: 4`, `paused: false`, `0.748 -> 1.948 s`, `canvasOpacity: "1"`) |

---

## 7. SUNUCU DURUMU VE CİHAZ TESTİ BEYANI

- **Production Sunucusu (`3001`):** `0.0.0.0:3001` üzerinde çalışır durumda bırakılmıştır; `/` ve `/menu` rotaları HTTP `200` vermektedir.
- **Cihaz Testi Beyanı:** Aşama 2H'deki otomatik tarayıcı doğrulamaları ve CDP ölçümleri yerel masaüstü `HeadlessChrome/158` ortamında yürütülmüştür; **bu aşamada ajan tarafından fiziksel telefonlarda yeni bir test koşusu yapılmamıştır.** Gerçek fiziksel telefon ve masaüstü onayı, kullanıcının Aşama 2F sonrasında yaptığı ve Bölüm 1'de bildirilen doğrulamaya dayanmaktadır.
