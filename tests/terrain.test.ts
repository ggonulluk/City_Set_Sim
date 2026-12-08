import { describe, expect, it } from 'vitest';
import { generateTerrain, isBuildable, Tile } from '../src/sim/terrain';
import { Rng } from '../src/sim/rng';

describe('tohumlu rastgelelik', () => {
  it('aynı tohum aynı diziyi verir', () => {
    const a = new Rng(5), b = new Rng(5);
    for (let k = 0; k < 100; k++) expect(a.next()).toBe(b.next());
  });
});

describe('arazi üretimi', () => {
  it('aynı tohum aynı haritayı verir', () => {
    const a = generateTerrain(123), b = generateTerrain(123);
    expect(a.heights).toEqual(b.heights);
    expect(a.tiles).toEqual(b.tiles);
    expect(a.trees.length).toBe(b.trees.length);
  });

  it('farklı tohumlar farklı haritalar verir', () => {
    expect(generateTerrain(1).heights).not.toEqual(generateTerrain(2).heights);
  });

  it.each([1, 7, 42, 99, 777, 2024, 31337, 500000])('harita %i oynanabilir', (seed) => {
    const t = generateTerrain(seed);
    const n = t.tiles.length;
    const count = (type: number) => t.tiles.filter((v) => v === type).length / n;
    let buildable = 0;
    for (let j = 0; j < t.size; j++) for (let i = 0; i < t.size; i++) if (isBuildable(t, i, j)) buildable++;

    expect(count(Tile.Water)).toBeGreaterThan(0.03); // göl + nehir
    expect(count(Tile.Forest)).toBeGreaterThan(0.05);
    expect(count(Tile.Rock) + count(Tile.Snow)).toBeGreaterThan(0.03); // dağ
    expect(buildable / n).toBeGreaterThan(0.5); // şehir kurmaya yer kalmalı
    expect(t.trees.length).toBeGreaterThan(300);
  });
});
