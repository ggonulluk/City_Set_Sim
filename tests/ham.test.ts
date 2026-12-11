import { describe, expect, it } from 'vitest';
import { World, Zone, type Building, type ZoneType } from '../src/sim/world';
import { Tile } from '../src/sim/terrain';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Ham madde zinciri (Not 8): ocak/maden → fabrika → dükkân. Yalnızca Sim yardımında (zincirZor) bekletir. */
function town(extra: string[]) {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(4, 30, 56), 2);
  w.zoneTiles(row(8, 29, 14), Zone.Residential);
  w.zoneTiles(row(24, 29, 10), Zone.Commercial);
  w.zoneTiles(row(36, 31, 14), Zone.Industrial);
  let x = 4;
  for (const id of ['sukulesi', 'ruzgar', 'okul', 'hastane', 'polis', 'itfaiye', 'banka', ...extra]) {
    expect(w.placeService(x, 31, id as never)).toBe(true);
    x += 2;
  }
  // Dükkân ve fabrikaların yanına da polis, itfaiye, banka (kapsam yetsin)
  w.placeRoads(row(20, 26, 36), 2);
  for (const [i, id] of [[24, 'polis'], [28, 'banka'], [30, 'tamirci'], [38, 'itfaiye'], [42, 'polis'], [46, 'itfaiye'], [48, 'benzinci']] as const) expect(w.placeService(i, 27, id)).toBe(true);
  for (let k = 0; k < 1500; k++) w.step();
  return w;
}

/** Ham madde/mal dışında her ihtiyacı karşılanan 2. seviye binalar. */
function ready(w: World, zone: ZoneType): Building[] {
  const out: Building[] = [];
  for (const b of w.buildings.values()) {
    if (b.zone !== zone) continue;
    b.level = 2;
    w.zincirZor = false;
    if (w.missingNeed(b) === null) out.push(b);
  }
  return out;
}

describe('ham madde zinciri', () => {
  it('Arcade: ham madde yokken de fabrika ve dükkân beklemez', () => {
    const w = town([]);
    expect(w.ham.hammadde).toBe(0);
    w.zincirZor = false;
    for (const b of w.buildings.values()) if (b.zone === Zone.Industrial || b.zone === Zone.Commercial) {
      const m = w.missingNeed(b);
      expect(m === 'hammadde' || m === 'mal').toBe(false);
    }
  });

  it('Sim: ham madde yoksa fabrika 🪨, mal yoksa dükkân 📦 bekler', () => {
    const w = town([]);
    const fab = ready(w, Zone.Industrial), dk = ready(w, Zone.Commercial);
    expect(fab.length).toBeGreaterThan(0);
    expect(dk.length).toBeGreaterThan(0);
    w.zincirZor = true;
    for (const b of fab) expect(w.missingNeed(b)).toBe('hammadde');
    for (const b of dk) expect(w.missingNeed(b)).toBe('mal');
    expect(w.goodsNext()).toBe('tasocagi');
  });

  it('ocak ham madde verir, mal = min(ham madde, fabrika ihtiyacı) × 2', () => {
    const w = town(['tasocagi']);
    const h = w.ham;
    expect(h.hammadde).toBeGreaterThan(0);
    expect(h.mal).toBe(Math.round(Math.min(h.hammadde, h.fabrika) * 2));
    const fab = ready(w, Zone.Industrial);
    w.zincirZor = true;
    h.hammadde = h.fabrika; // yeterli
    for (const b of fab) expect(w.missingNeed(b)).not.toBe('hammadde');
  });

  it('düz yerdeki ocak yarı verir, kayalığın yanında tam', () => {
    const w = town(['tasocagi']);
    const q = [...w.buildings.values()].find((b) => b.service === 'tasocagi')!;
    expect(w.quarryYield(q)).toBe(0.5);
    w.terrain.tiles[w.idx(q.i + 2, q.j)] = Tile.Rock;
    expect(w.quarryYield(q)).toBe(1);
  });

  it('maden yalnızca kayalık yanına kurulur', () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(row(4, 30, 20), 2);
    expect(w.canService(10, 31, 'maden')).toBe(false);
    for (let i = 8; i < 16; i++) w.terrain.tiles[w.idx(i, 34)] = Tile.Rock;
    expect(w.canService(10, 31, 'maden')).toBe(true);
  });
});
