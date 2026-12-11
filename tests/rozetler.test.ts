import { describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World, Zone } from '../src/sim/world';
import { yeniRozetler } from '../src/sim/rozetler';
import { ROZETLER, ROZET_SIRASI } from '../src/data/rozetler';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function town() {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(5, 30, 45), 2);
  w.zoneTiles(row(10, 29, 30), Zone.Residential);
  for (let k = 0; k < 30; k++) w.placeBuilding(10 + k, 29, 1);
  for (let n = 0; n < 40; n++) w.step();
  return w;
}

describe('değer rozetleri (Not 56)', () => {
  it('her rozetin tanımı var', () => {
    for (const id of ROZET_SIRASI) expect(ROZETLER[id].ad).toBeTruthy();
  });

  it('su dostu: kuraklıkta kampanya yapılınca', () => {
    const w = town();
    expect(yeniRozetler(w, w.rozetler)).not.toContain('suDostu');
    w.suDostu = 1;
    expect(yeniRozetler(w, w.rozetler)).toContain('suDostu');
  });

  it('saatte bir kazanılır, haber verilir, kayıtta kalır, bir kez kazanılır', () => {
    const w = town();
    w.suDostu = 1;
    for (let n = 0; n < TICKS_PER_HOUR; n++) w.step();
    expect(w.rozetler.has('suDostu')).toBe(true);
    expect(w.events.news.some((h) => h.text.includes('Su Dostu'))).toBe(true);
    expect(yeniRozetler(w, w.rozetler)).not.toContain('suDostu');
    const b = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(b.rozetler.has('suDostu')).toBe(true);
  });

  it('yeşil filiz: evlerin yanı yeşillenince', () => {
    const w = town();
    expect(w.population).toBeGreaterThanOrEqual(100);
    expect(yeniRozetler(w, w.rozetler)).not.toContain('filiz');
    for (let k = 0; k < 30; k += 3) w.placeDecor([[11 + k, 27]], 'susAgaci');
    w.placeService(20, 31, 'ruzgar');
    expect(yeniRozetler(w, w.rozetler)).toContain('filiz');
  });
});
