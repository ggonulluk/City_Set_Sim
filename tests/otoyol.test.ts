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

describe('ücret gişesi (Not 103)', () => {
  const row = (j: number, i0: number, i1: number): [number, number][] => Array.from({ length: i1 - i0 + 1 }, (_, k) => [i0 + k, j]);

  it('yalnızca otoyolun düz karesine konur', () => {
    const w = new World(3, 40, { flat: true });
    w.placeRoads(row(20, 0, 39), RoadType.Bulvar);
    expect(w.canGise(10, 20)).toBe(false);
    w.placeRoads(row(20, 0, 39), RoadType.Otoyol);
    expect(w.canGise(10, 20)).toBe(true);
    w.placeRoads([[10, 21], [10, 22]], RoadType.Sokak); // kavşak olur
    expect(w.canGise(10, 20)).toBe(false);
    expect(w.placeGise([[12, 20]])).toBe(1);
    expect(w.canGise(12, 20)).toBe(false); // zaten var
  });

  it('konamayınca nedeni bellidir (SORULAR 202)', () => {
    const w = new World(3, 40, { flat: true });
    w.placeRoads(row(10, 0, 39), RoadType.Bulvar);
    w.placeRoads(row(20, 0, 39), RoadType.Otoyol);
    expect(w.giseRed(5, 5)).toBe('otoyol');
    expect(w.giseRed(5, 10)).toBe('otoyol');
    expect(w.giseRed(5, 20)).toBeNull();
    w.placeGise([[5, 20]]);
    expect(w.giseRed(5, 20)).toBe('var');
    w.placeRoads([[10, 21], [10, 22]], RoadType.Sokak);
    expect(w.giseRed(10, 20)).toBe('duz');
    w.placeRoads(row(30, 0, 39), RoadType.Otoyol);
    w.placeRoads(row(31, 0, 39), RoadType.Otoyol);
    expect(w.giseRed(12, 30)).toBe('yanYana');
    expect(w.giseRed(12, 31)).toBe('yanYana');
  });

  it('yol türü değişince ya da yıkılınca gişe kalkar; kayıtta kalır', () => {
    const w = new World(3, 40, { flat: true });
    w.placeRoads(row(20, 0, 39), RoadType.Otoyol);
    w.placeGise([[12, 20], [20, 20]]);
    w.giseAyarla(2);
    const w2 = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(w2.gise[w2.idx(12, 20)]).toBe(1);
    expect(w2.giseKademe).toBe(2);
    w.placeRoads([[12, 20]], RoadType.Bulvar);
    expect(w.gise[w.idx(12, 20)]).toBe(0);
    expect(w.topLayer(20, 20)).toBe('gise');
  });

  it('geçen araç ücret öder (bütçeli), görev aracı ödemez', () => {
    const w = new World(3, 40, { flat: true, mode: 'simulasyon' } as never);
    w.mode = 'simulasyon';
    const once = w.money;
    w.giseAyarla(1);
    w.giseGecti();
    expect(w.money - once).toBe(5);
    expect(w.giseHaber).toBe(true);
  });

  it('pahalı gişe aracı bedava yola iter, ucuz gişede otoyolu kullanır', () => {
    const w = new World(7, 40, { flat: true });
    w.placeRoads(row(10, 2, 37), RoadType.Cadde);
    w.placeRoads(row(14, 2, 37), RoadType.Otoyol);
    for (const i of [2, 37]) w.placeRoads([[i, 11], [i, 12], [i, 13]], RoadType.Sokak);
    w.placeGise([[20, 14]]);
    const tr = w.traffic as unknown as { route(a: number, b: number): number[] | null };
    const otoyolda = () => tr.route(w.idx(2, 12), w.idx(37, 12))!.some((k) => w.roads[k] === RoadType.Otoyol);
    w.giseAyarla(0);
    expect(otoyolda()).toBe(true);
    w.giseAyarla(2);
    expect(otoyolda()).toBe(false);
  });
});
