# MAVERA BURGER — AŞAMA 3B: ERİŞİLEBİLİRLİK VE KÜÇÜK EKRAN UYUMLULUĞU RAPORU

**Tarih:** 11 Aralık 2026  
**Durum:** Tamamlandı  
**Doğrulanan Çalışma Portu:** `http://localhost:3001` (`0.0.0.0:3001`, production build)

---

## 1. Kapsam ve Temel İlkeler

Bu aşamada, Aşama 2H ile kilitlenmiş görsel tasarım, animasyon kalitesi ve Aşama 3A sürdürülebilir menü veri mimarisi bozulmadan yalnızca doğrulanmış erişilebilirlik (WCAG 2.2 AA referanslı) ve küçük ekran kullanılabilirlik sorunları ele alınmıştır.

- Marka renk paleti (`#641F2B`, `#F4EBDD`, `#C89A2B`, `#3A2418`), tipografi ve menü fiyatları/içerikleri değiştirilmemiştir.
- `ANIMATION_QUALITY_LOCK.md` kapsamındaki 8 kilitli dosya (`HeroSection.tsx`, `burger-stages.ts`, `SignatureLine*`, video/poster/final varlıkları) değiştirilmemiştir.
- Otomatik Chromium/CDP kontrolleri tam WCAG uyumluluğu garantisi olarak sunulmamaktadır; gerçek fiziksel telefon testleri bu ortamda yapılmamıştır.

---

## 2. Yedekleme Doğrulaması

Değişiklikler öncesinde projenin kaynak, medya, betik ve yapılandırma dosyalarını içeren yedeği oluşturulmuş ve arşiv akış bütünlüğü doğrulanmıştır:

- **Arşiv Yolu:** [mavera-pre-accessibility-2026-12-11.zip](file:///C:/Users/clken/OneDrive/Desktop/Mavera/backups/mavera-pre-accessibility-2026-12-11.zip)
- **Girdi Sayısı:** `129` dosya
- **Sıkıştırılmış Boyut:** `21.720.922` bayt (`23.666.621` bayt sıkıştırılmamış)
- **Bütünlük Durumu:** Tüm giriş akışları okunarak doğrulandı (`ZIP_OK`)
- **SHA-256:** `A80E65A0DE6AF12B6388B95B76F0CB10EA8023E505E39CF85B3FEFF8E896A59F`
- Önceki aşamaların yedek arşivlerine dokunulmamıştır.

---

## 3. Tespit Edilen ve Düzeltilen Gerçek Sorunlar

### 3.1. Renk Kontrastı (WCAG 2.2 AA)

Tailwind CSS v4'ün `oklab` / `color-mix` çıktılarını sRGB'ye çözümleyerek yapılan piksel bazlı kontrast taramasında aşağıdaki doğrulanmış düşük kontrastlı bilgilendirici/etkileşimli metinler saptanmış ve marka paleti dışına çıkmadan yalnızca opaklık değerleri artırılarak düzeltilmiştir:

| Bileşen / Öğe | Konum | Önceki Sınıf & Oran | Yeni Sınıf & Oran | Hedef (WCAG AA) |
| :--- | :--- | :--- | :--- | :--- |
| Kategori filtre sayıları (`41`, `10`, `5`...) | [DigitalMenuClient.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/menu/DigitalMenuClient.tsx#L327-L363) | `text-mavera-coffee/55` (`3.32:1` / `#F4EBDD`) | `text-mavera-coffee/75` (`5.90:1`) | `>= 4.5:1` — **Geçti** |
| Kategori başlığı ürün sayısı (`10 ürün`...) | [DigitalMenuClient.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/menu/DigitalMenuClient.tsx#L95-L97) | `text-mavera-coffee/60` (`3.79:1` / `#F4EBDD`) | `text-mavera-coffee/75` (`5.90:1`) | `>= 4.5:1` — **Geçti** |
| Accordion `/ 14` sayacı & klavye ipucu | [MaveraImageAccordion.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L285-L287) & [satır 488](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L488-L492) | `text-mavera-cream/55` (`4.08:1` / `#641F2B`) | `text-mavera-cream/75` (`6.30:1`) *(mobil sayaç ile uyumlu)* | `>= 4.5:1` — **Geçti** |
| Accordion kapalı şerit numaraları (`01`–`14`) | [MaveraImageAccordion.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L357-L361) & [satır 542](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L542-L546) | `text-mavera-mustard/90` (`4.00:1` / `#641F2B`) | `text-mavera-mustard` (`4.58:1`) | `>= 4.5:1` — **Geçti** |
| Footer marka imzası (`Mavera Burger`) | [Footer.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/layout/Footer.tsx#L162) | `text-mavera-mustard/90` (`4.00:1` / `#641F2B`) | `text-mavera-mustard` (`4.58:1`) | `>= 4.5:1` — **Geçti** |

### 3.2. Accordion Erişilebilir İsim Uyuşmazlığı & `pointercancel` Desteği

- **Erişilebilir İsim (`label-content-name-mismatch`):** Masaüstü Accordion panellerinin açık durumunda görünür etiket `${product.indexLabel} · ${product.category}` (ör. `04 · HAMBURGER`) içerirken `aria-label` içinde kategori adı yer almadığı için 04 (`Tiftik Burger`) ve 06 (`Chili Tiftik Burger`) panellerinde WCAG 2.5.3 Label in Name uyuşmazlığı tespit edilmişti. [MaveraImageAccordion.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L334-L338) satırında `aria-label` içine `· ${product.category}` eklenerek tüm 14 paneldeki `label-content-name-mismatch` bulgusu (`2 -> 0`) giderildi.
- **`onPointerCancel` & Odak Göstergesi:** [MaveraImageAccordion.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L151-L153) içinde `handleMobilePointerCancel` (`pointerGestureRef.current = null`) eklenerek [mobil kaydırma şeridine](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L502-L508) `onPointerCancel` bağlandı; dikey sayfa kaydırmasını bozmamak adına `touch-action` kuralı değiştirilmedi. Mobil önizleme kapatma butonuna (`satır 567`) `focus-visible:outline-2` eklendi.
- Ayrıca [DigitalMenuClient.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/menu/DigitalMenuClient.tsx#L204) içindeki `"Ana Sayfaya Dön"` bağlantısına belirgin `focus-visible` halkası eklendi.

### 3.3. Küçük Ekran & Sabit `Sipariş Hattı` Çakışması

- **`768×1024` Tablet:** `OrderLineWidget` `sm:bottom-[max(1.625rem,...)]` konumu nedeniyle Hero'daki `Hakkımızda` ve `Keşfet` bağlantılarına `3 px` (`67×3` ve `51×3`) değiyordu. Bu boşluk `lg:` kırılımına çekilerek `768×1024` çakışması tamamen sıfırlandı (`0`).
- **`320×568` Çok Dar/Kısa Ekran:** [OrderLineWidget.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/ui/OrderLineWidget.tsx#L53) ve [tetikleyici butona](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/ui/OrderLineWidget.tsx#L140-L152) yalnızca `< 360px` (`max-[359px]:`) için kompakt `44×44` dairesel ikon modu (`<span className="max-[359px]:sr-only">Sipariş Hattı</span>`, `bottom/right: 0.5rem`) uygulandı. Böylece `360px` ve üzeri telefon/masaüstü görünümü birebir korunurken `320×568` ekranda `Sipariş Hattı` genişliği `123 px → 44 px` düşürülerek `Hakkımızda` bağlantısı üzerindeki `60×29 px` örtüşme tamamen kaldırıldı (`Duraklat` ve `Hakkımızda` bütünüyle erişilebilir). Kilitli `HeroSection.tsx` alt satırının (`y: 523–555 px`) yerleşimi nedeniyle `Keşfet` bağlantısının sağ ucunda `36×32 px` kısmî dokunma kalmaktadır (bkz. Bölüm 7).

---

## 4. Değiştirilen Dosyalar

1. [DigitalMenuClient.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/menu/DigitalMenuClient.tsx)
2. [MaveraImageAccordion.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx)
3. [Footer.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/layout/Footer.tsx)
4. [OrderLineWidget.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/ui/OrderLineWidget.tsx)

---

## 5. Ekran Genişliklerine Göre Responsive Test Sonuçları

| Genişlik × Yükseklik | `/` Yatay Taşma | `/menu` Yatay Taşma | Footer Taşma | `OrderLineWidget` Çakışma Durumu |
| :---: | :---: | :---: | :---: | :--- |
| `320 × 568` | Hayır (`320 / 320`) | Hayır (`320 / 320`) | Hayır | `Hakkımızda` temiz (`0`); ikon modunda `Keşfet` ile `36×32` kısmî dokunma (`/menu`: `0`) |
| `360 × 740` | Hayır (`360 / 360`) | Hayır (`360 / 360`) | Hayır | Temiz (`0`) |
| `375 × 667` | Hayır (`375 / 375`) | Hayır (`375 / 375`) | Hayır | Temiz (`0`) |
| `390 × 844` | Hayır (`390 / 390`) | Hayır (`390 / 390`) | Hayır | `/`: Temiz (`0`). `/menu`: `y=0`'da sabit sağ-alt widget, kaydırılabilen kategori çubuğu üzerinde beklenen fixed konum (`12 px`); kaydırmada çubuk üstte sabitlenir |
| `412 × 915` | Hayır (`412 / 412`) | Hayır (`412 / 412`) | Hayır | Temiz (`0`) |
| `430 × 932` | Hayır (`430 / 430`) | Hayır (`430 / 430`) | Hayır | Temiz (`0`) |
| `768 × 1024` | Hayır (`753 / 753`) | Hayır (`753 / 753`) | Hayır | **Düzeltildi** (`3 px → 0`) |
| `1024 × 768` | Hayır (`1009 / 1009`) | Hayır (`1009 / 1009`) | Hayır | Temiz (`0`) |
| `1440 × 900` | Hayır (`1425 / 1425`) | Hayır (`1425 / 1425`) | Hayır | Temiz (`0`) |
| `1920 × 1080` | Hayır (`1905 / 1905`) | Hayır (`1905 / 1905`) | Hayır | Temiz (`0`) |

---

## 6. Teknik, Klavye, `prefers-reduced-motion` ve Görsel Doğrulama Sonuçları

- **Statik & Build Kontrolleri:**
  - `npm run validate:menu` → `7` kategori, `41` ürün, `+₺150` / `+₺260`, `14` aktif vitrin (`0 HATA`)
  - `npx tsc --noEmit` → `0 hata`
  - `npm run lint` → `0 hata / uyarı`
  - `npm run build` → Next.js `16.5.0` static prerender başarılı (`/` ve `/menu` HTTP `200`)
- **Klavye ve ARIA Kontrolleri (Chromium CDP):**
  - **Odak Göstergeleri:** `Tab` / `Shift+Tab` ile test edilen `12` etkileşimli öğenin tamamında (`Ana içeriğe geç`, Logo, Header bağlantıları, `Menüyü Keşfet`, `Duraklat`, `Keşfet`, `Ürünleri İncele`) görünür `:focus-visible` halkası (`2px solid`) doğrulandı.
  - **Accordion Klavye & Dokunmatik:** `14` panelde `Enter` panel `0`'ı açtı, `ArrowRight` panel `1`'e geçti, `Escape` tüm panelleri kapattı. Mobil `pointerdown → pointermove → pointercancel` sonrasında dokunmatik tıklama paneli açtı (`true`) ve kapatma butonu kapattı (`true`).
  - **MobileNav (`390×844`):** `Space` ile açıldı (`aria-expanded="true"`, `role="dialog"`, `aria-modal="true"`, odak `"Menüyü kapat"` butonuna geçti); `Escape` ile kapandı ve odak açma butonuna geri döndü (`focusRestored: true`). *(Not: CDP sentetik `Enter` eventi mobil dokunmatik modda `<MobileNav>` tetikleyicisini tetiklememiş, `Space` ve gerçek click sorunsuz açmıştır.)*
  - **Sipariş Hattı Widget:** `Space` ile panel açıldı (`aria-expanded="true"`), `Escape` ile kapandı ve odak tetikleyici butona döndü (`focusRestored: true`). `tel:+905386881135`, WhatsApp, Google Maps ve Instagram hedefleri doğrulandı.
  - **Dijital Menü (`/menu`):** `7` kategori, `41` ürün (`+3` servis bilgisi maddesiyle DOM `44 <li>`), `+₺150`/`+₺260` seçenekleri korundu; `Space` ile `"Tavuk Burger"` filtresi (`1` kategori, `5` ürün) ve `Enter` ile `"Tümü"` sıfırlaması (`41` ürün) doğrulandı; `"Ana Sayfaya Dön"` odak halkası `2px solid` ve `/` dönüşünde hero videosu oynatımı (`ct: 0.757 → 1.958`) doğrulandı.
  - **Dekoratif SVG'ler:** `SignatureSprite`, `SignatureLine*`, `BrandIcons`, Wave SVG ve `lucide-react` ikonları `aria-hidden="true"` korumalıdır.
  - **Hata Kontrolleri (Normal Mod):** `/` ve `/menu` masaüstü & mobilde `0` console hatası, `0` sayfa hatası, `0` ağ hatası.
- **`prefers-reduced-motion` Değerlendirmesi:**
  - `prefers-reduced-motion: reduce` altında `HeroSection.tsx` statik `ReducedMotionHero` ve `burger-stage-new-final.webp` poster görselini (`alt="Susamlı üst ekmeğiyle tamamlanmış Mavera Burger"`) göstermekte, video ve `Duraklat / Devam Et` kontrolünü gizlemektedir. Accordion geçişleri `motion-reduce:transition-none` (`transitionProperty: none`) ile durmaktadır. Normal modda `Duraklat / Devam Et` klavye ve tıklama ile tam erişilebilirdir (`Animasyonu duraklat` ↔ `Animasyonu devam ettir`).
- **Görsel Karşılaştırma Ekran Görüntüleri:**
  - [home-320x568.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3b-accessibility/screenshots/home-320x568.png) — `Hakkımızda` artık tamamen görünür; widget `44×44` kompakt ikon boyutunda.
  - [home-390x844.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3b-accessibility/screenshots/home-390x844.png) & [home-1440x900.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3b-accessibility/screenshots/home-1440x900.png) — onaylı tasarım birebir korundu.
  - [menu-320x568.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3b-accessibility/screenshots/menu-320x568.png), [menu-390x844.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3b-accessibility/screenshots/menu-390x844.png) & [menu-1440x900.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3b-accessibility/screenshots/menu-1440x900.png) — kategori adet metinleri okunaklı ve marka kimliğiyle uyumlu.
  - [mobile-footer.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3b-accessibility/screenshots/mobile-footer.png) & [desktop-footer.png](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3b-accessibility/screenshots/desktop-footer.png) — Footer bağlantıları ve kontrast temiz.

---

## 7. Uygulanmayan Öneriler ve Kalan Eksikler (Onay Gerektiren Bulgular)

1. **`prefers-reduced-motion: reduce` Altında `HeroSection.tsx` Hydration Hatası (#418) *(Kullanıcı Onayı Bekleyen Bulgu)*:**
   - **Tespit:** [HeroSection.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L375) ve [satır 917–919](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx#L917-L919), SSR'da `null`/video döndürüp istemci ilk hidrasyonunda `useReducedMotion()` sonucuna göre doğrudan `<ReducedMotionHero />` render ettiği için işletim sisteminde *"Hareketi azalt / Reduce motion"* açık olan kullanıcılarda sayfa açılışında **React Minified Error #418 (hydration mismatch)** üretmektedir (React istemci tarafında kurtarıp statik görseli göstermektedir).
   - **Neden Dokunulmadı:** `HeroSection.tsx` animasyon kalite kilidi altındadır. Düzeltme için bir `hasMounted` state'i ile ilk istemci hidrasyonunun SSR DOM'uyla eşleşmesi sağlanabilir; uygulama için ayrıca kullanıcı onayı gereklidir.
2. **Dekoratif `#C89A2B` (Hardal) Sayısal Etiketler (`01`, `02`...) ve `HeroSection` İçi `text-mavera-mustard/90`:**
   - Krem (`#F4EBDD`, `2.19:1`) ve kum (`#E6DCCD`, `1.91:1`) zemin üzerindeki `01`, `02`..`07` dekoratif editoryal numaralar ve `HeroSection.tsx:1008` içindeki `01` etiketi (`text-mavera-mustard/90`, `4.0:1`), marka rengi `#C89A2B`'yi değiştirmeme ve kilitli `HeroSection.tsx`'e müdahale etmeme kararı gereği bilerek korunmuştur.
3. **`320×568` Ekranda `Keşfet` İle `36×32 px` Kısmi Dokunma:**
   - `OrderLineWidget` `44×44` dairesel ikona küçültülmüş olsa da kilitli `HeroSection.tsx` `568 px` dikey yükseklikte taşan içeriği sebebiyle `Keşfet` bağlantısı tam sağ-alt köşeye (`y: 523–555 px`) denk gelmektedir. `Sipariş Hattı`'nı ilk ekrandan gizlemeden bu teması tamamen sıfırlamak, kilitli `HeroSection.tsx` dikey boşluklarının daraltılmasını gerektirir.
4. **Fiziksel Cihaz Doğrulaması:** Gerçek iPhone (iOS Safari) ve Android cihazlarda dokunmatik akıcılık / çentik (safe-area) testi fiziksel cihazda yapılmalıdır.

---

## 8. Animasyon Kalite Kilidi SHA-256 Doğrulaması

| Dosya | Beklenen (2H Kilidi) SHA-256 | Aşama 3B Sonrası SHA-256 | Durum |
| :--- | :--- | :--- | :---: |
| `HeroSection.tsx` | `E29ADF2FCA3A6A7D3D40B9015D9FC29ECE2644EDE1091BA06495866C9203F2A3` | `E29ADF2FCA3A6A7D3D40B9015D9FC29ECE2644EDE1091BA06495866C9203F2A3` | Eşleşti |
| `burger-stages.ts` | `6B1DBC4F4421527AC85EE612D2BED9FD0F1455E74D9A7ECA0653AF68B04F7DA1` | `6B1DBC4F4421527AC85EE612D2BED9FD0F1455E74D9A7ECA0653AF68B04F7DA1` | Eşleşti |
| `SignatureLine.tsx` | `6E791392FD7252F8728F68469457AE59BB3782B9FBB8812EDBBB2B62F849B436` | `6E791392FD7252F8728F68469457AE59BB3782B9FBB8812EDBBB2B62F849B436` | Eşleşti |
| `SignatureLineStatic.tsx` | `131191537096F127D0D8E90FE604B3ADF05359B2A40F125FBC1BC2D10E5CAC10` | `131191537096F127D0D8E90FE604B3ADF05359B2A40F125FBC1BC2D10E5CAC10` | Eşleşti |
| `SignatureSprite.tsx` | `D64D20B33983CCDC15079AFF46FD425593638F080EE00EBDC495A605C2E5EBD4` | `D64D20B33983CCDC15079AFF46FD425593638F080EE00EBDC495A605C2E5EBD4` | Eşleşti |
| `mavera-burger-new-alpha-stage-Enes.mp4` | `DE7A1662C4375811CDE271CAB6ADA8946658F84A63007C2EA8638376CAEA753D` | `DE7A1662C4375811CDE271CAB6ADA8946658F84A63007C2EA8638376CAEA753D` | Eşleşti |
| `burger-stage-new-poster.webp` | `A15B09492003BC58DBB69E308D31D92DD9671BA128E5AC019591690700B633EE` | `A15B09492003BC58DBB69E308D31D92DD9671BA128E5AC019591690700B633EE` | Eşleşti |
| `burger-stage-new-final.webp` | `454A761CB4693CB06B76B1CBF95D6B341ED75CBDB1E418C8DB39EBFA156AD19D` | `454A761CB4693CB06B76B1CBF95D6B341ED75CBDB1E418C8DB39EBFA156AD19D` | Eşleşti |
