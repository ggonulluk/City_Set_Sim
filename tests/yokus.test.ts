import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { RoadType, YOKUS } from '../src/data/yollar';
import { kareEgimi, yokusCarpani } from '../src/sim/yokus';
import { trafficAdvice } from '../src/sim/advisor';

const row = (i0: number, i1: number, j: number): [number, number][] => Array.from({ length: i1 - i0 + 1 }, (_, d) => [i0 + d, j] as [number, number]);
const col = (i: number, j0: number, j1: number): [number, number][] => Array.from({ length: j1 - j0 + 1 }, (_, d) => [i, j0 + d] as [number, number]);

/** Kuzeyde (j 18) ve güneyde (j 22) iki eşit uzun yol; istenirse kuzey yolun ortasında tepe. */
function iki(tepe: boolean) {
  const w = new World(3, 40, { flat: true });
  w.placeRoads(row(3, 34, 18), RoadType.Cadde);
  w.placeRoads(row(3, 34, 22), RoadType.Cadde);
  w.placeRoads(col(3, 18, 22), RoadType.Cadde);
  w.placeRoads(col(34, 18, 22), RoadType.Cadde);
  if (tepe) {
    const s = w.size + 1;
    for (let j = 17; j <= 19; j++) for (let i = 10; i <= 20; i++) w.terrain.heights[j * s + i] += 0.3 * Math.min(i - 10, 20 - i);
    w.version.terrain++;
  }
  return w;
}

describe('yokuş (Not 118)', () => {
  it('hız çarpanı: düzde 1, yukarı aşağıdan yavaş, ağır araç daha yavaş', () => {
    expect(yokusCarpani(0)).toBe(1);
    expect(yokusCarpani(YOKUS.esik * 0.5)).toBe(1);
    expect(yokusCarpani(NaN)).toBe(1);
    const yukari = yokusCarpani(0.3), asagi = yokusCarpani(-0.3), kamyon = yokusCarpani(0.3, true);
    expect(yukari).toBeLessThan(asagi);
    expect(asagi).toBeLessThan(1);
    expect(kamyon).toBeLessThan(yukari);
  });

  it('tepedeki yolun eğimi ölçülür; tünel ve köprü düz sayılır', () => {
    const w = iki(true), t = w.traffic;
    expect(t.egim(w.idx(12, 18), w.idx(13, 18))).toBeCloseTo(0.3, 5);
    expect(t.egim(w.idx(16, 18), w.idx(17, 18))).toBeCloseTo(-0.3, 5);
    expect(t.egim(w.idx(12, 22), w.idx(13, 22))).toBe(0);
    expect(kareEgimi(w.idx(13, 18), w.size, w.roads, (k) => w.yolYuksek(k))).toBeGreaterThanOrEqual(YOKUS.dik);
    w.tunnels[w.idx(13, 18)] = 1; w.version.roads++;
    expect(Number.isNaN(w.yolYuksek(w.idx(13, 18)))).toBe(true);
  });

  it('rota eşit uzun iki yoldan düz olanı seçer', () => {
    // (3, 18) → (34, 22): kuzeyden doğuya da güneyden doğuya da aynı uzunluk
    const w = iki(true);
    const yol = w.traffic.route(w.idx(3, 18), w.idx(34, 22))!;
    expect(yol.includes(w.idx(15, 22))).toBe(true);
    expect(yol.includes(w.idx(15, 18))).toBe(false);
    // Tepe yokken yokuş farkı yok: tepe kurulunca seçim değişmiş olmalı (iki yön de geçerli)
    const d = iki(false);
    expect(d.traffic.route(d.idx(3, 18), d.idx(34, 22))!.length).toBe(yol.length);
    // Kuzey yoldan tepe aşılırsa yolculuk uzun sürer
    const t = w.traffic as unknown as { idealSure(p: number[], k: number): number };
    const kuzey = [...row(3, 34, 18), ...col(34, 19, 22)].map(([i, j]) => w.idx(i, j));
    expect(t.idealSure(kuzey, 0)).toBeGreaterThan(t.idealSure(yol, 0) * 1.05);
    expect(t.idealSure(kuzey, 2) / t.idealSure(yol, 2)).toBeGreaterThan(t.idealSure(kuzey, 0) / t.idealSure(yol, 0));
  });

  it('kalabalık dik yokuşta danışman tünel öğüdü verir', () => {
    const w = iki(true);
    expect(trafficAdvice(w).some((o) => o.tur === 'yokus')).toBe(false);
    w.traffic.load[w.idx(13, 18)] = 0.6;
    const o = trafficAdvice(w).find((x) => x.tur === 'yokus');
    expect(o).toBeDefined();
    expect(Math.abs(o!.i! - 13) + Math.abs(o!.j! - 18)).toBeLessThanOrEqual(1);
  });
});
