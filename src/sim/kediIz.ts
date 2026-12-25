import { KEDI } from '../data/olaylar';
import { hash2 } from './rng';
import { nodePos } from './traffic';
import { Tile, tileAt } from './terrain';
import type { Building } from './world';
import type { World } from './world';

/** Pati izi yolu (SORULAR 208): evin önünden kediye; kareler yol bozuldu mu diye bakmak içindir. */
export interface KediIz { yol: [number, number][]; kareler: number[] }

/**
 * Kayıp kedinin yeri ve oraya giden kaldırım yolu. Yer olay kimliğinden seçilir, rastgelelik akışına dokunmaz.
 * Çevrede yürünür yer yoksa null: olay eskisi gibi ekiple çözülür.
 */
export function kediIzi(w: World, b: Building, sec: number): KediIz | null {
  const N = w.size, from = w.walkAccess(b);
  if (from < 0) return null;
  const bi = from % N, bj = Math.floor(from / N), aday: number[] = [];
  for (let j = Math.max(0, bj - KEDI.enUzak); j <= Math.min(N - 1, bj + KEDI.enUzak); j++) for (let i = Math.max(0, bi - KEDI.enUzak); i <= Math.min(N - 1, bi + KEDI.enUzak); i++) {
    const u = Math.abs(i - bi) + Math.abs(j - bj), k = j * N + i;
    if (u >= KEDI.enYakin && u <= KEDI.enUzak && w.traffic.yurunur(k) && acik(w, k)) aday.push(k);
  }
  aday.sort((a, c) => hash2(a, sec) - hash2(c, sec) || a - c);
  for (const k of aday.slice(0, KEDI.dene)) {
    const dugum = w.traffic.walkGraph(w.traffic.doorNodes(b, from), new Set([0, 1, 2, 3].map((q) => k * 4 + q)), k);
    if (!dugum || dugum.length < 3 || dugum.length > KEDI.enUzak * 5) continue;
    const kareler = [...new Set(dugum.map((n) => n >> 2))];
    if (!kareler.every((x) => acik(w, x))) continue; // köprü ve tünelden geçen iz görünmez
    return { yol: dugum.map((n) => nodePos(w, n)), kareler };
  }
  return null;
}

function acik(w: World, k: number): boolean {
  return !w.tunnels[k] && !w.viaduct[k] && !w.rails[k] && tileAt(w.terrain, k % w.size, Math.floor(k / w.size)) !== Tile.Water;
}

/** İz hâlâ geçerli mi (yol yıkılınca ya da üstüne bina gelince bozulur). */
export const izSaglam = (w: World, iz: KediIz): boolean => iz.kareler.every((k) => w.traffic.yurunur(k) && acik(w, k));
