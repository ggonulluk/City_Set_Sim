import { describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import { TOPLU, TOPLU_METIN } from '../src/data/topluTasima';
import { World, type Building } from '../src/sim/world';
import { durakSozu } from '../src/ui/advisorPanel';
import { durakEylem, rayGorevEylem } from '../src/sim/durak';

function ev(w: World, i: number, j: number, level: 1 | 2 | 3) {
  const b: Building = { id: 100000 + w.idx(i, j), i, j, zone: 1, level, facing: 0, variant: 0, bornTick: 0 };
  w.buildings.set(w.idx(i, j), b);
  w.version.buildings++;
}

describe('durak ağı (SORULAR 148)', () => {
  it('deneme şehrinde evlerin bir kısmı durağa yakın, kalanına yer önerilir', () => {
    const w = buildDemoCity();
    for (let k = 0; k < 40; k++) w.step();
    const d = w.traffic.durakAgi;
    expect(d.durak).toBeGreaterThan(1);
    expect(d.oran).toBeGreaterThan(0.1);
    expect(d.oran).toBeLessThan(0.9);
    expect(w.buildingAt(d.uzak!.i, d.uzak!.j)?.zone).toBe(1);
  });

  it('durak yokken pay sıfır; öneri en kalabalık mahalleyi gösterir', () => {
    const w = new World(1, 48, { flat: true });
    ev(w, 5, 5, 3);
    for (const [i, j] of [[30, 30], [31, 30], [32, 31]]) ev(w, i, j, 3);
    for (let k = 0; k < 40; k++) w.step();
    const d = w.traffic.durakAgi;
    expect([d.durak, d.oran]).toEqual([0, 0]);
    expect(d.uzak!.i).toBeGreaterThanOrEqual(30);
  });

  it('cümle duruma göre seçilir ve sayı içermez', () => {
    expect(durakSozu({ durak: 0, oran: 0, uzak: null })).toBe(TOPLU_METIN.yok);
    expect(durakSozu({ durak: 2, oran: TOPLU.yeter - 0.01, uzak: null })).toBe(TOPLU_METIN.az);
    expect(durakSozu({ durak: 2, oran: TOPLU.yeter, uzak: null })).toBe(TOPLU_METIN.yeterli);
    for (const s of Object.values(TOPLU_METIN)) expect(s).not.toMatch(/\d/);
  });
});

describe('durak yönlendirmesi (SORULAR 169)', () => {
  const cadde = () => { const w = new World(1, 48, { flat: true }); w.placeRoads(Array.from({ length: 40 }, (_, k) => [4 + k, 20] as [number, number]), 2); return w; };
  it('mahallenin yanında ray yoksa önce tramvay açılır ve söylenir; ray döşenince ray durağı', () => {
    const w = cadde();
    w.traffic.durakAgi = { durak: 0, oran: 0, uzak: { i: 12, j: 22 } };
    expect(durakEylem(w)).toMatchObject({ ray: 2, soz: TOPLU_METIN.rayYok });
    expect(w.placeRails(Array.from({ length: 10 }, (_, k) => [8 + k, 20] as [number, number]), 2)).toBe(10);
    expect(durakEylem(w)).toEqual({ arac: 'ray', ray: 4 });
    w.traffic.durakAgi = { durak: 0, oran: 0, uzak: { i: 40, j: 22 } };
    expect(durakEylem(w).ray).toBe(2);
  });
  it('tanıtım görevi: hat çizilince 👉 durağa geçer', () => {
    const w = cadde(), e = rayGorevEylem(w, 2);
    expect(e().ray).toBe(2);
    w.placeRails(Array.from({ length: 10 }, (_, k) => [8 + k, 20] as [number, number]), 2);
    expect(e().ray).toBe(4);
  });
});
