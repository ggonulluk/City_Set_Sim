import { describe, expect, it } from 'vitest';
import { kanatAcisi, leylekModel } from '../src/render/leylek';
import { GOC } from '../src/data/goc';

describe('leylek modeli (SORULAR 197)', () => {
  const g = leylekModel(), p = g.getAttribute('position'), n = g.getAttribute('normal'), k = g.getAttribute('kanat');

  it('üçgen bütçesinde (en çok 600), sürü 16 bini aşmaz; iki yanı eşit', () => {
    const uc = p.count / 3;
    expect(uc).toBeLessThanOrEqual(600);
    expect(uc * GOC.sayi).toBeLessThanOrEqual(16000);
    let en = 0, az = 0;
    for (let i = 0; i < p.count; i++) { en = Math.max(en, p.getZ(i)); az = Math.min(az, p.getZ(i)); }
    expect(en).toBeCloseTo(-az, 5);
  });

  it('kanadın üst yüzü iki yanda da yukarı bakar; gövde bükülmez', () => {
    for (let i = 0; i < p.count; i++) {
      expect([p.getX(i), n.getX(i), n.getY(i), n.getZ(i)].every(Number.isFinite)).toBe(true);
      if (k.getX(i) > 0) expect(n.getY(i)).toBeGreaterThan(0);
      if (Math.abs(p.getX(i)) > 0.15) expect(k.getX(i)).toBe(0);
    }
  });

  it('çoğunlukla süzülür, arada çırpar; sıçramadan hareket eder', () => {
    let suzul = 0, en = 0, N = 0;
    for (let l = 0; l < 6; l++) for (let t = 0; t < 60; t += 1 / 60) {
      const [a, b] = kanatAcisi(l, t), [c, d] = kanatAcisi(l, t + 1 / 60);
      expect(Math.max(Math.abs(c - a), Math.abs(d - b))).toBeLessThan(0.16);
      N++; en = Math.max(en, b); if (Math.abs(a - 0.07) < 0.01) suzul++;
    }
    expect(suzul / N).toBeGreaterThan(0.5);
    expect(en).toBeGreaterThan(0.6);
  });
});
