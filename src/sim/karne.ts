import { KARNE, KARNE_SIRASI, type KarneOlcu } from '../data/karne';
import { MAHALLE_SIRASI } from '../data/mahalle';
import { mahalleler, type Mahalle } from './mahalle';
import type { World } from './world';

/** Bir yılın ortalamaları: refah, geride kalan mahalle, trafik ve kasa 0-100; `nufus` ortalama, `son` yıl sonu kişi sayısı. */
export interface KarneYil { refah: number; mahalle: number; trafik: number; nufus: number; kasa: number; son: number; /** Yıl içinde satılan arsa (puanı etkilemez, SORULAR 315); yoksa alan yok. */ satis?: number }
export interface Karne {
  /** Süren yıl: ölçüm sayısı ve toplamlar. */
  n: number; refah: number; mahalle: number; trafik: number; nufus: number;
  /** Süren yılda biten ay, kasası eksiye düşen ay ve bu ay düştü mü. */
  ay: number; eksi: number; buAy: boolean;
  /** Süren yılda satılan arsa. */
  satis: number;
  yillar: KarneYil[];
}
export const yeniKarne = (): Karne => ({ n: 0, refah: 0, mahalle: 0, trafik: 0, nufus: 0, ay: 0, eksi: 0, buAy: false, satis: 0, yillar: [] });

const mahallePuan = (m: Mahalle): number => (100 * MAHALLE_SIRASI.reduce((t, o) => t + m.pay[o], 0)) / MAHALLE_SIRASI.length;

/** En geride kalan mahalle (dört ölçütün ortalaması en düşük olan); yeterince evli mahalle yoksa null. */
export function gerideKalan(l: Mahalle[]): { m: Mahalle; puan: number } | null {
  let en: { m: Mahalle; puan: number } | null = null;
  for (const m of l) { const puan = mahallePuan(m); if (!en || puan < en.puan) en = { m, puan }; }
  return en;
}

/** Süren yıla bir ölçüm ekle. */
export function karneOlc(k: Karne, w: World): void {
  k.n++;
  k.refah += w.refah.deger;
  k.mahalle += gerideKalan(mahalleler(w))?.puan ?? 0;
  k.trafik += 100 * (w.traffic.cars.length < 5 ? 1 : w.traffic.score);
  k.nufus += w.population;
}

/** Süren yılın şimdiki ortalaması; hiç ölçüm yoksa null. */
export function surenYil(k: Karne, son: number): KarneYil | null {
  if (!k.n) return null;
  const b = (x: number) => Math.round((x / k.n) * 10) / 10, ay = k.ay + (k.buAy ? 1 : 0), eksi = k.eksi + (k.buAy ? 1 : 0);
  return { refah: b(k.refah), mahalle: b(k.mahalle), trafik: b(k.trafik), nufus: b(k.nufus), kasa: ay ? Math.round(100 * (1 - eksi / ay)) : 100, son, ...(k.satis ? { satis: k.satis } : {}) };
}

/** Ay bitti; yıl dolduysa yazılır ve true döner. */
export function karneAy(k: Karne, nufus: number): boolean {
  k.ay++;
  if (k.buAy) k.eksi++;
  k.buAy = false;
  if (k.ay < KARNE.yilAy) return false;
  const y = surenYil(k, nufus), yillar = y ? [...k.yillar, y].slice(-KARNE.enCokYil) : k.yillar;
  Object.assign(k, yeniKarne(), { yillar });
  return !!y;
}

/** Ölçünün 0-1 oranı. */
export const olcuOran = (y: KarneYil, o: KarneOlcu): number => Math.min(1, Math.max(0, o === 'nufus' ? y.nufus / KARNE.nufusTam : y[o] / 100));
/** Yılın puanı (0-100). */
export const yilPuan = (y: KarneYil): number => KARNE_SIRASI.reduce((t, o) => t + olcuOran(y, o) * KARNE.pay[o], 0);

/** Biten yılların ortalaması (yoksa süren yıl): ölçü ölçü alınan puan ve toplam. */
export function karneOzet(yillar: KarneYil[]): { puan: Record<KarneOlcu, number>; toplam: number; zayif: KarneOlcu } | null {
  if (!yillar.length) return null;
  const puan = Object.fromEntries(KARNE_SIRASI.map((o) => [o, (yillar.reduce((t, y) => t + olcuOran(y, o), 0) / yillar.length) * KARNE.pay[o]])) as Record<KarneOlcu, number>;
  const kalan = (o: KarneOlcu) => KARNE.pay[o] - puan[o];
  // Refahın kendi kartı ve öğüdü var, payı da en büyük: önce öteki dört ölçü; onlar tamama yakınsa refah
  const oteki = KARNE_SIRASI.filter((o) => o !== 'refah').sort((a, b) => kalan(b) - kalan(a))[0];
  return { puan, toplam: KARNE_SIRASI.reduce((t, o) => t + puan[o], 0), zayif: kalan(oteki) >= 3 ? oteki : 'refah' };
}

export interface KarneKayit { a: number[]; y: number[][]; /** Süren yılda satılan arsa. */ s?: number }
/** Yılın kayıttaki dizisi: satış yoksa altı sayı (eski sürümler de okur). */
export const yilDizi = (y: KarneYil): number[] => [y.refah, y.mahalle, y.trafik, y.nufus, y.kasa, y.son, ...(y.satis ? [y.satis] : [])];
export function karneKayit(k: Karne): KarneKayit | undefined {
  if (!k.n && !k.ay && !k.satis && !k.yillar.length) return undefined;
  const b = (x: number) => Math.round(x * 10) / 10;
  return { a: [k.n, b(k.refah), b(k.mahalle), b(k.trafik), Math.round(k.nufus), k.ay, k.eksi, k.buAy ? 1 : 0], y: k.yillar.map(yilDizi), ...(k.satis ? { s: k.satis } : {}) };
}
/** Bozuk ya da eksik kayıt boş karne verir. */
export function karneYukle(s: unknown): Karne {
  const k = yeniKarne(), d = s as Partial<KarneKayit> | undefined;
  const iyi = (l: unknown, n: number): l is number[] => Array.isArray(l) && l.length === n && l.every((x) => typeof x === 'number' && Number.isFinite(x) && x >= 0);
  if (!d || typeof d !== 'object') return k;
  if (iyi(d.a, 8) && d.a[5] < KARNE.yilAy) [k.n, k.refah, k.mahalle, k.trafik, k.nufus, k.ay, k.eksi] = d.a, k.buAy = d.a[7] === 1;
  if (Array.isArray(d.y)) k.yillar = d.y.filter((y): y is number[] => iyi(y, 6) || iyi(y, 7)).slice(-KARNE.enCokYil).map(([refah, mahalle, trafik, nufus, kasa, son, satis]) => ({ refah, mahalle, trafik, nufus, kasa, son, ...(satis ? { satis } : {}) }));
  if (Number.isInteger(d.s) && d.s! > 0) k.satis = d.s!;
  return k;
}
