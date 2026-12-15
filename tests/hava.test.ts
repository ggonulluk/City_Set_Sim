import { describe, expect, it } from 'vitest';
import { dilimTuru, havaAt } from '../src/sim/hava';

describe('hava olayları (Not 50)', () => {
  it('aynı tohum ve saatte hep aynı hava; yeni şehir açık başlar', () => {
    expect(havaAt(7, 3, 13.2, 1)).toEqual(havaAt(7, 3, 13.2, 1));
    expect(havaAt(7, 1, 3, 0).tur).toBe('acik');
  });
  it('kar yalnızca kışın, yağmur kışın yok; dağılım makul', () => {
    const say = (m: number) => {
      const c = { acik: 0, bulutlu: 0, yagmur: 0, kar: 0 };
      for (let d = 1; d < 2000; d++) c[dilimTuru(11, d, m)]++;
      return c;
    };
    // Not 70: ay sırası 0 Mart .. 11 Şubat
    const yaz = say(4), kis = say(10);
    expect(yaz.kar).toBe(0);
    expect(kis.yagmur).toBe(0);
    expect(kis.kar).toBeGreaterThan(400);
    expect(yaz.acik).toBeGreaterThan(yaz.yagmur * 4);
    // Geçiş ayları karışık: Mart'ta ve Kasım'da hem kar hem yağmur; Nisan-Ekim kar yok
    for (const m of [0, 8]) { const c = say(m); expect(c.kar).toBeGreaterThan(0); expect(c.yagmur).toBeGreaterThan(c.kar); }
    for (let m = 1; m <= 7; m++) expect(say(m).kar).toBe(0);
  });
  it('dilim sınırında sıçrama yok (yumuşak geçiş)', () => {
    for (let gun = 1; gun < 40; gun++) for (let s = 0; s < 24; s += 0.05) {
      const a = havaAt(5, gun, s, 2), b = havaAt(5, gun, Math.min(23.999, s + 0.05), 2);
      expect(Math.abs(a.bulut - b.bulut)).toBeLessThan(0.15);
      expect(Math.abs(a.yagmur - b.yagmur)).toBeLessThan(0.15);
      expect(a.gokkusagi).toBeGreaterThanOrEqual(0);
      expect(a.gokkusagi).toBeLessThanOrEqual(1);
    }
  });
  it('gökkuşağı yalnızca yağmurdan sonra açan gündüz havasında', () => {
    let seen = 0;
    for (let gun = 2; gun < 400; gun++) for (let s = 0; s < 24; s += 0.25) {
      const h = havaAt(9, gun, s, 0);
      if (h.gokkusagi > 0) { seen++; expect(h.tur).toBe('acik'); expect(s).toBeGreaterThanOrEqual(7); expect(s).toBeLessThanOrEqual(18); }
    }
    expect(seen).toBeGreaterThan(0);
  });
});
