import * as THREE from 'three';

/**
 * Seçili nesneyi parlatma (Not 38): Yık aracında silinecek bina ya da süs kırmızı yanıp söner.
 * Kare maskesi bir doku (harita boyu × harita boyu, 1 bayt); örneğin konumu hangi kareye düşüyorsa ona bakar.
 * Maske yalnızca seçim değişince yazılır, her karede yalnızca zaman artar (ucuz).
 */
export class Highlight {
  readonly tex: THREE.DataTexture;
  readonly uniforms = { uHiTex: { value: null as THREE.Texture | null }, uHiSize: { value: 1 }, uHiTime: { value: 0 }, uHiOn: { value: 0 }, uHiRenk: { value: new THREE.Vector3(1, 0.3, 0.25) }, uHiIsik: { value: new THREE.Vector3(1, 0.18, 0.1) } };
  private data: Uint8Array;
  private key = '';

  constructor(private size: number) {
    this.data = new Uint8Array(size * size);
    this.tex = new THREE.DataTexture(this.data, size, size, THREE.RedFormat, THREE.UnsignedByteType);
    this.tex.magFilter = this.tex.minFilter = THREE.NearestFilter;
    this.tex.needsUpdate = true;
    this.uniforms.uHiTex.value = this.tex;
    this.uniforms.uHiSize.value = size;
  }

  /** Parlama rengi: Yık kırmızısı ya da bulma yeşili (Not 92; kırmızı 'silinecek' demek). */
  renk(r: 'yik' | 'bul'): void {
    if (r === 'bul') { this.uniforms.uHiRenk.value.set(0.12, 0.8, 0.25); this.uniforms.uHiIsik.value.set(0.03, 0.55, 0.12); }
    else { this.uniforms.uHiRenk.value.set(1, 0.3, 0.25); this.uniforms.uHiIsik.value.set(1, 0.18, 0.1); }
  }

  /** Parlayacak kareler (boş: kapalı). Aynı seçim tekrar verilirse doku yeniden yüklenmez. */
  set(tiles: [number, number][]): void {
    const key = tiles.map(([i, j]) => j * this.size + i).join(',');
    if (key === this.key) return;
    this.key = key;
    this.data.fill(0);
    for (const [i, j] of tiles) if (i >= 0 && j >= 0 && i < this.size && j < this.size) this.data[j * this.size + i] = 255;
    this.tex.needsUpdate = true;
    this.uniforms.uHiOn.value = tiles.length ? 1 : 0;
  }

  tick(time: number): void {
    this.uniforms.uHiTime.value = time;
  }

  /** Örneklenmiş (instanced) malzemeye parlamayı ekle: onBeforeCompile içinde çağır. */
  inject(sh: THREE.WebGLProgramParametersWithUniforms): void {
    Object.assign(sh.uniforms, this.uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uHiTex;\nuniform float uHiSize;\nuniform float uHiOn;\nvarying float vHi;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vHi = 0.0;
        if (uHiOn > 0.5) {
          vec2 hiT = (floor(instanceMatrix[3].xz) + 0.5) / uHiSize;
          vHi = texture2D(uHiTex, hiT).r;
        }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uHiTime;\nuniform vec3 uHiRenk;\nuniform vec3 uHiIsik;\nvarying float vHi;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uHiIsik * vHi * (0.35 + 0.3 * sin(uHiTime * 7.0));`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb, uHiRenk, vHi * 0.45);`);
  }
}
