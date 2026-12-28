import { describe, expect, it } from 'vitest';
import { KORDON } from '../src/data/kordon';
import { EKONOMI } from '../src/data/ekonomi';
import { buildDemoCity } from '../src/sim/demo';
import { kordonPlani } from '../src/sim/kordon';
import { sahilPlani } from '../src/sim/sahilYolu';
import { Tile } from '../src/sim/terrain';
import { GeriAl } from '../src/sim/undo';
import { World } from '../src/sim/world';

type U = [number, number];
const ij = (w: World, k: number): U => [k % w.size, Math.floor(k / w.size)];
/** Haritadaki kıyıdan, kordonun da izleyebildiği uç çiftleri. */
function ciftler(w: World): [U, U][] {
  const N = w.size, l: number[] = [], o: [U, U][] = [];
  for (let k = 0; k < N * N; k++) if (w.terrain.tiles[k] !== Tile.Water && w.nearWater(...ij(w, k))) l.push(k);
  for (let q = 0; q < 25; q++) {
    const a = l[(q * 977) % l.length], b = l.find((m) => { const d = Math.hypot((m % N) - (a % N), Math.floor(m / N) - Math.floor(a / N)); return d > 14 && d < 17; });
    if (b !== undefined && !kordonPlani(w, ij(w, a), ij(w, b), true).neden) o.push([ij(w, a), ij(w, b)]);
  }
  return o;
}

describe('sahil yolu (SORULAR 267, 3. adım)', () => {
  it.each(['istanbul', 'ada', 'ova', 'vadi'] as const)('%s: hat kesintisiz, az döner, kıyıya yapışmaz, köprüleri kısa ve düz', (map) => {
    const w = new World(42, 64, { map }), N = w.size, c = ciftler(w);
    let kare = 0, donus = 0, kiyida = 0, bulunan = 0;
    for (const [a, b] of c) {
      const p = sahilPlani(w, a, b);
      if (p.neden) continue;
      bulunan++; kare += p.hat.length;
      let kopru = 0;
      for (let n = 0; n < p.hat.length; n++) {
        const k = p.hat[n], su = w.terrain.tiles[k] === Tile.Water;
        kopru = su ? kopru + 1 : 0;
        expect(kopru).toBeLessThanOrEqual(KORDON.sahil.kopru);
        if (!su && w.nearWater(...ij(w, k))) kiyida++;
        if (n) { const [x, y] = ij(w, k), [u, v] = ij(w, p.hat[n - 1]); expect(Math.abs(x - u) + Math.abs(y - v)).toBe(1); }
        if (n > 1 && k - p.hat[n - 1] !== p.hat[n - 1] - p.hat[n - 2]) { donus++; expect(w.terrain.tiles[p.hat[n - 1]]).not.toBe(Tile.Water); }
      }
    }
    expect(N).toBe(64);
    expect(bulunan / c.length).toBeGreaterThan(0.6); // vadide yamaç kıyıya dayanır
    expect(donus / kare).toBeLessThan(0.16);
    expect(kiyida / kare).toBeLessThan(0.4);
  });

  it('var olana dokunmaz: bina, bölge, süs, zemin, patika ve ray yerinde kalır; tek geri al', () => {
    let w = buildDemoCity();
    const p = sahilPlani(w, [25, 24], [39, 28]);
    expect(p.neden).toBeUndefined();
    expect(p.yeni.length).toBeGreaterThan(4);
    for (const k of p.yeni) expect([w.zones[k], w.ground[k], w.decor[k], w.paths[k], w.rails[k], w.roads[k], !!w.buildingAt(...ij(w, k))]).toEqual([0, 0, 0, 0, 0, 0, false]);
    const once = [...w.roads], g = new GeriAl();
    g.before(w);
    expect(w.placeRoads(p.yeni.map((k) => ij(w, k)), KORDON.sahil.yol)).toBe(p.yeni.length);
    g.commit(w);
    for (let k = 0; k < once.length; k++) expect(w.roads[k]).toBe(p.yeni.includes(k) ? KORDON.sahil.yol : once[k]);
    w = g.undo(w) ?? w;
    expect([...w.roads]).toEqual(once);
  });

  it('kordondan sonra çizilen yol kordonu bozmaz, yoldan sonra kordon da kurulur', () => {
    const w = new World(42, 64, { map: 'istanbul' });
    const [a, b] = ciftler(w).find(([x, y]) => !sahilPlani(w, x, y).neden && kordonPlani(w, x, y, true).tas.length > 12)!;
    const yol = sahilPlani(w, a, b);
    w.placeRoads(yol.yeni.map((k) => ij(w, k)), KORDON.sahil.yol);
    const p = kordonPlani(w, a, b, true);
    expect(p.tas.length).toBeGreaterThan(6);
    w.placeKordon(a, b, true);
    const tas = p.tas.filter((k) => w.ground[k]), yeni = sahilPlani(w, a, b);
    for (const k of yeni.yeni) expect(tas).not.toContain(k);
  });

  it('kıyıdan uzakta neden söyler; cadde gibi ilk günden açık ve aynı fiyatta', () => {
    const w = new World(42, 64, { map: 'ova', flat: true });
    expect(sahilPlani(w, [10, 10], [30, 10]).neden).toBe('kiyida');
    expect(w.isUnlocked('yol', KORDON.sahil.tur)).toBe(true);
    expect(EKONOMI.yol[KORDON.sahil.tur]).toBe(EKONOMI.yol[KORDON.sahil.yol]);
  });
});
