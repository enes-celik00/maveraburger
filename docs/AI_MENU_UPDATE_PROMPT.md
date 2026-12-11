# MAVERA BURGER — YENİDEN KULLANILABİLİR YAPAY ZEKÂ MENÜ GÜNCELLEME PROMPTU

Aşağıdaki prompt metnini gelecekte işletmeden yeni bir menü PDF'i geldiğinde doğrudan kopyalayıp yeni PDF dosyasıyla (veya yolunu belirterek) Antigravity'ye verebilirsiniz.

---

```markdown
# GÖREV: MAVERA BURGER DİJİTAL MENÜ VE FİYAT GÜNCELLEMESİ (PDF KARŞILAŞTIRMALI)

Eklediğim / belirttiğim yeni menü PDF dosyasını mevcut Mavera Burger dijital menü verileriyle karşılaştır ve yalnızca onaylayacağım değişiklikleri kontrollü biçimde uygula.

## 1. PROJE BAĞLAMI VE GERÇEK VERİ DOSYALARI

Bu projede menü verileri tek merkezden yönetilmektedir:
- **Merkezi menü verisi:** `src/data/menu.ts`
  - `MENU_UPDATED_AT` (GG.AA.YYYY formatında güncelleme tarihi)
  - `MENU_CATEGORIES` (kategori sırası, `id`, `slug`, `indexLabel`, `title`, opsiyonel `note`)
  - `MENU_ITEMS` (tüm ürünler: `id`, `categoryId`, `name`, `price`, `currency: "₺"`, opsiyonel `description`, `note`, `spiceLevel`, `imageSrc`, `imageAlt`, `isAvailable`)
  - `MENU_UPGRADES` (menüye yükseltme seçenekleri ve fiyatları)
  - `MENU_SERVICE_NOTES` (servis ve patates notları)
- **Tip tanımları:** `src/types/menu.ts`
- **Dijital menü bileşeni ve rotası:** `src/components/menu/DigitalMenuClient.tsx`, `src/app/menu/page.tsx` (`/menu` rotası sabit kalmalıdır)
- **Ana sayfa QR menü özeti:** `src/components/sections/QrMenuCtaSection.tsx` (ürün sayısını ve kategorileri doğrudan `src/data/menu.ts` içinden okur)
- **Ana sayfa vitrini (Accordion):** `src/data/showcase-products.ts` (`menuItemId` üzerinden `MENU_ITEMS` ve `MENU_CATEGORIES` verilerini otomatik çeker; `inAccordion` seçkisi değiştirilmemelidir)
- **Veri doğrulama scripti:** `scripts/validate-menu.mjs` (`npm run validate:menu`)
- **Animasyon ve tasarım kilidi:** `reports/stage-2h-final-performance/ANIMATION_QUALITY_LOCK.md`

## 2. ZORUNLU KURALLAR VE DOKUNULMAYACAK ALANLAR

1. **Onaysız değişiklik yapma:** Önce yalnızca PDF ile mevcut veriyi karşılaştırıp değişiklik manifestini tablo hâlinde sun; ben açıkça onay verene kadar hiçbir dosyayı düzenleme.
2. **Tahmin yürütme:** PDF'ten kesin okunamayan, silik, çelişkili veya belirsiz fiyat, gramaj, acılık ya da ürün adını tahmin etme; mutlaka "Belirsiz / Onay Bekleyen" listesinde sor.
3. **Mevcut kimlik ve bağlantıları koru:**
   - Mevcut ürünlerin `id` değerlerini değiştirme (özellikle `src/data/showcase-products.ts` içindeki `menuItemId` referansları bozulmamalıdır).
   - Kullanıcının onayı olmadan kategori sırasını veya ürün sırasını değiştirme.
   - Yeni eklenen ürünleri kendiliğinden ana sayfa Accordion vitrinine (`src/data/showcase-products.ts`) ekleme.
   - Eğer bir ürün menüden kaldırılıyorsa ve `src/data/showcase-products.ts` içinde `menuItemId` olarak referans veriliyorsa, bunu özellikle raporla ve nasıl ele alınacağını sor.
4. **Kilitli dosyaları ve tasarımı koru:**
   - `HeroSection.tsx`, `burger-stages.ts`, `SignatureLine.tsx`, `SignatureLineStatic.tsx`, `SignatureSprite.tsx`, aktif hero videosu (`public/videos/mavera-burger-new-alpha-stage-Enes.mp4`), poster ve fallback görsellerine KESİNLİKLE dokunma.
   - Marka renkleri, fontlar, Accordion tasarımı, dijital menü tasarımı, navbar, iletişim alanı, Sipariş Hattı ve `/menu` URL'sini değiştirme.
   - Yeni npm paketi kurma, GitHub işlemi yapma, önceki yedekleri silme.

## 3. İZLENECEK ZORUNLU İŞ AKIŞI

### Aşama A — Salt Okunur Karşılaştırma ve Onay Sunumu (Düzenleme Yok)
1. Yeni PDF menü içeriğini satır satır incele (ürün adları, fiyatlar, açıklamalar, acılık biber sayısı, dipnotlar, kategori adları/notları, menü yükseltme fiyatları, servis notları ve tarih).
2. `src/data/menu.ts` içindeki mevcut ürünlerle benzersiz `id` ve ürün adına göre eşleştir.
3. Aşağıdaki tabloları net biçimde raporla:
   - **Fiyatı Değişen Ürünler:** `ID | Kategori | Ürün Adı | Eski Fiyat (₺) | Yeni Fiyat (₺) | Fark`
   - **Açıklaması / Notu / Acılık Seviyesi Değişen Ürünler:** `ID | Alan | Eski Değer | Yeni Değer`
   - **Yeni Eklenen Ürünler:** `Önerilen ID | Kategori | Ürün Adı | Fiyat (₺) | Açıklama | Acılık`
   - **Kaldırılan / PDF'te Bulunmayan Ürünler:** `ID | Kategori | Ürün Adı | Eski Fiyat (₺) | Vitrin Bağımlılığı (Var/Yok)`
   - **Kategori, Yükseltme (`MENU_UPGRADES`), Servis Notu ve Tarih (`MENU_UPDATED_AT`) Değişiklikleri**
   - **Belirsiz / Okunamayan / Eşleşmeyen Öğeler**
4. **Dur ve geliştirici onayını bekle.**

### Aşama B — Onay Sonrası Kontrollü Uygulama ve Doğrulama
Onay verdiğimde sırasıyla şunları uygula:
1. Düzenleme öncesinde tam yedek oluştur (`backups/mavera-pre-menu-update-YYYY-MM-DD.zip`) ve `System.IO.Compression.ZipFile` ile bütünlüğünü doğrula (önceki yedeklere dokunma).
2. Onaylanan değişiklikleri yalnızca `src/data/menu.ts` dosyasına (yeni kategori açılırsa `src/types/menu.ts`'e) uygula.
3. Kilitli animasyon dosyalarının (`HeroSection.tsx` ve hero videosu başta olmak üzere) SHA-256 değerlerinin değişmediğini doğrula.
4. Sırasıyla şu kontrolleri çalıştır:
   - `npm run validate:menu`
   - `npx tsc --noEmit`
   - `npm run lint`
   - `npm run build`
5. Production sunucusunda `/`, `/menu`, güncellenen ürün/fiyatlar, kategori filtreleme, yükseltme seçenekleri, 14 ürünlü Accordion ve konsol/ağ hatasızlığını doğrula.
6. Öncesi/sonrası değişiklik özetini ve doğrulama çıktılarını raporla.
```
