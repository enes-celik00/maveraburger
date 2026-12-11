# MAVERA BURGER — AŞAMA 2C: GÜVENLİ PROJE TEMİZLİĞİ VE PERFORMANS KARŞILAŞTIRMASI RAPORU

**Tarih:** 2026-12-09  
**Kapsam:** Yalnızca doğrulanmış ölü kod, kullanılmayan CSS/motion tanımları ve kullanılmayan medya varlıklarının güvenli temizliği; temizlik öncesi ve sonrası Lighthouse karşılaştırması; regresyon ve üretim sunucusu doğrulaması.  
**Tasarım / Animasyon / İçerik Değişikliği:** Yok (görsel tasarım, Hero video/shader, Accordion, Dijital Menü, iletişim bilgileri ve önceki yedekler birebir korunmuştur).

---

## 1. YEDEKLEME VE BÜTÜNLÜK DOĞRULAMASI

Temizlik öncesinde Aşama 2B sonrası onaylı sürümün tam yedeği alınmış ve okunabilirliği doğrulanmıştır:

- **Yedek Arşivi:** `backups/mavera-post-mobile-hero-approved-2026-12-09.zip`
- **Boyut ve İçerik:** `66.52 MB`, `182` kayıt (`System.IO.Compression.ZipFile` ile açılıp doğrulandı — `ZIP_OK`)
- **Yedek Manifestosu:** `backups/BACKUP_MANIFEST_POST_MOBILE_HERO.md`
- **Önceki Yedekler:** Mevcut eski yedeklerin hiçbiri silinmedi, değiştirilmedi veya üzerine yazılmadı. GitHub/uzak repo kullanılmadı.

---

## 2. DİSK / PROJE BOYUTU KARŞILAŞTIRMASI

Ölçüm kapsamı `node_modules`, `.next`, `backups`, `reports` ve `.git` dışındaki tüm proje dosyalarını kapsar:

| Metrik | Temizlik Öncesi | Temizlik Sonrası | Kazanım / Değişim |
|---|---:|---:|---:|
| **Toplam Proje Dosya Sayısı** | 183 | 127 | **-56 dosya** |
| **Toplam Proje Boyutu** | **70.34 MB** (`73,752,684 B`) | **23.77 MB** (`24,929,591 B`) | **-46.56 MB** (`48,823,093 B`) |
| **`public/` Dosya Sayısı** | 127 | 77 | **-50 dosya** |
| **`public/` Boyutu** | **68.59 MB** (`71,920,524 B`) | **22.05 MB** (`23,125,548 B`) | **-46.54 MB** |

> **Önemli Not:** Disk ve repo boyutundaki `-46.56 MB` küçülme, çalışma zamanında kullanıcı tarayıcısı tarafından zaten hiç indirilmeyen eski varlıkların temizlenmesinden kaynaklanmaktadır; **tek başına sayfa yükleme hızını artıran bir etken değildir**.

---

## 3. SİLİNEN VARLIKLAR VE KODLAR (TOPLAM 56 DOSYA)

Tam dosya listesi, bayt boyutları, doğrulama yöntemi ve silinme gerekçesi `reports/stage-2c-cleanup/deleted-manifest.json` dosyasında kayıtlıdır. Özet dağılım:

### 3.1. Kullanılmayan Medya Dosyaları (50 dosya)
1. **`public/images/` kökündeki 18 eski ürün `.jpg` dosyası:**  
   `Barbekü- burger.jpg`, `Barbekü- sosyete.jpg`, `Barbekü- tavuk -burger.jpg`, `Cheddarlı- tavuk- burger.jpg`, `Cheeseburger.jpg`, `Chili- tavuk- burger.jpg`, `Duble cheeseburger.jpg`, `Duble- cheddarlı- tavuk- burger.jpg`, `Duble- mavera- burger.jpg`, `Duble-klasik- burger.jpg`, `Klasik-burger.jpg`, `Ma'cherry.jpg`, `Ma'chili.jpg`, `Mavera- burger.jpg`, `Mavera- tavuk- burger.jpg`, `Tavuk- burger.jpg`, `Tiftik- burger.jpg`, `Trüflü -burger.jpg`  
   *(Güncel orijinal fotoğraflar `public/images/products/source/` altında eksiksiz korunmaktadır.)*
2. **`public/images/` kökündeki 7 eski taslak / logo / PNG dosyası:**  
   `black-burger.jpg`, `chicken-burger.jpg`, `mavera-burger-main.jpg`, `mavera-interior.png` (`2520.5 KB`, aktif `mavera-interior.webp` kullanıyor), `mavera-logo-old.png`, `mavera-logo.png` (`1164.4 KB`), `mavera-signature-m.svg` *(aktif logolar `mavera-logo-{red,white,cream}.svg`)*.
3. **`public/images/processed/` altındaki 24 eski varlık ve boşalan klasör:**  
   6 erken dönem kırpılmış logo/ürün denemesi (`mavera-logo-cream.webp`, `mavera-logo-trimmed.{png,webp}`, `product-{black,chicken,mavera-signature}.webp`) + eski vitrin tarafından kullanılmış 18 adet `processed/products/*.webp`. Boşalan `public/images/processed/` dizini de kaldırıldı.
4. **Eski Hero video sürümü (1 dosya):**  
   `public/videos/mavera-burger-new-alpha-stage.mp4` (`3579.7 KB`) — aktif bileşen `mavera-burger-new-alpha-stage-Enes.mp4` dosyasını kullanmaktadır.

### 3.2. Ulaşılamayan Kod ve Veri Dosyaları (6 dosya)
Tüm `src/app/**` başlangıç noktalarından statik import grafı ve barrel export taraması sonucunda hiçbir yerde import edilmediği doğrulanan dosyalar kaldırılmıştır:

- `src/components/sections/FeaturedProductsSection.tsx` (eski carousel vitrin; yerini `MaveraImageAccordion` aldı)
- `src/data/featured-products.ts` (yalnızca `FeaturedProductsSection.tsx` tarafından kullanılıyordu)
- `src/components/ui/Button.tsx`
- `src/components/ui/RetroAccent.tsx`
- `src/components/ui/Section.tsx`
- `src/components/ui/SectionHeading.tsx`

### 3.3. Ölü CSS Sınıfları ve Motion Exportları
- `src/app/globals.css`: Kullanılmayan `.retro-card-light`, `.retro-card-dark`, `.text-h1`, `.text-h2`, `.text-h3`, `.text-body`, `.text-caption` kuralları kaldırıldı; aktif `.bg-paper-grain`, `.text-display`, `.text-subtitle` ve tüm CSS değişkenleri korundu.
- `src/lib/motion.ts`: Kullanılmayan `fadeInVariants`, `subtleHoverTransition`, `cardHoverVariants` kaldırıldı; aktif `MAVERA_EASE`, `MAVERA_TRANSITION`, `MAVERA_VIEWPORT` ve `fadeUpVariants` korundu.

---

## 4. BİLEREK KORUNAN DOSYALAR VE GEREKÇELERİ

- **`public/images/products/source/` (22 kaynak `.jpg`):** İleri görsel işleme ve yedek kaynak bütünlüğü için tamamı korundu.
- **`public/images/products/optimized/` (22 tam boy `.webp` + 22 `thumbs/*.webp`):** Vitrin listesinde aktif 14 ürüne ek olarak `src/data/showcase-products.ts` içinde `inAccordion: false` olarak tanımlı kalan 8 ürünün görselleri de veri/yapı bütünlüğü gereği korundu.
- **`public/images/mavera-new-logo.webp.jpeg` (`34.8 KB`):** `Logo.tsx` ve `mavera-m-vector.ts` JSDoc yorumlarında referans verildiği için korundu.
- **`src/components/signature/index.ts`:** `HeroSection.tsx` tarafından aktif olarak import edildiği için korundu.
- **`public/videos/mavera-burger-new-alpha-stage-Enes.mp4`:** Aktif Hero animasyonu kaynağı.
- **`.gitkeep` ve `scripts/` dosyaları:** Kasıtlı olarak korundu.

---

## 5. `/experimental-showcase` ANALİZİ VE ÖNERİSİ

- `src/app/experimental-showcase/page.tsx` yalnızca `lucide-react` (`ArrowLeft`), `@/components/showcase/MaveraImageAccordion`, `@/components/ui/Container` ve `@/data/brand` modüllerini import etmektedir.
- Paylaşılan bileşenlerin (`MaveraImageAccordion`, `Container`, `brand`) tamamı ana sayfa tarafından aktif olarak kullanılmaktadır; buna karşın hiçbir ana rota `/experimental-showcase` sayfasına bağlı değildir.
- **Karar:** Bu aşamada silinmemiştir.
- **Öneri:** Canlı yayına (go-live) çıkmadan önce gereksiz bir statik sayfa rotasını ve arama motoru indeks riskini ortadan kaldırmak için **yalnızca `src/app/experimental-showcase/` klasörünün** kaldırılması önerilir; paylaşılan bileşen ve verilere kesinlikle dokunulmamalıdır.

---

## 6. PERFORMANS KARŞILAŞTIRMASI (AŞAMA 1 vs ÖNCESİ vs SONRASI)

Ölçümler Chrome `158.0.0.0` ve Lighthouse `13.7.0` ile production sunucusu üzerinde her senaryo için 3 kez çalıştırılmış ve **medyan** değerler alınmıştır (temizlik öncesi port `3135`, temizlik sonrası port `3136`).

### 6.1. Özet Tablo (Medyan Değerler)

| Senaryo | Aşama 1 Perf | Temizlik Öncesi Perf | Temizlik Sonrası Perf | Öncesi -> Sonrası FCP | Öncesi -> Sonrası LCP | Öncesi -> Sonrası TBT | CLS | Ağ Aktarımı | JS Transfer |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Ana Sayfa Masaüstü (`/`)** | 100 | **100** *(100/100/100)* | **99** *(99/100/99)* | 297ms -> **292ms** | 466ms -> **837ms** | 2ms -> **0ms** | 0 -> 0 | 4074 KB -> **4073 KB** | 236 KB |
| **Ana Sayfa Mobil (`/`)** | 96 | **85** *(85/81/90)* | **83** *(83/93/78)* | 1062ms -> **1060ms** | 1968ms -> **4131ms** | 561ms -> **286ms** | 0 -> 0 | 4089 KB -> **4088 KB** | 236 KB |
| **Dijital Menü Masaüstü (`/menu`)** | 100 | **100** *(100/100/100)* | **100** *(100/100/100)* | 251ms -> **247ms** | 755ms -> **746ms** | 0ms -> **0ms** | 0 -> 0 | 492 KB -> **491 KB** | 236 KB |
| **Dijital Menü Mobil (`/menu`)** | 88 | **88** *(90/87/88)* | **88** *(88/88/88)* | 908ms -> **907ms** | 3820ms -> **3860ms** | 95ms -> **36ms** | 0 -> 0 | 492 KB -> **491 KB** | 236 KB |

Diğer Lighthouse kategorileri (Öncesi ve Sonrası aynı):
- `/` Masaüstü & Mobil: **Erişilebilirlik `100`**, **En İyi Uygulamalar `100`**, **SEO `100`**
- `/menu` Masaüstü & Mobil: **Erişilebilirlik `96`**, **En İyi Uygulamalar `100`**, **SEO `100`**

### 6.2. Teknik Yorum ve Gerçekçi Değerlendirme
1. **Ağ Transferi Neden Aynı Kaldı?**  
   Silinen 56 dosya zaten tarayıcıda istenmeyen eski medya ve ölü bileşenler olduğu için toplam ağ aktarımı (`4073–4088 KB` `/`, `491–492 KB` `/menu`) ve istek sayısı (`30` ve `27`) aynı kalmıştır. Temizlik repo ve deployment paketini `-46.56 MB` hafifleştirmiştir; **gerçek sayfa yükleme hızını artıran bir performans optimizasyonu değildir**.
2. **Aşama 1 (`96`) ile Aşama 2C (`85` / `83`) Mobil Ana Sayfa Farkının Sebebi (Hero Düzeltmesi Etkisi):**  
   Aşama 2B'de iOS Safari ve mobil tarayıcıların videoyu askıya almasını önlemek için `<video>` öğesi tarayıcı gözünde gerçekten görünür (`opacity: 0.004`, tam render boyutu) tutuldu. Bu sayede iPhone/Android üzerinde video akıcı biçimde çözümlenirken, Lighthouse'un CPU kısıtlı (throttled) mobil emülasyonunda ilk birkaç saniyedeki video çözme + `requestAnimationFrame` canvas kare aktarımı ek ana iş parçacığı süresi (TBT) ve LCP zamanlaması varyansı (`78`–`93` arası dalgalanma) üretmektedir.
3. **Fiziksel Cihaz Testi Durumu:**  
   Temizlik sonrasında headless Chromium ile desktop & mobile regresyon testleri yürütülmüş olup, **fiziksel iPhone / Android cihaz testi bu aşamada yinelenmemiştir**.

Rapor dosyaları:
- `reports/stage-2c-cleanup/lighthouse-before/` (`summary.json` + medyan HTML/JSON raporları)
- `reports/stage-2c-cleanup/lighthouse-after/` (`summary.json` + medyan HTML/JSON raporları)

---

## 7. TEKNİK DOĞRULAMA, REGRESYON VE CANLI ÜRETİM SUNUCUSU

- **`npx tsc --noEmit`:** `0` hata (`TSC=0`)
- **`npm run lint`:** `0` hata, `0` uyarı (`LINT=0`)
- **`npm run build`:** Başarılı (`Compiled successfully in 740ms`, 4 statik rota: `/`, `/_not-found`, `/experimental-showcase`, `/menu`)
- **Tarayıcı Regresyon Kontrolü (`http://192.168.1.148:3001/`):**
  - Masaüstü & mobilde `failedNet: []`, `errorCount: 0`
  - Hero videosu aktif ve oynatılıyor (`paused: false`, `readyState: 4`)
  - Mutfaktan Seçkiler Accordion: `14` panel aktif, tüm küçük görseller yüklü (`allThumbsLoaded: true`), açılma ve sayaçlar sorunsuz (`01/14 Mavera Burger`, mobilde `05. Ma'cherry`)
  - Dijital Menü: `41` ürün / `48` satır (`rowsCount: 48`), yatay taşma yok (`overflowX: false`)
  - Ekran görüntüleri görsel olarak kontrol edildi: `reports/stage-2c-cleanup/screenshots/`
- **Aktif Üretim Sunucusu (Dev Sunucusuna Dokunulmadı):**
  - Yerel Ağ (Telefon / iPhone / Android): **`http://192.168.1.148:3001/`** (Dijital Menü: `http://192.168.1.148:3001/menu`)
  - Masaüstü / Yerel: **`http://localhost:3001/`**
  - Port `3000` üzerinde çalışan development sunucusu ayrı süreç olarak izole tutulmuştur.
