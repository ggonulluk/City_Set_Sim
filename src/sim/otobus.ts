import { OTOBUS, type DurakRed, type DurakSonuc } from '../data/otobus';
import { OTOYOL } from '../data/yollar';
import { bilesenler } from './tekYon';
import { Tile, tileAt } from './terrain';
import type { World } from './world';

/** Bu kareye otobüs durağı neden konamaz (null: konur). mevcut: duran durağın hâlâ geçerli olup olmadığına bakılır. */
export function otobusRed(w: World, i: number, j: number, mevcut = false): DurakRed | null {
  if (!w.inBounds(i, j)) return 'yol';
  const k = w.idx(i, j);
  if (!w.roads[k]) return 'yol';
  if (w.tunnels[k]) return 'tunel';
  if (w.viaduct[k] || w.rampaOf(k) >= 0 || tileAt(w.terrain, i, j) === Tile.Water) return 'kopru';
  if (w.roads[k] === OTOYOL.tur) return 'otoyol';
  const m = w.roadMask(i, j);
  // Düz yol: bağlantılar tek eksende (çıkmaz sokağın ucu da olur)
  if (!m || ((m & 0b1010) !== 0 && (m & 0b0101) !== 0) || w.levelCrossing(i, j)) return 'duz';
  if (w.crossings[k] || w.yayaUst[k]) return 'gecit';
  if (w.stops[k]) return 'ray';
  if (mevcut) return null;
  if (w.otobus[k]) return 'yakin';
  const [di, dj] = m & 0b1010 ? [1, 0] : [0, 1];
  for (const s of [1, -1]) for (let n = 1; n <= OTOBUS.ara; n++) {
    const x = i + di * n * s, y = j + dj * n * s;
    if (!w.inBounds(x, y) || !w.isRoad(x, y)) break;
    if (w.otobus[w.idx(x, y)]) return 'yakin';
  }
  return null;
}

/**
 * Birbirine gidip gelinebilen durakların turları (en az iki durak). Sıra kendiliğinden kurulur:
 * ilk duraktan başlayıp hep en yakın gidilmemiş durağa; son duraktan başa dönülür.
 */
export function durakTurlari(size: number, otobus: ArrayLike<number>, roads: ArrayLike<number>, gecer: (a: number, b: number) => boolean): number[][] {
  const hepsi: number[] = [];
  for (let k = 0; k < size * size; k++) if (otobus[k] && roads[k]) hepsi.push(k);
  if (hepsi.length < 2) return [];
  const comp = bilesenler(size, roads, gecer), grup = new Map<number, number[]>();
  for (const k of hepsi) (grup.get(comp[k]) ?? grup.set(comp[k], []).get(comp[k])!).push(k);
  const uzak = (a: number, b: number) => Math.abs(a % size - b % size) + Math.abs(Math.floor(a / size) - Math.floor(b / size));
  return [...grup.values()].filter((g) => g.length > 1).map((g) => {
    const kalan = g.slice(1), tur = [g[0]];
    while (kalan.length) {
      const son = tur[tur.length - 1];
      let b = 0;
      for (let n = 1; n < kalan.length; n++) if (uzak(son, kalan[n]) < uzak(son, kalan[b])) b = n;
      tur.push(kalan.splice(b, 1)[0]);
    }
    return tur;
  });
}

/** Yeni konan duraktan sonra oyuncuya ne söylenir (null: söylenecek bir şey yok). */
export function durakSonuc(w: World, k: number): DurakSonuc | null {
  if (!w.serviceCount('belediye')) return 'belediye';
  const n = w.otobusDuraklari().length;
  if (n < 2) return 'birDaha';
  const turlar = w.otobusTurlari();
  if (!turlar.some((t) => t.includes(k))) return 'bagsiz';
  return turlar.reduce((a, t) => a + t.length, 0) === 2 ? 'basladi' : null;
}
