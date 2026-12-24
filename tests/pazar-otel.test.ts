import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { turizm } from '../src/sim/refah';
import { oteller, pazarGelir, pazarMusteri } from '../src/sim/pazarOtel';
import { OTEL, PAZAR } from '../src/data/pazarOtel';
import { HIZMET_FIYAT, TURIZM } from '../src/data/ekonomi';
import { YETERLI } from '../src/data/hizmetler';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
/** edge: yol harita kenarına uzanır. */
function town(edge: boolean, ev = 30) {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(edge ? row(0, 30, 50) : row(5, 30, 45), 2);
  w.zoneTiles(row(10, 29, ev), Zone.Residential);
  for (let k = 0; k < ev; k++) w.placeBuilding(10 + k, 29, 1);
  w.step();
  return w;
}
const durum = (w: World) => [...oteller(w).values()];

describe('otel (SORULAR 193)', () => {
  it('tek başına turist getirmez; gezilecek yer ve dış yol ister', () => {
    const w = town(true);
    expect(w.placeService(20, 31, 'otel')).toBe(true);
    expect(durum(w)).toEqual(['yerYok']);
    expect(turizm(w).gelir).toBe(0);
    const k = town(false);
    k.placeService(20, 31, 'otel'); k.placeService(22, 31, 'saat');
    expect(durum(k)).toEqual(['yolYok']);
  });

  it('gezilecek yerin turistini ve gelirini artırır; aynı türden ikinci yer yeni oteli doldurmaz', () => {
    const w = town(true);
    w.placeService(20, 31, 'saat');
    const once = turizm(w);
    w.placeService(24, 31, 'otel');
    expect(durum(w)).toEqual(['dolu']);
    expect(turizm(w).gelir).toBe(Math.round(HIZMET_FIYAT.saat.turizm! * (1 + OTEL.artis) * TURIZM.gelirCarpan));
    expect(turizm(w).turist).toBeGreaterThan(once.turist);
    w.placeService(26, 31, 'otel'); w.placeService(22, 31, 'saat');
    expect(durum(w)).toEqual(['dolu', 'yerYok']);
    w.placeService(28, 31, 'anit');
    expect(durum(w)).toEqual(['dolu', 'dolu']);
  });

  it('odası kadar: turisti çok şehirde otelin katkısı sınırlı', () => {
    const w = town(true), yer = ['lunapark', 'stadyum', 'muze', 'buyukAnit', 'avm'] as const;
    yer.forEach((id, k) => expect(w.placeService(10 + k * 4, 31, id), id).toBe(true));
    const once = turizm(w).turist;
    expect(once * OTEL.artis).toBeGreaterThan(OTEL.oda);
    w.placeService(32, 31, 'otel');
    expect(turizm(w).turist - once).toBe(OTEL.oda);
  });

  it('otel dikerek para basılmaz: en çok üçü dolar', () => {
    const w = town(true);
    (['saat', 'anit', 'heykel', 'muze', 'otel', 'otel', 'otel', 'otel'] as const).forEach((id, k) => expect(w.placeService(12 + k * 3, 31, id)).toBe(true));
    expect(durum(w)).toEqual(['dolu', 'dolu', 'dolu', 'cok']);
  });
});

describe('semt pazarı (SORULAR 193)', () => {
  it('geliri çevredeki evlerden; evsiz yerde kazanmaz, ikinci pazar daha az getirir', () => {
    const w = town(true, 12);
    expect(w.placeService(14, 31, 'pazar')).toBe(true);
    const b = w.buildingAt(14, 31)!;
    expect(pazarMusteri(w, b)).toBeGreaterThan(0);
    const bir = pazarGelir(w);
    expect(bir).toBe(Math.round(pazarMusteri(w, b) * PAZAR.gelir));
    w.placeService(17, 31, 'pazar');
    const iki = pazarGelir(w);
    expect(iki).toBeGreaterThan(bir);
    expect(iki).toBeLessThan(bir * 2);
    w.placeService(45, 31, 'pazar');
    expect(pazarGelir(w)).toBe(iki);
  });

  it('dükkânın ekonomi ihtiyacına ve evlere yarar, ekmeğin yerini tutmaz; kapsam saatle değişmez', () => {
    const w = town(true);
    w.placeService(14, 31, 'pazar');
    expect(w.coverageAt(15, 29, 'ekonomi')).toBeGreaterThanOrEqual(YETERLI);
    expect(w.coverageAt(15, 29, 'mutluluk')).toBeGreaterThan(0);
    expect(w.coverageAt(15, 29, 'gida')).toBe(0);
    const kap = w.coverageAt(15, 29, 'mutluluk'), acik = new Set<boolean>();
    for (let k = 0; k < 24 * 150; k += 1) { w.step(); if (k % 150 === 0) { acik.add(w.pazarAcik); expect(w.coverageAt(15, 29, 'mutluluk')).toBeGreaterThanOrEqual(kap); } }
    expect(acik.size).toBe(2);
  });

  it('bütçede kendi satırı var, serbest oyunda para yok', () => {
    const w = town(true);
    w.placeService(14, 31, 'pazar');
    expect(w.budgetPerDay().pazar).toBe(w.mode === 'serbest' ? 0 : pazarGelir(w));
    w.mode = 'simulasyon';
    expect(w.budgetPerDay().pazar).toBe(pazarGelir(w));
  });
});
