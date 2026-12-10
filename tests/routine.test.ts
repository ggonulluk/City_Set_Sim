import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { AracTuru } from '../src/data/araclar';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function town() {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(8, 30, 40), 2);
  w.zoneTiles(row(14, 29, 30), Zone.Residential);
  for (let k = 0; k < 30; k++) w.placeBuilding(14 + k, 29, 2);
  w.zoneTiles(row(30, 31, 6), Zone.Commercial);
  for (let k = 0; k < 6; k++) w.placeBuilding(30 + k, 31, 2);
  return w;
}
/** Belirli saatte başlat (1. gün). */
const at = (w: World, hour: number) => { w.tick = Math.round((hour - 7) * 150); w.step(); };
/** sec saniye boyunca görülen en çok araç sayısı (türe göre). */
const seen = (w: World, kind: number, sec: number) => {
  let m = 0;
  for (let k = 0; k < sec * 10; k++) { w.step(); m = Math.max(m, w.traffic.cars.filter((c) => c.kind === kind).length); }
  return m;
};

describe('gündelik araçlar', () => {
  it('okul servisi sabah çalışır, öğlen çalışmaz', () => {
    const a = town(); a.placeService(10, 31, 'okul'); at(a, 7.2);
    expect(seen(a, AracTuru.Servis, 40)).toBeGreaterThan(0);
    const b = town(); b.placeService(10, 31, 'okul'); at(b, 12);
    expect(seen(b, AracTuru.Servis, 40)).toBe(0);
  });

  it('belediye otobüsü ve çöp kamyonu sabah yolda; otobüs araba yolculuğunu azaltır', () => {
    const w = town(); w.placeService(10, 31, 'belediye'); at(w, 7.2);
    expect(w.traffic.transitShare).toBeCloseTo(0.05);
    let bus = 0, garbage = 0;
    for (let k = 0; k < 400; k++) {
      w.step();
      bus = Math.max(bus, w.traffic.cars.filter((c) => c.kind === AracTuru.Belediye).length);
      garbage = Math.max(garbage, w.traffic.cars.filter((c) => c.kind === AracTuru.Cop).length);
    }
    expect(bus).toBeGreaterThan(0);
    expect(garbage).toBeGreaterThan(0);
  });

  it('posta aracı ve kargo kamyoneti gündüz dağıtım yapar, gece çıkmaz (Not 37)', () => {
    const w = town(); w.placeService(10, 31, 'postane'); w.placeService(38, 32, 'kargo'); at(w, 10);
    expect(seen(w, AracTuru.Posta, 60)).toBeGreaterThan(0);
    expect(seen(w, AracTuru.Kargo, 30)).toBeGreaterThan(0);
    const n = town(); n.placeService(10, 31, 'postane'); at(n, 22);
    expect(seen(n, AracTuru.Posta, 30)).toBe(0);
  });

  it('şehir büyürken beton mikserleri inşaata gelir', () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(row(8, 30, 40), 2);
    w.zoneTiles(row(8, 29, 40), Zone.Residential);
    w.zoneTiles(row(8, 31, 20), Zone.Industrial);
    expect(seen(w, AracTuru.Mikser, 200)).toBeGreaterThan(0);
  });
});
