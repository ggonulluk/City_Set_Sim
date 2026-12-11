import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { World } from '../src/sim/world';
import { EditTool } from '../src/ui/editTool';

/** Not 55: şehirde arazi boyası, arada şehir büyüse de geri alınabilmeli. */
describe('arazi aracında geri al', () => {
  const stroke = (tool: EditTool, i: number, j: number) => {
    tool.begin(new THREE.Vector2());
    tool.end();
    void i; void j;
  };
  it('boya, arada bina sürümü değişse de geri alınır', () => {
    const w = new World(5, 32, { flat: true });
    w.money = 1e6;
    const at = { i: 10, j: 10, x: 10.5, z: 10.5 };
    const tool = new EditTool(w, () => at, true);
    tool.brush = 'kum';
    const before = w.terrain.paintFine ? w.terrain.paintFine.slice() : null;
    stroke(tool, 10, 10);
    expect(w.terrain.paintFine?.some((v) => v)).toBe(true);
    w.version.buildings += 3; w.version.roads++; // şehir büyüdü, uzakta yol yapıldı
    expect(tool.undo()).toBe(true);
    expect(w.terrain.paintFine?.some((v) => v) ?? false).toBe(before?.some((v) => v) ?? false);
  });
  it('üstüne yol yapılmış kazı geri alınmaz (yolu bozmasın)', () => {
    const w = new World(6, 32, { flat: true });
    w.money = 1e6;
    const at = { i: 12, j: 12 };
    const tool = new EditTool(w, () => at, true);
    tool.brush = 'yukselt';
    stroke(tool, 12, 12);
    w.placeRoads([[11, 12], [12, 12], [13, 12]]);
    if (!w.isRoad(12, 12)) return; // yol konamadıysa (eğim) bu durum oluşmaz
    expect(tool.undo()).toBe(false);
  });
});
