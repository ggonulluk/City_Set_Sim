import { Tile } from '../sim/terrain';
import { Ray } from '../data/raylar';
import type { World } from '../sim/world';

/**
 * Ortam sesi (Not 67): kameranın baktığı yerde ne var? Her şey 0..1.
 * Saf hesap: yalnızca dünyayı okur, ses motoru bundan katman düzeylerini çıkarır.
 */
export interface Ortam {
  /** Görülen alanın ne kadarı su. */
  su: number;
  /** Karaların ne kadarı orman ya da park. */
  doga: number;
  /** Yer üstü tren ya da tramvay ne kadar yakın (1 tam ortada). */
  ray: number;
  /** Görülen alanda vapur iskelesi var mı, ne kadar yakın. */
  vapur: number;
  /** Yükseklik ve uzaklıktan rüzgâr. */
  ruzgar: number;
}

export const ORTAM_YOK: Ortam = { su: 0, doga: 0, ray: 0, vapur: 0, ruzgar: 0 };

/** Ayarlar: katman tavanları ve aynı anda duyulan sürekli katman sayısı. */
export const ORTAM = {
  /** Aynı anda tam düzeyde en çok kaç sürekli katman (ses kalabalığı olmasın). */
  enCok: 3,
  /** Baskın olmayan katmanın kalan payı. */
  kisik: 0.25,
  tavan: { hum: 0.5, deniz: 0.32, ruzgar: 0.22, yaprak: 0.16 },
  /** Ölçüm her kaç karede bir örnek alır (büyük haritada hızlı kalsın). */
  adimBol: 24,
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * cx, cz: görüş merkezi (kare), r: görüş yarıçapı (kare), uzak: 0 yakın .. 1 en uzak yakınlaştırma.
 */
export function ortamOlc(w: World, cx: number, cz: number, r: number, uzak: number): Ortam {
  const N = w.size, t = w.terrain.tiles;
  const adim = Math.max(1, Math.floor((2 * r) / ORTAM.adimBol));
  let su = 0, kara = 0, yesil = 0, yuksek = 0, top = 0;
  const r2 = r * r;
  for (let j = Math.max(0, Math.floor(cz - r)); j < Math.min(N, cz + r); j += adim)
    for (let i = Math.max(0, Math.floor(cx - r)); i < Math.min(N, cx + r); i += adim) {
      const dx = i + 0.5 - cx, dz = j + 0.5 - cz;
      if (dx * dx + dz * dz > r2) continue;
      top++;
      const g = t[j * N + i];
      if (g === Tile.Water) { su++; continue; }
      kara++;
      if (g === Tile.Forest) yesil++;
      else if (g === Tile.Rock || g === Tile.Snow) yuksek++;
      else if (w.buildingAt(i, j)?.service === 'park') yesil++;
    }
  // Tren ve tramvay (metro yer altında, duyulmaz): en yakın baş
  let ray = 0;
  for (const tr of w.railNet.trains) {
    if (tr.kind === Ray.Metro) continue;
    const [x, z] = w.railNet.pose(tr, 0, 1);
    ray = Math.max(ray, 1 - Math.hypot(x - cx, z - cz) / r);
  }
  let vapur = 0;
  for (const [a, b] of w.vapurlar)
    for (const k of [a, b]) vapur = Math.max(vapur, 1 - Math.hypot((k % N) + 0.5 - cx, Math.floor(k / N) + 0.5 - cz) / (r * 1.3));
  return {
    su: top ? su / top : 0,
    doga: kara ? yesil / kara : 0,
    // Uzaktan bakınca tren takırtısı duyulmaz, vapur düdüğü kısık duyulur
    ray: clamp01(ray) * (1 - uzak),
    vapur: clamp01(vapur) * (1 - 0.6 * uzak),
    ruzgar: clamp01(Math.pow(uzak, 1.5) + (kara ? (yuksek / kara) * 0.6 : 0)),
  };
}

/** Sürekli katmanların düzeyleri. */
export interface Karisim { hum: number; deniz: number; ruzgar: number; yaprak: number }

/**
 * Ortamdan sürekli katman düzeyleri. Yalnızca en baskın `ORTAM.enCok` katman tam duyulur,
 * gerisi kısılır: kalabalık olmasın.
 */
export function ortamKarisim(o: Ortam, s: { cars: number; yakinlik: number; night: boolean }): Karisim {
  const T = ORTAM.tavan, y = s.yakinlik;
  const k: Karisim = {
    hum: Math.min(1, s.cars / 150) * T.hum * (0.35 + 0.65 * y),
    deniz: Math.pow(o.su, 0.7) * T.deniz * (0.55 + 0.45 * y),
    ruzgar: o.ruzgar * T.ruzgar,
    yaprak: o.doga * T.yaprak * (0.3 + 0.7 * y) * (s.night ? 0.5 : 1),
  };
  const sira = (Object.keys(k) as (keyof Karisim)[]).sort((a, b) => k[b] - k[a]);
  for (let n = ORTAM.enCok; n < sira.length; n++) k[sira[n]] *= ORTAM.kisik;
  return k;
}
