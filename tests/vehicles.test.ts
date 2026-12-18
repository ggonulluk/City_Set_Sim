import { describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import { World, Zone } from '../src/sim/world';
import { AracTuru } from '../src/data/araclar';

describe('araç çeşitliliği ve şehir dışı', () => {
  const w = buildDemoCity();
  const seen = new Set<number>();
  let fromEdge = 0, total = 0;
  const edges = new Set(w.traffic.edges);
  const sayilan = new Set<number>(); // her araç bir kez (ilk karede kaldığı adım sayısı oranı bozmasın)
  // 3000 adım: kısa ölçüm (1500) deneme şehrindeki her küçük değişiklikle %2-10 arası oynuyordu
  for (let k = 0; k < 3000; k++) {
    w.step();
    for (const c of w.traffic.cars) {
      seen.add(c.kind);
      if (!sayilan.has(c.id)) { sayilan.add(c.id); total++; if (edges.has(c.path[0]) || edges.has(c.path[c.path.length - 1])) fromEdge++; }
    }
  }

  it('hazır şehir dışarıya bağlı', () => {
    expect(w.traffic.connected).toBe(true);
  });

  it('fabrikalardan kamyonet, kamyon ve tır çıkar', () => {
    expect(seen.has(AracTuru.Otomobil)).toBe(true);
    expect(seen.has(AracTuru.Kamyonet)).toBe(true);
    expect(seen.has(AracTuru.Kamyon)).toBe(true);
    expect(seen.has(AracTuru.Tir)).toBe(true);
  });

  it('bazı araçlar şehir dışından gelir ya da dışarı gider', () => {
    expect(fromEdge / total).toBeGreaterThan(0.05);
    expect(fromEdge / total).toBeLessThan(0.6);
  });

  it('dışarıya bağlanmak ticaret ve sanayi talebini artırır', () => {
    const make = (edge: boolean) => {
      const x = new World(3, 64, { flat: true });
      x.placeRoads(Array.from({ length: 20 }, (_, i) => [i + 20, 30] as [number, number]));
      x.zoneTiles(Array.from({ length: 20 }, (_, i) => [i + 20, 29] as [number, number]), Zone.Residential);
      if (edge) x.placeRoads(Array.from({ length: 20 }, (_, i) => [i, 30] as [number, number]));
      for (let k = 0; k < 50; k++) x.step();
      return x.demand;
    };
    const a = make(false), b = make(true);
    expect(b.i).toBeGreaterThan(a.i);
    expect(b.c).toBeGreaterThan(a.c);
  });
});
