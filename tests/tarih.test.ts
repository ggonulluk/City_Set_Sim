import { describe, expect, it } from 'vitest';
import { TAKVIM, ayUzunlugu, ayinGunu, takvimAt } from '../src/data/takvim';

const ADIM = 1 / 60;
describe('takvimde görünen gün (SORULAR 251)', () => {
  it('her ay 1’den son güne kadar hiç gün atlamadan ve geri gitmeden ilerler', () => {
    for (const yil of [1900, 1928, 1950, 2025]) for (let ay = 0; ay < 12; ay++) {
      let once = 1;
      expect(ayinGunu(ay, 0, yil)).toBe(1);
      for (let h = 0; h < 24; h += ADIM) {
        const g = ayinGunu(ay, h, yil);
        expect(g - once === 0 || g - once === 1, `${yil}/${ay} ${h}: ${once} → ${g}`).toBe(true);
        once = g;
      }
      expect(once).toBe(ayUzunlugu(ay, yil));
    }
  });
  it('özel gün boyunca tarih o günde bekler, yalnızca o sürede o gündür', () => {
    for (const o of TAKVIM) for (const [ay, gun] of o.tarih) for (let h = ADIM / 2; h < 24; h += ADIM) {
      expect(ayinGunu(ay, h, 2026) === gun).toBe(takvimAt(ay, h, 2026)?.id === o.id);
    }
    expect(ayinGunu(1, 14, 2026)).toBe(23);
    expect(ayinGunu(7, 20, 2026)).toBe(29);
    expect([ayinGunu(9, 23.9, 2026), ayinGunu(10, 0, 2027)]).toEqual([31, 1]);
  });
  it('olayın değdiği her ayın günü yazılı', () => {
    for (const o of TAKVIM) {
      const aylar = new Set<number>();
      for (let t = o.bas; t < o.bit; t++) aylar.add(Math.floor(t / 24));
      expect(o.tarih.map(([a]) => a)).toEqual([...aylar]);
    }
  });
  it('bayram henüz yokken tarih beklemez; Şubat artık yılda 29 gün', () => {
    expect(ayinGunu(1, 20, 1900)).not.toBe(23);
    expect([ayUzunlugu(11, 1900), ayUzunlugu(11, 1952), ayUzunlugu(11, 2000), ayUzunlugu(11, 2026)]).toEqual([28, 29, 29, 28]);
  });
});
