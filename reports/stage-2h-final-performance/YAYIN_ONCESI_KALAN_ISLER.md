# MAVERA BURGER — YAYIN ÖNCESİ KALAN İŞLER VE HAZIRLIK ANALİZİ

**Tarih:** 2026-12-11  
**Kapsam:** Bu belge yalnızca mevcut kod tabanının salt okunur denetiminden çıkarılan yayın öncesi hazırlık maddelerini özetler. Aşama 2H kapsamında hiçbir kod veya yapılandırma değişikliği yapılmamıştır.

---

## 1. MENÜ ÜRÜNLERİ VE FİYATLARININ MERKEZİ VERİ YAPISI

- **Mevcut Durum:** Tüm dijital menü verileri tek merkezden — [src/data/menu.ts](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/data/menu.ts) — yönetilmektedir (`MENU_UPDATED_AT = "20.07.2026"`, `MENU_CATEGORIES` 7 kategori, `MENU_ITEMS` 41 ürün, `MENU_UPGRADES` +₺150 / +₺260, `MENU_SERVICE_NOTES`).
- **Bağlantılar:**
  - `/menu` ([DigitalMenuClient.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/menu/DigitalMenuClient.tsx)) doğrudan `src/data/menu.ts` verisini tüketir.
  - Ana sayfa [QrMenuCtaSection.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/QrMenuCtaSection.tsx) ürün sayısı (`41`) ve kategori listesini doğrudan `menu.ts`'ten alır.
  - Vitrin verisi (`src/data/showcase-products.ts`) `menuItemId` ile bağlıdır; fiyat/isim çoğaltması yoktur.

## 2. GELECEKTE PDF MENÜ ÜZERİNDEN FİYAT GÜNCELLEME SÜRECİ

- **Mevcut Durum:** Yeni bir menü PDF'i geldiğinde `src/data/menu.ts` manuel düzenlenmektedir; proje içinde otomatik PDF okuma/diff betiği bulunmamaktadır.
- **Yayın Sonrası Öneri:** 5–6 ayda bir yapılacak fiyat güncellemelerinde hata riskini sıfırlamak için yalnızca geliştirici tarafında çalıştırılacak küçük bir doğrulama scripti (yeni PDF metnini mevcut `MENU_ITEMS` ile karşılaştırıp değişen fiyatları raporlayan ve toplam ürün/kategori tutarlılığını kontrol eden araç) sonraki bakım aşamasında eklenebilir.

## 3. ERİŞİLEBİLİRLİK EKSİKLERİ

Aşama 1 Lighthouse denetimi ve güncel kaynak kod incelemesine göre (`/` skoru `100`, `/menu` skoru `96`):
1. **Dijital Menü Pasif Kategori Sayaç Kontrastı:** [DigitalMenuClient.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/menu/DigitalMenuClient.tsx#L332-L360) satırlarında pasif kategori butonlarındaki sayı etiketi `text-mavera-coffee/55` sınıfını kullanmaktadır. `#F4EBDD` krem zemin üzerinde kontrast oranı `3.3:1` seviyesindedir (WCAG 2 AA eşiği `4.5:1`); `/75` veya `/80` opaklığına çekilmesi `/menu` erişilebilirliğini `100` seviyesine taşır.
2. **Accordion Buton `aria-label` Uyumu:** [MaveraImageAccordion.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/showcase/MaveraImageAccordion.tsx#L331) masaüstü panel butonlarında görünen metin (`01 · HAMBURGER`) ile `aria-label` metni (`"01. Mavera Burger — ..."`) birebir örtüşmediği için WCAG 2.5.3 (`label-content-name-mismatch`) uyarısı oluşmaktadır.
3. **`320×568` Çok Kısa Ekranda Widget Örtüşmesi:** Aşama 1 ekran görüntüsünde (`320×568`) sağ alt `Sipariş Hattı` düğmesi Hero alt bağlantı satırının sağ kısmına yaklaşmaktadır (`390px` ve üstünde sorun yoktur).

## 4. SEO EKSİKLERİ

[src/app/layout.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/app/layout.tsx) ve `src/app/` incelemesine göre:
- **Mevcutlar:** `lang="tr"`, title template (`%s | MAVERA BURGER`), açıklama, temel `openGraph` ve `twitter` kartları, `favicon.ico`, tutarlı NAP verisi ([src/data/brand.ts](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/data/brand.ts)), `/experimental-showcase` üzerinde `robots: { index: false, follow: false }`.
- **Eksikler (Canlı Domain Kesinleşince Eklenecek):**
  1. `metadataBase` ve sayfa bazlı `alternates.canonical` tanımları henüz yoktur.
  2. `src/app/robots.ts` ve `src/app/sitemap.ts` dosyaları henüz oluşturulmamıştır.
  3. `openGraph.images` ve `twitter.images` sosyal paylaşım görseli tanımlı değildir.
  4. `Restaurant` / `LocalBusiness` **JSON-LD** yapılandırılmış verisi (adres, telefon, Google Maps bağlantısı, çalışma saatleri) henüz eklenmemiştir.
  5. Yüksek çözünürlüklü `icon` / `apple-icon` görselleri domain/marka yayını öncesinde eklenmelidir.

## 5. GÜVENLİK BAŞLIKLARI

Canlı `http://127.0.0.1:3001/` HTTP yanıt başlıkları ve [next.config.ts](file:///C:/Users/clken/OneDrive/Desktop/Mavera/next.config.ts) incelemesine göre:
- Yanıtta **`X-Powered-By: Next.js`** başlığı açık gelmektedir (`poweredByHeader: false` tanımlı değildir).
- `next.config.ts` içinde `headers()` yapılandırması bulunmamaktadır; **`Content-Security-Policy`**, **`X-Content-Type-Options: nosniff`**, **`X-Frame-Options: SAMEORIGIN`**, **`Referrer-Policy: strict-origin-when-cross-origin`** ve **`Permissions-Policy`** başlıkları yayın aşamasında (veya ters vekil/CDN katmanında) eklenmelidir.

## 6. `/experimental-showcase` ROTASININ YAYIN ÖNCESİ KALDIRILMASI

- [src/app/experimental-showcase/page.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/app/experimental-showcase/page.tsx) güncel üretim derlemesinde hâlâ statik rota olarak üretilmekte ve HTTP `200` döndürmektedir (`robots: { index: false, follow: false }` korumalıdır).
- Ana sayfa vitrini (`MaveraImageAccordion`) aynı bileşeni kullandığı için canlı yayın öncesi **yalnızca `src/app/experimental-showcase/` klasörünün** kaldırılması (paylaşılan bileşenlere dokunulmadan) gereksiz önizleme sayfasını temizleyecektir.

## 7. HOSTING VE DOMAIN GEREKSİNİMLERİ

- Proje tamamen statik ön-üretimli (`Static`) Next.js `16.5.0` uygulamasıdır (`4` statik rota); harici veritabanı, CMS veya oturum katmanı yoktur.
- Ancak `<Image>` optimizasyonu (`/_next/image`, ör. `burger-stage-new-poster.webp`, `mavera-interior.webp` ve `MaveraImageAccordion` WebP görselleri) aktif olarak kullanıldığı için **Node.js `>=20` / `24+` destekli Next.js uyumlu bir hosting** (ör. Vercel, Cloud Run, Docker/Node VPS + Nginx) tercih edilmelidir (`output: "export"` statik barındırmada `/_next/image` varsayılan loader'ı çalışmaz).
- Özel alan adı (ör. `maveraburger.com` / `.com.tr`) satın alınıp DNS `A` / `CNAME` kayıtları barındırma ortamına yönlendirilmelidir.

## 8. SSL VE HTTPS

- Fiziksel mobil cihazlarda video oynatma, HTTP/2–3 çoklu font/görsel aktarımı, `tel:` / `wa.me` geçişleri ve arama motoru güvenilirliği için canlı ortamda **geçerli TLS/SSL sertifikası (HTTPS zorunlu yönlendirme + HSTS)** aktif edilmelidir.

## 9. GERÇEK QR MENÜ BAĞLANTISI

- Uygulama içindeki tüm QR yönlendirmeleri (`/menu`) göreli rota üzerinden çalışmaktadır.
- Restoran masalarına ve basılı materyallere yerleştirilecek fiziksel QR kodların, nihai canlı alan adının kesinleşmesiyle birlikte doğrudan **`https://<canli-domain>/menu`** adresine (redirect zinciri olmadan) üretilmesi önerilir. Böylece masa ziyaretçileri tek istekle `/menu` sayfasına ulaşır ve gelecekte `src/data/menu.ts` güncellense bile basılı QR kodlar geçerliliğini korur.
