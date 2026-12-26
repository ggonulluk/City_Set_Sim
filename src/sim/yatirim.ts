import { ARACLAR, type AracTuru } from '../data/araclar';
import { HIZMETLER, type HizmetId } from '../data/hizmetler';
import { OLAYLAR } from '../data/olaylar';
import { CAGRILAR } from '../data/merkez';
import { YATIRIM } from '../data/yatirim';
import type { Building, World } from './world';
import { agirArac, yokusCarpani } from './yokus';

/** Kurulan yatırım: ikinci istasyonun önündeki yol karesi. */
export interface Yatirilan { hizmet: HizmetId; kare: number }
/** İstasyonun kurulabileceği yer (sol üst köşe), önündeki yol ve ortalama yolu ne kadar kısalttığı (sn). */
export interface YatirimYeri { i: number; j: number; kare: number; kazanc: number }
export interface YolOlcum { hizli: number; ortalama: number }

/** Verilen karelerden bütün yollara siren süresi (sn); ulaşılmayan yer sonsuz. Dönüşsüz katlı kavşak sayılmaz (hazır şehirde yok). */
export function sirenSureleri(w: World, baslar: number[], arac: AracTuru): Float64Array {
  const N = w.size, t = w.traffic, agir = agirArac(arac), hiz = ARACLAR[arac].hiz, s = new Float64Array(N * N).fill(Infinity), kuyruk: number[] = [], sirada = new Uint8Array(N * N);
  for (const k of baslar) { s[k] = 1 / t.yolOf(k).hiz / hiz; kuyruk.push(k); sirada[k] = 1; }
  for (let q = 0; q < kuyruk.length; q++) {
    const k = kuyruk[q], i = k % N; sirada[k] = 0;
    for (const n of [i > 0 ? k - 1 : -1, i < N - 1 ? k + 1 : -1, k - N, k + N]) {
      if (n < 0 || n >= N * N || !(w.roads[n] || w.koyPatikasi(n)) || !w.stepOk(k, Math.abs(n - k) === N ? 0 : 1, n)) continue;
      const y = s[k] + 1 / (t.yolOf(n).hiz * yokusCarpani(t.egim(k, n), agir)) / hiz;
      if (y >= s[n] - 1e-9) continue;
      s[n] = y;
      if (!sirada[n]) { sirada[n] = 1; kuyruk.push(n); }
    }
  }
  return s;
}

/** Karneden sonraki yatırım kartı: ekip seçilir, yer denenir. Kurmak `GorevMerkezi.yatirimKur`. */
export class YatirimSecim {
  hizmet: HizmetId | null = null;
  yerler: YatirimYeri[] = [];
  secili: YatirimYeri | null = null;
  readonly evler: { b: Building; yol: number }[];
  /** Seçili yere göre her binaya varış (sn), `evler` sırasıyla. */
  sureler: number[] = [];
  once: YolOlcum = { hizli: 0, ortalama: 0 };
  sonra: YolOlcum | null = null;
  private ilk: ArrayLike<number> = [];

  constructor(private w: World) {
    this.evler = [...w.buildings.values()].filter((b) => b.zone).map((b) => ({ b, yol: w.roadAccess(b) })).filter((e) => e.yol >= 0);
  }

  private arac(h: HizmetId): AracTuru { return OLAYLAR[CAGRILAR.find((c) => OLAYLAR[c.tur].hizmet === h)!.tur].arac; }

  private olc(s: number[]): YolOlcum {
    const v = s.filter((x) => x < Infinity);
    return { hizli: v.filter((x) => x <= YATIRIM.hizli).length, ortalama: v.reduce((a, b) => a + b, 0) / Math.max(1, v.length) };
  }

  /** Ekip seç: bugünkü süreler ve uygun yerler. uc: küçük yaşta üç yer. */
  ekip(h: HizmetId, merkezler: number[], uc: boolean): void {
    const w = this.w, arac = this.arac(h);
    this.hizmet = h; this.secili = null; this.sonra = null;
    this.ilk = sirenSureleri(w, merkezler, arac);
    this.sureler = this.evler.map((e) => this.ilk[e.yol]);
    this.once = this.olc(this.sureler);
    const is = this.evler.map((e) => e.b.i), js = this.evler.map((e) => e.b.j), n = HIZMETLER[h].boyut, yol = new Map<number, number>();
    this.yerler = [];
    for (let j = Math.min(...js); j <= Math.max(...js); j++) for (let i = Math.min(...is); i <= Math.max(...is); i++) {
      const facing = w.serviceFacing(i, j, h);
      if (facing < 0) continue;
      const kare = w.roadAccess({ i, j, w: n, d: n, facing, service: h, zone: 0, level: 1 } as unknown as Building);
      if (kare < 0) continue;
      // Aynı yola bakan yerlerin süresi aynı: bir kez ölçülür
      if (!yol.has(kare)) yol.set(kare, this.once.ortalama - this.olc(this.birlikte(kare, arac)).ortalama);
      this.yerler.push({ i, j, kare, kazanc: yol.get(kare)! });
    }
    this.enIyi = Math.max(0, ...this.yerler.map((y) => y.kazanc));
    this.yerler = uc ? this.ucYer([...w.buildings.values()].filter((b) => b.service === h)) : this.seyrelt();
  }
  private enIyi = 0;

  private birlikte(kare: number, arac: AracTuru): number[] {
    const s = sirenSureleri(this.w, [kare], arac);
    return this.evler.map((e) => Math.min(this.ilk[e.yol], s[e.yol]));
  }

  /** En iyi, orta ve zayıf birer yer; birbirinden uzak, soldan sağa. */
  private ucYer(eski: { i: number; j: number }[]): YatirimYeri[] {
    const s = [...this.yerler].sort((a, b) => b.kazanc - a.kazanc), out: YatirimYeri[] = [];
    for (const pay of [1, 0.05, 0.55]) {
      const hedef = this.enIyi * pay, uzak = s.filter((y) => out.every((o) => Math.hypot(o.i - y.i, o.j - y.j) >= YATIRIM.ara) && eski.every((o) => Math.hypot(o.i - y.i, o.j - y.j) >= YATIRIM.ara - 2));
      if (uzak.length) out.push(uzak.reduce((a, b) => (Math.abs(b.kazanc - hedef) < Math.abs(a.kazanc - hedef) ? b : a)));
    }
    return out.sort((a, b) => (a.i - a.j) - (b.i - b.j));
  }

  /** Yan yana duran yerlerden birer tane (en iyiden başlayarak). */
  private seyrelt(): YatirimYeri[] {
    const out: YatirimYeri[] = [];
    for (const y of [...this.yerler].sort((a, b) => b.kazanc - a.kazanc)) if (out.every((o) => Math.hypot(o.i - y.i, o.j - y.j) >= YATIRIM.seyrek)) out.push(y);
    return out;
  }

  dene(y: YatirimYeri): void {
    this.secili = y;
    this.sureler = this.birlikte(y.kare, this.arac(this.hizmet!));
    this.sonra = this.olc(this.sureler);
  }

  /** Seçili yer ne kadar işe yarıyor (en iyi yere göre). */
  get sonuc(): 'iyi' | 'orta' | 'az' {
    const p = this.enIyi > 0 ? (this.secili?.kazanc ?? 0) / this.enIyi : 0;
    return p >= YATIRIM.iyi ? 'iyi' : p >= YATIRIM.orta ? 'orta' : 'az';
  }

  bosalt(): void { this.hizmet = null; this.yerler = []; this.secili = null; this.sonra = null; this.sureler = []; }
}
