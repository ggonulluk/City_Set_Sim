import type { Rng } from './rng';
import { findPath } from './pathfind';
import { clamp } from './math';
import { KAVSAK, speedFactor, TRAFIK, YOLLAR, YURUME } from '../data/yollar';
import { hash2 } from './rng';
import type { Building } from './world';
import { dilim, etkinlik } from '../data/zaman';
import { ARACLAR, AracTuru, DIS, GOREV_ARACI, GUNDELIK, MAC, OTOGAR, YUK } from '../data/araclar';
import { BINALAR } from '../data/binalar';
import { HIZMETLER } from '../data/hizmetler';

/** Ağırlıklı seçim listesi: büyük binalar daha sık seçilir. */
class Weighted<T> {
  items: T[] = [];
  private cum: number[] = [];
  total = 0;
  add(x: T, w: number): void {
    if (w <= 0) return;
    this.total += w;
    this.items.push(x);
    this.cum.push(this.total);
  }
  get length(): number { return this.items.length; }
  /** r ∈ [0, 1) */
  pick(r: number): T | null {
    if (!this.items.length) return null;
    const x = r * this.total;
    let lo = 0, hi = this.cum.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (this.cum[m] > x) hi = m; else lo = m + 1; }
    return this.items[lo];
  }
}

/** Trafiğin dünyadan ihtiyaç duyduğu kısım (döngüsel bağımlılığı önlemek için arayüz). */
export interface TrafficWorld {
  readonly size: number;
  readonly roads: Uint8Array;
  readonly junctions: Uint8Array;
  /** Yaya yolları (araç giremez). */
  readonly paths: Uint8Array;
  /** Yaya geçitleri: yürümeyi patika gibi kolaylaştırır. */
  readonly crossings: Uint8Array;
  readonly buildings: Map<number, Building>;
  readonly version: { buildings: number; roads: number; paths: number; decor: number };
  population: number;
  /** Oyun saati 0-24. */
  readonly hour: number;
  readonly day: number;
  roadAccess(b: Building): number;
  walkAccess(b: Building): number;
}

/** Araç: evden işe (ya da tersi) bir rota izler. */
export interface Car {
  id: number;
  path: number[];
  /** Rotadaki şu anki kare indeksi. */
  k: number;
  /** Bu karede giriş kenarından çıkış kenarına ilerleme (0..1). */
  t: number;
  /** Son tikteki hız (t birimi / saniye); görüntüde yumuşatma için. */
  v: number;
  lane: number;
  color: number;
  kind: AracTuru;
  /** Yola çıkış zamanı (saniye) ve trafiksiz ideal süre. */
  born: number;
  ideal: number;
  waited: number;
  /** Görev aracı ise bağlı olduğu olayın kimliği (varınca olaya haber verilir). */
  task?: number;
}

/** Yaya: bir binadan yakındaki başka bir binaya kaldırımdan yürür, varınca kaybolur. */
export interface Walker {
  id: number;
  path: number[];
  k: number;
  prev: number;
  cur: number;
  next: number;
  t: number;
  color: number;
}

export interface Pose { x: number; z: number; dx: number; dz: number }

const DIR_OF = (size: number, a: number, b: number): number => {
  const d = b - a;
  return d === size ? 0 : d === 1 ? 1 : d === -size ? 2 : 3;
};

/**
 * Bir karenin içindeki konum: giriş kenarından çıkış kenarına yumuşak eğri (ikinci derece Bezier).
 * offset: yol ortasından sağa uzaklık (şerit ya da kaldırım). Dönüşlerde otomatik kavis verir.
 */
export function pose(size: number, prev: number, cur: number, next: number, t: number, offset: number, out: Pose): Pose {
  const cx = (cur % size) + 0.5, cz = Math.floor(cur / size) + 0.5;
  const unit = (a: number, b: number): [number, number] => {
    const d = b - a;
    return d === 1 ? [1, 0] : d === -1 ? [-1, 0] : d > 0 ? [0, 1] : [0, -1];
  };
  const din = prev >= 0 ? unit(prev, cur) : next >= 0 ? unit(cur, next) : [0, 1] as [number, number];
  const dout = next >= 0 ? unit(cur, next) : din;
  const rin = [-din[1] * offset, din[0] * offset];
  const rout = [-dout[1] * offset, dout[0] * offset];
  const p0x = prev >= 0 ? cx - din[0] * 0.5 + rin[0] : cx + rout[0];
  const p0z = prev >= 0 ? cz - din[1] * 0.5 + rin[1] : cz + rout[1];
  const p2x = next >= 0 ? cx + dout[0] * 0.5 + rout[0] : cx + rin[0];
  const p2z = next >= 0 ? cz + dout[1] * 0.5 + rout[1] : cz + rin[1];
  const straight = din[0] === dout[0] && din[1] === dout[1];
  const p1x = straight ? cx + rin[0] : cx + rin[0] + rout[0];
  const p1z = straight ? cz + rin[1] : cz + rin[1] + rout[1];
  const u = 1 - t;
  out.x = u * u * p0x + 2 * u * t * p1x + t * t * p2x;
  out.z = u * u * p0z + 2 * u * t * p1z + t * t * p2z;
  out.dx = 2 * u * (p1x - p0x) + 2 * t * (p2x - p1x);
  out.dz = 2 * u * (p1z - p0z) + 2 * t * (p2z - p1z);
  if (Math.abs(out.dx) + Math.abs(out.dz) < 1e-6) { out.dx = dout[0]; out.dz = dout[1]; }
  return out;
}

/** Araç rotasındaki şerit ofseti. */
export function laneOffset(roadType: number, lane: number): number {
  const def = YOLLAR[(roadType || 1) as 1 | 2 | 3];
  return def.seritOfset[lane % def.serit];
}

/**
 * Trafik: yolculuk üretimi, rota bulma, kuyruk ve sıkışma, yayalar.
 * Her kare için yumuşatılmış doluluk (load) tutulur: trafik haritası ve rota maliyeti bundan gelir.
 */
export class Traffic {
  cars: Car[] = [];
  walkers: Walker[] = [];
  /** Kare başına yumuşatılmış doluluk: 0 boş, 1 kapasite dolu. */
  readonly load: Float32Array;
  /** Ortalama (gerçek süre / ideal süre). 1 = trafik yok. */
  delayRatio = 1;
  /** Ortalama yolculuk süresi (saniye). */
  avgTripTime = 0;
  tripsDone = 0;
  maxCars = 300;
  maxWalkers = 200;

  private occ: Uint16Array;
  /** Kare başına yol bağlantı sayısı (3+ = kavşak). */
  private links: Uint8Array;
  private seenRoads = -1;
  /** Kavşakta bulunan araçların eksenleri: bit0 = kuzey-güney, bit1 = doğu-batı. */
  private axisOcc = new Map<number, number>();
  private junctionCount = new Map<number, number>();
  time = 0;
  private spawnAcc = 0;
  private walkAcc = 0;
  private freightAcc = 0;
  /** Ağırlık: konut kişi × araç çarpanı, iş yerleri iş sayısı. */
  private homes = new Weighted<Building>();
  private jobs = new Weighted<Building>();
  private shops = new Weighted<Building>();
  private stations: Building[] = [];
  private stadiums: Building[] = [];
  private busAcc = 0;
  private schools: Building[] = [];
  private cityHalls: Building[] = [];
  private routineAcc = { servis: 0, otobus: 0, cop: 0 };
  /** İnşaat yerleri (bina anahtarı); beton mikseri gönderilir. */
  private sites: Building[] = [];

  /** Dünya haber verir: bina çıktı ya da seviye atladı. */
  construction(b: Building): void {
    if (this.sites.length < 8) this.sites.push(b);
  }
  /** Maç var mı (stadyum varsa belirli günlerin akşamı). */
  get matchOn(): boolean {
    const h = this.w.hour;
    return this.stadiums.length > 0 && this.w.day % MAC.gun === 0 && this.w.day > 0 && h >= MAC.bas && h < MAC.bit;
  }
  private factories = new Weighted<Building>();
  /** Harita kenarındaki yol kareleri: şehir dışı bağlantısı. */
  edges: number[] = [];
  private seenBuildings = -1;
  private seenPaths = -1;
  /** 0..1: yolculukların ne kadarı yürüyerek yapılıyor (araba çıkmaz). Bina ya da patika değişince hesaplanır. */
  walkShare = 0;
  private nextId = 1;

  constructor(private w: TrafficWorld, private rng: Rng) {
    this.load = new Float32Array(w.size * w.size);
    this.occ = new Uint16Array(w.size * w.size);
    this.links = new Uint8Array(w.size * w.size);
  }

  private refreshLinks(): void {
    if (this.seenRoads === this.w.version.roads) return;
    this.seenRoads = this.w.version.roads;
    const N = this.w.size, r = this.w.roads;
    for (let k = 0; k < N * N; k++) {
      if (!r[k]) { this.links[k] = 0; continue; }
      const i = k % N, j = Math.floor(k / N);
      this.links[k] = (j + 1 < N && r[k + N] ? 1 : 0) + (i + 1 < N && r[k + 1] ? 1 : 0) + (j > 0 && r[k - N] ? 1 : 0) + (i > 0 && r[k - 1] ? 1 : 0);
    }
    this.edges = [];
    for (let k = 0; k < N * N; k++) {
      const i = k % N, j = Math.floor(k / N);
      if (r[k] && (i === 0 || j === 0 || i === N - 1 || j === N - 1)) this.edges.push(k);
    }
  }

  /** Şehir dışına bağlı mı (harita kenarına ulaşan yol var mı)? */
  get connected(): boolean {
    this.refreshLinks();
    return this.edges.length > 0;
  }

  isJunctionTile(k: number): boolean {
    return this.links[k] >= 3;
  }

  /**
   * Işıklı kavşakta hangi eksen yeşil: 0 = kuzey-güney, 1 = doğu-batı, -1 = herkese kırmızı.
   * Her kavşağın döngüsü biraz kaydırılır, hepsi aynı anda değişmesin.
   */
  lightAxis(k: number, time = this.time): number {
    const T = KAVSAK.isikDongu;
    const ph = (time + hash2(k, 7) * T) % T;
    const half = T / 2;
    const inHalf = ph % half;
    if (inHalf > half - KAVSAK.tumKirmizi) return -1;
    return ph < half ? 0 : 1;
  }

  /** Bir aracın kavşağa girişi uygun mu? axis: aracın hareket ekseni. */
  private junctionAllows(k: number, axis: number): boolean {
    const type = this.w.junctions[k];
    const occ = this.axisOcc.get(k) ?? 0;
    const other = occ & (axis === 0 ? 2 : 1);
    if (type === 1) return this.lightAxis(k) === axis && !other;
    if (type === 2) return (this.junctionCount.get(k) ?? 0) < KAVSAK.gobekKapasite;
    return !other; // yol ver: çapraz yönden gelen varsa bekle
  }

  private junctionSpeed(k: number): number {
    if (!this.isJunctionTile(k)) return 1;
    const type = this.w.junctions[k];
    return type === 1 ? KAVSAK.hizIsik : type === 2 ? KAVSAK.hizGobek : KAVSAK.hizYolVer;
  }

  /** 0..1: trafik ne kadar akıcı (1 = çok iyi). */
  get score(): number {
    return clamp(1 / this.delayRatio, 0, 1);
  }

  get roadCount(): number {
    let n = 0;
    for (const r of this.w.roads) if (r) n++;
    return n;
  }

  /** Yollar değiştiğinde: artık geçersiz rotadaki araçları ve yayaları kaldır. */
  onRoadsChanged(): void {
    const r = this.w.roads;
    this.cars = this.cars.filter((c) => c.path.slice(c.k).every((k) => r[k]));
    const pa = this.w.paths;
    this.walkers = this.walkers.filter((p) => p.path.slice(Math.max(0, p.k - 1)).every((k) => r[k] || pa[k]));
  }

  /** Bir karenin rota maliyeti (saniye). */
  costOf = (k: number): number => {
    const type = this.w.roads[k];
    if (!type) return Infinity;
    return 1 / (YOLLAR[type as 1 | 2 | 3].hiz * speedFactor(this.load[k]));
  };

  /** İki kare arasında rota (test ve araçlar için). */
  route(from: number, to: number): number[] | null {
    return findPath(this.w.size, from, to, this.costOf, 1 / YOLLAR[3].hiz);
  }

  step(dt: number, roadCount: number): void {
    this.time += dt;
    this.refreshLinks();
    this.refreshBuildings();
    this.spawnTrips(dt);
    this.moveCars(dt);
    this.moveWalkers(dt, roadCount);
  }

  private refreshBuildings(): void {
    if (this.seenBuildings === this.w.version.buildings && this.seenPaths === this.w.version.paths + this.w.version.decor * 1e6) return;
    this.seenBuildings = this.w.version.buildings;
    this.seenPaths = this.w.version.paths + this.w.version.decor * 1e6;
    this.homes = new Weighted();
    this.jobs = new Weighted();
    this.shops = new Weighted();
    this.factories = new Weighted();
    this.stations = [];
    this.stadiums = [];
    this.schools = [];
    this.cityHalls = [];
    for (const b of this.w.buildings.values()) {
      if (b.service) {
        // Hizmet binaları iş yeridir; park ve ibadet yerleri gezme/ziyaret yeridir.
        const def = HIZMETLER[b.service];
        this.jobs.add(b, def.calisan);
        if (def.ziyaret) this.shops.add(b, def.ziyaret);
        if (b.service === 'otogar') this.stations.push(b);
        if (b.service === 'okul' || b.service === 'lise') this.schools.push(b);
        if (b.service === 'belediye') this.cityHalls.push(b);
        if (b.service === 'stadyum') this.stadiums.push(b);
        continue;
      }
      if (!b.zone) continue;
      const def = BINALAR[b.zone][b.level - 1];
      if (b.zone === 1) { this.homes.add(b, def.kapasite * (def.arac ?? 1)); continue; }
      this.jobs.add(b, def.kapasite);
      (b.zone === 2 ? this.shops : this.factories).add(b, def.kapasite);
    }
    this.walkShare = this.computeWalkShare();
  }

  /** Belediye sayısı (danışman için). */
  get hallCount(): number {
    this.refreshBuildings();
    return this.cityHalls.length;
  }

  /** Bir ev yürüyerek gidilecek yere yakın mı (0 değil, 1 yakın, 2 yakın ve patikalı). Danışman da kullanır. */
  walkLevel(b: Building): 0 | 1 | 2 {
    if (!this.destSum) return 0;
    const n = this.w.size;
    const box = (sum: Int32Array, r: number) => {
      const i0 = Math.max(0, b.i - r), j0 = Math.max(0, b.j - r), i1 = Math.min(n, b.i + r + 1), j1 = Math.min(n, b.j + r + 1);
      const W = n + 1;
      return sum[j1 * W + i1] - sum[j0 * W + i1] - sum[j1 * W + i0] + sum[j0 * W + i0];
    };
    if (box(this.destSum, YURUME.yakin) <= 0) return 0;
    return box(this.pathSum!, YURUME.patikaYakin) > 0 ? 2 : 1;
  }

  private destSum: Int32Array | null = null;
  private pathSum: Int32Array | null = null;

  /** Toplam alan tablosu: her ev için yakında dükkân/iş ve patika var mı, sabit sürede bakılır. */
  private computeWalkShare(): number {
    const n = this.w.size, W = n + 1;
    const dest = new Int32Array(n * n);
    for (const b of this.w.buildings.values()) {
      const isDest = b.service ? !!HIZMETLER[b.service].ziyaret || HIZMETLER[b.service].calisan > 0 : b.zone === 2 || b.zone === 3;
      if (isDest) dest[b.j * n + b.i] = 1;
    }
    const prefix = (src: ArrayLike<number>) => {
      const sum = new Int32Array(W * W);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++)
        sum[(j + 1) * W + i + 1] = (src[j * n + i] ? 1 : 0) + sum[j * W + i + 1] + sum[(j + 1) * W + i] - sum[j * W + i];
      return sum;
    };
    this.destSum = prefix(dest);
    // Yaya geçidi de patika gibi sayılır: güvenli geçiş yürümeyi özendirir
    const walkable = new Uint8Array(n * n);
    for (let k = 0; k < walkable.length; k++) walkable[k] = this.w.paths[k] | this.w.crossings[k];
    this.pathSum = prefix(walkable);
    let total = 0, walk = 0;
    for (const b of this.w.buildings.values()) {
      if (b.zone !== 1 || b.service) continue;
      const cap = BINALAR[1][b.level - 1].kapasite;
      total += cap;
      const lv = this.walkLevel(b);
      walk += cap * (lv === 0 ? 0 : lv === 1 ? YURUME.pay : YURUME.pay + YURUME.patikaPay);
    }
    return total ? walk / total : 0;
  }

  private pick(list: Weighted<Building>): Building {
    return list.pick(this.rng.next())!;
  }

  /** Bir aracı yola çıkar. Rota yoksa ya da çıkış şeridi doluysa false. */
  /** Görev aracı gönder (olaylar için). Çıkış şeridi dolu olsa da yola çıkar. Aracın kimliği ya da -1. */
  dispatch(from: number, to: number, kind: AracTuru, task?: number): number {
    if (from < 0 || to < 0) return -1;
    const path = from === to ? [from, from] : this.route(from, to);
    if (!path || path.length < 2) return -1;
    let ideal = 0;
    for (const k of path) ideal += 1 / YOLLAR[this.w.roads[k] as 1 | 2 | 3].hiz;
    const car: Car = { id: this.nextId++, path, k: 0, t: 0, v: 0, lane: this.rng.int(0, 1), color: 0, kind, born: this.time, ideal: ideal / ARACLAR[kind].hiz, waited: 0, task };
    this.cars.push(car);
    return car.id;
  }

  /** Bu tikte hedefine varan görev araçlarının olay kimlikleri (olay sistemi okuyup boşaltır). */
  readonly taskArrivals: number[] = [];

  private launch(from: number, to: number, kind: AracTuru): boolean {
    if (from < 0 || to < 0 || from === to) return false;
    const path = this.route(from, to);
    if (!path || path.length < 2) return false;
    let ideal = 0;
    for (const k of path) ideal += 1 / YOLLAR[this.w.roads[k] as 1 | 2 | 3].hiz;
    ideal /= ARACLAR[kind].hiz;
    const car: Car = { id: this.nextId++, path, k: 0, t: 0, v: 0, lane: this.rng.int(0, 1), color: this.rng.int(0, 7), kind, born: this.time, ideal, waited: 0 };
    // Çıkış şeridi doluysa bu yolculuk gerçekleşmez (araç yola çıkamaz).
    const key = this.laneKey(car, 0);
    if (this.cars.some((c) => c.t < TRAFIK.aracArasi * ARACLAR[c.kind].uzunluk && this.laneKey(c, c.k) === key)) return false;
    this.cars.push(car);
    return true;
  }

  private randomEdge(): number {
    return this.edges[Math.floor(this.rng.next() * this.edges.length)];
  }

  /** Fabrikalardan yük seferleri: dükkânlara teslimat ya da şehir dışına ihracat. */
  /** Okul servisi, belediye otobüsü, çöp kamyonu ve beton mikseri. */
  private spawnRoutine(dt: number): void {
    const h = this.w.hour;
    const inside = (r: [number, number]) => h >= r[0] && h < r[1];
    const room = () => this.cars.length < this.maxCars + 20; // az sayıdalar: tavan dolu olsa da çıkabilsinler
    const pickOf = (list: Building[]) => list[Math.floor(this.rng.next() * list.length)];
    const acc = this.routineAcc;
    // Okul servisi: sabah evden okula, öğleden sonra okuldan eve
    const S = GUNDELIK.servis;
    if (this.schools.length && this.homes.length && (inside(S.sabah) || inside(S.ogleden))) {
      acc.servis += this.schools.length * S.oran * dt;
      if (acc.servis >= 1) {
        acc.servis -= 1;
        const school = this.w.roadAccess(pickOf(this.schools)), home = this.w.roadAccess(this.pick(this.homes));
        if (room()) inside(S.sabah) ? this.launch(home, school, AracTuru.Servis) : this.launch(school, home, AracTuru.Servis);
      }
    }
    const halls = this.cityHalls;
    // Belediye otobüsü: ev ↔ dükkân
    const B = GUNDELIK.belediyeOtobusu;
    if (halls.length && this.homes.length && this.shops.length && inside(B.saat)) {
      acc.otobus += halls.length * B.oran * dt;
      if (acc.otobus >= 1) {
        acc.otobus -= 1;
        const a = this.w.roadAccess(this.pick(this.homes)), b = this.w.roadAccess(this.pick(this.shops));
        if (room()) this.rng.chance(0.5) ? this.launch(a, b, AracTuru.Belediye) : this.launch(b, a, AracTuru.Belediye);
      }
    }
    // Çöp kamyonu: sabah belediyeden evlere
    const C = GUNDELIK.cop;
    if (halls.length && this.homes.length && inside(C.saat)) {
      acc.cop += halls.length * C.oran * dt;
      if (acc.cop >= 1) {
        acc.cop -= 1;
        if (room()) this.launch(this.w.roadAccess(pickOf(halls)), this.w.roadAccess(this.pick(this.homes)), AracTuru.Cop);
      }
    }
    // Beton mikseri: fabrikadan (yoksa şehir dışından) inşaata
    while (this.sites.length) {
      const site = this.sites.pop()!;
      if (!room() || !this.rng.chance(GUNDELIK.mikser)) continue;
      const from = this.factories.length ? this.w.roadAccess(this.pick(this.factories)) : this.edges.length ? this.randomEdge() : -1;
      this.launch(from, this.w.roadAccess(site), AracTuru.Mikser);
    }
  }

  /** Toplu taşıma: belediye otobüsleri araba yolculuklarını bu oranda azaltır. */
  get transitShare(): number {
    const B = GUNDELIK.belediyeOtobusu;
    return Math.min(B.azamiAzaltma, this.cityHalls.length * B.arabaAzaltma);
  }

  /** Otogardan şehir dışına (ya da dışarıdan otogara) şehirlerarası otobüsler. Gece seyrek. */
  private spawnBuses(dt: number): void {
    if (!this.stations.length || !this.edges.length) return;
    const h = this.w.hour;
    this.busAcc += this.stations.length * OTOGAR.sefer * (h >= 6 && h < 23 ? 1 : 0.2) * dt;
    if (this.busAcc < 1) return;
    this.busAcc -= 1;
    if (this.cars.length >= this.maxCars) return;
    const st = this.w.roadAccess(this.stations[Math.floor(this.rng.next() * this.stations.length)]);
    const e = this.randomEdge();
    if (this.rng.chance(0.5)) this.launch(st, e, AracTuru.Otobus); else this.launch(e, st, AracTuru.Otobus);
  }

  private spawnFreight(dt: number): void {
    if (!this.factories.length) return;
    const h = this.w.hour;
    const night = h < 6 || h >= 21 ? YUK.geceCarpani : 1;
    this.freightAcc += this.factories.total * YUK.oran * night * dt;
    let guard = 0;
    while (this.freightAcc >= 1 && guard++ < 5) {
      this.freightAcc -= 1;
      if (this.cars.length >= this.maxCars) { this.freightAcc = 0; return; }
      const f = this.pick(this.factories);
      const kind = (f.level === 1 ? AracTuru.Kamyonet : f.level === 2 ? AracTuru.Kamyon : AracTuru.Tir) as AracTuru;
      const out = this.edges.length && (this.rng.chance(YUK.disariPayi) || !this.shops.length);
      const to = out ? this.randomEdge() : this.shops.length ? this.w.roadAccess(this.pick(this.shops)) : -1;
      this.launch(this.w.roadAccess(f), to, kind);
    }
  }

  private spawnTrips(dt: number): void {
    this.spawnFreight(dt);
    this.spawnBuses(dt);
    this.spawnRoutine(dt);
    if (!this.homes.length) return;
    this.spawnAcc += this.homes.total * TRAFIK.yolculukOrani * etkinlik(this.w.hour) * (1 - this.transitShare - this.walkShare) * dt;
    let guard = 0;
    while (this.spawnAcc >= 1 && guard++ < 10) {
      this.spawnAcc -= 1;
      if (this.cars.length >= this.maxCars) { this.spawnAcc = 0; return; }
      const trip = this.tripFor(this.w.hour);
      if (trip) this.launch(trip[0], trip[1], AracTuru.Otomobil);
    }
  }

  /**
   * Yolculuğun amacı saate göre: sabah evden işe, öğlen alışverişe, akşam eve, gece karışık.
   * Dönüş: [nereden, nereye].
   */
  private tripFor(hour: number): [number, number] | null {
    const home = this.pick(this.homes);
    const work = this.jobs.length ? this.pick(this.jobs) : null;
    const shop = this.shops.length ? this.pick(this.shops) : work;
    const d = dilim(hour);
    let pair: [Building, Building | null];
    if (d === 'sabah') pair = this.rng.chance(0.85) ? [home, work] : [work ?? home, home];
    else if (d === 'aksam') pair = this.rng.chance(0.8) ? [work ?? home, home] : [home, shop];
    else if (d === 'oglen') pair = this.rng.chance(0.5) ? [home, shop] : [shop ?? home, home];
    else pair = this.rng.chance(0.5) ? [home, work] : [work ?? home, home];
    // Maç akşamı: yolculukların bir kısmı stadyuma
    if (this.matchOn && this.rng.chance(MAC.pay)) pair = [home, this.stadiums[Math.floor(this.rng.next() * this.stadiums.length)]];
    let [a, b] = pair;
    if (!b || a === b) {
      // İş yeri yoksa evden eve ziyaret
      const other = this.pick(this.homes);
      if (other === home) return null;
      [a, b] = [home, other];
    }
    const from = this.w.roadAccess(a), to = this.w.roadAccess(b!);
    // Şehir dışından işe gelenler ve ziyaretçiler: ev ucu harita kenarına taşınır.
    if (this.edges.length && this.rng.chance(DIS.yolculukPayi)) {
      return a === home ? [this.randomEdge(), to] : [from, this.randomEdge()];
    }
    return [from, to];
  }

  /** Şerit anahtarı: aynı karede aynı yöne aynı şeritte gidenler bir kuyruktur. */
  private laneKey(c: Car, k: number): number {
    const p = c.path;
    const tile = p[k];
    const dir = k + 1 < p.length ? DIR_OF(this.w.size, tile, p[k + 1]) : DIR_OF(this.w.size, p[k - 1], tile);
    const lanes = YOLLAR[(this.w.roads[tile] || 1) as 1 | 2 | 3].serit;
    return tile * 8 + dir * 2 + (c.lane % lanes);
  }

  private moveCars(dt: number): void {
    const N2 = this.w.size * this.w.size;
    // Doluluk
    this.occ.fill(0);
    for (const c of this.cars) this.occ[c.path[c.k]]++;
    const a = Math.min(1, dt * 1.0);
    for (let k = 0; k < N2; k++) {
      if (!this.w.roads[k]) { this.load[k] = 0; continue; }
      const cap = YOLLAR[this.w.roads[k] as 1 | 2 | 3].kapasite;
      this.load[k] += (this.occ[k] / cap - this.load[k]) * a;
    }

    // Kavşaktaki araçların eksenleri
    this.axisOcc.clear();
    this.junctionCount.clear();
    const N = this.w.size;
    for (const c of this.cars) {
      const tile = c.path[c.k];
      if (!this.isJunctionTile(tile)) continue;
      const a = c.k > 0 ? c.path[c.k - 1] : c.path[c.k + 1];
      const axis = Math.abs(tile - a) === N ? 0 : 1;
      this.axisOcc.set(tile, (this.axisOcc.get(tile) ?? 0) | (1 << axis));
      this.junctionCount.set(tile, (this.junctionCount.get(tile) ?? 0) + 1);
    }

    // Kuyruklar: önde olandan arkadakine
    const groups = new Map<number, Car[]>();
    for (const c of this.cars) {
      const key = this.laneKey(c, c.k);
      let g = groups.get(key);
      if (!g) groups.set(key, (g = []));
      g.push(c);
    }
    const tail = new Map<number, number>();
    for (const [key, g] of groups) {
      g.sort((x, y) => y.t - x.t);
      tail.set(key, g[g.length - 1].t);
    }
    const gap = TRAFIK.aracArasi;
    const arrived = new Set<Car>();
    for (const g of groups.values()) {
      let ahead = Infinity, aheadLen = 1;
      for (const c of g) {
        const tile = c.path[c.k];
        const len = ARACLAR[c.kind].uzunluk;
        const siren = GOREV_ARACI(c.kind); // diğerleri yol verir: kuyruğa ve kalabalığa takılmaz
        const speed = YOLLAR[this.w.roads[tile] as 1 | 2 | 3].hiz * (siren ? 1 : speedFactor(this.load[tile]) * this.junctionSpeed(tile)) * ARACLAR[c.kind].hiz;
        const t0 = c.t;
        let t = c.t + speed * dt;
        if (ahead !== Infinity && !siren) t = Math.min(t, ahead - gap * (aheadLen + len) / 2);
        if (t >= 1) {
          if (c.k + 1 >= c.path.length) { arrived.add(c); continue; }
          const nk = this.laneKey(c, c.k + 1);
          const free = siren ? Infinity : (tail.get(nk) ?? Infinity) - gap * len;
          const next = c.path[c.k + 1];
          const axis = Math.abs(next - tile) === N ? 0 : 1;
          const junctionOk = !this.isJunctionTile(next) || GOREV_ARACI(c.kind) || this.junctionAllows(next, axis);
          if ((t - 1 <= free && junctionOk) || c.waited > TRAFIK.azamiBekleme) {
            if (this.isJunctionTile(next)) {
              this.axisOcc.set(next, (this.axisOcc.get(next) ?? 0) | (1 << axis));
              this.junctionCount.set(next, (this.junctionCount.get(next) ?? 0) + 1);
            }
            c.k++;
            c.t = Math.max(0, Math.min(t - 1, free, 0.999));
            c.waited = 0;
            tail.set(nk, Math.min(tail.get(nk) ?? Infinity, c.t));
            c.v = (c.t + 1 - t0) / dt;
            ahead = Infinity; // bu araç artık başka kuyrukta
            continue;
          }
          t = 0.999;
        }
        c.t = Math.max(t0, t);
        c.v = (c.t - t0) / dt;
        if (c.v < 0.05) c.waited += dt;
        ahead = c.t;
        aheadLen = len;
      }
    }
    if (arrived.size) {
      for (const c of arrived) {
        if (GOREV_ARACI(c.kind)) { if (c.task !== undefined) this.taskArrivals.push(c.task); continue; }
        const ratio = Math.max(1, (this.time - c.born) / Math.max(0.5, c.ideal));
        this.delayRatio += (ratio - this.delayRatio) * 0.05;
        const dur = this.time - c.born;
        this.avgTripTime = this.tripsDone ? this.avgTripTime + (dur - this.avgTripTime) * 0.05 : dur;
        this.tripsDone++;
      }
      this.cars = this.cars.filter((c) => !arrived.has(c));
    }
  }

  /** Yayanın yürüyebileceği en uzak mesafe (kare, kuş uçuşu). */
  private static readonly WALK_RANGE = 10;

  /** Yürüme rotası: yalnızca yol karelerinden (kaldırım), kısa mesafede. */
  private walkPath(from: number, to: number): number[] | null {
    // Patika biraz tercih edilir (yayalar arabadan uzak yürümeyi sever)
    return findPath(this.w.size, from, to, (k) => (this.w.paths[k] ? 0.8 : this.w.roads[k] ? 1 : Infinity), 0.8, 800);
  }

  /** Saate uygun kısa bir yürüyüş: sabah işe/dükkâna, akşam eve, öğlen alışverişe. */
  private spawnWalker(): void {
    const d = dilim(this.w.hour);
    const near = (a: Building, list: Weighted<Building>): Building | null => {
      for (let n = 0; n < 6 && list.length; n++) {
        const b = this.pick(list);
        if (b !== a && Math.abs(b.i - a.i) + Math.abs(b.j - a.j) <= Traffic.WALK_RANGE) return b;
      }
      return null;
    };
    let a: Building, b: Building | null;
    if (d === 'aksam' && this.jobs.length) { a = this.pick(this.jobs); b = near(a, this.homes); }
    else { a = this.pick(this.homes); b = near(a, d === 'sabah' ? this.jobs : this.shops.length ? this.shops : this.homes); }
    if (!b) return;
    const from = this.w.walkAccess(a), to = this.w.walkAccess(b);
    if (from < 0 || to < 0 || from === to) return;
    const path = this.walkPath(from, to);
    if (!path || path.length < 2 || path.length > Traffic.WALK_RANGE * 3) return;
    this.walkers.push({ id: this.nextId++, path, k: 0, prev: -1, cur: path[0], next: path[1], t: 0.5, color: this.rng.int(0, 7) });
  }

  private moveWalkers(dt: number, roadCount: number): void {
    if (!this.homes.length) { this.walkers.length = 0; return; }
    const target = Math.min(this.maxWalkers, Math.floor(this.w.population * (0.05 + this.walkShare * 0.3) * etkinlik(this.w.hour)), roadCount);
    // Yeni yayalar kademeli çıkar: eksik ne kadar çoksa o kadar hızlı
    if (this.walkers.length < target) {
      this.walkAcc += dt * (5 + (target - this.walkers.length) * 0.5);
      for (let n = 0; this.walkAcc >= 1 && n < 10; n++) { this.walkAcc -= 1; this.spawnWalker(); }
    } else this.walkAcc = 0;
    const done: Walker[] = [];
    for (const p of this.walkers) {
      p.t += TRAFIK.yayaHizi * dt;
      if (p.t < 1) continue;
      p.t -= 1;
      p.k++;
      if (p.k >= p.path.length - 1) { done.push(p); continue; } // hedef binanın önüne vardı
      p.prev = p.path[p.k - 1] ?? -1;
      p.cur = p.path[p.k];
      p.next = p.path[p.k + 1] ?? -1;
    }
    if (done.length) this.walkers = this.walkers.filter((p) => !done.includes(p));
  }
}
