import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { MapEditor } from '../src/sim/mapEdit';
import { isBuildable, Tile, tileAt } from '../src/sim/terrain';

describe('coğrafi boya (Not 39)', () => {
  it('kar ve kayalık kurulmaz, çöl kurulur, çayır kurulabilir yapar; boya yüksekliğe dayanır', () => {
    const w = new World(6, 40, { flat: true });
    const ed = new MapEditor(w.terrain, 1, w.editGuard);
    expect(isBuildable(w.terrain, 10, 10)).toBe(true);
    expect(ed.paint('kar', 10, 10, 0.6).terrain).toBe(true);
    expect(tileAt(w.terrain, 10, 10)).toBe(Tile.Snow);
    expect(isBuildable(w.terrain, 10, 10)).toBe(false);
    ed.paint('kaya', 12, 10, 0.6);
    expect(tileAt(w.terrain, 12, 10)).toBe(Tile.Rock);
    ed.paint('col', 14, 10, 0.6);
    expect(tileAt(w.terrain, 14, 10)).toBe(Tile.Desert);
    expect(isBuildable(w.terrain, 14, 10)).toBe(true);
    // Yükselt sonrası yeniden sınıflanınca da boya kalır
    ed.beginStroke();
    ed.paint('yukselt', 10, 10, 1);
    expect(tileAt(w.terrain, 10, 10)).toBe(Tile.Snow);
    expect(World.fromSave(w.toSave()).terrain.paint?.[w.idx(14, 10)]).toBe(5);
  });

  it('karla boyanan yer kayak merkezine kar sağlar; kar yolun altına sürülmez, çayır sürülür', () => {
    const w = new World(6, 40, { flat: true });
    const ed = new MapEditor(w.terrain, 1, w.editGuard);
    expect(w.canService(20, 20, 'kayak')).toBe(false);
    ed.paint('kar', 22, 20, 1.2);
    expect(w.canService(20, 20, 'kayak')).toBe(true);
    w.placeRoads([[5, 30], [6, 30], [7, 30]], 1);
    ed.paint('kar', 6, 30, 0.6);
    expect(tileAt(w.terrain, 6, 30)).toBe(Tile.Grass);
    ed.paint('col', 6, 30, 0.6);
    expect(tileAt(w.terrain, 6, 30)).toBe(Tile.Desert);
  });
});
