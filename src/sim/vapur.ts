import { VAPUR } from '../data/raylar';
import { deckHeightAt, Tile, tileAt } from './terrain';
import type { World } from './world';

/** Vapurun izlediği çizgi: iskele uçlarından su kareleri boyunca yumuşatılmış noktalar. */
export interface HatCizgi { pts: [number, number][]; acc: number[]; len: number; sayi: number }
/** Çalışan hat: iki iskele karesi ve iskelelerin suya bakan yönleri. */
export interface VapurHat extends HatCizgi { a: number; b: number; yonA: [number, number]; yonB: [number, number] }
/** Bir vapurun o anki yeri: hat üzerindeki uzaklığı ve yanaştığı iskele (yoldaysa −1); `geri`: b'den a'ya. */
export interface VapurYer { h: VapurHat; no: number; d: number; iskele: number; geri: boolean;
  /** İskelede bekleyen başka vapurun yanına yanaşır: kaçıncı sırada (yalnızca görüntü, yana kayma). */
  yanas?: number }

/** Vapur kimliği araç olarak: otobüs +, tren −kimlik, vapur bundan küçük. Uçlardan kurulur, hat listesi değişince de aynı kalır. */
const VAPUR_NO = -(2 ** 30);
export const vapurMu = (arac: number): boolean => arac <= VAPUR_NO;

/**
 * Hat çizgisi: iskelenin ucundan (kıyıdan ~1.55 kare suya) su karelerinin ortalarından karşı iskeleye;
 * iki kez Chaikin yumuşatması (uçlar sabit). Vapur sayısı uzunlukla (`VAPUR.hatBasina`, en az 1, en çok `azami`).
 */
export function hatCiz(yol: number[], N: number): HatCizgi {
  const xz = (k: number): [number, number] => [(k % N) + 0.5, Math.floor(k / N) + 0.5];
  const ic = yol.slice(1, -1).map(xz);
  const uc = (iskeleK: number, su: [number, number] | undefined): [number, number] => {
    const [x, z] = xz(iskeleK);
    if (!su) return [x, z];
    // İskelenin ucuna burunla yanaşır: iskele 1.17 kare uzanır, vapurun yarı boyu ~0.37
    const L = Math.hypot(su[0] - x, su[1] - z) || 1;
    return [x + ((su[0] - x) / L) * 1.55, z + ((su[1] - z) / L) * 1.55];
  };
  // İskeleye bitişik su karesinin ortası (1 kare) vapurun durduğu yerden (1,55) kıyıya yakın: çizgiye girerse vapur önce iskeleye geri gider
  const orta = ic.length >= 3 ? ic.slice(1, -1) : ic;
  let p: [number, number][] = [uc(yol[0], ic[0]), ...orta, uc(yol[yol.length - 1], ic[ic.length - 1])];
  for (let r = 0; r < 2 && p.length > 2; r++) {
    const q: [number, number][] = [p[0]];
    for (let k = 0; k < p.length - 1; k++) {
      const [ax, az] = p[k], [bx, bz] = p[k + 1];
      if (k > 0) q.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25]);
      if (k < p.length - 2) q.push([ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]);
    }
    q.push(p[p.length - 1]);
    p = q;
  }
  const acc = [0];
  for (let k = 1; k < p.length; k++) acc.push(acc[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
  const len = acc[acc.length - 1];
  return { pts: p, acc, len, sayi: Math.max(1, Math.min(VAPUR.azami, Math.round(len * VAPUR.hatBasina))) };
}

/** Hat üzerinde d uzaklığındaki nokta. */
export function hatNokta(h: HatCizgi, d: number): [number, number] {
  if (h.pts.length < 2 || h.len <= 0) return h.pts[0] ?? [0, 0];
  let k = 1;
  while (k < h.acc.length - 1 && h.acc[k] < d) k++;
  const a = h.pts[k - 1], b = h.pts[k], f = Math.max(0, Math.min(1, (d - h.acc[k - 1]) / (h.acc[k] - h.acc[k - 1] || 1)));
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}

/**
 * Tek başlı vapurun a → b yönüne göre dönüklüğü (radyan, 0..2π). İskelede burnu karaya bakar; geri çıkar, sonra burnunu
 * yola çevirir. Turun başı ve sonu aynı yöne bakar, hiçbir yerde sıçramaz. Kısa hatta dönüş varmadan biter.
 */
export function vapurDonus({ h, d, geri }: Pick<VapurYer, 'h' | 'd' | 'geri'>): number {
  const K = VAPUR.klasik, son = Math.min(K.donus, h.len * 0.8), bas = Math.min(K.geri, son * 0.2);
  const f = Math.max(0, Math.min(1, ((geri ? h.len - d : d) - bas) / (son - bas || 1)));
  return (geri ? Math.PI : 0) + Math.PI * (1 - f * f * (3 - 2 * f));
}

/** Karşılaşan klasik vapurlar birbirinin içinden geçmesin: açıkta herkes kendi sağından gider (kare); iskelelerin önünde 0. */
export function vapurYan({ h, d }: Pick<VapurYer, 'h' | 'd'>): number {
  const K = VAPUR.klasik, f = Math.max(0, Math.min(1, (Math.min(d, h.len - d) - K.donus) / 1.5));
  return K.yan * f * f * (3 - 2 * f);
}

/**
 * İstanbul iskelelerinin biçimi (SORULAR 271): iskele karesi → 0 çinili taş, 1 ahşap. Hattın iki ucu farklıdır; ortak
 * iskele ilk hattaki biçimini korur (iki ucu da eski iskele olan hatta ikisi aynı olabilir).
 */
export function iskeleBicim(hatlar: readonly (readonly [number, number])[]): Map<number, 0 | 1> {
  const l = new Map<number, 0 | 1>();
  for (const [a, b] of hatlar) {
    const x = l.get(a), y = l.get(b);
    if (x === undefined) l.set(a, y === undefined ? 0 : y ? 0 : 1);
    if (y === undefined) l.set(b, l.get(a) ? 0 : 1);
  }
  return l;
}

/** Rıhtımdan (0,45) iskele tahtasına inen basamakların boyu: kıyı ne kadar yüksekse o kadar uzun. */
export const basamakBoy = (fark: number): number => Math.max(0.05, Math.min(0.32, fark * 0.8));

/** İskelenin yüzü: hattın ilk su karesine doğru (yoksa herhangi bir su komşusu). */
export function iskeleYonu(w: World, uc: number, komsu: number | undefined): [number, number] {
  const N = w.size, i = uc % N, j = Math.floor(uc / N);
  if (komsu !== undefined) {
    const di = (komsu % N) - i, dj = Math.floor(komsu / N) - j;
    if (Math.abs(di) + Math.abs(dj) === 1) return [di, dj];
  }
  return ([[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][]).find(([di, dj]) => tileAt(w.terrain, i + di, j + dj) === Tile.Water) ?? [0, 1];
}

/**
 * Vapur seferleri (SORULAR 233): vapurlar hattın iki ucu arasında gidip gelir, uçta `VAPUR.bekle` saniye bekler; aynı
 * hattakiler eşit aralıklı. Yalnızca oyun saatinden hesaplanır (kayda yazılmaz); görüntü ve yolcular aynı tarifeyi okur.
 * Fırtınada (SORULAR 262) tarife bozulmaz: yoldaki vapur iskelesine varır ve orada kalır; seferler açılınca tarifedeki yeri
 * yine o iskeleye gelene kadar bekler. Bu yüzden hiçbir vapur sıçramaz ve bekleme süresini saklamak gerekmez.
 */
export class VapurSefer {
  hatlar: VapurHat[] = [];
  /** İskelede tutulan vapurlar: iskele, yön, yan yana sıra; `cikti`: seferi başladı, sırası uzaklaşınca silinir. */
  private tutulan = new Map<number, { k: number; geri: boolean; sira: number; cikti?: boolean }>();
  private yeniler: VapurYer[] = [];

  constructor(private w: World) {}

  yenile(): void {
    this.hatlar = this.w.vapurlar.map(([a, b], n) => {
      const yol = this.w.vapurYollari[n] ?? [a, b];
      return { a, b, ...hatCiz(yol, this.w.size), yonA: iskeleYonu(this.w, a, yol[1]), yonB: iskeleYonu(this.w, b, yol[yol.length - 2]) };
    });
    const var_ = new Set(this.tarife(0).map((x) => x.no));
    for (const no of this.tutulan.keys()) if (!var_.has(no)) this.tutulan.delete(no);
    this.yeniler = [];
  }

  /** Bu saniyede hattaki g. vapur. */
  private yer(h: VapurHat, g: number, sn: number): VapurYer {
    const yol = h.len / VAPUR.hiz, yarim = yol + VAPUR.bekle, T = 2 * yarim;
    // Gidiş: bekle, yol; dönüş: bekle, yol (geri)
    const u = (((sn + (g * T) / h.sayi) % T) + T) % T, geri = u >= yarim, v = geri ? u - yarim : u;
    const f = v < VAPUR.bekle ? 0 : Math.min(1, (v - VAPUR.bekle) / yol);
    return { h, no: VAPUR_NO - ((h.a * 16384 + h.b) * 4 + g), d: (geri ? 1 - f : f) * h.len, iskele: v < VAPUR.bekle ? (geri ? h.b : h.a) : -1, geri };
  }

  /** Geri al yeni bir dünya kurar: bekleyen vapurlar yerinde kalsın. */
  devral(o: VapurSefer): void { this.tutulan = new Map(o.tutulan); this.yenile(); }

  private bosSira(k: number): number {
    const dolu = new Set([...this.tutulan.values()].filter((t) => t.k === k && !t.cikti).map((t) => t.sira));
    let n = 0;
    while (dolu.has(n)) n++;
    return n;
  }

  /** Her tikte: yanaşanlar; fırtınada iskeledekiler tutulur, sonra tarifesi gelen bırakılır. */
  adim(): void {
    this.yeniler = [];
    if (!this.hatlar.length) return;
    const once = this.tarife(this.simdi - 0.1), kapali = !!this.w.vapurKapali;
    this.tarife(this.simdi).forEach((x, n) => {
      const t = this.tutulan.get(x.no);
      if (t && !t.cikti) {
        if (!kapali && x.iskele === t.k) { t.cikti = true; this.yeniler.push(x); }
      } else if (kapali && x.iskele >= 0) {
        this.tutulan.set(x.no, { k: x.iskele, geri: x.geri, sira: t?.k === x.iskele ? t.sira : this.bosSira(x.iskele) });
        this.yeniler.push(x);
      } else {
        if (t && this.yakinlik(x, t.k) <= 0) this.tutulan.delete(x.no);
        if (x.iskele >= 0 && once[n].iskele !== x.iskele) this.yeniler.push(x);
      }
    });
  }

  /** İskeleye yakınlık 0..1: yanaşırken artar, uzaklaşırken azalır. */
  private yakinlik({ h, d }: VapurYer, k: number): number {
    const f = Math.max(0, Math.min(1, 1 - (k === h.a ? d : h.len - d) / Math.min(2, h.len / 2)));
    return f * f * (3 - 2 * f);
  }

  yerler(sn: number): VapurYer[] {
    const l = this.tarife(sn);
    if (!this.tutulan.size) return l;
    return l.map((x) => {
      const t = this.tutulan.get(x.no);
      if (t && !t.cikti) return { ...x, d: t.geri ? x.h.len : 0, geri: t.geri, iskele: t.k, yanas: t.sira };
      if (t) return { ...x, yanas: t.sira * this.yakinlik(x, t.k) };
      // Yanaştığı iskelede bekleyen varsa yanına
      const k = x.d < x.h.len / 2 ? x.h.a : x.h.b, y = this.yakinlik(x, k);
      return y > 0 ? { ...x, yanas: this.bosSira(k) * y } : x;
    });
  }

  private tarife(sn: number): VapurYer[] {
    return this.hatlar.flatMap((h) => Array.from({ length: h.sayi }, (_, g) => this.yer(h, g, sn)));
  }

  private get simdi(): number { return this.w.tick / 10; }

  bul(no: number, sn = this.simdi): VapurYer | undefined { return this.yerler(sn).find((x) => x.no === no); }

  /** Bu tikte iskeleye yeni yanaşan vapurlar. */
  yanasan(): VapurYer[] { return this.yeniler; }

  /** İskeleden gidilen öteki iskeleler (yolcular kapalıysa boş). */
  karsi(k: number): number[] {
    return VAPUR.yolcu.acik ? this.hatlar.flatMap((h) => (h.a === k ? [h.b] : h.b === k ? [h.a] : [])) : [];
  }

  iskeleler(): number[] { return VAPUR.yolcu.acik ? [...new Set(this.hatlar.flatMap((h) => [h.a, h.b]))] : []; }

  yon(k: number, h = this.hatlar.find((x) => x.a === k || x.b === k)): [number, number] {
    return h ? (h.a === k ? h.yonA : h.yonB) : [0, 1];
  }

  /** İskelede bir nokta: karenin ortasından suya doğru `boy`, yana `en`. */
  nokta(k: number, boy: number, en: number, [dx, dz] = this.yon(k)): [number, number] {
    const N = this.w.size;
    return [(k % N) + 0.5 + dx * boy + dz * en, Math.floor(k / N) + 0.5 + dz * boy - dx * en];
  }

  /** Kıyının iskele tahtasından yüksekliği. */
  private fark(k: number): number {
    const N = this.w.size, t = this.w.terrain;
    return deckHeightAt(t, (k % N) + 0.5, Math.floor(k / N) + 0.5) - t.waterLevel - 0.08;
  }

  /** Sıradaki n. kişinin yeri: basamakların bittiği yerden suya doğru ikişerli. */
  sira(k: number, n: number): [number, number] {
    const V = VAPUR.yolcu;
    return this.nokta(k, V.siraBas + basamakBoy(this.fark(k)) + (n >> 1) * V.siraAra - 0.05, n % 2 ? -V.en : -0.03);
  }

  /** Karadan iskele tahtasına yürüyüş: bekleme salonunun yanından dolanır, sudan geçmez. */
  giris(k: number, [x, z]: [number, number]): [number, number][] {
    const N = this.w.size, [dx, dz] = this.yon(k), rx = x - (k % N) - 0.5, rz = z - Math.floor(k / N) - 0.5;
    const boy = rx * dx + rz * dz, s = rx * dz - rz * dx >= 0 ? 1 : -1;
    return [...(boy < 0.1 ? [this.nokta(k, -0.2, s * 0.42)] : []), this.nokta(k, 0.25, s * 0.36), this.nokta(k, 0.44, s * 0.12)];
  }

  /** İskelenin üstünde duran kişinin yüksekliği: karada zemin, tahtada su seviyesinin hemen üstü. */
  yukseklik(k: number, x: number, z: number): number {
    const N = this.w.size, [dx, dz] = this.yon(k), t = this.w.terrain, cx = (k % N) + 0.5, cz = Math.floor(k / N) + 0.5;
    const boy = (x - cx) * dx + (z - cz) * dz, kara = deckHeightAt(t, cx, cz), tahta = t.waterLevel + 0.15;
    if (boy < 0.45) return boy > -0.45 && Math.abs((x - cx) * dz - (z - cz) * dx) < 0.45 ? kara + 0.02 : deckHeightAt(t, x, z);
    return kara + (tahta - kara) * Math.min(1, (boy - 0.45) / basamakBoy(this.fark(k)));
  }

  /** İskeleye bitişik kaldırım yoksa en yakın yürünen karenin iskeleye bakan iki köşesi; arada su ya da bina varsa yok. */
  uzakKose(k: number, yurunur: (m: number) => boolean): number[] {
    const N = this.w.size, i = k % N, j = Math.floor(k / N), R = VAPUR.yolUzak;
    let en: number[] = [], bd = Infinity;
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const a = i + x, b = j + y, d = Math.hypot(x, y);
      if (d >= bd || !d || !this.w.inBounds(a, b) || !yurunur(b * N + a)) continue;
      let bos = true;
      for (let q = 1; q < 8 && bos; q++) {
        const m = Math.floor(i + 0.5 + (x * q) / 8), n = Math.floor(j + 0.5 + (y * q) / 8);
        if ((m !== i || n !== j) && (m !== a || n !== b) && (tileAt(this.w.terrain, m, n) === Tile.Water || this.w.buildingAt(m, n))) bos = false;
      }
      if (!bos) continue;
      bd = d;
      en = [0, 1, 2, 3].sort((p, q) => uz(p) - uz(q)).slice(0, 2).map((q) => (b * N + a) * 4 + q);
      function uz(q: number): number { return Math.hypot(x + (q & 1 ? 0.4 : -0.4), y + (q & 2 ? 0.4 : -0.4)); }
    }
    return en;
  }
}
