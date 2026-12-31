import { describe, expect, it } from 'vitest';
import { AracTuru } from '../src/data/araclar';
import { GarajView } from '../src/render/garajView';
import { KAMU_MODEL, itfaiye } from '../src/render/kamuModel';
import { disaridaki } from '../src/sim/garaj';
import { World } from '../src/sim/world';

const sehir = () => {
  const w = new World(42, 48, { flat: true }); w.rekor = 5000;
  w.placeRoads(Array.from({ length: 30 }, (_, k) => [5 + k, 20]), 1);
  expect(w.placeService(6, 18, 'itfaiye')).toBeTruthy();
  for (let k = 0; k < 6; k++) { w.zones[w.idx(24 + k, 19)] = 1; w.placeBuilding(24 + k, 19); }
  const ist = [...w.buildings.values()].find((b) => b.service === 'itfaiye')!, evler = [...w.buildings.values()].filter((b) => !b.service);
  return { w, ist, evler };
};

describe('itfaiye garajı (SORULAR 313)', () => {
  it('araç yangına gidince yeri boşalır, iş bitip dönünce dolar', () => {
    const { w, ist, evler } = sehir(), v = new GarajView(w), dur = () => { v.update(false); return v.sayi; };
    expect(dur()).toBe(2);
    const ev = w.events.start(evler[0], 'yangin');
    expect(ev.durum).toBe('yolda'); expect(dur()).toBe(1);
    let mudahale = false, son = -1;
    for (let k = 0; k < 6000 && son < 0; k++) {
      w.step();
      const olay = w.events.list.some((e) => e.id === ev.id);
      if (olay) { if (ev.durum === 'mudahale') mudahale = true; expect(disaridaki(w, ist, AracTuru.Itfaiye)).toBeGreaterThanOrEqual(1); } // işin ortasında garaja ışınlanmaz
      else if (!w.traffic.cars.some((c) => c.kind === AracTuru.Itfaiye) && !w.events.sahne.list.length) son = k;
    }
    expect(mudahale).toBe(true); expect(son).toBeGreaterThan(0);
    w.events.list.length = 0; expect(dur()).toBe(2);
  });

  it('üç yangında garaj eksiye düşmez; uzakta ve 1900de çizilmez; kapatınca araçlar modelde durur', () => {
    const { w, evler } = sehir(), v = new GarajView(w);
    for (const b of evler.slice(0, 3)) w.events.start(b, 'yangin');
    v.update(false); expect(v.sayi).toBe(0);
    w.events.list.length = 0; w.traffic.cars.length = 0;
    v.update(false); expect(v.sayi).toBe(2);
    v.update(true); expect(v.sayi).toBe(0);
    const bos = itfaiye().getAttribute('position').count;
    KAMU_MODEL.garaj = false; expect(itfaiye().getAttribute('position').count).toBeGreaterThan(bos); v.update(false); expect(v.sayi).toBe(0); KAMU_MODEL.garaj = true;
  });
});
