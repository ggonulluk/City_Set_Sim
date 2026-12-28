import { SUS_SIRASI } from '../data/suslar';
import { Tile, tileAt } from './terrain';
import type { World } from './world';

/** Balık ekmek teknesi (SORULAR 273): kıyıya bağlı su karesinde durur. Suyun üstündeki tek süs. */
export const BALIK_NO = SUS_SIRASI.indexOf('balikEkmek') + 1;
/** Yönler: görüntüdeki süslerle aynı sıra (render/kediEvi.ts SUS_YON). */
const YON: [number, number][] = [[0, 1], [1, 0], [0, -1], [-1, 0]];

/** Teknenin yanaşabileceği kıyılar (yönler): bitişikte bina ve bölge olmayan kara. Yürünen kıyı (kordon, meydan, patika) önce gelir. */
export function tekneKiyilari(w: World, k: number): [number, number][] {
  const i = k % w.size, j = Math.floor(k / w.size);
  const olur = YON.filter(([a, b]) => {
    if (!w.inBounds(i + a, j + b) || tileAt(w.terrain, i + a, j + b) === Tile.Water) return false;
    const m = w.idx(i + a, j + b);
    return !w.buildingAt(i + a, j + b) && !w.zones[m] && !w.rails[m] && !w.isIskele(m);
  });
  const puan = ([a, b]: [number, number]) => { const m = w.idx(i + a, j + b); return w.ground[m] ? 0 : w.paths[m] ? 1 : w.roads[m] ? 3 : 2; };
  return olur.sort((a, b) => puan(a) - puan(b));
}

/** Kare bu su yolunun üstünde mi; çapraz adımda iki yan kare de yoldan sayılır (oradan geçilir, dolarsa yol değişir). */
function yolda(y: number[], k: number, N: number): boolean {
  for (let n = 0; n < y.length; n++) {
    if (y[n] === k) return true;
    const a = y[n], b = y[n + 1], x = k % N, z = Math.floor(k / N);
    if (b === undefined) break;
    const ax = a % N, az = Math.floor(a / N), bx = b % N, bz = Math.floor(b / N);
    if (Math.abs(ax - bx) === 1 && Math.abs(az - bz) === 1 && ((x === ax && z === bz) || (x === bx && z === az))) return true;
  }
  return false;
}

/** Tekne bu kareye neden konamaz: kıyıda değil, dolu (köprü, yapı, başka süs) ya da vapurun ve geminin yolu. Uygunsa null. */
export function tekneRed(w: World, i: number, j: number): 'kiyi' | 'dolu' | 'yol' | null {
  if (!w.inBounds(i, j) || tileAt(w.terrain, i, j) !== Tile.Water) return 'kiyi';
  const k = w.idx(i, j), N = w.size;
  if (w.roads[k] || w.rails[k] || w.decor[k] || w.buildingAt(i, j)) return 'dolu';
  if (w.vapurYollari.some((y) => yolda(y, k, N))) return 'yol';
  // İskelenin önü: vapurlar burada yan yana yanaşır
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (w.inBounds(i + a, j + b) && w.isIskele(k + b * N + a)) return 'yol';
  w.gemi.guncelle(w);
  if ((w.gemi.yol && yolda(w.gemi.yol, k, N)) || w.gemi.limanlar(w).some((s) => Math.max(Math.abs((s % N) - i), Math.abs(Math.floor(s / N) - j)) <= 1)) return 'yol';
  return tekneKiyilari(w, k).length ? null : 'kiyi';
}

/** Dokunulan kare olmuyorsa (kıyıya ya da biraz açığa dokunuldu) bitişikteki uygun su karesi; yoksa dokunulan kare. */
export function tekneYeri(w: World, i: number, j: number): [number, number] {
  if (!tekneRed(w, i, j)) return [i, j];
  for (const r of [1, 2]) {
    let en: [number, number] | null = null, u = Infinity;
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
      const d = Math.hypot(a, b);
      if (d < u && !tekneRed(w, i + a, j + b)) { u = d; en = [i + a, j + b]; }
    }
    if (en) return en;
  }
  return [i, j];
}
