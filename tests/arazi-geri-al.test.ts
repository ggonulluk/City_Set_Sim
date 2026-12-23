import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { buildDemoCity } from '../src/sim/demo';
import { GeriAl } from '../src/sim/undo';
import { ormanYeri } from '../src/sim/orman';
import { World } from '../src/sim/world';
import { EditTool } from '../src/ui/editTool';

/** Not 55 + SORULAR 191: şehirde arazi vuruşu da ortak geri al listesinde; adımlar tek tek, sırayla geri alınır. */
describe('arazi aracında geri al', () => {
  /** main.ts'deki basma ve bırakma sırası. */
  const vurus = (g: GeriAl, w: World, tool: EditTool, son?: () => void) => {
    g.before(w);
    tool.begin(new THREE.Vector2()); son?.(); tool.end();
    if (tool.degisti) g.commit(w); else g.cancel();
  };

  it('bina boya, orman dik: geri al yalnız ormanı, ikincisi boyayı alır', () => {
    const w = buildDemoCity(), g = new GeriAl(), b = [...w.buildings.values()].find((x) => x.zone)!;
    const renk = b.renk, agac = w.terrain.trees.length;
    g.before(w); w.boyaBina(b.i, b.j, 3); g.commit(w);
    const [i, j] = ormanYeri(w)!, tool = new EditTool(w, () => ({ i, j }), true);
    tool.brush = 'orman'; tool.size = 2;
    vurus(g, w, tool);
    expect(w.terrain.trees.length).toBeGreaterThan(agac);
    const w1 = g.undo(w)!;
    expect(w1.terrain.trees.length).toBe(agac);
    expect(w1.buildingAt(b.i, b.j)!.renk).toBe(3);
    const w2 = g.undo(w1)!;
    expect(w2.buildingAt(b.i, b.j)!.renk ?? 0).toBe(renk ?? 0);
  });

  it('yükseltme: arazi aynen, para tam geri gelir; üstüne yol yapılmışsa önce yol gider', () => {
    const w = new World(6, 32, { flat: true }), g = new GeriAl();
    w.mode = 'simulasyon'; w.money = 1e6;
    const once = w.terrain.heights.slice(), tool = new EditTool(w, () => ({ i: 12, j: 12 }), true);
    tool.brush = 'yukselt';
    vurus(g, w, tool);
    expect(w.money).toBeLessThan(1e6);
    const kazi = w.terrain.heights.slice();
    g.before(w); w.placeRoads([[3, 3], [4, 3], [5, 3]]); g.commit(w);
    const w1 = g.undo(w)!;
    expect(w1.isRoad(4, 3)).toBe(false);
    expect([...w1.terrain.heights]).toEqual([...kazi]);
    const w2 = g.undo(w1)!;
    expect([...w2.terrain.heights]).toEqual([...once]);
    expect(w2.money).toBe(1e6);
  });

  it('kum boyası geri alınır', () => {
    const w = new World(5, 32, { flat: true }), g = new GeriAl();
    const tool = new EditTool(w, () => ({ i: 10, j: 10, x: 10.5, z: 10.5 }), true);
    tool.brush = 'kum';
    vurus(g, w, tool);
    expect(w.terrain.paintFine?.some((v) => v)).toBe(true);
    expect(g.undo(w)!.terrain.paintFine?.some((v) => v) ?? false).toBe(false);
  });

  it('bir şey değiştirmeyen vuruş ya da parası yetmeyen rampa adım bırakmaz', () => {
    const w = new World(6, 32, { flat: true }), g = new GeriAl();
    w.mode = 'simulasyon'; w.money = 0;
    let at = { i: 12, j: 12 };
    const tool = new EditTool(w, () => at, true);
    tool.brush = 'temizle';
    vurus(g, w, tool);
    tool.brush = 'yukselt';
    vurus(g, w, tool);
    tool.brush = 'rampa';
    vurus(g, w, tool, () => { at = { i: 16, j: 12 }; tool.move(new THREE.Vector2()); });
    expect(g.size).toBe(0);
  });

  it('atölyenin kendi geri al listesi sürer', () => {
    const w = new World(6, 32, { flat: true }), once = w.terrain.heights.slice();
    const tool = new EditTool(w, () => ({ i: 12, j: 12 }));
    tool.begin(new THREE.Vector2()); tool.end();
    expect(tool.canUndo).toBe(true);
    expect(tool.undo()).toBe(true);
    expect([...w.terrain.heights]).toEqual([...once]);
  });
});
