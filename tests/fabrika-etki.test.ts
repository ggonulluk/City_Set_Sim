import { afterEach, describe, expect, it } from 'vitest';
import { FABRIKA_ETKI } from '../src/data/fabrikaEtki';
import { etkiPuan, fabrikaEtki } from '../src/sim/fabrikaEtki';
import { evlerOf, hesaplaRefah } from '../src/sim/refah';
import { World } from '../src/sim/world';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
/** Bir sıra ev, bir sıra fabrika; aralarında `ara` kare uzaklık. */
function sehir(ara: number): World {
  const w = new World(5, 64, { flat: true }); w.terrain.trees = [];
  w.placeRoads(row(5, 30, 30), 1); w.placeRoads(row(5, 28 - ara, 30), 1);
  w.zoneTiles(row(8, 29, 20), 1); w.zoneTiles(row(8, 29 - ara, 20), 3);
  for (let k = 0; k < 20; k++) { w.placeBuilding(8 + k, 29, 1); w.placeBuilding(8 + k, 29 - ara, 3); }
  return w;
}
const e = (w: World) => fabrikaEtki(w, evlerOf(w));
const p = (w: World, id: string) => hesaplaRefah(w).parcalar.find((x) => x.id === id)?.puan ?? 0;

afterEach(() => { FABRIKA_ETKI.acik = true; });
describe('fabrikanın evlere etkisi (SORULAR 307)', () => {
  it('2 karede gürültü ve duman, 3-4 karede yalnızca duman, 5 karede hiçbiri', () => {
    expect(evlerOf(sehir(2))).toHaveLength(20);
    expect(e(sehir(2))).toEqual({ gurultu: 1, hava: 1 });
    for (const a of [3, 4]) expect(e(sehir(a))).toEqual({ gurultu: 0, hava: 1 });
    expect(e(sehir(5))).toEqual({ gurultu: 0, hava: 0 });
  });

  it('refah en çok 3 + 3 düşer; kapalıyken eski refah döner', () => {
    const w = sehir(2), r = hesaplaRefah(w);
    expect([p(w, 'fabGurultu'), p(w, 'fabHava')]).toEqual([-3, -3]);
    FABRIKA_ETKI.acik = false;
    const eski = hesaplaRefah(w);
    expect(eski.parcalar.some((x) => x.id.startsWith('fab'))).toBe(false);
    expect(eski.deger - r.deger).toBe(6);
    expect(etkiPuan(0.05, FABRIKA_ETKI.gurultu)).toBe(0);
  });

  it('araya dikilen ağaç sırası havayı temizler, gürültüyü kesmez', () => {
    const w = sehir(3);
    for (let i = 4; i < 34; i++) expect(w.placeDecor([[i, 27]], 'susAgaci')).not.toBe(false);
    expect(e(w).hava).toBe(0);
    const y = sehir(2);
    y.placeDecor(row(4, 28, 30), 'susAgaci');
    expect(e(y)).toEqual({ gurultu: 1, hava: 0 });
  });

  it('fabrikasız ya da evsiz şehirde etki yok', () => {
    const w = sehir(2); for (const b of [...w.buildings.values()]) if (b.zone === 3) w.buildings.delete(w.idx(b.i, b.j));
    expect(e(w)).toEqual({ gurultu: 0, hava: 0 });
    expect(fabrikaEtki(sehir(2), [])).toEqual({ gurultu: 0, hava: 0 });
  });
});
