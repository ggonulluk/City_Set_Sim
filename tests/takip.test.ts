import { describe, expect, it } from 'vitest';
import { AracTuru } from '../src/data/araclar';
import { TAKIP } from '../src/data/takip';
import { amacOf, enYakinAday, ilerlemeOf, takipKart } from '../src/sim/takip';
import { World } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';

describe('takip modu', () => {
  it('amacı olmayan araç türünden tahmin edilir', () => {
    expect(amacOf(AracTuru.Cop)).toBe('cop');
    expect(amacOf(AracTuru.Itfaiye)).toBe('gorev');
    expect(amacOf(AracTuru.Kargo, 'bugday')).toBe('bugday');
  });

  it('varınca metin değişir, zincir bir adım ilerler', () => {
    const yolda = takipKart('arac', AracTuru.Kargo, 'bugday', 0.4, false);
    expect(yolda.metin).toBe(TAKIP.bugday.yolda);
    expect(yolda.zincir!.simdi).toBe(0);
    const vardi = takipKart('arac', AracTuru.Kargo, 'bugday', 0.4, true);
    expect(vardi.metin).toBe(TAKIP.bugday.vardi);
    expect(vardi.zincir!.simdi).toBe(1);
    expect(vardi.ilerleme).toBe(1);
    expect(takipKart('yaya', null, 'yayaIs', 0.5, false).ad).toBe('Yaya');
  });

  it('ilerleme ve en yakın aday', () => {
    expect(ilerlemeOf(10, 5, 0)).toBeCloseTo(0.5);
    expect(ilerlemeOf(1, 0, 0)).toBe(1);
    const a = [{ x: 0, y: 0, v: 'a' }, { x: 0.1, y: 0, v: 'b' }];
    expect(enYakinAday(a, 0.08, 0, 1, 0.05)).toBe('b');
    expect(enYakinAday(a, 0.5, 0.5, 1, 0.05)).toBeNull();
  });

  it('okunan metinlerde sayı yok', () => {
    for (const t of Object.values(TAKIP)) expect(/\d/.test(t.yolda + t.vardi)).toBe(false);
  });

  it('deneme şehrinde araç ve yayaların çoğunun amacı belli', () => {
    const w = buildDemoCity();
    w.tick = (8 - 7) * 150; // sabah
    for (let n = 0; n < 1500; n++) w.step();
    const cars = w.traffic.cars, walkers = w.traffic.walkers;
    expect(cars.length).toBeGreaterThan(5);
    expect(cars.filter((c) => c.amac).length / cars.length).toBeGreaterThan(0.9);
    expect(walkers.every((p) => p.amac)).toBe(true);
    expect(w).toBeInstanceOf(World);
  });
});
