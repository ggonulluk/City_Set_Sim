import { GOC } from '../data/goc';
import { hash2 } from './rng';
import type { World } from './world';

/**
 * Leylek göçü (SORULAR 190): bütün yol takvim saatinin saf işlevidir. Durum tutulmaz, kayda yazılmaz;
 * duraklatınca sürü de durur, yüklemede ve geri almada kaldığı yerden görünür.
 */
export interface GocYolu {
  yon: 1 | -1;
  /** Döne döne yükselinen yer (şehrin ortası). */
  x: number; z: number;
  boy: number;
  /** Saat olarak: geliş, yükselme ve gidişin süresi. */
  gel: number; git: number;
  /** Her z satırında yol boyunca en yüksek yer (tepelerin içinden geçmesin). */
  sirt: Float32Array;
}

/** Bu ay göç var mı; varsa yolu (yoksa null). */
export function gocYolu(w: World): GocYolu | null {
  const yon = GOC.aylar[w.ay];
  if (!yon) return null;
  const N = w.size;
  let sx = 0, sz = 0, n = 0;
  for (const b of w.buildings.values()) { sx += b.i; sz += b.j; n++; }
  const x = (n ? sx / n : N / 2) + 0.5, z = (n ? sz / n : N / 2) + 0.5;
  const H = w.terrain.heights, W = N + 1, ham = new Float32Array(N + 1), sirt = new Float32Array(N + 1);
  for (let j = 0; j <= N; j++) {
    ham[j] = w.terrain.waterLevel;
    for (let i = Math.max(0, Math.floor(x) - 4); i <= Math.min(N, Math.floor(x) + 5); i++) ham[j] = Math.max(ham[j], H[j * W + i]);
  }
  const oku = (j: number) => ham[Math.min(N, Math.max(0, j))];
  for (let j = 0; j <= N; j++) {
    let t = 0; // yumuşat: ±5 satırın, her birinin ±5 komşuluğundaki tepesinin ortalaması
    for (let a = -5; a <= 5; a++) { let m = -Infinity; for (let b = -5; b <= 5; b++) m = Math.max(m, oku(j + a + b)); t += m; }
    sirt[j] = t / 11;
  }
  const kuzey = (z + GOC.disari) / GOC.hiz, guney = (N - z + GOC.disari) / GOC.hiz;
  return { yon, x, z, boy: N, gel: yon > 0 ? kuzey : guney, git: yon > 0 ? guney : kuzey, sirt };
}

/** Sürü bu saatte gökte mi (saat: 0-24). */
export function gocVar(y: GocYolu, saat: number): boolean {
  const h = saat - GOC.basla;
  return h >= 0 && h <= y.gel + GOC.yuksel + y.git;
}

/** Haberin verildiği tam saat: sürü şehrin üstünde dönmeye başlamıştır. */
export const gocHaberSaati = (y: GocYolu): number => Math.ceil(GOC.basla + y.gel);

const yumusak = (t: number): number => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };

/** n. leyleğin o saatteki yeri. */
export function leylekYeri(y: GocYolu, n: number, saat: number, out: { x: number; y: number; z: number }): void {
  const r1 = hash2(n, 1, 77), r2 = hash2(n, 2, 77), r3 = hash2(n, 3, 77);
  const h = saat - GOC.basla - (r3 - 0.5) * 0.12, T = GOC.yuksel;
  const gelis = Math.min(1, Math.max(0, h / y.gel)), don = Math.min(1, Math.max(0, (h - y.gel) / T)), gidis = Math.min(1, Math.max(0, (h - y.gel - T) / y.git));
  // Sürünün ortası: süzülerek gelir ve yavaşlar, dönerken biraz sürüklenir, hızlanarak gider
  const kay = 3;
  const s = -y.gel * GOC.hiz * (1 - gelis) ** 1.5 + kay * don + y.git * GOC.hiz * gidis ** 1.5;
  // Dönerken daire, süzülürken dağınık küme
  const w = yumusak((h - y.gel + 0.5) / 0.6) * (1 - yumusak((h - y.gel - T + 0.1) / 0.6));
  const aci = n * 2.4 + ((h - y.gel) / T) * GOC.tur * Math.PI * 2, r = 1.1 + r1 * 1.7;
  out.x = y.x + Math.cos(aci) * r * w + (r1 - 0.5) * 5 * (1 - w);
  out.z = y.z + s * y.yon + Math.sin(aci) * r * w + (r2 - 0.5) * 7 * (1 - w);
  const k = Math.min(y.boy, Math.max(0, out.z)), k0 = Math.floor(k), k1 = Math.min(y.boy, k0 + 1);
  const yer = y.sirt[k0] + (y.sirt[k1] - y.sirt[k0]) * (k - k0);
  out.y = yer + GOC.alt + (GOC.ust - GOC.alt) * yumusak(don) - gidis * 1.5 + (r2 - 0.5) * 1.6;
}
