# MAVERA BURGER — AŞAMA 3C: MARKA KİMLİĞİ SON REVİZYONU (FONT VE LOGO) RAPORU

**Tarih:** 11 Aralık 2026  
**Durum:** Tamamlandı  
**Doğrulanan Çalışma Portu:** `http://localhost:3001` (`0.0.0.0:3001`, production build)

---

## 1. Yedekleme Doğrulaması

Revizyondan önce çalışan onaylı sürümün tam yedeği alınmış ve bütünlüğü doğrulanmıştır:

- **Arşiv:** [mavera-pre-final-brand-revision-2026-12-11.zip](file:///C:/Users/clken/OneDrive/Desktop/Mavera/backups/mavera-pre-final-brand-revision-2026-12-11.zip)
- **Girdi Sayısı:** `131` dosya (`src/`, `public/`, `scripts/`, `docs/`, proje yapılandırmaları)
- **Boyut:** `21.742.162` bayt (`23.699.090` bayt sıkıştırılmamış)
- **Bütünlük:** Tüm arşiv akışları okunarak doğrulandı (`ZIP_OK`)
- **SHA-256:** `795A652C746047AD9F6D97339AB42AB4E56C8D40283DAEC7AC9F57966BFDD790`
- Önceki yedeklere dokunulmamıştır.

---

## 2. Değiştirilen ve Eklenen Dosyalar

1. [src/app/layout.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/app/layout.tsx) — `Fraunces` ve `Plus Jakarta Sans` kaldırılarak `Montserrat` (`next/font/google`) ve yerel `Pecita.woff2` (`next/font/local`) tanımlandı.
2. [src/app/globals.css](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/app/globals.css) — `--font-sans` ve `--font-display` token'ları `--font-montserrat` olarak güncellendi; yalnızca görünür hardal/sarı metin sınıflarına (`.text-mavera-mustard:not(svg)`, `.text-mavera-mustard/90:not(svg)`) `Pecita` uygulandı; el yazısı karakterlerin bağlanabilmesi için `uppercase` + geniş `letter-spacing` istisnası tanımlandı; Fraunces'a özgü `font-variation-settings` kaldırıldı.
3. [src/components/ui/Logo.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/ui/Logo.tsx) — `MobileNav` dahil mevcut çağrıları bozmamak için varsayılan `variant="classic"` korundu; yalnızca `variant="final"` istendiğinde `mavera-final-logo-brand.webp` (`360×450`, `4:5` oran) gösterilecek şekilde genişletildi.
4. [src/components/layout/Header.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/layout/Header.tsx#L69-L71) — Yalnızca Navbar sol ana logosuna `variant="final"` uygulandı.
5. [src/components/layout/Footer.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/layout/Footer.tsx#L47) — Yalnızca Footer sol alt ana logosuna `variant="final"` uygulandı; alt marka yazısı (`Mavera Burger`) `text-sm` olarak dengelendi.
6. [src/components/menu/DigitalMenuClient.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/menu/DigitalMenuClient.tsx#L84) — Kategori sıra numaraları (`01–07`) ve seçili filtre adedi (`Tümü 41`) Pecita oranıyla hizalandı.
7. **Yeni Eklenen Varlıklar:**
   - [src/fonts/Pecita.woff2](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/fonts/Pecita.woff2) (`383.248` bayt)
   - [src/fonts/PECITA_OFL.txt](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/fonts/PECITA_OFL.txt) (`4.370` bayt, SIL OFL 1.1)
   - [public/images/mavera-final-logo-brand.webp](file:///C:/Users/clken/OneDrive/Desktop/Mavera/public/images/mavera-final-logo-brand.webp) (`6.380` bayt, `360×450`)

---

## 3. Tipografi Sistemi (`Pecita` & `Montserrat`)

### 3.1. Font Kaynakları, Lisans ve Türkçe Karakter Desteği

- **Pecita:** Philippe Cochy tarafından üretilen resmi üst kaynak [pecita.eu/b/Pecita.otf](https://pecita.eu/b/Pecita.otf) (`Version 5.4`, `SIL Open Font License 1.1` — ticari ve web kullanımı serbest; [PECITA_OFL.txt](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/fonts/PECITA_OFL.txt)) dosyasından `wawoff2` ile kayıpsız `.woff2` (`383.248` bayt) biçimine sıkıştırılarak yerel `next/font/local` üzerinden yüklenmiştir.
  - OpenType `cmap` ve tarayıcı doğrulamasında tüm Türkçe harfler (`Ç, ç, Ğ, ğ, İ, ı, Ö, ö, Ş, ş, Ü, ü`), rakamlar ve temel noktalama işaretlerinin tam olduğu doğrulanmıştır.
  - Fontta `₺` (`U+20BA`) glifi bulunmadığı tespit edilmiştir (`MISSING`); bu nedenle `--font-pecita` yığını `var(--font-pecita), var(--font-montserrat), cursive, sans-serif` olarak kurulmuştur. Böylece `+₺150` ve `+₺260` ifadelerinde `+150` / `+260` Pecita ile görünürken `₺` işareti sorunsuz biçimde Montserrat yedeğinden çizilir (`□` / tofu oluşmaz).
- **Montserrat:** `next/font/google` üzerinden `latin` ve `latin-ext` alt kümeleriyle `400, 500, 600, 700, 800` normal/italik ağırlıklarında yerel kendi kendine barındırılan `.woff2` parçaları olarak yüklenmiştir.
- **Aktif Ağ İstekleri ve Transfer Boyutları:** Eski `Fraunces` ve `Plus Jakarta Sans` istekleri tamamen kaldırılmıştır; üçüncü taraf font CDN isteği yoktur:
  - `Montserrat` (yüklenen `latin` + `latin-ext` `400/500/600/700` `.woff2` parçaları): `72.753` + `35.808` + `68.525` + `37.420` = **`214.506` bayt**
  - `Pecita.woff2`: **`383.550` bayt** (encoded HTTP transfer)

### 3.2. Pecita Uygulanan Görünür Sarı / Hardal Metinler

- Hero: `"Mavera'da."`, aşama etiketi `"01"`, final sahne vurgusu (`activeBeat.isFinal`)
- Hakkımızda: `"01"`, `"02"` (`Misyonumuz` / `Vizyonumuz` numaraları)
- Accordion Vitrin: `"Mavera Seçkisi"`, aktif sayaç (`01`..`14`), `"01 · Hamburger"` vb. kategori etiketi, şerit numaraları (`01–14`)
- QR Menü Alanı: `"Dijital Menü"`, başlık vurgusu, küçük liste numaraları (`01–07`)
- İletişim & Footer: `"Hemen Ara"`, `"WhatsApp'tan Yaz"`, `"Instagram'da Keşfet"`, Footer `"Keşfet"` / `"İletişim"` başlıkları, `"Mavera Burger"` imzası
- Dijital Menü (`/menu`): `"Menüsü"` başlık vurgusu, `+₺150` / `+₺260` tutarları, `01–07` kategori numaraları, seçili filtre sayacı (`Tümü 41` vb.)
- Bileşenler: `MobileNav` içindeki `01–04` numaraları, `OrderLineWidget` panel başlığı (`Sipariş Hattı`)

### 3.3. Montserrat Uygulanan Metinler

Navbar bağlantıları ve CTA'lar, Hero başlığı/alt başlıkları ve kontrol etiketleri, bölüm başlıkları, Hakkımızda / Misyon / Vizyon metinleri, Accordion ürün başlık ve açıklamaları, `/menu` 7 kategori adı ve 41 ürün/fiyat/servis satırı, İletişim bilgi kartları ve Footer bağlantıları hiyerarşik `400–700` Montserrat ağırlıklarıyla korunmuştur.

### 3.4. `computedStyle` Doğrulaması (`audit-3c-final.json`)

- `/` ve `/menu` DOM metin düğümlerinin tamamında:
  - Sarı/hardal (`#C89A2B`) metinlerde `yellowMismatch: 0` (tümü `pecita`)
  - Sarı dışı metinlerde `nonYellowMismatch: 0` (tümü `Montserrat`)
  - `<svg>` ikonları ve M imzaları font kuralı dışında tutulmuştur.

---

## 4. Logo Revizyonu ve Diğer M İmzalarının Korunması

- **Kaynak Dosya:** [public/images/mavera-final-logo.webp](file:///C:/Users/clken/OneDrive/Desktop/Mavera/public/images/mavera-final-logo.webp) (`32.099` bayt, `1080×1350`, `4:5` dikey, JPEG kodlamalı) değiştirilmeden korunmuştur.
- **Optimize Edilmiş Türev:** [public/images/mavera-final-logo-brand.webp](file:///C:/Users/clken/OneDrive/Desktop/Mavera/public/images/mavera-final-logo-brand.webp) (`6.380` bayt dosya / `6.661` bayt HTTP transferi, `360×450`, `4:5` gerçek WebP).
- **Yalnızca İki Kullanım Noktası:**
  1. **Navbar Sol Ana Logo (`Header.tsx`):** `51.6×64 px` (masaüstü), `44.8×56 px` (mobil); `ratioDiff: 0.0062` (sıfır esnetme/kırpma), header yüksekliği `81 / 85 px` korundu.
  2. **Footer Sol Alt Ana Logo (`Footer.tsx`):** `90×112 px` (masaüstü `lg`), `64×80 px` (mobil); `ratioDiff: 0.0036`. Logonun kendi arka plan rengi `#651F2A` olduğundan `#641F2B` zeminle uyumlu şekilde oturmaktadır.
- **Küçük Boyut Okunabilirlik Raporu (Bölüm 3 Gereği):** Yeni dikey (`4:5`) logo içerisindeki kıvrımlı beyaz M formu `52–112 px` yükseklikte net biçimde algılanmaktadır; ancak şerit içine/üstüne yerleştirilmiş ince el yazısı `mavera` ve `burger` kelimeleri kaynak oranda çok ince/küçük olduğundan `56–64 px` navbar yüksekliğinde birebir harf bazında okunabilirliği düşüktür. Navbar yüksekliğini veya genel düzeni bozmamak adına logo dikey oranı aynen korunmuştur ve kendiliğinden yeni logo çizilmemiştir.
- **Korunan Diğer Tüm M İmzaları:**
  - `MobileNav` çekmecesindeki logo `mavera-logo-red.svg` (`naturalWidth: 204`) olarak değişmeden korunmuştur.
  - Hero büyük animasyonlu M, navbar aktif link altı küçük M imzası, `QrMenuCta` ve `/menu` M imzaları, Footer arka plan büyük M filigranı (`638×464 px`) ve `SignatureLine*` / `SignatureSprite` bileşenleri eksiksiz korunmuştur.
  - Eski logo dosyaları silinmemiştir.

---

## 5. Ekran Görüntüleri ve Teknik Doğrulama Sonuçları

- **Statik & Build Kontrolleri:**
  - `npm run validate:menu` → `7` kategori, `41` ürün, `+₺150`/`+₺260`, `14` aktif vitrin (`0 HATA`)
  - `npx tsc --noEmit` → `0 hata`
  - `npm run lint` → `0 hata / uyarı`
  - `npm run build` → Next.js `16.5.0` static build başarılı
- **Responsive (`320–1920 px`) & Erişilebilirlik:**
  - `10` ekran genişliğinin tamamında `/` ve `/menu` sayfalarında yatay taşma `overflowX: false`
  - `/` (`390`, `1440`) ve `/menu` (`390`, `1440`) DOM erişilebilirlik hatası: `0`
- **E2E & Hero Animasyon Regresyon Testi:**
  - Hero WebGL & video oynatma (`readyState: 4`, `ct: 1.049 → 2.254`), M senkronizasyonu (`mTransformChanged: true`), Duraklat / Devam Et kontrolü doğrulandı.
  - Dijital menü kategori filtreleme, Footer bağlantıları (`tel:`, `wa.me`, Google Maps, Instagram), `Sipariş Hattı`, `MobileNav` çekmecesi ve `/menu → /` dönüşü `0` console, `0` sayfa ve `0` ağ hatası ile geçti.
- **Ekran Görüntüleri:**
  - [home-desktop-top.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3c-final-brand-revision/screenshots/home-desktop-top.png)
  - [home-desktop-accordion.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3c-final-brand-revision/screenshots/home-desktop-accordion.png)
  - [home-desktop-footer.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3c-final-brand-revision/screenshots/home-desktop-footer.png)
  - [menu-desktop-top.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3c-final-brand-revision/screenshots/menu-desktop-top.png)
  - [home-mobile-top.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3c-final-brand-revision/screenshots/home-mobile-top.png)
  - [mobile-drawer-logo.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3c-final-brand-revision/screenshots/mobile-drawer-logo.png)
  - [home-mobile-footer.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3c-final-brand-revision/screenshots/home-mobile-footer.png)
  - [menu-mobile-top.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3c-final-brand-revision/screenshots/menu-mobile-top.png)

---

## 6. Animasyon Kalite Kilidi SHA-256 Doğrulaması

| Dosya | Beklenen (2H Kilidi) SHA-256 | Aşama 3C Sonrası SHA-256 | Durum |
| :--- | :--- | :--- | :---: |
| `HeroSection.tsx` | `E29ADF2FCA3A6A7D3D40B9015D9FC29ECE2644EDE1091BA06495866C9203F2A3` | `E29ADF2FCA3A6A7D3D40B9015D9FC29ECE2644EDE1091BA06495866C9203F2A3` | Eşleşti |
| `burger-stages.ts` | `6B1DBC4F4421527AC85EE612D2BED9FD0F1455E74D9A7ECA0653AF68B04F7DA1` | `6B1DBC4F4421527AC85EE612D2BED9FD0F1455E74D9A7ECA0653AF68B04F7DA1` | Eşleşti |
| `SignatureLine.tsx` | `6E791392FD7252F8728F68469457AE59BB3782B9FBB8812EDBBB2B62F849B436` | `6E791392FD7252F8728F68469457AE59BB3782B9FBB8812EDBBB2B62F849B436` | Eşleşti |
| `SignatureLineStatic.tsx` | `131191537096F127D0D8E90FE604B3ADF05359B2A40F125FBC1BC2D10E5CAC10` | `131191537096F127D0D8E90FE604B3ADF05359B2A40F125FBC1BC2D10E5CAC10` | Eşleşti |
| `SignatureSprite.tsx` | `D64D20B33983CCDC15079AFF46FD425593638F080EE00EBDC495A605C2E5EBD4` | `D64D20B33983CCDC15079AFF46FD425593638F080EE00EBDC495A605C2E5EBD4` | Eşleşti |
| `mavera-burger-new-alpha-stage-Enes.mp4` | `DE7A1662C4375811CDE271CAB6ADA8946658F84A63007C2EA8638376CAEA753D` | `DE7A1662C4375811CDE271CAB6ADA8946658F84A63007C2EA8638376CAEA753D` | Eşleşti |
| `burger-stage-new-poster.webp` | `A15B09492003BC58DBB69E308D31D92DD9671BA128E5AC019591690700B633EE` | `A15B09492003BC58DBB69E308D31D92DD9671BA128E5AC019591690700B633EE` | Eşleşti |
| `burger-stage-new-final.webp` | `454A761CB4693CB06B76B1CBF95D6B341ED75CBDB1E418C8DB39EBFA156AD19D` | `454A761CB4693CB06B76B1CBF95D6B341ED75CBDB1E418C8DB39EBFA156AD19D` | Eşleşti |
