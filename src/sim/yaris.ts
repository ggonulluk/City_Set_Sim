import { KARNE_SIRASI, YARIS, type KarneOlcu } from '../data/karne';
import { HARITA_BOYU, HARITALAR, type MapType } from '../data/haritalar';
import { karneOzet, karneYukle, type KarneYil } from './karne';

export interface Rakip { ad: string; farkli: boolean; yillar: KarneYil[] }
/** Şehrin yarışı. `farkli`: bir süre başka oyun türü ya da basit ekonomi kullanıldı. */
export interface Yaris { sure: number; farkli: boolean; rakip: Rakip | null }

/** Yarış dosyası: hem davet hem karne. Yalnızca harita, süre, şehir adı ve yıllık puanlar. */
export interface YarisDosyasi { harita: MapType; seed: number; size: number; sure: number; ad: string; farkli: boolean; yillar: KarneYil[] }

const SURUM = 1, OYUN = 'minik-sehir', AD_UZUN = 24, EN_COK_METIN = 100_000;
const dizi = (l: KarneYil[]) => l.map((y) => [y.refah, y.mahalle, y.trafik, y.nufus, y.kasa, y.son]);
const yillarOku = (y: unknown): KarneYil[] => karneYukle({ a: [], y }).yillar;
const adOku = (a: unknown): string => (typeof a === 'string' ? a.replace(/\s+/g, ' ').trim().slice(0, AD_UZUN) : '');

export function yarisYaz(d: YarisDosyasi): string {
  return JSON.stringify({ oyun: OYUN, yaris: SURUM, harita: d.harita, seed: d.seed, size: d.size, sure: d.sure, ad: d.ad, farkli: d.farkli ? 1 : 0, y: dizi(d.yillar.slice(0, d.sure)) });
}

/** Yabancı dosya: her alan denetlenir. Yarış dosyası değilse 'bozuk'. */
export function yarisOku(metin: string): YarisDosyasi | 'bozuk' | 'yeni' {
  if (metin.length > EN_COK_METIN) return 'bozuk';
  let d: Record<string, unknown>;
  try { d = JSON.parse(metin); } catch { return 'bozuk'; }
  if (!d || typeof d !== 'object' || d.oyun !== OYUN || typeof d.yaris !== 'number') return 'bozuk';
  if (d.yaris > SURUM) return 'yeni';
  const harita = d.harita as MapType;
  if (typeof harita !== 'string' || !Object.hasOwn(HARITALAR, harita) || harita === 'ozel') return 'bozuk';
  if (!Number.isInteger(d.seed) || (d.seed as number) < 0 || !Object.values(HARITA_BOYU).includes(d.size as never) || !YARIS.sureler.includes(d.sure as number)) return 'bozuk';
  if (HARITALAR[harita].yalnizBuyuk && d.size !== HARITA_BOYU.buyuk) return 'bozuk';
  return { harita, seed: d.seed as number, size: d.size as number, sure: d.sure as number, ad: adOku(d.ad), farkli: d.farkli === 1, yillar: yillarOku(d.y).slice(0, d.sure as number) };
}

/** Dosya bu şehrin yarışına mı ait? */
export const ayniYaris = (w: { map: MapType; seed: number; size: number; yaris: Yaris | null }, d: YarisDosyasi): boolean =>
  !!w.yaris && w.map === d.harita && w.seed === d.seed && w.size === d.size && w.yaris.sure === d.sure;

export interface Karsilastirma { n: number; ben: Record<KarneOlcu, number>; o: Record<KarneOlcu, number>; benTop: number; oTop: number; neden: KarneOlcu | null }
/** İkisinin de bitirdiği yıllar karşılaştırılır; ortak yıl yoksa null. */
export function karsilastir(ben: KarneYil[], o: KarneYil[], sure: number): Karsilastirma | null {
  const n = Math.min(ben.length, o.length, sure), a = karneOzet(ben.slice(0, n)), b = karneOzet(o.slice(0, n));
  if (!a || !b) return null;
  const benTop = Math.round(a.toplam), oTop = Math.round(b.toplam), yon = Math.sign(benTop - oTop);
  const neden = yon ? [...KARNE_SIRASI].sort((x, y) => yon * ((a.puan[y] - b.puan[y]) - (a.puan[x] - b.puan[x])))[0] : null;
  return { n, ben: a.puan, o: b.puan, benTop, oTop, neden };
}

export type YarisKayit = [sure: number, farkli: 0 | 1, rakip: [string, 0 | 1, number[][]] | null];
export const yarisKayit = (y: Yaris): YarisKayit => [y.sure, y.farkli ? 1 : 0, y.rakip && [y.rakip.ad, y.rakip.farkli ? 1 : 0, dizi(y.rakip.yillar)]];
export function yarisYukle(s: unknown): Yaris | null {
  if (!Array.isArray(s) || !YARIS.sureler.includes(s[0])) return null;
  const r = s[2];
  return { sure: s[0], farkli: s[1] === 1, rakip: Array.isArray(r) ? { ad: adOku(r[0]), farkli: r[1] === 1, yillar: yillarOku(r[2]) } : null };
}
