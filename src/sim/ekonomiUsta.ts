/** Gerçek ekonominin saf hesapları (SORULAR 255). Dalga tohumdan ve aydan çıkar: kayda yazılmaz, geri alma değiştirmez. */
import { EKONOMI_USTA, type EkoDurum, type EkoOgut } from '../data/ekonomiUsta';
import { Rng } from './rng';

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
export function ekoOgut(durum: EkoDurum, yedekAy: number, net: number): EkoOgut {
  if (durum === 'durgun' && net < 0) return 'gecici';
  if (yedekAy < EKONOMI_USTA.yedekAy) return 'yedekAz';
  return durum === 'yavasliyor' ? 'yavasliyor' : durum === 'canli' ? 'canli' : 'iyi';
}
