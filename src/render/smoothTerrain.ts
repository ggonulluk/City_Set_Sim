import { BALIK_NO } from '../sim/tekne';
import { cornerHeight, heightAt, type Terrain } from '../sim/terrain';
import type { World } from '../sim/world';

/**
 * Yumuşak arazi (Not 52): yalnızca görüntü. Kare başına S×S ince hücre; boş doğada yükseklik köşe ızgarasından
 * Catmull-Rom eğrisiyle (köşelerden geçer, taşmasın diye karenin köşe aralığına kırpılır).
 * Kilitli karelerde (yol, bölge, bina, ray, süs...) ve harita kenarında ince köşe birebir `heightAt`:
 * ince hücre köşegeni karenin köşegeniyle aynı yönde olduğundan kilitli kare eski düzlemleriyle aynı kalır,
 * her şey yine yüzeye tam oturur. Yükseklik köşe başına bir kez hesaplanır: komşu kareler arasında çatlak olmaz.
 */
export class SmoothSurface {
  /** İnce hücre sayısı (bir kenarda). */
  readonly M: number;
  /** İnce köşe yükseklikleri, (M+1)². */
  readonly H: Float32Array;

  constructor(readonly t: Terrain, readonly S: number, locked: Uint8Array) {
    const N = t.size, M = this.M = N * S, W = M + 1;
    const H = this.H = new Float32Array(W * W);
    const lockedAt = (i: number, j: number) => i < 0 || j < 0 || i >= N || j >= N || locked[j * N + i] === 1;
    for (let b = 0; b <= M; b++) {
      const z = b / S, j1 = Math.floor(z), j0 = b % S === 0 ? j1 - 1 : j1;
      for (let a = 0; a <= M; a++) {
        const x = a / S, i1 = Math.floor(x), i0 = a % S === 0 ? i1 - 1 : i1;
        const base = heightAt(t, x, z);
        // Köşeye değen karelerden biri kilitliyse (ya da harita dışıysa) birebir eski yüzey
        const lock = lockedAt(i0, j0) || lockedAt(i1, j0) || lockedAt(i0, j1) || lockedAt(i1, j1);
        H[b * W + a] = lock || (a % S === 0 && b % S === 0) ? base : smoothAt(t, x, z);
      }
    }
  }

  /** İnce ağ üstünde yükseklik (aynı üçgen bölünmesi: karenin köşegen yönü). */
  at(x: number, z: number): number {
    const S = this.S, M = this.M, W = M + 1, N = this.t.size;
    const u = Math.min(Math.max(x * S, 0), M), v = Math.min(Math.max(z * S, 0), M);
    const a = Math.min(Math.floor(u), M - 1), b = Math.min(Math.floor(v), M - 1);
    const fx = u - a, fz = v - b;
    const i = Math.min(Math.floor(a / S), N - 1), j = Math.min(Math.floor(b / S), N - 1);
    const H = this.H;
    const h00 = H[b * W + a], h10 = H[b * W + a + 1], h01 = H[(b + 1) * W + a], h11 = H[(b + 1) * W + a + 1];
    if ((i + j) & 1) return fx > fz ? h00 + (h10 - h00) * fx + (h11 - h10) * fz : h00 + (h01 - h00) * fz + (h11 - h01) * fx;
    return fx + fz < 1 ? h00 + (h10 - h00) * fx + (h01 - h00) * fz : h11 + (h01 - h11) * (1 - fx) + (h10 - h11) * (1 - fz);
  }
}

/** Catmull-Rom (1B). */
function cr(p0: number, p1: number, p2: number, p3: number, f: number): number {
  return p1 + 0.5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0)));
}

/** Köşe ızgarasında iki yönlü Catmull-Rom; karenin dört köşesinin aralığına kırpılır (taşma yok, sivri tepe yok). */
export function smoothAt(t: Terrain, x: number, z: number): number {
  const i = Math.min(Math.floor(x), t.size - 1), j = Math.min(Math.floor(z), t.size - 1);
  const fx = x - i, fz = z - j;
  const row = (jj: number) => cr(cornerHeight(t, i - 1, jj), cornerHeight(t, i, jj), cornerHeight(t, i + 1, jj), cornerHeight(t, i + 2, jj), fx);
  const h = cr(row(j - 1), row(j), row(j + 1), row(j + 2), fz);
  const c = [cornerHeight(t, i, j), cornerHeight(t, i + 1, j), cornerHeight(t, i, j + 1), cornerHeight(t, i + 1, j + 1)];
  return Math.min(Math.max(h, Math.min(...c)), Math.max(...c));
}

let active: SmoothSurface | null = null;
/** Sahnedeki arazinin yumuşak yüzeyi (yoksa null: düşük grafik). */
export function setActiveSurface(s: SmoothSurface | null): void { active = s; }

/** Görüntüdeki yüzey yüksekliği: ağaç, dere, hayvan gibi kilitsiz karelerdeki şeyler bununla oturur. */
export function surfaceY(t: Terrain, x: number, z: number): number {
  return active && active.t === t ? active.at(x, z) : heightAt(t, x, z);
}

/** Yumuşatılmayacak kareler: üstünde şehir öğesi olan her kare (görüntü yüzeye tam otursun). */
export function lockMask(w: World): Uint8Array {
  const N = w.size, m = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, b = w.buildingAt(i, j);
    if (w.roads[k] || w.zones[k] || w.paths[k] || w.rails[k] || w.stops[k] || (w.decor[k] && w.decor[k] !== BALIK_NO) || w.ground[k] || w.crossings[k]
      || w.bikes[k] || w.viaduct[k] || w.pisteAt[k] || w.cableEnd(k) >= 0 || w.isIskele(k) || (b && !(b.gol && (i < b.i || j < b.j || i >= b.i + 3 || j >= b.j + 3)))) m[k] = 1; // baraj gölünün kıyısı yumuşak
  }
  return m;
}

/** Düzeye göre ince hücre sayısı: düşükte yumuşatma yok (eski köşeli arazi). */
export function smoothSteps(level: number, size: number): number {
  return level < 1 ? 1 : size <= 64 ? 3 : 2;
}
