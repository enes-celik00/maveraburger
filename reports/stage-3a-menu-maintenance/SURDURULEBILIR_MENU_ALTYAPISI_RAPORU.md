# MAVERA BURGER — AŞAMA 3A: SÜRDÜRÜLEBİLİR MENÜ VE FİYAT GÜNCELLEME ALTYAPISI RAPORU

**Tarih:** 2026-12-11  
**Proje:** Mavera Burger (`Next.js 16.5.0`, `React 19.3.1`, `Turbopack`)  
**Kapsam:** Gelecekteki 5–6 aylık PDF menü ve fiyat güncellemeleri için mevcut merkezi veri mimarisinin denetlenmesi, salt okunur veri bütünlüğü doğrulama scriptinin eklenmesi, yeniden kullanılabilir AI güncelleme promptu ile geliştirici rehberinin hazırlanması ve kilitli animasyon/tasarım/fiyat yapısının korunması.

---

## 1. YEDEKLEME VE BÜTÜNLÜK DOĞRULAMASI

- **Oluşturulan Yedek:** `backups/mavera-pre-menu-maintenance-2026-12-11.zip`
- **Doğrulama (`System.IO.Compression.ZipFile::OpenRead`):**
  - Toplam girdi sayısı: `126`
  - Arşiv boyutu: `21.710.243` bayt (~`20.70 MB`)
  - Sıkıştırılmamış veri: `23.640.862` bayt (~`22.55 MB`)
  - Arşiv SHA-256: `5F6F5AD658DEBACCB1BE9B567EEFC529F3156CBE939E11BB622C81DC5CEDEC1B`
  - Bütünlük sonucu: `ZIP_OK` (tüm girdi akışları okuma hatasız doğrulandı).
- **Önceki Yedekler:** Tamamı dokunulmadan korundu.

---

## 2. MEVCUT MENÜ VERİ MİMARİSİ ANALİZİ

### 2.1. Merkezi Veri Kaynağı (`src/data/menu.ts` & `src/types/menu.ts`)
Tüm dijital menü verileri tek merkezden yönetilmektedir:
- `MENU_UPDATED_AT`: `"20.07.2026"`
- `MENU_CATEGORIES` (`7` kategori): `hamburger` (`10`), `tavuk-burger` (`5`), `tavuk-kase` (`3`), `atistirmalik` (`7`), `ekstralar` (`3`), `icecek` (`7`), `sos` (`6`)
- `MENU_ITEMS` (`41` ürün): `id`, `categoryId`, `name`, `price`, `currency: "₺"`, opsiyonel `description`, `note`, `spiceLevel` (`1..5`), `imageSrc`, `imageAlt`, `isAvailable`
- `MENU_UPGRADES` (`2` yükseltme): `+₺150` (`upgrade-single`), `+₺260` (`upgrade-double`)
- `MENU_SERVICE_NOTES` (`3` servis notu)

### 2.2. Tüketici Bileşenler ve Vitrin Bağıntısı
- [DigitalMenuClient.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/menu/DigitalMenuClient.tsx) ve [menu/page.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/app/menu/page.tsx) (`/menu` rotası): Yalnızca `src/data/menu.ts` tüketir.
- [QrMenuCtaSection.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/QrMenuCtaSection.tsx) (ana sayfa QR menü kutusu): `MENU_ITEMS.length` (`41`), `MENU_CATEGORIES` ve `MENU_UPDATED_AT` değerlerini doğrudan `src/data/menu.ts` üzerinden okur.
- [showcase-products.ts](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/data/showcase-products.ts) (ana sayfa `14` ürünlü Accordion vitrini): `SHOWCASE_PRODUCT_SEEDS` içindeki aktif `14` ürünün tamamı `menuItemId` (`menuMatchStatus: "exact"`) ile `MENU_ITEMS` ve `MENU_CATEGORIES` verilerine bağlıdır; ürün adı, kategori ve içerik bilgisi kopyalanmadan merkezi kaynaktan çözülür.
- **Tekrar Taraması:** `src/` içinde `src/data/menu.ts` dışında sabitlenmiş menü fiyatı, ürün listesi veya güncelleme tarihi bulunmamaktadır.

---

## 3. TESPİT EDİLEN EKSİKLER VE UYGULANAN / UYGULANMAYAN DEĞİŞİKLİKLER

### 3.1. Tespit Edilen Eksikler
1. **Otomatik Veri Bütünlüğü Kontrolü Yoktu:** `tsc --noEmit` tip kontrolü yapsa da yinelenen `id`, negatif/sıfır fiyat, bozuk `imageSrc` veya `showcase-products.ts` içindeki kopuk `menuItemId` referanslarını yakalayan çalışma zamanı/script kontrolü mevcut değildi.
2. **Standart PDF Güncelleme İş Akışı ve Tekrar Kullanılabilir AI Prompt Eksikti:** Gelecekte gelecek PDF menülerin kontrollü karşılaştırma ve onay adımları dokümante edilmemişti.

### 3.2. Uygulanan Değişiklikler
- **[scripts/validate-menu.mjs](file:///C:/Users/clken/OneDrive/Desktop/Mavera/scripts/validate-menu.mjs) (Eklendi):** Mevcut `devDependencies` içindeki `typescript` paketini kullanarak (ek npm bağımlılığı eklemeden) `src/data/menu.ts`, `src/data/showcase-products.ts` ve `src/data/burger-stages.ts` dosyalarını **salt okunur** doğrulayan hafif script oluşturuldu.
- **[package.json](file:///C:/Users/clken/OneDrive/Desktop/Mavera/package.json) (Değiştirildi — yalnızca `scripts`):** `"validate:menu": "node scripts/validate-menu.mjs"` komutu eklendi; bağımlılıklar ve `package-lock.json` değiştirilmedi.
- **[docs/AI_MENU_UPDATE_PROMPT.md](file:///C:/Users/clken/OneDrive/Desktop/Mavera/docs/AI_MENU_UPDATE_PROMPT.md) (Eklendi):** Gelecekte yeni PDF menü geldiğinde Antigravity'ye verilecek hazır Türkçe prompt.
- **[docs/MENU_GUNCELLEME_REHBERI.md](file:///C:/Users/clken/OneDrive/Desktop/Mavera/docs/MENU_GUNCELLEME_REHBERI.md) (Eklendi):** Merkezi şema, fiyat/açıklama/ürün/kategori/yükseltme güncelleme örnekleri, 14 adımlı PDF iş akışı, doğrulama/build komutları, yedekleme/geri dönüş ve QR sürekliliği rehberi.

### 3.3. Gereksiz Bulunduğu İçin Uygulanmayan Değişiklikler
- `src/data/menu.ts`, `src/data/showcase-products.ts`, `src/components/menu/DigitalMenuClient.tsx`, `src/types/menu.ts` ve `src/components/sections/QrMenuCtaSection.tsx` dosyalarında refactor yapılmadı; çünkü mevcut yapı halihazırda tek merkezli, tekrar içermeyen ve ana sayfa vitriniyle ayrımı temiz kurulu durumdadır.
- Admin paneli, veritabanı, CMS veya kullanıcı girişi kurulmadı.

---

## 4. GELECEKTE YENİ PDF MENÜ GELDİĞİNDE İZLENECEK ADIMLAR

1. `docs/AI_MENU_UPDATE_PROMPT.md` içindeki promptu yeni PDF dosyasıyla birlikte Antigravity'ye verin (veya `docs/MENU_GUNCELLEME_REHBERI.md` Bölüm 4'teki 14 adımlı prosedürü uygulayın).
2. AI/geliştirici salt okunur karşılaştırma tablosunu (`fiyat değişimleri`, `açıklama/not değişimleri`, `eklenen/çıkarılan ürünler`, `vitrin menuItemId etkisi`, `belirsiz/okunamayan kalemler`) çıkarıp onayınıza sunar.
3. Onay sonrası tam yedek alınır (`backups/mavera-pre-menu-update-YYYY-MM-DD.zip`) ve onaylanan değişiklikler yalnızca `src/data/menu.ts` (gerekirse yeni kategori slug'ı için `src/types/menu.ts`) içine işlenir.
4. `npm run validate:menu`, `npx tsc --noEmit`, `npm run lint`, `npm run build` ve kilitli animasyon hash kontrolü çalıştırılarak yayınlanır.
5. QR menü bağlantısı daima `/menu` (`https://<onaylanacak-domain>/menu`) olarak sabit kalır.

---

## 5. VERİ DOĞRULAMA SONUÇLARI (`npm run validate:menu`)

- **Güncellenme Tarihi:** `20.07.2026`
- **Kategoriler:** `7` (`01. Hamburger: 10`, `02. Tavuk Burger: 5`, `03. Tavuk Kase: 3`, `04. Atıştırmalık: 7`, `05. Ekstralar: 3`, `06. İçecek: 7`, `07. Sos: 6`)
- **Menü Ürünleri:** `41` (`0` yinelenen ID, `0` boş isim, `0` geçersiz/negatif fiyat, `0` geçersiz kategori)
- **Yükseltmeler:** `upgrade-single (+₺150)`, `upgrade-double (+₺260)`
- **Ana Sayfa Vitrini Tutarlılığı:** `14` aktif Accordion ürünü (tümü `exact` + geçerli `menuItemId`), `8` vitrin dışı ürün; tüm `imageSrc`, `thumbSrc`, `sourceFilename` ve `HERO_VIDEO` medya yolları doğrulandı (`0` hata, `0` uyarı).

---

## 6. ANİMASYON KİLİDİ SHA-256 DOĞRULAMASI

Aşama 2H [ANIMATION_QUALITY_LOCK.md](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2h-final-performance/ANIMATION_QUALITY_LOCK.md) dosyasındaki tüm 8 kilitli dosyanın SHA-256 değerleri birebir korundu:

| Dosya | SHA-256 | Durum |
|---|---|---|
| `src/components/sections/HeroSection.tsx` | `E29ADF2FCA3A6A7D3D40B9015D9FC29ECE2644EDE1091BA06495866C9203F2A3` | **Eşleşti** |
| `src/data/burger-stages.ts` | `6B1DBC4F4421527AC85EE612D2BED9FD0F1455E74D9A7ECA0653AF68B04F7DA1` | **Eşleşti** |
| `src/components/signature/SignatureLine.tsx` | `6E791392FD7252F8728F68469457AE59BB3782B9FBB8812EDBBB2B62F849B436` | **Eşleşti** |
| `src/components/signature/SignatureLineStatic.tsx` | `131191537096F127D0D8E90FE604B3ADF05359B2A40F125FBC1BC2D10E5CAC10` | **Eşleşti** |
| `src/components/signature/SignatureSprite.tsx` | `D64D20B33983CCDC15079AFF46FD425593638F080EE00EBDC495A605C2E5EBD4` | **Eşleşti** |
| `public/videos/mavera-burger-new-alpha-stage-Enes.mp4` | `DE7A1662C4375811CDE271CAB6ADA8946658F84A63007C2EA8638376CAEA753D` | **Eşleşti** |
| `public/images/burger-stage-new-poster.webp` | `A15B09492003BC58DBB69E308D31D92DD9671BA128E5AC019591690700B633EE` | **Eşleşti** |
| `public/images/burger-stage-new-final.webp` | `454A761CB4693CB06B76B1CBF95D6B341ED75CBDB1E418C8DB39EBFA156AD19D` | **Eşleşti** |

---

## 7. TEKNİK DOĞRULAMA SONUÇLARI

| Kontrol | Sonuç |
|---|---|
| `npm run validate:menu` | **Geçti** (`0` hata, `0` uyarı) |
| `npx tsc --noEmit` | **Geçti** (`0` hata) |
| `npm run lint` | **Geçti** (`0` hata/uyarı) |
| `npm run build` | **Geçti** (`/`, `/_not-found`, `/experimental-showcase`, `/menu`) |
| Chrome CDP E2E ([e2e-verification.json](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-3a-menu-maintenance/e2e-verification.json)) | **Geçti** (`0` konsol/hydration/ağ hatası; `41` ürün, `7` kategori filtresi, `+₺150` / `+₺260`, `14` Accordion paneli, Hero video `readyState: 4` & `1.126 -> 2.332 s`, `MobileNav`, `OrderLineWidget`, `"Ana Sayfaya Dön"` doğrulandı) |
| Production Sunucusu (`http://127.0.0.1:3001`) | **Aktif** (`/` ve `/menu` HTTP `200`) |

---

## 8. KALAN YAYIN GEREKSİNİMLERİ

Canlı yayına geçmeden önce tamamlanması gereken maddeler [YAYIN_ONCESI_KALAN_ISLER.md](file:///C:/Users/clken/OneDrive/Desktop/Mavera/reports/stage-2h-final-performance/YAYIN_ONCESI_KALAN_ISLER.md) belgesinde ayrıntılı olarak yer almaktadır:
- Kesinleşen alan adı, Node.js destekli hosting ve TLS/SSL (HTTPS) kurulumu.
- `metadataBase`, `canonical`, `robots.ts`, `sitemap.ts`, `openGraph.images`, `Restaurant` JSON-LD ve yüksek çözünürlüklü uygulama ikonları.
- `next.config.ts` güvenlik başlıkları (`poweredByHeader: false`, `headers()`).
- Yayın öncesi `src/app/experimental-showcase/` rotasının kaldırılması ve `/menu` pasif sayaç kontrastının (`text-mavera-coffee/55` → `/75+`) iyileştirilmesi.
- Basılı QR kodların kalıcı olarak `https://<onaylanacak-domain>/menu` adresine üretilmesi.
