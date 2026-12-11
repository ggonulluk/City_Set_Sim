import { describe, expect, it } from 'vitest';
import { generateTerrain } from '../src/sim/terrain';
import { MAX_DEPTH, waterDepthData } from '../src/render/water';

describe('su derinliği dokusu', () => {
  it('karada 0, suda derinlikle artar, sınırda kalır', () => {
    const t = generateTerrain(42, 32);
    const { data, w } = waterDepthData(t, null);
    expect(w).toBe(33);
    let land = 0;
    for (let k = 0; k < data.length; k++) {
      const h = t.heights[k];
      const d = Math.min(MAX_DEPTH, Math.max(0, t.waterLevel - h));
      expect(Math.abs(data[k] - Math.round((d / MAX_DEPTH) * 255))).toBeLessThanOrEqual(1);
      if (d === 0) land++;
    }
    expect(land).toBeGreaterThan(0);
  });
});
