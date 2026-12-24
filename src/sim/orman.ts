import { SU } from '../data/su';
import { KORULUK } from '../data/koruluk';
import { yakinlik } from './refah';
import { Tile } from './terrain';
import type { World } from './world';

/**
 * Orman (Not 117): ağaçlı kareler, temiz hava ve ağaç dikmeye en uygun yer. Saf: yalnızca okur.
 */

/** Ağaçlı kareler (0/1). */
export function agacIzgara(w: World): Uint8Array {
  const N = w.size, g = new Uint8Array(N * N);
  for (const t of w.terrain.trees) g[Math.floor(t.z) * N + Math.floor(t.x)] = 1;
  return g;
}

/** Ağaçlı kare sayısı. */
export function agacliKare(w: World): number {
  let n = 0;
  for (const v of agacIzgara(w)) n += v;
  return n;
}

/** Toplam tablosu: (i, j) çevresindeki R kare içinde kaç işaretli kare var. */
export function pencere(N: number, g: Uint8Array): (i: number, j: number, R: number) => number {
  const W = N + 1, s = new Int32Array(W * W);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) s[(j + 1) * W + i + 1] = (g[j * N + i] ? 1 : 0) + s[j * W + i + 1] + s[(j + 1) * W + i] - s[j * W + i];
  return (i, j, R) => {
    const a = Math.max(0, i - R), b = Math.max(0, j - R), c = Math.min(N, i + R + 1), d = Math.min(N, j + R + 1);
    return s[d * W + c] - s[b * W + c] - s[d * W + a] + s[b * W + a];
  };
}

/** Orman havası alan kareler: yakınında yeterince ağaçlı kare olanlar; koruluğun havası bir kare daha uzağa ulaşır. */
export function temizHava(w: World): (i: number, j: number) => boolean {
  const say = pencere(w.size, agacIzgara(w)), H = SU.orman.hava;
  const kr = w.koruluk.agaclar, uzak = kr && pencere(w.size, kr);
  return (i, j) => say(i, j, H.yaricap) >= H.enAz || (!!uzak && uzak(i, j, H.yaricap + KORULUK.menzil) >= H.enAz);
}

/** Şehrin kapladığı kareler: yol, patika, ray, bina, boyalı bölge. */
function sehirIzgara(w: World): Uint8Array {
  const N = w.size, g = new Uint8Array(N * N);
  for (let k = 0; k < N * N; k++) if (w.roads[k] || w.paths[k] || w.rails[k] || w.zones[k]) g[k] = 1;
  for (const b of w.buildings.values())
    for (let y = 0; y < (b.d ?? b.w ?? 1); y++) for (let x = 0; x < (b.w ?? 1); x++) if (w.inBounds(b.i + x, b.j + y)) g[w.idx(b.i + x, b.j + y)] = 1;
  return g;
}

/**
 * Orman dikmeye en uygun yer: şehrin dışında ama yakınında, başka iş için planlanmamış boş çayır;
 * Doğa diye planlanan yer, dağ eteği ve su kenarı önce. Yer yoksa null.
 */
export function ormanYeri(w: World): [number, number] | null {
  const N = w.size, t = w.terrain, Y = SU.orman.yer, agac = agacIzgara(w);
  const bos = new Uint8Array(N * N), dag = new Uint8Array(N * N);
  for (let k = 0; k < N * N; k++) {
    const tur = t.tiles[k];
    if (tur === Tile.Grass && !agac[k] && w.editGuard.treeOk(k % N, Math.floor(k / N))) bos[k] = 1;
    if (tur === Tile.Water || tur === Tile.Rock || tur === Tile.Snow || t.streams[k]) dag[k] = 1;
  }
  const say = pencere(N, bos), sehir = sehirIzgara(w), sehirde = yakinlik(N, sehir), planli = yakinlik(N, w.plan.kare.map((no) => (no && !w.plan.dogaBolgesi(no) ? 1 : 0))), etek = yakinlik(N, dag);
  let x = 0, z = 0, n = 0;
  for (let k = 0; k < N * N; k++) if (sehir[k]) { x += k % N; z += Math.floor(k / N); n++; }
  if (n) { x /= n; z /= n; } else x = z = N / 2;
  let best: [number, number] | null = null, en = -Infinity;
  for (let j = Y.R; j < N - Y.R; j++) for (let i = Y.R; i < N - Y.R; i++) {
    const yer = say(i, j, Y.R);
    if (yer < Y.enAz || sehirde(i, j, Y.R + 1) || planli(i, j, Y.R)) continue;
    const puan = yer + (sehirde(i, j, Y.yakin) ? 15 : 0) + (etek(i, j, Y.R + 2) ? 8 : 0) + (w.plan.dogaBolgesi(w.plan.kare[j * N + i]) ? 25 : 0) - Math.hypot(i - x, j - z) * 0.2;
    if (puan > en) { en = puan; best = [i, j]; }
  }
  return best;
}

/** Şehre yakın en sık orman (ders bunu gösterir); orman yoksa null. */
export function enSikOrman(w: World): [number, number] | null {
  const N = w.size, agac = agacIzgara(w), say = pencere(N, agac), yakin = yakinlik(N, sehirIzgara(w));
  let best: [number, number] | null = null, en = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    if (!agac[j * N + i]) continue;
    const p = say(i, j, 2) + (yakin(i, j, SU.orman.yer.yakin) ? 25 : 0);
    if (p > en) { en = p; best = [i, j]; }
  }
  return best;
}
