import { GUN_AMAC, GUN_PLANI, KISI_GUN, KISI_GUN_METIN, type GunYer } from '../data/kisiGun';
import { varisAmaci, type TakipAmac } from '../data/takip';
import { OKUL_TATIL } from '../data/zaman';
import { hash2 } from './rng';
import { Traffic, type Walker } from './traffic';
import type { Building, World } from './world';

type Durak = { yer: GunYer; cik: number };

/** Saf: bu saatte `yer`e giden kişi planın hangi durağında. Planda yoksa en yakın saatli durak. */
export function planYeri(plan: Durak[], yer: GunYer, saat: number): number {
  const uzak = (n: number) => { const d = Math.abs(plan[n].cik - saat); return Math.min(d, 24 - d); };
  let sec = -1;
  for (let n = 0; n < plan.length; n++) if (plan[n].yer === yer && (sec < 0 || uzak(n) < uzak(sec))) sec = n;
  if (sec < 0) for (let n = 0; n < plan.length - 1; n++) if (sec < 0 || uzak(n) < uzak(sec)) sec = n;
  return sec;
}

/** Saf: `simdi`den sonra gidilecek durak; saati çok geçmişler atlanır, son durak (ev) atlanmaz. */
export function siradakiDurak(plan: Durak[], simdi: number, saat: number): number {
  let n = simdi + 1;
  while (n < plan.length - 1 && plan[n].cik < saat - KISI_GUN.gec) n++;
  return n;
}

/**
 * Oyuncunun izlediği tek kişinin günü (SORULAR 231). Aynı renkte, aynı evden: ev, iş, dükkân, gezi, ev.
 * Kayda yazılmaz; dünyanın rastgele dizisi harcanmaz.
 */
export class KisiGun {
  /** Yürüyen yayanın kimliği; binadayken -1. */
  yaya = -1;
  /** Bulunduğu ya da gittiği bina ve oradaki işi. */
  bina!: Building;
  amac!: TakipAmac;
  plan!: Durak[];
  simdi = 0;
  /** Yürünen yer sayısı. */
  yer = 0;
  private uyudu = false;
  private tamPlan!: Durak[];
  bitti: null | 'gun' | 'yol' = null;
  /** Binaya giriş ve çıkış anı (oyun saati, baştan beri). */
  giris = 0;
  cikis = 0;
  private ev!: Building;
  private is: Building | null = null;
  private cocuk = false;
  private renk = 0;
  private tohum = 0;
  /** Planın gününün başı (saat). */
  private gun = 0;

  private constructor(private w: World, private t: Traffic) {}

  private get an(): number { return this.w.day * 24 + this.w.hour; }

  static olur(p: Walker | null | undefined): boolean {
    return KISI_GUN.acik && !!p && !p.hal && p.cikis !== undefined && p.varis !== undefined && !!p.amac && !!GUN_AMAC[p.amac];
  }

  /** p: yolda ya da az önce varmış yaya. */
  static basla(w: World, t: Traffic, p: Walker): KisiGun | null {
    if (!KisiGun.olur(p)) return null;
    const g = new KisiGun(w, t), yer = GUN_AMAC[p.amac!]!, a = p.cikis!, b = p.varis!, eve = yer === 'ev';
    g.ev = eve ? b : a;
    g.cocuk = !!p.cocuk; g.renk = p.color; g.tohum = p.id; g.bina = b; g.amac = p.amac!;
    const isler = t.gunYerleri('is');
    if (g.cocuk) g.is = yer === 'okul' ? b : a;
    else g.is = yer === 'is' ? b : eve && isler.includes(a) && a.zone !== 2 ? a : g.sec('is', g.ev, g.ev);
    const tatil = g.cocuk && OKUL_TATIL.includes(w.ay);
    g.tamPlan = GUN_PLANI[g.cocuk && !tatil ? 'ogrenci' : !g.cocuk && g.is ? 'calisan' : 'evde'];
    g.plan = [...g.tamPlan];
    g.simdi = planYeri(g.plan, yer, w.hour);
    g.gun = w.day * 24;
    if (t.walkers.includes(p)) g.yaya = p.id;
    else g.gir();
    return g;
  }

  private ayakta(b: Building | null): b is Building { return !!b && this.w.buildingAt(b.i, b.j) === b; }

  /** `a`dan yürünebilen, oradan da `sonra`ya dönülebilen bir yer. */
  private sec(yer: GunYer, a: Building, sonra: Building): Building | null {
    const l = this.t.gunYerleri(yer).filter((b) => b !== a && b !== sonra && Math.abs(b.i - a.i) + Math.abs(b.j - a.j) <= Traffic.WALK_RANGE && (b.service !== 'pazar' || this.w.pazarAcik));
    for (let n = 0; n < KISI_GUN.dene && l.length; n++) {
      const [b] = l.splice(Math.floor(hash2(this.tohum + this.simdi * 31 + n * 7, 2311 + this.gun) * l.length), 1);
      if (this.yol(a, b) && (a === sonra || this.yol(b, sonra))) return b;
    }
    return null;
  }

  private yol(a: Building, b: Building): number[] | null { return this.t.yayaYolu(a, b, Traffic.WALK_RANGE * 6); }

  /** Binaya girdi: ne zaman çıkacağı bellidir. */
  private gir(): void {
    this.yaya = -1;
    this.yer++;
    this.giris = this.an;
    if (this.simdi >= this.plan.length - 1) {
      if (this.yer > 2 || this.uyudu) { this.bitti = 'gun'; return; }
      // Akşam eve dönerken izlenmeye başlandı: gece evde, sabah bütün gün
      this.uyudu = true;
      this.simdi = -1;
      this.yer = 0;
      this.plan = [...this.tamPlan];
      while (this.gun + this.plan[0].cik < this.an) this.gun += 24;
      this.cikis = this.gun + this.plan[0].cik;
      return;
    }
    // Geç kalınan duraklar plandan çıkar: kart gidilmeyen yeri gösterip saymasın
    this.plan.splice(this.simdi + 1, siradakiDurak(this.plan, this.simdi, this.an - this.gun) - this.simdi - 1);
    this.cikis = Math.max(this.giris + KISI_GUN.enAz, this.gun + this.plan[this.simdi + 1].cik);
  }

  /** Yürüyen yaya kapıya vardı (traffic). */
  vardi(p: Walker): void { if (p.id === this.yaya) this.gir(); }

  /** Her adımda: yaya kaybolduysa biter, saati geldiyse yola çıkar. */
  adim(): void {
    if (this.bitti) return;
    if (this.yaya >= 0) { if (!this.t.walkers.some((p) => p.id === this.yaya)) this.bitti = 'yol'; return; }
    if (!this.ayakta(this.bina) || !this.ayakta(this.ev)) { this.bitti = 'yol'; return; }
    if (this.an < this.cikis) return;
    const n = this.simdi + 1, yer = this.plan[n].yer, isYeri = this.ayakta(this.is) ? this.is : null, son = n === this.plan.length - 1;
    const sonra = this.plan[n + 1]?.yer === 'is' && isYeri ? isYeri : this.ev;
    const b = yer === 'ev' ? this.ev : yer === 'is' || yer === 'okul' ? isYeri
      : this.sec(yer, this.bina, sonra) ?? (yer === 'gezi' ? this.sec('dukkan', this.bina, sonra) : null); // gezecek yer yoksa dükkâna uğrar
    const nodes = b && b !== this.bina ? this.yol(this.bina, b) : null;
    if (!b || !nodes) {
      if (son) { this.bitti = b === this.bina ? 'gun' : 'yol'; return; }
      // Gidilemeyen durak plandan çıkar, sıradakinin saati beklenir
      this.plan.splice(n, 1);
      this.cikis = Math.max(this.an, this.gun + this.plan[n].cik);
      return;
    }
    const amac: TakipAmac = yer === 'ev' ? (this.amac === 'yayaOkul' ? 'yayaOkulEv' : 'yayaEv') : yer === 'is' ? 'yayaIs' : yer === 'okul' ? 'yayaOkul' : varisAmaci(b.service, true);
    // Kart gidilen yeri gösterir: gezi yerine dükkâna ya da dükkân yerine gezi yerine gidilebilir
    const gidilen = GUN_AMAC[amac];
    if ((yer === 'gezi' || yer === 'dukkan') && gidilen && gidilen !== yer) this.plan[n] = { ...this.plan[n], yer: gidilen };
    this.simdi = n;
    this.yaya = this.t.yayaEkle(nodes, { color: this.renk, amac, cikis: this.bina, varis: b, ...(this.cocuk ? { cocuk: true } : {}) });
    this.bina = b; this.amac = amac;
  }

  /** Binadayken okunan cümle. */
  get soz(): string {
    const K = KISI_GUN_METIN.kal, y = GUN_AMAC[this.amac];
    if (this.bitti) return this.bitti === 'gun' ? KISI_GUN_METIN.bitti : KISI_GUN_METIN.yol;
    if (y === 'ev') return this.cikis - this.giris > 6 ? K.uyku : K.ev;
    if (this.amac === 'yayaBiryer' || this.amac === 'yayaZiyaret') return K.baska;
    return y ? K[y] : K.baska;
  }

  /** Bekleyişin ne kadarı geçti (0..1). */
  get bekleyis(): number { return this.cikis > this.giris ? Math.min(1, (this.an - this.giris) / (this.cikis - this.giris)) : 1; }
}
