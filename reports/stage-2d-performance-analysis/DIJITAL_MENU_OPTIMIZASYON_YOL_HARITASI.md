# MAVERA BURGER — DİJİTAL MENÜ (`/menu`) MOBİL PERFORMANS OPTİMİZASYON YOL HARİTASI

**Hedef:** Mevcut görünümü, renk paletini, tipografiyi, 41 ürünü, tüm fiyatları (`₺`), menü seçeneklerini (`+₺150` / `+₺260`), acılık göstergelerini, kategori filtrelemeyi ve `Sipariş Hattı` bileşenini **hiç değiştirmeden** `/menu` mobil Lighthouse performans skorunu **`88` → `95+`** seviyesine çıkarmak.  
**Kaynak Analiz:** [MOBIL_PERFORMANS_KOK_NEDEN_ANALIZI.md](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2d-performance-analysis/MOBIL_PERFORMANS_KOK_NEDEN_ANALIZI.md)

---

## MEVCUT DURUM VE HEDEF METRİKLER

| Metrik | Mevcut (2C Sonrası Medyan) | Canlı 5 Koşu Trace Medyanı | Hedef (Tahmini) |
|---|---:|---:|---|
| **Mobil Performance** | **88** *(88 / 88 / 88)* | — | **95–99** |
| **FCP** | 907 ms | 2290.9 ms (CDP Slow 4G) | `≤ 850 ms` |
| **LCP** | **3860 ms** (`div.bg-mavera-red.bg-paper-grain`) | 2292 ms (`div.bg-mavera-red.bg-paper-grain`) | **`≤ 1200 ms`** |
| **TBT** | 36 ms | 1281.0 ms (4× CPU + JS Sampling) | **`≤ 20 ms`** |
| **Kategori Filtre Etkileşimi** | — | 2 Uzun Görev (`95 + 119 ms`) | **`0` Uzun Görev (`< 50 ms`)** |
| **JS Transferi** | 236 KB (`47.3 KB` kullanılmayan `motion`) | — | **`~150–170 KB`** |

---

## ADIM 1: `.bg-paper-grain` SVG `<feTurbulence>` LCP Engelini Kaldırma (En Yüksek Etki)

- **Sorun:** [DigitalMenuClient.tsx:96](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/menu/DigitalMenuClient.tsx#L96) içindeki `<div className="bg-mavera-red bg-paper-grain text-mavera-cream">` öğesi [globals.css:79-81](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/app/globals.css#L79-L81) üzerinden `data:image/svg+xml` (`feTurbulence`) `background-image` aldığı için Lighthouse bu dev başlık kutusunu görsel LCP adayı saymakta ve LCP'yi `907 ms` (FCP) yerine **`3860 ms`** hesaplamaktadır.
- **Uygulanacak Değişiklik:**
  1. `.bg-paper-grain` dokusunu ilk boyama LCP kutusunu bloklayan `background-image` yerine, ya `<2 KB` statik raster tile'lı ayrı `pointer-events-none` katmanında ya da CSS ile görsel açıdan birebir aynı (`opacity: 0.038`) çok hafif bir doku olarak konumlandırmak; masthead `<div>` üzerinde doğrudan LCP görsel adayı tetiklememek.
  2. `DigitalMenuClient.tsx` içinde 4 katmana (`satır 94, 96, 140, 145`) ayrı ayrı `.bg-paper-grain` basmak yerine tek katmanlı veya dokusuz iç alt bloklara indirgemek (kategori filtrelemedeki `201.5 ms` `Paint` maliyetini de düşürür).
- **Beklenen etki (tahmini):** LCP `3860 ms → ~950–1400 ms` bandına iner; tek başına skoru **`88 → ~94–97`** aralığına taşıması beklenir.

---

## ADIM 2: `/menu` Sayfasından `motion/react` (`63,2 KB` Transfer / `182 KB` Ham) Bağımlılığını Kaldırma

- **Sorun:** `/menu` sayfası hiç Motion animasyonu çalıştırmadığı hâlde `1mtsfg9c8tk8l.js` (`47,3 KB` kullanılmayan kod = %75) paketini indirip parse etmektedir.
- **Kök Kaynaklar ve Değişiklikler:**
  1. **[layout.tsx:57](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/app/layout.tsx#L57):** `<MotionProvider>` sarmalayıcısını RootLayout'tan kaldırıp yalnızca `src/app/page.tsx` (Ana Sayfa) içine almak.
  2. **[SignatureLine.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/signature/SignatureLine.tsx):** Statik ve CSS-hover modları (`mode="static" | "hover"`) için `motion/react` import etmeyen hafif bir `SignatureLineStatic` (Server Component) ayırmak; `Header.tsx`, `Footer.tsx` ve `DigitalMenuClient.tsx:123` içinde bunu kullanmak.
  3. **[MobileNav.tsx:6,169-180](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/layout/MobileNav.tsx#L6-L180):** Mobil çekmece açılış/kapanışındaki `opacity + translateY` geçişini `AnimatePresence + motion.div` yerine saf CSS `@keyframes` / `transition` ile yapmak (veya `motion` parçasını yalnızca menü butonuna basıldığında dinamik import etmek).
- **Beklenen etki (tahmini):** `/menu` sayfasında indirilen JS `236 KB → ~173 KB` (`-63,2 KB`) düşer; `menu-m` uzun görevleri (`1281 ms` trace TBT) azalır, skor **`96–99`** bandına oturur.

---

## ADIM 3: `Logo.tsx` Footer Preload Çekişmesini ve Font Preload Yükünü Azaltma

- **Sorun:** `/menu` sayfası ilk anda **`206,8 KB`** tutan 6 `.woff2` dosyasını ve ekranın altındaki `mavera-logo-white.svg` dosyasını `High` öncelikle preload etmektedir (toplam `491 KB` sayfanın %42+'sı).
- **Uygulanacak Değişiklikler:**
  1. [Logo.tsx:57](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/ui/Logo.tsx#L57) ve [Footer.tsx:46](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/layout/Footer.tsx#L46): Footer logosundan `priority` zorlamasını kaldırmak.
  2. [layout.tsx:9-22](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/app/layout.tsx#L9-L22): Gerçekten kullanılmayan font weight/style kombinasyonlarını çıkararak indirilen `.woff2` sayısını ve kilobaytını azaltmak (`latin-ext` Türkçe karakterler mutlaka korunarak).

---

## ADIM 4: `12×` `MAVERA_M_SIGNATURE_PATH` Tekrarını ve `SpiceMeter` SVG Yükünü Hafifletme (HTML + INP İyileştirmesi)

- **Sorun:** `menu.html` içinde `MAVERA_M_SIGNATURE_PATH` **12 kez** (`163,8 KB` HTML) tekrarlanmakta, `SpiceMeter` ise acılı her ürün için 5 ayrı inline `<svg>` üretmektedir. Kategori filtresi tıklamasında 4× CPU altında `95 ms` + `119,4 ms` uzun görev oluşmaktadır.
- **Uygulanacak Değişiklikler:**
  1. Tek paylaşılan SVG `<symbol>` + `<use>` ile `menu.html` içindeki tekrarlı path string'lerini kaldırmak (`163,8 KB → ~55–70 KB`).
  2. `SpiceMeter` ([DigitalMenuClient.tsx:29-57](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/menu/DigitalMenuClient.tsx#L29-L57)) için 5 ayrı `<svg>` yerine tek bir 5-biberli `<svg>` (veya `<symbol>`/`<use>`) kullanmak; kategori değişiminde `handleSelectCategory` (`satır 83-91`) içindeki `getBoundingClientRect()` + `scrollIntoView` tetiklemesini `requestAnimationFrame` ile ayırarak layout thrashing'i önlemek.
- **Ek Not (Erişilebilirlik `96 → 100`):** Performans dışı bir not olarak, `DigitalMenuClient.tsx:228,255` satırlarındaki `text-mavera-coffee/55` sınıfı sonraki uygulama aşamasında `/78` veya `/80` yapılarak `/menu` Accessibility skoru da `96`'dan `100`'e çıkarılabilir.

---

## BEKLENEN TOPLU SONUÇ (TAHMİNİ)

Adım 1 + Adım 2 + Adım 3 uygulandığında `/menu` sayfası:
- Toplam ağ aktarımı `491 KB → ~360–400 KB`
- Kullanılmayan JS `76,9 KiB → ~29 KiB`
- LCP `3860 ms → ~950–1200 ms`
- Tahmini Mobil Lighthouse Performans Puanı: **95–99** (tasarım, fiyatlar ve tüm işlevler %100 korunarak).
