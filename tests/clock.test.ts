import { describe, expect, it } from 'vitest';
import { World, TICKS_PER_SECOND } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';
import { GUN } from '../src/data/zaman';

const ticksPerHour = (GUN.saniye / 24) * TICKS_PER_SECOND;

describe('oyun saati', () => {
  it('yeni şehir sabah başlar, gün döner', () => {
    const w = new World(1, 64, { flat: true });
    expect(w.hour).toBeCloseTo(GUN.baslangicSaat);
    expect(w.day).toBe(1);
    w.tick = GUN.saniye * TICKS_PER_SECOND;
    expect(w.hour).toBeCloseTo(GUN.baslangicSaat);
    expect(w.day).toBe(2);
    w.tick += ticksPerHour * 2.5;
    expect(w.hour).toBeCloseTo(GUN.baslangicSaat + 2.5);
  });
});

describe('saate göre şehir hayatı', () => {
  /** Verilen saatte boş yollarla başlayıp bir oyun saati boyunca yola çıkan araç ve yaya. */
  function activity(hour: number) {
    const w = buildDemoCity();
    const base = Math.ceil(w.tick / (ticksPerHour * 24)) * ticksPerHour * 24; // ertesi günün başı
    w.tick = Math.round(base + (hour - GUN.baslangicSaat + 24) % 24 * ticksPerHour);
    w.traffic.cars = [];
    w.traffic.walkers = [];
    const done0 = w.traffic.tripsDone;
    let cars = 0, walkers = 0;
    for (let k = 0; k < ticksPerHour; k++) { w.step(); cars += w.traffic.cars.filter((c) => c.kind === 0).length; walkers += w.traffic.walkers.length; }
    return { cars: cars / ticksPerHour, walkers: walkers / ticksPerHour, trips: w.traffic.tripsDone - done0 + w.traffic.cars.length };
  }

  it('sabah zirvesinde gece yarısından çok daha fazla hareket var', () => {
    const peak = activity(8), night = activity(3);
    expect(peak.cars).toBeGreaterThan(night.cars * 4); // otomobiller; zirvede araç sınırı (maxCars) devreye girer
    expect(peak.walkers).toBeGreaterThan(night.walkers * 3); // boş başlayıp bir saatte dolar
  }, 20000); // iki deneme şehri kurar: yavaş CI sunucusunda 5 sn sınırına takılıyordu

  it('yayalar bir yere varıp kaybolur', () => {
    const w = buildDemoCity();
    const ids = new Set(w.traffic.walkers.map((p) => p.id));
    expect(ids.size).toBeGreaterThan(10);
    for (let k = 0; k < 600; k++) w.step();
    const still = w.traffic.walkers.filter((p) => ids.has(p.id)).length;
    expect(still).toBeLessThan(ids.size * 0.2); // çoğu hedefine vardı
  }, 20000);
});
