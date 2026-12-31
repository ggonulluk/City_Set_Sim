import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { KAMU_MODEL, belediye } from '../src/render/kamuModel';
import { KuleSaatiView, kolAcisi } from '../src/render/kuleSaatiView';
import { World } from '../src/sim/world';

const sehir = () => {
  const w = new World(42, 48, { flat: true }); w.rekor = 5000;
  w.placeRoads(Array.from({ length: 20 }, (_, k) => [5 + k, 20]), 1);
  expect(w.placeService(8, 18, 'belediye')).toBeTruthy();
  return { w, b: [...w.buildings.values()].find((x) => x.service === 'belediye')! };
};

describe('belediye kulesinin saati (SORULAR 313)', () => {
  it('kollar saat yönünde döner: 3te akrep sağda, buçukta yelkovan aşağıda', () => {
    expect(kolAcisi(0)).toEqual([0, 0]); expect(kolAcisi(12)).toEqual([0, 0]);
    expect(kolAcisi(3)[0]).toBeCloseTo(Math.PI / 2); expect(kolAcisi(15)[0]).toBeCloseTo(Math.PI / 2);
    expect(kolAcisi(10.5)[1]).toBeCloseTo(Math.PI); expect(kolAcisi(10.5)[0]).toBeCloseTo((10.5 / 12) * Math.PI * 2);
  });

  it('ön yüzde akrep saat 3te bakana göre sağı, yelkovan yukarıyı gösterir', () => {
    const { w, b } = sehir(), v = new KuleSaatiView(w);
    b.facing = 0; w.tick = Math.round((24 + 3 - 7) * 150); expect(w.hour).toBeCloseTo(3);
    v.update(false); expect(v.sayi).toBe(8);
    const kol = v.group.children[0] as THREE.InstancedMesh, m = new THREE.Matrix4(), yon = (k: number) => { kol.getMatrixAt(k, m); return new THREE.Vector3(0, 1, 0).transformDirection(m); };
    expect(yon(0).x).toBeCloseTo(1); expect(yon(1).y).toBeCloseTo(1);
  });

  it('uzakta, 1900 binasında ve kapalıyken çizilmez; kapalıyken kollar modelde sabit durur', () => {
    const { w, b } = sehir(), v = new KuleSaatiView(w), say = (uzak = false) => { v.update(uzak); return v.sayi; };
    expect(say(true)).toBe(0); expect(say()).toBe(8);
    b.cag = '1900'; expect(say()).toBe(0); b.cag = undefined;
    const n = belediye().getAttribute('position').count;
    KAMU_MODEL.saat = false; expect(say()).toBe(0); expect(belediye().getAttribute('position').count).toBeGreaterThan(n); KAMU_MODEL.saat = true;
    KAMU_MODEL.belediye = false; expect(say()).toBe(0); KAMU_MODEL.belediye = true;
  });
});
