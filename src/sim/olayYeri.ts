import type { Building, World } from './world';
import { ORTAK, SAHNE } from '../data/merkez';

/**
 * Olay yeri (SORULAR 219): binanın önündeki düz yol. `u` aracın geldiği yön, `v` yoldan binaya doğru; başlangıç noktası
 * ekibin vardığı karenin ortası. `dur` araçların kaldırım kenarında duracağı yerler (u): ilk gelen en öndekine geçer.
 */
export interface OlayYeri { x: number; z: number; ux: number; uz: number; vx: number; vz: number; bitisik: boolean; dur: number[]; /** Aracın yol ortasından uzaklığı. */ kenar: number; /** Binanın ortası (u, v). */ bina: [number, number] }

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
  const ox = b.i + n / 2 - i - 0.5, oz = b.j + m / 2 - j - 0.5, ux = ekX ? yon : 0, uz = ekX ? 0 : yon;
  return { kenar: (w.roads[son] === 3 ? SAHNE.bulvar : SAHNE.kenar), bina: [ox * ux + oz * uz, ox * vx + oz * vz], x: i + 0.5, z: j + 0.5, ux: ekX ? yon : 0, uz: ekX ? 0 : yon, vx, vz, bitisik: uzak === 1, dur: dur.sort((a, c) => c - a) };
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
export function hastaPoz(t: number, p = SAHNE.kenar): HastaPoz {
  const S = SAHNE, R = -0.42;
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

/** Yangın ve sızıntı: te ekibin varışından, kalan işin bitmesine (sn). yer: 0 aracın kapısı, 1 işin başı. Destek gelince `kalan` kısalsa da ekip geride kalmaz. */
export function ortakPoz(te: number, kalan: number): { yer: number; var: boolean; yuru: boolean; calis: boolean } {
  const git = ara(te, ORTAK.in, ORTAK.bas), don = ara(kalan, 0.2, ORTAK.topla), yer = Math.min(git, don);
  return { yer, var: te > ORTAK.in - 0.1 && kalan > 0.2, yuru: yer > 0.01 && yer < 0.99, calis: yer >= 0.99 };
}

/** Sokakta kedi arayan iki polis (saf): yerleri araca göre; `bul` bu sokakta kedi var. Kedi önce çalıda, sonra polisin yanında, sonra sahibinin kucağının dibinde. */
export const KEDI_YER = { cali: { u: -0.72, v: 0.68 }, sahip: { u: 0.3, v: 0.62 } };
export function kediPoz(t: number, bul: boolean, p = SAHNE.kenar): { ekip: [Kisi, Kisi]; kedi: { u: number; v: number; yu: number; var: boolean; yuru: boolean } } {
  const kapi = { u: 0.1, v: p + 0.12 }, C = KEDI_YER.cali, H = KEDI_YER.sahip, W = 0.5;
  // Durak noktaları: [saniye, u, v]; arada yürür
  const yolda = (nok: [number, number, number][]): Kisi => {
    let k = 0; while (k < nok.length - 2 && t >= nok[k + 1][0]) k++;
    const [t0, u0, v0] = nok[k], [t1, u1, v1] = nok[k + 1], x = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))), du = u1 - u0, dv = v1 - v0, git = Math.hypot(du, dv) > 0.02 && x > 0 && x < 1;
    return { u: kar(u0, u1, x), v: kar(v0, v1, x), yu: git ? du : 0, yv: git ? dv : 1, yuru: git, var: t > SAHNE.park - 0.1 && t < 12.6 };
  };
  const a = yolda([[1.4, kapi.u, kapi.v], [2, kapi.u, W], [4.6, C.u + 0.14, W], [5.2, C.u + 0.12, 0.58], [7, C.u + 0.12, 0.58],
    ...(bul ? [[7.6, C.u + 0.16, W], [9.6, H.u - 0.16, 0.55], [11, H.u - 0.16, 0.55]] : [[9.6, -0.2, W], [11, -0.2, W]]) as [number, number, number][], [12.4, kapi.u, kapi.v], [14, kapi.u, kapi.v]]);
  const b = yolda([[1.6, kapi.u, kapi.v], [2.2, kapi.u + 0.1, W], [3.8, 0.55, W], [11, 0.55, W], [12.2, kapi.u, kapi.v], [14, kapi.u, kapi.v]]);
  if (t >= 5.2 && t < 7) { a.yu = -0.8; a.yv = 0.6; }
  const cik = ara(t, 6, 7), git = ara(t, 7.4, 9.7);
  return { ekip: [a, b], kedi: { u: kar(kar(C.u, C.u + 0.05, cik), H.u - 0.07, git), v: kar(kar(C.v, 0.5, cik), 0.48, git), yu: 1, var: bul && t > 6, yuru: (t > 6 && t < 7) || (t > 7.4 && t < 9.7) } };
}

/** Üşüyen yavru (saf): veteriner battaniyeye sarar, kucağında araca taşır. */
export const YAVRU_YER = { u: -0.5, v: 0.58 };
export function yavruPoz(t: number, p = SAHNE.kenar): { vet: Kisi; yavru: { u: number; v: number; y: number; var: boolean; ortu: number }; kapi: boolean } {
  const Y = YAVRU_YER, S = SAHNE, git = ara(t, S.park, 4.2), don = ara(t, 7.6, 10), al = ara(t, 10, 10.8), bin = ara(t, 11, S.bin), R = -0.3;
  // Kapıdan kaldırıma, yavruya; sonra aracın arkasına; sonra yine kapıya
  let u = kar(0.1, Y.u + 0.12, git), v = kar(p + 0.12, Y.v, Math.min(1, git * 2)), yu = -1, yv = 0;
  if (t > 7.6) { u = kar(Y.u + 0.12, R - 0.06, don); v = kar(Y.v, p, don); const d1 = ara(t, 7.6, 8.4), d2 = ara(don, 0.6, 1); yu = kar(kar(-1, 0.4, d1), 1, d2); yv = kar(kar(0, -1, d1), 0, d2); }
  if (t > 11) { u = kar(R - 0.06, 0.1, bin); v = kar(p, p + 0.12, Math.min(1, bin * 4)); yu = 1; yv = 0; }
  const kucak = ara(t, 6.8, 7.5), boy = Math.hypot(yu, yv);
  return {
    vet: { u, v, yu, yv, yuru: (t > S.park && t < 4.2) || (t > 7.6 && t < 10) || (t > 11 && t < S.bin), var: t > S.park - 0.1 && t < S.bin },
    yavru: { u: kar(kar(Y.u, u + (yu / boy) * 0.035, kucak), -0.06, al), v: kar(kar(Y.v, v + (yv / boy) * 0.035, kucak), p, al), y: kucak * 0.075, var: t < 10.9, ortu: ara(t, 5, 6.2) },
    kapi: t > 7.6 && t < 11.4,
  };
}

/** Kartta yazan bölüm (0-4): hasta, kedi ve yavruda işin saniyesinden; ortak işte ekibin süresi, kalan ve yapılan oran. */
export function sahneBolum(tur: string, t: number, kalan = Infinity, oran = 0): number {
  const S = SAHNE, B: Record<string, number[]> = { hastalik: [S.ekip, S.git, S.yat, S.al], kedi: [2.4, 5, 7.2, 11], yavru: [2.6, 5, 7.6, 11] }, b = B[tur];
  if (b) return b.filter((x) => t >= x).length;
  return kalan < ORTAK.topla ? 4 : t < 2.4 ? 0 : t < ORTAK.bas ? 1 : oran < 0.5 ? 2 : 3;
}
