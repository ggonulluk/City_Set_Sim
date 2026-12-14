import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { karBoyali, TreeKind } from '../src/sim/terrain';
import { MapEditor } from '../src/sim/mapEdit';
import { treeLooks } from '../src/render/terrainView';

/** Karla boyanan yerdeki ağaçlar karlanır (dağ tepesindeki çamlar gibi). */
describe('kar boyası ve ağaçlar', () => {
  it('kar boyalı yerdeki çam karlı çam, yuvarlak ağaç karlı yuvarlak olur; boyasız yer değişmez', () => {
    const w = new World(5, 64, { flat: true });
    const ed = new MapEditor(w.terrain, w.seed, w.editGuard);
    w.terrain.trees.length = 0;
    w.terrain.trees.push(
      { x: 20.5, z: 20.5, kind: TreeKind.Conifer, rot: 0, scale: 1 },
      { x: 20.3, z: 20.6, kind: TreeKind.Round, rot: 0, scale: 1 },
      { x: 40.5, z: 40.5, kind: TreeKind.Round, rot: 0, scale: 1 },
    );
    const once = treeLooks(w.terrain);
    expect(once).toEqual([TreeKind.Conifer, TreeKind.Round, TreeKind.Round]);
    ed.paint('kar', 20, 20, 0.6, { x: 20.5, z: 20.5 });
    expect(karBoyali(w.terrain, 20.5, 20.5)).toBe(true);
    expect(karBoyali(w.terrain, 40.5, 40.5)).toBe(false);
    const sonra = treeLooks(w.terrain);
    expect(sonra[0]).toBe(2); // KARLI
    expect(sonra[1]).toBe(3); // KARLI_YUV
    expect(sonra[2]).toBe(TreeKind.Round);
    // Başka boyayla (çayır) üstüne boyanınca kar gider
    ed.paint('cayir', 20, 20, 0.6, { x: 20.5, z: 20.5 });
    expect(treeLooks(w.terrain)).toEqual(once);
  });

  it('ince ızgara yoksa kare boyasına bakar (eski kayıt)', () => {
    const w = new World(5, 64, { flat: true });
    w.terrain.paint = new Uint8Array(64 * 64);
    w.terrain.paint[10 * 64 + 12] = 1;
    expect(karBoyali(w.terrain, 12.5, 10.5)).toBe(true);
    expect(karBoyali(w.terrain, 13.5, 10.5)).toBe(false);
    expect(karBoyali(w.terrain, -1, 3)).toBe(false);
  });
});
