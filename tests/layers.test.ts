import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

describe('katmanlı Yık (Not 25)', () => {
  it('patikadaki bankı silince patika kalır, ikinci yıkımda patika gider', () => {
    const w = new World(5, 64, { flat: true });
    w.placePaths(row(10, 20, 6));
    expect(w.placeDecor([[12, 20], [14, 20]], 'bank')).toBe(2);
    const plan = w.bulldozePlan(row(10, 20, 6))!;
    expect(plan.kat).toBe('sus');
    expect(plan.ad).toBe('Bank');
    expect(plan.adet).toBe(2);
    w.placeDecor([[12, 20]], 'bank');
    expect(w.bulldozePlan(row(10, 20, 6))!.adet).toBe(3);
    expect(w.bulldozeTop(row(10, 20, 6))).toBe(2);
    expect(w.decorAt(12, 20)).toBeNull();
    expect(w.isPath(12, 20)).toBe(true);
    w.bulldozeTop(row(10, 20, 6));
    expect(w.isPath(12, 20)).toBe(false);
  });

  it('yolda önce lamba, sonra yol; bölgede önce bina sonra bölge yok olur (bina bölgesiyle gider)', () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(row(0, 30, 10), 2);
    w.placeDecor(row(0, 30, 10), 'yolLambasi');
    expect(w.topLayer(2, 30)).toBe('lamba');
    w.bulldozeTop([[2, 30]]);
    expect(w.isRoad(2, 30)).toBe(true);
    expect(w.lamps[w.idx(2, 30)]).toBe(0);
    w.zoneTiles([[3, 29]], Zone.Residential);
    w.placeBuilding(3, 29, 1);
    expect(w.layerInfo(3, 29)!.ad).toBe('Ev');
    w.bulldozeTop([[3, 29]]);
    expect(w.buildingAt(3, 29)).toBeUndefined();
    expect(w.zones[w.idx(3, 29)]).toBe(0); // yerine hemen yeni bina çıkmasın
  });

  it('Hepsi kipi karedeki her şeyi kaldırır', () => {
    const w = new World(5, 64, { flat: true });
    w.placePaths(row(10, 20, 3));
    w.placeDecor([[11, 20]], 'bank');
    w.bulldoze([[11, 20]]);
    expect(w.isPath(11, 20)).toBe(false);
    expect(w.decorAt(11, 20)).toBeNull();
  });
});

describe('Taşı aracı (Not 25)', () => {
  it('süsü yönü ve öbeğiyle taşır; dolu ya da uygunsuz kareye taşımaz', () => {
    const w = new World(5, 64, { flat: true });
    w.placeDecor([[10, 10]], 'cicek', 2);
    w.rotateAt(10, 10);
    const n = w.clumps(w.idx(10, 10));
    w.placeDecor([[14, 10]], 'cesme');
    expect(w.canMove(10, 10, 14, 10)).toBe(false);
    expect(w.moveAt(10, 10, 14, 10)).toBe(false);
    expect(w.moveAt(10, 10, 12, 11)).toBe(true);
    expect(w.decorAt(10, 10)).toBeNull();
    expect(w.decorAt(12, 11)).toBe('cicek');
    expect(w.clumps(w.idx(12, 11))).toBe(n);
    expect(w.decorRot[w.idx(12, 11)]).toBe(1);
  });

  it('hizmet binası tutulan karesiyle kayar, kendi eski yerine binerek de taşınır', () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(row(0, 30, 30), 2);
    expect(w.placeService(10, 31, 'park')).toBe(true);
    const b = w.buildingAt(10, 31)!;
    const v = w.version.buildings;
    expect(w.canMove(10, 31, 11, 31)).toBe(true);
    expect(w.version.buildings).toBe(v); // önizleme yeniden çizdirmez
    expect(w.moveAt(10, 31, 11, 31)).toBe(true);
    expect(w.buildingAt(11, 31)).toBe(b);
    expect(b.i).toBe(11);
    expect(w.moveAt(11, 31, 11, 30)).toBe(false); // yolun üstüne olmaz
  });
});

describe('bank grubu (Not 25)', () => {
  it('aynı kareye ikinci dokunuş karşısına bank koyar, en çok iki', () => {
    const w = new World(5, 64, { flat: true });
    w.placeDecor([[10, 10]], 'bank');
    w.placeDecor([[10, 10]], 'bank');
    expect(w.clumps(w.idx(10, 10))).toBe(2);
    expect(w.placeDecor([[10, 10]], 'bank')).toBe(0);
    // Sık fırça alanı: her karede iki bank
    expect(w.placeDecor([[20, 20], [21, 20]], 'bank', 2)).toBe(2);
    expect(w.clumps(w.idx(21, 20))).toBe(2);
  });
});
