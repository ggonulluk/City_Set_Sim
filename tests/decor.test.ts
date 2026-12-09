import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { SUSLAR, SUS_SINIR } from '../src/data/suslar';

const town = () => {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(Array.from({ length: 20 }, (_, k) => [10 + k, 30] as [number, number]), 1);
  return w;
};
const row = (i0: number, j: number, n: number) => Array.from({ length: n }, (_, k) => [i0 + k, j] as [number, number]);

describe('süsler (Peyzaj 5b)', () => {
  it('boş kareye konur; yol, bölge ve bina üstüne konmaz', () => {
    const w = town();
    w.zoneTiles(row(10, 29, 5), Zone.Residential);
    expect(w.canDecor(12, 30, 'cicek')).toBe(false); // yol
    expect(w.canDecor(12, 29, 'cicek')).toBe(false); // bölge
    expect(w.placeDecor([[20, 20]], 'cicek')).toBe(1);
    expect(w.decorAt(20, 20)).toBe('cicek');
    expect(w.canDecor(20, 20, 'bank')).toBe(false); // dolu
    expect(w.canZone(20, 20, Zone.Residential)).toBe(false); // bölge boyama süsü silmez
  });

  it('lamba ve bank patikaya konur, çiçek konmaz; lambalar sürüklerken aralıklı', () => {
    const w = town();
    w.placePaths(row(10, 20, 10));
    expect(w.canDecor(12, 20, 'cicek')).toBe(false);
    expect(w.canDecor(12, 20, 'bank')).toBe(true);
    expect(w.placeDecor(row(10, 20, 10), 'lamba')).toBe(5);
  });

  it('yol çizilince ve yıkınca süs kalkar; patika lambayı korur', () => {
    const w = town();
    w.placeDecor([[15, 25], [16, 25]], 'cicek');
    w.placeDecor([[17, 25]], 'lamba');
    w.placeRoads([[15, 25]], 1);
    expect(w.decorAt(15, 25)).toBeNull();
    w.placePaths([[16, 25], [17, 25]]);
    expect(w.decorAt(16, 25)).toBeNull();
    expect(w.decorAt(17, 25)).toBe('lamba');
    expect(w.canBulldoze(17, 25)).toBe(true);
    w.bulldoze([[17, 25]]);
    expect(w.decorAt(17, 25)).toBeNull();
  });

  it('mutluluğa katkı toplanır ama sınırı aşmaz; park üstüne eklenir', () => {
    const w = town();
    expect(w.coverageAt(20, 22, 'mutluluk')).toBe(0);
    w.placeDecor([[20, 22]], 'cicek');
    const one = w.coverageAt(20, 22, 'mutluluk');
    expect(one).toBeGreaterThan(0);
    w.placeDecor([[19, 22], [21, 22], [20, 21], [20, 23]], 'cicek');
    w.placeDecor([[19, 21], [21, 21], [19, 23], [21, 23]], 'cesme');
    const many = w.coverageAt(20, 22, 'mutluluk');
    expect(many).toBeGreaterThan(one);
    expect(many).toBeLessThanOrEqual(SUS_SINIR.mutluluk! + 1e-6);
    // Parkın yanında: park + süs
    w.placeService(22, 28, 'park');
    expect(w.coverageAt(21, 23, 'mutluluk')).toBeGreaterThan(SUS_SINIR.mutluluk!);
  });

  it('lambalar güvenliği biraz artırır, karakolun yerini tutmaz', () => {
    const w = town();
    w.placeDecor(row(10, 29, 20), 'lamba');
    const g = w.coverageAt(14, 29, 'guvenlik');
    expect(g).toBeGreaterThan(0);
    expect(g).toBeLessThan(0.25); // YETERLI
  });

  it('bedel öğe başına; para yetmezse konmaz', () => {
    const w = town();
    w.mode = 'simulasyon';
    w.money = 30;
    expect(w.decorCost(row(20, 20, 3), 'cicek')).toBe(3 * SUSLAR.cicek.fiyat);
    expect(w.placeDecor([[20, 20]], 'cesme')).toBe(0);
    expect(w.refused).toBe('para');
    expect(w.placeDecor(row(20, 20, 3), 'cicek')).toBe(3);
    expect(w.money).toBe(30 - 3 * SUSLAR.cicek.fiyat);
  });

  it('kayıtta saklanır; eski görev sırası korunur', () => {
    const w = town();
    w.placeDecor([[20, 20]], 'oyun');
    w.placeDecor(row(10, 25, 4), 'cali');
    const w2 = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(w2.decorAt(20, 20)).toBe('oyun');
    expect(w2.decorCount).toBe(5);
    const old = { ...w.toSave(), v: 4, gorev: 10 };
    expect(World.fromSave(old).missions.index).toBe(11);
  });
});
