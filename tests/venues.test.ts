import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { AracTuru, OTOGAR } from '../src/data/araclar';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Harita kenarına bağlı yol (şehir dışı) ve evler. */
function town() {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(0, 30, 50), 2);
  w.zoneTiles(row(10, 29, 30), Zone.Residential);
  for (let k = 0; k < 30; k++) w.placeBuilding(10 + k, 29, 2);
  // Dükkânlar dolu: ticaret talebi tavana vurmasın
  w.zoneTiles(row(30, 31, 6), Zone.Commercial);
  for (let k = 0; k < 6; k++) w.placeBuilding(30 + k, 31, 3);
  return w;
}
const run = (w: World, sec: number) => { for (let k = 0; k < sec * 10; k++) w.step(); };

describe('otogar, lunapark, stadyum', () => {
  it('otogar şehirlerarası otobüs çalıştırır ve ticaret talebini artırır', () => {
    const a = town(), b = town();
    expect(b.placeService(20, 31, 'otogar')).toBe(true);
    expect(b.traffic.connected).toBe(true);
    // Talep hemen hesaplanır (aynı nüfus ve dükkânla)
    run(a, 5); run(b, 5);
    expect(Math.abs(b.demand.c)).toBeLessThan(1); // tavanda değil
    expect(b.demand.c - a.demand.c).toBeCloseTo(OTOGAR.talepTicaret, 2);
    let buses = 0;
    for (let s = 0; s < 60; s++) { run(b, 1); buses = Math.max(buses, b.traffic.cars.filter((c) => c.kind === AracTuru.Otobus).length); }
    expect(buses).toBeGreaterThan(0);
  });

  it('lunapark geniş alana mutluluk verir', () => {
    const w = town();
    expect(w.placeService(20, 31, 'lunapark')).toBe(true);
    expect(w.coverageAt(40, 29, 'mutluluk')).toBeGreaterThan(0.25);
  });

  it('maç akşamı yolculuklar stadyuma akar ve haber çıkar', () => {
    const w = town();
    expect(w.placeService(20, 31, 'stadyum')).toBe(true);
    const st = w.buildingAt(21, 32)!;
    w.tick = 5400; // 2. gün 19:00
    w.step();
    expect(w.day).toBe(2);
    expect(w.traffic.matchOn).toBe(true);
    const target = w.roadAccess(st);
    let toStadium = 0;
    for (let s = 0; s < 30; s++) { run(w, 1); toStadium = Math.max(toStadium, w.traffic.cars.filter((c) => c.path[c.path.length - 1] === target).length); }
    expect(toStadium).toBeGreaterThan(2);
    expect(w.events.news.some((n) => n.text.includes('maç'))).toBe(true);
    w.tick = 3600 + 6 * 150; // 2. gün 13:00: maç yok
    expect(w.traffic.matchOn).toBe(false);
  });
});
