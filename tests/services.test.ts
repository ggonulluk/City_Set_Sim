import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function town() {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(10, 30, 30), 2);
  w.zoneTiles(row(10, 29, 30), Zone.Residential);
  w.zoneTiles(row(10, 31, 15), Zone.Commercial);
  w.zoneTiles(row(25, 31, 15), Zone.Industrial);
  return w;
}

describe('hizmet binaları', () => {
  it('yol kenarında boş alana konur, yolsuz yere konmaz', () => {
    const w = town();
    expect(w.canService(20, 32, 'okul')).toBe(false); // yola bitişik değil (j=31 bölge, j=32-33)
    expect(w.canService(12, 27, 'okul')).toBe(false); // 2×2: 27-28, yola (30) bitişik değil
    expect(w.canService(12, 28, 'okul')).toBe(true); // 28-29, 30 yol
    expect(w.placeService(12, 28, 'okul')).toBe(true);
    expect(w.buildingAt(13, 29)?.service).toBe('okul');
    expect(w.zones[w.idx(13, 29)]).toBe(0); // bölge temizlendi
    expect(w.canService(13, 28, 'park')).toBe(false); // dolu
  });

  it('kapsam merkezde yüksek, uzakta yok', () => {
    const w = town();
    w.placeService(12, 28, 'okul');
    expect(w.coverageAt(13, 29, 'egitim')).toBeGreaterThan(0.6);
    expect(w.coverageAt(35, 29, 'egitim')).toBe(0);
    expect(w.jobs).toBeGreaterThanOrEqual(10);
    expect(w.meslekler['Öğretmen']).toBe(10);
  });

  it('evler okul ve hastane olmadan 2. seviyeye çıkmaz; konunca çıkar', () => {
    const grow = (services: boolean) => {
      const w = town();
      if (services) { w.placeService(20, 28, 'okul'); w.placeService(30, 28, 'hastane'); w.placeService(17, 29, 'sukulesi'); w.placeService(18, 29, 'ruzgar'); }
      for (let k = 0; k < 4000; k++) w.step();
      const homes = [...w.buildings.values()].filter((b) => b.zone === Zone.Residential);
      return { w, homes, up: homes.filter((b) => b.level > 1).length };
    };
    const none = grow(false), some = grow(true);
    expect(none.homes.length).toBeGreaterThan(5);
    expect(none.up).toBe(0);
    expect(none.w.blocked.size).toBeGreaterThan(0); // simgeler: eksik hizmet
    expect(some.up).toBeGreaterThan(0);
  });

  it('hizmet binası kaydedilip yüklenir', () => {
    const w = town();
    w.placeService(12, 28, 'hastane');
    const b = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(b.buildingAt(13, 29)?.service).toBe('hastane');
    expect(b.coverageAt(13, 29, 'saglik')).toBeGreaterThan(0.5);
  });
});
