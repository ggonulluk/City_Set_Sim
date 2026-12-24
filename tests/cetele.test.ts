import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { cetele, ceteleKare } from '../src/sim/cetele';
import { CETELE_BOLGE } from '../src/data/cetele';
import { HIZMET_GRUPLARI } from '../src/data/menu';
import { buildDemoCity } from '../src/sim/demo';

describe('Binalarım çetelesi (SORULAR 195)', () => {
  it('türleri sayar; kareler yalnızca o türün, büyük yapıda bütün kareler', () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(Array.from({ length: 30 }, (_, k) => [5 + k, 30] as [number, number]), 2);
    for (const [i, z] of [[10, Zone.Residential], [11, Zone.Commercial], [12, Zone.Commercial]] as const) { w.zoneTiles([[i, 29]], z); expect(w.placeBuilding(i, 29, 1)).toBeTruthy(); }
    expect(w.placeService(20, 31, 'hastane')).toBe(true);
    const c = cetele(w);
    expect([c.get('z1'), c.get('z2'), c.get('z3'), c.get('hastane')]).toEqual([1, 2, undefined, 1]);
    expect(ceteleKare(w, 'z2').sort()).toEqual([[11, 29], [12, 29]]);
    const h = w.buildingAt(20, 31)!;
    expect(ceteleKare(w, 'hastane').length).toBe((h.w ?? 1) * (h.d ?? h.w ?? 1));
    expect(ceteleKare(w, 'okul')).toEqual([]);
  });

  it('deneme şehrindeki her bina türü kartta bir satır bulur', () => {
    const w = buildDemoCity(), kart = new Set<string>([...CETELE_BOLGE, ...HIZMET_GRUPLARI.flatMap((g) => g.idler)]);
    const c = cetele(w);
    for (const t of c.keys()) expect(kart.has(t), t).toBe(true);
    expect([...c.values()].reduce((a, b) => a + b, 0)).toBe(w.buildings.size);
  });
});
