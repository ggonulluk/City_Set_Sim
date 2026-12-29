import { afterEach, describe, expect, it } from 'vitest';
import { KORDON } from '../src/data/kordon';
import { buildDemoCity } from '../src/sim/demo';
import { kordonHal, yurunurTas } from '../src/sim/kordon';
import { deckHeightAt } from '../src/sim/terrain';
import { nodePos, walkerPose, type Pose } from '../src/sim/traffic';
import { yayaZemin } from '../src/sim/yayaUst';
import type { World } from '../src/sim/world';

const kiyida = (w: World, k: number) => ['kordon', 'kiyi'].includes(w.groundAt(k % w.size, Math.floor(k / w.size)) ?? '');
/** Bir gün boyunca kıyıda görülen yayalar. */
function gun(w: World, bak?: (p: World['traffic']['walkers'][number]) => void): Set<number> {
  const s = new Set<number>();
  for (let n = 0; n < 3600; n++) { w.step(); if (n % 5 === 0) for (const p of w.traffic.walkers) if (kiyida(w, p.cur)) { s.add(p.id); bak?.(p); } }
  return s;
}

describe('kordonda yürüyüş (SORULAR 267, 2. adım)', () => {
  const eski = { ...KORDON.yuru };
  afterEach(() => { Object.assign(KORDON.yuru, eski); });

  it('şehirliler kordona gelir, taşın üstünde ve şeridin yüksekliğinde yürür', () => {
    const w = buildDemoCity(), P: Pose = { x: 0, z: 0, dx: 0, dz: 1 };
    let olculen = 0;
    // Köşeler kendi karesinde kalır: yandaki binanın duvarına girmez
    for (let n = 0; n < w.size * w.size * 4; n++) if (w.kordonYer(n >> 2)) { const [x, z] = nodePos(w, n); expect([Math.floor(x), Math.floor(z)]).toEqual([(n >> 2) % w.size, Math.floor((n >> 2) / w.size)]); }
    const s = gun(w, (p) => {
      walkerPose(w, p, 0, P);
      if (P.kotPay !== 1) return;
      const d = w.kordonYer(p.cur);
      if (!d) return; // rıhtım: tests/kiyi.test.ts
      expect(Math.hypot(P.x - d.x, P.z - d.z)).toBeLessThan(1.5);
      const y = yayaZemin(w.terrain, P);
      expect(y).toBeGreaterThanOrEqual(deckHeightAt(w.terrain, P.x, P.z));
      expect(Math.abs(y - P.kot!)).toBeLessThan(0.5);
      olculen++;
    });
    expect(s.size).toBeGreaterThan(8);
    expect(olculen).toBeGreaterThan(20);
  });

  it('kapalıyken eskisi gibi: taş yürünmez, kimse gelmez', () => {
    KORDON.yuru.acik = false;
    const w = buildDemoCity();
    expect(w.kordonGezi.yollar.length).toBe(0);
    expect(gun(w).size).toBe(0);
    expect([...w.ground].filter((g, k) => kiyida(w, k) && yurunurTas(g)).length).toBe(0);
  });

  it('fırtınada yeni gelen olmaz', () => {
    const w = buildDemoCity();
    Object.defineProperty(w, 'hava', { get: () => ({ yagis: 0, bulut: 0, sis: 0, firtina: 1 }) });
    const gelen = new Set<number>(), onceki = w.traffic as unknown as { yuruyus: (l: number[]) => boolean }, asil = onceki.yuruyus.bind(w.traffic);
    onceki.yuruyus = (l) => { if (l === w.kordonGezi.yollar) gelen.add(1); return asil(l); };
    for (let n = 0; n < 1500; n++) w.step();
    expect(gelen.size).toBe(0);
  });

  it('yola bağlı olmayan kordonu ayırt eder; patika çizilince ve geri alınınca durum değişir', () => {
    const w = buildDemoCity(), N = w.size, ij = (k: number): [number, number] => [k % N, Math.floor(k / N)];
    const kopuk = [...w.ground.keys()].filter((k) => kiyida(w, k) && !w.kordonGezi.bagli[k]);
    expect(kopuk.length).toBeGreaterThan(0);
    expect(kordonHal(w, kopuk[0])).toBe('yolYok');
    const uc = kopuk.flatMap((k) => [k + 1, k - 1, k + N, k - N].map((m) => [k, m])).find(([, m]) => w.placePaths([ij(m)]) > 0)!;
    expect(uc).toBeTruthy();
    expect(kordonHal(w, uc[0])).not.toBe('yolYok');
  });
});
