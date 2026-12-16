import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { RoadType, YOLLAR } from '../src/data/yollar';

/** Not 103, 3. parça: otoyol en hızlı yol; yanına bina bağlanmaz, yaya geçemez. */
describe('otoyol (Not 103)', () => {
  const row = (j: number, i0: number, i1: number): [number, number][] => Array.from({ length: i1 - i0 + 1 }, (_, k) => [i0 + k, j]);

  it('en hızlı yol türü', () => {
    for (const t of [1, 2, 3]) expect(YOLLAR[RoadType.Otoyol].hiz).toBeGreaterThan(YOLLAR[t].hiz);
  });

  it('yanındaki bölge otoyola bağlanmaz, bulvara bağlanır', () => {
    const w = new World(3, 40, { flat: true });
    w.placeRoads(row(20, 0, 39), RoadType.Otoyol);
    expect(w.roadFacing(10, 21)).toBe(-1);
    expect(w.binaYolu(10, 20)).toBe(false);
    w.placeRoads(row(20, 0, 39), RoadType.Bulvar);
    expect(w.roadFacing(10, 21)).toBeGreaterThanOrEqual(0);
  });

  it('yaya otoyolu hiç geçemez, kavşakta bile', () => {
    const w = new World(5, 40, { flat: true });
    w.placeRoads(row(20, 0, 39), RoadType.Otoyol);
    // Kuzeyden ve güneyden gelen sokaklar otoyola kavşakla bağlanır
    w.placeRoads(Array.from({ length: 40 }, (_, j) => [16, j] as [number, number]).filter(([, j]) => j !== 20), RoadType.Sokak);
    const tr = w.traffic as unknown as { walkPath(a: object, f: number, b: object, t: number): number[] | null };
    const a = { i: 16, j: 14, w: 1, d: 1 }, b = { i: 16, j: 26, w: 1, d: 1 };
    const p = tr.walkPath(a, w.idx(15, 14), b, w.idx(15, 26));
    expect(p).toBeNull();
  });

  it('araç otoyolu tercih eder (daha hızlı)', () => {
    const w = new World(7, 40, { flat: true });
    // İki paralel yol: üstte sokak, altta otoyol; uçlarda bağlantı
    w.placeRoads(row(10, 2, 37), RoadType.Sokak);
    w.placeRoads(row(14, 2, 37), RoadType.Otoyol);
    for (const i of [2, 37]) w.placeRoads([[i, 11], [i, 12], [i, 13]], RoadType.Sokak);
    const tr = w.traffic as unknown as { route(a: number, b: number): number[] | null };
    const p = tr.route(w.idx(2, 10), w.idx(37, 10));
    expect(p).not.toBeNull();
    expect(p!.some((k) => w.roads[k] === RoadType.Otoyol)).toBe(true);
  });
});
