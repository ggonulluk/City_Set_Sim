import * as THREE from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { VAPUR } from '../src/data/raylar';
import { GeoBuilder } from '../src/render/geo';
import { ahsapIskele, ciniliIskele, ISKELE_BAYRAK, ISKELE_EN } from '../src/render/iskeleSalon';
import { ucgen } from '../src/render/lod';
import { lockMask } from '../src/render/smoothTerrain';
import { iskele, VapurView } from '../src/render/vapurView';
import { iskeleBicim } from '../src/sim/vapur';
import type { MapType } from '../src/data/haritalar';
import { World } from '../src/sim/world';

afterEach(() => { VAPUR.salon.acik = true; });
const salonlar = [ciniliIskele, ahsapIskele].map((f) => f(new GeoBuilder()).build());
const boy = (v: VapurView) => ucgen((v as unknown as { statics: THREE.Mesh }).statics.geometry);
function hatli(map: MapType): World {
  const w = new World(42, 64, { map }), l: [number, number][] = [];
  for (let j = 2; j < 62; j++) for (let i = 2; i < 62; i++) if (w.canIskele(i, j)) l.push([i, j]);
  for (const a of l) for (const b of l) if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 7 && w.vapurYolu(a, b) && w.placeVapur(a, b)) return w;
  throw new Error('hat yok');
}

describe('İstanbul iskeleleri (SORULAR 271)', () => {
  it('hattın iki ucu farklı; ortak iskele biçimini korur', () => {
    const b = iskeleBicim([[1, 2], [2, 3], [4, 1]]);
    expect([1, 2, 3, 4].map((k) => b.get(k))).toEqual([0, 1, 0, 1]);
  });

  it('yalnızca İstanbul haritasında, her çağda; kapatılınca sade iskele', () => {
    const sade = ucgen(iskele(0, 0, 0, 0, -0.12, false)), w = hatli('istanbul');
    const say = (v: VapurView) => { v.update(1); return boy(v); };
    const yeni = say(new VapurView(w));
    expect(yeni).toBeGreaterThan(ucgen(salonlar[0]) + ucgen(salonlar[1]));
    w.cag = '1900';
    expect(say(new VapurView(w))).toBeGreaterThan(ucgen(salonlar[0]) + ucgen(salonlar[1]));
    w.cag = 'gunumuz';
    VAPUR.salon.acik = false;
    const eski = say(new VapurView(w));
    expect(eski).toBeLessThan(sade * 4);
    VAPUR.salon.acik = true;
    const ada = say(new VapurView(hatli('ada')));
    expect(ada).toBeLessThan(sade * 4);
  });

  it('aynı iskeleyi iki hat kullanınca salon bir kez çizilir', () => {
    const w = hatli('istanbul'), tek = (() => { const v = new VapurView(w); v.update(1); return boy(v); })();
    w.vapurlar.push([...w.vapurlar[0]] as [number, number]); w.vapurYenile();
    const v = new VapurView(w); v.update(1);
    expect(boy(v) - tek).toBeLessThan(ucgen(salonlar[1]));
  });

  it('yolcu salonun içinden geçmez (iki yandan, her yönden)', () => {
    const w = hatli('istanbul'), S = w.vapurSefer, N = w.size;
    for (const k of w.vapurlar[0]) {
      const [dx, dz] = S.yon(k), yerel = ([x, z]: [number, number]) => { const rx = x - (k % N) - 0.5, rz = z - Math.floor(k / N) - 0.5; return [rx * dz - rz * dx, rx * dx + rz * dz]; };
      for (const yan of [-1, 1]) for (const boy of [-0.6, -0.3]) {
        const bas = S.nokta(k, boy, yan * 0.6), yol = [bas, ...S.giris(k, bas)].map(yerel);
        for (let n = 1; n < yol.length; n++) for (let f = 0; f <= 1; f += 0.02) {
          const x = yol[n - 1][0] + (yol[n][0] - yol[n - 1][0]) * f, z = yol[n - 1][1] + (yol[n][1] - yol[n - 1][1]) * f;
          if (z > -0.42 && z < 0.11) expect(Math.abs(x)).toBeGreaterThan(ISKELE_EN + 0.02);
        }
      }
    }
  });

  it('iskele yolcuyla aynı yükseklikte: karesi yumuşatılmaz, salon gerçek zemine oturur', () => {
    const w = hatli('istanbul'), m = lockMask(w), v = new VapurView(w), N = w.size; v.update(1);
    const p = (v as unknown as { statics: THREE.Mesh }).statics.geometry.getAttribute('position');
    for (const k of w.vapurlar[0]) {
      expect(m[k]).toBe(1);
      const x = (k % N) + 0.5, z = Math.floor(k / N) + 0.5, y = w.vapurSefer.yukseklik(k, x, z);
      let var_ = false; // rıhtımın üst yüzü yolcunun ayağında
      for (let q = 0; q < p.count && !var_; q++) var_ = Math.abs(p.getX(q) - x) < 0.5 && Math.abs(p.getZ(q) - z) < 0.5 && Math.abs(p.getY(q) - y) < 0.005;
      expect(var_).toBe(true);
    }
  });

  it('modeller hafif, karenin içinde; yolcunun yürüdüğü yan boş; camı ve bayrağı var', () => {
    for (const g of salonlar) {
      expect(ucgen(g)).toBeLessThanOrEqual(1300);
      const p = g.getAttribute('position'), gl = [...(g.getAttribute('glow').array as Float32Array)];
      for (let k = 0; k < p.count; k++) {
        expect(Math.max(Math.abs(p.getX(k)), Math.abs(p.getZ(k)))).toBeLessThan(0.5);
        if (p.getY(k) > 0.03 && p.getY(k) < 0.26) { expect(Math.abs(p.getX(k))).toBeLessThanOrEqual(ISKELE_EN); expect(p.getZ(k)).toBeLessThan(0.3); }
      }
      expect(gl.some((x) => x === 1)).toBe(true);
      expect(gl.some((x) => Math.abs(x - ISKELE_BAYRAK) < 1e-6)).toBe(true);
    }
  });
});
