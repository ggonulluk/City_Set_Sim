import { describe, expect, it } from 'vitest';
import { TIP_SAYISI, TIPLER, tipSec } from '../src/render/buildingView';
import { hash2 } from '../src/sim/rng';

describe('ev tipleri (Not 51)', () => {
  it('günümüz evlerinin her seviyesinde 3 tip; 1900, 1950 ve kırsalda da tipler var', () => {
    for (const lv of [1, 2, 3]) for (let n = 1; n < TIP_SAYISI; n++) expect(TIPLER[`konut-${lv}~${n}`]).toBeDefined();
    for (const cag of ['1900', '1950']) for (const lv of [1, 2, 3]) expect(TIPLER[`konut-${lv}@${cag}~1`]).toBeDefined();
    expect(TIPLER['kirsal-1~1']).toBeDefined();
  });
  it('dükkân ve fabrikanın da tipleri var (3. adım)', () => {
    for (const z of ['ticaret', 'sanayi']) for (const lv of [1, 2, 3]) {
      for (let n = 1; n < TIP_SAYISI; n++) expect(TIPLER[`${z}-${lv}~${n}`]).toBeDefined();
      for (const cag of ['1900', '1950']) expect(TIPLER[`${z}-${lv}@${cag}~1`]).toBeDefined();
    }
  });
  it('her tipin geometrisi geçerli ve karesine sığar', () => {
    for (const key of Object.keys(TIPLER)) {
      const g = TIPLER[key]();
      const p = g.getAttribute('position').array as Float32Array;
      expect(p.length).toBeGreaterThan(0);
      expect(p.every(Number.isFinite)).toBe(true);
      g.computeBoundingBox();
      // kare dışına taşmaz
      expect(Math.max(-g.boundingBox!.min.x, g.boundingBox!.max.x, -g.boundingBox!.min.z, g.boundingBox!.max.z), key).toBeLessThanOrEqual(0.5);
    }
  });
  it('günümüz konutunda 8 biçim (Not 105): dengeli dağılır, evlerin yarısı eski biçiminde kalır', () => {
    for (const lv of [1, 2, 3]) for (let n = 4; n < 8; n++) expect(TIPLER[`konut-${lv}~${n}`]).toBeDefined();
    const c = new Array(8).fill(0);
    let ayni = 0;
    for (let i = 0; i < 60; i++) for (let j = 0; j < 60; j++) {
      const n = tipSec(i, j, (k) => k > 0 && k < 8);
      c[n]++;
      if (n === Math.floor(hash2(i, j, 51) * TIP_SAYISI)) ayni++;
      // Ek biçimi olmayan bölge ve çağ değişmez
      expect(tipSec(i, j, (k) => k > 0 && k < 4)).toBe(Math.floor(hash2(i, j, 51) * TIP_SAYISI));
    }
    for (const n of c) expect(n).toBeGreaterThan((3600 / 8) * 0.8);
    expect(ayni / 3600).toBeGreaterThan(0.45);
    expect(ayni / 3600).toBeLessThan(0.55);
  });
  it('tip seçimi kareye göre dengeli dağılır', () => {
    const c = new Array(TIP_SAYISI).fill(0);
    for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) c[Math.floor(hash2(i, j, 51) * TIP_SAYISI)]++;
    for (const n of c) expect(n).toBeGreaterThan(1600 / TIP_SAYISI * 0.8);
  });
});
