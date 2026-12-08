import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { isBuildable } from '../src/sim/terrain';

/** Bir kasaba kur ve büyüt. */
function town(seed: number, map: 'vadi' | 'ova' = 'vadi') {
  const w = new World(seed, 64, { map });
  let at = { i: 0, j: 0 };
  outer: for (let j = 4; j < 56; j++) for (let i = 4; i < 46; i++) {
    let ok = true;
    for (let k = 0; k < 14 && ok; k++) for (let r = 0; r < 3 && ok; r++) ok = isBuildable(w.terrain, i + k, j + r);
    if (ok) { at = { i, j }; break outer; }
  }
  const row = (j: number, from: number, n: number) => Array.from({ length: n }, (_, k) => [at.i + from + k, at.j + j] as [number, number]);
  w.placeRoads(row(1, 0, 14), 2);
  w.zoneTiles(row(0, 0, 14), Zone.Residential);
  w.zoneTiles(row(2, 0, 7), Zone.Commercial);
  w.zoneTiles(row(2, 7, 7), Zone.Industrial);
  for (let k = 0; k < 1500; k++) w.step();
  return w;
}

describe('kayıt', () => {
  it('kaydedilip yüklenen şehir aynıdır', () => {
    const a = town(42);
    expect(a.buildings.size).toBeGreaterThan(5);
    const b = World.fromSave(JSON.parse(JSON.stringify(a.toSave())));
    expect(b.map).toBe(a.map);
    expect(b.tick).toBe(a.tick);
    expect(b.terrain.heights).toEqual(a.terrain.heights);
    expect(b.terrain.tiles).toEqual(a.terrain.tiles);
    expect(b.terrain.trees.length).toBe(a.terrain.trees.length);
    expect(b.roads).toEqual(a.roads);
    expect(b.zones).toEqual(a.zones);
    expect([...b.buildings.values()]).toEqual([...a.buildings.values()]);
    expect(b.population).toBe(a.population);
  });

  it('yüklenen şehir büyümeye devam eder', () => {
    const a = town(7, 'ova');
    const b = World.fromSave(a.toSave());
    for (let k = 0; k < 1500; k++) b.step();
    expect(b.tick).toBe(a.tick + 1500);
    expect(b.traffic.tripsDone).toBeGreaterThan(0);
    // aynı rastgele diziden devam ettiği için bina büyümesi de sürer
    expect([...b.buildings.values()].some((x) => x.level > 1) || b.buildings.size > a.buildings.size).toBe(true);
  });

  it('kayıt küçüktür', () => {
    const size = JSON.stringify(town(42).toSave()).length;
    expect(size).toBeLessThan(80_000);
  });

  it('desteklenmeyen sürüm reddedilir', () => {
    const d = { ...new World(1).toSave(), v: 999 };
    expect(() => World.fromSave(d)).toThrow();
  });
});
