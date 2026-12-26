import { ARACLAR, type AracTuru } from '../data/araclar';
import { HIZMETLER, type HizmetId } from '../data/hizmetler';
import { EKIPLER, OLAYLAR } from '../data/olaylar';
import { CAGRILAR } from '../data/merkez';
import { YATIRIM } from '../data/yatirim';
import { RoadType, YOLLAR } from '../data/yollar';
import { genisYerleri, kopruYerleri } from './merkezSehir';
import type { Building, World } from './world';
import { agirArac, yokusCarpani } from './yokus';

/** Kurulan yatırım: ikinci istasyon (önündeki yol karesi ve sol üst köşesi), köprünün yeni yol kareleri (`yol`) ya da genişletilen sokağın kareleri (`genis`). */
export interface Yatirilan { hizmet?: HizmetId; kare?: number; yer?: [number, number]; yol?: number[]; genis?: number[] }
/** İstasyonun kurulabileceği yer (sol üst köşe), önündeki yol ve ortalama yolu ne kadar kısalttığı (sn). */
export interface YatirimYeri { i: number; j: number; kare: number; kazanc: number }
/** Köprü yeri ya da genişletilecek sokak (devam: yatırım köprüsüne çıkıyor): yapılacak kareler, simgenin yeri (sol üst köşe), ekip başına yolu kısalan binalar (`evler` sırası) ve en çok kısalan süre; kazanc: ekiplerin ortalama kısalması. */
export interface KopruYeri { i: number; j: number; kareler: [number, number][]; kazanc: number; evler: number[]; ekipler: { hizmet: HizmetId; evler: number[]; enCok: number; ortalama: number }[]; devam?: boolean }
export interface YolOlcum { hizli: number; ortalama: number }

/** Verilen karelerden bütün yollara siren süresi (sn); ulaşılmayan yer sonsuz. Dönüşsüz katlı kavşak sayılmaz (hazır şehirde yok). yeni: yapılmış gibi sayılan cadde kareleri. */
export function sirenSureleri(w: World, baslar: number[], arac: AracTuru, yeni?: Set<number>): Float64Array {
  const N = w.size, t = w.traffic, agir = agirArac(arac), hiz = ARACLAR[arac].hiz, s = new Float64Array(N * N).fill(Infinity), kuyruk: number[] = [], sirada = new Uint8Array(N * N), yolHiz = (k: number) => (yeni?.has(k) ? YOLLAR[RoadType.Cadde] : t.yolOf(k)).hiz;
  for (const k of baslar) { s[k] = 1 / yolHiz(k) / hiz; kuyruk.push(k); sirada[k] = 1; }
  for (let q = 0; q < kuyruk.length; q++) {
    const k = kuyruk[q], i = k % N; sirada[k] = 0;
    for (const n of [i > 0 ? k - 1 : -1, i < N - 1 ? k + 1 : -1, k - N, k + N]) {
      if (n < 0 || n >= N * N || !(w.roads[n] || yeni?.has(n) || w.koyPatikasi(n)) || !w.stepOk(k, Math.abs(n - k) === N ? 0 : 1, n)) continue;
      const y = s[k] + 1 / (yolHiz(n) * yokusCarpani(t.egim(k, n), agir)) / hiz;
      if (y >= s[n] - 1e-9) continue;
      s[n] = y;
      if (!sirada[n]) { sirada[n] = 1; kuyruk.push(n); }
    }
  }
  return s;
}

/** Bir vardiyada yatırımların kazandırdığı süre (karnede yazan sayı). */
export const yatirimKazanci = (s: readonly { yatirimSn?: number }[]): number => Math.round(s.reduce((a, x) => a + (x.yatirimSn ?? 0), 0));
/** Şehir Planlamacısı rozetinin katı (0 yok). */
export const planciKati = (sn: number): number => YATIRIM.rozet.filter((e) => sn >= e).length;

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
  /** Köprü ya da geniş yol (`genis`) seçiliyorsa yerleri ve denenen yer. */
  genis = false;
  kopruler: KopruYeri[] | null = null;
  kopru: KopruYeri | null = null;
  readonly kopruVar: boolean;
  readonly genisVar: boolean;
  private ilk: ArrayLike<number> = [];

  constructor(private w: World) {
    this.evler = [...w.buildings.values()].filter((b) => b.zone).map((b) => ({ b, yol: w.roadAccess(b) })).filter((e) => e.yol >= 0);
    this.kopruVar = kopruYerleri(w).length > 0;
    this.genisVar = genisYerleri(w, YATIRIM.sokak).length > 0;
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

  /** Köprü yeri seç: her yerde hangi ekip hangi binaya daha çabuk varır. uc: küçük yaşta en iyi iki yer ve en zayıfı. */
  kopruAc(merkezler: (h: HizmetId) => number[], uc: boolean): void {
    this.bosalt();
    const s = this.yolOlc(kopruYerleri(this.w), merkezler).sort((a, b) => b.kazanc - a.kazanc);
    this.enIyi = Math.max(0, ...s.map((y) => y.kazanc));
    this.kopruler = (uc && s.length > 3 ? [s[0], s[1], s[s.length - 1]] : s).sort((a, b) => a.j - b.j);
  }

  /** Genişletilecek sokak seç: her ekibe en çok yarayan sokak, yatırım köprüsüne çıkan sokak ve en zayıfı. uc: küçük yaşta üçü. kopru: yatırımla yapılan köprülerin kareleri. */
  genisAc(merkezler: (h: HizmetId) => number[], uc: boolean, kopru: Set<number>): void {
    this.bosalt();
    this.genis = true;
    const w = this.w, y = genisYerleri(w, YATIRIM.sokak), s = this.yolOlc(y.map((x) => x.dar), merkezler);
    s.forEach((p, k) => { p.devam = y[k].hat.some(([i, j]) => kopru.has(w.idx(i, j))); });
    s.sort((a, b) => b.kazanc - a.kazanc);
    this.enIyi = Math.max(0, ...s.map((p) => p.kazanc));
    const sirali = [...s.filter((p) => p.devam), ...s.filter((p) => !p.devam)], ekibin = EKIPLER.map((_, e) => s.reduce((a, b) => (b.ekipler[e].ortalama > a.ekipler[e].ortalama ? b : a), s[0]));
    const sec = s.length ? [...new Set([...(uc ? sirali.slice(0, 2) : [...ekibin, ...s.filter((p) => p.devam)]), s[s.length - 1]])] : [];
    // Simge sokağın ötekilerin simgesinden en uzak karesine konur (yan yana sokaklarda üst üste binmesin)
    const uzak = (p: KopruYeri, [i, j]: [number, number]) => Math.min(99, ...sec.slice(0, sec.indexOf(p)).map((o) => Math.hypot(o.i - o.j - i + j, (o.i + o.j - i - j) / 2)));
    for (const p of sec.slice(1)) [p.i, p.j] = p.kareler.reduce((a, b) => (uzak(p, b) > uzak(p, a) ? b : a));
    this.kopruler = sec.sort((a, b) => (a.i - a.j) - (b.i - b.j));
  }

  /** Yerlerin her birinde (hepsi cadde olsa) hangi ekip hangi binaya ne kadar çabuk varır. */
  private yolOlc(yerler: [number, number][][], merkezler: (h: HizmetId) => number[]): KopruYeri[] {
    const w = this.w, bugun = EKIPLER.map(({ hizmet }) => { const arac = this.arac(hizmet), mer = merkezler(hizmet); return { hizmet, arac, mer, s: sirenSureleri(w, mer, arac) }; });
    return yerler.map((kareler): KopruYeri => {
      const yeni = new Set(kareler.map(([i, j]) => w.idx(i, j))), hepsi = new Set<number>();
      const ekipler = bugun.map(({ hizmet, arac, mer, s: once }) => {
        const sonra = sirenSureleri(w, mer, arac, yeni), fark = this.evler.map((e) => once[e.yol] - sonra[e.yol]), evler = fark.flatMap((f, k) => (f >= YATIRIM.fark ? [k] : []));
        for (const k of evler) hepsi.add(k);
        return { hizmet, evler, enCok: Math.max(0, ...fark), ortalama: fark.reduce((a, b) => a + b, 0) / Math.max(1, fark.length) };
      });
      const orta = kareler[kareler.length >> 1];
      return { i: orta[0], j: orta[1], kareler, evler: [...hepsi], ekipler, kazanc: ekipler.reduce((a, e) => a + e.ortalama, 0) / ekipler.length };
    });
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
    const p = this.enIyi > 0 ? ((this.kopru ?? this.secili)?.kazanc ?? 0) / this.enIyi : 0;
    return p >= YATIRIM.iyi ? 'iyi' : p >= YATIRIM.orta ? 'orta' : 'az';
  }

  bosalt(): void { this.kopruler = this.kopru = null; this.genis = false; this.hizmet = null; this.yerler = []; this.secili = null; this.sonra = null; this.sureler = []; }
}
