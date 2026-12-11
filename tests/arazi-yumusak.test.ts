import { describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import { cornerHeight, heightAt } from '../src/sim/terrain';
import { lockMask, smoothAt, SmoothSurface } from '../src/render/smoothTerrain';

describe('yumuşak arazi (Not 52, yalnızca görüntü)', () => {
  const w = buildDemoCity();
  const t = w.terrain, N = t.size;
  const locked = lockMask(w);
  const sm = new SmoothSurface(t, 2, locked);

  it('kilitli karelerde yüzey birebir eskisi: yol, bina, bölge yüzeye tam oturur', () => {
    let n = 0, worst = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      if (!locked[j * N + i]) continue;
      n++;
      for (const [fx, fz] of [[0.1, 0.2], [0.5, 0.5], [0.8, 0.3], [0.25, 0.9]]) worst = Math.max(worst, Math.abs(sm.at(i + fx, j + fz) - heightAt(t, i + fx, j + fz)));
    }
    expect(n).toBeGreaterThan(200);
    expect(worst).toBeLessThan(1e-4);
  });

  it('karenin köşeleri değişmez, yumuşak yükseklik köşelerin aralığında kalır', () => {
    let changed = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      expect(sm.at(i, j)).toBeCloseTo(cornerHeight(t, i, j), 4);
      const c = [cornerHeight(t, i, j), cornerHeight(t, i + 1, j), cornerHeight(t, i, j + 1), cornerHeight(t, i + 1, j + 1)];
      const h = smoothAt(t, i + 0.5, j + 0.5);
      expect(h).toBeGreaterThanOrEqual(Math.min(...c) - 1e-6);
      expect(h).toBeLessThanOrEqual(Math.max(...c) + 1e-6);
      if (Math.abs(sm.at(i + 0.5, j + 0.5) - heightAt(t, i + 0.5, j + 0.5)) > 0.01) changed++;
    }
    expect(changed, 'dağlar gerçekten yumuşadı').toBeGreaterThan(50);
  });
});
