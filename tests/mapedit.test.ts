import { describe, expect, it } from 'vitest';
import { generateTerrain, isBuildable, Tile, tileAt, cornerHeight } from '../src/sim/terrain';
import { MapEditor, restore, snapshot } from '../src/sim/mapEdit';
import { World, Zone } from '../src/sim/world';

const count = (t: { tiles: Uint8Array }, v: number) => t.tiles.filter((x) => x === v).length;

describe('harita atölyesi', () => {
  it('boş tuval düz çayır, her yer kurulabilir', () => {
    const t = generateTerrain(7, 64, 'ozel');
    expect(count(t, Tile.Grass)).toBe(64 * 64);
    expect(t.trees.length).toBe(0);
    expect(isBuildable(t, 30, 30)).toBe(true);
  });

  it('su fırçası göl açar; göldeki ağaçlar gider', () => {
    const t = generateTerrain(7, 64, 'ozel');
    const ed = new MapEditor(t);
    ed.paint('orman', 20, 20, 3);
    const trees = t.trees.length;
    expect(trees).toBeGreaterThan(10);
    for (let k = 0; k < 3; k++) ed.paint('su', 20, 20, 3);
    expect(tileAt(t, 20, 20)).toBe(Tile.Water);
    expect(t.trees.length).toBeLessThan(trees);
    expect(t.trees.every((tr) => tileAt(t, Math.floor(tr.x), Math.floor(tr.z)) !== Tile.Water)).toBe(true);
  });

  it('yükselt fırçası tepe, sonra kayalık ve karlı zirve yapar', () => {
    const t = generateTerrain(7, 64, 'ozel');
    const ed = new MapEditor(t);
    for (let k = 0; k < 8; k++) ed.paint('yukselt', 40, 40, 5);
    expect(cornerHeight(t, 40, 40)).toBeGreaterThan(3);
    for (let k = 0; k < 20; k++) ed.paint('yukselt', 40, 40, 5);
    expect([Tile.Rock, Tile.Snow]).toContain(tileAt(t, 40, 40));
  });

  it('düzle fırçası başladığı yüksekliğe çeker; geri al eski hâline döndürür', () => {
    const t = generateTerrain(7, 64, 'ozel');
    const ed = new MapEditor(t);
    for (let k = 0; k < 6; k++) ed.paint('yukselt', 30, 30, 3);
    const snap = snapshot(t);
    const peak = cornerHeight(t, 30, 30);
    ed.beginStroke();
    ed.paint('duzle', 26, 30, 1.5); // tepenin yanından (alçak) başla
    for (let k = 0; k < 6; k++) ed.paint('duzle', 30, 30, 3);
    expect(cornerHeight(t, 30, 30)).toBeLessThan(peak - 1);
    restore(t, snap);
    expect(cornerHeight(t, 30, 30)).toBe(peak);
  });

  it('temizle ağaçları ve ormanı kaldırır; orman yalnızca çayıra', () => {
    const t = generateTerrain(7, 64, 'ozel');
    const ed = new MapEditor(t);
    for (let k = 0; k < 3; k++) ed.paint('su', 10, 10, 2);
    ed.paint('orman', 10, 10, 4);
    expect(tileAt(t, 10, 10)).toBe(Tile.Water); // suya orman olmaz
    ed.paint('temizle', 10, 10, 6);
    expect(t.trees.length).toBe(0);
    expect(count(t, Tile.Forest)).toBe(0);
  });

  it('çizilen haritada şehir kaydedilip açılınca arazi ve ağaçlar aynen gelir', () => {
    const w = new World(9, 64, { map: 'ozel' });
    const ed = new MapEditor(w.terrain, 9);
    for (let k = 0; k < 5; k++) ed.paint('yukselt', 15, 15, 5);
    for (let k = 0; k < 3; k++) ed.paint('su', 45, 45, 4);
    ed.paint('orman', 30, 15, 4);
    w.placeRoads(Array.from({ length: 20 }, (_, k) => [25 + k, 30] as [number, number]), 1);
    w.zoneTiles(Array.from({ length: 20 }, (_, k) => [25 + k, 29] as [number, number]), Zone.Residential);
    for (let k = 0; k < 300; k++) w.step();
    const d = JSON.parse(JSON.stringify(w.toSave()));
    expect(d.v).toBeGreaterThanOrEqual(3);
    const w2 = World.fromSave(d);
    expect(w2.map).toBe('ozel');
    expect(Array.from(w2.terrain.heights)).toEqual(Array.from(w.terrain.heights));
    expect(Array.from(w2.terrain.tiles)).toEqual(Array.from(w.terrain.tiles));
    expect(w2.terrain.trees.length).toBe(w.terrain.trees.length);
    expect(w2.terrain.trees[0].x).toBeCloseTo(w.terrain.trees[0].x, 2);
    expect(w2.buildings.size).toBe(w.buildings.size);
  });
});
