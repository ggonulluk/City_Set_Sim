import { describe, expect, it } from 'vitest';
import { generateTerrain, isBuildable, Tile } from '../src/sim/terrain';
import { Rng } from '../src/sim/rng';
import { HARITA_TURLERI } from '../src/data/haritalar';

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

  // Her harita türü kendi karakterini taşımalı ama hepsinde şehir kurulabilmeli.
  const LIMITS = { vadi: [0.6, 0.03], ova: [0.75, 0.0], ada: [0.28, 0.03], dag: [0.5, 0.1], istanbul: [0.25, 0.0], izmir: [0.4, 0.0], ankara: [0.6, 0.0] } as const;
  it.each(HARITA_TURLERI.flatMap((m) => [1, 42, 2024, 31337].map((seed) => [m, seed] as const)))('%s haritası (tohum %i) oynanabilir', (type, seed) => {
    const t = generateTerrain(seed, 64, type);
    const n = t.tiles.length;
    const count = (v: number) => t.tiles.filter((x) => x === v).length / n;
    let buildable = 0;
    for (let j = 0; j < t.size; j++) for (let i = 0; i < t.size; i++) if (isBuildable(t, i, j)) buildable++;
    const [minBuild, minRock] = LIMITS[type as keyof typeof LIMITS];
    expect(buildable / n).toBeGreaterThan(minBuild);
    expect(count(Tile.Rock) + count(Tile.Snow)).toBeGreaterThanOrEqual(minRock);
    expect(count(Tile.Water)).toBeGreaterThan(type === 'ada' ? 0.35 : 0.02);
    // Ada: kenarlar su
    if (type === 'ada') expect([0, 63, 64 * 63, 64 * 64 - 1].every((k) => t.tiles[k] === Tile.Water)).toBe(true);
  });
});
