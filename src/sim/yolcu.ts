import { SEFER } from '../data/sefer';
import { GAR, GAR_TUR } from '../data/gar';
import { GUNDELIK } from '../data/araclar';
import { OTOBUS } from '../data/otobus';
import { RAY, RAYLAR, VAPUR, type RayTuru } from '../data/raylar';
import { dilim } from '../data/zaman';
import type { TakipAmac } from '../data/takip';
import type { Building } from './world';
import type { RailLine, Train } from './rail';
import type { Car, Pose, Traffic, TrafficWorld, Walker } from './traffic';
import { nodePos } from './traffic';
import { DURAK_TALEP } from '../data/durakTalep';
import { AKTARMA } from '../data/topluTasima';
import { hash2 } from './rng';
import { aktarmaYollari, type Bacak } from './aktarma';
import { vapurMu, type VapurYer } from './vapur';

/**
 * Durak anahtarı: kare + türü × 2^20 (0 otobüs, 1 tren, 2 tramvay, 3 metro, 4 vapur).
 * Aynı karede hem metro girişi hem başka durak olabilir; otobüste anahtar karenin kendisidir.
 */
export const durakAnahtar = (k: number, tur: number): number => k + tur * 0x100000;
/** Vapur iskelesinin durak türü. */
export const ISKELE = 4;
export const durakKare = (d: number): number => d % 0x100000;
export const durakTuru = (d: number): number => Math.floor(d / 0x100000);

/** Araçtaki yolcu: aynı yaya (aynı kimlik), inene kadar çizilmez. arac: otobüs kimliği, raylıda −tren kimliği. */
export interface Binen { p: Walker; arac: number; iner: number }

const AMAC: Record<'yuru' | 'bekle' | 'bindi' | 'indi', [TakipAmac, TakipAmac, TakipAmac]> = {
  yuru: ['yayaOtobus', 'rayYuru', 'vapurYuru'], bekle: ['yayaBekler', 'rayBekler', 'vapurBekler'],
  bindi: ['yayaBindi', 'rayBindi', 'vapurBindi'], indi: ['yayaIndi', 'rayIndi', 'vapurIndi'],
};
const amacOf = (ne: keyof typeof AMAC, d: number): TakipAmac => AMAC[ne][durakTuru(d) === ISKELE ? 2 : durakTuru(d) ? 1 : 0];

/** İlk sıradaki kişi sayısı; fazlası arkaya dizilir. */
const SIRA = 6;

/**
 * Toplu taşıma yolcuları (SORULAR 169, 2. ve 3. adım): durağa yürür, sırada bekler, araç durunca biner,
 * başka durakta iner ve gideceği yere yürür. Kişi baştan sona aynı yaya nesnesidir (takip kopmaz).
 */
export class Yolcular {
  icinde: Binen[] = [];
  /** Otobüs durağının otobüs gelen yanı: yolun +z / +x (1) ya da −z / −x (−1) kaldırımı. İlk otobüs uğrayınca belli olur. */
  readonly yan = new Map<number, 1 | -1>();
  private binis = new Map<number, number>();
  private gun = -1;
  private yakinlar = new Map<number, { ev: Building[]; is: Building[] }>();
  /** Raylı durak → hattının bütün durakları (hatlar değişince yenilenir). */
  private rayHat = new Map<number, number[]>();
  private sonHatlar: RailLine[] | null = null;

  constructor(private t: Traffic, private w: TrafficWorld) {}

  /** Binalar ya da duraklar değişti. */
  yenile(): void { this.yakinlar.clear(); this.uzaktan.clear(); this.erisim.clear(); this.rotalar.clear(); }

  /** Aktarma yürüyüşleri (iki durak arası rota; yol ya da ray değişince silinir) ve durak başına aktarmalı yolculuklar. */
  private gecisler = new Map<string, boolean>();
  private rotalar = new Map<string, Bacak[][]>();
  private agIzi = '';

  /** Durakların tümü (anahtar), hattı çalışanlar. */
  durakListe(): number[] {
    return [...this.t.otobusTurlari.flat(), ...this.raylar.keys(), ...this.w.vapurSefer.iskeleler().map((k) => durakAnahtar(k, ISKELE))];
  }

  private uzaklik(a: number, b: number): number {
    const N = this.w.size, x = durakKare(a), y = durakKare(b);
    return Math.abs((x % N) - (y % N)) + Math.abs(Math.floor(x / N) - Math.floor(y / N));
  }

  /** a durağından b durağına yürünür mü (kaldırımdan). */
  private yurunurMu(a: number, b: number): boolean {
    const iz = `${a}.${b}`;
    let v = this.gecisler.get(iz);
    if (v === undefined) this.gecisler.set(iz, v = this.durakYolu(a, b) !== null);
    return v;
  }

  private durakYolu(a: number, b: number, bas = this.koseler(a, this.yan.get(a))): number[] | null {
    const son = this.koseler(b, this.yan.get(b));
    if (!bas.length || !son.length) return null;
    const yol = this.t.walkGraph(bas, new Set(son), durakKare(b));
    return yol && yol.length <= AKTARMA.yol ? yol : null;
  }

  /** Bu duraktan aktarmayla gidilen yerler: ev ya da iş yakınında biten yolculuklar. */
  aktarmalar(s: number, tur: 'ev' | 'is' = this.hedefTur): Bacak[][] {
    if (!AKTARMA.acik) return [];
    const v = this.w.version, liste = this.durakListe(), ag = `${v.roads}.${v.paths}.${v.rails}.${v.junctions}.${liste.join()}`;
    if (ag !== this.agIzi) { this.agIzi = ag; this.gecisler.clear(); this.rotalar.clear(); }
    const iz = `${s}.${tur}`;
    let r = this.rotalar.get(iz);
    if (!r) {
      const yakin = (d: number) => liste.filter((x) => x !== d && !this.hat(d)?.includes(x)).map((x) => ({ d: x, uz: this.uzaklik(d, x) })).filter((x) => x.uz <= AKTARMA.yuru && this.yurunurMu(d, x.d));
      r = aktarmaYollari(s, (d) => this.hat(d), yakin, (d) => this.uzaklik(s, d) >= AKTARMA.enAz && this.yakin(d)[tur].length > 0);
      this.rotalar.set(iz, r);
    }
    return r;
  }

  /** Durağa bağlı yolcu: bekleyen, yürüyen ve aktarmayla gelecek olan (sıra taşmasın). */
  private bagli(d: number): number {
    const say = (p: Walker) => p.durak === d || !!p.rota?.some((b, n) => n > p.bacak! && b.bin === d);
    return this.t.walkers.reduce((n, p) => n + (say(p) ? 1 : 0), 0) + this.icinde.reduce((n, b) => n + (say(b.p) ? 1 : 0), 0);
  }

  private azami(d: number): number {
    const tur = durakTuru(d);
    const az = tur === ISKELE ? VAPUR.yolcu.bekleyen : tur ? (tur === 1 && this.w.garDuraklar?.has(durakKare(d)) ? GAR.bekleyen : RAY.bekleyen[tur as RayTuru]) : OTOBUS.bekleyenAzami;
    // SORULAR 233: kalabalık durakta daha çok kişi görünür
    return DURAK_TALEP.acik ? Math.max(az, Math.min(DURAK_TALEP.figur, Math.ceil(this.t.durakTalep.bekleyen(d)))) : az;
  }

  /** Yola çıkan yolcunun aktarmalı yolculuğu; doğrudan gidecekse yok. */
  private rotaSec(d: number, dogrudan: boolean): Bacak[] | undefined {
    const r = this.aktarmalar(d);
    if (!r.length || (dogrudan && hash2(this.t.sonrakiKimlik, 236) >= AKTARMA.pay)) return undefined;
    const s = r[this.t.rng.int(0, r.length - 1)];
    return s.every((b, n) => this.acik(b.bin) && (!n || this.bagli(b.bin) < this.azami(b.bin))) ? s : undefined;
  }

  /** Aktarmalı yolcunun bu durakta bineceği araçtan ineceği durak; hat değiştiyse yok (sıradan yolcu olur). */
  private rotaIner(p: Walker, d: number): number | undefined {
    const b = p.rota?.[p.bacak!];
    if (b && b.bin === d && this.hat(d)?.includes(b.in)) return b.in;
    p.rota = p.bacak = undefined;
    return undefined;
  }

  /** Aktarma: indiği duraktan sıradaki binişin durağına yürür. */
  private aktar(p: Walker, d: number, s?: number): boolean {
    const b = p.rota?.[p.bacak!];
    if (!b || !this.acik(b.bin) || !this.hat(b.bin)?.includes(b.in)) return false;
    const nodes = this.durakYolu(d, b.bin, this.koseler(d, s));
    if (!nodes) return false;
    Object.assign(p, { nodes, k: 0, t: 0, cur: nodes[0] >> 2, wait: 0, crossing: -1, amac: 'aktarma', hal: 'yuru', hedef: nodePos(this.w, nodes[0]), durak: b.bin });
    this.gardanCik(p, d);
    return true;
  }

  /** Otobüsler gece çalışmaz; trenler hep, vapurlar fırtına dışında çalışır. `saat` verilirse yalnızca tarife sorulur. */
  acik(d: number, saat?: number): boolean {
    if (durakTuru(d) === ISKELE && saat === undefined && this.w.vapurKapali) return false;
    const [a, b] = GUNDELIK.belediyeOtobusu.saat, s = saat ?? this.w.hour;
    return durakTuru(d) > 0 || (s >= a && s < b);
  }

  private get raylar(): Map<number, number[]> {
    const net = this.w.railNet;
    net.refresh();
    if (this.sonHatlar !== net.lines) {
      this.sonHatlar = net.lines;
      this.rayHat.clear();
      for (const l of net.lines) {
        const d = l.stopIdx.map((n) => durakAnahtar(l.route[n], l.kind));
        for (const x of d) this.rayHat.set(x, d);
      }
    }
    return this.rayHat;
  }

  /** Durağın bağlı olduğu duraklar; hattı çalışmıyorsa yok. */
  hat(d: number): number[] | undefined {
    if (durakTuru(d) === ISKELE) {
      const k = durakKare(d), o = this.w.vapurSefer.karsi(k);
      return o.length ? [k, ...o].map((x) => durakAnahtar(x, ISKELE)) : undefined;
    }
    return durakTuru(d) ? this.raylar.get(d) : this.w.otobus[d] ? this.t.otobusTurlari.find((x) => x.includes(d)) : undefined;
  }

  /** Bu karedeki çalışan durağın anahtarı (dokununca), yoksa -1. */
  durakAt(k: number): number {
    return [3, 1, 2, ISKELE, 0].map((t) => durakAnahtar(k, t)).find((d) => this.hat(d)) ?? -1;
  }

  /** Durakta şu an bekleyen kişi. */
  bekleyen(d: number): number {
    return this.t.walkers.reduce((n, p) => n + (p.durak === d && (p.hal === 'bekle' || p.hal === 'sira') ? 1 : 0), 0);
  }

  /** Bugün bu duraktan binen kişi. */
  bugunBinen(d: number): number { return this.gun === this.w.day ? this.binis.get(d) ?? 0 : 0; }

  /** İskele → uzaktaki bina → yürüyüş (kare); iskele → her kareye yürüyüş uzunluğu (−1 yok). */
  private uzaktan = new Map<number, Map<Building, number>>();
  private yuruyus = new Map<number, Int16Array>();
  private erisim = new Map<Building, number>();
  private yuruIzi = '';

  /** İskeleden yürünerek ulaşılan kareler (SORULAR 258). */
  private yuruUz(k: number): Int16Array {
    let u = this.yuruyus.get(k);
    if (u) return u;
    const N = this.w.size, git = (m: number) => this.t.yurunur(m) || !!this.w.yayaUst[m];
    this.yuruyus.set(k, u = new Int16Array(N * N).fill(-1));
    const q: number[] = [];
    for (const n of this.koseler(durakAnahtar(k, ISKELE))) if (u[n >> 2] < 0) { u[n >> 2] = 1; q.push(n >> 2); }
    for (let h = 0; h < q.length; h++) {
      const m = q[h], i = m % N;
      if (u[m] >= VAPUR.kara.yol) break;
      for (const x of [i > 0 ? m - 1 : -1, i + 1 < N ? m + 1 : -1, m - N, m + N]) if (x >= 0 && x < N * N && u[x] < 0 && git(x)) { u[x] = u[m] + 1; q.push(x); }
    }
    return u;
  }

  /** Karanın geri kalanı: iskeleye yürünen, öbür yakanın iskelesine daha yakın olmayan binalar. */
  private karadan(d: number, y: { ev: Building[]; is: Building[] }): void {
    const k = durakKare(d), u = this.yuruUz(k), karsi = this.w.vapurSefer.karsi(k).map((o) => this.yuruUz(o)), var_ = new Set([...y.ev, ...y.is]), uz = new Map<Building, number>();
    for (const b of this.w.buildings.values()) {
      if (var_.has(b) || b.service === 'trenGari') continue;
      let a = this.erisim.get(b);
      if (a === undefined) this.erisim.set(b, a = this.w.walkAccess(b));
      const m = a < 0 ? -1 : u[a];
      if (m < 0 || karsi.some((o) => o[a!] >= 0 && o[a!] < m)) continue; // köprüyle bağlıysa kendi yakasından biner
      uz.set(b, m);
      if (b.service || b.zone !== 1) y.is.push(b); else y.ev.push(b);
    }
    if (uz.size) this.uzaktan.set(d, uz);
  }

  /** Binanın bu duraktaki ağırlığı: yakındaysa 1, uzaktaysa uzaklığın karesiyle azalır. */
  agirlik(d: number, b: Building): number {
    this.yakin(d);
    const m = this.uzaktan.get(d)?.get(b);
    return m === undefined ? 1 : Math.min(1, (VAPUR.yolcu.yakin / m) ** 2);
  }

  /** Listeden bir bina sırası; uzaktan gelen varsa yakındakiler öne geçer. */
  private binaSec(d: number, l: Building[]): number {
    if (!this.uzaktan.has(d)) return this.t.rng.int(0, l.length - 1);
    const ag = l.map((b) => this.agirlik(d, b));
    let z = this.t.rng.next() * ag.reduce((a, b) => a + b, 0), n = 0;
    while (n < l.length - 1 && (z -= ag[n]) >= 0) n++;
    return n;
  }

  /** Durağa yolcu gelen evler ve iş yerleri: yürüme uzaklığındakiler, iskelede bağlı bütün kara. */
  yakin(d: number): { ev: Building[]; is: Building[] } {
    const kara = VAPUR.kara.acik && durakTuru(d) === ISKELE;
    if (kara) {
      const v = this.w.version, iz = `${v.roads}.${v.paths}.${v.decor}`;
      if (iz !== this.yuruIzi) { this.yuruIzi = iz; this.yuruyus.clear(); this.erisim.clear(); for (const x of [...this.yakinlar.keys()]) if (durakTuru(x) === ISKELE) { this.yakinlar.delete(x); this.uzaktan.delete(x); } }
    }
    let y = this.yakinlar.get(d);
    if (!y) {
      const N = this.w.size, k = durakKare(d), i = k % N, j = Math.floor(k / N), tur = durakTuru(d);
      const r = tur === ISKELE ? VAPUR.yolcu.yakin : tur ? (tur === 1 && this.w.garDuraklar?.has(k) ? GAR.yakin : RAYLAR[tur as RayTuru].yakin) : OTOBUS.yolcuYakin;
      y = { ev: [], is: [] };
      for (const b of this.w.buildings.values()) {
        if (Math.abs(b.i - i) > r || Math.abs(b.j - j) > r) continue;
        if (b.service === 'trenGari') continue;
        if (b.service || b.zone !== 1) y.is.push(b); else y.ev.push(b);
      }
      this.yakinlar.set(d, y);
      if (kara) this.karadan(d, y);
    }
    return y;
  }

  /** Gündüz evden işe / dükkâna, akşam ve gece tersi. */
  private get hedefTur(): 'ev' | 'is' { const d = dilim(this.w.hour); return d === 'aksam' || d === 'gece' ? 'ev' : 'is'; }

  private inecekler(d: number, duraklar?: Set<number>): number[] {
    return this.hat(d)?.filter((x) => x !== d && (!duraklar || duraklar.has(durakKare(x))) && this.yakin(x)[this.hedefTur].length) ?? [];
  }

  private inecek(d: number, duraklar?: Set<number>): number {
    const aday = this.inecekler(d, duraklar);
    return aday.length ? aday[this.t.rng.int(0, aday.length - 1)] : -1;
  }

  /** Yol ya da ray doğu-batı mı uzanıyor. */
  private dogu(d: number): boolean {
    const N = this.w.size, k = durakKare(d), i = k % N, r = this.w.roads, tur = durakTuru(d);
    if (tur && !(tur === 2 && r[k])) return (this.w.railNet.mask(k, tur) & 0b1010) !== 0;
    return (i > 0 && !!r[k - 1]) || (i + 1 < N && !!r[k + 1]);
  }

  /** Durak karesinde bir nokta: yol boyunca `boy`, yolun ortasından `en`. */
  private nokta(d: number, s: number, boy: number, en: number): [number, number] {
    const N = this.w.size, k = durakKare(d), i = k % N + 0.5, j = Math.floor(k / N) + 0.5;
    if (durakTuru(d) === 3) return [i, j + 0.05]; // metro: merdiven
    return this.dogu(d) ? [i + boy, j + s * en] : [i + s * en, j + boy];
  }

  private siraYeri(d: number, s: number, n: number): [number, number] {
    if (durakTuru(d) === ISKELE) return this.w.vapurSefer.sira(durakKare(d), n);
    // Yedinci kişiden sonrası ilk sıranın arkasında, aralarda
    const arka = n >= SIRA ? 1 : 0;
    return this.nokta(d, s, (durakTuru(d) === 1 ? RAY.peronBas : OTOBUS.siraBas) + (n % SIRA + arka / 2) * OTOBUS.siraAra, OTOBUS.siraEn + arka * 0.1);
  }

  /**
   * Yayanın durağa girip çıktığı kaldırım köşeleri. Otobüste durağın kendi yanı; raylıda durak karesi
   * yürünürse o, değilse komşu karelerin durağa bakan köşeleri (yolun karşısından düz çizgiyle gelinmesin).
   */
  private koseler(d: number, s?: number): number[] {
    const k = durakKare(d);
    if (durakTuru(d) === ISKELE && !this.t.yurunur(k)) {
      const y = this.komsuKoseler(k);
      return y.length ? y : this.w.vapurSefer.uzakKose(k, (m) => this.t.yurunur(m));
    }
    if (!durakTuru(d)) return (this.dogu(d) ? (s! > 0 ? [2, 3] : [0, 1]) : s! > 0 ? [1, 3] : [0, 2]).map((q) => k * 4 + q);
    if (this.t.yurunur(k)) return [0, 1, 2, 3].map((q) => k * 4 + q);
    const gar = this.garOf(d), a = gar ? this.w.walkAccess(gar) : -1;
    return a < 0 ? this.komsuKoseler(k) : [...new Set([...this.komsuKoseler(k), ...this.t.doorNodes(gar!, a)])];
  }

  /** İstasyonun garı (yalnızca tren). */
  private garOf(d: number): Building | undefined {
    return durakTuru(d) === 1 ? this.w.garDuraklar?.get(durakKare(d)) : undefined;
  }

  /**
   * Kaldırımdaki noktadan perona garın içinden geçiş (SORULAR 236): ön kapı, sonra peron. Haydarpaşa'da deniz
   * kapısından avluya ya da kolun köşesinden dolanarak. Garın arkasından değil, istasyonun yanından gelen düz yürür.
   */
  private garGecis(d: number, [x, z]: [number, number]): [number, number][] {
    const g = this.garOf(d);
    if (!g) return [];
    const w = g.w ?? 1, h = g.d ?? 1, cx = g.i + w / 2, cz = g.j + h / 2, [fx, fz] = ([[0, 1], [1, 0], [0, -1], [-1, 0]] as const)[g.facing];
    const on = (x - cx) * fx + (z - cz) * fz, yan = (x - cx) * fz - (z - cz) * fx, uz = Math.max(w, h) / 2, der = Math.min(w, h) / 2;
    const P = (a: number, s: number): [number, number] => [cx + fx * a + fz * s, cz + fz * a - fx * s];
    if (GAR_TUR[g.service!] === 'sirt') return on < -der ? [] : on > der ? [P(der, 0), P(-der + 0.1, 0)] : [P(-der + 0.1, Math.sign(yan) * (uz - 0.1))];
    return on > der ? [] : on < -der ? [P(-der, 0), P(der, 0)] : [P(der + 0.1, Math.sign(yan) * (uz + 0.05))];
  }

  private komsuKoseler(k: number): number[] {
    const N = this.w.size, i = k % N, j = Math.floor(k / N), out: number[] = [];
    for (const [di, dj, q] of [[1, 0, [0, 2]], [-1, 0, [1, 3]], [0, 1, [0, 1]], [0, -1, [2, 3]]] as [number, number, number[]][]) {
      const x = i + di, y = j + dj, m = y * N + x;
      if (x >= 0 && y >= 0 && x < N && y < N && this.t.yurunur(m)) out.push(...q.map((n) => m * 4 + n));
    }
    return out;
  }

  /** Bu karedeki raylı durağa yoldan yürünemiyor mu: yanında kaldırım yok ya da patikası hiçbir yola çıkmıyor. */
  yolsuz(k: number): boolean {
    const tur = [3, 1, 2].find((t) => this.w.railNet.isStop(k, t) && this.w.railNet.has(k, t)) ?? (this.w.vapurSefer.iskeleler().includes(k) ? ISKELE : 0);
    if (!tur) return false;
    const N = this.w.size, q = [...new Set(this.koseler(durakAnahtar(k, tur)).map((n) => n >> 2))], gorulen = new Set(q);
    for (let h = 0; h < q.length; h++) {
      const m = q[h], i = m % N;
      if (this.w.roads[m]) return false;
      for (const x of [i > 0 ? m - 1 : -1, i + 1 < N ? m + 1 : -1, m - N, m + N]) {
        if (x < 0 || x >= N * N || gorulen.has(x) || !this.t.yurunur(x)) continue;
        gorulen.add(x); q.push(x);
      }
    }
    return true;
  }

  /** Bu noktadan gelen yolcu hangi perona geçer. */
  private yanaGore(d: number, [x, z]: [number, number]): 1 | -1 {
    const N = this.w.size, k = durakKare(d);
    return (this.dogu(d) ? z - Math.floor(k / N) : x - (k % N)) >= 0.5 ? 1 : -1;
  }

  /** Yolcu hangi durağa çıksın: bekleyeni çok, görüneni az olan önce (SORULAR 233). */
  private durakSec(l: number[]): number {
    if (!DURAK_TALEP.acik) return l[this.t.rng.int(0, l.length - 1)];
    const say = new Map<number, number>();
    for (const p of this.t.walkers) if (p.durak !== undefined) say.set(p.durak, (say.get(p.durak) ?? 0) + 1);
    const ag = l.map((d) => 0.5 + Math.max(0, Math.min(DURAK_TALEP.figur, this.t.durakTalep.bekleyen(d)) - (say.get(d) ?? 0)));
    let z = this.t.rng.next() * ag.reduce((a, b) => a + b, 0), n = 0;
    while (n < l.length - 1 && (z -= ag[n]) >= 0) n++;
    return l[n];
  }

  /** Yeni yolcu: bir durağın yakınındaki binadan durağa yürür. */
  gonder(rayli = false): boolean {
    const duraklar = rayli ? [...this.raylar.keys(), ...(this.w.vapurKapali ? [] : this.w.vapurSefer.iskeleler().map((k) => durakAnahtar(k, ISKELE)))] : this.t.otobusTurlari.flat().filter((k) => this.yan.has(k));
    if (!duraklar.length) return false;
    const d = this.durakSec(duraklar);
    const cikis = this.yakin(d)[this.hedefTur === 'is' ? 'ev' : 'is'];
    return cikis.length > 0 && this.yolaCik(cikis[this.binaSec(d, cikis)], d);
  }

  /** Gündüz her iskeleye ara ara bir yolcu (SORULAR 258): birkaç evlik yerde nüfustan gelen yaya sayısı hep sıfır çıkardı. */
  iskeleYolcu(): void {
    if (!VAPUR.kara.acik || !VAPUR.yolcu.acik || this.w.vapurKapali || this.w.tick % VAPUR.kara.ara || dilim(this.w.hour) === 'gece' || this.t.walkers.length >= this.t.maxWalkers) return;
    for (const k of this.w.vapurSefer.iskeleler()) {
      const d = durakAnahtar(k, ISKELE), l = this.yakin(d)[this.hedefTur === 'is' ? 'ev' : 'is'];
      if (l.length) this.yolaCik(l[this.binaSec(d, l)], d);
    }
  }

  /** Bu binadan bu durağa yolcu. */
  yolaCik(a: Building, d: number): boolean {
    if (!this.acik(d) || this.bagli(d) >= this.azami(d)) return false;
    const dogrudan = this.inecek(d) >= 0, dis = durakTuru(d) === 1 && this.w.railNet.disDurak(durakKare(d));
    let rota = this.rotaSec(d, dogrudan);
    const disari = dis && (dogrudan || rota ? hash2(this.t.sonrakiKimlik, 241) < SEFER.disPay : true); // başka şehre
    if (!dogrudan && !rota && !disari) return false;
    if (disari) rota = undefined;
    const from = this.w.walkAccess(a), goals = this.koseler(d, this.yan.get(d));
    if (from < 0 || !goals.length) return false;
    const nodes = this.t.walkGraph(this.t.doorNodes(a, from), new Set(goals), durakKare(d), this.uzaktan.has(d) ? 20000 : undefined);
    if (!nodes || nodes.length < 2 || nodes.length > (this.uzaktan.has(d) ? VAPUR.kara.yol * 1.5 : OTOBUS.yolcuYol)) return false;
    this.t.walkers.push({ id: this.t.yeniKimlik(), nodes, k: 0, t: 0, cur: from, color: this.t.rng.int(0, 7), wait: 0, crossing: -1, amac: amacOf('yuru', d), durak: d, ev: !a.service && a.zone === 1 ? a : undefined, ...(rota ? { rota, bacak: 0 } : {}), ...(disari ? { disari } : {}) });
    return true;
  }

  /** Durağa vardı: sıradaki boş yere geçer. */
  vardi(p: Walker): void {
    const d = p.durak!, dolu = new Set(this.t.walkers.filter((x) => x !== p && x.durak === d && x.hal).map((x) => x.sira));
    let n = 0;
    while (dolu.has(n)) n++;
    p.sira = n;
    p.sure = 0;
    p.amac = amacOf('bekle', d);
    const [x, z] = nodePos(this.w, p.nodes[p.nodes.length - 1]);
    p.yan = durakTuru(d) === ISKELE ? 1 : durakTuru(d) ? this.yanaGore(d, [x, z]) : this.yan.get(d) ?? 1;
    p.yer = { x, z, dx: 0, dz: 1 };
    this.sirayaGit(p);
    const kapi = this.garGecis(d, [x, z]);
    if (kapi.length) { p.ara = [...kapi.slice(1), p.hedef!]; p.hedef = kapi[0]; }
    if (durakTuru(d) !== ISKELE) return;
    p.iskele = durakKare(d);
    const g = this.w.vapurSefer.giris(p.iskele, [x, z]);
    p.ara = [...g.slice(1), p.hedef!];
    p.hedef = g[0];
  }

  private sirayaGit(p: Walker): void {
    p.hal = 'sira';
    p.arac = p.ara = undefined;
    p.hedef = this.siraYeri(p.durak!, p.yan!, p.sira!);
  }

  /** Bindiği araç hâlâ durakta mı. */
  private aracDurakta(p: Walker): boolean {
    const k = durakKare(p.durak!);
    if (vapurMu(p.arac!)) return this.w.vapurSefer.bul(p.arac!)?.iskele === k;
    return p.arac! < 0 ? this.w.railNet.trains.some((x) => x.id === -p.arac! && x.durak === k)
      : this.t.cars.some((c) => c.id === p.arac && c.dur !== undefined && c.path[c.k] === k);
  }

  /** Bekleyen, binen ya da yeni inen yaya; false: haritadan çıkar. */
  adim(p: Walker, dt: number, hiz: number): boolean {
    if (p.hal === 'bekle') {
      p.sure = (p.sure ?? 0) + dt;
      if (this.acik(p.durak!) && p.sure < (p.bacak ? AKTARMA.sabir : OTOBUS.sabir) && this.hat(p.durak!)) return true;
      return this.eveDon(p);
    }
    if (p.hal === 'bin' && (!this.aracDurakta(p) || (durakTuru(p.durak!) === ISKELE && !this.acik(p.durak!)))) this.sirayaGit(p);
    const y = p.yer!, [hx, hz] = p.hedef!, dx = hx - y.x, dz = hz - y.z, L = Math.hypot(dx, dz), s = hiz * dt;
    p.wait = 0;
    if (L > s) { y.dx = dx / L; y.dz = dz / L; y.x += y.dx * s; y.z += y.dz * s; return true; }
    y.x = hx; y.z = hz;
    if (p.ara?.length) { p.hedef = p.ara.shift(); return true; }
    if (p.hal === 'bin') {
      const d = p.durak!;
      if (p.disari) { this.binisYaz(d); return false; } // trenle şehirden çıktı
      const iner = this.rotaIner(p, d) ?? (vapurMu(p.arac!) ? this.karsida(p.arac!, d) : this.inecek(d, this.trenUlasir(p.arac!)?.duraklar));
      if (iner < 0) { this.sirayaGit(p); return true; }
      this.binisYaz(d);
      this.icinde.push({ p, arac: p.arac!, iner });
      p.amac = amacOf('bindi', d);
      p.durak = p.hal = p.yer = p.hedef = p.iskele = p.ara = p.arac = p.sira = p.yan = p.gizli = undefined;
      return false;
    }
    if (p.hal === 'sira') {
      // Yola dönüp bekler (wait > 0: duran figür); metroda aşağı iner, görünmez
      [y.dx, y.dz] = this.dogu(p.durak!) ? [0.001, -p.yan!] : [-p.yan!, 0.001];
      if (durakTuru(p.durak!) === ISKELE) [y.dx, y.dz] = this.w.vapurSefer.yon(durakKare(p.durak!));
      p.hal = 'bekle'; p.wait = 1; p.t = 0;
      if (durakTuru(p.durak!) === 3) p.gizli = true;
      return true;
    }
    p.hal = p.yer = p.hedef = p.iskele = p.ara = undefined; // yürüyüşe geçer
    if (p.nodes.length < 2) this.vardi(p); // öbür durak aynı köşede
    return true;
  }

  /** Perondan garın içinden geçip kaldırıma çıkar. */
  private gardanCik(p: Walker, d: number): void {
    const son = p.hedef!, kapi = this.garGecis(d, son).reverse();
    if (kapi.length) { p.hedef = kapi[0]; p.ara = [...kapi.slice(1), son]; }
  }

  private binisYaz(d: number): void {
    if (this.gun !== this.w.day) { this.gun = this.w.day; this.binis.clear(); }
    this.binis.set(d, (this.binis.get(d) ?? 0) + 1);
  }

  /** Beklemekten vazgeçti (gece, durak kalktı, araç gelmedi): evine yürür. */
  private eveDon(p: Walker): boolean {
    const d = p.durak!, yakin = this.yakin(d).ev, ev = p.ev && this.w.buildings.has(this.w.idx(p.ev.i, p.ev.j)) ? p.ev : yakin[p.id % Math.max(1, yakin.length)];
    const k = p.iskele;
    p.rota = p.bacak = p.disari = undefined;
    if (!ev || !this.yuru(p, d, p.yan ?? 1, [ev], 'yayaEv')) return false;
    if (k !== undefined) this.iskeledenCik(p, k);
    return true;
  }

  /** Durağın köşesine, oradan binaya yürüyüş; rota yoksa false. */
  private yuru(p: Walker, d: number, s: number, aday: Building[], amac: TakipAmac): boolean {
    const k = durakKare(d);
    if (!durakTuru(d) && !this.w.roads[k]) return false;
    // Raylıda önce bulunduğu peronun köşeleri (rayın üstünden geçmesin)
    let bas = this.koseler(d, s);
    if (p.yer && !p.gizli && durakTuru(d) && durakTuru(d) !== ISKELE) { const ayni = bas.filter((n) => this.yanaGore(d, nodePos(this.w, n)) === s); if (ayni.length) bas = ayni; }
    if (!bas.length) return false;
    for (const b of aday) {
      const to = this.w.walkAccess(b);
      const nodes = to < 0 ? null : this.t.walkGraph(bas, new Set(this.t.doorNodes(b, to)), to, this.uzaktan.has(d) ? 20000 : undefined);
      if (!nodes || nodes.length < 2) continue;
      Object.assign(p, { nodes, k: 0, t: 0, cur: nodes[0] >> 2, wait: 0, crossing: -1, amac, hal: 'yuru', hedef: nodePos(this.w, nodes[0]), durak: undefined, iskele: undefined, ara: undefined, sira: undefined, arac: undefined, yan: undefined, gizli: undefined });
      this.gardanCik(p, d);
      return true;
    }
    return false;
  }

  /** Otobüs durağa yanaştı: inenler iner, bekleyenler kapıya yürür. */
  yanasti(c: Car, k: number): void {
    const s = this.yanOf(c, k);
    // Bekleyen ya da yolda olan varsa durak yanı değişmez: kimse otobüse binmek için yolu ortasından kesmez
    if (this.w.otobus[k] && !this.t.walkers.some((p) => p.durak === k)) this.yan.set(k, s);
    const tur = this.hat(k), acik = this.acik(k);
    this.indir(c, k, (b) => b.iner === k || !acik || !tur?.includes(b.iner));
    this.t.durakTalep.yanasti(c.id, k, acik && !!tur && this.yan.get(k) === s);
    if (acik && tur && this.yan.get(k) === s) this.bindir(c.id, k, OTOBUS.kapasite);
  }

  /** Bu tikte durağa giren trenler, tramvaylar ve metrolar. */
  trenler(): void {
    for (const { t, k } of this.w.railNet.yanasan) this.trenYanasti(t, durakAnahtar(k, t.kind));
  }

  /** Bu tikte iskeleye yanaşan vapurlar: karşıdan gelenler iner, bekleyenler biner. */
  vapurlar(): void {
    if (!VAPUR.yolcu.acik) return;
    for (const v of this.w.vapurSefer.yanasan()) {
      const d = durakAnahtar(v.iskele, ISKELE);
      this.cikar(this.icinde.filter((b) => b.arac === v.no), d);
      if (!this.acik(d)) { this.t.durakTalep.yanasti(v.no, d, false); continue; } // fırtınada kalacak: yalnızca inilir
      this.t.durakTalep.yanasti(v.no, d, true, ((o) => (x: number) => x === o)(this.karsi(v.no, d)));
      this.bindir(v.no, d, VAPUR.yolcu.sigan, v);
    }
  }

  private karsi(arac: number, d: number): number {
    const h = this.w.vapurSefer.bul(arac)?.h;
    return h ? durakAnahtar(h.a === durakKare(d) ? h.b : h.a, ISKELE) : -1;
  }

  /** Bu vapurun karşı iskelesi; orada gidilecek yer yoksa −1. */
  private karsida(arac: number, d: number): number {
    const o = this.karsi(arac, d);
    if (o < 0) return -1;
    // Uzun yürüyen akşama kalabilir: karşıda ev yoksa da biner, var olan binaya gider
    const y = this.yakin(o);
    return y[this.hedefTur].length || (VAPUR.kara.acik && y.ev.length + y.is.length) ? o : -1;
  }

  private trenYanasti(t: Train, d: number): void {
    const hat = this.hat(d);
    this.cikar(this.icinde.filter((b) => b.arac === -t.id && (b.iner === d || !hat?.includes(b.iner))), d);
    const u = this.w.railNet.ulasir(t);
    this.t.durakTalep.yanasti(-t.id, d, !!hat, u && ((x) => u.duraklar.has(durakKare(x))));
    if (hat) this.bindir(-t.id, d, RAY.yolcu);
    if (t.konuk) this.konukIndir(t, d);
  }

  /** Şehir dışından gelenler (SORULAR 241): duraklarda birer ikişer, garda ya da son durakta kalanların hepsi iner. */
  private konukIndir(t: Train, d: number): void {
    const l = this.w.railNet.lines[t.line], n = l.stopIdx.findIndex((x) => l.route[x] === durakKare(d)), x = l.stopIdx[n];
    const kalan = l.garIdx.includes(x) || x === 0 || x === l.route.length - 1 ? 0 : t.dir > 0 ? l.stopIdx.length - 1 - n : n;
    const say = Math.min(Math.ceil(t.konuk! / (kalan + 1)), this.t.maxWalkers - this.t.walkers.length);
    t.konuk = kalan ? t.konuk! - Math.max(0, say) : 0;
    const y = this.yakin(d);
    if (say <= 0 || !y.ev.length && !y.is.length) return;
    const l2: Binen[] = Array.from({ length: say }, () => ({ arac: -t.id, iner: d, p: { id: this.t.yeniKimlik(), nodes: [], k: 0, t: 0, cur: durakKare(d), color: this.t.rng.int(0, 7), wait: 0, crossing: -1 } }));
    this.cikar(l2, d);
    for (const b of l2) b.p.amac = 'rayKonuk';
  }

  private bindir(arac: number, d: number, kapasite: number, v?: VapurYer): void {
    const karsi = v ? this.karsi(arac, d) : -1, karsida = v ? this.karsida(arac, d) : -1;
    if (v && karsi < 0) return;
    const u = this.trenUlasir(arac);
    let bos = kapasite - this.icinde.reduce((n, b) => n + (b.arac === arac ? 1 : 0), 0);
    for (const p of this.t.walkers) {
      if (bos <= 0) break;
      if (p.durak !== d || (p.hal !== 'bekle' && p.hal !== 'sira') || p.ara?.length) continue;
      if (v && (this.rotaIner(p, d) ?? karsida) !== karsi) continue; // bu vapur gideceği yere gitmiyor
      // Şehir dışına çıkacak trene yalnızca önündeki duraklara gidenler ve başka şehre gidenler biner
      if (p.disari ? !u?.dis : u && !this.trendeVar(p, d, u.duraklar)) continue;
      p.hal = 'bin'; p.arac = arac;
      if (p.disari) p.amac = 'rayDisari';
      if (v) {
        // Aynı iskelenin başka yöne bakan tahtasındaki vapura karadan dolaşarak
        const S = this.w.vapurSefer, k = durakKare(d), yon = S.yon(k, v.h), uc = S.nokta(k, VAPUR.yolcu.uc, 0, yon), ayni = yon.join() === S.yon(k).join();
        p.hedef = ayni ? uc : S.nokta(k, 0.3, 0);
        p.ara = ayni ? undefined : [S.nokta(k, 0.3, 0, yon), uc];
        bos--;
        continue;
      }
      // Otobüste tek kapı; trende herkes önündeki kapıya
      p.hedef = this.nokta(d, p.yan!, durakTuru(d) ? (durakTuru(d) === 1 ? RAY.peronBas : OTOBUS.siraBas) + (p.sira! % SIRA) * OTOBUS.siraAra : 0, durakTuru(d) === 1 ? RAY.peronKapi : OTOBUS.kapiEn);
      bos--;
    }
  }

  private trenUlasir(arac: number): ReturnType<TrafficWorld['railNet']['ulasir']> {
    const t = arac < 0 && !vapurMu(arac) ? this.w.railNet.trains.find((x) => x.id === -arac) : undefined;
    return t && this.w.railNet.ulasir(t);
  }

  /** Bu tren, yolcunun gideceği (ya da gidebileceği) bir durağa uğrayacak mı. */
  private trendeVar(p: Walker, d: number, duraklar: Set<number>): boolean {
    const r = this.rotaIner(p, d);
    return r !== undefined ? duraklar.has(durakKare(r)) : this.inecekler(d, duraklar).length > 0;
  }

  /** Otobüsün geldiği yöne göre sağındaki kaldırım. */
  private yanOf(c: Car, k: number): 1 | -1 {
    const d = k - (c.path[c.k - 1] ?? k), N = this.w.size;
    return d === 1 || d === -N ? 1 : d === -1 || d === N ? -1 : this.yan.get(k) ?? 1;
  }

  indir(c: Car, k: number, kim: (b: Binen) => boolean = () => true): void {
    this.cikar(this.icinde.filter((b) => b.arac === c.id && kim(b)), k, this.yanOf(c, k));
  }

  /** Bu yolcular durakta iner ve gideceği yere yürür. s verilmezse (raylı) çıkış köşesine yakın peron. */
  private cikar(inen: Binen[], d: number, s?: 1 | -1): void {
    if (!inen.length) return;
    this.icinde = this.icinde.filter((b) => !inen.includes(b));
    const y = this.yakin(d);
    inen.forEach(({ p }, sira) => {
      if (p.rota) { if (p.rota[p.bacak!]?.in === d) p.bacak!++; else p.rota = p.bacak = undefined; }
      const h = y[this.hedefTur].length ? y[this.hedefTur] : [...y.ev, ...y.is], n = h.length ? this.binaSec(d, h) : 0;
      if (!this.aktar(p, d, s)) {
        if (p.rota && p.bacak! < p.rota.length) p.rota = p.bacak = undefined; // öbür hat kapandı: yakında bir yere
        if (!this.yuru(p, d, s ?? 1, [0, 1, 2].filter((m) => m < h.length).map((m) => h[(n + m) % h.length]), amacOf('indi', d))) return;
      }
      if (durakTuru(d) === ISKELE) {
        const [x, z] = this.w.vapurSefer.nokta(durakKare(d), VAPUR.yolcu.uc - (sira % 4) * VAPUR.yolcu.siraAra, VAPUR.yolcu.en);
        p.yer = { x, z, dx: 0, dz: 1 };
        this.iskeledenCik(p, durakKare(d));
        this.t.walkers.push(p);
        return;
      }
      const yan = s ?? this.yanaGore(d, p.hedef!);
      const [x, z] = s ? this.nokta(d, s, 0, OTOBUS.kapiEn) : this.nokta(d, yan, RAY.peronBas + (sira % 6) * OTOBUS.siraAra, durakTuru(d) === 1 ? RAY.peronKapi : OTOBUS.kapiEn);
      p.yer = { x, z, dx: 0, dz: 1 };
      this.t.walkers.push(p);
    });
  }

  /** Yürüyüşün ilk köşesine iskelenin tahtasından ve salonun yanından gider. */
  private iskeledenCik(p: Walker, k: number): void {
    const son = p.hedef!, g = this.w.vapurSefer.giris(k, son).reverse();
    p.iskele = k;
    p.hedef = g[0];
    p.ara = [...g.slice(1), son];
  }

  /** Şu an çalışan araçların kimlikleri (otobüs, −tren, vapur). */
  araclar(): Set<number> {
    return new Set([...this.t.cars.map((c) => c.id), ...this.w.railNet.trains.map((x) => -x.id), ...this.w.vapurSefer.yerler(0).map((x) => x.no)]);
  }

  /** Otobüsü kalkan yolcular (yol yıkıldı, araç vazgeçti) da kalkar; hat değişip treni yenilenenler ineceği durakta çıkar. */
  temizle(): void {
    if (!this.icinde.length) return;
    const net = this.w.railNet, duran = this.araclar();
    const kalan = this.icinde.filter((b) => !duran.has(b.arac));
    if (!kalan.length) return;
    this.icinde = this.icinde.filter((b) => duran.has(b.arac));
    for (const b of kalan) if (vapurMu(b.arac) ? this.koseler(b.iner).length && this.w.vapurlar.flat().includes(durakKare(b.iner)) : b.arac < 0 && net.isStop(durakKare(b.iner), durakTuru(b.iner))) this.cikar([b], b.iner);
  }
}

/** Yaya görüntüsü sabit bir noktadaysa (sırada, kapıda) o nokta. */
export function yolcuPose(p: Walker, extra: number, out: Pose): Pose {
  const y = p.yer!, e = p.hal === 'bekle' ? 0 : Math.min(extra, p.hedef ? Math.hypot(p.hedef[0] - y.x, p.hedef[1] - y.z) : 0);
  out.x = y.x + y.dx * e; out.z = y.z + y.dz * e; out.dx = y.dx; out.dz = y.dz;
  return out;
}
