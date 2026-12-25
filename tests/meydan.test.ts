import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { meydanCesme, meydanKenar, MeydanVeri } from '../src/render/meydanDoku';
import * as THREE from 'three';

const kareler = (i0: number, j0: number, n: number, m: number) => Array.from({ length: n * m }, (_, k) => [i0 + (k % n), j0 + Math.floor(k / n)] as [number, number]);

describe('meydan taşı (SORULAR 215)', () => {
  it('bordür yalnızca meydanın dış kenarında, içe dönen köşe de kapanır', () => {
    const w = new World(5, 32, { flat: true });
    expect(w.placeDecor(kareler(5, 5, 3, 3), 'meydan')).toBe(9);
    expect(meydanKenar(w, 6, 6)).toBe(0); // orta
    expect(meydanKenar(w, 5, 5)).toBe(2 + 8); // köşe: −x, −z
    expect(meydanKenar(w, 7, 6)).toBe(1);
    w.placeDecor([[8, 5]], 'meydan'); // L: (7,5)'in +x komşusu artık meydan, +x+z köşesi açık
    expect(meydanKenar(w, 7, 5)).toBe(8 + 16);
  });

  it('halka en yakın çeşmeye döner, uzak kare etkilenmez', () => {
    const w = new World(5, 32, { flat: true });
    w.placeDecor(kareler(5, 5, 8, 3), 'meydan');
    w.placeDecor([[6, 6]], 'cesme');
    expect(meydanCesme(w, 5, 5)).toEqual([6.5, 6.5]);
    expect(meydanCesme(w, 11, 6)).toBeNull();
  });

  it('köşe verisi geometriyle aynı uzunlukta; kumsal ve rıhtım desensiz', () => {
    const w = new World(5, 32, { flat: true }), v = new MeydanVeri(), pos = [5, 0, 5, 5, 0, 6, 6, 0, 5];
    v.ekle(w, 5, 5, true, pos); pos.push(8, 0, 8, 8, 0, 9, 9, 0, 8); v.ekle(w, 8, 8, false, pos);
    const g = v.yaz(new THREE.BufferGeometry()), t = g.getAttribute('tas');
    expect([t.count, g.getAttribute('cesme').count]).toEqual([6, 6]);
    expect([t.getX(2), t.getY(2)]).toEqual([1, 0]);
    expect(t.getZ(3)).toBe(-1);
  });
});
