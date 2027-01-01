import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { DUZEY_GECIS, DuzeyGecis } from '../src/render/duzeyGecis';

function kur() {
  const scene = new THREE.Scene(), isik = new THREE.DirectionalLight(), a = new THREE.Group(), b = new THREE.Group(), gizli = new THREE.Group();
  gizli.visible = false;
  scene.add(isik, a, b, gizli);
  const programs: { isReady(): boolean }[] = [], derlenen: THREE.Object3D[] = [], cizilen: THREE.Object3D[][] = [], golgeli: boolean[] = [];
  const d = { hazir: false }, golge = { needsUpdate: true };
  let hedef: unknown = null;
  const r = {
    info: { programs }, shadowMap: golge, getRenderTarget: () => hedef, setRenderTarget: (h: unknown) => { hedef = h; },
    getViewport: (v: THREE.Vector4) => v.set(0, 0, 100, 50), setViewport: () => undefined,
    compile: (o: THREE.Object3D) => { derlenen.push(o); golgeli.push(isik.castShadow); programs.push({ isReady: () => d.hazir }); },
    render: () => { expect(golge.needsUpdate).toBe(false); cizilen.push(scene.children.filter((c) => c.visible)); },
  } as unknown as THREE.WebGLRenderer;
  let son = 0;
  const g = new DuzeyGecis(r, scene, new THREE.OrthographicCamera(), isik, function* () { son++; yield; });
  return { g, isik, a, b, gizli, derlenen, golgeli, cizilen, d, golge, hedef: () => hedef, son: () => son };
}

describe('grafik düzeyi geçişi (SORULAR 324)', () => {
  it('programlar hazır olmadan geçmez; hazır olunca bir kez geçer, sahne eski hâline döner', () => {
    const k = kur();
    let gecti = 0;
    k.g.basla(true, true, 0, () => gecti++);
    for (let n = 1; n < 20; n++) k.g.adim(n * 16);
    expect([gecti, k.g.surer]).toEqual([0, true]);
    expect(k.derlenen).toEqual([k.a, k.b]); // gizli parça boşuna derlenmez
    expect([k.golgeli, k.isik.castShadow]).toEqual([[true, true], false]); // yeni gölge durumuyla hazırlanır, ekrandaki değişmez
    k.d.hazir = true;
    for (let n = 20; n < 60; n++) k.g.adim(n * 16);
    expect([gecti, k.g.surer, k.son()]).toEqual([1, false, 1]);
    expect(k.cizilen).toEqual([[k.isik, k.a], [k.isik, k.b]]);
    expect([k.a.visible, k.b.visible, k.gizli.visible, k.golge.needsUpdate]).toEqual([true, true, false, true]);
    expect(k.hedef()).toBeNull();
  });
  it('hazırlık takılırsa süre dolunca yine geçilir; bırakılırsa hiç geçmez', () => {
    const k = kur();
    let gecti = 0;
    k.g.basla(false, false, 0, () => gecti++);
    k.g.adim(16);
    k.g.adim(DUZEY_GECIS.azami * 1000 + 1);
    expect(gecti).toBe(1);
    k.g.basla(false, false, 0, () => gecti++);
    k.g.birak();
    k.g.adim(DUZEY_GECIS.azami * 1000 + 1);
    expect(gecti).toBe(1);
    expect(k.son()).toBe(0); // ortaya inerken son işlem ısıtılmaz
  });
});
