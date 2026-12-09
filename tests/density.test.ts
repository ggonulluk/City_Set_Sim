import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function town() {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(5, 30, 40), 2);
  return w;
}

describe('yoğunluk (Not 31)', () => {
  it('kırsal bina 1. seviyede kalır, hizmet de beklemez; kasaba en çok 2', () => {
    const w = town();
    w.zoneTiles(row(10, 29, 4), Zone.Residential, 2);
    w.zoneTiles(row(20, 29, 4), Zone.Residential, 1);
    w.zoneTiles(row(30, 29, 4), Zone.Residential, 0);
    for (const i of [10, 20, 30]) w.placeBuilding(i, 29, 3);
    expect(w.buildingAt(10, 29)!.level).toBe(1);
    expect(w.buildingAt(20, 29)!.level).toBe(2);
    expect(w.buildingAt(30, 29)!.level).toBe(3);
    expect(w.missingNeed(w.buildingAt(10, 29)!)).toBeNull();
  });

  it('kırsal kare büyümede de seviye atlamaz', () => {
    const w = town();
    w.zoneTiles(row(10, 29, 20), Zone.Residential, 2);
    w.zoneTiles(row(10, 31, 20), Zone.Commercial, 2);
    for (let t = 0; t < 4000; t++) w.step();
    const levels = [...w.buildings.values()].filter((b) => b.zone).map((b) => b.level);
    expect(levels.length).toBeGreaterThan(0);
    expect(Math.max(...levels)).toBe(1);
  });

  it('yoğunluğu düşürünce bina alçalır, yıkılmaz; kayıtta kalır', () => {
    const w = town();
    w.zoneTiles(row(10, 29, 2), Zone.Residential);
    w.placeBuilding(10, 29, 3);
    const id = w.buildingAt(10, 29)!.id;
    expect(w.canZone(10, 29, Zone.Residential, 2)).toBe(true);
    expect(w.zoneTiles([[10, 29]], Zone.Residential, 2)).toBe(1);
    expect(w.buildingAt(10, 29)!.id).toBe(id);
    expect(w.buildingAt(10, 29)!.level).toBe(1);
    const back = World.fromSave(w.toSave());
    expect(back.density[back.idx(10, 29)]).toBe(2);
    expect(back.density[back.idx(11, 29)]).toBe(0);
  });
});
