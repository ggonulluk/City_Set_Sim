import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { turizm } from '../src/sim/refah';
import { HIZMET_FIYAT, TURIZM } from '../src/data/ekonomi';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Evli küçük kasaba; edge: yol harita kenarına uzanır (şehir dışı bağlantısı). */
function town(edge: boolean) {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(edge ? row(0, 30, 50) : row(5, 30, 45), 2);
  w.zoneTiles(row(10, 29, 30), Zone.Residential);
  for (let k = 0; k < 30; k++) w.placeBuilding(10 + k, 29, 1);
  w.step();
  return w;
}

describe('turizm (Not 29)', () => {
  it('şehir dışına yol yoksa turist ve gelir yok', () => {
    const a = town(false), b = town(true);
    for (const w of [a, b]) expect(w.placeService(20, 31, 'muze')).toBe(true);
    expect(turizm(a).gelir).toBe(0);
    expect(turizm(a).bagli).toBe(false);
    expect(turizm(b).gelir).toBe(Math.round(HIZMET_FIYAT.muze.turizm! * TURIZM.gelirCarpan));
    expect(turizm(b).turist).toBeGreaterThan(0);
    expect(b.budgetPerDay().turizm).toBe(turizm(b).gelir);
  });

  it('aynı türde azalan getiri, farklı türde çeşit bonusu', () => {
    const w = town(true);
    w.placeService(20, 31, 'heykel');
    w.placeService(22, 31, 'heykel');
    expect(turizm(w).gelir).toBe(Math.round(HIZMET_FIYAT.heykel.turizm! * 1.5 * TURIZM.gelirCarpan));
    w.placeService(24, 31, 'saat');
    const base = HIZMET_FIYAT.heykel.turizm! * 1.5 + HIZMET_FIYAT.saat.turizm!;
    expect(turizm(w).gelir).toBe(Math.round(base * (1 + TURIZM.cesitBonus) * TURIZM.gelirCarpan));
  });
});

describe('refah (Not 26)', () => {
  it('0-100 arası; eğlence ve mutluluk yapıları refahı artırır', () => {
    const w = town(true);
    const r0 = w.refah;
    expect(r0.deger).toBeGreaterThanOrEqual(0);
    expect(r0.deger).toBeLessThanOrEqual(100);
    w.placeService(20, 31, 'sinema');
    w.placeService(26, 31, 'dondurma');
    w.placeService(30, 31, 'park');
    w.tick += 40;
    const r1 = w.refah;
    const p = (r: typeof r0, id: string) => r.parcalar.find((x) => x.id === id)!.puan;
    expect(p(r1, 'eglence')).toBeGreaterThan(p(r0, 'eglence'));
    expect(p(r1, 'mutluluk')).toBeGreaterThan(p(r0, 'mutluluk'));
    expect(r1.deger).toBeGreaterThan(r0.deger);
  });

  it('evlerin dibindeki konser salonu gürültü cezası verir', () => {
    const w = town(true);
    w.placeService(20, 31, 'konser');
    const g = w.refah.parcalar.find((x) => x.id === 'gurultu');
    expect(g).toBeDefined();
    expect(g!.puan).toBeLessThan(0);
  });
});
