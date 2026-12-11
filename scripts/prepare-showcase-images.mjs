/**
 * Mavera Burger — Geliştirme Ortamı Ürün Görseli Hazırlama, Alfa Temizliği ve Hizalama Analiz Scripti
 *
 * Kullanım: node scripts/prepare-showcase-images.mjs
 * - `public/images/products/source/` içindeki orijinal görsellere dokunmaz.
 * - Şeffaf arka planlı yüksek çözünürlüklü WebP (`public/images/products/optimized/*.webp`) ve
 *   kapalı panel önizleme WebP'leri (`public/images/products/optimized/thumbs/*.webp`) üretir.
 * - Her görselin gerçek alfa sınırlarını (crown top / bottom / visible aspect) ölçer.
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "public/images/products/source");
const OUT_DIR = path.join(ROOT, "public/images/products/optimized");
const THUMB_DIR = path.join(OUT_DIR, "thumbs");

const FILE_MAP = [
  { src: "Mavera Burger.jpg", slug: "mavera-burger" },
  { src: "Ma_chili.jpg", slug: "ma-chili" },
  { src: "Duble Mavera Burger.jpg", slug: "duble-mavera-burger" },
  { src: "Trüflü Burger.jpg", slug: "truflu-burger" },
  { src: "Tiftik Burger.jpg", slug: "tiftik-burger" },
  { src: "Ma_cherry.jpg", slug: "ma-cherry" },
  { src: "Chili Tiftik Burger.jpg", slug: "chili-tiftik-burger" },
  { src: "Klasik Burger.jpg", slug: "klasik-burger" },
  { src: "Duble Klasik Burger.jpg", slug: "duble-klasik-burger" },
  { src: "Cheeseburger.jpg", slug: "cheeseburger" },
  { src: "Barbekü Burger.jpg", slug: "barbeku-burger" },
  { src: "Mavera Tavuk Burger.jpg", slug: "mavera-tavuk-burger" },
  { src: "Tavuk Burger.jpg", slug: "tavuk-burger" },
  { src: "Chili Tavuk Burger.jpg", slug: "chili-tavuk-burger" },
  { src: "Cheddarlı Tavuk Burger.jpg", slug: "cheddarli-tavuk-burger" },
  { src: "Barbekü Tavuk Burger.jpg", slug: "barbeku-tavuk-burger" },
  // Vitrin dışı tutulan güncel ürünler (merkezi veri için yine hazırlanır)
  { src: "Mega Tiftik Burger.jpg", slug: "mega-tiftik-burger" },
  { src: "Tavuk Kase.jpg", slug: "tavuk-kase" },
  { src: "Mavera Sosyete.jpg", slug: "mavera-sosyete" },
  { src: "Duble Cheeseburger.jpg", slug: "duble-cheeseburger" },
  { src: "Duble Tavuk Burger.jpg", slug: "duble-tavuk-burger" },
  { src: "Duble Cheddarlı Tavuk Burger.jpg", slug: "duble-cheddarli-tavuk-burger" },
];

function lum(r, g, b) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function chroma(r, g, b) {
  return Math.max(r, g, b) - Math.min(r, g, b);
}

function removeStudioWhiteAndShadow(data, w, h, slug) {
  const total = w * h;
  const bgState = new Uint8Array(total); // 0=fg, 1=white bg, 2=floor shadow bg
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isPureWhite = (idx) => {
    const o = idx * 4;
    const r = data[o],
      g = data[o + 1],
      b = data[o + 2];
    return Math.min(r, g, b) >= 238 && chroma(r, g, b) <= 16;
  };

  for (let x = 0; x < w; x++) {
    for (const y of [0, h - 1]) {
      const idx = y * w + x;
      if (!visited[idx] && isPureWhite(idx)) {
        visited[idx] = 1;
        bgState[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }
  for (let y = 0; y < h; y++) {
    for (const x of [0, w - 1]) {
      const idx = y * w + x;
      if (!visited[idx] && isPureWhite(idx)) {
        visited[idx] = 1;
        bgState[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const dx4 = [1, -1, 0, 0];
  const dy4 = [0, 0, 1, -1];
  while (head < tail) {
    const curr = queue[head++];
    const cx = curr % w;
    const cy = (curr - cx) / w;
    for (let k = 0; k < 4; k++) {
      const nx = cx + dx4[k];
      const ny = cy + dy4[k];
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      const nidx = ny * w + nx;
      if (visited[nidx]) continue;
      if (isPureWhite(nidx)) {
        visited[nidx] = 1;
        bgState[nidx] = 1;
        queue[tail++] = nidx;
      }
    }
  }

  let fgMinY = h,
    fgMaxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (bgState[y * w + x] === 0) {
        if (y < fgMinY) fgMinY = y;
        if (y > fgMaxY) fgMaxY = y;
      }
    }
  }

  const Lmap = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const o = i * 4;
    Lmap[i] = lum(data[o], data[o + 1], data[o + 2]);
  }
  const Lsmooth = new Float32Array(total);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0,
        cnt = 0;
      for (let sy = Math.max(0, y - 1); sy <= Math.min(h - 1, y + 1); sy++) {
        for (let sx = Math.max(0, x - 1); sx <= Math.min(w - 1, x + 1); sx++) {
          sum += Lmap[sy * w + sx];
          cnt++;
        }
      }
      Lsmooth[y * w + x] = sum / cnt;
    }
  }

  const isBowl = slug === "tavuk-kase";
  const isBlackBun = slug === "ma-cherry" || slug === "ma-chili";

  // Pass 2: Smooth floor-shadow BFS
  head = 0;
  tail = 0;
  const shadowStartY = isBowl
    ? Math.floor(fgMinY + (fgMaxY - fgMinY) * 0.5)
    : slug === "mavera-sosyete"
      ? Math.floor(fgMinY + (fgMaxY - fgMinY) * 0.35)
      : Math.floor(fgMinY + (fgMaxY - fgMinY) * 0.72);

  for (let y = shadowStartY; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (bgState[idx] === 1) {
        for (let k = 0; k < 4; k++) {
          const nx = x + dx4[k];
          const ny = y + dy4[k];
          if (nx >= 0 && nx < w && ny >= 0 && ny < h && bgState[ny * w + nx] === 0) {
            queue[tail++] = idx;
            break;
          }
        }
      }
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const cx = curr % w;
    const cy = (curr - cx) / w;
    const cL = Lsmooth[curr];

    for (let k = 0; k < 4; k++) {
      const nx = cx + dx4[k];
      const ny = cy + dy4[k];
      if (nx < 0 || nx >= w || ny < shadowStartY || ny >= h) continue;
      const nidx = ny * w + nx;
      if (bgState[nidx] !== 0) continue;

      const no = nidx * 4;
      const r = data[no],
        g = data[no + 1],
        b = data[no + 2];
      const nL = Lsmooth[nidx];
      const nC = chroma(r, g, b);

      let min3 = 255,
        max3 = 0;
      for (let sy = Math.max(0, ny - 1); sy <= Math.min(h - 1, ny + 1); sy++) {
        for (let sx = Math.max(0, nx - 1); sx <= Math.min(w - 1, nx + 1); sx++) {
          const v = Lsmooth[sy * w + sx];
          if (v < min3) min3 = v;
          if (v > max3) max3 = v;
        }
      }
      const localRange = max3 - min3;
      if (Math.abs(cL - nL) > 10) continue;

      if (isBowl) {
        if (nL < 145 || nC > 18 || localRange > 10) continue;
        if (nx > w * 0.8 && ny < 1690 && nL < 224) continue;
        if (nL < 196 && b >= r - 1 && !(ny >= 1745 && nx >= 1340 && nL >= 176))
          continue;
      } else if (isBlackBun) {
        // Black bun lower cheek has L<135 and very low chroma; shadow outside dark crease is L>=150
        if (nL < 148 || nC > 24 || localRange > 11) continue;
      } else if (slug === "mavera-sosyete") {
        if (nL < 114 || nC > 37 || localRange > 11) continue;
      } else {
        if (nL < 142 || nC > 46 || localRange > 13) continue;
        if (nC > 38 && (nL < 168 || localRange > 9)) continue;
        if (nC > 26 && (nL < 158 || localRange > 10)) continue;
      }

      bgState[nidx] = 2;
      queue[tail++] = nidx;
    }
  }

  // Pass 2b: Clean subtle contact-shadow crescent right below the bottom bun's dark contact trough
  // Median-smoothed across horizontal neighbors so interior bun pixels are never nicked!
  if (!isBowl && slug !== "mavera-sosyete") {
    const contactZoneY = Math.floor(fgMinY + (fgMaxY - fgMinY) * 0.82);
    const rawCut = new Int32Array(w).fill(-1);
    for (let x = 0; x < w; x++) {
      let lowestFg = -1;
      for (let y = h - 1; y >= contactZoneY; y--) {
        if (bgState[y * w + x] === 0) {
          lowestFg = y;
          break;
        }
      }
      if (lowestFg < 0) continue;

      // Find the dark contact crease within 54px above lowestFg
      let minTroughY = -1;
      let minTroughL = 999;
      for (let y = Math.max(contactZoneY, lowestFg - 54); y <= lowestFg; y++) {
        if (bgState[y * w + x] !== 0) continue;
        const lv = Lsmooth[y * w + x];
        if (lv < minTroughL) {
          minTroughL = lv;
          minTroughY = y;
        }
      }

      // Only trim below the contact crease if it is a genuine dark contact line AND pixels below rise toward bright shadow
      if (
        minTroughY >= 0 &&
        minTroughY < lowestFg - 1 &&
        minTroughL < (isBlackBun ? 128 : 154)
      ) {
        const belowL = Lsmooth[lowestFg * w + x];
        const oLow = (lowestFg * w + x) * 4;
        const rbDiff = data[oLow] - data[oLow + 2];
        if (belowL > minTroughL + 8 && (isBlackBun || rbDiff <= 68)) {
          rawCut[x] = minTroughY + 2;
        } else {
          rawCut[x] = lowestFg + 1;
        }
      } else {
        rawCut[x] = lowestFg + 1;
      }
    }

    // Median-smooth rawCut horizontally (+/- 4px) and remove warm-bounced or gray shadow below cutY
    for (let x = 0; x < w; x++) {
      if (rawCut[x] < 0) continue;
      const vals = [];
      for (let sx = Math.max(0, x - 4); sx <= Math.min(w - 1, x + 4); sx++) {
        if (rawCut[sx] >= 0) vals.push(rawCut[sx]);
      }
      vals.sort((a, b) => a - b);
      const cutY = vals[Math.floor(vals.length / 2)];
      for (let y = cutY; y < h; y++) {
        const idx = y * w + x;
        if (bgState[idx] !== 0) continue;
        const o = idx * 4;
        const rb = data[o] - data[o + 2];
        if (isBlackBun ? chroma(data[o], data[o + 1], data[o + 2]) <= 26 : rb <= 68) {
          bgState[idx] = 2;
        }
      }
    }
  }

  // Pass 2c: Keep only main connected foreground component (drops detached shadow slivers)
  const cvis = new Uint8Array(total);
  let best = null;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = y * w + x;
      if (bgState[si] !== 0 || cvis[si]) continue;
      const comp = [];
      let ch = 0;
      cvis[si] = 1;
      comp.push(si);
      while (ch < comp.length) {
        const c = comp[ch++];
        const cx = c % w;
        const cy = (c - cx) / w;
        for (let k = 0; k < 4; k++) {
          const nx = cx + dx4[k];
          const ny = cy + dy4[k];
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const ni = ny * w + nx;
          if (bgState[ni] === 0 && !cvis[ni]) {
            cvis[ni] = 1;
            comp.push(ni);
          }
        }
      }
      if (!best || comp.length > best.length) {
        if (best && best.length < 4000) {
          for (const p of best) bgState[p] = 2;
        }
        best = comp;
      } else if (comp.length < 4000) {
        for (const p of comp) bgState[p] = 2;
      }
    }
  }

  // Pass 3: Enclosed pure-white fry pockets (kibrit patates gaps)
  const compVisited = new Uint8Array(total);
  for (let y = fgMinY; y <= fgMaxY; y++) {
    for (let x = 0; x < w; x++) {
      const startIdx = y * w + x;
      if (bgState[startIdx] !== 0 || compVisited[startIdx]) continue;
      const so = startIdx * 4;
      const sr = data[so],
        sg = data[so + 1],
        sb = data[so + 2];
      if (Math.min(sr, sg, sb) < 244 || chroma(sr, sg, sb) > 10) continue;

      const pocket = [];
      let pHead = 0;
      compVisited[startIdx] = 1;
      pocket.push(startIdx);
      let touchesFood = false;

      while (pHead < pocket.length) {
        const c = pocket[pHead++];
        if (pocket.length > 18000) break;
        const cx = c % w;
        const cy = (c - cx) / w;
        for (let k = 0; k < 4; k++) {
          const nx = cx + dx4[k];
          const ny = cy + dy4[k];
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const nidx = ny * w + nx;
          if (bgState[nidx] !== 0 || compVisited[nidx]) continue;
          const no = nidx * 4;
          const r = data[no],
            g = data[no + 1],
            b = data[no + 2];
          if (Math.min(r, g, b) >= 242 && chroma(r, g, b) <= 12) {
            compVisited[nidx] = 1;
            pocket.push(nidx);
          } else if (lum(r, g, b) < 220 && chroma(r, g, b) > 20) {
            touchesFood = true;
          }
        }
      }

      if (pocket.length <= 18000 && pocket.length >= 4 && touchesFood) {
        for (const p of pocket) bgState[p] = 1;
      }
    }
  }

  // Pass 4: Distance field (up to 3px) for smooth edge feathering & white/gray halo decontamination
  const distToBg = new Uint8Array(total).fill(255);
  head = 0;
  tail = 0;
  for (let i = 0; i < total; i++) {
    if (bgState[i] !== 0) {
      distToBg[i] = 0;
      queue[tail++] = i;
    }
  }
  while (head < tail) {
    const curr = queue[head++];
    const d = distToBg[curr];
    if (d >= 3) continue;
    const cx = curr % w;
    const cy = (curr - cx) / w;
    for (let k = 0; k < 4; k++) {
      const nx = cx + dx4[k];
      const ny = cy + dy4[k];
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      const nidx = ny * w + nx;
      if (distToBg[nidx] > d + 1) {
        distToBg[nidx] = d + 1;
        queue[tail++] = nidx;
      }
    }
  }

  const bottomRimStartY = Math.floor(fgMinY + (fgMaxY - fgMinY) * 0.8);

  for (let i = 0; i < total; i++) {
    const d = distToBg[i];
    const o = i * 4;
    if (d === 0) {
      data[o + 3] = 0;
      continue;
    }
    if (d <= 3) {
      const cy = Math.floor(i / w);
      const isBottomRim = !isBowl && cy >= bottomRimStartY;
      const r = data[o],
        g = data[o + 1],
        b = data[o + 2];
      const L = Lmap[i];
      const C = chroma(r, g, b);

      let a = 255;
      if (d === 1) {
        if (L > 180 && C < 30) {
          a = Math.round(Math.max(0, Math.min(255, ((248 - L) / 72) * 255)));
        } else if (isBottomRim && L > 188 && C < 62) {
          // Local warm-bounce studio edge defringe restricted strictly to lower bottom-bun boundary
          a = Math.round(Math.max(0, Math.min(185, ((238 - L) / 52) * 185)));
        } else if (L > 218) {
          a = Math.round(Math.max(30, Math.min(255, ((254 - L) / 42) * 255)));
        } else {
          a = 212;
        }
      } else if (d === 2) {
        if (L > 205 && C < 26) {
          a = Math.round(Math.max(50, Math.min(255, ((250 - L) / 50) * 255)));
        } else if (isBottomRim && L > 196 && C < 58) {
          a = Math.round(Math.max(70, Math.min(240, ((242 - L) / 46) * 240)));
        } else if (L > 232) {
          a = Math.round(Math.max(110, Math.min(255, ((255 - L) / 28) * 255)));
        }
      } else if (d === 3) {
        if (L > 224 && C < 22) {
          a = Math.round(Math.max(140, Math.min(255, ((252 - L) / 32) * 255)));
        }
      }

      if (a > 0 && a < 255) {
        // Color decontamination against white studio backdrop + neighbor inward color pull
        const af = a / 255;
        const bw = 1 - af;
        let rf = Math.max(0, Math.min(255, (r - bw * 255) / Math.max(0.28, af)));
        let gf = Math.max(0, Math.min(255, (g - bw * 255) / Math.max(0.28, af)));
        let bf = Math.max(0, Math.min(255, (b - bw * 255) / Math.max(0.28, af)));

        // Pull authentic bun crust tone from nearest solid interior neighbor when pale edge spill remains
        const paleLimit = isBottomRim ? 60 : 28;
        const lumaLimit = isBottomRim ? 168 : 155;
        if (lum(rf, gf, bf) > lumaLimit && chroma(rf, gf, bf) < paleLimit) {
          const cx = i % w;
          let sr = 0,
            sg = 0,
            sb = 0,
            scnt = 0;
          for (let sy = Math.max(0, cy - 4); sy <= Math.min(h - 1, cy + 4); sy++) {
            for (let sx = Math.max(0, cx - 4); sx <= Math.min(w - 1, cx + 4); sx++) {
              const si = sy * w + sx;
              if (distToBg[si] >= 3 && Lmap[si] < 195) {
                const so = si * 4;
                sr += data[so];
                sg += data[so + 1];
                sb += data[so + 2];
                scnt++;
              }
            }
          }
          if (scnt > 0) {
            const wInner = isBottomRim ? 0.78 : 0.65;
            rf = Math.round(rf * (1 - wInner) + (sr / scnt) * wInner);
            gf = Math.round(gf * (1 - wInner) + (sg / scnt) * wInner);
            bf = Math.round(bf * (1 - wInner) + (sb / scnt) * wInner);
          }
        }
        data[o] = Math.round(rf);
        data[o + 1] = Math.round(gf);
        data[o + 2] = Math.round(bf);
      }
      data[o + 3] = a;
    } else {
      data[o + 3] = 255;
    }
  }

  // Pass 5: RGB Edge Bleed / Dilation into alpha===0 pixels (prevents WebP YUV420 white/gray edge bleed)
  // First clear all alpha===0 pixels to 0,0,0 then dilate solid edge RGB outward by 4px
  for (let i = 0; i < total; i++) {
    if (data[i * 4 + 3] === 0) {
      data[i * 4] = 0;
      data[i * 4 + 1] = 0;
      data[i * 4 + 2] = 0;
    }
  }
  const rgbReady = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    if (data[i * 4 + 3] > 20) rgbReady[i] = 1;
  }
  for (let step = 0; step < 4; step++) {
    const nextReady = new Uint8Array(rgbReady);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (rgbReady[idx]) continue;
        let sr = 0,
          sg = 0,
          sb = 0,
          cnt = 0;
        for (let k = 0; k < 4; k++) {
          const nx = x + dx4[k];
          const ny = y + dy4[k];
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const ni = ny * w + nx;
          if (rgbReady[ni]) {
            const no = ni * 4;
            sr += data[no];
            sg += data[no + 1];
            sb += data[no + 2];
            cnt++;
          }
        }
        if (cnt > 0) {
          const o = idx * 4;
          data[o] = Math.round(sr / cnt);
          data[o + 1] = Math.round(sg / cnt);
          data[o + 2] = Math.round(sb / cnt);
          nextReady[idx] = 1;
        }
      }
    }
    rgbReady.set(nextReady);
  }
}

function measureAlphaBounds(data, w, h, threshold = 24) {
  let minX = w,
    maxX = 0,
    minY = h,
    maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > threshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    visibleW: maxX - minX + 1,
    visibleH: maxY - minY + 1,
  };
}

async function processAll() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(THUMB_DIR, { recursive: true });

  const metrics = [];

  for (const entry of FILE_MAP) {
    const srcPath = path.join(SRC_DIR, entry.src);
    if (!fs.existsSync(srcPath)) {
      console.warn("Missing source:", entry.src);
      continue;
    }

    const image = sharp(srcPath);
    const meta = await image.metadata();
    const { data, info } = await image
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const w = info.width;
    const h = info.height;

    if (meta.format !== "png") {
      removeStudioWhiteAndShadow(data, w, h, entry.slug);
    } else {
      // Ma_chili.jpg is RGBA PNG; clean faint alpha dust (<12) and defringe bright semi-transparent pixels
      for (let i = 0; i < w * h; i++) {
        const o = i * 4;
        const a = data[o + 3];
        if (a < 12) {
          data[o + 3] = 0;
        } else if (a < 245) {
          const r = data[o],
            g = data[o + 1],
            b = data[o + 2];
          if (lum(r, g, b) > 195 && chroma(r, g, b) < 28) {
            const af = a / 255;
            const bw = 1 - af;
            data[o] = Math.max(0, Math.min(255, Math.round((r - bw * 255) / Math.max(0.28, af))));
            data[o + 1] = Math.max(0, Math.min(255, Math.round((g - bw * 255) / Math.max(0.28, af))));
            data[o + 2] = Math.max(0, Math.min(255, Math.round((b - bw * 255) / Math.max(0.28, af))));
          }
        }
      }
    }

    // Tight crop directly to actual product alpha bounds (zero arbitrary whitespace!)
    // Use minimal uniform 12px transparent margin so anti-aliased edge pixels never clip on resize.
    const bounds = measureAlphaBounds(data, w, h, 20);
    const pad = 12;
    const croppedPng = await sharp(data, {
      raw: { width: w, height: h, channels: 4 },
    })
      .extract({
        left: bounds.minX,
        top: bounds.minY,
        width: bounds.visibleW,
        height: bounds.visibleH,
      })
      .extend({
        top: pad,
        bottom: pad,
        left: pad,
        right: pad,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .png()
      .toBuffer();

    const paddedW = bounds.visibleW + pad * 2;
    const paddedH = bounds.visibleH + pad * 2;
    const targetMax = 1100;
    const scale = targetMax / Math.max(paddedW, paddedH);
    const outW = Math.round(paddedW * scale);
    const outH = Math.round(paddedH * scale);

    const resized = sharp(croppedPng).resize(outW, outH, {
      kernel: sharp.kernel.lanczos3,
    });

    let webpBuf = await resized
      .clone()
      .webp({ quality: 88, alphaQuality: 100, effort: 6 })
      .toBuffer();

    if (webpBuf.length > 245 * 1024) {
      webpBuf = await resized
        .clone()
        .webp({ quality: 83, alphaQuality: 100, effort: 6 })
        .toBuffer();
    }

    const outPath = path.join(OUT_DIR, `${entry.slug}.webp`);
    fs.writeFileSync(outPath, webpBuf);

    // Lightweight 420px strip variant for closed panels
    const thumbBuf = await sharp(croppedPng)
      .resize(420, 420, { fit: "inside", kernel: sharp.kernel.lanczos3 })
      .webp({ quality: 76, alphaQuality: 92, effort: 6 })
      .toBuffer();
    fs.writeFileSync(path.join(THUMB_DIR, `${entry.slug}.webp`), thumbBuf);

    // Measure actual tight alpha bounds of final WebP (so alignment math is 100% exact)
    const { data: finalRaw, info: finalInfo } = await sharp(outPath)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const finalBounds = measureAlphaBounds(
      finalRaw,
      finalInfo.width,
      finalInfo.height,
      24
    );

    const entryMetrics = {
      slug: entry.slug,
      src: entry.src,
      width: finalInfo.width,
      height: finalInfo.height,
      topPadPx: finalBounds.minY,
      bottomPadPx: finalInfo.height - 1 - finalBounds.maxY,
      visibleRatio: Number(
        (finalBounds.visibleW / finalBounds.visibleH).toFixed(4)
      ),
      srcBytes: fs.statSync(srcPath).size,
      webpBytes: webpBuf.length,
      thumbBytes: thumbBuf.length,
    };
    metrics.push(entryMetrics);
    console.log(
      `${entry.slug}.webp | ${entryMetrics.width}x${entryMetrics.height} | topPad=${entryMetrics.topPadPx} botPad=${entryMetrics.bottomPadPx} | webp=${(entryMetrics.webpBytes / 1024).toFixed(1)}KB thumb=${(entryMetrics.thumbBytes / 1024).toFixed(1)}KB`
    );
  }

  return metrics;
}

processAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
