import { GUNDELIK } from '../data/araclar';
import { OTOBUS } from '../data/otobus';
import { dilim } from '../data/zaman';
import type { Building } from './world';
import type { Car, Pose, Traffic, TrafficWorld, Walker } from './traffic';
import { nodePos } from './traffic';

/** Otobüsteki yolcu: aynı yaya (aynı kimlik), inene kadar çizilmez. */
export interface Binen { p: Walker; bus: number; iner: number }

/**
 * Otobüs yolcuları (SORULAR 169, 2. adım): durağa yürür, sırada bekler, otobüs durunca biner,
 * başka durakta iner ve gideceği yere yürür. Kişi baştan sona aynı yaya nesnesidir (takip kopmaz).
 */
export class Yolcular {
  icinde: Binen[] = [];
  /** Durağın otobüs gelen yanı: yolun +z / +x (1) ya da −z / −x (−1) kaldırımı. İlk otobüs uğrayınca belli olur. */
  readonly yan = new Map<number, 1 | -1>();
  private binis = new Map<number, number>();
  private gun = -1;
  private yakinlar = new Map<number, { ev: Building[]; is: Building[] }>();

  constructor(private t: Traffic, private w: TrafficWorld) {}

  /** Binalar ya da duraklar değişti. */
  yenile(): void { this.yakinlar.clear(); }

  /** Otobüsler çalışıyor mu. */
  private get acik(): boolean {
    const [a, b] = GUNDELIK.belediyeOtobusu.saat;
    return this.w.hour >= a && this.w.hour < b;
  }

  /** Durakta şu an bekleyen kişi. */
  bekleyen(k: number): number {
    return this.t.walkers.reduce((n, p) => n + (p.durak === k && (p.hal === 'bekle' || p.hal === 'sira') ? 1 : 0), 0);
  }

  /** Bugün bu duraktan binen kişi. */
  bugunBinen(k: number): number { return this.gun === this.w.day ? this.binis.get(k) ?? 0 : 0; }

  /** Durağın yürüme uzaklığındaki evler ve iş yerleri. */
  private yakin(k: number): { ev: Building[]; is: Building[] } {
    let y = this.yakinlar.get(k);
    if (!y) {
      const N = this.w.size, i = k % N, j = Math.floor(k / N), r = OTOBUS.yolcuYakin;
      y = { ev: [], is: [] };
      for (const b of this.w.buildings.values()) {
        if (Math.abs(b.i - i) > r || Math.abs(b.j - j) > r) continue;
        if (b.service || b.zone !== 1) y.is.push(b); else y.ev.push(b);
      }
      this.yakinlar.set(k, y);
    }
    return y;
  }

  /** Gündüz evden işe / dükkâna, akşam ve gece tersi. */
  private get hedefTur(): 'ev' | 'is' { const d = dilim(this.w.hour); return d === 'aksam' || d === 'gece' ? 'ev' : 'is'; }

  private inecek(k: number): number {
    const tur = this.t.otobusTurlari.find((x) => x.includes(k));
    const aday = tur?.filter((d) => d !== k && this.yakin(d)[this.hedefTur].length) ?? [];
    return aday.length ? aday[this.t.rng.int(0, aday.length - 1)] : -1;
  }

  /** Durak karesinin o yandaki kaldırım köşeleri. */
  private koseler(k: number, s: number): number[] {
    const q = this.dogu(k) ? (s > 0 ? [2, 3] : [0, 1]) : s > 0 ? [1, 3] : [0, 2];
    return q.map((x) => k * 4 + x);
  }

  private dogu(k: number): boolean {
    const N = this.w.size, i = k % N, r = this.w.roads;
    return (i > 0 && !!r[k - 1]) || (i + 1 < N && !!r[k + 1]);
  }

  /** Durak karesinde bir nokta: yol boyunca `boy`, yolun ortasından `en`. */
  private nokta(k: number, s: number, boy: number, en: number): [number, number] {
    const N = this.w.size, i = k % N + 0.5, j = Math.floor(k / N) + 0.5;
    return this.dogu(k) ? [i + boy, j + s * en] : [i + s * en, j + boy];
  }

  /** Yeni yolcu: bir durağın yakınındaki binadan durağa yürür. */
  gonder(): boolean {
    if (!this.acik) return false;
    const duraklar = this.t.otobusTurlari.flat().filter((k) => this.yan.has(k));
    if (!duraklar.length) return false;
    const k = duraklar[this.t.rng.int(0, duraklar.length - 1)];
    if (this.t.walkers.reduce((n, p) => n + (p.durak === k ? 1 : 0), 0) >= OTOBUS.bekleyenAzami) return false;
    const evden = this.hedefTur === 'is', cikis = this.yakin(k)[evden ? 'ev' : 'is'];
    if (!cikis.length || this.inecek(k) < 0) return false;
    const a = cikis[this.t.rng.int(0, cikis.length - 1)], from = this.w.walkAccess(a);
    if (from < 0) return false;
    const nodes = this.t.walkGraph(this.t.doorNodes(a, from), new Set(this.koseler(k, this.yan.get(k)!)), k);
    if (!nodes || nodes.length < 2 || nodes.length > OTOBUS.yolcuYol) return false;
    this.t.walkers.push({ id: this.t.yeniKimlik(), nodes, k: 0, t: 0, cur: from, color: this.t.rng.int(0, 7), wait: 0, crossing: -1, amac: 'yayaOtobus', durak: k, ev: evden ? a : undefined });
    return true;
  }

  /** Durağa vardı: sıradaki boş yere geçer. */
  vardi(p: Walker): void {
    const k = p.durak!, dolu = new Set(this.t.walkers.filter((x) => x !== p && x.durak === k && x.hal).map((x) => x.sira));
    let n = 0;
    while (dolu.has(n)) n++;
    p.sira = n;
    p.sure = 0;
    p.amac = 'yayaBekler';
    const [x, z] = nodePos(this.w, p.nodes[p.nodes.length - 1]);
    p.yer = { x, z, dx: 0, dz: 1 };
    this.sirayaGit(p);
  }

  private sirayaGit(p: Walker): void {
    p.hal = 'sira';
    p.bus = undefined;
    p.hedef = this.nokta(p.durak!, this.yan.get(p.durak!) ?? 1, OTOBUS.siraBas + p.sira! * OTOBUS.siraAra, OTOBUS.siraEn);
  }

  /** Bekleyen, binen ya da yeni inen yaya; false: haritadan çıkar. */
  adim(p: Walker, dt: number, hiz: number): boolean {
    if (p.hal === 'bekle') {
      p.sure = (p.sure ?? 0) + dt;
      const k = p.durak!;
      if (this.acik && p.sure < OTOBUS.sabir && this.w.otobus[k] && this.t.otobusTurlari.some((x) => x.includes(k))) return true;
      return this.eveDon(p);
    }
    if (p.hal === 'bin' && !this.t.cars.some((c) => c.id === p.bus && c.dur !== undefined && c.path[c.k] === p.durak)) this.sirayaGit(p);
    const y = p.yer!, [hx, hz] = p.hedef!, dx = hx - y.x, dz = hz - y.z, L = Math.hypot(dx, dz), s = hiz * dt;
    p.wait = 0;
    if (L > s) { y.dx = dx / L; y.dz = dz / L; y.x += y.dx * s; y.z += y.dz * s; return true; }
    y.x = hx; y.z = hz;
    if (p.hal === 'bin') {
      const iner = this.inecek(p.durak!);
      if (iner < 0) { this.sirayaGit(p); return true; }
      if (this.gun !== this.w.day) { this.gun = this.w.day; this.binis.clear(); }
      this.binis.set(p.durak!, (this.binis.get(p.durak!) ?? 0) + 1);
      this.icinde.push({ p, bus: p.bus!, iner });
      p.amac = 'yayaBindi';
      p.durak = p.hal = p.yer = p.hedef = p.bus = p.sira = undefined;
      return false;
    }
    if (p.hal === 'sira') {
      // Yola dönüp bekler (wait > 0: duran figür)
      const s2 = this.yan.get(p.durak!) ?? 1;
      [y.dx, y.dz] = this.dogu(p.durak!) ? [0.001, -s2] : [-s2, 0.001];
      p.hal = 'bekle'; p.wait = 1; p.t = 0;
      return true;
    }
    p.hal = p.yer = p.hedef = undefined; // yürüyüşe geçer
    return true;
  }

  /** Beklemekten vazgeçti (gece, durak kalktı, otobüs gelmedi): evine yürür. */
  private eveDon(p: Walker): boolean {
    const k = p.durak!, yakin = this.yakin(k).ev, ev = p.ev && this.w.buildings.has(this.w.idx(p.ev.i, p.ev.j)) ? p.ev : yakin[p.id % Math.max(1, yakin.length)];
    return !!ev && this.yuru(p, k, this.yan.get(k) ?? 1, [ev], 'yayaEv');
  }

  /** Bulunduğu yerden durağın köşesine, oradan binaya yürüyüş; rota yoksa false. */
  private yuru(p: Walker, k: number, s: number, aday: Building[], amac: 'yayaEv' | 'yayaIndi'): boolean {
    for (const b of aday) {
      const to = this.w.walkAccess(b);
      const nodes = to < 0 || !this.w.roads[k] ? null : this.t.walkGraph(this.koseler(k, s), new Set(this.t.doorNodes(b, to)), to);
      if (!nodes || nodes.length < 2) continue;
      Object.assign(p, { nodes, k: 0, t: 0, cur: k, wait: 0, crossing: -1, amac, hal: 'yuru', hedef: nodePos(this.w, nodes[0]), durak: undefined, sira: undefined, bus: undefined });
      return true;
    }
    return false;
  }

  /** Otobüs durağa yanaştı: inenler iner, bekleyenler kapıya yürür. */
  yanasti(c: Car, k: number): void {
    const s = this.yanOf(c, k);
    // Bekleyen ya da yolda olan varsa durak yanı değişmez: kimse otobüse binmek için yolu ortasından kesmez
    if (this.w.otobus[k] && !this.t.walkers.some((p) => p.durak === k)) this.yan.set(k, s);
    const tur = this.t.otobusTurlari.find((x) => x.includes(k));
    this.indir(c, k, (b) => b.iner === k || !this.acik || !tur?.includes(b.iner));
    if (!this.acik || !tur || this.yan.get(k) !== s) return;
    let bos = OTOBUS.kapasite - this.icinde.reduce((n, b) => n + (b.bus === c.id ? 1 : 0), 0);
    for (const p of this.t.walkers) {
      if (bos <= 0) break;
      if (p.durak !== k || (p.hal !== 'bekle' && p.hal !== 'sira')) continue;
      p.hal = 'bin'; p.bus = c.id; p.hedef = this.nokta(k, s, 0, OTOBUS.kapiEn);
      bos--;
    }
  }

  /** Otobüsün geldiği yöne göre sağındaki kaldırım. */
  private yanOf(c: Car, k: number): 1 | -1 {
    const d = k - (c.path[c.k - 1] ?? k), N = this.w.size;
    return d === 1 || d === -N ? 1 : d === -1 || d === N ? -1 : this.yan.get(k) ?? 1;
  }

  indir(c: Car, k: number, kim: (b: Binen) => boolean = () => true): void {
    const inen = this.icinde.filter((b) => b.bus === c.id && kim(b));
    if (!inen.length) return;
    this.icinde = this.icinde.filter((b) => !inen.includes(b));
    const s = this.yanOf(c, k), [x, z] = this.nokta(k, s, 0, OTOBUS.kapiEn), y = this.yakin(k);
    for (const { p } of inen) {
      const h = y[this.hedefTur].length ? y[this.hedefTur] : [...y.ev, ...y.is], n = h.length ? this.t.rng.int(0, h.length - 1) : 0;
      p.yer = { x, z, dx: 0, dz: 1 };
      if (this.yuru(p, k, s, [0, 1, 2].filter((m) => m < h.length).map((m) => h[(n + m) % h.length]), 'yayaIndi')) this.t.walkers.push(p);
    }
  }

  /** Otobüsü haritadan kalkan yolcular (yol yıkıldı, araç vazgeçti) da kalkar. */
  temizle(): void {
    if (!this.icinde.length) return;
    const duran = new Set(this.t.cars.map((c) => c.id));
    this.icinde = this.icinde.filter((b) => duran.has(b.bus));
  }
}

/** Yaya görüntüsü sabit bir noktadaysa (sırada, kapıda) o nokta. */
export function yolcuPose(p: Walker, extra: number, out: Pose): Pose {
  const y = p.yer!, e = p.hal === 'bekle' ? 0 : Math.min(extra, p.hedef ? Math.hypot(p.hedef[0] - y.x, p.hedef[1] - y.z) : 0);
  out.x = y.x + y.dx * e; out.z = y.z + y.dz * e; out.dx = y.dx; out.dz = y.dz;
  return out;
}
