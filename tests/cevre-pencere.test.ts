import { describe, expect, it } from 'vitest';
import { MODELS, TIPLER } from '../src/render/buildingView';
import { cevreCamlari } from '../src/render/cevrePencere';

/** Yan (|nx|) ve arka (−z) yüze bakan yanan cam üçgeni sayısı. */
function yuzler(g: import('three').BufferGeometry) {
  const n = g.getAttribute('normal'), w = g.getAttribute('glow');
  const c = { on: 0, arka: 0, sag: 0, sol: 0 };
  for (let k = 0; k < n.count; k += 3) if (w.getX(k) > 0.5) {
    if (n.getZ(k) > 0.9) c.on++; else if (n.getZ(k) < -0.9) c.arka++; else if (n.getX(k) > 0.9) c.sag++; else if (n.getX(k) < -0.9) c.sol++;
  }
  return c;
}

describe('yan ve arka pencereler', () => {
  it('yüksek evlerin dört yüzünde de pencere var, küçük evler değişmez', () => {
    for (const k of ['konut-3', 'konut-3@1900', 'konut-3@1950']) { const c = yuzler(MODELS[k]()); for (const v of Object.values(c)) expect(v, k).toBeGreaterThan(0); }
    for (const n of [1, 2, 4, 5, 6, 7]) { const c = yuzler(TIPLER[`konut-3~${n}`]()); for (const v of Object.values(c)) expect(v, `konut-3~${n}`).toBeGreaterThan(0); }
    expect(yuzler(MODELS['konut-1']()).arka).toBe(0);
  });
  it('başka duvarın içine ya da dibine pencere konmaz, vitrin yana taşınmaz', () => {
    const a = { x: 0, y: 0, z: 0, w: 0.4, h: 1, d: 0.4 }, b = { x: 0.4, y: 0, z: 0, w: 0.4, h: 0.5, d: 0.4 };
    const cam = (y: number, h = 0.12) => ({ x: 0, y, z: 0.206, w: 0.1, h, renk: '#5d87a8' });
    const c = cevreCamlari([a, b], [cam(0.2), cam(0.7)]);
    const sag = (y: number) => c.filter((q) => q.y === y && q.a > 0 && q.a < 2).length;
    expect(sag(0.2)).toBe(0); // komşu gövde kapatıyor
    expect(sag(0.7)).toBe(2); // onun üstünde açık
    expect(cevreCamlari([a], [cam(0.1, 0.24)])).toEqual([]);
  });
});
