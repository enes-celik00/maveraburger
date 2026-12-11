# MAVERA BURGER — ANİMASYON KALİTE KİLİDİ (AŞAMA 2H)

**Tarih:** 2026-12-11  
**Karar:** Mevcut Hero burger animasyonu fiziksel telefon ve masaüstü cihazlarda kullanıcı tarafından onaylanmıştır. Aşama 2G GPU optimizasyonu kullanıcı kararıyla tamamen iptal edilmiştir; performans puanı uğruna aşağıdaki animasyon mimarisi ve dosyaları **gelecek teknik aşamalarda da değiştirilmeyecektir**.

---

## 1. KRİTİK DOSYALAR VE SHA-256 KİLİDİ

| Dosya | Boyut (Bayt) | Güncel SHA-256 (Aşama 2H) | Aşama 2F Karşılaştırması |
|---|---:|---|---|
| [HeroSection.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/sections/HeroSection.tsx) | `45.115` | `E29ADF2FCA3A6A7D3D40B9015D9FC29ECE2644EDE1091BA06495866C9203F2A3` | **Eşleşti** (2F ile birebir aynı) |
| [burger-stages.ts](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/data/burger-stages.ts) | `1.927` | `6B1DBC4F4421527AC85EE612D2BED9FD0F1455E74D9A7ECA0653AF68B04F7DA1` | İlk kilit kaydı |
| [SignatureLine.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/signature/SignatureLine.tsx) | `3.888` | `6E791392FD7252F8728F68469457AE59BB3782B9FBB8812EDBBB2B62F849B436` | İlk kilit kaydı |
| [SignatureLineStatic.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/signature/SignatureLineStatic.tsx) | `2.327` | `131191537096F127D0D8E90FE604B3ADF05359B2A40F125FBC1BC2D10E5CAC10` | İlk kilit kaydı |
| [SignatureSprite.tsx](file:///C:/Users/clken/OneDrive/Desktop/Mavera/src/components/signature/SignatureSprite.tsx) | `972` | `D64D20B33983CCDC15079AFF46FD425593638F080EE00EBDC495A605C2E5EBD4` | İlk kilit kaydı |
| [mavera-burger-new-alpha-stage-Enes.mp4](file:///C:/Users/clken/OneDrive/Desktop/Mavera/public/videos/mavera-burger-new-alpha-stage-Enes.mp4) | `3.577.825` | `DE7A1662C4375811CDE271CAB6ADA8946658F84A63007C2EA8638376CAEA753D` | **Eşleşti** (2F ile birebir aynı) |
| [burger-stage-new-poster.webp](file:///C:/Users/clken/OneDrive/Desktop/Mavera/public/images/burger-stage-new-poster.webp) | `33.992` | `A15B09492003BC58DBB69E308D31D92DD9671BA128E5AC019591690700B633EE` | İlk kilit kaydı |
| [burger-stage-new-final.webp](file:///C:/Users/clken/OneDrive/Desktop/Mavera/public/images/burger-stage-new-final.webp) | `66.708` | `454A761CB4693CB06B76B1CBF95D6B341ED75CBDB1E418C8DB39EBFA156AD19D` | İlk kilit kaydı |

---

## 2. VİDEO VE GÖRSEL TEKNİK PARAMETRELERİ (`ffprobe` ve `sharp` Doğrulaması)

- **Aktif Hero Video (`public/videos/mavera-burger-new-alpha-stage-Enes.mp4`):**
  - Codec ve renk formatı: `h264`, `yuv420p`
  - Çözünürlük: **`960×1600`** (üst yarı `960×800` RGB renk karesi + alt yarı `960×800` gri tonlamalı alfa kanalı)
  - Kare hızı (FPS): **`30 fps`** (`r_frame_rate: 30/1`, `avg_frame_rate: 30/1`, toplam `273` kare)
  - Video stream bitrate: **`3.141.679 bps`** (`~3142 kbps`); kapsayıcı bitrate: **`3.145.340 bps`** (`~3145 kbps`)
  - Süre: **`9.100000` saniye** (`HERO_VIDEO.durationSeconds = 9.1`)
  - Dosya boyutu: **`3.577.825` bayt** (`~3.41 MiB`)
- **Hero Poster Görseli (`public/images/burger-stage-new-poster.webp`):**
  - `webp`, `960×800`, `4` kanallı alfa destekli (`hasAlpha: true`), `33.992` bayt (`preload` + `fetchPriority="high"`).
- **Final Burger Fallback Görseli (`public/images/burger-stage-new-final.webp`):**
  - `webp`, `960×800`, `4` kanallı alfa destekli (`hasAlpha: true`), `66.708` bayt.

---

## 3. ONAYLI ANİMASYON ALT SİSTEMLERİNİN DURUMU (`HeroSection.tsx`)

1. **WebGL Sahne ve Shader (`satır 26-27, 42-168`):**
   - Sabit `STAGE_WIDTH = 960`, `STAGE_HEIGHT = 800` tamponu (`antialias: false`, `premultipliedAlpha: true`).
   - `FRAG_SHADER`: `#304536` (`MATTE_BG`) matte rengini düzeltme (`un-premultiply`), `0.35 < rawAlpha < 0.96` aralığında 4-komşu alfa daraltma (`aL, aR, aT, aB`), YUV420p koyu kenar ve yeşil taşma temizliği.
2. **M İmzası Senkronizasyonu (`satır 175-250`, `SignatureLine.tsx:41-85`):**
   - `videoProgress` -> `useSpring(videoProgress, { stiffness: 190, damping: 28, mass: 0.35 })` (`smoothProgress`).
   - Arka plandaki büyük `#641F2B` M (`HeroSignatureBackdrop` / `AnimatedHeroSignatureSvg`) `clipPath` içindeki `<motion.path style={{ x: clipX }} />` ile `[-1110, 0]` aralığında soldan sağa progresif açılır; başlık altındaki `SignatureLine mode="scroll"` aynı `smoothProgress` değeriyle senkronize dolum yapar.
3. **5 Aşamalı Anlatım Senkronizasyonu (`burger-stages.ts:26-73`):**
   - `01 Başlangıç` `[0, 0.27)`, `02 Mühür` `[0.27, 0.38)`, `03 Denge` `[0.38, 0.62)`, `04 Doku` `[0.62, 0.77)`, `05 İmza Sunum` `[0.77, 1.01)`.
4. **Duraklatma ve Devam Etme (`satır 752-758, 1212-1239`):**
   - `toggleUserPause` kullanıcı etkileşimiyle oynatmayı duraklatır / kaldığı yerden devam ettirir (`aria-pressed`, `"Animasyonu duraklat"` / `"Animasyonu devam ettir"`).
5. **Stall Watchdog (`satır 31-32, 512-538`):**
   - `STALL_RETRY_MS = 2500` ms video ilerlemesi durduğunda `video.play()` yeniden denemesi; `STALL_FALLBACK_MS = 4800` ms sonunda otomatik `activateStaticFallback()` koruması.
6. **Mobil Fallback ve Kurtarma (`satır 480-489, 760-818, 829-834, 1158-1184`):**
   - iOS Safari uyumu için `muted`, `defaultMuted`, `playsInline`, `webkit-playsinline` ve `opacity-[0.004]` tam boyutlu `<video>` yerleşimi.
   - `webglcontextlost`, autoplay engeli veya stall hâlinde `burger-stage-new-final.webp` (`HERO_VIDEO.fallbackImage`) devreye girer; kullanıcı `"Başlat"` düğmesine tıkladığında `retryPlaybackFromGesture()` canlı oynatmayı tekrar dener. `prefers-reduced-motion: reduce` için `ReducedMotionHero` aktiftir.
7. **30 Saniyelik Bekleme ve Tekrar Oynatma (`satır 28-30, 579-619, 731-743`):**
   - `INITIAL_DELAY_MS = 1000`, `HOLD_DURATION_MS = 30000`, `TRANSITION_HALF_MS = 210`. Video bittiğinde `holding` fazında durur, 30 saniye sonunda yumuşak geçişle başa sarar ve tekrar oynatır.
8. **Ekran Dışındaki İşlem Durdurma Sistemi (`satır 858-908`):**
   - `IntersectionObserver` (`threshold: 0.15`), `document.visibilitychange` ve `window.pageshow` dinleyicileri ile sahne görünür alan veya aktif sekme dışına çıktığında döngü (`stopFrameLoop`) ve video (`video.pause()`) durdurulur; unmount sırasında WebGL texture, buffer, program ve shader kaynakları serbest bırakılır.
