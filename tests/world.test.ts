import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { isBuildable, Tile, tileAt } from '../src/sim/terrain';

/** Kurulabilir, düz bir yatay şerit bul: 3 satır × uzunluk. */
function findStrip(w: World, len = 12): { i: number; j: number } {
  for (let j = 2; j < w.size - 4; j++) {
    for (let i = 2; i < w.size - len - 2; i++) {
      let ok = true;
      for (let k = 0; k < len && ok; k++) for (let r = 0; r < 3 && ok; r++) ok = isBuildable(w.terrain, i + k, j + r);
      if (ok) return { i, j };
    }
  }
  throw new Error('şerit bulunamadı');
}

const row = (i: number, j: number, len: number): [number, number][] => Array.from({ length: len }, (_, k) => [i + k, j]);

function buildTown(seed: number) {
  const w = new World(seed);
  const { i, j } = findStrip(w);
  w.placeRoads(row(i, j + 1, 12));
  w.zoneTiles(row(i, j, 12), Zone.Residential);
  w.zoneTiles(row(i, j + 2, 6), Zone.Commercial);
  w.zoneTiles(row(i + 6, j + 2, 6), Zone.Industrial);
  return w;
}

describe('yollar', () => {
  it('kayalığa ve kara yol yapılamaz, suya köprü yapılabilir', () => {
    const w = new World(42);
    const t = w.terrain;
    let rock = -1, water = -1;
    t.tiles.forEach((v, k) => { if (v === Tile.Rock && rock < 0) rock = k; if (v === Tile.Water && water < 0) water = k; });
    expect(w.canRoad(rock % w.size, Math.floor(rock / w.size))).toBe(false);
    expect(w.canRoad(water % w.size, Math.floor(water / w.size))).toBe(true);
  });

  it('yol ormanı keser ve bölgeyi kaldırır', () => {
    const w = new World(42);
    let forest = -1;
    w.terrain.tiles.forEach((v, k) => { if (v === Tile.Forest && forest < 0 && isBuildable(w.terrain, k % w.size, Math.floor(k / w.size))) forest = k; });
    const i = forest % w.size, j = Math.floor(forest / w.size);
    const trees = w.terrain.trees.length;
    expect(w.placeRoads([[i, j]])).toBe(1);
    expect(w.terrain.trees.length).toBeLessThan(trees);
    expect(tileAt(w.terrain, i, j)).toBe(Tile.Grass);
    expect(w.placeRoads([[i, j]])).toBe(0); // zaten yol
  });
});

describe('büyüme', () => {
  it('yola bitişik bölgelerde binalar belirir ve nüfus oluşur', () => {
    const w = buildTown(42);
    for (let k = 0; k < 600; k++) w.step();
    expect(w.buildings.size).toBeGreaterThan(10);
    expect(w.population).toBeGreaterThan(0);
    for (const b of w.buildings.values()) expect(w.roadFacing(b.i, b.j)).toBeGreaterThanOrEqual(0);
  });

  it('yolu olmayan bölgede bina olmaz', () => {
    const w = new World(42);
    const { i, j } = findStrip(w);
    w.zoneTiles(row(i, j, 10), Zone.Residential);
    for (let k = 0; k < 300; k++) w.step();
    expect(w.buildings.size).toBe(0);
  });

  it('aynı tohum ve aynı komutlar aynı şehri verir', () => {
    const a = buildTown(7), b = buildTown(7);
    for (let k = 0; k < 500; k++) { a.step(); b.step(); }
    expect([...a.buildings.values()]).toEqual([...b.buildings.values()]);
    expect(a.traffic.cars).toEqual(b.traffic.cars);
  });

  it('yıkım yolu, binayı ve bölgeyi kaldırır; araçlar yolda kalır', () => {
    const w = buildTown(42);
    for (let k = 0; k < 400; k++) w.step();
    const b = [...w.buildings.values()][0];
    w.bulldoze([[b.i, b.j]]);
    expect(w.buildingAt(b.i, b.j)).toBeUndefined();
    expect(w.zones[w.idx(b.i, b.j)]).toBe(0);
    for (const c of w.traffic.cars) for (const k of c.path.slice(c.k)) expect(w.roads[k]).toBeGreaterThan(0);
  });
});
