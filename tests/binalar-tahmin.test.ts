import { describe, expect, it } from 'vitest';
import { BOLGE_TAHMIN, bolgeTahmin } from '../src/data/binalar';
import { World, Zone } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';
import { TICKS_PER_HOUR } from '../src/sim/world';

describe('bölge tahmini (Not 147)', () => {
  it('yoğunluk nüfusu belirler: şehir > kasaba > kırsal, kareyle artar', () => {
    const [sehir, kasaba, kirsal] = ([0, 1, 2] as const).map((y) => bolgeTahmin(Zone.Residential, y, 10));
    expect([sehir, kasaba, kirsal]).toEqual([300, 120, 40]);
    expect(BOLGE_TAHMIN.kisi(sehir)).toContain('300');
  });
  it('tahmin gerçek: bütün evler en üst seviyedeyken nüfus o kadar', () => {
    const w = new World(5, 64, { flat: true });
    w.terrain.trees = [];
    const kare = Array.from({ length: 10 }, (_, k) => [10 + k, 29] as [number, number]);
    w.placeRoads(kare.map(([i]) => [i, 30] as [number, number]), 1);
    w.zoneTiles(kare, Zone.Residential, 1);
    for (const [i, j] of kare) w.placeBuilding(i, j, 2);
    for (let k = 0; k < 40; k++) w.step(); // sayım seyrek güncellenir
    expect(w.population).toBe(bolgeTahmin(Zone.Residential, 1, 10));
  });
  it('büyüyen ev artışını yazar, okuyan yoksa birikmez', () => {
    const w = buildDemoCity();
    for (const b of w.buildings.values()) if (b.zone === Zone.Residential) { b.level = 1; b.bornTick = -1e6; }
    for (let k = 0; k < TICKS_PER_HOUR * 24; k++) w.step();
    expect(w.nufusIzleri.length).toBeGreaterThan(0);
    expect(w.nufusIzleri.length).toBeLessThanOrEqual(12);
    expect(w.nufusIzleri.every((n) => n.kisi === 8 || n.kisi === 18)).toBe(true);
  }, 60000);
});
