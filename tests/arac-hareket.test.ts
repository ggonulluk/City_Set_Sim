import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { pose, laneOffset, type Pose } from '../src/sim/traffic';
import { Junction, World } from '../src/sim/world';
import { CarView } from '../src/render/carView';

const N = 10, C = 5 * N + 5; // orta kare
const kol = { k: C - N, g: C + N, b: C - 1, d: C + 1 };
const yeni = (): Pose => ({ x: 0, z: 0, dx: 0, dz: 1 });

describe('araç hareketi (SORULAR 161)', () => {
  it('göbekte her dönüş adanın dışında kalır, kareden taşmaz, sıçramaz', () => {
    for (const yol of [1, 2, 3]) for (const serit of [0, 1]) for (const a of Object.values(kol)) for (const b of Object.values(kol)) {
      const o = laneOffset(yol, serit);
      let once: Pose | null = null;
      for (let s = 0; s <= 100; s++) {
        const p = pose(N, a, C, b, s / 100, o, yeni(), true);
        const r = Math.hypot(p.x - 5.5, p.z - 5.5);
        expect(r).toBeGreaterThan(0.21); // ada 0,14 + araç yarı eni 0,065
        expect(Math.max(Math.abs(p.x - 5.5), Math.abs(p.z - 5.5))).toBeLessThan(0.5001);
        if (once) {
          expect(Math.hypot(p.x - once.x, p.z - once.z)).toBeLessThan(0.05);
          const kos = (p.dx * once.dx + p.dz * once.dz) / (Math.hypot(p.dx, p.dz) * Math.hypot(once.dx, once.dz));
          expect(kos).toBeGreaterThan(0.95); // yön birden dönmez
        }
        once = p;
      }
      // Kenarda komşu karenin konumuyla birleşir
      const giris = pose(N, a, C, b, 0, o, yeni(), true), duz = pose(N, a, C, b, 0, o, yeni());
      expect(Math.hypot(giris.x - duz.x, giris.z - duz.z)).toBeLessThan(1e-9);
      const cikis = pose(N, a, C, b, 1, o, yeni(), true), duz2 = pose(N, a, C, b, 1, o, yeni());
      expect(Math.hypot(cikis.x - duz2.x, cikis.z - duz2.z)).toBeLessThan(1e-9);
    }
  });

  it('göbekte sağdan girilir: ada hep solda', () => {
    for (const b of [kol.g, kol.b, kol.d]) {
      const p = pose(N, kol.k, C, b, 0.5, 0.17, yeni(), true);
      const rx = p.x - 5.5, rz = p.z - 5.5; // merkezden araca
      expect(-p.dz * rx + p.dx * rz).toBeGreaterThan(0); // sağ el yönü merkezden uzağa bakar
    }
  });

  it('üst geçit rampasında burun kalkar, inerken iner, düz yolda yatay', () => {
    const w = new World(3, 40, { flat: true });
    const col = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => [20, a + k] as [number, number]);
    w.placeRoads(col(5, 16), 2); w.placeRoads(col(24, 35), 2);
    w.placeRoads(Array.from({ length: 31 }, (_, k) => [5 + k, 20] as [number, number]), 2);
    w.placeViaduct(col(16, 24));
    const v = new CarView(w, 10, 10) as unknown as { katli: boolean; place(m: THREE.InstancedMesh, k: number, p: Pose, l: number, c: THREE.Color, y: boolean): void; kinds: THREE.InstancedMesh[] };
    v.katli = true;
    const burun = (z: number, dz: number) => {
      v.place(v.kinds[0], 0, { x: 20.5, z, dx: 0, dz }, 0.04, new THREE.Color(), true);
      const m = new THREE.Matrix4(); v.kinds[0].getMatrixAt(0, m);
      return new THREE.Vector3(0, 0, 1).transformDirection(m).y;
    };
    let cikan = 0;
    for (let z = 14; z < 20; z += 0.1) cikan = Math.max(cikan, burun(z, 1));
    expect(cikan).toBeGreaterThan(0.2);
    let inen = 0;
    for (let z = 14; z < 20; z += 0.1) inen = Math.min(inen, burun(z, -1));
    expect(inen).toBeLessThan(-0.2);
    expect(Math.abs(burun(8.5, 1))).toBeLessThan(0.01);
    expect(Math.abs(burun(20.5, 1))).toBeLessThan(0.01); // köprünün üstü düz
  });

  it('göbek yalnızca kavşak karesinde', () => {
    const w = new World(3, 40, { flat: true });
    const k = w.idx(20, 20);
    w.placeRoads(Array.from({ length: 21 }, (_, n) => [10 + n, 20] as [number, number]), 1);
    expect(w.gobekMi(k)).toBe(false);
    w.placeRoads(Array.from({ length: 21 }, (_, n) => [20, 10 + n] as [number, number]), 1);
    w.setJunctions([[20, 20]], Junction.Roundabout);
    expect(w.gobekMi(k)).toBe(true);
  });
});
