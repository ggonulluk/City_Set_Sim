// Sürüş (SORULAR 222): bisikletli yola bağlı ilerler, kavşakta yönü oyuncu seçer.
// Dünyayı yalnızca okur; tek yan etkisi ışıkta yaya düğmesine basmak ve varılan yerde komşu sevinci. Kayda yazılmaz.
import { SURUS } from '../data/surus';
import { geziYeri } from '../data/takip';
import { OTOYOL } from '../data/yollar';
import type { HizmetId } from '../data/hizmetler';
import { pose, type Pose } from './traffic';
import { isikli, type Building, type World } from './world';

export interface SurusHedef { key: number; i: number; j: number; hizmet: HizmetId; kapi: Set<number>; gezildi: boolean }
export type SurusBekle = 'yon' | 'isik' | 'kapi' | null;
export type SurusOlay = 'yon' | 'isik' | 'kapi' | 'vardi' | 'bitti' | 'yolBitti';

const eksen = (N: number, a: number, b: number) => (Math.abs(b - a) === N ? 0 : 1);

/** Bisikletin girebildiği kare: otoyol ve tünel dışında yol, ya da patika. */
export function surulur(w: World, k: number): boolean {
  if (w.roads[k]) return w.roads[k] !== OTOYOL.tur && !w.tunnels[k];
  return w.paths[k] !== 0;
}
export function surusGecer(w: World, a: number, b: number): boolean {
  return surulur(w, a) && surulur(w, b) && w.stepOk(a, eksen(w.size, a, b), b);
}

/** `once`den girilen `k` karesinden çıkışlar (geri dönüş hariç). Kat geçidinde yalnızca düz. */
export function cikislar(w: World, once: number, k: number): number[] {
  const N = w.size, i = k % N, out: number[] = [];
  const duz = once >= 0 && w.katliDuzMu(k);
  for (const [b, icinde] of [[k + N, k + N < N * N], [k + 1, i + 1 < N], [k - N, k >= N], [k - 1, i > 0]] as [number, boolean][])
    if (icinde && b !== once && (!duz || b - k === k - once) && surusGecer(w, k, b)) out.push(b);
  return out;
}

/** Durum (kare, giriş yönü) üzerinde genişlik araması: tek yön, çıkmaz sokak ve kat geçidi doğru işlesin. */
function ara(w: World, once: number, bas: number, hedef?: { has(k: number): boolean }): { yol: number[] | null; uzak: Int32Array } {
  const N = w.size, S = N * N, uzak = new Int32Array(S).fill(-1), gelen = new Int32Array(S * 5).fill(-2);
  const no = (o: number, k: number) => k * 5 + (o < 0 ? 4 : k - o === N ? 0 : k - o === 1 ? 1 : o - k === N ? 2 : 3);
  const q: [number, number, number][] = [[once, bas, 0]];
  gelen[no(once, bas)] = -1;
  for (let h = 0; h < q.length; h++) {
    const [o, k, d] = q[h];
    if (uzak[k] < 0) uzak[k] = d;
    if (hedef?.has(k)) {
      const yol: number[] = [];
      for (let s = no(o, k); s >= 0; s = gelen[s]) yol.push(Math.floor(s / 5));
      return { yol: yol.reverse(), uzak };
    }
    let c = cikislar(w, o, k);
    if (!c.length && o >= 0) c = [o]; // çıkmaz sokak
    for (const b of c) { const s = no(k, b); if (gelen[s] === -2) { gelen[s] = no(o, k); q.push([k, b, d + 1]); } }
  }
  return { yol: null, uzak };
}

/** Binanın önündeki sürülebilir kareler; bitişik yol yoksa bağlı olduğu yol. */
function kapilar(w: World, b: Building): Set<number> {
  const out = new Set<number>(), n = b.w ?? 1, m = b.d ?? n;
  const ekle = (i: number, j: number) => { if (w.inBounds(i, j) && surulur(w, w.idx(i, j))) out.add(w.idx(i, j)); };
  for (let a = 0; a < n; a++) { ekle(b.i + a, b.j - 1); ekle(b.i + a, b.j + m); }
  for (let a = 0; a < m; a++) { ekle(b.i - 1, b.j + a); ekle(b.i + n, b.j + a); }
  if (!out.size && !w.viaCable(b)) { const k = w.roadAccess(b); if (k >= 0 && surulur(w, k)) out.add(k); }
  return out;
}

export function geziYerleri(w: World): SurusHedef[] {
  const out: SurusHedef[] = [];
  for (const b of w.buildings.values()) {
    if (!b.service || !geziYeri(b.service)) continue;
    const kapi = kapilar(w, b);
    if (kapi.size) out.push({ key: w.idx(b.i, b.j), i: b.i, j: b.j, hizmet: b.service, kapi, gezildi: false });
  }
  return out;
}

export interface SurusSart { yol: number; yer: number; tamam: boolean }
export function surusSart(w: World): SurusSart {
  let yol = 0;
  for (let k = 0; k < w.bikes.length; k++) if (w.bikes[k]) yol++;
  const yer = geziYerleri(w).length;
  return { yol, yer, tamam: yol >= SURUS.bisikletKare && yer >= SURUS.yer };
}

/** Bir tur için başlangıç karesi ve üç yer; `gecen`: son turda gezilenler (başkası varsa seçilmez). */
export function turKur(w: World, x: number, z: number, gecen: ReadonlySet<number> = new Set()): { bas: number; hedefler: SurusHedef[] } | null {
  const N = w.size, hepsi = geziYerleri(w);
  let bas = -1, en = Infinity;
  for (let k = 0; k < N * N; k++) {
    if (!surulur(w, k)) continue;
    const d = Math.hypot((k % N) + 0.5 - x, Math.floor(k / N) + 0.5 - z);
    if (d < en) { en = d; bas = k; }
  }
  if (bas < 0) return null;
  for (const b of [bas, ...hepsi.map((h) => [...h.kapi][0])]) {
    const uz = ara(w, -1, b).uzak, var_ = hepsi.filter((h) => [...h.kapi].some((k) => uz[k] >= 0));
    if (var_.length < SURUS.yer) continue;
    const yeni = var_.filter((h) => !gecen.has(h.key)), aday = yeni.length >= SURUS.yer ? yeni : var_;
    const sec: SurusHedef[] = [];
    let u = uz;
    while (sec.length < SURUS.yer) {
      const kalan = aday.filter((h) => !sec.includes(h)).map((h) => ({ h, d: Math.min(...[...h.kapi].map((k) => (u[k] < 0 ? Infinity : u[k]))) })).filter((o) => o.d < Infinity);
      if (!kalan.length) break;
      // Yakın olan, ama burnunun dibindeki değil; aynı türden ikincisi en sona
      const puan = (o: { h: SurusHedef; d: number }) => o.d + (o.d < SURUS.enAzUzak ? 40 : 0) + (sec.some((s) => s.hizmet === o.h.hizmet) ? 15 : 0);
      const s = kalan.reduce((a, c) => (puan(c) < puan(a) ? c : a)).h;
      sec.push(s);
      u = ara(w, -1, [...s.kapi][0]).uzak;
    }
    if (sec.length === SURUS.yer) return { bas: b, hedefler: sec };
  }
  return null;
}

export class Surus {
  /** Geldiği, üstünde olduğu ve gideceği kare; -1 = yok. `once === sonra`: çıkmazda geri dönüş. */
  once = -1; kare: number; sonra: number; t = 0;
  bekle: SurusBekle = null;
  /** Dokunulan yere giden yolun kalan kareleri (`sonra`dan sonrası). */
  rota: number[] = [];
  /** Kavşaktan önce verilmiş karar (kavşaktan çıkış karesi). */
  secim = -1;
  bitti = false;
  readonly konum: Pose = { x: 0, z: 0, dx: 0, dz: 1 };
  private p: Pose = { x: 0, z: 0, dx: 0, dz: 1 };
  /** Şerit değişince sıçramasın: kalan kayma. */
  private kx = 0; private kz = 0;
  private surum: string;

  constructor(private w: World, bas: number, readonly hedefler: SurusHedef[]) {
    this.kare = bas;
    const y = ara(w, -1, bas, new Set(hedefler.flatMap((h) => (h.kapi.has(bas) ? [] : [...h.kapi])))).yol;
    this.sonra = y && y.length > 1 ? y[1] : cikislar(w, -1, bas)[0] ?? -1;
    this.surum = this.yolSurumu();
    this.yaz(); this.kx = this.kz = 0; this.yaz();
  }

  private yolSurumu(): string { const v = this.w.version; return `${v.roads}.${v.paths}.${v.buildings}`; }

  /** Sıradaki karar yeri: `sonra` karesinden çıkışlar. */
  get secenekler(): number[] { return this.bitti || this.sonra < 0 || this.sonra === this.once ? [] : cikislar(this.w, this.kare, this.sonra); }
  /** Karar istenir mi: birden çok çıkış var ve yolun kendisi ayrılıyor (yoldan sapan patika tek başına durdurmaz). */
  private cikis(): number {
    const c = this.secenekler;
    if (!c.length) return this.kare; // çıkmaz: içeri girip döner
    if (c.length === 1) return c[0];
    if (this.w.roads[this.sonra]) { const yol = c.filter((k) => this.w.roads[k]); if (yol.length === 1) return yol[0]; }
    return -1;
  }
  /** Oklar gösterilsin mi (yaklaşırken ve beklerken). */
  get karar(): boolean { return this.secenekler.length > 1; }
  get geriOlur(): boolean { return !this.bitti && this.once >= 0 && this.once !== this.sonra && surusGecer(this.w, this.kare, this.once); }
  /** Seçilmiş yön (ok parlak dursun). */
  get secili(): number { return this.rota.length ? this.rota[0] : this.secim; }

  /** Yön seç: `sonra` karesinin çıkışlarından biri. */
  sec(k: number): boolean {
    if (!this.secenekler.includes(k)) return false;
    this.rota = []; this.secim = k;
    return true;
  }
  geri(): boolean {
    if (!this.geriOlur) return false;
    [this.once, this.sonra] = [this.sonra, this.once];
    this.t = 1 - this.t; this.rota = []; this.secim = -1; this.bekle = null;
    this.kaydir();
    return true;
  }

  /** Dokunulan yere git: önden ya da geri dönerek, hangisi kısaysa. */
  git(hedef: ReadonlySet<number>): boolean {
    if (this.bitti || this.sonra < 0) return false;
    if (hedef.has(this.kare)) return true;
    const on = ara(this.w, this.kare, this.sonra, hedef).yol;
    const arka = this.geriOlur ? ara(this.w, this.kare, this.once, hedef).yol : null;
    if (!on && !arka) return false;
    if (arka && (!on || arka.length + this.t < on.length + 1 - this.t)) { this.geri(); this.rota = arka.slice(1); } else this.rota = on!.slice(1);
    this.secim = -1;
    return true;
  }

  /** dt: gerçek saniye. Bu adımda olanlar döner. */
  adim(dt: number): SurusOlay[] {
    const out: SurusOlay[] = [], w = this.w;
    const s = this.yolSurumu();
    if (s !== this.surum) {
      this.surum = s;
      if (!surulur(w, this.kare) || (this.sonra >= 0 && !surusGecer(w, this.kare, this.sonra)) || this.hedefler.some((h) => !h.gezildi && w.buildings.get(h.key)?.service !== h.hizmet)) return ['yolBitti'];
      for (let a = this.sonra, n = 0; n < this.rota.length; a = this.rota[n++]) if (!surusGecer(w, a, this.rota[n])) { this.rota = []; break; }
    }
    const sonm = Math.exp(-dt * 6);
    this.kx *= sonm; this.kz *= sonm;
    if (this.bitti || this.sonra < 0) { this.yaz(); return out; }
    let kalan = dt * SURUS.hiz;
    while (kalan > 0) {
      const pay = Math.min(kalan, 1 - this.t);
      this.t += pay; kalan -= pay;
      this.varis(out);
      if (this.bitti || this.t < 1 - 1e-6) break;
      const b = this.engel();
      if (b) { if (b !== this.bekle) { this.bekle = b; out.push(b); } break; }
      this.bekle = null;
      const c = this.rota.length ? this.rota.shift()! : this.secim >= 0 ? this.secim : this.cikis();
      this.once = this.kare; this.kare = this.sonra; this.sonra = c; this.secim = -1; this.t = 0;
      this.kaydir();
    }
    this.yaz();
    return out;
  }

  /** Kare sonunda sıradaki kareye girmeyi ne engelliyor. */
  private engel(): SurusBekle {
    const w = this.w, k = this.sonra, tr = w.traffic;
    if (!this.rota.length && this.secim < 0 && this.cikis() < 0) return 'yon';
    if (w.roads[k] && isikli(w.junctions[k]) && w.isJunction(k % w.size, Math.floor(k / w.size)) && tr.lightAxis(k) !== eksen(w.size, this.kare, k)) { tr.dugmeyeBas(k); return 'isik'; }
    if (w.railNet.closedCrossing(k) || w.acilir.kapali(k) || tr.pedBlocks(k)) return 'kapi';
    return null;
  }

  private varis(out: SurusOlay[]): void {
    if (this.t < 0.45) return;
    for (const h of this.hedefler) {
      if (h.gezildi || !h.kapi.has(this.kare)) continue;
      h.gezildi = true;
      if (!this.w.sevincVar(h.i, h.j)) this.w.sevincEkle(h.i, h.j);
      this.bitti = this.hedefler.every((x) => x.gezildi);
      out.push(this.bitti ? 'bitti' : 'vardi');
    }
  }

  private ham(): Pose {
    const w = this.w, N = w.size, o = w.roads[this.kare] ? SURUS.yanYol : SURUS.yanPatika, p = this.p;
    if (this.once >= 0 && this.once === this.sonra) { // çıkmaz: içeri gir, ortada dön, çık
      const i = this.kare % N + 0.5, j = Math.floor(this.kare / N) + 0.5, dx = i - (this.once % N + 0.5), dz = j - (Math.floor(this.once / N) + 0.5);
      const a = this.t * Math.PI, ileri = -0.5 + 0.5 * Math.sin(a), yan = o * Math.cos(a); // yarım elips
      p.x = i + dx * ileri - dz * yan; p.z = j + dz * ileri + dx * yan;
      const ci = 0.5 * Math.cos(a), cy = -o * Math.sin(a);
      p.dx = dx * ci - dz * cy; p.dz = dz * ci + dx * cy;
      return p;
    }
    return pose(N, this.once, this.kare, this.sonra, this.t, o, p, w.gobekMi(this.kare));
  }
  private kaydir(): void { const p = this.ham(); this.kx = this.konum.x - p.x; this.kz = this.konum.z - p.z; }
  private yaz(): void {
    const p = this.ham(), k = this.konum;
    k.x = p.x + this.kx; k.z = p.z + this.kz; k.dx = p.dx; k.dz = p.dz;
  }
}

/**
 * Dört harita yönü ile dört ok tuşu bire bir eşleşir: yön, ekrandaki açısına en yakın tuşa düşer.
 * Tam köşegende duran yollarda hepsi aynı yana kayar, iki yön aynı tuşa düşmez. Dönen: 0 yukarı, 1 sağ, 2 aşağı, 3 sol.
 */
export function okTusu(dx: number, dz: number, yaw: number): number {
  const sag = dx * Math.cos(yaw) - dz * Math.sin(yaw), yukari = -dx * Math.sin(yaw) - dz * Math.cos(yaw);
  return ((Math.floor(Math.atan2(sag, yukari) / (Math.PI / 2) + 0.5 - 1e-6) % 4) + 4) % 4;
}
