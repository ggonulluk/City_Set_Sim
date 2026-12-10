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
  it('boş ve düz alana konur; dolu yere konmaz', () => {
    const w = town();
    expect(w.canService(12, 28, 'okul')).toBe(true); // 28-29, 30 yol
    expect(w.placeService(12, 28, 'okul')).toBe(true);
    expect(w.buildingAt(13, 29)?.service).toBe('okul');
    expect(w.zones[w.idx(13, 29)]).toBe(0); // bölge temizlendi
    expect(w.canService(13, 28, 'park')).toBe(false); // dolu
    expect(w.canService(12, 30, 'park')).toBe(false); // yolun üstü
  });

  it('yolsuz yere de konur (Not 10) ama yola bağlanana kadar kapsama vermez', () => {
    const w = town();
    expect(w.canService(20, 12, 'okul')).toBe(true); // yoldan çok uzak
    w.placeService(20, 12, 'okul');
    const b = w.buildingAt(20, 12)!;
    expect(w.serviceConnected(b)).toBe(false);
    expect(w.coverageAt(21, 13, 'egitim')).toBe(0);
    // 3 kare içine kopuk bir yol yetmez (Not 34): ana yol ağına bağlı olmalı
    w.placeRoads([[19, 14], [20, 14], [21, 14], [22, 14]], 1);
    expect(w.serviceConnected(b)).toBe(false);
    // Kopuk yolu şehrin yoluna bağlayınca çalışır ve yola döner
    w.placeRoads(Array.from({ length: 15 }, (_, k) => [22, 15 + k] as [number, number]), 1);
    expect(w.serviceConnected(b)).toBe(true);
    expect(w.coverageAt(21, 13, 'egitim')).toBeGreaterThan(0.6);
    expect(b.facing).toBe(0); // +z yanı: yeni yol
  });

  it('park patikayla da bağlanır; karakol için patika yetmez', () => {
    const w = town();
    w.placeService(20, 12, 'park');
    w.placeService(30, 12, 'polis');
    w.placePaths([[20, 13], [30, 13]]);
    expect(w.serviceConnected(w.buildingAt(20, 12)!)).toBe(true);
    expect(w.serviceConnected(w.buildingAt(30, 12)!)).toBe(false);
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
