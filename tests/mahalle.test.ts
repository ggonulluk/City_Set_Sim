import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { mahalleler, ornekMahalle } from '../src/sim/mahalle';
import { MAHALLE } from '../src/data/mahalle';
import { yeniRozetler } from '../src/sim/rozetler';
import { buildDemoCity } from '../src/sim/demo';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** 8×8 mahallenin içinde (16..23, 16..23) tek sıra ev. */
function mahalle() {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(10, 20, 30), 2);
  w.zoneTiles(row(16, 19, 8), Zone.Residential);
  for (let k = 0; k < 8; k++) w.placeBuilding(16 + k, 19, 1);
  for (let n = 0; n < 20; n++) w.step();
  return w;
}

describe('mahalle puanı (Not 104)', () => {
  it('evi az olan mahalle puanlanmaz', () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(row(10, 20, 30), 2);
    w.zoneTiles(row(16, 19, 3), Zone.Residential);
    for (let k = 0; k < 3; k++) w.placeBuilding(16 + k, 19, 1);
    expect(mahalleler(w)).toHaveLength(0);
    expect(MAHALLE.enAzEv).toBeGreaterThan(3);
  });

  it('yalnız evler: sessiz ama dükkânsız, okulsuz, yeşilsiz → yıldız yok', () => {
    const [m] = mahalleler(mahalle());
    expect(m.ev).toBe(8);
    expect(m.gecen).toEqual(['sessiz']);
    expect(m.yildiz).toBe(0);
  });

  it('dükkân, okul + hastane, yeşil eklenince üç yıldız; fabrika gelince düşer', () => {
    const w = mahalle();
    w.zoneTiles(row(16, 21, 2), Zone.Commercial);
    w.placeBuilding(16, 21, 1); w.placeBuilding(17, 21, 1);
    w.placeService(19, 21, 'okul');
    w.placeService(21, 21, 'hastane');
    for (let k = 0; k < 8; k += 2) w.placeDecor([[16 + k, 18]], 'susAgaci');
    for (let n = 0; n < 20; n++) w.step();
    const [m] = mahalleler(w);
    expect(m.gecen.sort()).toEqual(['hizmet', 'karisim', 'sessiz', 'yesil']);
    expect(m.yildiz).toBe(3);
    expect(ornekMahalle(w)).toBe(1);
    expect(yeniRozetler(w, w.rozetler)).toContain('ornekMahalle');
    w.zoneTiles(row(18, 17, 2), Zone.Industrial);
    w.placeBuilding(18, 17, 1); w.placeBuilding(19, 17, 1);
    expect(mahalleler(w)[0].yildiz).toBe(2);
  });

  it('deneme şehrinde mahalleler puanlanır ve kararlı sıradadır', () => {
    const w = buildDemoCity();
    const a = mahalleler(w), b = mahalleler(w);
    expect(a.length).toBeGreaterThan(2);
    expect(a.map((m) => [m.mi, m.mj, m.yildiz])).toEqual(b.map((m) => [m.mi, m.mj, m.yildiz]));
  });
});
