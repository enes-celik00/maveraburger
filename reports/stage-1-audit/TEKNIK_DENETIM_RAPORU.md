# MAVERA BURGER — AŞAMA 1: KAPSAMLI TEKNİK DENETİM VE BAŞLANGIÇ PERFORMANS RAPORU

- **Rapor Tarihi:** 2026-12-09
- **Kapsam:** Yalnızca yedekleme, teknik mimari analizi, başlangıç performans ölçümü, hata/risk teşhisi ve yol haritası önerisi. **Hiçbir kaynak kod, tasarım, medya veya yapılandırma dosyası değiştirilmemiştir.**
- **Rapor Klasörü:** `reports/stage-1-audit/` (`lighthouse/` altında JSON/HTML raporları, `screenshots/` altında çoklu çözünürlük ekran görüntüleri, `npm-audit.json`, `runtime-audit-summary.json`)

---

## 1. Genel Proje Durumu

Mavera Burger web sitesi; onaylanmış `#641F2B` bordo, `#F4EBDD` krem, `#C89A2B` hardal ve `#3A2418` kahve marka kimliği üzerine kurulu, statik ön-üretimli (prerendered) bir Next.js 16 App Router restoran ve dijital menü uygulamasıdır.

- **Ana Sayfa (`/`):** WebGL destekli 9.1 sn'lik sinematik burger video sahnesi, `Mavera Salon` hikâye/misyon-vizyon bölümü, 14 burgerlik `MAVERA Image Accordion` vitrini, QR Dijital Menü davet alanı, güncel Şile açık adres + `12.00 – 02.00` çalışma saatli iletişim paneli, footer ve sağ alt köşe `Sipariş Hattı` sabit bileşeninden oluşur.
- **Dijital Menü (`/menu`):** 7 kategoride toplam 41 ürünü, +₺150 / +₺260 menü seçeneklerini ve acılık göstergelerini tek merkezi veri dosyasından (`src/data/menu.ts`) sunar.
- **Genel Teknik Sağlık:** TypeScript (`0` hata), ESLint (`0` hata/uyarı), production `next build` (`0` hata) ve `npm audit` (`0` güvenlik açığı) temiz geçmektedir. Buna karşın medya klasöründe yaklaşık **41+ MB** kullanılmayan/eski görsel ve video yükü, ana sayfada tek başına **3,41 MiB (3.494 KB)** tutan bir Hero videosu, mobil ağ ve GPU sınırlamalarında takılmaya açık WebGL akışı, `/menu` sayfasında bir küçük kontrast düşüklüğü (`3.3:1`) ve temel SEO dosyalarının (canonical, sitemap, robots, JSON-LD) eksikliği tespit edilmiştir.

---

## 2. Yedek Konumu

İşleme başlamadan önce eski yedeklere hiç dokunulmadan tam ve geri döndürülebilir yedek oluşturulmuştur:

- **Yeni Yedek Arşivi:** `backups/mavera-final-approved-design-2026-12-09.zip` (**66,52 MB**)
- **Yedek Manifestosu:** `backups/BACKUP_MANIFEST_APPROVED_DESIGN.md`
- **İçerik:** `src/`, `public/` (tüm kaynak/optimize ürün fotoğrafları, iç mekân fotoğrafları, SVG logolar, videolar), `scripts/`, `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `.gitignore`, `next-env.d.ts`, `README.md`, `AGENTS.md`. (`node_modules/`, `.next/`, `backups/`, `reports/` hariç tutulmuştur.)
- **Korunan Önceki Yedekler:** `mavera-pre-experimental-showcase-2026-12-08.zip`, `mavera-pre-final-accordion-2026-12-08.zip`, `mavera-pre-final-polish-2026-12-09.zip`.

---

## 3. Teknik Mimari

| Bileşen | Sürüm / Yapı | Notlar |
| :--- | :--- | :--- |
| Framework | **Next.js `16.5.0`** (App Router, Turbopack) | `cacheComponents: true`, `partialPrefetching: true` |
| UI Kütüphanesi | **React `19.3.1`** & **`react-dom 19.3.1`** | App Router (`src/app/`) |
| Çalışma Zamanı | **Node.js `v26.13.1`**, npm `11.20.0` | `experimental.turbopackPluginRuntimeStrategy: "forceWorkerThreads"` |
| Stil Sistemi | **Tailwind CSS `4.3.3`** (`@tailwindcss/turbopack`) | `src/app/globals.css` CSS değişkenleri + `@theme inline` |
| Tipografi | `next/font/google` (`Fraunces`, `Plus_Jakarta_Sans`) | CSS değişkenleri `--font-fraunces`, `--font-plus-jakarta` (6 alt WOFF2 dosyası, toplam ~202 KB) |
| İkon & Animasyon | `lucide-react ^1.87.0`, `motion ^14.14.0` | Özel SVG `BrandIcons` + CSS geçişleri + WebGL/rVFC |
| TypeScript / Lint | `typescript ^5` (`strict: true`), `eslint ^10` | `eslint-config-next/core-web-vitals` + `typescript` |

- **Aktif Rotalar (`next build` çıktısı):**
  - `/` (`Static`): Ana sayfa (`HeroSection` -> `BrandIntroSection` -> `MaveraImageAccordion` -> `QrMenuCtaSection` -> `ContactSection` + `OrderLineWidget`)
  - `/menu` (`Static`): Dijital Menü (`DigitalMenuClient` + `OrderLineWidget`)
  - `/experimental-showcase` (`Static`, `robots: noindex, nofollow`): Deneysel Accordion önizleme sayfası
  - `/_not-found` (`Static`)
- **Server vs Client Dağılımı:** `src/` altında toplam 42 `.ts/.tsx/.css` dosyası; **13 Client Component (`"use client"`)** (`HeroSection`, `MaveraImageAccordion`, `BrandIntroSection`, `ContactSection`, `Header`, `MobileNav`, `Footer` içindeki `CopyrightYear`, `DigitalMenuClient`, `OrderLineWidget`, `SignatureLine`, `MotionProvider`, `Reveal`, kullanılmayan `FeaturedProductsSection`) ve **13 Server bileşeni/sayfa** (`layout.tsx`, `page.tsx`, `menu/page.tsx`, `experimental-showcase/page.tsx`, `Footer`, `QrMenuCtaSection`, `BrandIcons`, `Container`, `Logo` vb.).
- **Harici Bağımlılıklar (`dependencies`):** Yalnızca 5 paket (`next`, `react`, `react-dom`, `motion`, `lucide-react`). Veritabanı, CMS veya harici widget servisi yoktur.

---

## 4. Lighthouse Başlangıç Skorları

### Test Koşulları
- **Ortam:** Production sunucusu (`npm run start`, `http://127.0.0.1:3130`)
- **Araçlar:** Lighthouse `13.7.0`, HeadlessChrome `158.0.0.0` (kurulu Chrome `158.0.8127.108`)
- **Simülasyon Profilleri:**
  - *Masaüstü (`--preset=desktop`):* `1350×940`, 1× DPR, `10240 kbps` / `40 ms` RTT ağ kısma, `1×` CPU
  - *Mobil (varsayılan Lighthouse):* `412×823`, `1.75×` DPR, Slow 4G (`1638.4 kbps` / `150 ms` RTT), `4×` CPU kısma
- **Metodoloji:** Her sayfa × cihaz kombinasyonu **3 kez** koşulmuş ve performans skoruna göre **ortanca (median)** rapor seçilmiştir. HTML ve JSON raporları `reports/stage-1-audit/lighthouse/` altında kaydedilmiştir.

### Ortanca Skor Tablosu

| Sayfa & Ortam | Performance | Accessibility | Best Practices | SEO | Koşular (Perf) |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Ana Sayfa (`/`) — Masaüstü** | **100** | **100** | **100** | **100** | `100 / 100 / 100` |
| **Ana Sayfa (`/`) — Mobil** | **96** | **100** | **100** | **100** | `91 / 96 / 98` |
| **Dijital Menü (`/menu`) — Masaüstü** | **100** | **96** | **100** | **100** | `100 / 100 / 100` |
| **Dijital Menü (`/menu`) — Mobil** | **88** | **96** | **100** | **100** | `88 / 88 / 88` |

> **Önceki Ölçümlerle Karşılaştırma (Masaüstü `94` / Mobil `73` → Yeni `100` / `96`):**
> Önceki ölçümlerde masaüstü `94`, mobil `73` kaydedilmişti. Mevcut farkın başlıca nedenleri: (1) Yeni Accordion mimarisinde vitrin başlangıçta kapalı ve yalnızca görünür alan yaklaşınca `24–39 KB` thumbnail indiriyor, (2) 14 görsel optimize WebP formatında, (3) Bu ölçüm yerel `127.0.0.1` production sunucusu (`TTFB ~7–10 ms`) üzerinden yapıldığı için gerçek bulut/uzak sunucu TLS+ağ gecikmesi dahil değildir; ayrıca önceki ölçümün tarayıcı/CI koşulları ve donanım yükü farklı olabilir.

---

## 5. Performans Metrikleri (Ortanca Laboratuvar Değerleri)

*(Not: Aşağıdaki değerler simüle edilmiş Lighthouse laboratuvar metrikleridir; gerçek kullanıcı CrUX Core Web Vitals alan verisi yerine geçmez.)*

| Kombinasyon | FCP | LCP | Speed Index | TBT | CLS | Max Potential FID | Toplam Ağ Ağırlığı / İstek |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Ana Sayfa (`/`) — Masaüstü** | `293 ms` | `459 ms` | `731 ms` | `0 ms` | `0` | `45 ms` | `4.073 KB` / `30` istek |
| **Ana Sayfa (`/`) — Mobil** | `1.059 ms` | `1.964 ms` | `2.618 ms` | `187 ms` | `0` | `169 ms` | `4.088 KB` / `30` istek |
| **Dijital Menü (`/menu`) — Masaüstü** | `251 ms` | `756 ms` | `251 ms` | `0 ms` | `0` | `33 ms` | `491 KB` / `27` istek |
| **Dijital Menü (`/menu`) — Mobil** | `909 ms` | **`3.832 ms`** | `909 ms` | `103 ms` | `0` | `139 ms` | `491 KB` / `27` istek |

### Tespit Edilen LCP Öğeleri ve Ana Performans Darboğazları
1. **Ana Sayfa LCP Öğesi:** `HeroSection` içindeki `<Image src="/images/burger-stage-new-poster.webp" ...>` (`/_next/image?url=%2Fimages%2Fburger-stage-new-poster.webp`).
   - *Bulgu:* `lcp-discovery-insight` uyarısı veriyor; `priority` verilmiş olmasına rağmen Lighthouse `fetchpriority="high"` özniteliğinin olmadığını bildiriyor. Ayrıca Footer logosuna verilen `priority` nedeniyle sayfa başında iki SVG logo (`mavera-logo-red.svg`, `mavera-logo-white.svg`) preload listesine girerek preload önceliğini paylaşıyor.
2. **Dijital Menü (`/menu`) Mobil LCP (`3.832 ms`) Sebebi:**
   - *LCP Öğesi:* Üst bordo başlık kutusu `<div class="bg-mavera-red bg-paper-grain text-mavera-cream">`.
   - *Bulgu:* `.bg-paper-grain` sınıfı inline `data:image/svg+xml` `<feTurbulence>` gürültü filtresini CSS `background-image` olarak boyadığı için tarayıcı dev `<div>`'i "arka plan görselli LCP öğesi" sayıyor; mobil `4× CPU` simülasyonunda 202 KB'lık 6 font + render-blocking CSS (`13,5 KB`, `~154 ms`) + `77 KiB` kullanılmayan JS (`~310 ms`) gecikmesi birleşince LCP 3.8 saniyeye çıkıyor.
3. **Kullanılmayan JS (`55–77 KiB`) & Legacy Polyfill (`14 KiB`):**
   - RootLayout tüm sayfalara `<MotionProvider>` sardığı için `/menu` sayfasında hiçbir Motion animasyonu olmamasına rağmen ~`48 KiB` kullanılmayan Framer/Motion kodu indiriliyor.
4. **Development (`next dev`) vs Production (`next start`) Farkı:**
   - Denetim sırasında makinede arka planda `next dev` (PID 5336, `http://localhost:3000`, `cache-control: no-store`) sunucusunun çalıştığı tespit edildi.
   - `next dev` HTML yanıtı: İlk istek **`2.053 ms`** (`/menu` **`902 ms`**), sıcak istek **`180 ms`**.
   - `next start` (Production) HTML yanıtı: Soğuk ana sayfa **`15 ms`** (~**136× daha hızlı**), sıcak **`11 ms`**, `/menu` **`9 ms`**.

---

## 6. Mobilde Tespit Edilen Sorunlar (Fiziksel Telefon Kök Neden Analizi)

Fiziksel telefonda bildirilen **"fotoğrafların görünmemesi, Hero animasyonunun takılması, dokunmatik aksaklıkları"** şu teknik bulgularla açıklanmıştır:

### 6.1. Görsellerin Görünmemesi / Gecikmesi
1. **Sunucu Ortamı (`next dev` vs Production) + `/_next/image` Kuyruğu *(Doğrulanmış — Kritik)*:**
   - **Dosya / Bileşen:** `next.config.ts`, [MaveraImageAccordion.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L420-L621), [BrandIntroSection.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/BrandIntroSection.tsx#L124-L132)
   - **Açıklama:** Yerel ağda (`192.168.1.148:3000`) `next dev` çalıştırılırken vitrine kaydırıldığında aynı anda `14` adet `thumbs/*.webp` + `mavera-interior.webp` + açılan yüksek çözünürlüklü görsel `<Image>` üzerinden `/_next/image` endpoint'ine istek gönderir. `next dev` sunucusu bu görselleri anlık Sharp ile yeniden boyutlandırıp encode ettiği ve JS chunk'larını anlık derlediği için düşük/orta segment telefon bağlantısında ilk görseller gecikebilir veya hata verebilir. Production emülasyonunda HTTP 404/hata görülmemiş (`failedRequests: []`), ancak `/_next/image` 16 adet tekrar optimize isteği atmıştır (`thumbs` zaten 23–39 KB optimize WebP'dir).
   - **Önerilen Çözüm:** Telefondan yerel ağ testlerinin daima `npm run build && npm run start -- -H 0.0.0.0` ile yapılması; sonraki aşamada vitrin görsellerinin gereksiz `/_next/image` yeniden-kodlamasından arındırılıp doğrudan static `webp` veya özel loader ile sunulmasının değerlendirilmesi.
   - **Risk / Etki:** Orta risk; LCP ve vitrin görsel açılış hızını önemli ölçüde iyileştirir, görsel kalite korunur.
2. **Yatay Kaydırmalı Mobil Accordion'da `loading="lazy"` Davranışı *(Olası — Yüksek)*:**
   - **Dosya / Bileşen:** [MaveraImageAccordion.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L598-L609)
   - **Açıklama:** Mobil şeritteki `14` ürün yan yana `overflow-x-auto` taşıyıcı içinde dizilidir ve tümünde `loading="lazy"` vardır. Masaüstünden farklı olarak 390 px ekranda ilk anda sadece 5–6 dar şerit görünürken sağda kalan 8–9 ürün yatay eksende görünmezdedir; iOS Safari/Android Chrome bazı sürümlerinde yatay `overflow` içindeki `lazy` görselleri kullanıcı sağa kaydırana kadar indirmeyip anlık boş bırakabilir. (Headless Chromium testinde 14'ü de yüklendi, ancak fiziksel Safari bu açıdan daha muhafazakârdır — manuel cihaz kontrolü gerekir.)
   - **Önerilen Çözüm:** `isNearViewport` zaten dikey lazy yüklemeyi kontrol ettiği için bölüm görünür alana girdiğinde `loading="eager"` kullanılması.
3. **Çift DOM Ağacı (`hidden lg:block` + `lg:hidden`) *(Doğrulanmış — Orta)*:**
   - **Dosya / Bileşen:** [MaveraImageAccordion.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L313-L627)
   - **Açıklama:** DOM'da hem 14 masaüstü hem 14 mobil `<Image>` bileşeni (toplam 28 görüntü düğümü) eşzamanlı tutulmaktadır (`domImgStats: 28`).
4. **Hardcoded `localhost` Bağımlılığı:** Kodda (`src/`) sıfır `localhost` / `127.0.0.1` referansı vardır; tüm medya yolları göreli (`/images/...`, `/videos/...`) şeklindedir.

### 6.2. Dokunmatik ve Küçük Ekran Etkileşimleri
5. **`MaveraImageAccordion` Dokunma / Yatay Kaydırma Hassasiyeti *(Olası — Yüksek)*:**
   - **Dosya / Bileşen:** [MaveraImageAccordion.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L122-L185) & [satır 500–528](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L500-L528)
   - **Açıklama:** `DRAG_THRESHOLD_PX = 8` px eşiği `pointerMove` içinde kontrol edilmekte ancak `onPointerCancel` handler'ı yoktur (`touch-action` varsayılandır). Tarayıcı yatay pan veya dikey kaydırma başlangıcını iptal ettiğinde `pointerGestureRef.current.moved = true` kalabilir veya hızlı dokunuş yutulabilir. Ayrıca mobil açılışta `track.scrollTo({ behavior: 'smooth' })` ile aynı anda `transition-[width] 380ms` layout yeniden akışı çalıştığı için düşük işlemcili telefonlarda kasma hissedilebilir.
   - **Önerilen Çözüm:** `onPointerCancel` sıfırlaması ve `touch-pan-x` / `click` ayrımının fiziksel iOS + Android testleriyle ince ayarı.
6. **`320×568` Çok Kısa Ekranda Sabit `Sipariş Hattı` Çakışması *(Doğrulanmış — Orta)*:**
   - **Dosya / Bileşen:** [OrderLineWidget.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/ui/OrderLineWidget.tsx) vs [HeroSection.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L1060-L1108)
   - **Açıklama:** [audit-home-320.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-1-audit/screenshots/audit-home-320.png) çıktısında görüldüğü üzere `320×568` gibi kısa ve dar ekranda sabit sağ-alt `Sipariş Hattı` butonu alt yardımcı satırdaki `Hakkımızda | Keşfet` bağlantısının sağ yarısının üstüne gelmektedir (`390×844` ve üstünde çakışma yoktur).

---

## 7. Hero Animasyonu Analizi

[HeroSection.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx) & [burger-stages.ts](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/data/burger-stages.ts):

- **Aktif Video Özellikleri (`ffprobe` çıktısı):**
  - Dosya: `public/videos/mavera-burger-new-alpha-stage-Enes.mp4`
  - Boyut: **3.577.825 byte (`3.494 KB` ≈ `3,41 MiB`)**
  - Çözünürlük / Yapı: **`960×1600`** (üst yarı `960×800` RGB + alt yarı `960×800` grayscale alfa maske), `h264`, `yuv420p`, `30 fps`, **`3145 kbps`**, süre `9.10 s`.
- **WebGL & Render Döngüsü Analizi:**
  - `STAGE_WIDTH = 960`, `STAGE_HEIGHT = 800` sabit canvas buffer kullanılıyor (DPR ile çarpılmıyor).
  - Kare güncelleme: Destekleyen tarayıcılarda `video.requestVideoFrameCallback`, aksi hâlde `requestAnimationFrame`. Video bittiğinde veya `IntersectionObserver` (`threshold: 0.15`) ile görünür alandan çıktığında ya da `visibilitychange` (sekme arka planda) tetiklendiğinde `stopFrameLoop()` ve `video.pause()` devreye giriyor (**30 sn beklemede ve ekran dışında döngü DURUYOR** — headless testte `heroVideoPausedOffscreen: true` doğrulandı).
- **Mobilde Neden Takılabilir? (Tespit Edilen Teknik Sorunlar):**
  1. **Video Ağırlığı ve Yüksek Bitrate *(Doğrulanmış — Kritik)*:** `3.494 KB` / `3145 kbps` ilk açılış yükünün **%85'ini** oluşturur; mobilde H.264 960×1600 kareleri dekode edilirken her karede `gl.texImage2D(..., video)` GPU aktarımı ve `960×800` çözünürlükte 5-tap (`aL, aR, aT, aB`) alfa yumuşatmalı fragment shader çalışır (`hero-desktop` ve `hero-mobile`'da `totalByteWeight: ~4.08 MB`).
  2. **`webglcontextlost` Koruması Yok *(Doğrulanmış — Yüksek)*:** `HeroSection.tsx:112-166, 727-787` içinde WebGL context kaybı dinleyicisi yoktur. Mobilde bellek baskısı nedeniyle context düşerse `activateStaticFallback()` devreye girmez ve burger alanı boş kalabilir.
  3. **`1×1 opacity-0` Gizli `<video>` Riski *(Olası — Yüksek)*:** [HeroSection.tsx:1036-1059](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L1036-L1059) üzerinde `<video className="pointer-events-none absolute h-px w-px opacity-0">` kullanılmıştır (`muted`, `playsInline`, `preload="auto"`). iOS Safari / Android Chrome güç tasarrufu modlarında ekran dışı veya `1px` `opacity: 0` videolar zaman zaman donabilir veya çerçeve atlayabilir.
  4. **Eşzamanlı Büyük `M` SVG `clipPath` Animasyonu:** `Motion` `useSpring` + `useTransform` ile `<motion.path style={{ x: clipX }}>` SVG `clipPath` içinde `screen` blend mode + radial `maskImage` katmanı altında hareket ediyor (`will-change` veya GPU kompozit yükü düşük-orta telefonlarda FPS'e eklenebilir).

---

## 8. Ürün Vitrini (Image Accordion) Analizi

[MaveraImageAccordion.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx) & [showcase-products.ts](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/data/showcase-products.ts):

- **Yükleme ve Ağ Davranışı (Doğrulandı):**
  - Sayfa başında (`Hero` görünürken): **`0`** vitrin görseli indirilir (`thumbsAtTop: 0`, `fullAtTop: 0`).
  - `IntersectionObserver` (`rootMargin: "220px 0px"`) tetiklendiğinde: Kapalı durumda `14` adet lightweight thumbnail **`339,4 KB`** toplamıyla yüklenir (`fullDownloadedClosed: 0`). Tam çözünürlüklü görseller (`171–244 KB` arası) yalnızca ilgili panel açıldığında yüklenir.
- **Animasyon & Paint Maliyeti:**
  - Masaüstünde `transition-[flex-grow,background-color] duration-[420ms]`, mobilde **`transition-[width,background-color] duration-[380ms]`** ve görsel sahnesinde GPU `transform: scale(...)` + `opacity` / `brightness` kullanılıyor. Masaüstü `flex-grow` ve mobil `width` geçişi her animasyon karesinde CSS layout yeniden hesaplaması (reflow) tetikler (ancak sadece `14` şerit ve basit DOM yapısı olduğu için masaüstü TBT `0 ms` ölçülmüştür; mobilde tek elle sürükleme anında fark edilebilir).
- **Erişilebilirlik Bulgusu *(Doğrulanmış — Orta)*:**
  - Lighthouse'un yakaladığı **`label-content-name-mismatch`**: Masaüstü panel butonlarının (`MaveraImageAccordion.tsx:332`) görünür metninde kategori (`01 · HAMBURGER`) yer alırken `aria-label` yalnızca `"01. Mavera Burger — Açıklama"` içerdiği için WCAG 2.5.3 kuralı uyarısı vermektedir.

---

## 9. Görsel ve Video Dosya Envanteri

Toplam **`public/` medya deposu:** **124 dosya, `68,59 MB`** (yalnızca ziyaretçinin ilk sayfa açılışında indirdiği medya: ~`3,6 MB` — video + poster + logolar + Mavera Salon fotoğrafı; vitrine kayınca `+339 KB`).

| Kategori | Adet | Toplam Boyut | Durum & Açıklama |
| :--- | :---: | :---: | :--- |
| **Aktif Accordion Ürünleri (Full WebP)** | 14 (+8 katalog dışı) | `4,38 MB` (22 dosya) | `public/images/products/optimized/*.webp` (`1000–1100px`, `124–244 KB`); 14'ü aktif açık panel, 8'i `inAccordion: false` |
| **Aktif Accordion Şeritleri (Thumb WebP)** | 14 (+8 katalog dışı) | `0,67 MB` (22 dosya) | `public/images/products/optimized/thumbs/*.webp` (`23–39 KB`) |
| **Orijinal Kaynak Fotoğraflar (`source/`)** | 22 `.jpg` | `13,17 MB` | `public/images/products/source/` — ham kaynaklar (kalıcı arşiv olarak tutulmalı, ancak CDN statik klasörü dışına da alınabilir) |
| **Hero Aktif Video** | 1 `.mp4` | `3,49 MB` | `public/videos/mavera-burger-new-alpha-stage-Enes.mp4` (`960×1600`, `30fps`, `3145kbps`) |
| **Eski Hero Video** | 1 `.mp4` | `3,58 MB` | `public/videos/mavera-burger-new-alpha-stage.mp4` — **KULLANILMIYOR** (yalnızca yorumda anılıyor) |
| **Hero Poster & Fallback WebP** | 2 `.webp` | `0,10 MB` | `burger-stage-new-poster.webp` (`33,2 KB`), `burger-stage-new-final.webp` (`65,1 KB`) — **Aktif** |
| **Hakkımızda Aktif Fotoğraf** | 1 `.webp` | `0,26 MB` | `public/images/mavera-interior.webp` (`266,6 KB`, `1122×1402`) — **Aktif** |
| **Aktif Logo SVG'leri** | 3 `.svg` | `0,04 MB` | `mavera-logo-cream.svg`, `mavera-logo-red.svg`, `mavera-logo-white.svg` (`12,5 KB` her biri) — **Aktif** |
| **Eski `processed/` Klasörü** | 24 dosya | `3,77 MB` | `public/images/processed/*` — eski vitrin (`featured-products.ts`) ve kırpılmış eski logolar — **KULLANILMIYOR** |
| **Eski Kök Görseller (`public/images/*.jpg/.png`)** | 26 dosya | `~39,2 MB` | Eski 18 dev `.jpg` (`~2 MB` her biri), `mavera-interior.png` (`2,5 MB`), `mavera-logo.png` (`1,16 MB`), `mavera-logo-old.png`, `mavera-signature-m.svg`, `mavera-new-logo.webp.jpeg` (`34,8 KB`) — **KULLANILMIYOR** |

*(Detaylı dosya bazlı SHA-256 ve piksel envanteri teknik çalışma kayıtlarında saklıdır; **hiçbir dosya silinmemiştir.**)*

---

## 10. Kullanılmayan Kod ve Dosyalar

Statik import & CSS kullanım analizinden çıkan sonuçlar (bu aşamada **hiçbiri silinmemiştir**):

### A. Güvenle Kaldırılabilecekler (Sonraki Temizlik Aşamasında)
- **`src/components/sections/FeaturedProductsSection.tsx`** (319 satır) ve **`src/data/featured-products.ts`** (191 satır): Eski dönen vitrin — hiçbir sayfa veya bileşen tarafından import edilmiyor.
- **`src/components/ui/Button.tsx`**, **`RetroAccent.tsx`**, **`Section.tsx`**, **`SectionHeading.tsx`**, **`src/components/signature/index.ts`**: Hiçbir aktif bileşen tarafından kullanılmıyor.
- **`src/app/globals.css` içindeki kullanılmayan CSS sınıfları:** `.retro-card-light`, `.retro-card-dark`, `.text-body` (ve `SectionHeading` kaldırılırsa `.text-h1`, `.text-h2`, `.text-h3`, `.text-caption`).
- **Yorum kalıntıları:** 4 dosyada (`Footer.tsx`, `BrandIntroSection.tsx`, `QrMenuCtaSection.tsx`) eski `#A30A0A` renk kodunu anan JSDoc/yorum satırları mevcut.
- **Eski medya dosyaları:** `public/videos/mavera-burger-new-alpha-stage.mp4`, `public/images/processed/`, `public/images/` kökündeki eski `.jpg` ve `.png` dosyaları (~`46,5 MB` statik yük; `source/` arşivinin `public/` dışına taşınıp taşınmayacağı ayrıca kararlaştırılmalıdır).

### B. Doğrulama Gerektirenler
- **`src/app/experimental-showcase/page.tsx`**: Müşteriye gösterilen onay öncesi önizleme sayfası (`robots: noindex, nofollow` ile korunuyor; canlı yayın öncesi tamamen kaldırılıp kaldırılmayacağı müşteri onayına bağlıdır).
- **`src/data/showcase-products.ts` içindeki `inAccordion: false` 8 ürün:** Kasıtlı olarak merkezi katalogda tutulmaktadır (ürünlerin yeniden açılabilmesi için korunması önerilir; sadece yayında disk tasarrufu istenirse `optimized` temizliği tartışılabilir).

### C. Kesinlikle Korunması Gerekenler
- Tüm 5 npm bağımlılığı (`react`, `react-dom`, `next`, `lucide-react`, `motion`) aktif kullanımdadır.
- `MobileNav.tsx` ve `HeroSection.tsx` / `OrderLineWidget.tsx` / `MaveraImageAccordion.tsx` içindeki event listener ve `requestAnimationFrame` temizlik (`return () => ...`) blokları incelendi; temizlenmeyen listener veya timer bellek sızıntısı bulunmadı (`HeroSection` unmount temizliği sağlam).

---

## 11. Dijital Menü Güncelleme Altyapısı

- **Tek Merkezi Kaynak Doğrulaması:** Bütün menü verileri ([src/data/menu.ts](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/data/menu.ts)) tek merkezden yönetilmektedir:
  - `MENU_CATEGORIES` (7 kategori), `MENU_ITEMS` (41 ürün: isim, fiyat `₺`, açıklama, acılık seviyesi `spiceLevel`, not), `MENU_UPGRADES` (+₺150 / +₺260), `MENU_SERVICE_NOTES` ve `MENU_UPDATED_AT` (`"20.07.2026"`).
- **Tekrarsız Bağlantı:**
  - `/menu` (`DigitalMenuClient.tsx`) doğrudan `src/data/menu.ts` kullanır.
  - Ana sayfa `QrMenuCtaSection.tsx` ürün sayısını ve kategorileri doğrudan buradan çeker.
  - `showcase-products.ts` ürün adı, kategorisi ve açıklamasını `menuItemId` ile `MENU_ITEMS`'tan otomatik çeker (fiyat/isim/içerik tekrarlanmaz; sadece vitrindeki alt-metin ve ölçek verisi tutulur).
- **QR Kod & 5–6 Ayda Bir Güncelleme Değerlendirmesi:**
  - QR kod sabit `/menu` URL'sine işaret ettiği sürece fiyat değişikliklerinden hiçbir şekilde etkilenmez.
  - Gelecekte yeni PDF geldiğinde manuel satır taramak yerine; sonraki aşamada geliştirilecek ufak bir CLI karşılaştırma yardımcısının (ör. PDF metnini/CSV'yi mevcut `MENU_ITEMS` ID/isim eşleşmesiyle diff alıp sadece değişen fiyatları gösteren script) yazılması hatasız güncelleme sağlar. *(Bu aşamada script/panel yazılmamıştır.)*

---

## 12. Responsive ve İşlevsellik Test Sonuçları

Headless Chrome + DevTools (`hasTouch` mobil emülasyonu dâhil) üzerinde **8 ekran genişliğinde** (`/`, `/menu`) test edilmiştir:

| Genişlik | `/` Taşma (`overflowX`) | `/menu` Taşma | Notlar |
| :---: | :---: | :---: | :--- |
| `320px` | Hayır (`320 / 320`) | Hayır (`320 / 320`) | Kısa yükseklikli `320×568` Hero'da sabit `Sipariş Hattı`, `Hakkımızda` linkine örtüşüyor ([audit-home-320.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-1-audit/screenshots/audit-home-320.png)) |
| `375px` | Hayır (`375 / 375`) | Hayır (`375 / 375`) | Düzen temiz |
| `390px` | Hayır (`390 / 390`) | Hayır (`390 / 390`) | Hero, Accordion dokunma + yatay kaydırma, Mobil Menü drawer, İletişim, Sipariş Hattı temiz |
| `430px` | Hayır (`430 / 430`) | Hayır (`430 / 430`) | Düzen temiz |
| `768px` | Hayır (`768 / 768`) | Hayır (`768 / 768`) | Desktop Header (`85px`), Hero mobile-alt bar uyumlu ([audit-home-768.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-1-audit/screenshots/audit-home-768.png)) |
| `1024px` | Hayır (`1009 / 1009`) | Hayır (`1009 / 1009`) | Geniş chicken burger kırpılmadan açılıyor |
| `1440px` | Hayır (`1425 / 1425`) | Hayır (`1425 / 1425`) | Tam uyum ([audit-home-1440.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-1-audit/screenshots/audit-home-1440.png)) |
| `1920px` | Hayır (`1905 / 1905`) | Hayır (`1905 / 1905`) | Geniş ekranda taşma yok |

- **Doğrulanan Bağlantılar ve Etkileşimler:** Navbar, MobileNav, Bölüm anchorları (`#hakkimizda`, `#urunlerimiz`, `#iletisim`), Hero `Duraklat / Devam Et`, Hakkımızda fotoğrafı (`complete: true`, `naturalWidth: 358`, `opacity: 1`), 14 ürünlü Accordion (`closed -> open`, oklar, Escape, mobil kaydırma `scrollLeft: 240`), `/menu` 8 kategori butonu filtrelemesi (`48` satır -> `1` kategori), `Sipariş Hattı` aç/kapa & Google Maps / `tel:` / `wa.me` / Instagram `href` hedefleri gerçek arama/mesaj atılmadan doğrulanmıştır.
- **Not (Fiziksel Cihaz Sınırı):** Yukarıdakiler Chromium cihaz emülasyonu verileridir; **gerçek fiziksel iPhone (iOS Safari) ve Android cihaz üzerinde test ortamımız olmadığı için yapılmamıştır.** Bölüm 17'de manuel kontrol adımları listelenmiştir.

---

## 13. SEO Ön Analizi

Lighthouse teknik SEO skoru `100` olmakla birlikte canlı indeksleme ve arama görünürlüğü için kritik eksikler bulunmaktadır:

- **Mevcutlar:** `lang="tr"`, title template (`%s | MAVERA BURGER`), açıklama, temel `openGraph` ve `twitter` kartları (`layout.tsx`), tek ve tutarlı `<h1>` (`/` ve `/menu`), açıklayıcı görsel `alt` metinleri, `/experimental-showcase` üzerinde `robots: { index: false, follow: false }`, tutarlı NAP (Ad, hacıkasım Adresi, `+90 538 688 11 35`).
- **Eksikler (Sonraki Aşamada Eklenecek):**
  - `metadataBase` ve sayfa bazlı `alternates.canonical` henüz tanımlı değil (gerçek domain kesinleştiğinde eklenmeli).
  - `robots.txt` (`src/app/robots.ts`) ve `sitemap.xml` (`src/app/sitemap.ts`) yok (`/experimental-showcase` `Disallow` veya kaldırılmalı).
  - `openGraph.images` ve `twitter.images` sosyal paylaşım önizleme görseli tanımlı değil.
  - `Restaurant` / `LocalBusiness` **JSON-LD yapılandırılmış verisi** (adres, Google Maps/geo, telefon, saat `Mo-Su` yerine kesinleştirilmiş açılış/kapanış bilgisi) henüz eklenmemiştir.
  - Gerçek `icon` / `apple-icon` marka varlıkları (`app/favicon.ico` var, yüksek çözünürlüklü PWA/Apple touch ikonu kontrol edilmeli).

---

## 14. Erişilebilirlik Durumu

- **Ana Sayfa (`/`):** Lighthouse Accessibility **100 / 100**.
- **Dijital Menü (`/menu`):** Lighthouse Accessibility **96 / 100** (`1` başarısız denetim):
  1. **Kontrast Hatası *(Doğrulanmış — Yüksek)*:** [DigitalMenuClient.tsx:255](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/menu/DigitalMenuClient.tsx#L255) içindeki pasif kategori sayısı `<span class="... text-mavera-coffee/55">` `#F4EBDD` krem zemin üzerinde **`3.3:1`** kontrast vermektedir (WCAG 2 AA için min `4.5:1` gerekir — `/75` veya `/80` opaklığına çekilmesi çözer).
- **Genel Erişilebilirlik Kontrolleri:**
  2. **`label-content-name-mismatch` *(Doğrulanmış — Orta)*:** [MaveraImageAccordion.tsx:332](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L332) desktop panel butonlarındaki `aria-label`, ekranda görünen `01 · HAMBURGER` ön ekini kapsamadığı için Lighthouse uyarı verdi (`aria-labelledby` kullanılması temiz çözer).
  3. **İyi Durumda Olanlar:** Klavye `Escape`, `ArrowLeft/Right`, `Home/End`, `:focus-visible` hardal halkası, `prefers-reduced-motion` global CSS ve `<MotionConfig reducedMotion="user">` + `ReducedMotionHero` eksiksiz desteklenmektedir; dokunmatik hedefler genel olarak `min-h-11` (`44px+`) standardındadır.

---

## 15. Güvenlik Durumu

- **`npm audit`:** `0` açık (`critical: 0, high: 0, moderate: 0, low: 0, info: 0`).
- **Hassas Bilgi & XSS:** `.env*` dosyası ve `src/` içi `process.env` gizli anahtarı, `dangerouslySetInnerHTML`, `innerHTML` veya `eval` kullanımı bulunmamaktadır.
- **Dış Bağlantılar:** Tüm `target="_blank"` bağlantılarda `rel="noopener noreferrer"` doğrulanmıştır.
- **Eksikler (Sonraki Aşamada Eklenecek):**
  - **HTTP Güvenlik Başlıkları Eksik *(Doğrulanmış — Yüksek)*:** `next.config.ts` içinde `headers()` tanımlı değil. Yanıtlarda `X-Powered-By: Next.js` açıkta geliyor; `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` başlıkları tanımlanmamış.
  - **Deneysel & Ham Kaynak Dosyaları:** Yayından önce `/experimental-showcase` rotası ve `public/images/products/source/` ham dosyalarının durumu güvenlik/kapsam açısından kapatılmalıdır.

---

## 16. Build ve Kod Kontrol Sonuçları

| Kontrol | Komut | Sonuç | Notlar |
| :--- | :--- | :---: | :--- |
| TypeScript | `npx tsc --noEmit` | **BAŞARILI** (`0`) | Hata veya tip uyuşmazlığı yok |
| ESLint | `npm run lint` | **BAŞARILI** (`0`) | 0 hata, 0 uyarı |
| Production Build | `npm run build` | **BAŞARILI** (`0`) | 4 rota statik üretildi (`/`, `/_not-found`, `/experimental-showcase`, `/menu`) |
| Bağımlılık Güvenliği | `npm audit` | **TEMİZ** (`0` açık) | Bilinen CVE bulunmadı |
| Çalışma Zamanı Konsol / Hydration | Chrome CDP (`/` & `/menu`) | **TEMİZ** (`0` hata) | Hydration hatası, runtime exception ve 4xx/5xx ağ hatası sıfır |

---

## 17. Doğrulanamayan veya Manuel Test Gerektiren Konular

1. **Fiziksel iPhone (iOS Safari) ve Android (Chrome / Samsung Internet) Gerçek Cihaz Testi:**
   - PC'den telefona bağlanırken `npm run dev` yerine **`npm run build` ve ardından `npx next start -H 0.0.0.0`** çalıştırıp `http://192.168.1.148:3000` adresinden açınız.
   - iOS Safari'de "Düşük Güç Modu" kapalı ve açıkken Hero burger videosunun akıcılığını, alt ekmekle başlayan animasyonu ve `Duraklat` butonunu test ediniz.
   - Mobilde `MaveraImageAccordion` yatay şeridinde **sağa en sona (14. ürüne) kadar hızlı kaydırıp** tüm görsellerin yüklendiğini ve panellere tek dokunuşla açılıp `×` ile kapandığını kontrol ediniz.
   - `tel:+905386881135`, `wa.me` ve Google Maps bağlantılarının mobilde ilgili uygulamalara doğru geçiş yaptığını onaylayınız.
2. **Gerçek Alan Adı ve Sunucu Koşulları:** Nihai domain belirlendiğinde CDN/sunucu üzerinde gerçek HTTP/2–3, TLS gecikmesi ve gerçek cihaz CrUX ölçümleri yapılmalıdır.

---

## 18. Önerilen Teknik Geliştirme Sırası (Aşama 2+ Yol Haritası)

Öncelik, beklenen etki ve uygulama riskine göre önerilen sıra:

### 1. Kritik / Yüksek Etki — Hemen Yapılması Önerilenler
1. **Hero Video Boyut & Mobil Strateji İyileştirmesi (`HeroSection.tsx` / Video Encode):**
   - *Etki / Risk:* Çok yüksek performans ve mobil akıcılık kazancı (`3,49 MB → ~1,0–1,4 MB` hedefi, daha düşük bitrate/mobil çözünürlük varyantı + `webglcontextlost` fallback + `1px` görünmez video yerine GPU-uyumlu render). *Risk:* Orta (video yeniden sıkıştırmada kenar alfa kalitesi dikkatle test edilmeli).
   - *Doğrulama:* Mobile Chrome/Safari FPS ve Lighthouse total byte weight düşüşü.
2. **Hero LCP `fetchPriority="high"` + Footer Logo `priority` Kaldırılması (`HeroSection.tsx`, `Logo.tsx`, `Footer.tsx`):**
   - *Etki / Risk:* Ana sayfa LCP önceliğini açar, gereksiz preload çekişmesini bitirir. *Risk:* Çok düşük.
3. **Accordion Mobil `loading="eager"` + Tek Ağaç / `/_next/image` Optimizasyonunun Gözden Geçirilmesi (`MaveraImageAccordion.tsx`, `next.config.ts`):**
   - *Etki / Risk:* Yatay kaydırmada eksik/gecikmeli mobil ürün fotoğrafı riskini ve gereksiz 28 DOM düğümünü ortadan kaldırır; server sharp CPU yükünü düşürür. *Risk:* Düşük.
4. **`/menu` Kontrast (`text-mavera-coffee/55 → /78`) ve `.bg-paper-grain` LCP İyileştirmesi (`DigitalMenuClient.tsx`, `globals.css`):**
   - *Etki / Risk:* `/menu` Accessibility skorunu `96 → 100`'e taşır; `.bg-paper-grain` SVG noise yükünü hafifleterek `/menu` mobil LCP (`3,8 s`) süresini aşağı çeker. *Risk:* Düşük.

### 2. Orta Etki — Temizlik & Güvenlik & Küçük Düzeltmeler
5. **Kullanılmayan `~46,5 MB` Medya ve Ölü Bileşenlerin Arşivlenip Temizlenmesi (`public/`, `FeaturedProductsSection.tsx`, `RetroAccent.tsx` vb.):**
   - *Etki / Risk:* Depo ve dağıtım boyutu `%65+` küçülür, bakım kolaylaşır. *Risk:* Çok düşük (mevcut tüm referanslar tarandı).
6. **`next.config.ts` Güvenlik Başlıkları (`poweredByHeader: false`, `headers()`) ve `MotionProvider` Sayfa Bazlı İzolasyonu (`layout.tsx` → yalnızca `/`):**
   - *Etki / Risk:* `/menu` sayfasından ~`48–77 KiB` gereksiz JS'i temizler ve güvenlik skorunu güçlendirir. *Risk:* Düşük.
7. **Accordion `onPointerCancel` + `320×568` Çok Kısa Ekran `Sipariş Hattı` Çakışma Ayarı + `label-content-name-mismatch` Düzeltmesi:**
   - *Etki / Risk:* Tüm cihaz genişliklerinde dokunmatik ve erişilebilirlik uyumunu tamamlar. *Risk:* Düşük.

### 3. Yayın Öncesi Son Aşama (Domain Netleşince)
8. **SEO Altyapısı (`robots.ts`, `sitemap.ts`, `metadataBase`, `canonical`, `Restaurant` JSON-LD, `openGraph.images`), `/experimental-showcase` Kararı ve İsteğe Bağlı Fiyat Karşılaştırma CLI Aracı:**
   - *Risk:* Çok düşük; canlı yayına geçişten hemen önce gerçek domain ile uygulanmalıdır.
