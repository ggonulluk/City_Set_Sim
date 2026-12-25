import type { Building, World } from './world';
import { SAHNE } from '../data/merkez';

/**
 * Olay yeri (SORULAR 219): binanın önündeki düz yol. `u` aracın geldiği yön, `v` yoldan binaya doğru; başlangıç noktası
 * ekibin vardığı karenin ortası. `dur` araçların kaldırım kenarında duracağı yerler (u): ilk gelen en öndekine geçer.
 */
export interface OlayYeri { x: number; z: number; ux: number; uz: number; vx: number; vz: number; bitisik: boolean; dur: number[] }

/** son: ekibin vardığı yol karesi; once: ondan önceki kare (geliş yönü, bilinmiyorsa -1). */
export function olayYeri(w: World, b: Building, son: number, once = -1): OlayYeri {
  const N = w.size, i = son % N, j = Math.floor(son / N), n = b.w ?? 1, m = b.d ?? n;
  const ust = j < b.j, alt = j >= b.j + m, ekX = ust || alt; // yol x ekseninde mi uzanıyor
  const vx = ekX ? 0 : i < b.i ? 1 : -1, vz = ekX ? (ust ? 1 : -1) : 0, uzak = ekX ? (ust ? b.j - j : j - b.j - m + 1) : i < b.i ? b.i - i : i - b.i - n + 1;
  const adim = ekX ? 1 : N, yan = ekX ? N : 1, yon = once >= 0 && son - once === -adim ? -1 : 1;
  const duz = (k: number) => k >= yan && k < N * N - yan && !!w.roads[k] && !w.traffic.isJunctionTile(k) && !w.roads[k + yan] && !w.roads[k - yan];
  const dur: number[] = [];
  for (const s of [0, 1, -1, 2, -2]) {
    let tam = true;
    for (let q = 0; q <= Math.abs(s); q++) if (!duz(son + Math.sign(s) * q * adim * yon)) tam = false;
    if (tam && dur.length < 3) dur.push(s * SAHNE.ara);
  }
  if (!dur.length) dur.push(0);
  return { x: i + 0.5, z: j + 0.5, ux: ekX ? yon : 0, uz: ekX ? 0 : yon, vx, vz, bitisik: uzak === 1, dur: dur.sort((a, c) => c - a) };
}

export interface Kisi { u: number; v: number; /** Baktığı yön (u, v). */ yu: number; yv: number; yuru: boolean; var: boolean }
export interface HastaPoz {
  sedye: { u: number; v: number; var: boolean; dolu: boolean };
  ekip: [Kisi, Kisi];
  /** 0 ayakta, 1 sedyede; ayaktayken yeri `HASTA_YER`. */
  yat: number;
  kapi: boolean;
}

const ara = (t: number, a: number, b: number) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const kar = (a: number, b: number, x: number) => a + (b - a) * x;
/** Hastanın kapı önünde beklediği yer, aracın durduğu yere göre. */
export const HASTA_YER = { u: -0.42, v: 0.6 };

/** Bir hastanın alınması (saf): t işin saniyesi (0..MERKEZ.isBirim). Konumlar aracın durduğu yere göre. */
export function hastaPoz(t: number): HastaPoz {
  const S = SAHNE, p = S.kenar, R = -0.42;
  const cik = ara(t, S.ekip, S.sedye), git = ara(t, S.sedye, S.git), don = ara(t, S.yat, S.don), al = ara(t, S.don, S.al);
  // Sedye: aracın içinden arkaya, kaldırıma, geri ve içeri
  const u = kar(kar(-0.04, R, cik), -0.04, al), v = kar(kar(p, 0.45, git), p, don);
  const yuruyor = (a: number, b: number) => t > a && t < b;
  const oyna = yuruyor(S.sedye, S.git) || yuruyor(S.yat, S.don);
  const kisi = (k: 0 | 1): Kisi => {
    const yan = k ? 1 : -1, kapi = 0.1, yanV = p + 0.12; // ön kapı, kaldırım yanı
    // İnip arkaya yürür
    if (t < S.ekip) { const x = ara(t, S.park, S.ekip); return { u: kar(kapi, k ? -0.24 : -0.44, x), v: yanV, yu: -1, yv: 0, yuru: t > S.park, var: t > S.park - 0.1 }; }
    if (t < S.sedye) { const x = ara(t, S.ekip, S.ekip + 0.7); return k ? { u: -0.24, v: yanV, yu: -0.5, yv: -1, yuru: false, var: true } : { u: kar(-0.44, u - 0.15, x), v: kar(yanV, p, x), yu: 1, yv: 0, yuru: x < 1 || cik < 1, var: true }; }
    if (t < S.don) return { u: u + 0.15 * yan, v: k ? kar(yanV, v, ara(t, S.sedye, S.sedye + 0.5)) : v, yu: -yan, yv: 0, yuru: oyna, var: true };
    if (t < S.al) return k ? { u: -0.24, v: kar(p, yanV, ara(t, S.don, S.don + 0.5)), yu: -0.5, yv: -1, yuru: false, var: true } : { u: Math.min(-0.22, u - 0.15), v: p, yu: 1, yv: 0, yuru: al < 0.8, var: true };
    const x = ara(t, S.al, S.bin); // binmeye yürür
    return { u: kar(k ? -0.24 : -0.22, kapi, x), v: k ? yanV : kar(p, yanV, ara(t, S.al, S.al + 0.4)), yu: 1, yv: 0, yuru: true, var: t < S.bin };
  };
  return { sedye: { u, v, var: t > S.ekip && t < S.al, dolu: t > S.git }, ekip: [kisi(0), kisi(1)], yat: ara(t, S.git, S.yat), kapi: t > S.ekip - 0.4 && t < S.al + 0.3 };
}

/** Kartta yazan bölüm. */
export function hastaBolum(t: number): 0 | 1 | 2 | 3 | 4 {
  const S = SAHNE;
  return t < S.ekip ? 0 : t < S.git ? 1 : t < S.yat ? 2 : t < S.al ? 3 : 4;
}
