import { afterEach, describe, expect, it } from 'vitest';
import { VAPUR } from '../src/data/raylar';
import { iskeleNeden } from '../src/sim/iskeleNeden';
import { MapEditor } from '../src/sim/mapEdit';
import { Tile, tileAt } from '../src/sim/terrain';
import { World } from '../src/sim/world';
import { durakAnahtar, ISKELE } from '../src/sim/yolcu';

const hat = (i0: number, i1: number, j: number): [number, number][] => Array.from({ length: i1 - i0 + 1 }, (_, n) => [i0 + n, j]);
/** Batı kıyısından `bat`, doğu kıyısından `dog` kare içeride birer bina; arası yol. */
function ada(evler: number[], isler: number[]) {
  const w = new World(5, 96, { flat: true }), t = w.terrain;
  t.trees = [];
  for (let j = 0; j <= 96; j++) for (let i = 46; i <= 53; i++) t.heights[j * 97 + i] = t.waterLevel - 0.7;
  new MapEditor(t, w.seed).retile(0, 0, 95, 95);
  w.version.terrain++;
  const kara = (l: number[]) => l.filter((i) => tileAt(t, i, 30) !== Tile.Water).pop()!, bat = kara([43, 44, 45, 46, 47]), dog = kara([56, 55, 54, 53, 52]);
  expect(w.placeVapur([bat, 30], [dog, 30])).toBe(true);
  w.placeRoads(hat(2, bat - 1, 30), 1); w.placeRoads(hat(dog + 1, 93, 30), 1);
  for (const u of evler) { w.zoneTiles([[bat - u, 29]], 1); w.placeBuilding(bat - u, 29, 1); }
  for (const u of isler) { w.zoneTiles([[dog + u, 29]], 2); w.placeBuilding(dog + u, 29, 1); }
  w.tick = 300;
  return { w, a: durakAnahtar(bat + 30 * 96, ISKELE), b: durakAnahtar(dog + 30 * 96, ISKELE), bat, dog };
}
afterEach(() => { VAPUR.kara.acik = true; });

describe('iskeleye bütün karadan yolcu (SORULAR 258)', () => {
  it('iki yakada yalnızca uzakta birer bina var: yolcu iskeleye yürür, biner, karşıda o binaya gider', () => {
    const { w, a } = ada([25], [25]), y = w.traffic.yolcular;
    expect(iskeleNeden(w, a % 0x100000)).toBeNull();
    let bindi = 0, vardi = false;
    const kim = new Set<number>();
    for (let n = 0; n < 3600; n++) {
      w.step(); bindi = Math.max(bindi, y.bugunBinen(a));
      for (const b of y.icinde) kim.add(b.p.id);
      if (w.traffic.walkers.some((p) => kim.has(p.id) && p.amac === 'vapurIndi' && p.cur % 96 >= 74)) vardi = true;
    }
    expect(bindi).toBeGreaterThan(0); expect(vardi).toBe(true);
    // Kapatılınca eski kural: yakında ev yok
    VAPUR.kara.acik = false;
    const e = ada([25], [25]);
    for (let n = 0; n < 1500; n++) e.w.step();
    expect(e.w.traffic.yolcular.bugunBinen(e.a)).toBe(0);
    expect(iskeleNeden(e.w, e.a % 0x100000)?.ne).toBe('ev');
  });

  it('yakındaki ağır basar; yolu iskeleye çıkmayan ve çok uzaktaki bina sayılmaz', () => {
    const { w, a, bat } = ada([3, 30], [3]), y = w.traffic.yolcular, [yakin, uzak] = [w.buildingAt(bat - 3, 29)!, w.buildingAt(bat - 30, 29)!];
    expect(y.yakin(a).ev).toEqual(expect.arrayContaining([yakin, uzak]));
    expect(y.agirlik(a, yakin)).toBe(1);
    expect(y.agirlik(a, uzak)).toBeLessThan(0.1);
    w.zoneTiles([[bat - 20, 60]], 1); w.placeRoads(hat(bat - 24, bat - 16, 61), 1); w.placeBuilding(bat - 20, 60, 1); // ayrı yol parçası
    y.yenile();
    expect(w.buildingAt(bat - 20, 60)).toBeTruthy();
    expect(y.yakin(a).ev).not.toContain(w.buildingAt(bat - 20, 60));
    const yol = VAPUR.kara.yol; VAPUR.kara.yol = 20; w.version.roads++;
    expect(y.yakin(a).ev).toEqual([yakin]);
    VAPUR.kara.yol = yol;
  });

  it('köprü iki yakayı bağlasa da herkes kendi yakasının iskelesine gider', () => {
    const { w, a, b, bat, dog } = ada([20], [20]), y = w.traffic.yolcular;
    w.placeRoads([...hat(bat - 10, dog + 10, 40), ...Array.from({ length: 9 }, (_, q) => [bat - 10, 31 + q] as [number, number]), ...Array.from({ length: 9 }, (_, q) => [dog + 10, 31 + q] as [number, number])], 1);
    expect(w.isRoad(50, 40)).toBe(true);
    y.yenile();
    expect(y.yakin(a).ev.length).toBe(1); expect(y.yakin(a).is.length).toBe(0);
    expect(y.yakin(b).ev.length).toBe(0); expect(y.yakin(b).is.length).toBe(1);
  });
});
