# MAVERA BURGER — GELİŞTİRİCİ MENÜ VE FİYAT GÜNCELLEME REHBERİ

Bu rehber, Mavera Burger web sitesinde 5–6 ayda bir gelen yeni PDF menü güncellemelerinin minimum teknik müdahaleyle, hatasız ve mevcut tasarım/animasyon kilidini bozmadan nasıl uygulanacağını açıklar.

---

## 1. MERKEZİ MENÜ VERİ MİMARİSİ

Projedeki tüm dijital menü verileri tek merkezden yönetilir:

- **Ana Veri Dosyası:** `src/data/menu.ts`
- **Tip Tanımları:** `src/types/menu.ts`
- **Doğrulama Scripti:** `scripts/validate-menu.mjs` (`npm run validate:menu`)

### Veri Akışı
- `src/components/menu/DigitalMenuClient.tsx` (`/menu` sayfası) tüm ürünleri, kategorileri, acılık ölçeklerini, servis notlarını ve tarihi doğrudan `src/data/menu.ts` üzerinden okur.
- `src/app/menu/page.tsx` menü yükseltme seçeneklerini (`MENU_UPGRADES`) ve güncelleme tarihini (`MENU_UPDATED_AT`) `src/data/menu.ts` üzerinden alır.
- `src/components/sections/QrMenuCtaSection.tsx` (ana sayfadaki QR menü davet kutusu) toplam ürün sayısını (`MENU_ITEMS.length`), kategorileri ve tarihi doğrudan `src/data/menu.ts` üzerinden hesaplar.
- `src/data/showcase-products.ts` (ana sayfa `14` ürünlü Accordion vitrini) ürün adlarını, kategorilerini ve açıklamalarını `menuItemId` alanı ile `src/data/menu.ts` içinden otomatik çeker. **Vitrin seçkisi yalnızca `inAccordion` / `accordionOrder` ile belirlenir; menüye yeni ürün eklemek vitrini kendiliğinden değiştirmez.**

---

## 2. VERİ ŞEMASI (`src/types/menu.ts` ve `src/data/menu.ts`)

| Sabit / Tip | Açıklama | Zorunlu Alanlar |
|---|---|---|
| `MENU_UPDATED_AT` | Menü sağ üstte ve meta açıklamada gösterilen tarih | `"GG.AA.YYYY"` formatında metin (örn. `"20.07.2026"`) |
| `MENU_CATEGORIES` (`MenuCategory[]`) | Sıralı 7 menü kategorisi | `id`, `slug`, `indexLabel` (`"01"`..`"07"`), `title`, opsiyonel `note` |
| `MENU_ITEMS` (`MenuItem[]`) | Sıralı menü ürünleri | `id` (benzersiz kebab-case), `categoryId`, `name`, `price` (pozitif sayı), `currency: "₺"`, opsiyonel `description`, `note`, `spiceLevel` (`1..5`), `imageSrc`, `imageAlt`, `isAvailable` |
| `MENU_UPGRADES` (`MenuUpgradeOption[]`) | Menüye yükseltme şeritleri | `id`, `price` (pozitif sayı), `currency: "₺"`, `headline`, `includes` |
| `MENU_SERVICE_NOTES` (`string[]`) | Yükseltme bandı altındaki servis notları | Boş olmayan bilgilendirme metinleri |

---

## 3. GÜNCELLEME ÖRNEKLERİ (`src/data/menu.ts`)

### 3.1. Fiyat Değiştirme Örneği
İlgili ürünü `id` değerinden bulun ve yalnızca `price` (gerekirse `MENU_UPDATED_AT`) alanını güncelleyin. **`id` değerini kesinlikle değiştirmeyin.**

```ts
  {
    id: "mavera-burger",
    categoryId: "hamburger",
    name: "Mavera Burger",
    price: 490, // Eski: 450
    currency: "₺",
    spiceLevel: 3,
    description:
      "hamburger köftesi, özel sos (orta acı), cheddar, karamelize soğan, kibrit patates, turşu",
  },
```

### 3.2. Ürün Açıklaması / Not / Acılık Değiştirme Örneği
```ts
  {
    id: "tiftik-burger",
    categoryId: "hamburger",
    name: "Tiftik Burger",
    price: 575,
    currency: "₺",
    description:
      "tiftik kaburga eti (80g), cheddar, barbekü sos, karamelize soğan, kibrit patates, turşu",
  },
```

### 3.3. Yeni Ürün Ekleme Prosedürü
1. Ürünün ekleneceği kategorinin bölümünü (`// ── 01. HAMBURGER ...`) bulun.
2. Türkçe karakter kullanmadan benzersiz, kebab-case bir `id` belirleyin (örn. `"fume-burger"`).
3. Kategori içindeki sıralamada doğru konuma nesneyi ekleyin:

```ts
  {
    id: "fume-burger",
    categoryId: "hamburger",
    name: "Füme Burger",
    price: 510,
    currency: "₺",
    description: "hamburger köftesi, füme et, cheddar, karamelize soğan, turşu",
  },
```
4. Ana sayfadaki `14` ürünlü Accordion vitrini müşteri onaylıdır; yeni ürün yalnızca `/menu` sayfasında görünür, `src/data/showcase-products.ts` içine otomatik eklenmez.

### 3.4. Ürün Kaldırma Prosedürü
1. Kaldırılacak ürünün `id` değerini `src/data/showcase-products.ts` içinde arayın (`menuItemId` referansı var mı kontrol edin).
2. Eğer `src/data/showcase-products.ts` içinde `inAccordion: true` olan bir ürüne bağlıysa silmeden önce vitrin kararını netleştirin; `npm run validate:menu` bozuk `menuItemId` referansını hemen yakalayacaktır.
3. Vitrin bağımlılığı yoksa ilgili nesneyi `MENU_ITEMS` dizisinden kaldırın.

### 3.5. Kategori Güncelleme Prosedürü
- Mevcut bir kategorinin adını veya dipnotunu (`note`) değiştirmek için `MENU_CATEGORIES` içindeki ilgili kaydı güncelleyin.
- Yeni bir kategori eklenecekse:
  1. `src/types/menu.ts` içindeki `MenuCategorySlug` birleşim tipine yeni slug'ı ekleyin.
  2. `src/data/menu.ts` içindeki `MENU_CATEGORIES` dizisine `id`, `slug` (ikisi aynı olmalı), sıradaki `indexLabel` (`"08"`) ve `title` ile ekleyin.

### 3.6. Yükseltme Fiyatı Değiştirme Prosedürü
`src/data/menu.ts` sonundaki `MENU_UPGRADES` dizisinde `price` veya `includes` alanını güncelleyin:

```ts
export const MENU_UPGRADES: MenuUpgradeOption[] = [
  {
    id: "upgrade-single",
    price: 170, // Eski: 150
    currency: "₺",
    headline: "Fark ile ürünlerinizi menüye çevirebilirsiniz.",
    includes: "+4 soğan halkası, kutu içecek",
  },
  // ...
];
```

---

## 4. PDF MENÜ KARŞILAŞTIRMA İŞ AKIŞI (14 ADIM)

Yeni bir PDF menü ulaştığında şu sırayı izleyin (veya `docs/AI_MENU_UPDATE_PROMPT.md` metniyle AI asistana uygulatın):

1. Mevcut çalışan sürümün tam yedeğini alın (bkz. Bölüm 6).
2. Yeni PDF menü içeriğini satır satır inceleyin (fiyatlar, açıklamalar, gramajlar, acılık biberi, kategori notları, yükseltmeler, servis notları, tarih).
3. PDF'teki ürünleri mevcut `id` ve `name` değerleriyle eşleştirin.
4. Eski ve yeni fiyatları karşılaştırın.
5. Yeni eklenen ürünleri belirleyin.
6. Kaldırılan ürünleri belirleyin.
7. Açıklaması, notu veya acılık seviyesi değişen ürünleri belirleyin.
8. Kategori ve `+₺150` / `+₺260` yükseltme fiyatı değişikliklerini belirleyin.
9. PDF'ten net okunamayan veya eşleşmeyen kayıtları tahmin etmeden onay için işaretleyin.
10. Değişiklik manifesti (özet tablo) hazırlayıp onaylayın.
11. Onaylanan değişiklikleri yalnızca `src/data/menu.ts` (gerekirse `src/types/menu.ts`) içine uygulayın ve `MENU_UPDATED_AT` tarihini güncelleyin.
12. Veri doğrulama, TypeScript, lint ve görsel/işlevsel kontrolleri çalıştırın.
13. Production build oluşturun ve yerel sunucuda kontrol edin.
14. Güncellenmiş sürümü yayınlamaya hazır hale getirin.

---

## 5. DOĞRULAMA VE PRODUCTION BUILD KOMUTLARI

Her güncelleme sonrasında sırasıyla çalıştırın:

```powershell
# 1. Salt okunur menü, kategori, fiyat, görsel ve vitrin referans kontrolü
npm run validate:menu

# 2. TypeScript tip kontrolü
npx tsc --noEmit

# 3. ESLint kod kontrolü
npm run lint

# 4. Production build oluşturma
npm run build

# 5. Yerel production sunucusunda doğrulama (ör. port 3001)
npx next start -p 3001
```

Ayrıca kilitli animasyon dosyalarının (`reports/stage-2h-final-performance/ANIMATION_QUALITY_LOCK.md`) değişmediğini doğrulayın:

```powershell
Get-FileHash "src/components/sections/HeroSection.tsx" -Algorithm SHA256
Get-FileHash "public/videos/mavera-burger-new-alpha-stage-Enes.mp4" -Algorithm SHA256
```

---

## 6. YEDEKLEME VE GERİ DÖNÜŞ PROSEDÜRÜ

### Güncelleme Öncesi Yedek Alma (PowerShell)
Önceki yedeklere dokunmadan yeni tarihli yedek oluşturun (`node_modules`, `.next`, `backups`, `reports` hariç):

```powershell
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$root = (Get-Location).Path
$zipPath = Join-Path $root "backups\mavera-pre-menu-update-$(Get-Date -Format 'yyyy-MM-dd').zip"
$zip = [System.IO.Compression.ZipFile]::Open($zipPath, [System.IO.Compression.ZipArchiveMode]::Create)
foreach ($f in @(".gitignore","AGENTS.md","eslint.config.mjs","next.config.ts","next-env.d.ts","package.json","package-lock.json","README.md","tsconfig.json")) {
  $full = Join-Path $root $f
  if (Test-Path $full) {
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $full, $f, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
}
foreach ($dir in @("public","scripts","src")) {
  Get-ChildItem -Path (Join-Path $root $dir) -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring($root.Length + 1)
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
}
$zip.Dispose()
```

### Geri Dönüş (Rollback)
Hatalı bir güncelleme hâlinde yalnızca `src/data/menu.ts` (ve varsa `src/types/menu.ts`) dosyasını son onaylı yedek arşivinden (`backups/mavera-final-performance-approved-2026-12-11.zip` veya aldığınız ön-güncelleme yedeğinden) geri yükleyip `npm run validate:menu && npm run build` çalıştırmanız yeterlidir.

---

## 7. QR MENÜ SÜREKLİLİĞİ VE YAYINLAMA NOTLARI

- Dijital menü rotası daima **`/menu`** olarak kalmalıdır.
- Alan adı kesinleştiğinde QR kodların kalıcı hedefi **`https://<onaylanacak-domain>/menu`** olmalıdır; fiyat veya ürün değişikliklerinde QR kodların yeniden basılması gerekmez.
- Güncellenen paketi canlı ortama almadan önce `npm run validate:menu`, `npx tsc --noEmit`, `npm run lint` ve `npm run build` adımlarının temiz geçtiğinden, ayrıca `/menu` sayfasında güncellenen fiyatların masaüstü ve mobilde doğru göründüğünden emin olun.
- Yayın öncesi genel hazırlık maddeleri (güvenlik başlıkları, SEO meta verileri, `/experimental-showcase` rotası, hosting ve SSL/HTTPS) için `reports/stage-2h-final-performance/YAYIN_ONCESI_KALAN_ISLER.md` belgesine bakın.
