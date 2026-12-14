import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { generateTerrain, isBuildable, Tile } from '../src/sim/terrain';
import { HARITA_BOYU, HARITA_TURLERI, BUYUK_TRAFIK } from '../src/data/haritalar';

/** Büyük harita (128 × 128): her tür oynanabilir, kayıt boyu korur, trafik sınırı büyür. */
describe('büyük harita', () => {
  const N = HARITA_BOYU.buyuk;

  it.each(HARITA_TURLERI)('%s büyük haritası oynanabilir', (type) => {
    const t = generateTerrain(42, N, type);
    expect(t.size).toBe(N);
    let b = 0, w = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (isBuildable(t, i, j)) b++; if (t.tiles[j * N + i] === Tile.Water) w++; }
    expect(b / (N * N)).toBeGreaterThan(type === 'ada' || type === 'istanbul' ? 0.2 : 0.45);
    expect(w).toBeGreaterThan(0);
  });

  it('kayıttan aynı boyda döner; trafik sınırı büyük', () => {
    const w = new World(7, N, { map: 'istanbul' });
    expect(w.traffic.maxCars).toBe(BUYUK_TRAFIK.arac);
    const back = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(back.size).toBe(N);
    expect(back.terrain.tiles).toEqual(w.terrain.tiles);
    expect(back.traffic.maxCars).toBe(BUYUK_TRAFIK.arac);
    expect(new World(7, HARITA_BOYU.normal).traffic.maxCars).toBe(300);
  });

  it('İstanbul büyük haritada Boğaz daha ayrıntılı: iki deniz bağlı, kıtalar ayrı', () => {
    const t = generateTerrain(42, N, 'istanbul');
    const su = (i: number, j: number) => t.tiles[j * N + i] === Tile.Water;
    const seen = new Set([2 * N + 120]), q = [[120, 2]];
    while (q.length) {
      const [i, j] = q.pop()!;
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
        if (a < 0 || b < 0 || a >= N || b >= N || seen.has(b * N + a) || !su(a, b)) continue;
        seen.add(b * N + a); q.push([a, b]);
      }
    }
    expect(seen.has((N - 1) * N + 20)).toBe(true); // Karadeniz → Marmara
  });
});
