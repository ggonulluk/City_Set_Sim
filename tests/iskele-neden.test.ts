import { afterEach, describe, expect, it } from 'vitest';
import { ISKELE_NEDEN } from '../src/data/topluTasima';
import { iskeleNeden } from '../src/sim/iskeleNeden';
import { MapEditor } from '../src/sim/mapEdit';
import { Tile, tileAt } from '../src/sim/terrain';
import { World } from '../src/sim/world';

const hat = (i0: number, i1: number, j: number): [number, number][] => Array.from({ length: i1 - i0 + 1 }, (_, n) => [i0 + n, j]);
/** Arada su, iki yakada birer iskele; yol ve bina yok. */
function boguz() {
  const w = new World(5, 64, { flat: true }), t = w.terrain;
  t.trees = [];
  for (let j = 0; j <= 64; j++) for (let i = 30; i <= 37; i++) t.heights[j * 65 + i] = t.waterLevel - 0.7;
  new MapEditor(t, w.seed).retile(0, 0, 63, 63);
  w.version.terrain++;
  const kara = (l: number[]) => l.filter((i) => tileAt(t, i, 30) !== Tile.Water).pop()!, bat = kara([27, 28, 29, 30, 31]), dog = kara([40, 39, 38, 37, 36]);
  expect(w.placeVapur([bat, 30], [dog, 30])).toBe(true);
  const kur = (i0: number, zone: 1 | 2) => { w.zoneTiles(hat(i0, i0 + 3, 29), zone); for (let q = 0; q < 4; q++) w.placeBuilding(i0 + q, 29, 2); };
  return { w, bat, dog, a: bat + 30 * 64, b: dog + 30 * 64, kur };
}
afterEach(() => { ISKELE_NEDEN.acik = true; });

describe('vapura neden yolcu gelmiyor (SORULAR 247)', () => {
  it('sırayla yol, ev ve karşıda iş yeri ister; hepsi olunca susar', () => {
    const { w, bat, dog, a, b, kur } = boguz();
    expect(iskeleNeden(w, a)).toEqual({ ne: 'yol', k: a });
    w.placeRoads(hat(14, bat - 1, 30), 1);
    expect(iskeleNeden(w, a)).toEqual({ ne: 'yol', k: b }); // karşı iskele hâlâ yolsuz
    w.placeRoads(hat(dog + 1, 52, 30), 1);
    expect(iskeleNeden(w, a)?.ne).toBe('ev');
    kur(bat - 5, 1);
    expect(iskeleNeden(w, a)).toEqual({ ne: 'karsi', k: b });
    expect(iskeleNeden(w, b)).toEqual({ ne: 'karsi', k: b });
    kur(dog + 2, 2);
    expect(iskeleNeden(w, a)).toBeNull();
    // Sustuğunda yolcu gerçekten biner
    w.tick = 300;
    for (let n = 0; n < 1350; n++) w.step();
    expect(w.traffic.yolcular.bugunBinen(a + 4 * 0x100000)).toBeGreaterThan(0);
  });

  it('iki kare boşlukta yolcu gelmez ve bunu söyler; bir kare boşlukta söylemez', () => {
    for (const [bos, ne] of [[2, 'yol'], [1, 'ev']] as const) {
      const { w, bat, dog, a } = boguz();
      w.placeRoads(hat(14, bat - 1 - bos, 30), 1); w.placeRoads(hat(dog + 1, 52, 30), 1);
      expect(iskeleNeden(w, a)?.ne).toBe(ne);
    }
  });

  it('iskele olmayan karede ve kapalıyken hiçbir şey demez', () => {
    const { w, a } = boguz();
    expect(iskeleNeden(w, a - 5)).toBeNull();
    ISKELE_NEDEN.acik = false;
    expect(iskeleNeden(w, a)).toBeNull();
  });
});
