import { clearTrees, generateTerrain, isBuildable, Tile, tileAt, tileSlope, type Terrain } from './terrain';
import { Rng } from './rng';
import { clamp } from './math';
import { BINALAR, BUYUME } from '../data/binalar';

/** Saniyedeki simülasyon adımı (tik). Görüntüden bağımsızdır. */
export const TICKS_PER_SECOND = 10;

export const Zone = { None: 0, Residential: 1, Commercial: 2, Industrial: 3 } as const;
export type ZoneType = (typeof Zone)[keyof typeof Zone];

/** Komşu yönleri: 0 = +z, 1 = +x, 2 = -z, 3 = -x */
export const DIRS: readonly [number, number][] = [[0, 1], [1, 0], [0, -1], [-1, 0]];

/** Bir bölge karesi yola en fazla bu kadar uzaksa bina çıkabilir. */
export const ROAD_REACH = 3;

/** Yol bu eğimden dik karelere yapılamaz. */
export const MAX_ROAD_SLOPE = 0.8;

export interface Building {
  id: number;
  i: number;
  j: number;
  zone: 1 | 2 | 3;
  level: 1 | 2 | 3;
  /** Yola bakan yön (DIRS indeksi). */
  facing: number;
  /** Görsel çeşitlilik için. */
  variant: number;
  bornTick: number;
}

/** Araç: bir kare merkezinden komşu kare merkezine ilerler. */
export interface Car {
  id: number;
  from: number;
  to: number;
  /** 0..1 arası ilerleme. */
  t: number;
  /** Kare / saniye. */
  speed: number;
  color: number;
}

export interface Demand {
  r: number;
  c: number;
  i: number;
}

/**
 * Şehrin tüm durumu. Grafik bilmez; görüntü katmanı yalnızca okur.
 * Değişiklikler komut fonksiyonlarıyla (placeRoads, zoneTiles, bulldoze) yapılır.
 */
export class World {
  readonly terrain: Terrain;
  readonly size: number;
  readonly roads: Uint8Array;
  readonly zones: Uint8Array;
  readonly buildings = new Map<number, Building>();
  cars: Car[] = [];
  tick = 0;
  population = 0;
  jobs = 0;
  demand: Demand = { r: 0.5, c: 0, i: 0 };
  /** Görüntü katmanı neyin yeniden çizileceğini bu sayaçlardan anlar. */
  readonly version = { roads: 0, zones: 0, buildings: 0, trees: 0 };
  maxCars: number = BUYUME.azamiArac;

  private rng: Rng;
  private nextId = 1;
  private zoned: number[] = [];
  private zonedDirty = true;
  private roadCount = 0;

  constructor(readonly seed: number, size = 64) {
    this.terrain = generateTerrain(seed, size);
    this.size = size;
    this.roads = new Uint8Array(size * size);
    this.zones = new Uint8Array(size * size);
    this.rng = new Rng(seed ^ 0x9e3779b9);
  }

  idx(i: number, j: number): number {
    return j * this.size + i;
  }

  inBounds(i: number, j: number): boolean {
    return i >= 0 && j >= 0 && i < this.size && j < this.size;
  }

  isRoad(i: number, j: number): boolean {
    return this.inBounds(i, j) && this.roads[this.idx(i, j)] === 1;
  }

  buildingAt(i: number, j: number): Building | undefined {
    return this.buildings.get(this.idx(i, j));
  }

  /** Yol bağlantı maskesi: bit 0..3 = DIRS yönlerinde yol var mı. */
  roadMask(i: number, j: number): number {
    let m = 0;
    DIRS.forEach(([di, dj], d) => { if (this.isRoad(i + di, j + dj)) m |= 1 << d; });
    return m;
  }

  // ---------- Komutlar ----------

  canRoad(i: number, j: number): boolean {
    if (!this.inBounds(i, j) || this.isRoad(i, j) || this.buildingAt(i, j)) return false;
    const type = tileAt(this.terrain, i, j);
    if (type === Tile.Rock || type === Tile.Snow) return false;
    return type === Tile.Water || tileSlope(this.terrain, i, j) <= MAX_ROAD_SLOPE;
  }

  /** Yol yap. Su üzerinde köprü olur, ormanda ağaçlar kesilir. Yapılan kare sayısını döner. */
  placeRoads(tiles: [number, number][]): number {
    let n = 0;
    for (const [i, j] of tiles) {
      if (!this.canRoad(i, j)) continue;
      const k = this.idx(i, j);
      this.roads[k] = 1;
      if (this.zones[k]) { this.zones[k] = Zone.None; this.zonedDirty = true; this.version.zones++; }
      if (clearTrees(this.terrain, i, j)) this.version.trees++;
      this.roadCount++;
      n++;
    }
    if (n) this.version.roads++;
    return n;
  }

  canZone(i: number, j: number, zone: ZoneType): boolean {
    if (!isBuildable(this.terrain, i, j) || this.isRoad(i, j)) return false;
    return this.zones[this.idx(i, j)] !== zone;
  }

  /** Bölge boya. Başka bölgeye ait bina varsa kaldırılır. */
  zoneTiles(tiles: [number, number][], zone: ZoneType): number {
    let n = 0;
    for (const [i, j] of tiles) {
      if (!this.canZone(i, j, zone)) continue;
      const k = this.idx(i, j);
      this.zones[k] = zone;
      if (this.buildings.delete(k)) this.version.buildings++;
      n++;
    }
    if (n) { this.zonedDirty = true; this.version.zones++; }
    return n;
  }

  canBulldoze(i: number, j: number): boolean {
    if (!this.inBounds(i, j)) return false;
    const k = this.idx(i, j);
    return this.roads[k] === 1 || this.zones[k] !== 0 || this.buildings.has(k);
  }

  /** Yık: yol, bina ve bölgeyi kaldırır. */
  bulldoze(tiles: [number, number][]): number {
    let n = 0;
    for (const [i, j] of tiles) {
      if (!this.canBulldoze(i, j)) continue;
      const k = this.idx(i, j);
      if (this.roads[k]) { this.roads[k] = 0; this.roadCount--; this.version.roads++; }
      if (this.zones[k]) { this.zones[k] = 0; this.zonedDirty = true; this.version.zones++; }
      if (this.buildings.delete(k)) this.version.buildings++;
      n++;
    }
    if (n) this.cars = this.cars.filter((c) => this.roads[c.from] && this.roads[c.to]);
    return n;
  }

  // ---------- Simülasyon ----------

  step(): void {
    this.tick++;
    if (this.tick % BUYUME.aralikTik === 0) this.grow();
    this.moveCars(1 / TICKS_PER_SECOND);
  }

  /** En yakın yolun yönü (ROAD_REACH kare içinde, düz hatta); yol yoksa -1. */
  roadFacing(i: number, j: number): number {
    for (let r = 1; r <= ROAD_REACH; r++)
      for (let d = 0; d < 4; d++) if (this.isRoad(i + DIRS[d][0] * r, j + DIRS[d][1] * r)) return d;
    return -1;
  }

  private updateStats(): void {
    let pop = 0, jobsC = 0, jobsI = 0;
    for (const b of this.buildings.values()) {
      const cap = BINALAR[b.zone][b.level - 1].kapasite;
      if (b.zone === Zone.Residential) pop += cap;
      else if (b.zone === Zone.Commercial) jobsC += cap;
      else jobsI += cap;
    }
    this.population = pop;
    this.jobs = jobsC + jobsI;
    // Talep: -1 (fazla) .. 1 (çok isteniyor). Konut işe, iş yerleri nüfusa bağlı.
    this.demand = {
      r: clamp((this.jobs + 40 - pop) / 80, -1, 1),
      c: clamp((pop * 0.35 - jobsC + 8) / 40, -1, 1),
      i: clamp((pop * 0.45 - jobsI + 12) / 40, -1, 1),
    };
  }

  private demandFor(zone: number): number {
    return zone === Zone.Residential ? this.demand.r : zone === Zone.Commercial ? this.demand.c : this.demand.i;
  }

  /** Bölgelerde binaların belirmesi ve büyümesi. */
  private grow(): void {
    if (this.zonedDirty) {
      this.zoned = [];
      this.zones.forEach((z, k) => { if (z) this.zoned.push(k); });
      this.zonedDirty = false;
    }
    this.updateStats();
    if (!this.zoned.length) return;
    const tries = 1 + Math.floor(this.zoned.length / 30);
    for (let n = 0; n < tries; n++) {
      const k = this.zoned[Math.floor(this.rng.next() * this.zoned.length)];
      const i = k % this.size, j = Math.floor(k / this.size);
      const zone = this.zones[k] as 1 | 2 | 3;
      const demand = this.demandFor(zone);
      const b = this.buildings.get(k);
      if (!b) {
        const facing = this.roadFacing(i, j);
        if (facing < 0 || demand <= 0) continue;
        if (!this.rng.chance(0.3 + demand * 0.5)) continue;
        if (clearTrees(this.terrain, i, j)) this.version.trees++;
        this.buildings.set(k, { id: this.nextId++, i, j, zone, level: 1, facing, variant: this.rng.int(0, 7), bornTick: this.tick });
        this.version.buildings++;
      } else if (b.level < 3 && demand > 0.3 && this.tick - b.bornTick > BUYUME.seviyeIcinYas) {
        if (!this.rng.chance(0.08 * demand)) continue;
        b.level = (b.level + 1) as 2 | 3;
        b.bornTick = this.tick;
        this.version.buildings++;
      }
    }
  }

  private roadNeighbors(k: number): number[] {
    const i = k % this.size, j = Math.floor(k / this.size);
    const out: number[] = [];
    for (const [di, dj] of DIRS) if (this.isRoad(i + di, j + dj)) out.push(this.idx(i + di, j + dj));
    return out;
  }

  /** Basit araçlar: yol ağında rastgele dolaşır. (Aşama 2'de gerçek rotalar ve trafik gelecek.) */
  private moveCars(dt: number): void {
    const target = Math.min(this.maxCars, Math.floor(this.roadCount * 0.35), 3 + Math.floor(this.population * 0.2));
    if (this.cars.length < target && this.roadCount > 1 && this.tick % 3 === 0) {
      const k = this.randomRoadTile();
      const next = k >= 0 ? this.roadNeighbors(k) : [];
      if (next.length) {
        this.cars.push({ id: this.nextId++, from: k, to: next[Math.floor(this.rng.next() * next.length)], t: 0, speed: this.rng.range(1.2, 1.8), color: this.rng.int(0, 7) });
      }
    } else if (this.cars.length > target) {
      this.cars.pop();
    }
    for (const c of this.cars) {
      c.t += c.speed * dt;
      while (c.t >= 1) {
        c.t -= 1;
        const opts = this.roadNeighbors(c.to);
        const forward = opts.filter((o) => o !== c.from);
        const pick = forward.length ? forward : opts;
        const prev = c.to;
        c.to = pick.length ? pick[Math.floor(this.rng.next() * pick.length)] : c.from;
        c.from = prev;
      }
    }
  }

  private randomRoadTile(): number {
    if (!this.roadCount) return -1;
    for (let n = 0; n < 50; n++) {
      const k = Math.floor(this.rng.next() * this.roads.length);
      if (this.roads[k]) return k;
    }
    return this.roads.indexOf(1);
  }
}
