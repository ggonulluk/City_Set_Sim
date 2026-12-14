import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { MapEditor } from '../src/sim/mapEdit';
import { Tile } from '../src/sim/terrain';
import { buildStreams } from '../src/render/terrainView';

/** Not 62: dere suyun içinde devam etmez; göle varınca suya karışır. */
function setup() {
  const w = new World(5, 64, { flat: true });
  const ed = new MapEditor(w.terrain, w.seed, w.editGuard);
  return { w, ed, t: w.terrain };
}

describe('dere ve su', () => {
  it('dere çizilen kare göle dönüşünce dere izi kalkar', () => {
    const { ed, t } = setup();
    for (let i = 20; i <= 30; i++) ed.paint('dere', i, 20, 0);
    expect(t.streams[20 * 64 + 28]).toBe(1);
    for (let k = 0; k < 6; k++) ed.paint('su', 28, 20, 2.5);
    expect(t.tiles[20 * 64 + 28]).toBe(Tile.Water);
    expect(t.streams[20 * 64 + 28]).toBe(0);
    expect(t.streams[20 * 64 + 20]).toBe(1); // uzaktaki dere yerinde
  });

  it('derenin hiçbir parçası su yüzeyinin altında çizilmez, göle varan kol suya kadar uzanır', () => {
    const { ed, t } = setup();
    for (let k = 0; k < 6; k++) ed.paint('su', 34, 30, 2.5);
    for (let i = 20; i <= 34; i++) ed.paint('dere', i, 30, 0);
    const g = buildStreams(t)!;
    const p = g.getAttribute('position').array as Float32Array;
    let enUzak = 0;
    for (let k = 0; k < p.length; k += 9) {
      expect(Math.max(p[k + 1], p[k + 4], p[k + 7])).toBeGreaterThan(t.waterLevel);
      enUzak = Math.max(enUzak, p[k], p[k + 3], p[k + 6]);
    }
    // Su başladığı karenin kenarını geçer (kıyıya değer)
    let ilkSu = 64;
    for (let i = 20; i < 64; i++) if (t.tiles[30 * 64 + i] === Tile.Water) { ilkSu = i; break; }
    expect(enUzak).toBeGreaterThan(ilkSu);
  });
});
