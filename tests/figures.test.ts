import { describe, expect, it } from 'vitest';
import { roundVehicles, walkerModel } from '../src/render/figures';

describe('görsel paket: yuvarlak modeller', () => {
  it('yaya uzuv özniteliği taşır: iki bacak, iki kol, boyanmayan parçalar', () => {
    const g = walkerModel();
    const l = g.getAttribute('limb');
    expect(l.itemSize).toBe(2);
    const codes = new Set<number>(), keep = new Set<number>();
    for (let k = 0; k < l.count; k++) { codes.add(l.getX(k)); keep.add(l.getY(k)); }
    expect([...codes].sort((a, b) => a - b)).toEqual([-2, -1, 0, 1, 2]);
    expect(keep).toEqual(new Set([0, 1]));
  });

  it('araçlar eski kutu modellerle aynı tabanda durur ve makul boyutta', () => {
    for (const [ad, g] of Object.entries(roundVehicles())) {
      g.computeBoundingBox();
      const b = g.boundingBox!;
      expect(b.min.y, ad).toBeCloseTo(0.012, 3);
      expect(b.max.y, ad).toBeLessThan(0.25);
      expect(g.getAttribute('position').count / 3, ad).toBeLessThan(6000);
      // Cam, tekerlek, far kendi renginde (keep = 1), gövde araç rengini alır (keep = 0)
      const l = g.getAttribute('limb'), keep = new Set<number>();
      for (let k = 0; k < l.count; k++) keep.add(l.getY(k));
      expect(keep, ad).toEqual(new Set([0, 1]));
    }
  });
});
