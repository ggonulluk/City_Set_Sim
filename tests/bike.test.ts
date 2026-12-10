import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';

const row = (j: number, i0: number, i1: number) => Array.from({ length: i1 - i0 + 1 }, (_, k) => [i0 + k, j] as [number, number]);

describe('bisiklet yolu (Not 41)', () => {
  it('yolda ve patikada olur, boş arazide olmaz; yıkınca önce şerit gider', () => {
    const w = new World(4, 40, { flat: true });
    w.placeRoads(row(10, 5, 20), 2);
    w.placePaths(row(14, 5, 10));
    expect(w.canBike(8, 10)).toBe(true);
    expect(w.canBike(8, 14)).toBe(true);
    expect(w.canBike(8, 20)).toBe(false);
    expect(w.placeBikes([...row(10, 5, 12), ...row(14, 5, 10), [8, 20]])).toBe(14);
    expect(w.topLayer(8, 10)).toBe('bisiklet');
    w.bulldozeTop([[8, 10]]);
    expect(w.bikes[w.idx(8, 10)]).toBe(0);
    expect(w.isRoad(8, 10)).toBe(true);
    w.bulldoze([[6, 14]]);
    expect(w.bikes[w.idx(6, 14)]).toBe(0);
    expect(World.fromSave(w.toSave()).bikes[w.idx(9, 10)]).toBe(1);
  });

  it('evlerin yanından geçen bisiklet yolu araba yolculuğunu azaltır', () => {
    const w = buildDemoCity();
    w.bikes.fill(0); w.version.paths++;
    w.step();
    expect(w.traffic.bikeShare).toBe(0);
    // Evlerin yanındaki bütün yollara bisiklet şeridi
    const tiles: [number, number][] = [];
    for (const b of w.buildings.values()) if (b.zone === Zone.Residential)
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (w.canBike(b.i + di, b.j + dj)) tiles.push([b.i + di, b.j + dj]);
    w.mode = 'serbest';
    expect(w.placeBikes(tiles)).toBeGreaterThan(20);
    w.step();
    expect(w.traffic.bikeShare).toBeGreaterThan(0.05);
  });
});
