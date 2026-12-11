import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { dogaOrani, hesaplaRefah } from '../src/sim/refah';
import { REFAH_PARCA } from '../src/data/refah';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function town() {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(5, 30, 45), 2);
  w.zoneTiles(row(10, 29, 20), Zone.Residential);
  for (let k = 0; k < 20; k++) w.placeBuilding(10 + k, 29, 1);
  w.step();
  return w;
}

describe('doğa puanı (Not 56)', () => {
  it('refah parçalarının toplamı 100', () => {
    expect(Object.values(REFAH_PARCA).reduce((a, p) => a + p.enCok, 0)).toBe(100);
  });

  it('yeşilsiz şehirde yeşil payı 0, ağaç dikilince yakın evler yeşil sayılır', () => {
    const w = town();
    expect(dogaOrani(w).yesil).toBe(0);
    // 10..14. evler ağacın 2 kare içinde: 5/20
    expect(w.placeDecor([[12, 27]], 'susAgaci')).toBeGreaterThan(0);
    expect(dogaOrani(w).yesil).toBeCloseTo(5 / 20);
  });

  it('park çevresindeki evleri yeşil yapar; doğa parçası refaha girer', () => {
    const w = town();
    const once = hesaplaRefah(w).parcalar.find((p) => p.id === 'doga')!.puan;
    expect(w.placeService(20, 31, 'park')).toBe(true);
    const d = dogaOrani(w);
    expect(d.yesil).toBeGreaterThan(0);
    expect(hesaplaRefah(w).parcalar.find((p) => p.id === 'doga')!.puan).toBeGreaterThan(once);
  });

  it('temiz enerji: rüzgâr gülü temiz sayılır', () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(row(5, 30, 45), 2);
    expect(dogaOrani(w).temiz).toBe(0);
    w.placeService(10, 31, 'ruzgar');
    expect(dogaOrani(w).temiz).toBe(1);
  });
});
