import type { Rng } from './rng';
import { findPath } from './pathfind';
import { clamp } from './math';
import { KAVSAK, speedFactor, TRAFIK, YOLLAR } from '../data/yollar';
import { hash2 } from './rng';
import type { Building } from './world';

/** Trafiğin dünyadan ihtiyaç duyduğu kısım (döngüsel bağımlılığı önlemek için arayüz). */
export interface TrafficWorld {
  readonly size: number;
  readonly roads: Uint8Array;
  readonly junctions: Uint8Array;
  readonly buildings: Map<number, Building>;
  readonly version: { buildings: number; roads: number };
  population: number;
  roadAccess(b: Building): number;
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
  /** Yola çıkış zamanı (saniye) ve trafiksiz ideal süre. */
  born: number;
  ideal: number;
  waited: number;
}

/** Yaya: kaldırımda rastgele yürür. */
export interface Walker {
  id: number;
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
  private homes: Building[] = [];
  private jobs: Building[] = [];
  private seenBuildings = -1;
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
    this.walkers = this.walkers.filter((p) => r[p.cur] && (p.next < 0 || r[p.next]) && (p.prev < 0 || r[p.prev]));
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
    if (this.seenBuildings === this.w.version.buildings) return;
    this.seenBuildings = this.w.version.buildings;
    this.homes = [];
    this.jobs = [];
    for (const b of this.w.buildings.values()) (b.zone === 1 ? this.homes : this.jobs).push(b);
  }

  private pick<T>(list: T[]): T {
    return list[Math.floor(this.rng.next() * list.length)];
  }

  private spawnTrips(dt: number): void {
    if (!this.homes.length) return;
    this.spawnAcc += this.w.population * TRAFIK.yolculukOrani * dt;
    let guard = 0;
    while (this.spawnAcc >= 1 && guard++ < 10) {
      this.spawnAcc -= 1;
      if (this.cars.length >= this.maxCars) { this.spawnAcc = 0; return; }
      const home = this.pick(this.homes);
      const other = this.jobs.length ? this.pick(this.jobs) : this.pick(this.homes);
      if (other === home) continue;
      const [a, b] = this.rng.chance(0.5) ? [home, other] : [other, home];
      const from = this.w.roadAccess(a), to = this.w.roadAccess(b);
      if (from < 0 || to < 0 || from === to) continue;
      const path = this.route(from, to);
      if (!path || path.length < 2) continue;
      let ideal = 0;
      for (const k of path) ideal += 1 / YOLLAR[this.w.roads[k] as 1 | 2 | 3].hiz;
      const car: Car = { id: this.nextId++, path, k: 0, t: 0, v: 0, lane: this.rng.int(0, 1), color: this.rng.int(0, 7), born: this.time, ideal, waited: 0 };
      // Çıkış şeridi doluysa bu yolculuk gerçekleşmez (araç yola çıkamaz).
      const key = this.laneKey(car, 0);
      if (this.cars.some((c) => c.t < TRAFIK.aracArasi && this.laneKey(c, c.k) === key)) continue;
      this.cars.push(car);
    }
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
      let ahead = Infinity;
      for (const c of g) {
        const tile = c.path[c.k];
        const speed = YOLLAR[this.w.roads[tile] as 1 | 2 | 3].hiz * speedFactor(this.load[tile]) * this.junctionSpeed(tile);
        const t0 = c.t;
        let t = c.t + speed * dt;
        if (ahead !== Infinity) t = Math.min(t, ahead - gap);
        if (t >= 1) {
          if (c.k + 1 >= c.path.length) { arrived.add(c); continue; }
          const nk = this.laneKey(c, c.k + 1);
          const free = (tail.get(nk) ?? Infinity) - gap;
          const next = c.path[c.k + 1];
          const axis = Math.abs(next - tile) === N ? 0 : 1;
          const junctionOk = !this.isJunctionTile(next) || this.junctionAllows(next, axis);
          if ((t - 1 <= free && junctionOk) || c.waited > TRAFIK.azamiBekleme) {
            if (this.isJunctionTile(next)) {
              this.axisOcc.set(next, (this.axisOcc.get(next) ?? 0) | (1 << axis));
              this.junctionCount.set(next, (this.junctionCount.get(next) ?? 0) + 1);
            }
            c.k++;
            c.t = Math.max(0, Math.min(t - 1, free));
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
      }
    }
    if (arrived.size) {
      for (const c of arrived) {
        const ratio = Math.max(1, (this.time - c.born) / Math.max(0.5, c.ideal));
        this.delayRatio += (ratio - this.delayRatio) * 0.05;
        const dur = this.time - c.born;
        this.avgTripTime = this.tripsDone ? this.avgTripTime + (dur - this.avgTripTime) * 0.05 : dur;
        this.tripsDone++;
      }
      this.cars = this.cars.filter((c) => !arrived.has(c));
    }
  }

  private roadNeighbors(k: number): number[] {
    const N = this.w.size, i = k % N, j = Math.floor(k / N), r = this.w.roads;
    const out: number[] = [];
    if (j + 1 < N && r[k + N]) out.push(k + N);
    if (i + 1 < N && r[k + 1]) out.push(k + 1);
    if (j > 0 && r[k - N]) out.push(k - N);
    if (i > 0 && r[k - 1]) out.push(k - 1);
    return out;
  }

  private moveWalkers(dt: number, roadCount: number): void {
    const target = Math.min(this.maxWalkers, Math.floor(this.w.population * 0.08), roadCount);
    if (this.walkers.length < target) {
      const k = Math.floor(this.rng.next() * this.w.roads.length);
      const nb = this.w.roads[k] ? this.roadNeighbors(k) : [];
      if (nb.length) this.walkers.push({ id: this.nextId++, prev: -1, cur: k, next: this.pick(nb), t: 0.5, color: this.rng.int(0, 7) });
    } else if (this.walkers.length > target) {
      this.walkers.pop();
    }
    for (const p of this.walkers) {
      p.t += TRAFIK.yayaHizi * dt;
      if (p.t < 1) continue;
      p.t -= 1;
      const nb = this.roadNeighbors(p.next).filter((n) => n !== p.cur);
      p.prev = p.cur;
      p.cur = p.next;
      p.next = nb.length ? this.pick(nb) : p.prev;
    }
  }
}
