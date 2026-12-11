# MAVERA BURGER — ANA SAYFA (`/`) MOBİL PERFORMANS OPTİMİZASYON YOL HARİTASI

**Hedef:** Fiziksel iPhone ve Android cihazlarda başarıyla çalışan Hero animasyonunu, orijinal video/shader kalitesini, M imzası senkronizasyonunu, 30 saniyelik döngüyü ve Accordion vitrinini **bozmadan** mobil Lighthouse performans skorunu `83` seviyesinden **`95+`** hedefine taşımak.  
**Kaynak Analiz:** [MOBIL_PERFORMANS_KOK_NEDEN_ANALIZI.md](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2d-performance-analysis/MOBIL_PERFORMANS_KOK_NEDEN_ANALIZI.md)

---

## MEVCUT DURUM VE HEDEF METRİKLER

| Metrik | Mevcut (2C Sonrası Medyan) | Canlı 5 Koşu Trace Medyanı | Hedef (Tahmini) |
|---|---:|---:|---|
| **Mobil Performance** | **83** *(78 / 83 / 93)* | — | **95+** |
| **FCP** | 1060 ms | 2976.2 ms (CDP Slow 4G) | `≤ 1000 ms` |
| **LCP** | **4131 ms** (`<video>`) | 2980 ms (`<img>`) | **`≤ 1900 ms`** (`<img>` poster) |
| **TBT** | 286 ms *(209–360 ms)* | 2228.5 ms (4× CPU + JS Sampling) | **`≤ 120 ms`** |
| **CLS** | 0 | 0 | `0` |

---

## FAZ 1: SIFIR RİSKLİ HIZLI KAZANIMLAR (Tahmini: `83 → ~90–93`)

Bu fazdaki adımlar animasyon mantığına hiç dokunmaz; yalnızca ağ önceliklendirmesi, CSS zinciri ve HTML/SVG tekrarını temizler:

1. **Poster `<Image>` Önceliklendirmesi (`fetchPriority="high"`) ve Footer Logo `priority` Kaldırılması**
   - *Dosya:* [HeroSection.tsx:1146-1153](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L1146-L1153), [Logo.tsx:57](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/ui/Logo.tsx#L57), [Footer.tsx:46](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/layout/Footer.tsx#L46).
   - *Eylem:* Hero poster `<Image>` öğesine `fetchPriority="high"` ekle; `Logo.tsx`'ten `|| size === "footer"` zorlamasını ve `Footer`'daki `priority`yi kaldır.
   - *Doğrulama:* HTML `<link rel="preload" as="image">` içinde `fetchPriority="high"` göründüğünü ve `mavera-logo-white.svg`'nin HTTP `Link` preload header'ından çıktığını doğrula.

2. **`showcase.css` Render-Blocking İsteğini Kaldırma**
   - *Dosya:* [MaveraImageAccordion.tsx:13](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L13), [globals.css](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/app/globals.css).
   - *Eylem:* `124 byte`'lık `.showcase-scroll-track` kuralını `globals.css`'e taşı (veya Tailwind sınıflarıyla yaz), `showcase.css` importunu kaldır.
   - *Beklenen etki (tahmini):* `306 ms` render-blocking CSS RTT kaybı ortadan kalkar.

3. **`.bg-paper-grain` Optimizasyonu (SVG `<feTurbulence>` Kaldırılması)**
   - *Dosya:* [globals.css:79-81](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/app/globals.css#L79-L81), [HeroSection.tsx:927](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L927).
   - *Eylem:* `<section>` üzerindeki inline `data:image/svg+xml` arka plan görselinin ilk LCP adayı olarak kayıt üretmesini önle; aynı dokuyu `::after` katmanında hafif statik bir desenle veya `<2 KB` statik tile ile ver.

4. **`BrandIntroSection` `sizes` ve `MAVERA_M_SIGNATURE_PATH` `<symbol>/<use>` Optimizasyonu**
   - *Dosya:* [BrandIntroSection.tsx:130](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/BrandIntroSection.tsx#L130), [SignatureLine.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/signature/SignatureLine.tsx), [Footer.tsx:27-40](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/layout/Footer.tsx#L27-L40).
   - *Eylem:* `mavera-interior.webp` `sizes` değerini `(max-width: 640px) 378px, (max-width: 1024px) 440px, 500px` yap (`-17,6 KB`). Statik `SignatureLine` ve `Footer` filigranındaki 25× M vektör tekrarını tek `<symbol>` + `<use>` ile değiştir (`index.html` boyutunu `~319 KB → ~120 KB` bandına indir).

5. **Font Preload Daraltması**
   - *Dosya:* [layout.tsx:9-22](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/app/layout.tsx#L9-L22).
   - *Eylem:* Gerçekte kullanılmayan font weight/style kombinasyonlarını (`Fraunces` `800` gibi) kontrol edip çıkar; `206,8 KB` preload yükünü hafiflet.

---

## FAZ 2: KONTROLLÜ LCP & HERO RENDER OPTİMİZASYONU (Tahmini: `~92 → 95+`)

> Bu fazdaki her adımdan sonra mutlaka **5× Lighthouse Mobil + Chrome Trace + Fiziksel iPhone Safari & Android Chrome** testi yapılmalıdır.

1. **Poster `<img>` LCP Devrinin Önlenmesi (En Kritik Ana Sayfa Adımı)**
   - *Dosya:* [HeroSection.tsx:1145-1197](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L1145-L1197).
   - *Adım A (Düşük-Orta Risk):* `{!useFallbackMedia && !hasDrawnFrame && (<Image ... />)}` koşuluyla poster `<img>`'i DOM'dan **sökmek yerine**, DOM'da tutup `<canvas>` ilk karesini çizdikten sonra `opacity-0` yapmak (ya da `<canvas>`'ın arkasında gizlemek). Böylece Chromium'un mevcut LCP `<img>` kaydı silinmez.
   - *Adım B (Orta Risk — Gerekirse):* `<video>` öğesi `opacity-[0.004]` kalırken boyutunun posterden (`380×342`) daha küçük veya LCP alan yarışına girmeyecek şekilde ayarlanıp iOS Safari'de oynamanın kesilmediğini doğrulamak.
   - *Beklenen etki (tahmini):* LCP `4131 ms`'den kalıcı olarak **`~1500–1900 ms`** bandına iner ve `78 / 83 / 93` salınımı ortadan kalkar.

2. **`drawCanvasFrame` 30 fps Sınırlandırması (`rVFC` + Kare İndeksi Koruması)**
   - *Dosya:* [HeroSection.tsx:431-464, 493-551](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L431-L551).
   - *Eylem:* Destekleyen tarayıcılarda `video.requestVideoFrameCallback` ile yalnızca **gerçek video karelerinde** `gl.texImage2D` çalıştır; `rVFC` yoksa `rAF` içinde `Math.floor(ct * 30)` veya `>= 0.030 sn` fark kontrolü uygula. Stall watchdog (`2500 / 4800 ms`) ayrı hafif zamanlayıcı/kontrol olarak korunsun.
   - *Beklenen etki (tahmini):* `gl.texImage2D` ve GPU shader çağrısı **%50 azalır** (`60/sn → 30/sn`).

3. **Hero M İmzası `<clipPath>` Layout/Paint Yükünün Kompozitöre Alınması**
   - *Dosya:* [HeroSection.tsx:205-250, 954-966](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L205-L250) ve [SignatureLine.tsx:41-85](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/signature/SignatureLine.tsx#L41-L85).
   - *Eylem:* `<clipPath>` içindeki `motion.path` / `motion.rect` animasyonu yerine katmanlı GPU kompozit maskeleme (`transform: translate3d` veya `clip-path` katmanı) ile 3 saniyede `1896 ms` tutan `Layout + Layerize + Paint` döngüsünü ortadan kaldır.

4. **Video Ağ Başlangıcını İlk Boyamadan 1 Kare Sonraya Almak**
   - *Dosya:* [HeroSection.tsx:850-856, 1162](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L850-L856).
   - *Eylem:* İlk HTML parse anında poster `<img>` ve CSS'in önünün açılması için `video.load()` tetiklemesini `requestAnimationFrame` / ilk boyama sonrasına (`~100 ms`) almak.

---

## FAZ 3: AYRI TUTULAN YÜKSEK RİSKLİ SEÇENEK (Zorunlu Olmadıkça Uygulanmaz)

- **Hero Video Yeniden Encode / Çift Varyant:** `mavera-burger-new-alpha-stage-Enes.mp4` (`3,49 MB`) kalitesi ve alfa kenar hassasiyeti nedeniyle Faz 1 + Faz 2 ile `95+` hedefi tutarsa **dokunulmamalıdır**.
