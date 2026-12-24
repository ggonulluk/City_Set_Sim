import { describe, expect, it } from 'vitest';
import { dilimTuru, havaAt, islaklikAdim, sabahSisi } from '../src/sim/hava';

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
    // Kar Aralık-Mart (SORULAR 185): Mart'ta hem kar hem yağmur; Nisan-Kasım kar yok
    { const c = say(0); expect(c.kar).toBeGreaterThan(0); expect(c.yagmur).toBeGreaterThan(c.kar); }
    for (let m = 1; m <= 8; m++) expect(say(m).kar).toBe(0);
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
  it('sis yalnızca yağışsız sabahlarda, yazın ve ilk gün yok, sıçramadan çöker ve dağılır', () => {
    let sisli = 0;
    for (let gun = 1; gun < 300; gun++) for (let s = 0; s < 23.9; s += 0.1) {
      const h = havaAt(9, gun, s, 8);
      expect(sabahSisi(9, gun, s, 4)).toBe(0);
      expect(Math.abs(sabahSisi(9, gun, s + 0.1, 8) - h.sis)).toBeLessThan(0.15);
      if (h.sis > 0) { if (h.sis === 1) sisli++; expect(gun).toBeGreaterThan(1); expect(s).toBeGreaterThan(4); expect(s).toBeLessThan(10); expect(h.yagmur + h.kar).toBeLessThan(0.99); expect(['yagmur', 'kar']).not.toContain(h.tur); }
    }
    expect(sisli).toBeGreaterThan(0);
  });

  it('yol yağmurda çabuk ıslanır, dindikten sonra yavaş kurur', () => {
    let x = 0, islan = 0, kuru = 0;
    while (x < 1 && islan < 99) { x = islaklikAdim(x, 1, 0.1); islan++; }
    while (x > 0 && kuru < 99) { x = islaklikAdim(x, 0, 0.1); kuru++; }
    expect(islan).toBeLessThan(6);
    expect(kuru).toBeGreaterThan(20);
    expect(kuru).toBeLessThan(30);
    expect(islaklikAdim(0.5, 0, -3)).toBe(0.5); // saat geri giderse kurumaz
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
