import { describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import type { World } from '../src/sim/world';

/** Deneme şehrini koştur: ısınmadan sonra biten yolculuk, ortalama araç ve en dolu karedeki araç sayısı. */
function olc(w: World, saat: number) {
  const t = w.traffic, N = w.size;
  let enCok = 0, arac = 0, n = 0, once = 0;
  for (let s = 0; s < 150 * saat; s++) {
    w.step();
    if (s === 600) once = t.tripsDone;
    if (s < 600 || s % 25) continue;
    const say = new Uint16Array(N * N);
    for (const c of t.cars) enCok = Math.max(enCok, ++say[c.path[c.k]]);
    arac += t.cars.length; n++;
  }
  return { enCok, arac: arac / n, biten: t.tripsDone - once };
}

describe('kavşak yığılması (SORULAR 152)', () => {
  it('kalabalık şehirde araçlar bir karede üst üste yığılmaz ve şehir kilitlenmez', () => {
    const r = olc(buildDemoCity(), 20);
    expect(r.enCok).toBeLessThanOrEqual(16); // eskiden 80'i geçiyordu
    expect(r.biten).toBeGreaterThan(280); // eskiden bir günde ~285, bu sürede ~190
  }, 30000);

  it('arabasız yolculuk payı artınca sokaktaki araç azalır', () => {
    const w = buildDemoCity(), once = w.traffic.aracTavani;
    Object.defineProperty(w.traffic, 'transitShare', { get: () => 0.3 });
    expect(w.traffic.aracTavani).toBeLessThan(once * 0.9);
    expect(w.traffic.aracTavani).toBeGreaterThanOrEqual(w.traffic.maxCars * 0.5);
  });
});
