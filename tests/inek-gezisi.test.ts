import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { InekView, inekYolu, OTLAK } from '../src/render/inekView';
import { KOY_MODEL } from '../src/render/koyModel';
import { World } from '../src/sim/world';

describe('çiftlikte gezinen inekler (SORULAR 308)', () => {
  it('yumuşak yürür, çitin içinde kalır, birbirine girmez', () => {
    let enAz = 9, enCok = 0, ot = 0, n = 0;
    for (let c = 0; c < 6; c++) for (let t = 0; t < 400; t += 0.25) {
      const y = OTLAK.map((_, k) => inekYolu(c, k, t));
      y.forEach((a, k) => {
        const s = OTLAK[k].s, sonra = inekYolu(c, k, t + 0.25);
        enCok = Math.max(enCok, Math.hypot(sonra.x - a.x, sonra.z - a.z) * 4);
        expect(Math.abs(a.x) + 0.19 * s).toBeLessThan(0.8); // 1900 ağılı daha dar
        expect(a.z - 0.19 * s).toBeGreaterThan(0.22);
        expect(a.z + 0.19 * s).toBeLessThan(0.85);
        n++; if (a.ot) { ot++; expect(Math.hypot(sonra.x - a.x, sonra.z - a.z)).toBeLessThan(1e-9 + (sonra.ot ? 0 : 0.01)); }
        for (let m = k + 1; m < y.length; m++) enAz = Math.min(enAz, Math.hypot(a.x - y[m].x, a.z - y[m].z) - 0.13 * (s + OTLAK[m].s));
      });
    }
    expect(enAz).toBeGreaterThan(0);
    expect(enCok).toBeLessThan(0.12); // kare/saniye: ağır ağır
    expect(ot / n).toBeGreaterThan(0.4);
  });

  it('yakında çizilir, uzakta ve kapalıyken çizilmez', () => {
    const w = new World(42, 32, { flat: true });
    w.buildings.set(1, { id: 1, i: 5, j: 5, w: 2, d: 2, facing: 0, service: 'ciftlik', level: 1, zone: 0 } as never);
    const v = new InekView(w), say = () => v.group.children.reduce((t, m) => t + (m as THREE.InstancedMesh).count, 0);
    v.update(1, false); expect(say()).toBe(OTLAK.length);
    v.update(1, true); expect(say()).toBe(0);
    KOY_MODEL.gezen = false; v.update(1, false); KOY_MODEL.gezen = true;
    expect(say()).toBe(0);
  });
});
