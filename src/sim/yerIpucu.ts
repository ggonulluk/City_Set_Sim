import { GOL } from '../data/baraj';
import { gercekYerde, HIZMETLER, hizmetVar, type HizmetId } from '../data/hizmetler';
import { istanbulKare } from '../data/istanbulYer';
import { Tile, tileAt } from './terrain';
import type { World } from './world';

/** Not 131: yeri seçici yapı mı (kıyı, kar, kaya ya da havalimanı gibi büyük düz alan isteyen). Restoran, tenis kortu hemen her yere kurulur. */
export function yeriSecici(id: HizmetId): boolean {
  const d = HIZMETLER[id];
  return !!(d.kiyi || d.kar || d.kaya || d.rayYani || (d.duzle && d.boyut * (d.uzun ?? d.boyut) >= 8));
}

/** Haritanın bu payından çoğuna kurulabiliyorsa ipucu gösterilmez (her yer parlarsa bir şey anlatmaz). */
export const IPUCU_PAY = 0.35;

/** Şehirde bu yapı kurulu ve tek mi (ikinci kez kurulamaz: ipucu gereksiz). */
const tekVar = (w: World, id: HizmetId): boolean => !!HIZMETLER[id].tek && w.serviceCount(id) > 0;

/** Su kıyısından `r` kareden uzak olmayan kareler (kıyı yapılarını ararken bütün haritayı denememek için). */
function kiyiSeridi(w: World, r: number): Uint8Array {
  const n = w.size, su = new Uint8Array(n * n), out = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (w.nearWaterArea(i, j, 1, 1)) su[j * n + i] = 1;
  for (let k = 0; k < n * n; k++) {
    if (!su[k]) continue;
    const i = k % n, j = Math.floor(k / n);
    for (let y = Math.max(0, j - r); y <= Math.min(n - 1, j + r); y++) for (let x = Math.max(0, i - r); x <= Math.min(n - 1, i + r); x++) out[y * n + x] = 1;
  }
  return out;
}

/**
 * Not 131: bu yapının kurulabileceği kareler: oraya dokununca gerçekten kurulur (kurma aracının kuralı, `hizmetYeri`).
 * Büyük haritada havalimanı taraması uzun sürebilir; satır satır ilerler ki ekran takılmasın.
 */
export class YerTarama {
  readonly kareler: number[] = [];
  private satir = 0;
  private serit: Uint8Array | null = null;
  bitti: boolean;

  constructor(private w: World, readonly id: HizmetId) {
    const d = HIZMETLER[id];
    this.bitti = !yeriSecici(id) || !hizmetVar(id, w.cag, w.map) || tekVar(w, id);
    if (!this.bitti && d.kiyi) this.serit = kiyiSeridi(w, (d.uzun ?? d.boyut) + (d.ada || (id === 'baraj' && GOL.acik) ? 2 : 1));
  }

  /** En çok `adim` satır ilerle; tarama bitince true. */
  ilerle(adim = Infinity): boolean {
    const w = this.w, n = w.size;
    for (; adim > 0 && !this.bitti; adim--) {
      const j = this.satir++;
      for (let i = 0; i < n; i++) if ((!this.serit || this.serit[j * n + i]) && !w.hizmetYeri(i, j, this.id).why) this.kareler.push(j * n + i);
      if (this.satir < n) continue;
      this.bitti = true;
      if (this.kareler.length > n * n * IPUCU_PAY) this.kareler.length = 0;
    }
    return this.bitti;
  }
}

/** Not 131: ikonik yapının gerçek yerinde, dokununca "Doğru yer!" dedirten boş kareler. */
export function gercekKareler(w: World, id: HizmetId): number[] {
  const g = HIZMETLER[id].gercekYer, n = w.size, out: number[] = [];
  if (!g || !hizmetVar(id, w.cag, w.map) || tekVar(w, id)) return out;
  const [x, z] = istanbulKare(g[0], g[1], n), r = Math.ceil(n * 0.05) + 9;
  for (let j = Math.max(0, Math.floor(z) - r); j < Math.min(n, z + r); j++) for (let i = Math.max(0, Math.floor(x) - r); i < Math.min(n, x + r); i++) {
    const y = w.hizmetYeri(i, j, id);
    if (!y.why && gercekYerde(id, y.i, y.j, n)) out.push(j * n + i);
  }
  return HIZMETLER[id].ada ? out : ayniYaka(w, out, x, z);
}

/**
 * "Doğru yer" yarıçapı boğazı ve Haliç'i aşabilir; ipucu yanlış yakayı göstermesin.
 * Gerçek noktaya en yakın kareden su geçmeden (karadan) ulaşılan kareler kalır.
 */
function ayniYaka(w: World, l: number[], x: number, z: number): number[] {
  if (!l.length) return l;
  const n = w.size, uzak = (k: number) => Math.hypot((k % n) + 0.5 - x, Math.floor(k / n) + 0.5 - z);
  const bas = l.reduce((en, k) => (uzak(k) < uzak(en) ? k : en), l[0]), sinir = Math.max(...l.map(uzak)) + 2;
  const gor = new Set([bas]), yigin = [bas];
  while (yigin.length) {
    const k = yigin.pop()!, i = k % n, j = Math.floor(k / n);
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
      const m = b * n + a;
      if (!w.inBounds(a, b) || gor.has(m) || uzak(m) > sinir || tileAt(w.terrain, a, b) === Tile.Water) continue;
      gor.add(m); yigin.push(m);
    }
  }
  return l.filter((k) => gor.has(k));
}
