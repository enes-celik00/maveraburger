# MAVERA BURGER — AŞAMA 2D: MOBİL PERFORMANS KÖK NEDEN ANALİZİ RAPORU

**Tarih:** 2026-12-10  
**Kapsam:** Salt okunur teşhis ve kök neden analizi. Kaynak kodlarda, görsellerde, videolarda, CSS dosyalarında veya yapılandırmada hiçbir kalıcı değişiklik yapılmamıştır; hiçbir dosya silinmemiştir; bağımlılık güncellenmemiştir; GitHub kullanılmamıştır.  
**Ölçüm Verileri Özeti:** [measurements-summary.json](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2d-performance-analysis/measurements-summary.json)  
**Ayrı Yol Haritaları:**  
- [Ana Sayfa Optimizasyon Yol Haritası](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2d-performance-analysis/ANA_SAYFA_OPTIMIZASYON_YOL_HARITASI.md)  
- [Dijital Menü Optimizasyon Yol Haritası](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2d-performance-analysis/DIJITAL_MENU_OPTIMIZASYON_YOL_HARITASI.md)

---

## YÖNETİCİ ÖZETİ: TEMEL KÖK NEDENLER

Yapılan derinlemesine JSON/HTML karşılaştırmaları, kaynak kod taraması ve Chrome 158 Performance Trace ölçümleri şu üç ana kök nedeni **kesin ölçüm verileriyle** ortaya koymuştur:

1. **Ana Sayfa Mobil Puan Düşüşü (`96 → 85 → 83`) ve LCP Sıçraması (`1964 ms → 4131 ms`) Temizlikten Değil, Aşama 2B'deki İki Mekanizmadan Kaynaklanmaktadır:**
   - **LCP Öğesi Yarışı (`<img>` → `<video>` Devri):** Aşama 1'de `<video>` öğesi `h-px w-px opacity-0` olduğu için Chromium LCP motoru videoyu yoksayıyor ve `15.5 KB`'lık `burger-stage-new-poster.webp` (`<img>`) öğesini LCP seçiyordu (`1964 ms`). Mobil Safari/Chrome düzeltmesiyle `<video>` `h-full w-full opacity-[0.004]` (sıfırdan büyük opaklık ve tam sahne boyutu `380×342` mobil / `650×542` masaüstü) yapıldığında `<video>` geçerli bir LCP adayı hâline geldi. Üstelik `HeroSection.tsx:1145` satırında video ilk karesini çizdiği anda (`setHasDrawnFrame(true)`) poster `<img>` DOM'dan kaldırıldığı (`unmount`) için Chromium LCP'yi `<video>` öğesine devretmektedir. `<video>` kaynağı `3.494,3 KB` (`3,41 MiB`) olduğu için bu devir gerçekleştiğinde Lighthouse LCP'si `1965 ms`'den **`4131–4134 ms`** seviyesine sıçramakta, gerçekleşmediği koşulda ise `1965 ms`'de kalmaktadır (bimodal `78 / 83 / 93` salınımı).
   - **`requestVideoFrameCallback` Yerine 60Hz `requestAnimationFrame` + Çift Katlı GPU/SVG Yükü:** Aşama 1'de `video.requestVideoFrameCallback` (`~30 fps` video karesiyle sınırlı) kullanılırken, güncel `HeroSection.tsx:493-551` koşulsuz `window.requestAnimationFrame(tick)` kullanmaktadır. Chromium'da `video.currentTime` kare aralarında da sürekli ilerlediği için `Math.abs(ct - lastDrawn) <= 0.0005` koruması ara kareleri atlayamamakta ve `30 fps` video için **saniyede 60 kez** `960×1600` RGBA `gl.texImage2D` GPU aktarımı (`3 saniyede 181 kez = 60,3/sn`) yapılmaktadır. Buna paralel olarak Motion `useSpring` frameloop'u (`3 saniyede toplam 345–362 rAF`) SVG `<clipPath>` içindeki `<motion.path>` ve `<motion.rect>` öğelerini her karede hareket ettirerek **3 saniyelik oynatmada 173 kez tam `Layout + UpdateLayoutTree + PrePaint + Paint + Layerize + Commit` (`~1.896 ms` ana iş parçacığı yükü)** tetiklemektedir.
   - **İyi Haber:** 30 saniyelik bekleme (`holding`: `0 rAF`, `0 texImage2D`, `0,2 ms RunTask`) ve ekran dışı (`offscreen`: `0 texImage2D`, `IntersectionObserver` durdurması) tamamen sorunsuz çalışmaktadır.

2. **Dijital Menü (`/menu`) Sayfasının Mobilde `88` Puanda Takılmasının Üç Ana Nedeni:**
   - **`.bg-paper-grain` SVG `<feTurbulence>` Yüzünden Yapay Görsel LCP (`3860 ms`):** `DigitalMenuClient.tsx:96` içindeki üst bordo başlık kutusu (`<div className="bg-mavera-red bg-paper-grain ...">`) `data:image/svg+xml` SVG gürültü filtresi içerdiği için Chromium ve Lighthouse bu `412×278`'lik `<div>`'i "arka plan görselli LCP öğesi" (`size: 25.600 = 160×160`) olarak işaretlemekte ve FCP `907 ms` iken LCP'yi `3860 ms`'ye taşımaktadır.
   - **`Motion` ve Ortak Layout Yükü (`76,9 KiB` Kullanılmayan JS + `12×` SVG Yolu):** `/menu` sayfasında hiç Motion animasyonu bulunmamasına rağmen `RootLayout` (`MotionProvider`), `MobileNav` ve `SignatureLine` statik `motion/react` importları nedeniyle `1mtsfg9c8tk8l.js` (`63,2 KB` transfer / `182 KB` ham — **%75'i kullanılmıyor**) yüklenmekte; `MAVERA_M_SIGNATURE_PATH` (`~9–19 KB`) her sayfanın HTML'inde `menu.html` içinde **12 kez** (`index.html` içinde **25 kez**) tekrarlanmaktadır.
   - **6 Adet `High` Öncelikli Font Preload (`206,8 KB`):** Sayfa toplam ağırlığının (`491 KB`) **%42,1'ini** oluşturan 6 `.woff2` dosyası (normal+italik, `latin`+`latin-ext`) HTTP `Link` başlığıyla `High` öncelikli preload edilerek Slow 4G bant genişliğinde CSS ve JS hidrasyonuyla yarışmaktadır.

3. **Masaüstü (`99–100`) Neden Etkilenmedi?**
   - Masaüstünde CPU `1×` (kısıtlamasız) ve ağ `10.240 kbps / 40 ms RTT` olduğu için `3,49 MB` video `~75 ms`'de inmekte ve `173` SVG/WebGL karesi `1 ms` altında işlenmektedir; yine de `2c-after` masaüstü koşularında `<video>` LCP devri gerçekleştiği anda LCP `458 ms`'den `837–877 ms`'ye çıkıp skoru `100`'den `99`'a çekmiştir.

---

## 1. ÖLÇÜM GEÇMİŞİ VE TUTARLILIK DEĞERLENDİRMESİ

### 1.1. Tarihsel Lighthouse `13.7.0` Karşılaştırması (3'er Koşu)

Aşağıdaki veriler `reports/stage-1-audit/lighthouse/`, `reports/stage-2c-cleanup/lighthouse-before/` ve `reports/stage-2c-cleanup/lighthouse-after/` klasörlerindeki JSON raporlarından doğrudan çıkarılmıştır (`HeadlessChrome/158.0.0.0`, Lighthouse `13.7.0`, mobil profil `412×823`, `1.75× DPR`, `Slow 4G: 1638.4 kbps / 150 ms RTT`, `4× CPU`):

| Senaryo | Aşama | Skorlar (3 Koşu) | Medyan Perf | FCP (ms) | LCP (ms) | TBT (ms) | Ağ (KB) | LCP Öğesi (Medyan Rapor) |
|---|---|---|---:|---:|---:|---:|---:|---|
| **Ana Sayfa Mobil (`/`)** | Aşama 1 | `91 / 96 / 98` | **96** | 1059 | 1964 | 187 | 4088 | `<img>` (`poster.webp`, `15.5 KB`) |
| **Ana Sayfa Mobil (`/`)** | 2C Öncesi (Hero Fix) | `85 / 81 / 90` | **85** | 1060 | 1965 | 561 | 4089 | `<img>` (`poster.webp`, `15.5 KB`) |
| **Ana Sayfa Mobil (`/`)** | 2C Sonrası (Temizlik) | `83 / 93 / 78` | **83** | 1060 | 4131 | 286 | 4088 | **`<video>`** (Koşu 1 & 3: `4134/4131 ms`; Koşu 2 `<img>`: `1965 ms`) |
| **Ana Sayfa Masaüstü (`/`)** | Aşama 1 | `100 / 100 / 100` | **100** | 293 | 459 | 0 | 4073 | `<img>` (`poster.webp`) |
| **Ana Sayfa Masaüstü (`/`)** | 2C Öncesi | `100 / 100 / 100` | **100** | 297 | 466 | 2 | 4074 | `<img>` (`poster.webp`) |
| **Ana Sayfa Masaüstü (`/`)** | 2C Sonrası | `99 / 100 / 99` | **99** | 292 | 837 | 0 | 4073 | **`<video>`** (Koşu 1 & 3: `877/837 ms`; Koşu 2 `<img>`: `458 ms`) |
| **Dijital Menü Mobil (`/menu`)** | Aşama 1 | `88 / 88 / 88` | **88** | 909 | 3832 | 103 | 491 | `<div class="bg-mavera-red bg-paper-grain">` |
| **Dijital Menü Mobil (`/menu`)** | 2C Öncesi | `90 / 87 / 88` | **88** | 908 | 3820 | 95 | 492 | `<div class="bg-mavera-red bg-paper-grain">` |
| **Dijital Menü Mobil (`/menu`)** | 2C Sonrası | `88 / 88 / 88` | **88** | 907 | 3860 | 36 | 491 | `<div class="bg-mavera-red bg-paper-grain">` |
| **Dijital Menü Masaüstü (`/menu`)** | Tüm Aşamalar | `100 / 100 / 100` | **100** | 247–251 | 746–756 | 0 | 491–492 | `<div class="bg-mavera-red bg-paper-grain">` |

> **Kritik Gözlem:** Hem `2c-after` Ana Sayfa Mobil (`4134 / 1965 / 4131 ms`) hem de `2c-after` Ana Sayfa Masaüstü (`877 / 458 / 837 ms`) koşularında **LCP iki farklı değere kilitlenmektedir**. Bu rastgele sistem gürültüsü değil, `<video>` ilk kare boyamasının poster `<img>`'i DOM'dan düşürme hızına bağlı deterministik bir yarış durumudur (race condition).

### 1.2. Canlı 5 Tekrarlı Mobil Chrome `158` Performance Trace Ölçümleri

Ortamda bağımsız çevrimdışı `lighthouse 13.7.0` CLI paketi önbellekte bulunmadığı ve `chrome-devtools-mcp` içindeki yerleşik Lighthouse `13.5.0` paketinin performans denetimlerini kasıtlı olarak devre dışı bıraktığı (`Shim Audit`) doğrulandığı için, canlı 5'li mobil doğrulamalar **HeadlessChrome `158.0.0.0`** üzerinde `DevTools.TraceEngine` + CDP kısıtlamalarıyla (`412×823`, `1.75× DPR`, `4× CPU`, `Slow 4G: 1638.4 kbps / 150 ms RTT`, önbellek kapalı, izole `next start` port `3146`) gerçekleştirilmiştir:

| Senaryo (5 Soğuk Mobil Koşu) | Metrik | Koşu Değerleri | Min | Medyan | Maks |
|---|---|---|---:|---:|---:|
| **Ana Sayfa Mobil (`/`)** | Gözlenen FCP (ms) | `3853.9, 3148.9, 2693.2, 2976.2, 2617.9` | **2617.9** | **2976.2** | **3853.9** |
| **Ana Sayfa Mobil (`/`)** | Gözlenen LCP (ms) | `3864, 3248, 2696, 2980, 2676` | **2676** | **2980** | **3864** |
| **Ana Sayfa Mobil (`/`)** | Trace TBT (ms, 4× CPU + JS Sampling) | `2405.3, 2387.7, 2228.5, 1954.3, 1789.0` | **1789.0** | **2228.5** | **2405.3** |
| **Ana Sayfa Mobil (`/`)** | Uzun Görev Sayısı (>50 ms) | `10, 8, 10, 9, 8` | **8** | **9** | **10** |
| **Ana Sayfa Mobil (`/`)** | GPU Süreç Görev Toplamı (ms) | `10214.8, 9345.4, 8661.7, 9113.3, 8543.2` | **8543.2** | **9113.3** | **10214.8** |
| **Ana Sayfa Mobil (`/`)** | Layout Süresi (ms) | `1281.8, 1308.2, 1320.6, 1203.7, 938.2` | **938.2** | **1281.8** | **1320.6** |
| **Dijital Menü Mobil (`/menu`)** | Gözlenen FCP (ms) | `2328.6, 2385.6, 2216.5, 2290.9, 2224.5` | **2216.5** | **2290.9** | **2385.6** |
| **Dijital Menü Mobil (`/menu`)** | Gözlenen LCP (ms) | `2332, 2388, 2220, 2292, 2228` | **2220** | **2292** | **2388** |
| **Dijital Menü Mobil (`/menu`)** | Trace TBT (ms, 4× CPU + JS Sampling) | `1303.2, 1357.6, 1281.0, 1220.9, 1070.6` | **1070.6** | **1281.0** | **1357.6** |
| **Dijital Menü Mobil (`/menu`)** | Uzun Görev Sayısı (>50 ms) | `5, 4, 6, 5, 4` | **4** | **5** | **6** |
| **Dijital Menü Mobil (`/menu`)** | GPU Süreç Görev Toplamı (ms) | `3315.4, 3309.6, 3180.6, 3195.1, 2973.1` | **2973.1** | **3195.1** | **3315.4** |
| **Dijital Menü Mobil (`/menu`)** | Layout Süresi (ms) | `518.5, 568.1, 466.2, 510.9, 494.6` | **466.2** | **510.9** | **568.1** |

*Metodoloji Farkı Notu:* Lighthouse (`simulate` modu) sayfayı kısıtsız (unthrottled) yükleyip Lantern modeliyle simüle eder; bu yüzden Lighthouse'da `3.49 MB` video localhost'tan `39 ms`'de inip ilk karesini `284 ms`'de boyadığı için `<video>` LCP adayı olmuş ve `4131 ms` olarak simüle edilmiştir. Buna karşılık gerçek CDP `Slow 4G` ağ kısıtlamasında `3.49 MB` MP4 ilk 5.5 saniyede `readyState >= 2`'ye ulaşamadığı için 5 canlı koşunun tamamında poster `<img>` (`burger-stage-new-poster.webp`) LCP olarak kalmış, ancak bu kez de poster `<img>`'in `Priority: Low` olması, 6 font + CSS + video ile bant genişliği paylaşması nedeniyle `loadTime` `1570–3208 ms` aralığına uzamış ve gözlenen LCP `2676–3864 ms` ölçülmüştür.

### 1.3. Sunucu, Chrome Süreçleri ve Sistem Yükü Etkisi

- **Development (`next dev`) vs Production (`next start`):** `runtime-audit-summary.json` kayıtlarına göre Aşama 1 sırasında port `3000`'de `next dev` çalışıyordu (`2053 ms` soğuk HTML vs `next start` `15 ms`), ancak tüm Lighthouse ve bu aşamadaki izleme ölçümleri izole production sunucularında (`3130 / 3135 / 3136 / 3146 / 3147`) yapılmıştır. `next dev` ölçüm sonuçlarını bozmamıştır; fakat fiziksel telefonlarda yanlışlıkla `:3000` açılırsa keskin yavaşlama yaratır.
- **JS Sampling Profiler Etkisi:** `trace-hero-playing.json` içinde `CpuProfiler::StartProfiling` tek karede `1074.7 ms` yapay sıçrama oluşturmuştur. Bu nedenle Hero oynatma yükü ayrıca `JsSampling` kapalı temiz bir 3 saniyelik trace (`trace-hero-clean.json`) ile doğrulanmıştır (`FireAnimationFrame` maks `7.92 ms`, medyan `1.85 ms`).
- **Tek Ölçümün Güvenilmezliği:** `/` mobilde tek koşuda `78`, `83` veya `93` gelebilmektedir. Bu dalgalanma CPU gürültüsünden çok `<img>` vs `<video>` LCP el değiştirme yarışından ve `TTI` sınırına yakın `51–64 ms`'lik uzun görevlerin bir kısmının TTI penceresine girip girmemesinden kaynaklanır.

---

## 2. ANA SAYFA (`/`) LCP ANALİZİ (1964 ms → 4131 ms)

### 2.1. LCP Öğesinin Değişimi ve Kök Neden Zinciri

1. **Aşama 1 (`HeroSection_pre_fix.tsx:1039`):**  
   `<video className="pointer-events-none absolute h-px w-px opacity-0">` kullanılıyordu. Chromium'da `opacity: 0` ve `1×1 px` boyutundaki `<video>` öğeleri LCP adayı sayılmaz. Dolayısıyla LCP öğesi `<Image src="/images/burger-stage-new-poster.webp">` idi (**`1964 ms`** mobil, `459 ms` masaüstü).
2. **Hero Mobil Düzeltmesi (`HeroSection.tsx:1182`):**  
   iOS Safari'de videonun askıya alınmasını önlemek amacıyla `<video>` sınıfı:
   `className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-contain object-center opacity-[0.004]"`  
   olarak değiştirildi. `opacity: 0.004 > 0` olduğu ve boyutu sahneyle birebir aynı (`380×342` mobil / `650×542` masaüstü) olduğu anda `<video>` **ilk karesini boyadığında geçerli bir LCP adayı hâline gelir**.
3. **Poster `<img>` Öğesinin DOM'dan Silinmesi (`HeroSection.tsx:1145-1154`):**  
   ```tsx
   {!useFallbackMedia && !hasDrawnFrame && (
     <Image src={HERO_VIDEO.posterImage} ... />
   )}
   ```
   `handleVideoReady()` çağrıldığı anda (`onLoadedData` veya `onCanPlay`, `readyState >= 2`), `drawCanvasFrame(true)` çalışır ve `setHasDrawnFrame(true)` tetiklenir. Bu durum poster `<img>` öğesini **DOM'dan kaldırır (unmount)**. Chromium'un LCP spesifikasyonuna göre geçerli LCP öğesi (`<img>`) DOM'dan kaldırıldığında veya eşit/daha büyük bir eleman (`<video>`) daha geç boyama (`284 ms` vs `204 ms`) yaptığında LCP `<video>` öğesine geçer.
4. **Neden `2c-before` (`1965 ms`) ile `2c-after` (`4131 ms`) Farklı Çıktı?**  
   `2c-cleanup` sürecinde yalnızca 56 ölü dosya temizlendiği ve `HeroSection.tsx` hiç değişmediği için iki aşama arasındaki fark kod değişikliği değildir. Lighthouse'un kısıtsız ön izleme penceresinde `video.readyState >= 2` ve ilk video karesi boyamasının poster `<img>` boyamasına göre zamanlama farkı (`~203 ms` vs `~284 ms`) milisaniye düzeyinde bir yarış yaratır:
   - Video izleme bitmeden kare boyayıp posteri düşürdüğünde (**`2c-after` Koşu 1 & 3 mobil, Koşu 1 & 3 masaüstü**): LCP = `<video>` (`4134 / 4131 ms` mobil, `877 / 837 ms` masaüstü).
   - Poster LCP'si baskın kaldığında (**`2c-before` ve `2c-after` Koşu 2**): LCP = `<img>` (`1965–1968 ms` mobil, `458 ms` masaüstü).
   - **Doğrulama:** Eğer performans düşüşü "sadece animasyon düzeltildiği için" değil de temizlikten kaynaklansaydı, ağ aktarımı veya JS boyutu değişirdi; oysa `2c-before` (`4089 KB`, `236 KB JS`) ve `2c-after` (`4088 KB`, `236 KB JS`) birebir aynıdır. Gerçek sebep hem Aşama 2B'deki `opacity-[0.004]` + poster unmount yarışı hem de aynı anda `rVFC → rAF` değişimiyle artan ana iş parçacığı yüküdür.

### 2.2. LCP Alt Bileşenleri ve Kaynak Analizi (Lighthouse `13.7.0` Raporları)

| Alt Bileşen / Faktör | Aşama 1 (`96`) | 2C Öncesi (`85`) | 2C Sonrası (`83`) | Teknik Açıklama |
|---|---|---|---|---|
| **LCP DOM Öğesi** | `<img>` (`poster.webp`) | `<img>` (`poster.webp`) | **`<video>`** (`alpha-stage-Enes.mp4`) | `h-full w-full opacity-[0.004]` + poster unmount |
| **Gözlenen TTFB / Simüle TTFB** | `6.9 ms` / `455 ms` | `9.5 ms` / `455 ms` | `11.0 ms` / `456 ms` | Localhost `127.0.0.1` hızlı; Slow 4G `150 ms` RTT simülasyonu sabit `~455 ms` |
| **Resource Load Delay (Gözlenen / Simüle)** | `73.5 ms` / `300 ms` | `15.3 ms` / `300 ms` | `32.3 ms` / `447 ms` | Video JS `useEffect` (`video.load()`) ve HTML parse sonrası kuyruğa giriyor |
| **Resource Load Duration (Gözlenen / Simüle)** | `17.6 ms` / `1209 ms` | `18.5 ms` / `1210 ms` | `58.4 ms` / `575 ms`+ | `poster.webp` `15.5 KB` vs `.mp4` `3494.3 KB` (`206 Partial Content`, `Priority: Low`) |
| **Element Render Delay (Gözlenen)** | `152.6 ms` | `160.2 ms` | `182.8 ms` | 6 font + render-blocking 2 CSS + JS hidrasyonu + WebGL init gecikmesi |
| **Preload & Öncelik Çekişmesi** | `fetchpriority="high"` yok | `fetchpriority="high"` yok | `fetchpriority="high"` yok | `Logo.tsx:57` Footer beyaz logosunu (`mavera-logo-white.svg`) HTTP `Link` header ile preload ediyor; poster `Low` öncelikte kalıyor |
| **Font Yükleme Etkisi** | 6 `.woff2` (`206.8 KB`) | 6 `.woff2` (`206.8 KB`) | 6 `.woff2` (`206.8 KB`) | `Fraunces` (normal+italic) ve `Plus Jakarta Sans` (`latin`+`latin-ext`) `High` öncelikle CSS'ten önce iniyor |
| **Render-Blocking CSS** | 2 dosya (`13.9 KB`) | 2 dosya (`14.7 KB`) | 2 dosya (`14.0 KB`) | `0yj5sfz9ia38u.css` (`156 ms` kayıp) + `14kwqycn7r8g9.css` (`showcase.css`, yalnızca **456 B** ama **`306 ms`** RTT kaybı!) |
| **JS Ana İş Parçacığı Yükü** | `Eval: 2542.7 ms` | `Eval: 3877.7 ms` | `Eval: 3770.7 ms` | `3e9l0jni9rfcv.js` (`HeroSection`: `3064 ms`) + `1mtsfg9c8tk8l.js` (`Motion`: `2131 ms`) |
| **Hero Fallback Etkisi** | Yok (tetiklenmedi) | Yok (tetiklenmedi) | Yok (tetiklenmedi) | `ReducedMotionHero` ve `fallbackImage` normal koşuda çalışmaz; ancak `!hasDrawnFrame` koşulu LCP düşmesine yol açar |

---

## 3. HERO ANİMASYONU PERFORMANS ANALİZİ (`HeroSection.tsx`)

### 3.1. Kod İncelemesi ve Gerçek Chrome Trace Ölçümleri

4× CPU kısıtlamalı temiz oynatma trace'i (`trace-hero-clean.json`, 3 saniye) ve kancalı yaşam döngüsü ölçümü (`live_trace_results.json`) şu gerçekleri kanıtlamıştır:

1. **`requestAnimationFrame` Döngüsü (`HeroSection.tsx:493-551`):**
   - Aşama 1'deki `video.requestVideoFrameCallback` kaldırılıp `window.requestAnimationFrame(tick)` konmuştur.
   - `HeroSection` rAF'ı (~60 Hz) + `Motion` `useSpring` rAF'ı (~60 Hz) eşzamanlı çalışarak **3 saniyede 345 `FireAnimationFrame` olayı (`~115 rAF/sn`)** üretmektedir (kancalı ölçümde `362` rAF çağrısı).
   - Oynatma sırasında 3000 ms'nin **`2953.5 ms`'si (%98,5)** ana iş parçacığında `RunTask` olarak dolmaktadır.

2. **Gereksiz 2× GPU Texture Aktarımı (`HeroSection.tsx:431-464`):**
   - `drawCanvasFrame` içindeki `Math.abs(currentTime - lastDrawnVideoTimeRef.current) <= 0.0005` kontrolü (satır `440`) Chrome'da işe yaramamaktadır; çünkü Chrome medya saati `video.currentTime`'ı 30 fps kareler arasında da sürekli (`~0.0166 sn` adımlarla) ilerletir.
   - Sonuç: `30 fps` video için `gl.texImage2D` **3 saniyede 181 kez (`60,3 kez/sn`)** çağrılmaktadır! Her `960×1600` RGBA aktarımı ham `~6,14 MB` GPU doku verisi (`~370 MB/sn`) taşır ve GPU süreç görev toplamını 6 sn'de `8.543–10.215 ms`'ye çıkarır (`/menu`'nün ~3 katı).

3. **SVG `<clipPath>` Animasyonunun Ana İş Parçacığı Layout/Paint Patlaması (`HeroSection.tsx:222-227`, `SignatureLine.tsx:54-62`):**
   - `AnimatedHeroSignatureSvg` bileşeninde `<clipPath>` içindeki `<motion.path style={{ x: clipX }} />` ve `ScrollSignatureM` içindeki `<motion.rect style={{ x: revealX }} />` `useSpring(videoProgress)` tarafından her karede güncellenmektedir.
   - Chromium'da `<clipPath>` içindeki bir öğeyi `transform: translateX` ile kaydırmak GPU kompozitörüne devredilemez; **her karede** ana iş parçacığında stil/yerleşim/boyama zincirini yeniden çalıştırır.
   - **Temiz 3 sn trace verisi (`173` görsel kare):**
     - `Layerize`: `624.2 ms` (`3.61 ms/kare`)
     - `Paint`: `415.7 ms` (`2.40 ms/kare`)
     - `Layout`: `284.3 ms` (`1.64 ms/kare`)
     - `Commit`: `226.2 ms` (`1.31 ms/kare`)
     - `UpdateLayoutTree`: `186.7 ms` (`1.08 ms/kare`)
     - `PrePaint`: `158.7 ms` (`0.92 ms/kare`)
     - **Toplam non-JS render yükü: `1895.8 ms` / 3 sn (`~11.0 ms/kare` — 4× CPU bütçesinin neredeyse tamamı!)**

4. **React State Güncellemeleri ve Yeniden Render:**
   - `setActiveBeatIndex` (satır `475`) 9.1 sn boyunca yalnızca 5 kez (beat sınırlarında) değişir; `setHasDrawnFrame(true)` (satır `459`) yalnızca 1 kez çağrılır. React bileşen yeniden render sayısı düşüktür; ancak beat geçişinde `<AnimatePresence mode="wait">` DOM düğümü söküp takar.
   - Asıl per-frame yük React state'ten değil, `videoProgress.set(clamped)` (satır `469`) üzerinden 60 Hz çalışan `Motion` `useSpring` + `<clipPath>` güncellemesinden gelmektedir.

5. **Canvas Boyutu ve Shader Maliyeti (`HeroSection.tsx:26-27, 52-168`):**
   - Canvas tamponu `960×800` sabit tutulmuştur (DPR ile çarpılmaması mobilde çok doğru bir tercihtir).
   - `FRAG_SHADER` kenar piksellerinde (`0.35 < rawAlpha < 0.96`) 4 komşu alfa örneği (toplam 6 texture2D okuması) ve matte temizliği yapar. GPU üzerinde çalıştığı için ana iş parçacığını doğrudan kilitlemez, ancak `60 Hz` yerine `30 Hz` çalıştırıldığında GPU yükü yarıya inecektir.
   - `initAlphaStageWebGL` (satır `113-168`) ilk mount sırasında `useEffect` içinde senkron çalışır (`R [3e9l0jni9rfcv.js:68]`, `~50 ms` 4× CPU'da).

6. **Video Görünürlük, Watchdog, İlk Yüklenme, Final Bekleme ve Ekran Dışı Durumu:**
   - **Görünürlük (`opacity-[0.004]`):** Fiziksel iOS/Android decoder'ı uyandırmak için işe yaramış, ancak LCP'yi devralma yan etkisini doğurmuştur.
   - **Watchdog (`satır 512-538`):** Her karede `performance.now()` farkı kontrolü `<0.01 ms` maliyetlidir; tamamen zararsız ve koruyucudur.
   - **İlk Yüklenme vs Başlatma:** `<video preload="auto">` ve `useEffect` içindeki `video.load()` (satır `855`) sayfanın `47–61 ms`'sinde `3,49 MB` videoyu indirmeye başlar; oysa oynatma ilk kare hazır olduktan **1000 ms sonra** (`INITIAL_DELAY_MS = 1000`) başlar.
   - **Final 30 sn Bekleme (`holding`):** Trace ile doğrulandı (`rafDelta: 0`, `texDelta: 0`, `RunTask: 0.2 ms`, `paused: true`, `ended: true`). Sıfır gereksiz işlem!
   - **Ekran Dışı (`offscreen`):** `IntersectionObserver` (`threshold: 0.15`) ile durmaktadır (`texDelta: 0`, sadece scroll sonrası `useSpring` sönümlenmesi için `4` rAF).

---

## 4. DİJİTAL MENÜ (`/menu`) PERFORMANS ANALİZİ (`88` PUAN)

Masaüstü skoru `100` (`LCP: 746 ms`, `TBT: 0 ms`) iken mobilde `/menu` istikrarlı biçimde **`88`** (`FCP: 907 ms`, `LCP: 3860 ms`, `TBT: 36 ms`) almaktadır. Kök nedenler:

1. **LCP Öğesi ve `.bg-paper-grain` SVG `<feTurbulence>` Tuzağı (`DigitalMenuClient.tsx:96`, `globals.css:79-81`):**
   - LCP öğesi `<div className="bg-mavera-red bg-paper-grain text-mavera-cream">` olarak tespit edilmiştir.
   - `.bg-paper-grain` sınıfı `background-image: url("data:image/svg+xml,...<feTurbulence .../>")` tanımladığı için Chromium bu kapsayıcı `<div>`'i "arka plan görseli taşıyan büyük blok" (`size: 25600`) kabul eder.
   - Lighthouse'un Lantern simülatörü bu `data:image/svg+xml` görselinin boyanmasını, `206,8 KB` font + `236 KB` JS + `13,5 KB` CSS'in Slow 4G'de tamamlanıp SVG filtresinin settle olmasıyla ilişkilendirerek LCP'yi `907 ms` (FCP) yerine **`3860 ms`** (`TTI: 3955 ms` ile neredeyse aynı!) hesaplamaktadır.
   - Üstelik `.bg-paper-grain` aynı sayfada kök kapsayıcıda (`satır 94`), masthead'de (`satır 96`), info bandında (`satır 140`) ve yükseltme şeridinde (`satır 145`) olmak üzere **4 ayrı katmanda** tekrar uygulanmaktadır.

2. **Root Layout, `MotionProvider` ve Kullanılmayan JavaScript (`76,9 KiB` İsraf):**
   - `/menu` sayfasında hiçbir Framer Motion animasyonu kullanılmamaktadır.
   - Buna rağmen `src/app/layout.tsx:57` tüm rotaları `<MotionProvider>` (`motion/react` `MotionConfig`) ile sarmakta; `Header.tsx:7-8` `MobileNav` (statik `AnimatePresence, motion`) ve `SignatureLine` (`motion, useTransform`) import etmektedir; `DigitalMenuClient.tsx:123` de `SignatureLine mode="static"` çağırmaktadır.
   - Sonuç: `/menu` sayfası **`1mtsfg9c8tk8l.js` (`63,2 KB` transfer / `182 KB` ham — `47,3 KB` yani %75'i hiç çalışmıyor!)** indirir. Ayrıca `0yyh_w5anu0ik.js` (`ReactDOM + Next Polyfills`) içinde `29,6 KB` (%41,9) kullanılmayan kod ve `14 KB` modern mobil tarayıcılarda gereksiz ES2019–ES2022 polyfill'i yer alır.
   - Bu JS yükü altında `menu-m-1..5` canlı 4× CPU trace'lerinde **4–6 adet >50 ms uzun görev** (`1070–1357 ms` trace TBT; en büyük uzun görev `726.2 ms`) oluşmuştur.

3. **HTML İçinde `12×` `MAVERA_M_SIGNATURE_PATH` Tekrarı (`menu.html: 163,8 KB`):**
   - `Header` (4 link) + `DigitalMenuClient` (1 adet) + `Footer` (1 filigran + 5 link) toplam **12 kez** `18,9 KB`'lık devasa SVG path verisini (`M1079.5 758...`) HTML içine gömmektedir (`index.html`'de ise **25 kez = ~319 KB HTML**). Bu durum HTML aktarımını ve React hidrasyon DOM karşılaştırmasını gereksiz büyütür.

4. **Font Preload Baskısı (`206,8 KB` = Sayfanın %42,1'i) ve `Logo.tsx` Footer Preload'ı:**
   - HTTP yanıt başlığında **6 `.woff2` font** (`Fraunces` normal+italic `latin`/`latin-ext`, `Plus Jakarta Sans` `latin`/`latin-ext`) ve hem header (`mavera-logo-red.svg`) hem **ekran dışı footer** (`mavera-logo-white.svg`, `Logo.tsx:57` `size === "footer"` nedeniyle `priority`) `rel=preload` olarak gönderilmektedir.

5. **Kategori Filtreleme ve Hidrasyon Etkileşimi (`menuFilter` Trace Verisi):**
   - 4× CPU altında kategori butonuna basıp "Tümü"ne dönüldüğünde **`95.0 ms` ve `119.4 ms` iki uzun görev (`TBT: 114.4 ms`)**, **`Paint: 201.5 ms`**, **`UpdateLayoutTree: 121.3 ms`** ve **`EventDispatch: 182.2 ms`** kaydedilmiştir.
   - Nedeni: 41 ürün (`48` satır) ve `SpiceMeter` içindeki çoklu `<svg>` biber ikonlarının (`5×` SVG/ürün) `.bg-paper-grain` (`feTurbulence`) katmanı üzerinde sıfırdan mount/unmount edilmesi ve `scrollIntoView({ behavior: "smooth" })` çağrısıdır.

---

## 5. OPTİMİZASYON ÖNERİLERİ (RİSK SINIFLANDIRMALI)

> **Not:** Aşağıdaki beklenen performans etkileri ölçüm ve trace verilerine dayalı **mühendislik tahminleridir**; uygulama sonrası Lighthouse ve gerçek cihaz testleriyle doğrulanmalıdır.

### 5.1. DÜŞÜK RİSKLİ ÖNERİLER (Görsel ve Animasyon Riski Yok / Çok Düşük)

#### Öneri D1: Hero Poster `<Image>` İçin `fetchPriority="high"` Eklemek ve Footer Logo `priority` Kaldırmak
- **Tespit edilen problem:** Hero LCP adayı olan poster görseli `Low` öncelikte indirilmekte; buna karşılık ekranın en altındaki Footer logosu HTTP `Link` header ile preload edilerek bant genişliğini paylaşmaktadır.
- **Destekleyen ölçüm/trace verisi:** Lighthouse `lcp-discovery-insight` `priorityHinted: false`; HTTP `/` ve `/menu` `link` header'ında `</images/mavera-logo-white.svg>; rel=preload; as="image"`; canlı trace'te poster `loadTime` `1570–3208 ms`.
- **İlgili dosya ve satır:** [HeroSection.tsx:1146-1153](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L1146-L1153) (`fetchPriority="high"` yok) ve [Logo.tsx:57](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/ui/Logo.tsx#L57) (`priority={priority || size === "footer"}`) ve [Footer.tsx:46](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/layout/Footer.tsx#L46).
- **Önerilen değişiklik:** Poster `<Image>` öğesine `fetchPriority="high"` eklemek; `Logo.tsx` içindeki `|| size === "footer"` zorlamasını ve `Footer.tsx:46` üzerindeki `priority` prop'unu kaldırmak.
- **Beklenen performans etkisi (tahmini):** Poster indirme önceliği `High` olur; mobil gerçek ağda poster LCP süresinde `~200–500 ms` iyileşme beklenir.
- **Görsel kalite riski:** Yok.
- **iOS Safari uyumluluk riski:** Yok.
- **Android uyumluluk riski:** Yok.
- **Uygulama zorluğu:** Çok kolay (2 satır).

#### Öneri D2: `showcase.css` Dosyasını `globals.css` İçine Almak (Render-Blocking İsteği Kaldırma)
- **Tespit edilen problem:** Yalnızca 124 byte (`456 B` transfer) scrollbar gizleme kuralı içeren `showcase.css`, ana sayfada ayrı bir render-blocking `<link rel="stylesheet">` isteği yaratmaktadır.
- **Destekleyen ölçüm/trace verisi:** Lighthouse `render-blocking-insight`: `14kwqycn7r8g9.css` (`456 B`) → **`306 ms`** wasted (`network-dependency-tree-insight` en uzun kritik zincir: `47 ms` localhost / `306 ms` Slow 4G).
- **İlgili dosya ve satır:** [MaveraImageAccordion.tsx:13](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L13) ve [showcase.css:1-8](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/showcase.css#L1-L8) ve [globals.css](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/app/globals.css).
- **Önerilen değişiklik:** `.showcase-scroll-track` sınıfını `globals.css`'e taşımak (veya `DigitalMenuClient.tsx:209`'daki gibi Tailwind sınıflarıyla yazmak) ve ayrı `import "./showcase.css"` çağrısını kaldırmak.
- **Beklenen performans etkisi (tahmini):** Ana sayfada 1 render-blocking CSS RTT'si (`~150–300 ms` FCP/LCP iyileşmesi) ortadan kalkar.
- **Görsel kalite riski:** Yok.
- **iOS Safari uyumluluk riski:** Yok.
- **Android uyumluluk riski:** Yok.
- **Uygulama zorluğu:** Çok kolay.

#### Öneri D3: `.bg-paper-grain` İçin SVG `<feTurbulence>` Yerine Tiny Tile PNG/CSS veya Pseudo-Element Katmanı Kullanmak
- **Tespit edilen problem:** `.bg-paper-grain` sınıfının inline `data:image/svg+xml` `<feTurbulence>` URL'si `/menu` masthead `<div>`ini ve `/` Hero `<section>`ını "arka plan görselli LCP öğesi" hâline getirmekte ve her yeniden boyamada SVG gürültü filtresi raster maliyeti üretmektedir.
- **Destekleyen ölçüm/trace verisi:** `/menu` Lighthouse medyan raporu: LCP öğesi `div.bg-mavera-red.bg-paper-grain`, **LCP `3860 ms`** (FCP `907 ms` iken `+2953 ms` fark!); canlı trace `lcpHistory`: `size: 25600` (`160×160` SVG); `menuFilter` `Paint: 201.5 ms`.
- **İlgili dosya ve satır:** [globals.css:79-81](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/app/globals.css#L79-L81), [DigitalMenuClient.tsx:94,96,140,145](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/menu/DigitalMenuClient.tsx#L94-L145), [HeroSection.tsx:927](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L927).
- **Önerilen değişiklik:** Seçenek A: İlk boyamayı bloke etmeyecek biçimde dekoratif grain'i `::after` / `pointer-events-none` katmanında küçük (`opacity: 0.038`) statik CSS radial/repeating-gradient veya `160×160` `feTurbulence` yerine önceden üretilmiş `<2 KB` tekrarlayan PNG/WebP data-URI ya da tek paylaşılan sabit katman olarak uygulamak; masthead `<div>` üzerindeki doğrudan `background-image` LCP tetiklemesini kaldırmak. (Mevcut `opacity: 0.038` görsel dokuyu birebir koruyacak şekilde test edilmelidir.)
- **Beklenen performans etkisi (tahmini):** `/menu` mobil LCP'nin `3860 ms` seviyesinden FCP yakınına (`~950–1500 ms` bandına) inerek `/menu` skorunu `88`'den `95+` seviyesine taşıması beklenir.
- **Görsel kalite riski:** Çok düşük (küçük önceden render edilmiş WebP/PNG tile aynı `0.038` opaklıktaki kâğıt dokusunu birebir korur).
- **iOS Safari uyumluluk riski:** Çok düşük (statik raster tile SVG `<feTurbulence>`'dan daha hızlı ve kararlıdır).
- **Android uyumluluk riski:** Çok düşük (GPU raster yükü azalır).
- **Uygulama zorluğu:** Kolay.

#### Öneri D4: `/menu` ve Ortak Layout'tan `Motion` Bağımlılığını İzole Etmek (`MotionProvider`, `MobileNav`, `SignatureLine`)
- **Tespit edilen problem:** Hiçbir Motion animasyonu kullanmayan `/menu` sayfası `RootLayout`'taki `MotionProvider`, `Header`'daki `MobileNav` ve `SignatureLine`'daki statik `motion/react` importları yüzünden `182 KB` ham (`63,2 KB` transfer) `motion` paketini indirmekte ve `47,3 KB` (%75) ölü kod taşımaktadır.
- **Destekleyen ölçüm/trace verisi:** `/menu` Lighthouse `unused-javascript`: `1mtsfg9c8tk8l.js: 47.3 / 63.2 KB (75%)`; `menu.html` `<head>` içinde `<script src="/_next/static/chunks/1mtsfg9c8tk8l.js" async="">`.
- **İlgili dosya ve satır:** [layout.tsx:5,57](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/app/layout.tsx#L5-L57), [MotionProvider.tsx:4,13-15](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/ui/MotionProvider.tsx#L4-L15), [MobileNav.tsx:6,169-180](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/layout/MobileNav.tsx#L6-L180), [SignatureLine.tsx:4-9](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/signature/SignatureLine.tsx#L4-L9), [DigitalMenuClient.tsx:123](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/menu/DigitalMenuClient.tsx#L123).
- **Önerilen değişiklik:**
  1. `MotionProvider`'ı yalnızca ana sayfa (`src/app/page.tsx`) içine taşımak.
  2. `SignatureLine`'ı statik/hover modları (`StaticSignatureLine` — `motion/react` import etmeyen Server Component!) ve scroll/reveal modları olarak ikiye ayırmak; `Header`, `Footer`, `DigitalMenuClient` ve `MaveraImageAccordion` içinde yalnızca `StaticSignatureLine` kullanmak.
  3. `MobileNav.tsx` açılış/kapanış geçişini `AnimatePresence + motion.div` yerine CSS `@keyframes` / `transition` ile (veya dinamik import ile tıklanınca yükleyerek) yapmak.
- **Beklenen performans etkisi (tahmini):** `/menu` JS aktarımı `~63 KB` azalır, script eval ve uzun görev süresi kısalır (`~150–300 ms` TBT/LCP kazanımı).
- **Görsel kalite riski:** Yok (görsel ve hover/drawer geçişleri CSS ile birebir korunur).
- **iOS Safari uyumluluk riski:** Yok.
- **Android uyumluluk riski:** Yok.
- **Uygulama zorluğu:** Orta (temiz bileşen ayrımı gerektirir).

#### Öneri D5: `MAVERA_M_SIGNATURE_PATH` SVG Tekrarını Tek Paylaşılan `<symbol>` + `<use>` Yapısına Çekmek
- **Tespit edilen problem:** `18,9 KB`'lık kaynak dosya içindeki karmaşık M vektör yolu `index.html` içine **25 kez (`319 KB` HTML)**, `menu.html` içine **12 kez (`163,8 KB` HTML)** inline `<path d="...">` olarak basılmaktadır.
- **Destekleyen ölçüm/trace verisi:** `.next/server/app/index.html` (`319.006 B`, `M_PATH_COUNT: 25`), `.next/server/app/menu.html` (`163.279 B`, `M_PATH_COUNT: 12`).
- **İlgili dosya ve satır:** [mavera-m-vector.ts:7](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/signature/mavera-m-vector.ts#L7), [SignatureLine.tsx:66-82,132-167](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/signature/SignatureLine.tsx#L66-L167), [Footer.tsx:27-40](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/layout/Footer.tsx#L27-L40), [HeroSection.tsx:191-247](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L191-L247).
- **Önerilen değişiklik:** Global layoutta gizli tek `<svg className="hidden"><symbol id="mavera-m-mark" viewBox="0 0 1080 796"><path ... /></symbol></svg>` tanımlayıp tüm `SignatureLine` ve `Footer` filigranlarında `<use href="#mavera-m-mark" />` (veya tek statik SVG dosyası + CSS `mask-image`) kullanmak.
- **Beklenen performans etkisi (tahmini):** Ham HTML boyutu `~100–200 KB`, DOM düğüm karmaşıklığı ve hidrasyon/parse süresi düşer.
- **Görsel kalite riski:** Yok.
- **iOS Safari uyumluluk riski:** Düşük (Safari `clip-path` + `<use href="#...">` kombinasyonunda lokal `#id` referansları iyi test edilmelidir; alternatif olarak CSS `mask-image: url(/images/mavera-m.svg)` veya inline tek path test edilebilir).
- **Android uyumluluk riski:** Yok.
- **Uygulama zorluğu:** Kolay.

#### Öneri D6: `Fraunces` ve `Plus Jakarta Sans` Font Preload Yükünü Azaltmak (`206,8 KB` → `~100–130 KB`)
- **Tespit edilen problem:** 6 ayrı `.woff2` dosyası (`206,8 KB`) tüm sayfalarda `High` öncelikle preload edilerek CSS, poster görseli ve JS hidrasyonuyla ağ yarışı yapmaktadır (`/menu` transferinin %42'si).
- **Destekleyen ölçüm/trace verisi:** Lighthouse `network-requests` (6 font `206.8 KB`, `Priority: High`); HTTP `link` header.
- **İlgili dosya ve satır:** [layout.tsx:9-22](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/app/layout.tsx#L9-L22).
- **Önerilen değişiklik:** Gerçekten kullanılmayan ağırlıkları (`Fraunces 800` veya normal/italic içinde yalnızca kullanılmayan varyantları — örneğin sadece `500, 600, 700` ve kullanılan stilleri) daraltmak; gerekirse yalnızca birincil gövde ve başlık ağırlıklarının preload edilmesini sağlamak (`preload: true` vs ikincil varyantlar). *(Not: Türkçe karakterler için `latin-ext` mutlaka korunmalıdır.)*
- **Beklenen performans etkisi (tahmini):** Slow 4G üzerinde ilk 1–2 saniyedeki bant genişliği çekişmesi `~40–80 KB` azalır.
- **Görsel kalite riski:** Düşük (yalnızca gerçekten kullanılmayan ağırlık kaldırılırsa sıfır fark; `font-weight: 800` kullanılmıyorsa `700`'e sentezlenmez bile).
- **iOS Safari uyumluluk riski:** Yok.
- **Android uyumluluk riski:** Yok.
- **Uygulama zorluğu:** Kolay (hangi weight/style sınıflarının kullanıldığını `src/` içinde doğruladıktan sonra).

#### Öneri D7: `BrandIntroSection` `mavera-interior.webp` `sizes` Ayarı
- **Tespit edilen problem:** `mavera-interior.webp` mobilde `378×473` gösterilirken `sizes="(max-width: 640px) 92vw..."` nedeniyle `w=750` (`80.3 KB`) indirilmektedir.
- **Destekleyen ölçüm/trace verisi:** Lighthouse `image-delivery-insight`: `17,6 KiB` gereksiz indirme (`750×937` vs `663×828`).
- **İlgili dosya ve satır:** [BrandIntroSection.tsx:130](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/BrandIntroSection.tsx#L130).
- **Önerilen değişiklik:** `sizes` değerini gerçek görüntüleme genişliğine göre sıkılaştırmak (`(max-width: 640px) 378px, (max-width: 1024px) 440px, 500px`).
- **Beklenen performans etkisi (tahmini):** Vitrin altına kaydırıldığında `~17 KB` daha hafif görsel iner.
- **Görsel kalite riski:** Yok.
- **iOS / Android riski:** Yok.
- **Uygulama zorluğu:** Çok kolay.

---

### 5.2. ORTA RİSKLİ ÖNERİLER (Dikkatli iOS/Android & Lighthouse Doğrulaması Gerektirir)

#### Öneri O1: Hero `<video>` LCP Devrini Önlemek (Poster `<img>` Öncelikli Tutma + `opacity-[0.004]` LCP İzolasyonu)
- **Tespit edilen problem:** `<video>` öğesi `h-full w-full opacity-[0.004]` yapıldığı ve poster `<img>` ilk kare çizildiğinde DOM'dan kaldırıldığı (`!hasDrawnFrame`) için Chromium LCP'yi `<video>` (`3.49 MB`) üzerine geçirmekte ve LCP'yi `1965 ms`'den `4131 ms`'ye sıçratmaktadır.
- **Destekleyen ölçüm/trace verisi:** `2c-after` mobil & masaüstü medyan JSON'ları: `lcp-breakdown-insight` node = `<video class="... h-full w-full ... opacity-[0.004]">`, mobil LCP `4131–4134 ms` (Koşu 2'de `<img>` kaldığında `1965 ms`), masaüstü LCP `837–877 ms` (Koşu 2'de `<img>` kaldığında `458 ms`).
- **İlgili dosya ve satır:** [HeroSection.tsx:1145-1197](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L1145-L1197).
- **Önerilen değişiklik:**
  1. **Poster `<img>` öğesini DOM'dan kaldırmak yerine** (`!hasDrawnFrame` ile unmount etmek yerine), `<canvas>` üzerine `opacity-100` geldiğinde poster `<img>`'i `opacity-0` (veya `<canvas>` arkasında `z-0` konumunda sabit) bırakmak — böylece ilk LCP adayı DOM'dan silinip geçersizleştirilmez!
  2. `<video>` öğesini fiziksel iOS/Android'de askıya almayacak **en küçük güvenli boyutta veya `aria-hidden` / `visibility` etkilemeden posterden küçük alanda** (ör. `w-[280px] h-[240px]` vs posterden daha küçük boyutta, ya da `transform: scale(...)` ile) tutmak — **ancak bu madde mutlaka fiziksel iPhone Safari + Android Chrome üzerinde video donma testiyle doğrulanmalıdır**. (Ayrıca `opacity: 0` iOS'ta riskli olduğu için `opacity-[0.004]` korunmalı, yalnızca LCP alan rekabeti çözülmelidir.)
- **Beklenen performans etkisi (tahmini):** LCP öğesi yeniden kalıcı olarak `15.5 KB` `burger-stage-new-poster.webp` olur; mobilde `4131 ms → ~1965 ms` (diğer iyileştirmelerle `~1400–1700 ms`), masaüstünde `837 ms → ~460 ms` düşüşü beklenir.
- **Görsel kalite riski:** Yok (`<canvas>` her zaman posterin üstünde `z-10` olarak görünür).
- **iOS Safari uyumluluk riski:** **Orta** — Eğer `<video>` boyutu küçültülürse iOS Safari düşük güç modunda veya agresif bellek yönetiminde videoyu duraklatabilir; buna karşın ilk adımda **yalnızca poster `<img>`'i unmount etmek yerine CSS ile gizlemek** sıfır iOS riski taşır ve test edilmelidir.
- **Android uyumluluk riski:** Düşük–Orta (boyut değiştirilirse Chrome Android görünürlük eşiği kontrol edilmeli).
- **Uygulama zorluğu:** Orta.

#### Öneri O2: Hero `drawCanvasFrame` Hızını 30 fps Video Kareleriyle Sınırlamak (`requestVideoFrameCallback` + Doğru Kare Koruması)
- **Tespit edilen problem:** Video `30 fps` olmasına rağmen `HeroSection` 60 Hz `rAF` çalıştırmakta ve `video.currentTime` interpolasyonu yüzünden `gl.texImage2D` + 5-tap GLSL shader'ını **saniyede 60 kez** (2× gereksiz) yürütmektedir.
- **Destekleyen ölçüm/trace verisi:** `heroLifecycle.playing3s`: 3 saniyede **`181` `texImage2D` çağrısı (`60,3/sn`)**, **`362` `rAF` çağrısı**, GPU süreç süresi `3619 ms` (`home-m-1..5` GPU görevleri `8543–10215 ms`).
- **İlgili dosya ve satır:** [HeroSection.tsx:431-464](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L431-L464) ve [HeroSection.tsx:493-551](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L493-L551).
- **Önerilen değişiklik:**
  1. Aşama 1'deki gibi destekleyen tarayıcılarda `video.requestVideoFrameCallback` kullanmak (böylece yalnızca **gerçek yeni video karesi** decode edildiğinde `texImage2D` çalışır), `rVFC` olmayan eski iOS Safari sürümleri için `rAF` fallback'inde `~32 ms` (veya `Math.floor(ct * 30)` kare indeksi) eşiğiyle gereksiz ara upload'ları atlamak.
  2. Stall watchdog (`2500 ms` / `4800 ms`) çalışmaya devam etmesi için hafif bir periyodik kontrol (`setInterval` veya `rAF` içinde hafif watchdog) veya `rVFC` + `stalled`/`waiting` timeout koruması ile birlikte tutmak! *(Dikkat: `rVFC` donmuş videoda çağrılmayacağı için stall watchdog `rAF` veya `setTimeout` tabanlı ayrı korunmalıdır!)*
- **Beklenen performans etkisi (tahmini):** GPU `texImage2D` aktarımı ve WebGL shader maliyeti yarı yarıya (**%50**) azalır; mobilde oynatma sırasındaki uzun görevler ve batarya/ısınma yükü belirgin biçimde düşer.
- **Görsel kalite riski:** Yok (kaynak video zaten 30 fps olduğu için görsel olarak birebir aynı kareler çizilir).
- **iOS Safari uyumluluk riski:** Orta — iOS Safari 15.4+ `requestVideoFrameCallback` destekler ancak `seeked` / döngü yeniden başlatmada (`video.currentTime = 0.001`) `rVFC`'nin tetiklenmeme ihtimaline karşı fallback `rAF` + watchdog `setTimeout` birlikte test edilmelidir.
- **Android uyumluluk riski:** Düşük (`rVFC` Android Chrome'da olgundur).
- **Uygulama zorluğu:** Orta.

#### Öneri O3: Hero M İmzası `<clipPath>` Animasyonunu GPU Kompozitör Dostu Yapmak
- **Tespit edilen problem:** `HeroSignatureBackdrop` (`HeroSection.tsx:222-227`) ve `SignatureLine` (`SignatureLine.tsx:54-62`) SVG `<clipPath>` içinde `motion` ile `x` ötelemesi yaptığı için her karede tarayıcı `UpdateLayoutTree + Layout + PrePaint + Paint + Layerize` çalıştırmaktadır.
- **Destekleyen ölçüm/trace verisi:** `trace-hero-clean.json` (3 sn oynatma): **`173` kez `Layerize` (`624.2 ms`), `Paint` (`415.7 ms`), `Layout` (`284.3 ms`), `Commit` (`226.2 ms`), `UpdateLayoutTree` (`186.7 ms`), `PrePaint` (`158.7 ms`) = toplam `1895.8 ms` ana iş parçacığı render yükü**! Ayrıca Lighthouse'ta `1mtsfg9c8tk8l.js` (`Motion`) `2131 ms` bootup/eval yükü.
- **İlgili dosya ve satır:** [HeroSection.tsx:205-250, 954-966](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L205-L250) ve [SignatureLine.tsx:41-85](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/signature/SignatureLine.tsx#L41-L85).
- **Önerilen değişiklik:** `<clipPath>` içindeki SVG path koordinatını/transformunu her karede değiştirmek yerine, iki katmanlı HTML/SVG kapsayıcısı üzerinde **GPU kompozit `clip-path: inset(...)` veya `transform: translateX(...)` maskesi** kullanmak ve/veya `videoProgress`'i `useSpring` olmadan doğrudan video `timeupdate` / `30 fps` kare senkronuyla (veya CSS/Web Animations API ile) sürmek.
- **Beklenen performans etkisi (tahmini):** Oynatma sırasında kare başına `~11 ms` olan main-thread Layout/Layerize/Paint yükünün büyük kısmını GPU kompozitörüne taşır; ana iş parçacığı TBT ve kare düşüş riskini ciddi ölçüde azaltır.
- **Görsel kalite riski:** Düşük (eğer organik kıvrımlı kenar yerine düz dikdörtgen `inset` kullanılırsa M dolum kenarındaki hafif eğri yumuşar; kıvrım korunmak istenirse ayrı `transform: translateX` uygulanan maske katmanı kullanılabilir).
- **iOS Safari uyumluluk riski:** Orta (`-webkit-mask-image` + `mix-blend-mode: screen` kombinasyonu Safari'de test edilmelidir).
- **Android uyumluluk riski:** Düşük.
- **Uygulama zorluğu:** Orta.

#### Öneri O4: `HeroSection` WebGL İlk Kare ve Video Başlatma Zamanlamasını İlk Boyamadan Sonraya Ertelemek
- **Tespit edilen problem:** `HeroSection.tsx:836-856` ilk mount hidrasyonu sırasında senkron WebGL shader derlemesi (`R`) ve hemen `video.load()` başlatmaktadır; bu esnada sayfa henüz ilk boyama/font/CSS aşamasındayken `3,49 MB` video ağ kuyruğunu ve `50+ ms` GPU/CPU init'i tetiklemektedir.
- **Destekleyen ölçüm/trace verisi:** Lighthouse `2c-after` `bootup`: `3e9l0jni9rfcv.js` **`3064.4 ms`** (4× CPU); `videoReq` `startMs: 61.2 ms` (CSS/poster ile aynı anda indirmeye başlıyor), oysa video zaten `INITIAL_DELAY_MS = 1000 ms` bekliyor.
- **İlgili dosya ve satır:** [HeroSection.tsx:821-856, 1162](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L821-L856).
- **Önerilen değişiklik:**
  1. `<video preload="metadata">` kullanıp ilk poster boyaması (`requestAnimationFrame` sonrası veya `150–250 ms` idle/load sonrası) tamamlandığında `video.preload = "auto"` + `video.load()` tetiklemek (veya WebGL shader derlemesini ilk boyama sonrasına bir `requestAnimationFrame` ertelemek).
  2. *Dikkat:* Eğer iOS Safari'de kullanıcı etkileşimi olmadan `preload="metadata"` -> `play()` akışı gecikirse `INITIAL_DELAY_MS` uzayabilir; bu nedenle yalnızca kısa (`first-paint` sonrası `1 frame` / `~100 ms`) erteleme yapılmalıdır.
- **Beklenen performans etkisi (tahmini):** Poster `<img>` ve kritik CSS ağda videodan önce öncelik alır; hidrasyon long task bölünerek TBT azalır.
- **Görsel kalite riski:** Yok (ilk 1 saniyede zaten şeffaf `posterImage` görünmektedir).
- **iOS Safari uyumluluk riski:** Orta (iOS Safari `preload="metadata"` değişiminde `canplay` gecikmesi test edilmeli).
- **Android uyumluluk riski:** Düşük.
- **Uygulama zorluğu:** Orta.

#### Öneri O5: `/menu` Kategori Filtreleme ve `SpiceMeter` SVG Maliyetini Optimize Etmek
- **Tespit edilen problem:** `/menu` kategori filtresine tıklandığında 4× CPU'da 2 uzun görev (`95 ms` + `119.4 ms`, `TBT: 114.4 ms`, `Paint: 201.5 ms`) oluşmaktadır.
- **Destekleyen ölçüm/trace verisi:** `menuFilter` trace'i (`trace_deep_analysis.json:3472-3662`).
- **İlgili dosya ve satır:** [DigitalMenuClient.tsx:29-57, 83-91, 273-365](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/menu/DigitalMenuClient.tsx#L29-L91).
- **Önerilen değişiklik:** Öneri D3 (`.bg-paper-grain` sadeleştirmesi) + `SpiceMeter` için 5 ayrı inline `<svg>` yerine tek paylaşılan `<symbol>` veya hafif CSS/tek SVG kullanmak; büyük listeyi filtrelerken `content-visibility: auto` (kategori bölümlerine `contain-intrinsic-size` ile) değerlendirmek.
- **Beklenen performans etkisi (tahmini):** İlk DOM/SVG düğüm sayısı ~50+ azalır; kategori geçişi `INP < 100 ms` seviyesine iner.
- **Görsel kalite riski:** Yok.
- **iOS / Android uyumluluk riski:** Düşük (`content-visibility: auto` Safari 18+ destekler, eski iOS'ta zararsız yoksayılır).
- **Uygulama zorluğu:** Kolay–Orta.

---

### 5.3. YÜKSEK RİSKLİ ÖNERİLER (Mevcut Çalışan Animasyonu / Kaliteyi Etkileyebileceği İçin Ayrı Tutulmuştur)

> **Uyarı:** Görev sınırı ve "Korunacak Sistemler" gereği mevcut video çözünürlüğü (`960×1600`), FPS (`30 fps`), bitrate (`3145 kbps`), shader kalitesi, 30 sn döngü ve mobilde çalışan WebGL hero animasyonu korunacaktır. Aşağıdaki maddeler yalnızca gelecekte daha agresif optimizasyon gerekirse ayrı bir onay ve tam fiziksel cihaz testiyle değerlendirilmesi gereken yüksek riskli seçeneklerdir:

#### Öneri Y1: Hero Video Dosyasını Mobil İçin Ayrı Hafif Varyant veya Daha Yüksek Sıkıştırma (AV1/HEVC/H.264 2-Pass) İle Sunmak
- **Tespit edilen problem:** `mavera-burger-new-alpha-stage-Enes.mp4` tek başına `3494.3 KB` (`3,41 MiB`, `3145 kbps`) olup ana sayfa ağ aktarımının **%85,5'ini** oluşturur.
- **Destekleyen ölçüm/trace verisi:** Lighthouse `resource-summary`: `Media: 3.578.163 B` / Toplam `4.186.149 B`.
- **İlgili dosya ve satır:** [burger-stages.ts:16](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/data/burger-stages.ts#L16) ve `public/videos/mavera-burger-new-alpha-stage-Enes.mp4`.
- **Önerilen değişiklik:** Orijinal videonun kalitesini bozmadan iki aşamalı adaptasyon (ör. yalnızca düşük kaliteli sıkıştırma yerine modern codec veya cihaz ekranına göre optimize encode), ancak bu doğrudan **görsel kalite/alfa kenarı/şeffaflık kalitesini değiştirme riski** taşır.
- **Beklenen performans etkisi (tahmini):** Ağ aktarımı `~4088 KB` → `~1800–2200 KB` düşebilir.
- **Görsel kalite riski:** **Yüksek** — Alfa maskesi YUV420p sıkıştırmaya çok hassastır; patates/soğan/buhar kenarlarında `#304536` yeşil hale veya bloklanma oluşabilir.
- **iOS Safari uyumluluk riski:** **Yüksek** (HEVC alpha vs H.264 shader ayrımı veya iki farklı kaynak bakımı gerekir).
- **Android uyumluluk riski:** Orta–Yüksek.
- **Uygulama zorluğu:** Yüksek.

#### Öneri Y2: Mobilde `4× CPU` Altında İlk Açılışta Statik Poster + Tıklamayla veya Gecikmeli WebGL Başlatma
- **Tespit edilen problem:** İlk 5 saniyedeki JS/WebGL/video başlatma çalışması Lighthouse TBT'sini yükseltmektedir.
- **Destekleyen ölçüm/trace verisi:** Lighthouse `home-mobile` TBT `286–561 ms`, trace `gpuTaskTotalMs` `9113 ms`.
- **İlgili dosya ve satır:** [HeroSection.tsx:707-729, 821-915](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L707-L915).
- **Önerilen değişiklik:** İlk 2–3 saniye WebGL'i geciktirmek veya düşük uç cihazlarda statik fallback'e düşmek.
- **Görsel kalite / Ürün riski:** **Yüksek** — Mevcut otomatik 1 sn sonra başlayan sinematik hero deneyimini ve kullanıcı onaylı mobil animasyon davranışını değiştirir; **önerilmemektedir**.

---

## 6. KORUNACAK SİSTEMLER KONTROL LİSTESİ

Sonraki uygulama aşamasında (Aşama 3+) aşağıdaki sistemlerin %100 korunacağı garanti edilmelidir:
- [x] Mobilde (fiziksel iPhone & Android) çalışan hero animasyonu (`opacity-[0.004]`, `muted`, `playsInline`)
- [x] Orijinal video çözünürlüğü (`960×1600`), FPS (`30 fps`), bitrate (`3145 kbps`) ve fragment shader kalitesi
- [x] M imzası sol-sağ senkronizasyonu ve 30 saniyelik bekleme döngüsü (`HOLD_DURATION_MS = 30000`)
- [x] Animasyon fallback ve stall watchdog (`2500 ms` / `4800 ms`)
- [x] Mutfaktan Seçkiler Accordion (`14` panel, dokunma/yatay kaydırma, `Kapat` butonu)
- [x] Aktif ürün görselleri ve tüm dijital menü tasarımı, 41 ürün, fiyatlar ve menü seçenekleri
- [x] Navbar, Mobil Menü drawer ve `Sipariş Hattı` sabit bileşeni
