import { BINALAR } from '../data/binalar';
import { DURAK_TALEP as A, type DurakHal } from '../data/durakTalep';
import { OTOBUS } from '../data/otobus';
import { RAYLAR, VAPUR, type RayTuru } from '../data/raylar';
import { AKTARMA, TOPLU } from '../data/topluTasima';
import { dilim, ETKINLIK, etkinlik } from '../data/zaman';
import type { Traffic, TrafficWorld } from './traffic';
import type { Building } from './world';
import { durakTuru, ISKELE } from './yolcu';

type Yon = 'is' | 'ev';
/** Durak → indiği durak → günde kaç kişi. */
type Akis = Map<number, Map<number, number>>;

const kisiOf = (b: Building): number => (b.service ? A.hizmet : BINALAR[b.zone as 1 | 2 | 3][b.level - 1].kapasite);
const topla = (m?: Map<number, number>): number => { let s = 0; if (m) for (const n of m.values()) s += n; return s; };
const ekle = (a: Akis, d: number, iner: number, n: number): void => { const m = a.get(d) ?? a.set(d, new Map()).get(d)!; m.set(iner, (m.get(iner) ?? 0) + n); };
const yonu = (h: number): Yon => { const d = dilim(h); return d === 'aksam' || d === 'gece' ? 'ev' : 'is'; };

/** Durak kartı. */
export interface DurakBilgi { bekleyen: number; binen: number; evler: number; hal: DurakHal }

/**
 * Durakların gerçek yolcu sayısı (SORULAR 233). Her ev tek durağa yazılır; o evlerin payı günde bir kez
 * işe gider, bir kez döner (aktarmada her binişte yeniden durağa yazılır). Kayda girmez, RNG kullanmaz.
 */
export class DurakTalep {
  private akis: Record<Yon, Akis> = { is: new Map(), ev: new Map() };
  private bekler = new Map<number, number>();
  private binis = new Map<number, number>();
  /** Araç → indiği durak → kişi. */
  private icerde = new Map<number, Map<number, number>>();
  private gun = -1;
  private son = -Infinity;

  constructor(private t: Traffic, private w: TrafficWorld) {}

  /** Bina, yol ya da durak değişti. */
  yenile(): void { this.son = -Infinity; }

  private pay(d: number): number {
    const tur = durakTuru(d);
    return tur === ISKELE ? VAPUR.pay : tur ? RAYLAR[tur as RayTuru].pay : OTOBUS.pay;
  }

  private kur(): void {
    const y = this.t.yolcular, is: Akis = new Map(), ev: Akis = new Map(), duraklar = y.durakListe(), kisi = new Map<number, number>(), agir = new Map<number, number>();
    const W = (d: number) => agir.get(d) ?? agir.set(d, y.yakin(d).is.reduce((n, b) => n + kisiOf(b) * y.agirlik(d, b), 0)).get(d)!;
    const evDurak = new Map<Building, { d: number; pay: number; uz: number }>(), N = this.w.size;
    const yollar = new Map<number, { dogru: number[]; aktarma: ReturnType<typeof y.aktarmalar> }>();
    for (const d of duraklar) {
      const dogru = (y.hat(d) ?? []).filter((x) => x !== d && W(x) > 0), aktarma = y.aktarmalar(d, 'is');
      if (!dogru.length && !aktarma.length) continue;
      yollar.set(d, { dogru, aktarma });
      const tam = this.pay(d) * (dogru.length ? 1 : AKTARMA.durakPay), k = d % 0x100000;
      for (const b of y.yakin(d).ev) {
        const pay = tam * y.agirlik(d, b), o = evDurak.get(b), uz = Math.abs(b.i - (k % N)) + Math.abs(b.j - Math.floor(k / N));
        if (!o || pay > o.pay || (pay === o.pay && uz < o.uz)) evDurak.set(b, { d, pay, uz });
      }
    }
    for (const [b, o] of evDurak) kisi.set(o.d, (kisi.get(o.d) ?? 0) + kisiOf(b) * o.pay);
    for (const [d, n] of kisi) {
      const { dogru, aktarma } = yollar.get(d)!, ap = !aktarma.length ? 0 : dogru.length ? AKTARMA.pay : 1;
      const tD = dogru.reduce((s, x) => s + W(x), 0), son = (r: (typeof aktarma)[number]) => W(r[r.length - 1].in), tA = aktarma.reduce((s, r) => s + son(r), 0);
      const git = (bin: number, iner: number, m: number) => { ekle(is, bin, iner, m); ekle(ev, iner, bin, m); };
      for (const x of dogru) git(d, x, n * (1 - ap) * W(x) / tD);
      for (const r of aktarma) for (const b of r) git(b.bin, b.in, n * ap * son(r) / tA);
    }
    this.akis = { is, ev };
    for (const d of this.bekler.keys()) if (!duraklar.includes(d)) this.bekler.delete(d);
  }

  /** Günde bu duraktan binmek isteyen (gidiş + dönüş). */
  gunluk(d: number): number { return topla(this.akis.is.get(d)) + topla(this.akis.ev.get(d)); }

  /** Bu durağın o yöndeki saatlerinin hareketlilik toplamı: günlük istek saatlere böyle dağılır. */
  private saatler(d: number, yon: Yon): number {
    let s = 0;
    for (let h = 0; h < 24; h++) if (yonu(h) === yon && this.t.yolcular.acik(d, h)) s += ETKINLIK[h];
    return s;
  }

  private tazele(): void {
    if (this.w.tick - this.son >= A.yenile || this.w.tick < this.son) { this.son = this.w.tick; this.kur(); }
  }

  step(dt: number): void {
    if (!A.acik) return;
    this.tazele();
    if (this.w.tick % 10) return;
    const sn = dt * 10, saat = 10 / 150, yon = yonu(this.w.hour), kat = this.w.arabasizGun ? TOPLU.gun.payCarpan : 1, e = etkinlik(this.w.hour);
    for (const d of new Set([...this.akis[yon].keys(), ...this.bekler.keys()])) {
      if (!this.t.yolcular.acik(d)) { this.bekler.delete(d); continue; }
      const n = this.bekler.get(d) ?? 0, gelen = topla(this.akis[yon].get(d)) * kat * saat * e / this.saatler(d, yon);
      this.bekler.set(d, n + gelen - n * sn / A.sabir);
    }
    if (this.icerde.size) { const var_ = this.t.yolcular.araclar(); for (const a of this.icerde.keys()) if (!var_.has(a)) this.icerde.delete(a); }
  }

  /** Araç durakta: inenler iner, sığanlar biner. `uyar` verilirse (vapur, şehir dışına giden tren) yalnızca oralara gidenler. */
  yanasti(arac: number, d: number, binilir: boolean, uyar?: (iner: number) => boolean): void {
    if (!A.acik) return;
    const hat = this.t.yolcular.hat(d), ic = this.icerde.get(arac) ?? new Map<number, number>();
    for (const x of ic.keys()) if (x === d || !hat?.includes(x) || !this.t.yolcular.acik(d)) ic.delete(x);
    const n = this.bekler.get(d) ?? 0, yon = yonu(this.w.hour), a = this.akis[yon].get(d) ?? this.akis[yon === 'is' ? 'ev' : 'is'].get(d);
    if (binilir && n > 0 && a) {
      const tum = topla(a), hedef = [...a].filter(([x]) => !uyar || uyar(x)), pay = topla(new Map(hedef));
      const binen = Math.min(n * pay / tum, A.sigan[durakTuru(d)] - topla(ic));
      if (pay > 0 && binen > 0) {
        for (const [x, m] of hedef) ic.set(x, (ic.get(x) ?? 0) + binen * m / pay);
        this.bekler.set(d, n - binen);
        if (this.gun !== this.w.day) { this.gun = this.w.day; this.binis.clear(); }
        this.binis.set(d, (this.binis.get(d) ?? 0) + binen);
      }
    }
    if (ic.size) this.icerde.set(arac, ic); else this.icerde.delete(arac);
  }

  bekleyen(d: number): number { return this.bekler.get(d) ?? 0; }

  bilgi(d: number): DurakBilgi {
    this.tazele(); // duraklatılmışken de doğru
    const y = this.t.yolcular, bekleyen = Math.max(Math.round(this.bekleyen(d)), y.bekleyen(d));
    const binen = Math.max(this.gun === this.w.day ? Math.round(this.binis.get(d) ?? 0) : 0, y.bugunBinen(d));
    const hal: DurakHal = !y.acik(d) ? (durakTuru(d) === ISKELE ? 'firtina' : 'gece') : !this.gunluk(d) && !(durakTuru(d) === 1 && this.w.railNet.disDurak(d % 0x100000) && y.yakin(d).ev.length) ? 'yolcuYok' : bekleyen >= A.sigan[durakTuru(d)] * A.kalabalik ? 'kalabalik' : 'sakin';
    return { bekleyen, binen, evler: Math.ceil(y.yakin(d).ev.reduce((n, b) => n + kisiOf(b) * y.agirlik(d, b), 0)), hal };
  }
}
