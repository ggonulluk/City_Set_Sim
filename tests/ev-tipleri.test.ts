import { describe, expect, it } from 'vitest';
import { TIP_SAYISI, TIPLER } from '../src/render/buildingView';
import { hash2 } from '../src/sim/rng';

describe('ev tipleri (Not 51)', () => {
  it('günümüz evlerinin her seviyesinde ana model + 3 tip, geometri geçerli', () => {
    for (const lv of [1, 2, 3]) for (let n = 1; n < TIP_SAYISI; n++) {
      const g = TIPLER[`konut-${lv}~${n}`]();
      const p = g.getAttribute('position').array as Float32Array;
      expect(p.length).toBeGreaterThan(0);
      expect(p.every(Number.isFinite)).toBe(true);
      g.computeBoundingBox();
      // kare dışına taşmaz
      expect(Math.max(-g.boundingBox!.min.x, g.boundingBox!.max.x, -g.boundingBox!.min.z, g.boundingBox!.max.z)).toBeLessThanOrEqual(0.5);
    }
  });
  it('tip seçimi kareye göre dengeli dağılır', () => {
    const c = new Array(TIP_SAYISI).fill(0);
    for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) c[Math.floor(hash2(i, j, 51) * TIP_SAYISI)]++;
    for (const n of c) expect(n).toBeGreaterThan(1600 / TIP_SAYISI * 0.8);
  });
});
