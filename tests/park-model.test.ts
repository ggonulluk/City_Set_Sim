import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { cesme, fiskiye, oyun, park, PARK_MODEL, SALINCAK, salincakModel } from '../src/render/parkModel';
import { kayanCocuk, kosanCocuk, oturanCocuk, ParkView, salincakAci } from '../src/render/parkView';
import { DecorView } from '../src/render/decorView';
import { PARK_ONU } from '../src/render/mevsimIzView';
import { gorusAyarla } from '../src/render/gorus';
import { gfx } from '../src/render/quality';
import { ucgen } from '../src/render/lod';
import { KOY } from '../src/data/koy';
import { World } from '../src/sim/world';

describe('park, oyun alanı ve çeşme (SORULAR 310)', () => {
  it('üçgen bütçesinde ve kendi karesinde', () => {
    for (const [ad, g, en, yari] of [['park', park(), 2500, 0.5], ['oyun', oyun(), 1500, 0.5], ['cesme', cesme(), 1200, 0.45], ['cesmeSu', fiskiye('cesme'), 800, 0.35], ['parkSu', fiskiye('park'), 400, 0.12], ['salincak', salincakModel(), 60, 0.1], ['oturan', oturanCocuk(), 300, 0.1]] as const) {
      expect(ucgen(g), ad).toBeLessThanOrEqual(en);
      g.computeBoundingBox();
      for (const q of ['x', 'z'] as const) { expect(g.boundingBox!.max[q], ad).toBeLessThanOrEqual(yari); expect(g.boundingBox!.min[q], ad).toBeGreaterThanOrEqual(-yari); }
    }
  });

  it('parkın ön yolu boş: kardan adam ve yaprak yığını oraya gelir (208)', () => {
    const p = park().getAttribute('position');
    for (let k = 0; k < p.count; k++) if (p.getY(k) > 0.045) expect(Math.hypot(p.getX(k), p.getZ(k) - PARK_ONU), `${p.getX(k)} ${p.getZ(k)}`).toBeGreaterThan(0.11);
  });

  it('çocuklar sıçramadan hareket eder, alanda kalır, koşan kayana çarpmaz', () => {
    let onceki = kayanCocuk(0);
    for (let u = 0.002; u < 2; u += 0.002) {
      const d = kayanCocuk(u);
      expect(Math.hypot(d.x - onceki.x, d.y - onceki.y, d.z - onceki.z), `${u}`).toBeLessThan(0.05);
      expect(Math.max(Math.abs(d.x), Math.abs(d.z))).toBeLessThan(0.44);
      onceki = d;
    }
    for (let t = 0; t < 10; t += 0.05) {
      const k = kosanCocuk(t), s = kosanCocuk(t + 0.001);
      expect(Math.abs(k.x)).toBeLessThan(0.42);
      expect(Math.sin(k.yaw) * (s.x - k.x) + Math.cos(k.yaw) * (s.z - k.z)).toBeGreaterThan(0); // yüzü gittiği yöne
      expect(Math.abs(Math.sin(salincakAci(t, 0, 0)) * SALINCAK.ip)).toBeLessThan(0.12);
      expect(k.z + 0.03).toBeLessThan(SALINCAK.z - 0.12);
    }
  });

  it('gündüz ve kuru havada oynarlar; gece, yağmurda, uzakta ve kapalıyken yok; kışın su durur', () => {
    const w = new World(42, 32, { flat: true });
    w.placeDecor([[10, 10]], 'cesme'); w.placeDecor([[14, 10]], 'oyun');
    const d = new DecorView(w); d.update(0, 10);
    const v = new ParkView(w, d), duzey = gfx.level;
    gorusAyarla(12, 10, 20); gfx.level = 1;
    const saat = (h: number, ay = 5) => { w.tick = Math.round((ay * 24 + h - 7) * 150); };
    const say = (uzak = false, kuru = true) => { v.update(0.1, uzak, kuru); return [v.sayi.su, v.sayi.salincak, v.sayi.cocuk]; };
    saat(12); const [su, sal, cocuk] = say();
    expect([su, sal]).toEqual([1, 2]); expect(cocuk).toBeGreaterThanOrEqual(3);
    expect(say(false, false)).toEqual([1, 2, 0]);
    expect(say(true)).toEqual([0, 0, 0]);
    saat(23); expect(say()).toEqual([1, 2, 0]);
    let ay = 0; do saat(12, ++ay); while (!KOY.kisAylar.includes(w.ay) && ay < 13);
    expect(w.kis).toBe(true); expect(say()[0]).toBe(0);
    saat(12); PARK_MODEL.su = PARK_MODEL.cocuk = false; const kapali = say(); PARK_MODEL.su = PARK_MODEL.cocuk = true;
    expect(kapali).toEqual([0, 0, 0]);
    gfx.level = duzey; gorusAyarla(0, 0, Infinity);
    // Uzakta sade biçim: aynı küme, daha az üçgen
    const bicim = () => (d as unknown as { meshes: Map<string, THREE.InstancedMesh> }).meshes.get('oyun')!.geometry;
    d.setUzak(false); const y = ucgen(bicim()); d.setUzak(true);
    expect(ucgen(bicim())).toBeLessThan(y / 5);
  });
});
