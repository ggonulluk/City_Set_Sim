import { describe, expect, it } from 'vitest';
import { RoadType } from '../src/data/yollar';
import { ogutEylem, trafficAdvice } from '../src/sim/advisor';
import { darYol } from '../src/sim/darYol';
import { World } from '../src/sim/world';

const line = (i0: number, j0: number, i1: number, j1: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) out.push([i, j]);
  return out;
};
/** İki bulvar arasında sokak; ortada (20, 20) bir sokak kavşağı. */
function yol() {
  const w = new World(1, 48, { flat: true });
  w.placeRoads(line(20, 12, 20, 28), RoadType.Sokak);
  w.placeRoads(line(5, 20, 34, 20), RoadType.Sokak);
  w.placeRoads(line(4, 10, 4, 30), RoadType.Bulvar);
  w.placeRoads(line(35, 10, 35, 30), RoadType.Bulvar);
  w.step(); // kavşaklar ilk adımda bulunur
  w.traffic.load.fill(0);
  return w;
}
const kareler = (w: World, l: number[]) => l.map((k) => [k % w.size, Math.floor(k / w.size)]);

describe('danışman dar yolun tamamını gösterir (SORULAR 234)', () => {
  it('kavşaktan kavşağa alır; akan kollara ve geniş yola taşmaz', () => {
    const w = yol(), l = kareler(w, darYol(w, w.idx(10, 20)));
    expect(l.length).toBe(16); // (5..20, 20), kavşak dahil
    expect(l.every(([i, j]) => j === 20 && i >= 5 && i <= 20)).toBe(true);
  });

  it('kuyruk kavşağın ötesinde sürüyorsa oraya da geçer', () => {
    const w = yol();
    for (const [i, j] of line(21, 20, 34, 20)) w.traffic.load[w.idx(i, j)] = 1;
    const l = kareler(w, darYol(w, w.idx(10, 20)));
    expect(l.length).toBe(30);
    expect(l.every(([, j]) => j === 20)).toBe(true);
  });

  it('köşeyi döner; bulvarda boş döner', () => {
    const w = new World(1, 48, { flat: true });
    w.placeRoads([...line(10, 10, 20, 10), ...line(20, 11, 20, 18)], RoadType.Sokak);
    expect(darYol(w, w.idx(12, 10)).length).toBe(19);
    const y = yol();
    expect(darYol(y, y.idx(4, 20))).toEqual([]);
  });

  it('dolan yol caddeyse Arcade’da bulvar açılır', () => {
    const w = yol(), o = { tur: 'dar' as const, i: 10, j: 20, onem: 3 };
    expect(ogutEylem(o, w)).toMatchObject({ arac: 'yol', yol: RoadType.Cadde });
    w.placeRoads(line(5, 20, 34, 20), RoadType.Cadde);
    expect(ogutEylem(o, w)).toMatchObject({ arac: 'yol', yol: RoadType.Bulvar });
  });

  it('danışmanın dar yol öğüdünde tıkanan kare listededir', () => {
    const w = yol();
    for (const [i, j] of line(8, 20, 14, 20)) w.traffic.load[w.idx(i, j)] = 1;
    const o = trafficAdvice(w).find((x) => x.tur === 'dar')!;
    expect(o.kareler).toContain(w.idx(o.i!, o.j!));
    expect(o.kareler!.length).toBeGreaterThan(10);
  });
});
