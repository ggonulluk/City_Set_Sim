import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { Tile } from '../src/sim/terrain';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Gıda zinciri (Not 8): tarla → fırın → market. */
function town(food: string[]) {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(4, 30, 50), 2);
  w.zoneTiles(row(8, 29, 14), Zone.Residential);
  w.zoneTiles(row(36, 31, 10), Zone.Commercial);
  // Not 114: tarım köyde yapılır. Yoldan uzak kırsal şerit (bina çıkmaz) köy sayılır.
  w.zoneTiles(row(4, 35, 50), Zone.Residential, 2);
  let x = 4;
  for (const id of ['sukulesi', 'ruzgar', 'okul', 'hastane', 'polis', 'itfaiye', 'park', 'park', 'park', ...food]) {
    expect(w.placeService(x, 31, id as never)).toBe(true);
    x += id === 'tarla' || ['okul', 'hastane', 'polis', 'itfaiye'].includes(id) ? 2 : 1;
  }
  return w;
}

describe('gıda zinciri', () => {
  it('fırın yalnızca tarladan gelen buğday kadar ekmek yapar', () => {
    const w = town(['firin']);
    w.step();
    expect(w.gida.bugday).toBe(0);
    expect(w.gida.ekmek).toBe(0);
    expect(w.foodNext()).toBe('tarla');
    const v = town(['tarla', 'firin']);
    v.step();
    expect(v.gida.bugday).toBe(800);
    expect(v.gida.ekmek).toBe(800);
  });

  it('çöldeki tarla yarı ürün verir', () => {
    const w = town(['tarla', 'firin']);
    const f = [...w.buildings.values()].find((b) => b.service === 'tarla')!;
    for (let dj = 0; dj < 2; dj++) for (let di = 0; di < 2; di++) w.terrain.tiles[w.idx(f.i + di, f.j + dj)] = Tile.Desert;
    expect(w.fieldYield(f)).toBe(0.5);
  });

  it('market ve ekmek olmadan evler 3. seviyeye çıkamaz (🍞 bekler), zincirle çıkar', () => {
    const none = town([]);
    for (let k = 0; k < 6000; k++) none.step();
    const homes = (w: World) => [...w.buildings.values()].filter((b) => b.zone === Zone.Residential);
    expect(homes(none).some((b) => b.level === 3)).toBe(false);
    expect([...none.blocked.values()].filter((n) => n === 'gida').length).toBeGreaterThan(0);

    const fed = town(['tarla', 'tarla', 'firin', 'market']);
    for (let k = 0; k < 6000; k++) fed.step();
    expect(fed.gida.ekmek).toBeGreaterThan(0);
    // Marketin yakınındaki evler ekmek beklemez, biri 3. seviyeye çıkar
    const m = [...fed.buildings.values()].find((b) => b.service === 'market')!;
    const near = homes(fed).filter((b) => Math.abs(b.i - m.i) <= 6);
    expect(near.length).toBeGreaterThan(3);
    expect(near.filter((b) => fed.blocked.get(fed.idx(b.i, b.j)) === 'gida')).toEqual([]);
    expect(homes(fed).some((b) => b.level === 3)).toBe(true);
  });

  it('ekmek yetmezse eksik oran kadar ev ekmeksiz kalır', () => {
    const w = town(['tarla', 'firin', 'market']);
    for (let k = 0; k < 2000; k++) w.step();
    w.gida.ihtiyac = w.gida.ekmek * 2;
    const hs = [...w.buildings.values()].filter((b) => b.zone === Zone.Residential);
    const lacking = hs.filter((b) => !w.hasFood(b)).length / hs.length;
    expect(lacking).toBeGreaterThan(0.2);
    expect(lacking).toBeLessThan(0.8);
  });

  it('anıt ve heykele patika da yeter (Not 42)', () => {
    const w = new World(5, 64, { flat: true });
    w.placePaths(row(10, 20, 8));
    expect(w.placeService(12, 21, 'heykel')).toBe(true);
    expect(w.serviceConnected(w.buildingAt(12, 21)!)).toBe(true);
  });
});
