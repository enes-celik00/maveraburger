# MAVERA BURGER — AŞAMA 2F: DİJİTAL MENÜ PERFORMANS OPTİMİZASYONU RAPORU

**Tarih:** 2026-12-10  
**Proje:** Mavera Burger (`Next.js 16.5.0`, `React 19.3.1`, `Turbopack`)  
**Kapsam:** Dijital menü (`/menu`) arka plan dokusu, kullanılmayan Motion JavaScript bağımlılıkları, statik SVG M imza tekrarı ve kategori filtreleme performansı optimizasyonu; ana sayfa hero animasyonu ve tüm ürün/fiyat/tasarım verilerinin eksiksiz korunması.

---

## 1. YEDEKLEME VE ARŞİV BÜTÜNLÜĞÜ

- **Oluşturulan Yedek:** `backups/mavera-pre-digital-menu-optimization-2026-12-10.zip`
- **Arşiv Doğrulaması (`System.IO.Compression.ZipFile::OpenRead` ile tüm girdi akışları okundu):**
  - Toplam girdi sayısı: `124`
  - Arşiv boyutu: `21.704.008` bayt (~`20.70 MB`)
  - Sıkıştırılmamış toplam veri: `23.631.746` bayt (~`22.54 MB`)
  - Arşiv bütünlüğü: **Başarılı** (tüm dosyalar okuma hatası olmadan doğrulandı).
- **Önceki Yedekler ve Git:** Önceki yedek dosyalarına ve manifestlere dokunulmadı; GitHub üzerinde işlem yapılmadı.

---

## 2. ÖLÇÜM METODOLOJİSİ VE ARAÇ KISITI

- Bağımsız `Lighthouse CLI 13.7.0` bu ortamda mevcut olmadığı için tüm ölçümler Aşama 2E ile uyumlu biçimde **`HeadlessChrome/158.0.8127.110`** üzerinde **CDP (`Tracing`, `Network`, `Profiler.takePreciseCoverage`, `PerformanceObserver`, `Emulation`)** düzeneğiyle yürütülmüştür:
  - **Mobil profili:** `412×915` (DPR `2`), `4× CPU` yavaşlatma, `Slow 4G` ağ kısıtlaması (`150 ms` RTT, `1.6 Mbps` indirme, `750 Kbps` yükleme), senaryo başına **5 soğuk koşu**.
  - **Masaüstü profili:** `1440×900` (DPR `1`), `1× CPU`, `10240 kbps` / `40 ms RTT`, senaryo başına **3 soğuk koşu**.
  - **Kategori filtreleme testi:** `4× CPU` altında `/menu` üzerinde `"Hamburger"` ve ardından `"Tümü"` geçişleri (`5` tekrar).
- **Metodoloji Beyanı:** Bu rapordaki CDP ölçümleri **Lighthouse puanı olarak sunulmamıştır**; öncesi/sonrası kıyaslaması birebir aynı Chrome 158 + CDP ölçüm düzeneği üzerinden yapılmıştır.
- **Ham Veri Dosyaları:**
  - [measurements-final.json](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2f-digital-menu-optimization/measurements-final.json)
  - [measurements-comparison.json](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2f-digital-menu-optimization/measurements-comparison.json)
  - [e2e-verification.json](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2f-digital-menu-optimization/e2e-verification.json)

---

## 3. BAĞIMSIZ OLARAK UYGULANAN OPTİMİZASYONLAR

### 3.1. `.bg-paper-grain` Kâğıt Dokusunun SVG `<feTurbulence>` Maliyetinden Arındırılması
- **Sorun:** `src/app/globals.css` içindeki `.bg-paper-grain` sınıfı her yeniden boyamada Skia üzerinde procedural Perlin gürültüsü (`<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/>`, `opacity="0.038"`) hesaplıyordu. Ayrıca `DigitalMenuClient.tsx` içinde iç içe iki krem katman (`satır 94` ve `satır 140`) gereksiz yere aynı dokuyu üst üste boyuyordu.
- **Çözüm:**
  1. Mevcut SVG `<feTurbulence>` dokusu doğrudan Chrome üzerinde `128×128` dikişsiz (`stitchTiles="stitch"`) şeffaf PNG olarak render edilip `4` renkli paletli PNG'ye (`3.968` bayt ham / `5.314` karakter `data:image/png;base64,...`) sıkıştırıldı; `globals.css` içindeki `.bg-paper-grain` sınıfı bu pre-rendered raster karoya geçirildi.
  2. `DigitalMenuClient.tsx` bilgi bandı kapsayıcısındaki (`satır 140`) yinelenen `bg-mavera-cream bg-paper-grain` sınıfları kaldırılarak dış kök kapsayıcının (`satır 94`) dokusunun tek katman olarak görünmesi sağlandı.
- **Ölçülen Etki (tek başına):**
  - Mobil `/menu` TBT medyanı `410.2 ms` → **`260.2 ms`** (`-150.0 ms`), en uzun görev `282.5 ms` → `194.2 ms`.
  - Masaüstü `/menu` FCP/LCP medyanı `402.7 / 404 ms` → **`360.5 / 364 ms`**, LCP öğesi `DIV` → **`H1`** (`Mavera Menüsü`).
  - Kategori filtreleme boyama (`Paint`) süresi `172.4–181.7 ms` → `131.3–153.5 ms`.
  - Görsel piksel farkı (`sharp` karşılaştırması): Masaüstü ort. kanal farkı `0.509 / 255`, mobil `0.529 / 255` (insan gözüyle ayırt edilemez düzeyde).

### 3.2. Kullanılmayan `Motion` Bağımlılıklarının ve Arka Plan Ana Sayfa Ön-Getirmesinin `/menu` Rotasından İzolasyonu
- **Sorun:** `/menu` sayfasında hiçbir Motion animasyonu olmamasına rağmen `RootLayout` (`MotionProvider`), `MobileNav` (`AnimatePresence`, `motion.div`, `useReducedMotion`), `SignatureLine` (`motion/react` + barrel `index.ts`) nedeniyle `/menu` açılış HTML'inde `motion` yığını (`1mtsfg9c8tk8l.js`, `177.8 KB` ham / `77.7%` kullanılmayan kod) indiriliyordu. Ayrıca `/menu` görünüm alanındaki `<Link href="/">` bağlantıları Next.js otomatik viewport ön-getirmesiyle ana sayfanın `HeroSection + Motion` paketini (`184.4 KB` ham) arka planda indirip ayrıştırıyordu.
- **Çözüm:**
  1. `MotionProvider` `src/app/layout.tsx` dosyasından `src/app/page.tsx` (`HomePage`) içine taşındı.
  2. `motion/react` içermeyen `SignatureLineStatic` (`src/components/signature/SignatureLineStatic.tsx`) oluşturuldu; `SignatureLine.tsx` statik ve hover modlarında ortak bileşeni yeniden kullanacak şekilde sadeleştirildi.
  3. Turbopack'in `"use client"` barrel yeniden dışa aktarımını (`src/components/signature/index.ts`) `/menu` yığınına çekmesini önlemek için `Header.tsx`, `Footer.tsx`, `MobileNav.tsx`, `DigitalMenuClient.tsx` ve `MaveraImageAccordion.tsx` doğrudan `@/components/signature/SignatureLineStatic` importuna geçirildi.
  4. `MobileNav.tsx` açılış/kapanışındaki `240 ms` `opacity + translateY` geçişi, scroll kilidi, `Escape` kapatma, odak geri yükleme ve `prefers-reduced-motion` kontrolü korunarak saf CSS transition (`duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)]`) yapısına geçirildi.
  5. `DigitalMenuClient.tsx`, `Logo.tsx`, `Header.tsx` (`/menu` rotasındayken) ve `Footer.tsx` üzerindeki `/` ve `/#...` bağlantılarına `prefetch={false}` eklenerek QR menü ziyaretçilerinin `/menu` açılışında ana sayfa `HeroSection + Motion` yığınını arka planda indirmesi önlendi (tıklama ile dönüş işlevi korundu).
- **Ölçülen Etki:**
  - `/menu` JS transfer boyutu `236.4 KB` (`11` istek) → **`161.4–161.6 KB`** (`8` istek, **`-74.8 KB` / `-%31.6`**).
  - `/menu` ham JS kapsamı (`Profiler`): `752.1 KB` → **`519.1 KB`** (`-233.0 KB`), kullanılmayan ham JS: `502.2 KB` → **`293.9 KB`** (`-208.3 KB`).
  - Toplam ağ aktarımı: `485.3 KB` (`24` istek) → **`409.8 KB`** (`19` istek, **`-75.5 KB`**).
  - Mobil uzun görev sayısı medyanı: `4` → **`2`**.

### 3.3. Statik SVG M İmza Vektörlerinin `<symbol>` + `<use>` İle Yeniden Kullanımı
- **Sorun:** `MAVERA_M_SIGNATURE_PATH` (`~8.5 KB` vektör dizesi) dijital menü HTML çıktısında `12` kez tekrarlanıyordu (`menu.html`: `163.878` bayt).
- **Çözüm:**
  1. `src/components/signature/SignatureSprite.tsx` oluşturularak `RootLayout` gövdesinin başına tek bir `<symbol id="mavera-m-signature-symbol" viewBox="0 0 1080 796">` tanımı eklendi.
  2. Safari/WebKit'in `display: none` içindeki `<symbol>` tanımlarını çözememe riskine karşı `width="0" height="0" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden", pointerEvents: "none" }}` tekniği kullanıldı.
  3. `SignatureLineStatic.tsx` ve `Footer.tsx` filigranı `<use href="#mavera-m-signature-symbol" width={1080} height={796} />` yapısına geçirildi.
  4. `HeroSection.tsx` ve `SignatureLine.tsx` içindeki animasyonlu `scroll` / `reveal` modları ile `<clipPath>` hesaplamalarına hiç dokunulmadı.
- **Ölçülen Etki:**
  - `menu.html` ham boyutu `163.878` bayt → **`105.888` bayt** (`-57.990` bayt / `-%35.4`), gzip boyutu `20.715` → **`18.314` bayt**, `M1079.5 758` tekrarı `12` → **`2`** (DOM'da `1` kez + RSC serileştirmede `1` kez).
  - `index.html` ham boyutu `319.474` bayt → **`244.265` bayt** (`-75.209` bayt), tekrar sayısı `25` → **`12`**.
  - Hydration ve konsol hatası: `0`.

### 3.4. Kategori Filtreleme ve `SpiceMeter` Performans İyileştirmesi
- **Sorun:** `DigitalMenuClient.tsx` her renderda `MENU_ITEMS.filter(...)` ve `categoryCounts` çalıştırıyor, `SpiceMeter` acılı her ürün için `5` ayrı `<svg>` DOM kökü üretiyor ve `handleSelectCategory` tıklama anında senkron `getBoundingClientRect()` çağırıyordu.
- **Çözüm:**
  1. `ITEMS_BY_CATEGORY` haritası modül seviyesinde bir kez hesaplanacak şekilde taşındı.
  2. `MenuCategorySection` ve `SpiceMeter` `React.memo` ile sarıldı; `SpiceMeter` `5` ayrı `<svg>` yerine tek bir `<svg viewBox="0 0 90.667 18.667" className="h-3.5 w-[4.25rem]">` içinde konumlandırılmış 5 `<path>` yapısına indirildi.
  3. `handleSelectCategory` içindeki `getBoundingClientRect()` + `scrollIntoView({ behavior: "smooth" })` çağrısı `window.requestAnimationFrame(...)` içine alındı.
- **Ölçülen Etki (5 koşu, `4× CPU`):**
  - `"Hamburger"` filtresine geçiş: `45.0 / 50.3 / 61.4 ms` → **`29.5 / 35.5 / 52.7 ms`** (`-%29.4` medyan).
  - `"Tümü"` görünümüne dönüş: `64.8 / 71.2 / 99.3 ms` → **`39.4 / 52.4 / 62.0 ms`** (`-%26.4` medyan).
  - Boyama (`Paint`) medyanı: `178.0 ms` → **`129.3 ms`** (`-%27.4`), `Layout` medyanı `14.6 ms` → **`8.8 ms`**.
  - Kategori filtreleme sırasında uzun görev (`>50 ms`) sayısı: Baseline'da `1` adet (`65.0 ms`), Final'de **`0` adet** (`5/5` koşuda sıfır uzun görev).

---

## 4. GERİ ALINAN DEĞİŞİKLİKLER VE UYGULANMAYAN ÖNERİLER

### Geri Alınan Değişiklikler
1. **Harici `/images/paper-grain.png` Statik Dosyası Denemesi (`exp-grain-png-file.json`):**
   - **Gerekçe:** Render-blocking CSS boyutunu `13.1 KB`'da tutsa da ek HTTP isteği (`24 -> 25`) yarattığı için mobil `/menu` LCP medyanını `1576 ms`'den **`1800 ms`** seviyesine (`+224 ms` gerileme) taşıdı; bu nedenle geri alındı ve tek parça inline `128×128` 4-renk paletli PNG tercih edildi.
2. **Kategori `<section>` Öğelerinde `content-visibility: auto` Denemesi (`exp-category-cv.json`):**
   - **Gerekçe:** Boyama süresini düşürmesine karşın `"Hamburger"` filtreleme medyanını `37.3 ms`'den `50.7 ms`'ye çıkardı (2 koşuda `65–66 ms`) ve `contain-intrinsic-size: auto 420px` nedeniyle kaydırma çubuğu yükseklik tahmini riski oluşturduğu için geri alındı.

### Uygulanmayan Alanlar (Güvenlik / Kapsam Kuralı Gereği)
- **Font Preload Ayarları (`src/app/layout.tsx`):** Aşama 2E'de doğrulandığı üzere `preload: false` değişikliği layout shift (`CLS > 0`) ürettiği için yeniden değiştirilmedi; 6 `.woff2` (`201.9 KB`) ve `CLS = 0` korundu.
- **`HeroSection.tsx` ve Ana Sayfa Animasyon Mimarisi:** Hiçbir değişiklik yapılmadı.
- **LCP Öğesini Yapay Gizleme:** Arka plan dokusu korunarak LCP'yi yapay düşürmeye yönelik gizleme hilesi uygulanmadı.
- **Çekirdek ReactDOM / Next Router JS:** `/menu` içinde kalan `293.9 KB` ham kullanılmayan JS ağırlıklı olarak ReactDOM (`224 KB` ham, `%65.8` kullanılmayan) ve Next App Router çekirdeğinden (`167.5 KB` ham, `%55.8` kullanılmayan) kaynaklanmakta olup framework çekirdeğine müdahale edilmedi.

---

## 5. DEĞİŞTİRİLEN VE EKLENEN DOSYALAR

| Durum | Dosya | Değişiklik Özeti |
|---|---|---|
| Değiştirildi | `src/app/globals.css` | `.bg-paper-grain` `feTurbulence` SVG yerine Chrome renderlı `128×128` 4-renk PNG karoya geçirildi. |
| Değiştirildi | `src/app/layout.tsx` | `<MotionProvider>` kaldırıldı; tekil `<SignatureSprite />` eklendi. |
| Değiştirildi | `src/app/page.tsx` | `<MotionProvider>` yalnızca ana sayfa (`HomePage`) içine alındı. |
| Eklendi | `src/components/signature/SignatureSprite.tsx` | Safari/Android uyumlu `0×0` konumlu tek `<symbol id="mavera-m-signature-symbol">` tanımı. |
| Eklendi | `src/components/signature/SignatureLineStatic.tsx` | `motion/react` bağımlılığı olmayan ve `<use href="#mavera-m-signature-symbol">` kullanan statik/hover imza bileşeni. |
| Değiştirildi | `src/components/signature/index.ts` | `SignatureLineStatic` dışa aktarıldı. |
| Değiştirildi | `src/components/signature/SignatureLine.tsx` | Statik/hover dalları `SignatureLineStatic` üzerinden paylaşıldı (`reveal`/`scroll` korundu). |
| Değiştirildi | `src/components/layout/Header.tsx` | `SignatureLineStatic` importu; `/menu` rotasında `/` linkleri için `prefetch={false}`. |
| Değiştirildi | `src/components/layout/MobileNav.tsx` | `motion/react` kaldırıldı, `240 ms` CSS geçişi ve `SignatureLineStatic` eklendi. |
| Değiştirildi | `src/components/layout/Footer.tsx` | `SignatureLineStatic`, `<use href="#mavera-m-signature-symbol">` filigranı ve `/` linklerinde `prefetch={false}`. |
| Değiştirildi | `src/components/ui/Logo.tsx` | `href === "/"` durumunda `prefetch={false}`. |
| Değiştirildi | `src/components/showcase/MaveraImageAccordion.tsx` | Doğrudan `SignatureLineStatic` importu. |
| Değiştirildi | `src/components/menu/DigitalMenuClient.tsx` | `SignatureLineStatic`, çift `.bg-paper-grain` sadeleştirmesi, `prefetch={false}`, `ITEMS_BY_CATEGORY`, `memo(MenuCategorySection)`, tek-SVG `memo(SpiceMeter)` ve `rAF` kaydırma ertelemesi. |

---

## 6. ÖNCESİ VE SONRASI PERFORMANS KARŞILAŞTIRMASI (`Chrome 158 + CDP`)

### 6.1. Dijital Menü (`/menu`) — Mobil (`n = 5`, `4× CPU`, `Slow 4G`)

| Metrik | Baseline (Min / Med / Maks) | Final (Min / Med / Maks) | Değişim (Medyan) |
|---|---|---|---|
| **FCP (ms)** | `1527.3` / **`1573.9`** / `2108.5` | `1527.3` / **`1652.1`** / `1853.6` | `+78.2 ms` *(bkz. not)* |
| **LCP (ms)** | `1528` / **`1576`** / `2112` | `1528` / **`1656`** / `1856` | `+80 ms` *(maks `-256 ms`)* |
| **TBT (ms)** | `398.7` / **`410.2`** / `581.9` | `224.9` / **`316.8`** / `412.3` | **`-93.4 ms`** (`-%22.8`) |
| **Uzun Görev Sayısı (>50 ms)** | `3` / **`4`** / `4` | `2` / **`2`** / `3` | **`-2` görev** (`-%50`) |
| **En Uzun Görev (ms)** | `261.0` / **`282.5`** / `336.3` | `168.8` / **`253.0`** / `333.2` | **`-29.5 ms`** |
| **CLS** | `0` / **`0`** / `0` | `0` / **`0`** / `0` | **`0`** (kayma yok) |
| **JS Transfer Boyutu (KB)** | **`236.4`** (`11` dosya) | **`161.6`** (`8` dosya) | **`-74.8 KB`** (`-%31.6`) |
| **Ham JS / Kullanılmayan JS (KB)** | `752.1` / **`502.2`** (`%66.8`) | `519.1` / **`293.9`** (`%56.6`) | **`-208.3 KB`** (`-%41.5`) |
| **HTML Boyutu (Ham / Transfer KB)** | `160.0 KB` (`163.9K B`) / `20.4 KB` | `103.4 KB` (`105.9K B`) / `19.2 KB` | **`-56.6 KB` ham** (`-%35.4`) |
| **CSS Transfer Boyutu (KB)** | **`13.2`** (`1` dosya) | **`17.8`** (`1` dosya) | `+4.6 KB` *(raster grain)* |
| **Toplam Ağ Aktarımı (KB)** | **`485.3`** | **`409.8`** | **`-75.5 KB`** (`-%15.6`) |
| **Ağ İstek Sayısı** | **`24`** | **`19`** | **`-5` istek** (`-%20.8`) |
| **LCP Öğesi** | `DIV` (`data:image/svg+xml`) | `DIV` (`data:image/png`) | Raster doku |

> *Not:* CSS dosya boyutunun `+4.6 KB` artması nedeniyle Slow 4G'de FCP/LCP medyanı `~78 ms` dalgalanma bandında kalırken, maksimum LCP (`2112 -> 1856 ms`), TBT (`-93.4 ms`), uzun görev sayısı (`4 -> 2`), JS transferi (`-74.8 KB`), kullanılmayan JS (`-208.3 KB`) ve toplam aktarım (`-75.5 KB`) belirgin şekilde iyileşmiştir.

### 6.2. Dijital Menü (`/menu`) — Masaüstü (`n = 3`, `1× CPU`, `10240 kbps / 40 ms`)

| Metrik | Baseline (Min / Med / Maks) | Final (Min / Med / Maks) | Değişim (Medyan) |
|---|---|---|---|
| **FCP (ms)** | `373.2` / **`402.7`** / `403.8` | `384.2` / **`393.7`** / `402.5` | **`-9.0 ms`** |
| **LCP (ms)** | `376` / **`404`** / `404` | `388` / **`396`** / `404` | **`-8 ms`** |
| **TBT (ms)** | `0` / **`0`** / `0` | `0` / **`0`** / `0.3` | `0 ms` |
| **CLS** | `0` | **`0`** | **`0`** |
| **LCP Öğesi** | `DIV` (`data:image/svg+xml`) | **`H1`** (`Mavera Menüsü`) | Metin LCP |
| **Toplam Aktarım / İstek** | `485.3 KB` / `24` | **`409.8 KB` / `19`** | **`-75.5 KB`, `-5` istek** |

### 6.3. Kategori Filtreleme Süresi (`/menu`, Mobil `4× CPU`)

| Metrik | Baseline (Min / Med / Maks, `n=3`) | Final (Min / Med / Maks, `n=5`) | Değişim (Medyan) |
|---|---|---|---|
| **`"Hamburger"` Filtresi (ms)** | `45.0` / **`50.3`** / `61.4` | `29.5` / **`35.5`** / `52.7` | **`-14.8 ms`** (`-%29.4`) |
| **`"Tümü"` Dönüşü (ms)** | `64.8` / **`71.2`** / `99.3` | `39.4` / **`52.4`** / `62.0` | **`-18.8 ms`** (`-%26.4`) |
| **`Paint` Toplamı (ms)** | `172.4` / **`178.0`** / `181.7` | `119.4` / **`129.3`** / `164.2` | **`-48.7 ms`** (`-%27.4`) |
| **`Layout` Toplamı (ms)** | `12.1` / **`14.6`** / `20.0` | `7.6` / **`8.8`** / `11.8` | **`-5.8 ms`** (`-%39.7`) |
| **Uzun Görevler (`>50 ms`)** | `1` adet (`65.0 ms`) | **`0` adet** (`5/5` koşuda) | **`0` uzun görev** |

### 6.4. Ana Sayfa (`/`) Regresyon Ölçümü ve Aşama 2E Mobil LCP Notu

| Senaryo | Baseline (Min / Med / Maks) | Final (Min / Med / Maks) | Değişim (Medyan) |
|---|---|---|---|
| **Mobil FCP (ms, `n=5`)** | `1638.6` / **`1823.1`** / `1954.9` | `1622.7` / **`1892.5`** / `2027.9` | `+69.4 ms` |
| **Mobil LCP (ms, `n=5`)** | `1952` / **`2200`** / `2388` | `1848` / **`2072`** / `2144` | **`-128 ms`** (`IMG` poster) |
| **Mobil TBT (ms, `n=5`)** | `184.2` / **`558.9`** / `654.9` | `267.3` / **`335.4`** / `434.5` | **`-223.5 ms`** |
| **Masaüstü FCP / LCP (ms, `n=3`)** | `421.7` / `424` | `408.0` / **`408`** | **`-16 ms`** |
| **CLS (Mobil & Masaüstü)** | `0` | **`0`** | **`0`** |

- **Aşama 2E (`2404 ms -> 2656 ms`) Ana Sayfa Mobil LCP Tekrarlanabilirlik Kontrolü:** Aşama 2E kodu hiç değiştirilmeden çalıştırılan ilk baseline setinde `2644 ms` (`2512–3156 ms`), ikinci baseline setinde `2200 ms` (`1952–2388 ms`) ve finalde `2072 ms` (`1848–2144 ms`) ölçüldü. Bu durum `2404 -> 2656 ms` farkının kalıcı bir kod gerilemesi değil, `4× CPU + Slow 4G` altındaki poster render zamanlaması ve JS hidrasyon yükünden doğan olağan koşu-arası varyans olduğunu doğrulamıştır.

---

## 7. GÖRSEL KALİTE VE TEKNİK DOĞRULAMA SONUÇLARI

### 7.1. Görsel Ekran Görüntüsü Karşılaştırması
Tüm ekran görüntüleri `reports/stage-2f-digital-menu-optimization/screenshots/` altında saklanmıştır ve görsel olarak incelenmiştir:
- `desktop-menu.png`, `desktop-menu-upgrades.png`, `mobile-menu.png`, `mobile-menu-list.png`, `desktop-footer.png`, `mobile-footer.png`, `mobile-drawer-open.png`, `mobile-order-widget.png`, `desktop-home.png`, `mobile-home.png`.
- Baseline ile piksel farkı: `desktop-menu.png` ort. fark `0.509 / 255` (`%0.055 > 3`), `mobile-menu.png` `0.529 / 255` (`%0.024 > 3`), `mobile-menu-list.png` `0.406 / 255` (`%0.003 > 3`), `desktop-menu-upgrades.png` `0.481 / 255` (`%0.024 > 3`). Arka plan kâğıt dokusu, bordo/krem/hardal renkleri, M imzaları ve acılık biberleri görsel olarak birebir korunmuştur.

### 7.2. Teknik ve İşlevsel Testler

| Kontrol | Sonuç |
|---|---|
| **`npx tsc --noEmit`** | **Geçti** (0 hata) |
| **`npm run lint`** | **Geçti** (0 hata/uyarı) |
| **`npm run build`** | **Geçti** (`/`, `/_not-found`, `/experimental-showcase`, `/menu`) |
| **Console / Hydration / Ağ Hataları** | **0 hata** (`desktop` ve `mobile`, `/` ve `/menu`) |
| **Ürün, Fiyat ve Yükseltme Verileri** | `41` ürün, `7` kategori (`10, 5, 3, 7, 3, 7, 6`), `+₺150` / `+₺260` ve servis notları eksiksiz korundu. |
| **Kategori Filtreleme Testi** | `Tümü (41)`, `Hamburger (10)`, `Tavuk Burger (5)`, `Tavuk Kase (3)`, `Atıştırmalık (7)`, `Ekstralar (3)`, `İçecek (7)`, `Sos (6)` hepsi doğrulandı. |
| **Navbar & Mobil Çekmece** | Açılış (`opacity: 1`, `overflow: hidden`), 4 link, `Escape` ile kapanış ve scroll kilidi açılması (`overflow: ""`), yatay taşma `false`. |
| **Sipariş Hattı (`OrderLineWidget`)** | Açılış/kapanış ve `wa.me/905386881135` + `tel:+905386881135` bağlantıları doğrulandı. |
| **Menü → Ana Sayfa Dönüş & Hero Regresyon** | `"Ana Sayfaya Dön"` ile `/` rotasına geçişte video (`readyState: 4`, `paused: false`, `0.806 -> 2.008 s`), canvas (`opacity: 1`), `Pause/Play`, M imzası `clipPath` ve akordiyon (`14` panel, `2.` panel açıldı) sorunsuz çalıştı. |
| **Footer SVG `<use>` Filigranı & Bağlantılar** | Filigran (`628×456 px`), beyaz logo (`complete: true, naturalWidth: 204`) ve tüm iletişim bağlantıları doğrulandı. |

### 7.3. SHA-256 Hash Karşılaştırması (Değiştirilmedi Doğrulaması)

| Dosya | Baseline SHA-256 | Final SHA-256 | Durum |
|---|---|---|---|
| `src/components/sections/HeroSection.tsx` | `E29ADF2FCA3A6A7D3D40B9015D9FC29ECE2644EDE1091BA06495866C9203F2A3` | `E29ADF2FCA3A6A7D3D40B9015D9FC29ECE2644EDE1091BA06495866C9203F2A3` | **Eşleşti (Değişmedi)** |
| `public/videos/mavera-burger-new-alpha-stage-Enes.mp4` | `DE7A1662C4375811CDE271CAB6ADA8946658F84A63007C2EA8638376CAEA753D` | `DE7A1662C4375811CDE271CAB6ADA8946658F84A63007C2EA8638376CAEA753D` | **Eşleşti (Değişmedi)** |

---

## 8. KALAN DARBOĞAZLAR, SUNUCU DURUMU VE CİHAZ BEYANI

- **Kalan Darboğazlar:**
  1. ReactDOM + Next.js App Router runtime yığını (`/menu` üzerinde `~161.6 KB` JS transferi, `293.9 KB` ham kullanılmayan JS) `4× CPU` altında ~`225–412 ms` hidrasyon TBT üretmeye devam etmektedir.
  2. `201.9 KB` tutarındaki 6 `.woff2` font dosyası Slow 4G ağ transferinin `%49.3`'ünü oluşturmaktadır (`CLS = 0` koruması nedeniyle font preload değiştirilmemiştir).
  3. Mobilde masthead `<div>` üzerinde `data:image/png` arka plan görseli bulunması Chromium tarafından `DIV` LCP adayı olarak işaretlenmesini sürdürmektedir (ancak FCP ve LCP aynı ~`1652–1656 ms` penceresinde gerçekleşmektedir).
- **Production Sunucusu (`3001`):** Güncel production sunucusu `3001` portunda başlatılarak `/` ve `/menu` için HTTP `200` yanıtı doğrulanmıştır.
- **Fiziksel Cihaz Doğrulama Beyanı:** Bu aşamadaki tarayıcı, ekran görüntüsü, kategori filtreleme ve performans testleri yalnızca yerel masaüstü `HeadlessChrome/158` ortamında (mobil emülasyon dahil) yürütülmüştür; **gerçek fiziksel iPhone veya Android cihazlar üzerinde test yapılmamıştır.** Safari/WebKit `<use>` ve dokunmatik davranışının fiziksel cihazlarda ayrıca teyit edilmesi önerilir.
