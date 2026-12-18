import { describe, expect, it } from 'vitest';
import { DUVAR, duvarRengi, mahalleAilesi, PALET_1900, PALET_1950, PALET_GUNUMUZ } from '../src/render/duvarRenk';

const paletler = { gunumuz: PALET_GUNUMUZ, '1950': PALET_1950, '1900': PALET_1900 };

describe('duvar renkleri (Not 105)', () => {
  it('her çağ ve bölgede 16 geçerli renk var', () => {
    for (const p of Object.values(paletler)) for (const z of [1, 2, 3] as const) {
      expect(p[z]).toHaveLength(16);
      for (const c of p[z]) expect(c).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('aynı bina hep aynı rengi alır (seviye atlayınca değişmez)', () => {
    expect(duvarRengi(PALET_GUNUMUZ, 1, 42, 10, 12)).toBe(duvarRengi(PALET_GUNUMUZ, 1, 42, 10, 12));
  });

  it('bir şehirde renk çeşitliliği yüksek, mahalle tonu baskın', () => {
    const say = new Map<string, number>();
    let ayni = 0, n = 0;
    for (let id = 0; id < 2000; id++) {
      const i = id % 64, j = Math.floor(id / 64);
      const c = duvarRengi(PALET_GUNUMUZ, 1, id, i, j);
      say.set(c, (say.get(c) ?? 0) + 1);
      const aile = Math.floor(PALET_GUNUMUZ[1].indexOf(c) / 4);
      if (aile === mahalleAilesi(i, j, 1)) ayni++;
      n++;
    }
    expect(say.size).toBe(16); // hepsi kullanılıyor
    expect(Math.max(...say.values()) / n).toBeLessThan(0.15); // tek renk baskın değil
    const oran = ayni / n; // uyum + rastgelenin aynı aileye düşmesi ≈ 0.7 + 0.3/4
    expect(oran).toBeGreaterThan(DUVAR.uyum);
    expect(oran).toBeLessThan(0.85);
  });

  it('mahalleler farklı ailelere yatkın', () => {
    const aileler = new Set<number>();
    for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) aileler.add(mahalleAilesi(a * 8, b * 8, 1));
    expect(aileler.size).toBe(4);
  });
});
