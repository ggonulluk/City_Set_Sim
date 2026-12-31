import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { FENER, LAMBA, haritaAcik, kesintiler, lambaEkle, lambaGece, lambaGuc, lambaLeke, lambaMalzeme, lambaYaz, yananlar, yumusakIz } from '../src/render/lambaIsik';
import { DecorView } from '../src/render/decorView';
import { ParkView } from '../src/render/parkView';
import { gfx } from '../src/render/quality';
import { World } from '../src/sim/world';

describe('lamba ışığı (SORULAR 311)', () => {
  it('leke lambanın altında parlak, yarıçapın dışında sıfır; üst üste binince patlamaz', () => {
    const { W, veri } = lambaLeke(64, [10, 2, 10, 10.1, 2, 10, 10, 2, 10.1]), q = W / 64;
    const oku = (x: number, z: number) => veri[(Math.floor(z * q) * W + Math.floor(x * q)) * 2];
    expect(oku(10, 10)).toBeGreaterThan(1); expect(oku(10, 10)).toBeLessThanOrEqual(1.25);
    expect(oku(10 + LAMBA.yaricap + 0.3, 10)).toBe(0);
    expect(veri[(Math.floor(10 * q) * W + Math.floor(10 * q)) * 2 + 1]).toBe(2);
    expect(() => lambaLeke(64, [0, 1, 0, 64, 1, 64])).not.toThrow(); // haritanın köşesi
  });

  it('malzemenin kendi eki ve anahtarı korunur, iki kez sarılmaz; uymayan şablona dokunmaz', () => {
    const m = new THREE.MeshStandardMaterial(); let cagri = 0;
    m.onBeforeCompile = () => { cagri++; }; m.customProgramCacheKey = () => 'benim';
    lambaMalzeme(m); lambaMalzeme(m);
    expect(m.customProgramCacheKey()).toBe('benim|lamba');
    const sh = { vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader, uniforms: {} };
    m.onBeforeCompile(sh as never, null as never);
    expect(cagri).toBe(1);
    expect(sh.vertexShader.split('varying vec3 vLmb').length).toBe(2);
    expect(sh.fragmentShader).toContain('uLmbG > 0.01');
    // Anahtarı olmayan iki ayrı malzeme aynı programa düşmez
    const a = new THREE.MeshStandardMaterial(), b = new THREE.MeshStandardMaterial();
    a.onBeforeCompile = (s) => { s.vertexShader += '//a'; }; b.onBeforeCompile = (s) => { s.vertexShader += '//b'; };
    lambaMalzeme(a); lambaMalzeme(b);
    expect(a.customProgramCacheKey()).not.toBe(b.customProgramCacheKey());
    const yok = { vertexShader: 'x', fragmentShader: 'y', uniforms: {} };
    expect(lambaEkle(yok)).toBe(false); expect(yok.vertexShader).toBe('x');
  });

  it('gece ve orta grafikte harita, düşükte yumuşak iz; gündüz ve lambasız şehirde kapalı', () => {
    const duzey = gfx.level, w = new World(42, 32, { flat: true });
    w.placeDecor([[10, 10]], 'lamba');
    const v = new DecorView(w), iz = () => (v as unknown as { meshes: Map<string, THREE.InstancedMesh> }).meshes.get('isik')!.visible;
    gfx.level = 1; v.update(1, 10); expect([lambaGuc() > 1, iz()]).toEqual([true, false]);
    v.update(0, 10); expect(lambaGuc()).toBe(0);
    gfx.level = 0; v.update(1, 10); expect([lambaGuc(), iz()]).toEqual([0, true]);
    gfx.level = 1; LAMBA.harita = false; v.update(1, 10); LAMBA.harita = true; expect([lambaGuc(), iz()]).toEqual([0, true]);
    const bosSehir = new DecorView(new World(42, 32, { flat: true })); bosSehir.update(1, 10); expect(lambaGuc()).toBe(0);
    v.update(1, 10); gfx.level = duzey;
    lambaYaz(32, []); lambaGece(1, 1); expect(lambaGuc()).toBe(0); expect(haritaAcik(0)).toBe(false);
  });

  it('yumuşak izin kenarı siyah, ortası parlak', () => {
    const g = yumusakIz(0.6, 0), p = g.getAttribute('position'), c = g.getAttribute('color');
    for (let k = 0; k < p.count; k++) { const r = Math.hypot(p.getX(k), p.getZ(k)); if (r > 0.59) expect(c.getX(k)).toBeLessThan(0.01); if (r < 0.01) expect(c.getX(k)).toBeGreaterThan(0.99); }
  });

  it('park feneri küçük ve loş leke bırakır; park yapılınca eklenir, yıkılınca gider, kapatılınca eski hâl (SORULAR 312)', () => {
    const { W, veri } = lambaLeke(64, [], [10, 2, 10]), q = W / 64, oku = (x: number) => veri[(Math.floor(10 * q) * W + Math.floor(x * q)) * 2];
    expect(oku(10)).toBeGreaterThan(0.4); expect(oku(10)).toBeLessThanOrEqual(FENER.guc); expect(oku(10.8)).toBe(0);
    const duzey = gfx.level; gfx.level = 1;
    const w = new World(42, 32, { flat: true }); w.rekor = 5000; w.placeRoads([[9, 11], [10, 11], [11, 11]], 1);
    const d = new DecorView(w), p = new ParkView(w, d), guc = () => { p.update(0.1, true, true); d.update(1, 10); return lambaGuc(); };
    expect(guc()).toBe(0);
    expect(w.placeService(10, 10, 'park')).toBeTruthy(); expect(guc()).toBeGreaterThan(1);
    w.bulldoze([[10, 10]]); expect(guc()).toBe(0);
    FENER.acik = false; w.placeService(10, 10, 'park'); expect(guc()).toBe(0); FENER.acik = true;
    gfx.level = duzey;
  });

  it('elektrik kesintisinde o çevrenin lambaları söner, bitince yanar; kapalı dükkân lambayı söndürmez (SORULAR 314)', () => {
    expect(kesintiler([[5, 5, 0.3], [9, 9, 3]])).toEqual([[9, 9, 3]]);
    expect(yananlar([1, 0, 1, 9, 0, 9], [1, 1, 9, 9], [[9, 9, 3]])).toEqual([1, 0, 1]);
    const duzey = gfx.level; gfx.level = 1;
    const w = new World(42, 32, { flat: true }); w.rekor = 5000; w.placeRoads([[9, 11], [10, 11], [11, 11]], 1);
    w.placeDecor([[8, 10]], 'lamba'); expect(w.placeService(10, 10, 'park')).toBeTruthy();
    const d = new DecorView(w), p = new ParkView(w, d), guc = () => { p.update(0.1, true, true); d.update(1, 10); return lambaGuc(); };
    expect(guc()).toBeGreaterThan(1);
    w.events.karanlik = [[8.5, 10.5, 0.3]]; expect(guc()).toBeGreaterThan(1);
    w.events.karanlik = [[9.5, 10.5, 3]]; expect(guc()).toBe(0); // lamba da park feneri de sönük
    LAMBA.kesinti = false; expect(guc()).toBeGreaterThan(1); LAMBA.kesinti = true;
    expect(guc()).toBe(0); w.events.karanlik = []; expect(guc()).toBeGreaterThan(1);
    gfx.level = duzey;
  });

  it('three.js temel malzemesinde kesinti eki yerine oturur', () => {
    const v = THREE.ShaderLib.basic.vertexShader, f = THREE.ShaderLib.basic.fragmentShader;
    for (const s of ['#include <common>', '#include <begin_vertex>']) expect(v).toContain(s);
    for (const s of ['#include <common>', '#include <opaque_fragment>']) expect(f).toContain(s);
  });
});
