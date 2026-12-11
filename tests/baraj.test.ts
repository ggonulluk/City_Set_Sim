import { describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World, Zone } from '../src/sim/world';
import { SU } from '../src/data/su';
import { HIZMETLER } from '../src/data/hizmetler';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function town() {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(8, 30, 40), 2);
  w.zoneTiles(row(14, 29, 30), Zone.Residential);
  for (let k = 0; k < 30; k++) w.placeBuilding(14 + k, 29, 1);
  for (let n = 0; n < 40; n++) w.step();
  return w;
}

describe('baraj ve yağmur suyu deposu (Not 57)', () => {
  it('üretim dolulukla değişir', () => {
    const w = town();
    expect(w.placeService(10, 31, 'yagmurdeposu')).toBe(true);
    const tam = HIZMETLER.yagmurdeposu.uretim!.su!;
    w.baraj = 1; for (let n = 0; n < 40; n++) w.step();
    expect(w.supply.su.uretim).toBeCloseTo(tam, 0);
    w.baraj = 0.5; for (let n = 0; n < 40; n++) w.step();
    expect(w.supply.su.uretim).toBeCloseTo(tam * (SU.baraj.taban + (1 - SU.baraj.taban) * 0.5), 0);
  });

  it('kuru havada azalır, kampanya boşalmayı yavaşlatır, kayıtta kalır', () => {
    const a = town(), b = town();
    for (const w of [a, b]) { w.placeService(10, 31, 'yagmurdeposu'); w.baraj = 0.35; }
    b.suKampanya();
    for (let n = 0; n < 6 * TICKS_PER_HOUR; n++) { a.step(); b.step(); }
    expect(a.baraj).toBeLessThan(0.35);
    expect(b.baraj).toBeGreaterThan(a.baraj);
    expect(World.fromSave(JSON.parse(JSON.stringify(a.toSave()))).baraj).toBeCloseTo(a.baraj, 2);
  });
});

describe('boru sızıntısı (Not 56)', () => {
  it('sızıntı varken tüketim artar, tamirle düzelir', () => {
    const w = town();
    w.placeService(8, 31, 'belediye');
    const once = w.supply.su.tuketim;
    const ev = w.events.start(w.buildingAt(30, 29)!, 'sizinti', 30);
    for (let n = 0; n < 40; n++) w.step();
    expect(w.supply.su.tuketim).toBeCloseTo(once * (1 + SU.sizinti), 0);
    w.events.choose(ev, 'belediye');
    for (let s = 0; s < 150 && w.events.list.includes(ev); s++) for (let n = 0; n < 10; n++) w.step();
    expect(w.events.list.includes(ev)).toBe(false);
    for (let n = 0; n < 40; n++) w.step();
    expect(w.supply.su.tuketim).toBeCloseTo(once, 0);
  });
});
