import { MAC } from '../data/araclar';
import { SPORLAR, SPOR_SIRASI, type SporId } from '../data/takim';
import { TARAFTAR as T } from '../data/taraftar';
import { hash2 } from './rng';
import { macTesisi } from './takim';
import type { Traffic, Walker } from './traffic';
import type { Building, World } from './world';

export interface TaraftarMac { spor: SporId; tesis: Building; bit: number; saha: boolean }
interface Icerde { ev: Building; spor: SporId; tesis: Building; gun: number; color: number }

/** Saf: sahanın çevresinde seyircinin durabileceği noktalar. */
export function seyirYerleri(b: { i: number; j: number; w?: number; d?: number }): [number, number][] {
  const w = b.w ?? 1, d = b.d ?? 1, e = T.kenar, out: [number, number][] = [];
  const nx = Math.floor((w - 0.2) / T.ara), nz = Math.floor((d - 0.2) / T.ara);
  for (let k = 0; k <= nx; k++) for (const z of [e, d - e]) out.push([b.i + w / 2 + (k - nx / 2) * T.ara, b.j + z]);
  for (let k = 0; k <= nz; k++) for (const x of [e, w - e]) out.push([b.i + x, b.j + d / 2 + (k - nz / 2) * T.ara]);
  return out;
}

/** Maça yürüyen, izleyen ve eve dönen taraftarlar. Kayda yazılmaz; dünyanın rastgele dizisi harcanmaz. */
export class Taraftarlar {
  /** Bu saatte taraftar bekleyen maçlar. */
  private maclar: TaraftarMac[] = [];
  private anahtar = -1;
  /** Stadyuma girenler: çizilmez, maç bitince çıkarlar. */
  icerde: Icerde[] = [];
  private cikAcc = 0;
  constructor(private w: World, private t: Traffic) {}

  /** Gününde maçı olan takımlar ve bitiş saati (bitmiş olsa da). */
  private bugun(): TaraftarMac[] {
    const w = this.w, k = w.day * 24 + Math.floor(w.hour);
    if (this.anahtar === k) return this.maclar;
    this.anahtar = k; this.maclar = [];
    if (w.day <= 0) return this.maclar;
    for (const spor of SPOR_SIRASI) {
      const m = SPORLAR[spor].mac;
      if (!w.takimlar.get(spor)?.ad || w.day % MAC.gun !== m.sira) continue;
      const tesis = macTesisi(w, spor)?.tesis;
      if (tesis) this.maclar.push({ spor, tesis, bit: m.saat, saha: spor !== 'futbol' });
    }
    return this.maclar;
  }

  /** Bu maçın taraftarları: yolda, sahada ve içeride. */
  sayi(tesis: Building): number {
    const o = (b?: Building) => !!b && b.i === tesis.i && b.j === tesis.j;
    return this.t.walkers.reduce((n, p) => n + (o(p.mac) ? 1 : 0), 0) + this.icerde.reduce((n, x) => n + (o(x.tesis) ? 1 : 0), 0);
  }

  /** Yeni yaya taraftar olsun mu: olursa evinden tesise yola çıkar. */
  gonder(id: number): boolean {
    const l = this.bugun().filter((m) => this.w.hour >= m.bit - T.bas && this.w.hour < m.bit - T.son);
    if (!l.length) return false;
    const m = l[Math.floor(hash2(id, 211) * l.length)], destek = !!this.w.takimlar.get(m.spor)?.destek;
    if (hash2(id, 210) >= (destek ? T.destekPay : T.pay) || !this.ayakta(m.tesis)) return false;
    if (this.sayi(m.tesis) >= (m.saha ? T.saha : T.stadyum) + (destek ? T.destekEk : 0)) return false;
    const uzak = m.saha ? T.uzak.saha : T.uzak.stadyum;
    const evler = this.t.evler().filter((h) => Math.abs(h.i - m.tesis.i) + Math.abs(h.j - m.tesis.j) <= uzak);
    if (!evler.length) return false;
    const ev = evler[Math.floor(hash2(id, 212) * evler.length)], nodes = this.t.yayaYolu(ev, m.tesis, uzak * 6);
    if (!nodes || this.w.hour + this.t.yayaSaat(nodes) > m.bit - T.izle) return false; // yetişemez
    this.t.yayaEkle(nodes, { color: id % 8, amac: 'yayaMac', taraftar: m.spor, mac: m.tesis, ev });
    return true;
  }

  private ayakta(b: Building): boolean { return this.w.buildingAt(b.i, b.j)?.service === b.service; }
  private bitti(p: { spor: SporId; tesis: Building; gun: number }): boolean {
    return !this.ayakta(p.tesis) || p.gun !== this.w.day || this.w.hour >= SPORLAR[p.spor].mac.saat + 0.05;
  }

  /** Tesise vardı. false: yaya haritadan çıkar (stadyuma girdi ya da maç bitmiş). */
  vardi(p: Walker): boolean {
    const b = p.mac!, spor = p.taraftar!, x = { ev: p.ev!, spor, tesis: b, gun: this.w.day, color: p.color };
    if (this.w.hour < SPORLAR[spor].mac.saat - T.bas || this.bitti(x)) return this.evine(p);
    if (spor === 'futbol') { this.icerde.push(x); return false; }
    // Kapıya en yakın boş yer
    const dolu = this.t.walkers.filter((q) => q !== p && q.hal === 'seyir' && q.hedef).map((q) => q.hedef!);
    const son = this.t.yayaYeri(p);
    let en: [number, number] | null = null, bd = Infinity;
    for (const y of seyirYerleri(b)) {
      if (dolu.some((q) => Math.hypot(q[0] - y[0], q[1] - y[1]) < T.ara * 0.6)) continue;
      const d = Math.hypot(y[0] - son.x, y[1] - son.z);
      if (d < bd) { bd = d; en = y; }
    }
    if (!en) return false;
    p.hal = 'seyir'; p.yer = son; p.hedef = en; p.seyirGun = this.w.day; p.amac = 'yayaSeyir'; p.t = 0; p.crossing = -1;
    return true;
  }

  /** Sahanın kenarındaki taraftar: yerine geçer, izler, maç bitince evine yürür. */
  adim(p: Walker, dt: number, hiz: number): boolean {
    const y = p.yer!, [hx, hz] = p.hedef!, dx = hx - y.x, dz = hz - y.z, L = Math.hypot(dx, dz), s = hiz * dt, b = p.mac!;
    const x = { spor: p.taraftar!, tesis: b, gun: p.seyirGun! };
    if (this.bitti(x)) {
      const gecen = this.w.hour - SPORLAR[x.spor].mac.saat;
      if (!this.ayakta(b) || p.seyirGun !== this.w.day || gecen > hash2(p.id, 213) * T.dagil) return this.evine(p);
    }
    if (L > s) { p.wait = 0; y.dx = dx / L; y.dz = dz / L; y.x += y.dx * s; y.z += y.dz * s; return true; }
    p.wait = 1; // duran figür, sahaya bakar
    y.x = hx; y.z = hz;
    y.dx = b.i + (b.w ?? 1) / 2 - hx || 0.001; y.dz = b.j + (b.d ?? 1) / 2 - hz;
    return true;
  }

  private donusAmaci(spor: SporId): 'yayaMacSevinc' | 'yayaMacEv' {
    return this.w.takimlar.get(spor)?.son?.at(-1) === 'g' ? 'yayaMacSevinc' : 'yayaMacEv';
  }
  /** Aynı kişi evine döner; yolu yoksa haritadan çıkar. */
  private evine(p: Walker): boolean {
    const ev = p.ev && this.w.buildings.get(this.w.idx(p.ev.i, p.ev.j)), nodes = ev && this.t.yayaYolu(p.mac!, ev, Infinity);
    if (!nodes) return false;
    p.nodes = nodes; p.k = 0; p.t = 0; p.cur = nodes[0] >> 2; p.wait = 0; p.crossing = -1;
    p.amac = this.donusAmaci(p.taraftar!);
    p.hal = p.yer = p.hedef = p.mac = undefined;
    return true;
  }

  /** Her tik: maç bitince stadyumdakiler sırayla çıkar. */
  cik(dt: number): void {
    if (!this.icerde.length) return;
    const l = this.icerde.filter((x) => this.bitti(x));
    if (!l.length) { this.cikAcc = 0; return; }
    this.cikAcc += dt * T.cikis;
    for (const x of l) {
      if (this.cikAcc < 1) break;
      this.cikAcc -= 1;
      this.icerde.splice(this.icerde.indexOf(x), 1);
      const ev = this.w.buildings.get(this.w.idx(x.ev.i, x.ev.j)), nodes = ev && this.ayakta(x.tesis) ? this.t.yayaYolu(x.tesis, ev, Infinity) : null;
      if (nodes) this.t.yayaEkle(nodes, { color: x.color, amac: this.donusAmaci(x.spor), taraftar: x.spor, ev });
    }
  }
}
