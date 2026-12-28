import * as THREE from 'three';
import { cornerHeight, type Terrain } from '../sim/terrain';
import type { SmoothSurface } from './smoothTerrain';
import { GOL } from '../data/baraj';

/** Derinlik dokusunda saklanan en büyük derinlik (daha derini aynı renkte). */
export const MAX_DEPTH = 2;

/**
 * Su derinliği dokusu (Not 50): görünen arazinin her köşesinde su yüzeyine uzaklık, 0..MAX_DEPTH bayta sıkıştırılmış.
 * Yumuşak arazi açıksa ince ızgaradan (kıyı çizgisi görünen yüzeyle aynı yerde olsun).
 */
export function waterDepthData(t: Terrain, sm: SmoothSurface | null): { data: Uint8Array; w: number; steps: number } {
  const steps = sm ? sm.S : 1;
  const w = t.size * steps + 1;
  const data = new Uint8Array(w * w);
  // Baraj gölü (SORULAR 269) daha yüksekte: köşeye değen göl karesinin yüzüne göre
  const yuz = (a: number, b: number): number => {
    const N = t.size, x = a / steps, z = b / steps, i1 = Math.min(Math.floor(x), N - 1), j1 = Math.min(Math.floor(z), N - 1);
    // Duvar sırası da göl suyudur: bir kare öteye kadar bakılır
    let L = 0;
    for (let j = Math.max(0, j1 - 1); j <= Math.min(N - 1, j1 + 1); j++) for (let i = Math.max(0, i1 - 1); i <= Math.min(N - 1, i1 + 1); i++) L = Math.max(L, t.gol![j * N + i]);
    return L ? L - GOL.yuzPay : t.waterLevel;
  };
  for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
    const h = sm ? sm.H[b * w + a] : cornerHeight(t, a, b);
    const d = Math.min(MAX_DEPTH, Math.max(0, (t.gol ? yuz(a, b) : t.waterLevel) - h));
    data[b * w + a] = Math.round((d / MAX_DEPTH) * 255);
  }
  return { data, w, steps };
}

export type WaterUniforms = {
  uTime: { value: number };
  /** Fırtına gücü 0..1 (SORULAR 262). */
  uFirtina: { value: number };
  uDepth: { value: THREE.Texture };
  uDepthW: { value: number };
  uDepthS: { value: number };
  uFx: { value: number };
  uSun: { value: number };
  /** Baraj gölü kendi yüzünden ne kadar alçaldı (SORULAR 269); denizde hep 0. */
  uAlcal: { value: number };
};

export function depthTexture(t: Terrain, sm: SmoothSurface | null, old: THREE.DataTexture | null): THREE.DataTexture {
  const { data, w, steps } = waterDepthData(t, sm);
  old?.dispose();
  const tex = new THREE.DataTexture(data, w, w, THREE.RedFormat, THREE.UnsignedByteType);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.unpackAlignment = 1; // genişlik 4'ün katı değil: satırlar kaymasın
  tex.userData.steps = steps;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Su yüzeyi malzemesi: dalga köşe gölgelendiricisinde (her karede işlemci döngüsü yok),
 * derinliğe göre renk ve saydamlık (sığ turkuaz, derin koyu mavi); orta/yüksekte kıyı köpüğü ve güneş parıltısı.
 */
export function waterMaterial(base: THREE.Color, u: WaterUniforms): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: base, transparent: true, opacity: 0.88, roughness: 0.15, metalness: 0.05, flatShading: true, side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uFirtina;\nvarying vec2 vWXZ;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 wp0 = modelMatrix * vec4(transformed, 1.0);
        transformed.y += (sin(wp0.x * 1.3 + uTime * 1.1) + cos(wp0.z * 1.1 + uTime * 0.8)) * 0.025 * (1.0 + uFirtina * 0.6);
        vWXZ = wp0.xz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uTime; uniform sampler2D uDepth; uniform float uDepthW; uniform float uDepthS; uniform float uFx; uniform float uSun; uniform float uFirtina; uniform float uAlcal;
        varying vec2 vWXZ;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float wd = max(0.0, texture2D(uDepth, (vWXZ * uDepthS + 0.5) / uDepthW).r * ${MAX_DEPTH.toFixed(1)} - uAlcal);
        vec3 shallowC = vec3(0.33, 0.80, 0.83);
        vec3 deepC = diffuseColor.rgb * vec3(0.7, 0.85, 0.95);
        float wr = wd + uAlcal * 0.55 * smoothstep(0.0, 0.1, wd); // çekilen göl solmasın
        float dk = smoothstep(0.05, 0.75, wr);
        diffuseColor.rgb = mix(shallowC, deepC, dk);
        diffuseColor.a *= mix(0.7, 1.0, smoothstep(0.0, 0.6, wr));
        // Kıyı köpüğü: kıyıya yakın ince, dalgayla gidip gelen beyaz şerit
        float fw = uFirtina * 0.07 + 0.09 + 0.05 * sin(uTime * 1.6 + vWXZ.x * 2.7 + vWXZ.y * 2.1);
        float foam = (1.0 - smoothstep(fw * 0.5, fw, wd)) * uFx;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.97, 0.99, 1.0), foam * 0.85);
        diffuseColor.a = max(diffuseColor.a, foam * 0.95);
        // Fırtına: su koyulaşır, açıkta beyaz dalga tepeleri
        diffuseColor.rgb *= 1.0 - 0.28 * uFirtina;
        float faz = dot(vWXZ, vec2(2.6, 1.5)) + 0.9 * sin(vWXZ.y * 1.7 - vWXZ.x * 0.6) + uTime * 1.5;
        float parca = sin(vWXZ.x * 1.9 - vWXZ.y * 3.1 + 1.4 * sin(vWXZ.x * 0.8 + vWXZ.y * 0.5)) * sin(vWXZ.y * 0.9 + vWXZ.x * 0.7 + uTime * 0.25);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.95, 0.98), smoothstep(0.93, 1.0, sin(faz)) * smoothstep(0.15, 0.5, parca) * 0.75 * uFirtina * uFx * smoothstep(0.1, 0.4, wd));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        // Güneş parıltısı: kayan dalga deseninin tepeleri, gündüz
        vec2 sq = vWXZ * vec2(3.1, 2.7);
        float sp = sin(sq.x + 1.6 * sin(sq.y * 0.63 + uTime * 0.9) + uTime * 1.2) * sin(sq.y + 1.6 * sin(sq.x * 0.71 - uTime * 0.7) - uTime);
        sp *= 0.5 + 0.5 * sin(dot(vWXZ, vec2(0.37, 0.53)) * 2.0 + uTime * 0.6);
        totalEmissiveRadiance += vec3(1.0, 0.97, 0.88) * smoothstep(0.62, 0.9, sp) * 0.45 * uFx * uSun * smoothstep(0.15, 0.6, wd);`);
  };
  mat.customProgramCacheKey = () => 'su-v4';
  return mat;
}
