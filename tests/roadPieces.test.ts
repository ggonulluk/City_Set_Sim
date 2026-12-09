import { describe, expect, it } from 'vitest';
import { pieceTiles, PARCA } from '../src/sim/roadPieces';
import { cornerArc, softCorner } from '../src/render/cityView';
import { buildDemoCity } from '../src/sim/demo';

describe('hazır yol parçaları ve yumuşak köşe (Not 14)', () => {
  it('dörtlü kavşak parmağın altında, dört kollu', () => {
    const t = pieceTiles(PARCA.Kavsak, { i: 0, j: 0 }, { i: 10, j: 10 });
    expect(t.length).toBe(9);
    expect(t[0]).toEqual({ i: 10, j: 10 });
    expect(t).toContainEqual({ i: 12, j: 10 });
    expect(t).toContainEqual({ i: 10, j: 8 });
  });

  it('S yönünü sürüklemeden alır, yana kayınca öbür yana kıvrılır', () => {
    const r = pieceTiles(PARCA.S, { i: 5, j: 5 }, { i: 9, j: 5 });
    expect(r).toEqual([{ i: 5, j: 5 }, { i: 6, j: 5 }, { i: 6, j: 6 }, { i: 7, j: 6 }, { i: 8, j: 6 }]);
    const l = pieceTiles(PARCA.S, { i: 5, j: 5 }, { i: 9, j: 4 });
    expect(l[2]).toEqual({ i: 6, j: 4 });
    const up = pieceTiles(PARCA.S, { i: 5, j: 5 }, { i: 5, j: 1 });
    expect(up[4]).toEqual({ i: 6, j: 2 });
    expect(pieceTiles(PARCA.Serbest, { i: 0, j: 0 }, { i: 3, j: 0 })).toEqual([]);
  });

  it('yalnızca dönen kare yumuşak köşe; yay iki bağlı kenarın ortasından geçer', () => {
    expect(softCorner(1 | 2)).toEqual([0, 1]); // +z ve +x
    expect(softCorner(1 | 4)).toBeNull(); // düz
    expect(softCorner(1 | 2 | 4)).toBeNull(); // kavşak
    const { cx, cz, a0, sweep } = cornerArc(3, 3, [0, 1]);
    expect([cx, cz]).toEqual([4, 4]);
    expect(Math.abs(sweep)).toBeCloseTo(Math.PI / 2);
    const at = (a: number) => [cx + Math.cos(a) * 0.5, cz + Math.sin(a) * 0.5].map((v) => +v.toFixed(6));
    // Başı +z kenarının (j+1) ortası, sonu +x kenarının (i+1) ortası
    expect(at(a0)).toEqual([3.5, 4]);
    expect(at(a0 + sweep)).toEqual([4, 3.5]);
  });

  it('deneme şehrinde kıvrımlı yol var (yumuşak köşeler)', () => {
    const w = buildDemoCity();
    let corners = 0;
    for (let j = 0; j < w.size; j++) for (let i = 0; i < w.size; i++) if (w.isRoad(i, j) && softCorner(w.roadMask(i, j))) corners++;
    expect(corners).toBeGreaterThanOrEqual(4);
  });
});
