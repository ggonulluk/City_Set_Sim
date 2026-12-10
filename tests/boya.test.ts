import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { BOYA_INCE, fineView, Tile, tileAt } from '../src/sim/terrain';
import { MapEditor, restore, snapshot } from '../src/sim/mapEdit';

/** Serbest boya (Not 43): kare başına 4×4 alt hücre, karenin türü çoğunluktan. */
function setup() {
  const w = new World(5, 64, { flat: true });
  return { w, ed: new MapEditor(w.terrain, w.seed, w.editGuard) };
}
const F = BOYA_INCE;
const cell = (w: World, x: number, z: number) => w.terrain.paintFine![Math.floor(z * F) * w.size * F + Math.floor(x * F)];

describe('serbest boya', () => {
  it('fırça kare ortasına değil, dokunulan noktaya yuvarlak boyar', () => {
    const { w, ed } = setup();
    ed.paint('kar', 20, 20, 0.4, { x: 21, z: 21 }); // dört karenin köşesi
    expect(cell(w, 20.9, 20.9)).toBe(1);
    expect(cell(w, 21.1, 21.1)).toBe(1);
    expect(cell(w, 21.6, 21.0)).toBe(0); // yarıçap dışında
    // Her kareye yalnızca çeyreği düştü: türler değişmez (çoğunluk boyasız)
    for (const [i, j] of [[20, 20], [21, 20], [20, 21], [21, 21]]) expect(tileAt(w.terrain, i, j)).toBe(Tile.Grass);
  });

  it('karenin yarısından çoğu boyanınca kare o türe döner', () => {
    const { w, ed } = setup();
    ed.paint('kaya', 30, 30, 0.45, { x: 30.5, z: 30.5 });
    expect(tileAt(w.terrain, 30, 30)).toBe(Tile.Rock);
    expect(w.terrain.paint![30 * 64 + 30]).toBe(2);
    expect(tileAt(w.terrain, 31, 30)).toBe(Tile.Grass);
  });

  it('kayıtta ince boya saklanır; eski kayıtta kare boyasından genişler', () => {
    const { w, ed } = setup();
    ed.paint('col', 10, 10, 0.3, { x: 10.2, z: 10.2 });
    const v = World.fromSave(w.toSave());
    expect(Array.from(v.terrain.paintFine!)).toEqual(Array.from(w.terrain.paintFine!));
    const t = World.fromSave({ ...w.toSave(), paintFine: undefined }).terrain; // eski kayıt: yalnızca kare boyası
    expect(t.paintFine).toBeUndefined();
    t.paint = new Uint8Array(64 * 64); t.paint[5 * 64 + 5] = 2;
    const f = fineView(t)!;
    expect(f[(5 * F + 1) * 64 * F + 5 * F + 2]).toBe(2);
    expect(f[(5 * F) * 64 * F + 6 * F]).toBe(0);
  });

  it('geri al boyayı da geri getirir', () => {
    const { w, ed } = setup();
    const s = snapshot(w.terrain);
    ed.paint('kum', 40, 40, 1.5);
    expect(tileAt(w.terrain, 40, 40)).toBe(Tile.Sand);
    restore(w.terrain, s);
    expect(w.terrain.paint?.[40 * 64 + 40] ?? 0).toBe(0);
    expect(fineView(w.terrain)).toBe(null);
  });
});
