import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { HUMAN_GAIT } from './figures';

/**
 * Olay yerinde çalışan görevlinin el kol hareketi (SORULAR 249). Duruş kişi başına dört sayıdır (`aPoz`),
 * uzuvları köşe gölgelendiricisi döndürür (`walkMaterial(…, true)`); `elYeri` aynı hesabı alet için işlemcide yapar.
 */
export interface Poz {
  /** Kolun omuzdan açısı: + öne ve yukarı. */
  sol: number; sag: number;
  /** Gövdenin kalçadan öne eğimi. */
  egim: number;
  /** Ellerin ortaya yaklaşması (0..1). */
  kapa: number;
}
export const DUR: Poz = { sol: 0, sag: 0, egim: 0, kapa: 0 };
const kar = (a: number, b: number, x: number) => a + (b - a) * x, yum = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
export const karPoz = (a: Poz, b: Poz, x: number): Poz => ({ sol: kar(a.sol, b.sol, x), sag: kar(a.sag, b.sag, x), egim: kar(a.egim, b.egim, x), kapa: kar(a.kapa, b.kapa, x) });

const SAPLA: Poz = { sol: 0.75, sag: -0.35, egim: 0.95, kapa: 0.6 }, KALDIR: Poz = { sol: 1.25, sag: 0.1, egim: 0.3, kapa: 0.6 };
/** Kürek: saplar, biraz bekler, kaldırır (1,6 sn). */
export function kazPoz(t: number): Poz {
  const f = (((t / 1.6) % 1) + 1) % 1;
  return karPoz(KALDIR, SAPLA, f < 0.35 ? yum(f / 0.35) : f < 0.5 ? 1 : 1 - yum((f - 0.5) / 0.5));
}
/** Anahtar: boruya eğilir, eliyle çevirir. */
export function anahtarPoz(t: number): Poz {
  const s = Math.sin(t * 4.5);
  return { sol: 1.05 - s * 0.12, sag: 1.2 + s * 0.3, egim: 1.05 + s * 0.05, kapa: 0.55 };
}
/** Hortum: öndeki lansı iki eliyle tutar, suyun gücüyle hafif sarsılır; arkadaki hortumu belinde taşır. `kapa` 1: yürürken de elinden bırakmaz. */
export function hortumPoz(t: number, k: number, su: boolean): Poz {
  const s = su ? Math.sin(t * 9 + k) * 0.05 + Math.sin(t * 2.3 + k) * 0.06 : 0;
  return k === 0 ? { sol: 1.15 + s, sag: 1.0 + s, egim: 0.16 - s * 0.5, kapa: 1 } : { sol: 0.75 + s, sag: 0.6 + s, egim: 0.24 - s * 0.4, kapa: 1 };
}
/** Sedyenin kolu: görevli sedyenin ucundan `SEDYE.ara` geride, elleri kolda. */
export const SEDYE = { ara: 0.15, tut: { sol: 0.5, sag: 0.5, egim: 0.1, kapa: 0 } as Poz };
const YATIR: Poz = { sol: 1.15, sag: 1.15, egim: 0.45, kapa: 0.3 }, KAPIDA: Poz = { sol: 0.8, sag: 1.2, egim: 0.18, kapa: 0.2 };
/** Karnı ağrıyan hasta: iki eli karnında, hafif eğik. */
export const HASTA: Poz = { sol: 0.8, sag: 0.8, egim: 0.2, kapa: 1 };
/**
 * Ambulans ekibi: ucuna gelince sedyeyi tutar (uzaklaştıkça bırakır), hasta yatarken (yat 0..1) öne uzanıp yardım eder,
 * kapının yanında duran sedyeyi içeri ve dışarı alır (kapi 0..1). du, dv: görevlinin sedyenin ortasına uzaklığı.
 */
export function sedyePoz(du: number, dv: number, yat: number, kapi: number): Poz {
  const tut = 1 - yum(Math.max(Math.abs(Math.abs(du) - SEDYE.ara), Math.abs(dv)) / 0.07);
  const p = karPoz(karPoz(DUR, KAPIDA, yum(kapi)), SEDYE.tut, tut);
  return yat > 0 && yat < 1 ? karPoz(p, YATIR, Math.sin(yat * Math.PI) * tut) : p;
}
/** a..b arasında 1, uçlarda `r` saniyede yumuşak geçiş. */
export const pencere = (t: number, a: number, b: number, r = 0.4) => yum(Math.min((t - a) / r, (b - t) / r));
/** Çalıyı iki eliyle aralar; elini gözüne siper edip bakınır; iki eli ağzında kedisine seslenir; eğilip kedisini sever. */
const calida = (t: number): Poz => { const s = Math.sin(t * 6); return { sol: 1.45 + s * 0.3, sag: 1.45 - s * 0.3, egim: 0.7, kapa: 0.15 }; };
const SIPER: Poz = { sol: -0.5, sag: 2.45, egim: 0, kapa: 0.8 }, SESLEN: Poz = { sol: 2.1, sag: 2.1, egim: 0.08, kapa: 1 }, BURADA: Poz = { sol: -0.4, sag: 1.25, egim: 0.15, kapa: 0.2 };
const sev = (t: number): Poz => ({ sol: 0.5, sag: 1.45 + Math.sin(t * 5) * 0.2, egim: 0.8, kapa: 0.4 });
/** Kedi arayan polisler (zamanlar olayYeri.ts `kediPoz`): 0 çalıya bakar, kediyi getirince sahibine gösterir; 1 köşede bakınır. */
export function polisPoz(t: number, k: number, bul: boolean): Poz {
  if (k) return karPoz(DUR, SIPER, pencere(t, 3.8, 11));
  return t < 8 ? karPoz(DUR, calida(t), pencere(t, 5.1, 7)) : bul ? karPoz(DUR, BURADA, pencere(t, 9.6, 11)) : DUR;
}
/** Köşedeki polisin baktığı yön (u): sokağı bir o yana bir bu yana tarar. */
export const bakis = (t: number): number => Math.sin((t - 3.8) * 1.5) * 1.6 * pencere(t, 3.8, 11);
/** Kedi sahibinin eline sokulur: 0 yolda, 1 elinin altında. */
export const SOKUL = { bas: 9.7, son: 10.3 };
/** Kedinin sahibi: arada bir seslenir, kedi gelince eğilip sever. t: kediyi bulan ekibin saniyesi (yoksa −1), saat: sahne saati. */
export function sahipPoz(t: number, saat: number): Poz {
  return t > SOKUL.bas ? karPoz(DUR, sev(saat), yum((t - SOKUL.bas) / 0.8)) : karPoz(DUR, SESLEN, pencere(((saat % 3.6) + 3.6) % 3.6, 0.6, 2.4) * (t > 8.6 ? yum((SOKUL.bas - t) / 0.6) : 1));
}
const OKSA = (t: number): Poz => ({ sol: 0.6, sag: 1.9 + Math.sin(t * 5) * 0.15, egim: 1, kapa: 0.4 });
const SAR = (t: number): Poz => { const s = Math.sin(t * 7) * 0.22; return { sol: 1.85 + s, sag: 1.85 - s, egim: 1.05, kapa: 0.35 }; };
/** Yavru kucakta: kollar battaniyenin altında. */
export const KUCAK: Poz = { sol: 1.05, sag: 1.05, egim: 0.05, kapa: 0.35 };
const UZAT: Poz = { sol: 1.4, sag: 1.4, egim: 0.35, kapa: 0.35 };
/** Veteriner (zamanlar olayYeri.ts `yavruPoz`): başını okşar, battaniyeye sarar, kucağına alır, aracın içine uzatır. */
export function vetPoz(t: number): Poz {
  if (t < 6.8) return karPoz(DUR, karPoz(OKSA(t), SAR(t), yum((t - 4.8) / 0.5)), yum((t - 4) / 0.5));
  if (t < 10) return karPoz(SAR(6.8), KUCAK, yum((t - 6.8) / 0.7));
  return t < 10.8 ? karPoz(KUCAK, UZAT, yum((t - 10) / 0.5)) : karPoz(UZAT, DUR, yum((t - 10.8) / 0.3));
}
/** Yavruyu bulan komşu: ellerini göğsünde kavuşturup bekler, yavru götürülürken el sallar. t: ilk ekibin saniyesi (yoksa −1). */
export function komsuPoz(t: number, saat: number): Poz {
  const kaygi: Poz = { sol: 1.25, sag: 1.25, egim: 0.12, kapa: 1 }, salla: Poz = { sol: 0, sag: 2.65 + Math.sin(saat * 8) * 0.35, egim: 0, kapa: 0 };
  return t < 7.4 ? kaygi : karPoz(karPoz(kaygi, DUR, yum((t - 7.4) / 0.4)), salla, pencere(t, 7.8, 11));
}
/** Tamirde görevlinin elindeki iş: önce ve en son kürek, arada anahtar; ikinci görevli hep anahtarda. */
export const isAleti = (oran: number, k: number): 'kurek' | 'anahtar' => (k === 0 && (oran < 0.42 || oran > 0.8) ? 'kurek' : 'anahtar');

const KALCA = HUMAN_GAIT.hip, OMUZ = HUMAN_GAIT.shoulder, KOL = 0.042, EL_X = 0.028;
/** Elin figür içindeki yeri (yan: −1 sol, 1 sağ); gölgelendiriciyle aynı hesap. */
export function elYeri(p: Poz, yan: -1 | 1, out: THREE.Vector3): THREE.Vector3 {
  const a = yan < 0 ? p.sol : p.sag, y = OMUZ - KOL * Math.cos(a) - KALCA, z = KOL * Math.sin(a), c = Math.cos(p.egim), s = Math.sin(p.egim);
  return out.set(yan * (EL_X - p.kapa * KOL * 0.55), KALCA + y * c - z * s, z * c + y * s);
}
/** Kürek ellerin arasından geçer: `m` figürün içindeki yeri. */
const A = new THREE.Vector3(), B = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), ILERI = new THREE.Vector3(0, 0, 1), BIR = new THREE.Vector3(1, 1, 1);
export function kurekYeri(p: Poz, m: THREE.Matrix4): THREE.Matrix4 {
  elYeri(p, -1, A); elYeri(p, 1, B);
  return m.compose(A, Q.setFromUnitVectors(ILERI, B.subVectors(A, B).normalize()), BIR);
}
/** Anahtarın ağzı aşağı, boruya bakar; kolla birlikte döner. */
export function anahtarYeri(p: Poz, m: THREE.Matrix4): THREE.Matrix4 {
  elYeri(p, 1, A);
  return m.compose(A, Q.setFromEuler(E.set(0.75, (p.sag - 1.2) * 1.8, 0, 'YXZ')), BIR);
}
/** İki elin ortası. */
export function elOrtasi(p: Poz, out: THREE.Vector3): THREE.Vector3 { return elYeri(p, -1, out).add(elYeri(p, 1, A)).multiplyScalar(0.5); }
/** Lans: ellerde, ucu yukarı. */
export const LANS = { egim: 0.6, boy: 0.055 };
export function lansYeri(p: Poz, m: THREE.Matrix4): THREE.Matrix4 { return m.makeRotationX(-LANS.egim).setPosition(elOrtasi(p, B)); }
/** Gövde eğilince baretin yeri. */
export function basYeri(p: Poz, m: THREE.Matrix4): THREE.Matrix4 {
  const c = Math.cos(p.egim), s = Math.sin(p.egim);
  return m.makeRotationX(p.egim).setPosition(0, KALCA - KALCA * c, -KALCA * s);
}
/** İşe yürürken kürek omuzda. */
export const OMUZDA = new THREE.Matrix4().makeRotationX(Math.PI - 0.5).setPosition(0.03, 0.108, 0.012);

/** Ucu +z'de; orta nokta öndeki elde. */
export function kurekModeli(): THREE.BufferGeometry {
  return new GeoBuilder().add(new THREE.CylinderGeometry(0.0035, 0.0035, 0.115, 6).rotateX(Math.PI / 2).translate(0, 0, -0.012), '#a87a48')
    .box(0.022, 0.005, 0.005, 0, -0.0025, -0.07, '#3a3f46')
    .add(new THREE.BoxGeometry(0.03, 0.005, 0.036).translate(0, 0, 0.06), '#8d98a5').add(new THREE.CylinderGeometry(0.015, 0.015, 0.005, 10).translate(0, 0, 0.078), '#8d98a5').build();
}
export function anahtarModeli(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(0.008, 0.006, 0.05, 0, -0.003, 0.018, '#c8473a');
  for (const s of [-1, 1]) g.box(0.006, 0.008, 0.018, s * 0.008, -0.004, 0.05, '#aab4c0');
  return g.box(0.022, 0.008, 0.008, 0, -0.004, 0.042, '#aab4c0').build();
}
export function lansModeli(): THREE.BufferGeometry {
  const g = new GeoBuilder(), c = (r1: number, r2: number, b: number, z: number, renk: string) => g.add(new THREE.CylinderGeometry(r1, r2, b, 8).rotateX(Math.PI / 2).translate(0, 0, z), renk);
  c(0.007, 0.0085, 0.05, 0.012, '#d9a93a'); c(0.0095, 0.0095, 0.008, -0.01, '#5a6068');
  return c(0.0095, 0.007, 0.016, LANS.boy - 0.012, '#5a6068').build();
}
