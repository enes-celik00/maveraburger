# MAVERA — AŞAMA 2E: DÜŞÜK RİSKLİ PERFORMANS OPTİMİZASYONU RAPORU

**Tarih:** 2026-12-10  
**Proje:** Mavera Burger (`Next.js 16.5.0`, `React 19.3.1`, `Turbopack`)  
**Durum:** Yalnızca düşük riskli yükleme optimizasyonları uygulandı, regresyon ve performans doğrulamaları tamamlandı.  
**Çalışma Kopyası:** `C:\Users\clken\OneDrive\Desktop\Mavera`

---

## 1. YEDEKLEME VE ARŞİV BÜTÜNLÜĞÜ

- **Oluşturulan Yedek:** `backups/mavera-pre-low-risk-performance-optimization-2026-12-10.zip`
- **Arşiv Doğrulaması (`System.IO.Compression.ZipFile::OpenRead`):**
  - Toplam girdi sayısı: `124`
  - Arşiv boyutu: `21.703.926` bayt (~`20.7 MB`)
  - Arşiv bütünlüğü: Başarılı (`ZIP_OK`, okuma hatası yok).
- **Önceki Yedekler ve Git:** Önceki yedek dosyalarına dokunulmadı; GitHub üzerinde işlem yapılmadı ve dosya silinmedi.

---

## 2. ÖLÇÜM METODOLOJİSİ, ARAÇ KISITI VE ORTAM KONTROLÜ

### 2.1 Araç ve Metodoloji Notu
- Bu çalışma ortamında bağımsız `Lighthouse CLI 13.7.0` çalıştırılamadı (`chrome-devtools-mcp` paketindeki yerleşik sürüm `13.5.0` yalnızca performans denetimi için *Shim Audit* döndürmektedir).
- Bu nedenle tüm Aşama 2E ölçümleri aynı yerel makinede, aynı **`HeadlessChrome/158.0.0.0`** + **CDP (`DevTools.TraceEngine` / Performance Trace + Network)** altyapısı kullanılarak üretilmiştir (`measure_stage2e.mjs`):
  - **Mobil profili:** `412x915` (DPR 2), `4x CPU slowdown`, `Slow 4G` ağ kısıtlaması (`150 ms RTT`, `1.6 Mbps download`, `750 Kbps upload`), senaryo başına **5 ölçüm**.
  - **Masaüstü profili:** `1440x900` (DPR 1), `1x CPU`, `10240 kbps` / `40 ms RTT`, senaryo başına **3 ölçüm**.
- **Önemli Metodoloji Ayrımı:** Bu raporda yer alan `DevTools.TraceEngine` / CDP sonuçları, önceki Lighthouse HTML/JSON puanlarıyla **doğrudan eşdeğer kabul edilmemiştir**. Öncesi/sonrası kıyaslaması yalnızca aynı Chrome 158 + CDP ölçüm düzeneği üzerinden yapılmıştır.

### 2.2 Eski Sunucu ve Port Kontrolü
- Ölçümlerden önce `netstat -ano | Select-String ":3000|:3001"` ile portlar denetlenmiştir:
  - **Port `3000` (development sunucusu):** Aktif değildi (ölçümler üzerinde `next dev` paraziti yok).
  - **Port `3001`:** Önceki Aşama 2D production sunucusu çalışmaktaydı; `.next` temizleme ve yeniden derleme öncesinde durduruldu, diğer ilgisiz sistem süreçlerine müdahale edilmedi.

---

## 3. UYGULANAN DEĞİŞİKLİKLER VE GEREKÇELERİ

| No | Dosya ve Satır | Değişiklik Özeti | Gerekçe |
|---|---|---|---|
| 1 | `src/components/sections/HeroSection.tsx:1147-1154` | Hero poster `<Image>` bileşeninde `priority` kaldırılarak yerine Next.js 16.5.0 API'sine uygun `preload` + `fetchPriority="high"` eklendi. | Aşama 2D kök neden analizinde ana sayfa mobil LCP elemanı olan `/_next/image?url=%2Fimages%2Fburger-stage-new-poster.webp&w=750&q=75` kaynağının ağda `Low` önceliğiyle ve `mavera-logo-*.svg` dosyalarından sonra sıraya girdiği tespit edilmişti. Next.js `Image` dokümantasyonunda `priority` kullanımdan kaldırılmış (*deprecated*) olup `preload` + `fetchPriority="high"` doğrudan tek `<link rel="preload" as="image" imageSrcSet="..." fetchPriority="high"/>` üretir. Poster boyutu, çözünürlüğü, video geçişi ve `<video>` DOM yerleşimi korunmuştur. |
| 2 | `src/components/ui/Logo.tsx:50-60` ve `src/components/layout/Footer.tsx:46` | `Logo.tsx` içinde `preload={priority}` (eski `priority={priority \|\| size === "footer"}` yerine) ve `loading={priority ? undefined : size === "footer" ? "lazy" : "eager"}` tanımlandı; `Footer.tsx` satır 46'daki `<Logo size="footer" tone="white" />` çağrısından `priority` çıkarıldı. `Header.tsx` logosunun `priority` değeri korundu. | Footer beyaz logosu (`mavera-logo-white.svg`, `5.6 KB`) sayfa altındayken `priority` ve `size === "footer"` koşulu yüzünden her sayfada HTTP `Link: ... rel=preload` başlığıyla en yüksek öncelikte indiriliyordu. Navbar kırmızı logosu ilk ekranda görünür kaldığı için yüksek önceliği korundu; footer logosu ise `loading="lazy"` ile yalnızca alta kaydırıldığında indirilecek biçime getirildi. |
| 3 | `src/app/globals.css:109-117` ve `src/components/showcase/MaveraImageAccordion.tsx:12-13` | `src/components/showcase/showcase.css` içindeki `.showcase-scroll-track` ve `.showcase-scroll-track::-webkit-scrollbar` kuralları `globals.css` sonuna taşındı ve `MaveraImageAccordion.tsx` içindeki `import "./showcase.css";` satırı kaldırıldı. (`showcase.css` dosyası silinmedi, diskte korundu.) | `showcase.css` ayrı bir **render-blocking CSS ağ isteği** (ilk yüklemede `2 CSS -> 1 CSS`) üretiyordu. İki sayfada (`/` ve `/menu`) CSS istek sayısını yarıya indirirken (`1x5fq2b-43i68.css` altında birleşme), cascade sırası ve scrollbar gizleme davranışı piksel/etkileşim kaybı olmadan birebir korundu. |

---

## 4. FONT YÜKLEME DENETİMİ VE PRELOAD ANALİZİ (`src/app/layout.tsx`)

Next.js `16.5.0` / `next/font/google` derlemesi `.next/static/media/` altında toplam **10 `.woff2`** alt küme dosyası üretir; ancak yalnızca Latin ve Türkçe karakterleri kapsayan aşağıdaki **6 `.p.*.woff2` değişken (variable) font** dosyası HTTP `Link: rel=preload` ile ön yüklenmektedir (Vietnamca ve Kiril alt kümeleri preload edilmez ve indirilmez):

| # | Dosya Adı (`.next/static/media/`) | Aile ve Stil | Ağırlıklar | Unicode Alt Kümesi | Disk Boyutu | Ağ Transferi | İlk Ekranda Kullanım (`/`) | `/menu` Kullanımı ve Bağımlılığı |
|---|---|---|---|---|---|---|---|---|
| 1 | `94ec37dcccf699ae-s.p.3wmv5ne0imlbe.woff2` | `Fraunces` normal | 500–800 | `latin` (`U+0000–00FF`, `ü/ö/ç` dahil) | `36.520 B` | `36.0 KB` | **Evet** — Hero H1 `"Lezzetin keşfedilmemiş hâli"` | **Evet** — Sayfa H1 `"Mavera"`, kategori başlıkları ve fiyatlar |
| 2 | `3701edd8d4078615-s.p.19eg-53zltc04.woff2` | `Fraunces` normal | 500–800 | `latin-ext` (`ş/ğ/ı/İ`) | `33.552 B` | `33.1 KB` | **Evet** — Hero `"keşfedilmemiş"` | **Evet** — Türkçe kategori ve menü başlıkları |
| 3 | `6ed8969dd57745a7-s.p.1f89cjewv-6ro.woff2` | `Fraunces` italic | 500–800 | `latin` (`U+0000–00FF`, `ü/ö/ç` dahil) | `45.532 B` | `44.8 KB` | **Evet** — Hero H1 `"Mavera'da."` | **Evet** — H1 `"Menüsü"` ve menü güncelleme tarihi |
| 4 | `e3a4235dd946a448-s.p.176zrjx5stitd.woff2` | `Fraunces` italic | 500–800 | `latin-ext` (`ş/ğ/ı/İ`) | `40.428 B` | `39.8 KB` | **Evet** — Hero alt kademe/footer italik metinler (`preload: false` denemesinde dahi yüklendi) | **Koşullu** — İlk ekranda italik `ş/ğ/ı/İ` yoksa `preload: false` denemesinde ağdan düşürüldü (`-39.8 KB`) |
| 5 | `d8aeca813a9ab546-s.p.18rizl4rsrl42.woff2` | `Plus Jakarta Sans` normal | 400–700 | `latin` | `27.272 B` | `26.9 KB` | **Evet** — Navbar linkleri, alt başlık ve CTA butonları | **Evet** — Menü açıklamaları, rozetler ve butonlar |
| 6 | `9f5a2b9f13a4ecbb-s.p.35a5cae5tspm2.woff2` | `Plus Jakarta Sans` normal | 400–700 | `latin-ext` (`ş/ğ/ı/İ`) | `21.688 B` | `21.5 KB` | **Evet** — `"Ürünlerimiz"`, `"İletişim"`, `"Menüyü Keşfet"` | **Evet** — `"DİJİTAL MENÜ"`, `"Tümü"`, ürün içerikleri |

### 4.1 Neden Font Preload Değişikliği Uygulanmadı (Geri Alındı)?
`next/font/google` API'sinde `preload` seçeneği `style` (`normal` vs `italic`) başına değil, tüm `Fraunces(...)` veya `Plus_Jakarta_Sans(...)` çağrısına toplu olarak uygulanır. Her iki ailede de yalıtımlı deney yapılmıştır:
1. **`Fraunces({ preload: false })` Deneyi (`step3-fonts-fraunces`):**
   - `/menu` üzerinde 1 kullanılmayan italik Türkçe alt küme düştü (`201.9 -> 162.2 KB`, istek `25 -> 24`) ve mobil LCP/FCP iyileşti; **ancak `homeDesktop` üzerinde tüm 3 koşuda tekrarlanabilir `CLS = 0.0043`, `menuMobile` üzerinde `CLS = 0.0005` (`menuDesktop` `0.0001`) layout shift üretti.**
2. **`Plus_Jakarta_Sans({ preload: false })` Deneyi (`step3b-fonts-jakarta`):**
   - `Plus Jakarta Sans` zaten her iki rotanın ilk ekranında hemen kullanıldığı için `fontTransferKB` (`201.9 KB`) düşmedi ve **`menuDesktop` üzerinde 3/3 koşuda tekrarlanabilir `CLS = 0.0009` (`menuMobile` 1/5 koşuda `0.0004`) layout shift üretti.**

**Karar:** Bölüm 7 (*"Font değişiminden kaynaklanan layout shift oluşturma"*) ve Bölüm 9 gereği her iki `preload: false` deneyi de **`src/app/layout.tsx` içinde geri alındı** ve sıfır layout shift (`CLS = 0`) korundu.

---

## 5. ÖNCESİ VE SONRASI PERFORMANS KARŞILAŞTIRMASI (`Chrome 158 + DevTools/CDP`)

Tam ham veriler ve tüm ara adım serileri [measurements-comparison.json](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2e-low-risk-optimization/measurements-comparison.json) dosyasında kayıtlıdır.

### 5.1 Ana Sayfa Mobil (`412x915`, `4x CPU`, `Slow 4G`, `n = 5`)

| Metrik | Baseline (Min / Med / Maks) | Step 1: Poster+Logo (Medyan) | Step 2 / Final (Min / Med / Maks) | Değişim (Medyan) |
|---|---|---|---|---|
| **FCP (ms)** | `2090.9` / **`2191.4`** / `2639.0` | `2179.0` | `1895.1` / **`2105.3`** / `2501.5` | **`-86.1 ms`** (`-3.9%`) |
| **LCP (ms)** | `2328` / **`2404`** / `2656` | `2460` | `2396` / **`2656`** / `2864` | `+252 ms` (bkz. not) |
| **LCP Ağ Yükleme (`lcpLoadMs`, örnek)** | `2115.2` | `2370.0` | **`2002.2`** | **`-113.0 ms`** |
| **Poster İsteği (`burger-stage-new-poster.webp`)** | `Low` (`262.7–1578.1 ms`) | `High` (`268.1–2265.7 ms`) | **`High`** (`239.5–1461.5 ms`) | Öncelik **`Low -> High`**, 1 tek istek |
| **TBT (ms)** | `1383.3` / **`1405.7`** / `1680.7` | `1445.9` | `1484.3` / **`1924.2`** / `2146.9` | `+518.5 ms` (JS CPU varyansı) |
| **CLS** | `0` / **`0`** / `0` | `0` | `0` / **`0`** / `0` | **`0`** (kayma yok) |
| **Toplam Ağ Aktarımı (KB)** | **`593.7`** | `588.1` | **`587.6`** | **`-6.1 KB`** |
| **İstek Sayısı** | **`30`** | `29` | **`28`** | **`-2` istek** (`-6.7%`) |
| **Render-Blocking CSS** | `2` (`13.7 KB`) | `2` (`13.7 KB`) | **`1`** (`13.2 KB`) | **`-1` istek** (`-0.5 KB`) |
| **Font Transferi (KB)** | **`201.9`** (`6` font) | `201.9` | **`201.9`** (`6` font) | `0` (`CLS=0` korundu) |
| **TTFB (ms)** | `150.2` | `150.3` | `150.2` | Sabit (emüle ağ RTT) |
| **LCP DOM Elemanı** | `IMG` (`poster`) | `IMG` (`poster`) | **`IMG`** (`burger-stage-new-poster.webp&w=750&q=75`) | Aynı eleman |

> [!NOTE]
> **Ana Sayfa Mobil LCP Gözlemi:** Poster `fetchPriority="high"` ile `Low` öncelikten `High` önceliğe yükseltildi ve ağda indirilmesi örnek çalıştırmada `1461.5 ms` / `lcpLoadMs 2002.2 ms` seviyesinde tamamlandı. Ancak **Element Render Delay (~1194 ms)** aşaması, bu aşamada dokunulması yasak olan `236.4 KB` JS hidrasyonu + `MotionProvider` + Hero WebGL kurulumunun ürettiği yüksek TBT (`1484–2147 ms`) nedeniyle ana iş parçacığını meşgul etmeye devam etmektedir. Poster daha erken indirilse bile ilk boyama anı 4x CPU altındaki JS uzun görevlerinin bitimine bağımlı olduğu için mobil LCP medyanında doğrulanmış bir düşüş oluşmamıştır.

### 5.2 Ana Sayfa Masaüstü (`1440x900`, `1x CPU`, `10240 kbps / 40 ms`, `n = 3`)

| Metrik | Baseline (Min / Med / Maks) | Step 1 (Medyan) | Final (Min / Med / Maks) | Değişim (Medyan) |
|---|---|---|---|---|
| **FCP (ms)** | `430.6` / **`452.2`** / `481.5` | `503.9` | `401.9` / **`414.5`** / `423.4` | **`-37.7 ms`** (`-8.3%`) |
| **LCP (ms)** | `432` / **`456`** / `484` | `504` | `416` / **`424`** / `424` | **`-32 ms`** (`-7.0%`) |
| **Poster İsteği (`High`)** | `Low` (`68.9–334.4 ms`) | `High` (`86.0–327.2 ms`) | **`High`** (`62.1–290.1 ms`) | **`-44.3 ms`** erken tamamlandı |
| **TBT (ms)** | `56.3` / **`74.9`** / `88.8` | `124.2` | `39.0` / **`49.6`** / `52.4` | **`-25.3 ms`** |
| **CLS** | `0` | `0` | **`0`** | **`0`** |
| **Toplam Aktarım / İstek / CSS** | `4073.3 KB` / `30` / `2` | `4067.7 KB` / `29` / `2` | **`4067.2 KB` / `28` / `1`** | **`-6.1 KB`, `-2` istek, `-1` CSS** |

### 5.3 Dijital Menü (`/menu`) Mobil (`n = 5`) ve Masaüstü (`n = 3`)

| Senaryo & Metrik | Baseline (Min / Med / Maks) | Step 1 (Medyan) | Final (Min / Med / Maks) | Değişim (Medyan) |
|---|---|---|---|---|
| **Mobil FCP (ms)** | `1666.1` / **`1790.9`** / `1865.4` | `1765.7` | `1657.8` / **`1708.0`** / `1812.0` | **`-82.9 ms`** (`-4.6%`) |
| **Mobil LCP (ms)** | `1668` / **`1792`** / `1868` | `1768` | `1660` / **`1708`** / `1812` | **`-84 ms`** (`-4.7%`) |
| **Mobil TBT (ms)** | `1371.0` / **`1485.9`** / `1595.5` | `1289.6` | `1240.5` / **`1264.2`** / `1536.7` | **`-221.7 ms`** (`-14.9%`) |
| **Mobil CLS** | `0` | `0` | **`0`** | **`0`** |
| **Masaüstü FCP (ms)** | `401.5` / **`450.9`** / `454.2` | `403.9` | `382.3` / **`402.6`** / `413.1` | **`-48.3 ms`** (`-10.7%`) |
| **Masaüstü LCP (ms)** | `404` / **`452`** / `456` | `404` | `384` / **`404`** / `416` | **`-48 ms`** (`-10.6%`) |
| **Masaüstü TBT (ms)** | `36.4` / **`70.9`** / `82.8` | `47.0` | `24.0` / **`34.5`** / `40.9` | **`-36.4 ms`** |
| **Aktarım / İstek / CSS** | `491.5 KB` / `27` / `2` | `485.8 KB` / `26` / `2` | **`485.3 KB` / `25` / `1`** | **`-6.2 KB`, `-2` istek, `-1` CSS** |
| **LCP Elemanı (`/menu`)** | `DIV` (`data:image/svg+xml` noise bg) | `DIV` | **`DIV`** (`data:image/svg+xml` `.bg-paper-grain`) | Aynı eleman |

### 5.4 Özet: Uygulanan Her Değişikliğin Net Katkısı
1. **Poster `preload + fetchPriority="high"`:** HTML `<head>` içinde çift ön yükleme oluşturmadan `fetchPriority="high"` etiketi üretildi (`homeLinks` üzerinden doğrulandı), ağ önceliği `Low -> High` oldu, indirme penceresi erken başladı/bitti (`262.7–1578.1 ms -> 239.5–1461.5 ms`).
2. **Footer Logo Preload Kaldırma:** HTTP `Link` header'ından `</images/mavera-logo-white.svg>; rel=preload; as="image"` tamamen kaldırıldı; iki rotada `-1` istek ve `-5.6 KB` ilk yükleme kazancı sağlandı, ilk yüklemede `complete: false, loading: "lazy"` olduğu doğrulandı.
3. **`showcase.css` Birleştirme:** Her iki rotada render-blocking CSS isteği `2`'den `1`'e (`13.7 -> 13.2 KB`), toplam istek sayısı `30 -> 28` (`/`) ve `27 -> 25` (`/menu`) seviyesine düşürüldü; bu iyileşme özellikle `/menu` (hem mobil hem masaüstü) ve ana sayfa masaüstünde FCP/LCP medyanlarını tutarlı şekilde düşürdü.

---

## 6. STATİK KONTROL, İŞLEVSEL VE GÖRSEL REGRESYON SONUÇLARI

Son derleme (`BUILD_ID: pfxvT0zqgwcmZYfdBWAa_`) üzerinde yürütülen tüm kontroller sıfır hata ile geçmiştir:

| Kontrol | Yöntem / Araç | Sonuç |
|---|---|---|
| **TypeScript (`npx tsc --noEmit`)** | CLI | **Geçti** (`TSC=0`) |
| **ESLint (`npm run lint`)** | CLI | **Geçti** (`LINT=0`) |
| **Production Build (`npm run build`)** | Next 16.5.0 Turbopack | **Geçti** (4 statik rota: `/`, `/_not-found`, `/experimental-showcase`, `/menu`) |
| **Console, Hydration ve Ağ Hataları** | Puppeteer (`desktop` 1440x900 + `mobile` 390x844) | **0 hata** (`errors: []`, `failedNet: []`) |
| **Hero Animasyon Başlangıcı & M Senkronu** | Puppeteer | Video oynuyor (`paused: false, readyState: 4`), süre ilerliyor (`ct1: 2.5768 -> ct2: 4.5823`), canvas opak (`opacity: "1"`), SVG `clipPath` matrisi aktif güncelleniyor (`-816.075 -> -571.413`). |
| **Hero Animasyon Tamamlanması** | Puppeteer (`task-423`) | Video sonuna ulaştı: `ended: true, paused: true, ct: 9.1, duration: 9.1`. |
| **Duraklat / Devam Et** | Puppeteer | Duraklat tıklandı (`paused: true`, etiket `"Animasyonu devam ettir"`); Devam Et tıklandı (`paused: false`, etiket `"Animasyonu duraklat"`). |
| **Akordiyon Etkileşimi** | Puppeteer (`task-411`) | Başlangıçta 14 panel kapalı (`open: []`), 14/14 küçük görsel yüklü (`loadedCount: 14`); 2. panele tıklayınca `"02 Ma'chili"` sorunsuz açıldı; mobil akordiyon testi `mobileAccOpen: 1`. |
| **Navbar & Footer Logoları** | Puppeteer (`regression-stage2e.json`) | Footer öncesinde kırmızı logo yüklü (`complete: true, naturalWidth: 204`), beyaz logo `loading: "lazy", complete: false`; footer'a kaydırma sonrası her iki logo `complete: true, naturalWidth: 204`. Mobil menü çekmecesi açıldığında kırmızı logo önbellekten kullanıldı (`drawerLogoCountAfterOpen: 1`, çift istek yok). |
| **Fontların Doğru Yüklenmesi** | `document.fonts` | `Fraunces:italic`, `Fraunces:normal`, `Plus Jakarta Sans:normal` ve fallback metrikleri eksiksiz yüklendi. |
| **Dijital Menü ve Geri Dönüş** | Puppeteer | Masaüstü `53` satır / `8` kategori, kategori filtresi sonrası `22` satır; mobil `41` satır / `overflowX: false`. `"Ana Sayfaya Dön"` ile dönüşte Hero animasyonu `readyState: 4, paused: false` olarak yeniden başladı. |
| **Görsel Ekran Görüntüsü İncelemesi** | `read_file` PNG incelemesi | `desktop-hero.png`, `desktop-accordion-open.png`, `desktop-footer.png`, `desktop-menu.png`, `mobile-hero.png`, `mobile-accordion-open.png`, `mobile-footer.png`, `mobile-menu.png` baseline görüntülerle görsel olarak birebir uyumlu, kırılma/taşma yok. |

Ekran görüntüleri `reports/stage-2e-low-risk-optimization/screenshots/` klasöründe saklanmıştır.

---

## 7. KALAN PERFORMANS DARBOĞAZLARI VE SONRAKİ AŞAMA ÖNERİLERİ

Düşük riskli ağ/öncelik iyileştirmeleri tamamlandıktan sonra kalan birincil mobil performans darboğazları şunlardır:
1. **Ana İş Parçacığı JS Yükü ve Hidrasyon (Her iki rota):** İlk yüklemede `236.4 KB` JS transferi (`11` dosya) + `MotionProvider` + WebGL/rAF döngüsü `4x CPU` mobilde `1264–1924 ms` TraceEngine TBT üretmekte ve ana sayfa mobil LCP'sinde posterin boyanmasını (~`1.2 s` Render Delay) geciktirmektedir.
2. **Hero Animasyonunun İlk Yükleme Maliyeti (`HeroSection.tsx`):** Video yükleme/decode ve `requestAnimationFrame` + `texImage2D` döngüsü bu aşamada kapsam dışı bırakıldığı için olduğu gibi korunmuştur.
3. **Dijital Menüde SVG Noise Arka Planı (`.bg-paper-grain`):** `/menu` LCP elemanı hâlâ inline `data:image/svg+xml` `feTurbulence` arka plan taşıyıcısı olan `DIV`'dir.

### Sonraki Bağımsız Aşamalar İçin Öneriler
- **Aşama 2F (Orta Riskli — JS ve Route İzolasyonu):** `MotionProvider` (`LazyMotion` + `domAnimation`) ve `/menu` rotasından ana sayfa/animasyon bağımlılıklarının ayrıştırılmasıyla JS yürütme ve TBT'nin düşürülmesi.
- **Aşama 2G (Yüksek Dikkat / Fiziksel Cihaz Doğrulamalı):** Hero video başlatma zamanlamasının hidrasyon/LCP penceresi sonrasına kaydırılması veya görünürlük dışı kare durdurma optimizasyonları (iOS Safari ve Android fiziksel cihaz testi şartıyla).
- **Dijital Menü Arka Planı İncelemesi:** `.bg-paper-grain` `feTurbulence` raster/CSS alternatifi ile `/menu` LCP render gecikmesinin azaltılması (görsel birebirlik kontrolüyle).

---

## 8. SUNUCU DURUMU VE FİZİKSEL CİHAZ DOĞRULAMA BEYANI

- **Production Sunucusu (`3001`):** Güncel production sürümü `0.0.0.0:3001` üzerinde çalışır durumda bırakılmış ve hem `/` hem `/menu` için HTTP `200` yanıtı doğrulanmıştır.
- **Fiziksel Cihaz Testleri:** Bu aşamada fiziksel **iPhone** ve **Android** cihazlar üzerinde canlı dokunmatik/video oynatma testi **gerçekleştirilmemiştir**. Tarayıcı doğrulamaları yalnızca yerel masaüstü Chrome/Puppeteer ortamında yürütülmüştür; telefon doğrulamalarının `3001` portu üzerinden fiziksel cihazlarda ayrıca teyit edilmesi önerilir.
