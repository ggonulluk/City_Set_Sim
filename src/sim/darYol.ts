import { DAR_YOL } from '../data/ogutler';
import { RoadType } from '../data/yollar';
import { DIRS, type World } from './world';

/**
 * Tıkalı dar yolun tamamı (SORULAR 234): kavşaktan kavşağa, kuyruk kavşağın öte yanında da sürüyorsa oraya da.
 * Tek kareyi genişletmek kuyruğu bir sonraki dar kareye kaydırır; çocuk bütün yolu bir kerede görsün. Saf.
 */
export function darYol(w: World, k0: number): number[] {
  const t = w.traffic, N = w.size, tur = w.roads[k0];
  if (!tur || tur >= RoadType.Bulvar) return [];
  const komsu = (k: number): number[] => {
    const out: number[] = [];
    for (const [di, dj] of DIRS) {
      const i = (k % N) + di, j = Math.floor(k / N) + dj;
      if (!w.inBounds(i, j)) continue;
      const m = j * N + i, eksen = di ? 1 : 0;
      if (w.roads[m] === tur && (w.stepOk(k, eksen, m) || w.stepOk(m, eksen, k))) out.push(m);
    }
    return out;
  };
  const alinan = new Set<number>([k0]);
  /** Bu kareden sıradaki kavşağa kadar yol parçası (kavşak dahil). */
  const parca = (once: number, k: number): number[] => {
    const out: number[] = [], gorulen = new Set([once]);
    for (let q: number | undefined = k; q !== undefined && !alinan.has(q) && !gorulen.has(q);) {
      out.push(q); gorulen.add(q);
      if (t.isJunctionTile(q)) break;
      q = komsu(q).find((m) => !gorulen.has(m));
    }
    return out;
  };
  const kuyruk: number[] = [];
  const ekle = (p: number[]) => {
    for (const k of p) alinan.add(k);
    const son = p[p.length - 1];
    if (son !== undefined && t.isJunctionTile(son)) kuyruk.push(son);
  };
  if (t.isJunctionTile(k0)) kuyruk.push(k0);
  else for (const m of komsu(k0)) ekle(parca(k0, m));
  while (kuyruk.length && alinan.size < DAR_YOL.enCok) {
    const kav = kuyruk.shift()!;
    for (const m of komsu(kav)) {
      const p = parca(kav, m);
      if (p.length && p.reduce((n, k) => n + t.load[k], 0) / p.length >= DAR_YOL.dolu) ekle(p);
    }
  }
  return [...alinan];
}
