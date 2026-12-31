import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { LAMBA, haritaAcik, lambaEkle, lambaGece, lambaGuc, lambaLeke, lambaMalzeme, lambaYaz, yumusakIz } from '../src/render/lambaIsik';
import { DecorView } from '../src/render/decorView';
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
});
