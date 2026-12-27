import { afterEach, describe, expect, it } from 'vitest';
import { TAKVIM, TARIH, onemliGun, takvimAt } from '../src/data/takvim';

afterEach(() => { TARIH.acik = true; });
describe('önemli günde tarih (SORULAR 251)', () => {
  it('yalnızca önemli günün ayında gün yazar', () => {
    expect(Array.from({ length: 12 }, (_, ay) => onemliGun(ay, 2026)))
      .toEqual([undefined, 23, undefined, undefined, undefined, undefined, undefined, 29, undefined, 31, 1, undefined]);
  });
  it('bayram henüz yokken yazmaz; kapalıyken hiç yazmaz', () => {
    expect([onemliGun(1, 1928), onemliGun(1, 1929), onemliGun(7, 1924), onemliGun(7, 1925)]).toEqual([undefined, 23, undefined, 29]);
    TARIH.acik = false;
    expect(onemliGun(1, 2026)).toBeUndefined();
  });
  it('olayın değdiği her ayın günü yazılı, aynı ayda iki önemli gün yok', () => {
    const hepsi: number[] = [];
    for (const o of TAKVIM) {
      const aylar = new Set<number>();
      for (let t = o.bas; t < o.bit; t++) aylar.add(Math.floor(t / 24));
      expect(o.tarih.map(([a]) => a)).toEqual([...aylar]);
      hepsi.push(...aylar);
    }
    expect(new Set(hepsi).size).toBe(hepsi.length);
    expect(takvimAt(1, 12, 2026)?.tarih).toEqual([[1, 23]]);
  });
});
