import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Bütün hizmetleri olan bir mahalle; yalnızca su ve elektrik değişir. */
function town(utilities: string[]) {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(8, 30, 40), 2);
  w.zoneTiles(row(8, 29, 40), Zone.Residential);
  w.placeService(10, 31, 'okul');
  w.placeService(12, 31, 'hastane');
  w.zoneTiles(row(18, 31, 15), Zone.Commercial);
  w.zoneTiles(row(33, 31, 15), Zone.Industrial);
  for (const [k, id] of utilities.entries()) expect(w.placeService(14 + k, 31, id as never)).toBe(true);
  return w;
}
const grownHomes = (w: World) => [...w.buildings.values()].filter((b) => b.zone === Zone.Residential && b.level > 1).length;

describe('su ve elektrik', () => {
  it('tesisler üretir, binalar tüketir', () => {
    const w = town(['sukulesi', 'ruzgar']);
    expect(w.supply.su.uretim).toBe(1200);
    expect(w.supply.elektrik.uretim).toBe(1000);
    expect(w.supply.su.tuketim).toBeGreaterThan(0); // hizmet binalarının çalışanları
    for (let k = 0; k < 600; k++) w.step();
    const before = w.supply.su.tuketim;
    for (let k = 0; k < 1500; k++) w.step();
    expect(w.supply.su.tuketim).toBeGreaterThan(before); // şehir büyüdükçe artar
  });

  it('su olmadan evler büyümez ve 💧 simgesi çıkar; su kulesi konunca büyür', () => {
    const dry = town(['ruzgar']);
    for (let k = 0; k < 4000; k++) dry.step();
    expect(grownHomes(dry)).toBe(0);
    expect([...dry.blocked.values()]).toContain('su');

    const wet = town(['ruzgar', 'sukulesi']);
    for (let k = 0; k < 4000; k++) wet.step();
    expect(grownHomes(wet)).toBeGreaterThan(0);
  });

  it('üretim yetmezse eksik oran kadar bina kaynaksız kalır, hep aynı binalar', () => {
    const w = town(['sukulesi', 'ruzgar']);
    for (let k = 0; k < 2000; k++) w.step();
    // Üretimi yapay olarak yarıya indir: tüketimin yarısı karşılanır
    w.supply.su.uretim = w.supply.su.tuketim / 2;
    const bs = [...w.buildings.values()].filter((b) => b.zone);
    const lacking = bs.filter((b) => !w.hasSupply(b, 'su'));
    expect(lacking.length / bs.length).toBeGreaterThan(0.2);
    expect(lacking.length / bs.length).toBeLessThan(0.8);
    expect(bs.filter((b) => !w.hasSupply(b, 'su')).map((b) => b.id)).toEqual(lacking.map((b) => b.id));
  });
});
