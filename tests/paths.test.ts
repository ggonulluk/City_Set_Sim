import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';
import { Tile, tileAt } from '../src/sim/terrain';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

describe('patika (yaya yolu)', () => {
  it('arabalar patikadan geçemez', () => {
    const w = new World(1, 64, { flat: true });
    w.placeRoads(row(10, 20, 5));
    w.placePaths(row(15, 20, 3));
    w.placeRoads(row(18, 20, 5));
    expect(w.traffic.route(w.idx(10, 20), w.idx(22, 20))).toBeNull();
    expect(w.canRoad(16, 20)).toBe(false); // patikanın üstüne yol yapılmaz (önce yık)
  });

  it('patikaya bakan evde bina çıkar, arabası yoksa yürür', () => {
    const w = new World(2, 64, { flat: true });
    w.placeRoads(row(10, 20, 10)); // iş yerleri için yol
    w.zoneTiles(row(10, 21, 10), Zone.Commercial);
    w.placePaths(row(10, 30, 10));
    w.zoneTiles(row(10, 31, 10), Zone.Residential); // yoldan 11 kare uzak, yalnızca patikaya bakıyor
    for (let k = 0; k < 2000; k++) w.step();
    const homes = [...w.buildings.values()].filter((b) => b.zone === Zone.Residential);
    expect(homes.length).toBeGreaterThan(0);
    expect(w.roadAccess(homes[0])).toBe(-1);
    expect(w.walkAccess(homes[0])).toBe(w.idx(homes[0].i, 30));
  });

  it('yık patikayı kaldırır', () => {
    const w = new World(1, 64, { flat: true });
    w.placePaths(row(5, 5, 4));
    expect(w.bulldoze(row(5, 5, 4))).toBe(4);
    expect(w.isPath(6, 5)).toBe(false);
  });
});

describe('çok kareli bina', () => {
  it('tüm kareleri dolu sayılır ve tek karesine dokununca yıkılır', () => {
    const w = new World(1, 64, { flat: true });
    w.buildings.set(w.idx(10, 10), { id: 99, i: 10, j: 10, zone: 2, level: 1, facing: 0, variant: 0, bornTick: 0, w: 2, d: 3 });
    w.version.buildings++;
    expect(w.buildingAt(11, 12)?.id).toBe(99);
    expect(w.buildingAt(12, 12)).toBeUndefined();
    expect(w.canRoad(11, 11)).toBe(false);
    w.bulldoze([[11, 12]]);
    expect(w.buildingAt(10, 10)).toBeUndefined();
  });
});

describe('kayıt v2', () => {
  it('patikalar ve bina boyutu kaydedilir; v1 kayıt hâlâ açılır', () => {
    const w = new World(3, 64, { flat: true });
    w.placePaths(row(4, 4, 6));
    w.buildings.set(w.idx(20, 20), { id: 5, i: 20, j: 20, zone: 2, level: 1, facing: 0, variant: 0, bornTick: 0, w: 2, d: 2 });
    w.version.buildings++;
    const d = JSON.parse(JSON.stringify(w.toSave()));
    const b = World.fromSave(d);
    expect(b.paths).toEqual(w.paths);
    expect(b.buildingAt(21, 21)?.id).toBe(5);
    const v1 = { ...d, v: 1, buildings: d.buildings.map((x: number[]) => x.slice(0, 8)) };
    delete v1.paths;
    const c = World.fromSave(v1);
    expect(c.isPath(5, 4)).toBe(false);
    expect(c.buildingAt(20, 20)?.id).toBe(5);
  });
});

it('hazır şehirde patika ve yaya köprüsü var', () => {
  const w = buildDemoCity();
  let paths = 0, bridges = 0;
  w.paths.forEach((p, k) => { if (p) { paths++; if (tileAt(w.terrain, k % 64, Math.floor(k / 64)) === Tile.Water) bridges++; } });
  expect(paths).toBeGreaterThan(20);
  expect(bridges).toBeGreaterThan(0);
  // Yayalar patikayı kullanıyor
  let onPath = 0;
  for (let k = 0; k < 600; k++) { w.step(); for (const p of w.traffic.walkers) if (w.paths[p.cur]) onPath++; }
  expect(onPath).toBeGreaterThan(0);
});
