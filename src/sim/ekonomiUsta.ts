/** Gerçek ekonominin saf hesapları (SORULAR 255). Dalga tohumdan ve aydan çıkar: kayda yazılmaz, geri alma değiştirmez. */
import type { HizmetId } from '../data/hizmetler';
import { DESTEK, type DestekOgut, type YardimDuzey, BIRIKIM, type BirikimOgut, type UstaKrediRed, DURGUN_IZ, EKONOMI_USTA, TICARET, type TicaretMal, type TicaretOgut, type HibeKosul, type EkoDurum, type EkoOgut } from '../data/ekonomiUsta';
import type { Building, World } from './world';
import { hash2, Rng } from './rng';

/** Şehrin dönemleri: her ayın hedefi −1 durgun, 0 olağan, 1 canlı. Gerektikçe uzar. */
class Donemler {
  readonly ay: number[] = [];
  private rng: Rng;
  private son = 0;
  constructor(seed: number) { this.rng = new Rng((seed ^ 0x5ec0a11) >>> 0); this.ekle(0, EKONOMI_USTA.dalga.ilk); }
  private ekle(hedef: number, [a, b]: [number, number]): void { for (let n = this.rng.int(a, b); n > 0; n--) this.ay.push(hedef); }
  hedef(ay: number): number {
    const D = EKONOMI_USTA.dalga;
    while (this.ay.length <= ay) {
      this.son = !this.son ? (this.rng.chance(0.5) ? 1 : -1) : this.rng.chance(D.ayni) ? this.son : -this.son;
      this.ekle(this.son, D.uc); this.ekle(0, D.olagan);
    }
    return ay < 0 ? 0 : this.ay[ay];
  }
}
const onbellek = new Map<number, Donemler>();

export function dalgaHedef(seed: number, ay: number): number {
  let d = onbellek.get(seed);
  if (!d) { if (onbellek.size > 8) onbellek.clear(); onbellek.set(seed, d = new Donemler(seed)); }
  return d.hedef(ay);
}
/** Ekonominin havası −1..1: son ayların hedef ortalaması, geçiş yumuşak olur. */
export function dalga(seed: number, ay: number): number {
  const n = EKONOMI_USTA.dalga.yumusak;
  let t = 0;
  for (let k = 0; k < n; k++) t += dalgaHedef(seed, ay - k);
  return t / n;
}
export function dalgaDurum(seed: number, ay: number): EkoDurum {
  const v = dalga(seed, ay), fark = v - dalga(seed, ay - 1);
  if (fark < -0.01) return v < -0.9 ? 'durgun' : 'yavasliyor';
  if (fark > 0.01) return v > 0.9 ? 'canli' : 'toparlaniyor';
  return v > 0.5 ? 'canli' : v < -0.5 ? 'durgun' : 'olagan';
}
/** Bu ay başlayan olay: iki ay sonraki durgunluk, durgun ve canlı dönemin başı, durgunluğun sonu. */
export function dalgaHaber(seed: number, ay: number): 'haberYavas' | 'haberDurgun' | 'haberCanli' | 'haberBitti' | null {
  const h = (n: number) => dalgaHedef(seed, ay + n);
  if (h(0) !== h(-1)) return h(0) < 0 ? 'haberDurgun' : h(0) > 0 ? 'haberCanli' : h(-1) < 0 ? 'haberBitti' : h(2) < 0 && h(1) >= 0 ? 'haberYavas' : null;
  return h(2) < 0 && h(1) >= 0 ? 'haberYavas' : null;
}

/** Devlet payı (aylık): %80 nüfusa, %20 gelişmişliğe göre; az gelişmiş şehir biraz çok alır. `gelismis` 0..1. */
export function devletPayi(nufus: number, gelismis: number): number {
  const D = EKONOMI_USTA.devlet;
  return nufus * D.kisi * (1 - D.gelismislik + D.gelismislik * 2 * (1 - Math.min(1, Math.max(0, gelismis))));
}
/** Yenileme payı (aylık): küçük şehirde yok, büyüdükçe artar. */
export function yenilemePayi(bakim: number, yol: number, nufus: number): number {
  const Y = EKONOMI_USTA.yenileme;
  return (bakim + yol) * Y.oran * Math.min(1, Math.max(0, (nufus - Y.bas) / (Y.son - Y.bas)));
}
/** Birikim hesabı. `taban`: bu ay hesapta en az ne kadar durdu (faiz buna gelir). */
export interface Birikim { tutar: number; taban: number }
export const yeniBirikim = (): Birikim => ({ tutar: 0, taban: 0 });
export function birikimYukle(s: unknown): Birikim {
  if (!Array.isArray(s)) return yeniBirikim();
  const tutar = Math.max(0, Number(s[0]) || 0);
  return { tutar, taban: Math.min(tutar, Math.max(0, Number(s[1]) || 0)) };
}
export interface KrediTeklif { tutar: number; ay: number; oran: number; taksit: number; toplam: number; red: UstaKrediRed | null }
/** Eşit taksitli kredi: oran borcun yıllık gelire payıyla artar. `net`: aylık kazanç; durgun ayda eksi net kredi engeli değildir. */
export function krediTeklif(tutar: number, ay: number, d: { gelir: number; net: number; durgun: boolean; belediye: boolean; destek: boolean; var: boolean }): KrediTeklif {
  const K = BIRIKIM.kredi, yil = Math.max(1, d.gelir * 12);
  const oran = Math.round(Math.min(K.enCok, K.bas + K.yuk * tutar / yil + (d.destek ? K.destek : 0)) * 10_000) / 10_000;
  const taksit = Math.ceil(tutar * oran / (1 - (1 + oran) ** -ay)), toplam = taksit * ay;
  const red = d.var ? 'var' : !d.belediye ? 'belediye' : d.net <= 0 && !d.durgun ? 'eksi' : toplam > yil * K.sinir ? 'sinir' : taksit > d.gelir * K.taksitPay ? 'agir' : null;
  return { tutar, ay, oran, taksit, toplam, red };
}
export function birikimOgut(d: { birikim: number; borc: boolean; para: number; ayGider: number }): BirikimOgut {
  if (d.borc) return d.birikim >= 1 ? 'borcVeBirikim' : 'borc';
  if (d.para > d.ayGider * EKONOMI_USTA.yedekAy + BIRIKIM.adim[0]) return 'biriktir';
  return d.birikim >= 1 ? 'buyuyor' : 'yedek';
}

/** Destek durumu: yardım düzeyi ve devletin yapı teklifi (`son`: teklifin ya da sözün bittiği ay, `sonraki`: yeni teklif ayı, 0 = belirlenmedi). */
export interface Destek { yardim: YardimDuzey; teklif: HizmetId | null; kabul: boolean; son: number; sonraki: number }
export const yeniDestek = (): Destek => ({ yardim: 0, teklif: null, kabul: false, son: 0, sonraki: 0 });
export const destekKayit = (d: Destek): (number | string)[] => [d.yardim, d.teklif ?? '', d.kabul ? 1 : 0, d.son, d.sonraki];
export function destekYukle(s: unknown): Destek {
  if (!Array.isArray(s)) return yeniDestek();
  const say = (x: unknown) => Math.max(0, Math.floor(Number(x) || 0)), teklif = DESTEK.sartli.yapilar.find((x) => x === s[1]) ?? null;
  return { yardim: Math.min(2, say(s[0])) as YardimDuzey, teklif, kabul: !!teklif && s[2] === 1, son: say(s[3]), sonraki: say(s[4]) };
}
export function issizSayisi(nufus: number, is: number, hava: number): number {
  const I = DESTEK.issiz, acik = Math.min(nufus * I.enCok, Math.max(0, nufus - is));
  return Math.round(acik + (nufus - acik) * (I.olagan + I.durgun * Math.max(0, -hava)));
}
export function issizCeza(pay: number, yardim: YardimDuzey): number {
  const R = DESTEK.refah;
  return Math.round(Math.min(R.enCok, Math.max(0, pay - R.esik) * R.egim) * (1 - DESTEK.yardim.karsilar[yardim]));
}
export const destekOgut = (pay: number, yardim: YardimDuzey): DestekOgut => (yardim ? 'yardimVar' : pay > DESTEK.refah.esik ? 'yardimYok' : 'azIssiz');

/** Durgun dönemde (`h` < 0) levha asılan dükkânlar: hep aynıları, dönem ağırlaştıkça artar. */
export function kiralikDukkanlar(w: World, h: number): Building[] {
  const l: Building[] = [];
  if (DURGUN_IZ.acik && h < -DURGUN_IZ.bas) for (const b of w.buildings.values()) if (b.zone === 2 && !b.service && l.length < DURGUN_IZ.enCok && hash2(b.i, b.j, 255) < -h * DURGUN_IZ.pay) l.push(b);
  return l;
}
/** Dünya fiyatı (olağanın katı): eski fiyattan bir pay kalır, her ay yeni haber eklenir; hep olağana döner. Kayda yazılmaz. */
export function dunyaFiyat(seed: number, ne: TicaretMal, ay: number): number {
  const F = TICARET.fiyat;
  if (!TICARET.acik) return 1;
  let t = 0, k = 1;
  for (let n = 0; n < 14; n++, k *= F.suren) if (ay - n > 0) t += k * (hash2(ay - n, ne === 'mal' ? 71 : 72, seed) * 2 - 1);
  return Math.min(F.enCok, Math.max(F.enAz, 1 + t * F.oynak));
}
/** Oyuncunun ticaret seçimi ve bekleyen mal. `deger`: bekletilen malın olağan fiyatla vergisi. */
export interface Ticaret { bekle: boolean; stok: number; deger: number; al: Record<TicaretMal, boolean> }
export const yeniTicaret = (): Ticaret => ({ bekle: false, stok: 0, deger: 0, al: { ekmek: false, mal: false } });
export const ticaretKayit = (t: Ticaret): number[] => [t.bekle ? 1 : 0, Math.round(t.stok), Math.round(t.deger), t.al.ekmek ? 1 : 0, t.al.mal ? 1 : 0];
export function ticaretYukle(s: unknown): Ticaret {
  if (!Array.isArray(s)) return yeniTicaret();
  const [b, st, d, e, m] = s.map((x) => Math.max(0, Number(x) || 0));
  return { bekle: b === 1, stok: st ?? 0, deger: d ?? 0, al: { ekmek: e === 1, mal: m === 1 } };
}
export function ticaretOgut(fiyat: number, dis: number, t: Ticaret, dolu: boolean): TicaretOgut {
  if (t.bekle && dolu) return 'doldu';
  if (t.stok >= 1 && fiyat >= TICARET.yuksek) return 'sat';
  if (t.bekle) return 'bekliyor';
  if (dis < 1 && t.stok < 1) return 'yok';
  return fiyat <= TICARET.dusuk ? 'beklet' : 'olagan';
}

/** Başarı hibesinin sayacı: `maske` son ayların iyi (1) / kötü (0) dizisi, `n` bakılan ay, `destek` bu ay kasa boşaldı mı. */
export interface Hibe { maske: number; n: number; destek: boolean }
export const yeniHibe = (): Hibe => ({ maske: 0, n: 0, destek: false });
export function hibeIyi(h: Hibe): number { let s = 0; for (let m = h.maske; m; m >>>= 1) s += m & 1; return s; }
/** Bir ayı yaz; hibe hak edildiyse sayaç sıfırlanır ve true döner. */
export function hibeAy(h: Hibe, iyi: boolean): boolean {
  const H = EKONOMI_USTA.hibe;
  h.maske = ((h.maske << 1) | (iyi ? 1 : 0)) & ((1 << H.ay) - 1);
  h.n = Math.min(H.ay, h.n + 1);
  h.destek = false;
  if (h.n < H.ay || hibeIyi(h) < H.gerek) return false;
  h.maske = h.n = 0;
  return true;
}
export function hibeTutar(gelir: number): number { const H = EKONOMI_USTA.hibe; return Math.min(H.enCok, Math.round(gelir * H.pay / 100) * 100); }
export type HibeKosullar = Record<HibeKosul, boolean>;
export function hibeYukle(s: unknown): Hibe {
  if (!Array.isArray(s)) return yeniHibe();
  const [m, n, d] = s.map((x) => Math.floor(Number(x)) || 0), ay = EKONOMI_USTA.hibe.ay;
  return { maske: m & ((1 << ay) - 1), n: Math.min(ay, Math.max(0, n)), destek: d === 1 };
}

export function ekoOgut(durum: EkoDurum, yedekAy: number, net: number): EkoOgut {
  if (durum === 'durgun' && net < 0) return 'gecici';
  if (yedekAy < EKONOMI_USTA.yedekAy) return 'yedekAz';
  return durum === 'yavasliyor' ? 'yavasliyor' : durum === 'canli' ? 'canli' : 'iyi';
}
