import { BOS_BOLGE, type BosNeden } from '../data/bosBolge';
import { TICKS_PER_HOUR } from './world';
import type { World } from './world';

export interface BosSimge { i: number; j: number; neden: BosNeden }

/**
 * Not 59: uzun süredir boş kalan bölge karelerinin nedeni, her hücrede (4×4) bir tane.
 * Hücrede en çok görülen neden seçilir, simge o nedenli ilk karenin üstüne konur. Saf: yalnızca okur.
 */
export function bosSimgeler(w: World): BosSimge[] {
  const N = w.size, H = BOS_BOLGE.hucre, sinir = w.tick - BOS_BOLGE.simgeSaat * TICKS_PER_HOUR;
  const hucre = new Map<number, { say: Map<BosNeden, number>; yer: Map<BosNeden, number> }>();
  const engel = [0, 1, 2, 3].map((z) => (z ? w.talepEngel(z) : null));
  for (let k = 0; k < w.zones.length; k++) {
    const z = w.zones[k];
    if (!z || w.zoneTick[k] > sinir) continue;
    const i = k % N, j = Math.floor(k / N);
    if (w.buildingAt(i, j)) continue;
    const neden: BosNeden | null = w.roadFacing(i, j) < 0 ? 'yolUzak' : engel[z];
    if (!neden) continue;
    const c = Math.floor(i / H) * 1000 + Math.floor(j / H);
    let h = hucre.get(c);
    if (!h) hucre.set(c, (h = { say: new Map(), yer: new Map() }));
    h.say.set(neden, (h.say.get(neden) ?? 0) + 1);
    if (!h.yer.has(neden)) h.yer.set(neden, k);
  }
  const out: BosSimge[] = [];
  for (const h of hucre.values()) {
    const neden = [...h.say].sort((a, b) => b[1] - a[1])[0][0];
    const k = h.yer.get(neden)!;
    out.push({ i: k % N, j: Math.floor(k / N), neden });
  }
  return out;
}

/** Bu karelerden yola uzak olanlar (boyarken uyarı için). */
export function yolaUzak(w: World, tiles: [number, number][]): [number, number][] {
  return tiles.filter(([i, j]) => w.inBounds(i, j) && w.roadFacing(i, j) < 0);
}
