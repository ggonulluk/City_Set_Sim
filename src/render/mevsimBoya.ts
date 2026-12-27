import type * as THREE from 'three';
import { MEVSIM_GORUNUM } from '../data/mevsim';

/**
 * Mevsim boyası (Not 54): kar ve sonbahar, var olan malzemelerin parça gölgelendiricisinde renk olarak eklenir.
 * Yeni model, üçgen ya da çizim çağrısı yok; değerler tek yerden (`mevsimUni`, main.ts saatten ayarlar).
 */
/** uBinaKar: yapıların karı. Kapsam görünümünde 0 olur, yer ve ağaç karlı kalır (SORULAR 261). */
export const mevsimUni = { uKar: { value: 0 }, uBinaKar: { value: 0 }, uGuz: { value: 0 } };
/** `false`: kapsam görünümünde yerin ve ağacın karı da kalkar (eski görünüm). */
export const KAPSAM_KAR = { acik: true };

const ORTAK = `
uniform float uKar; uniform float uBinaKar; uniform float uGuz;
// Rengin yeşilliği: çim ve yaprak 1; kum, kaya, asfalt, duvar 0
float mvYesil(vec3 c) { return smoothstep(1.05, 1.3, c.g / max(0.001, max(c.r, c.b))); }
const vec3 mvKar = vec3(0.95, 1.0, 1.06);
`;

/** Arazi parçası: yalnızca yeşil yerler ağarır; kum, kaya ve yol görünür kalır. */
export const ARAZI_MEVSIM = `
  { float yz = mvYesil(diffuseColor.rgb);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.35, 0.88, 0.8), yz * uGuz * 0.6);
    diffuseColor.rgb = mix(diffuseColor.rgb, mvKar, yz * uKar * 0.88); }`;

/** Bina: çatı ve bahçe (vObjN, vHs, VARIETY giydirmeden gelir). */
export const BINA_MEVSIM = `
  // Bahçe (zemin seviyesi) yerle birlikte karlanır, üstü yapının karıdır
  float bkar = vObjP.y < 0.07 ? uKar : uBinaKar;
  if (bkar > 0.0) {
    float dik = step(0.035, vRawGlow) * step(vRawGlow, 0.045); // DIK_CATI (gar.ts)
    float ny = normalize(vObjN).y;
    float ust = mix(smoothstep(0.4, 0.75, ny), smoothstep(0.08, 0.35, ny), dik);
    float yz = mvYesil(diffuseColor.rgb);
    float pay = VARIETY == 1 ? ${MEVSIM_GORUNUM.evCati} : mix(${MEVSIM_GORUNUM.hizmetCati}, ${MEVSIM_GORUNUM.dikCati}, dik);
    diffuseColor.rgb = mix(diffuseColor.rgb, mvKar, ust * bkar * max(pay, yz * 0.85));
  }`;

export function mevsimEkle(sh: THREE.WebGLProgramParametersWithUniforms): void {
  Object.assign(sh.uniforms, mevsimUni);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + ORTAK);
}

/**
 * Ağaç ve çalı: sonbaharda sıcak yeşil yapraklar sararır (çamın mavimsi yeşili değişmez), kışın üstü karlanır.
 * Her ağaç kendi yerinden bir renk alır; bir kısmı yeşil kalır. onBeforeCompile içinde, vurgudan sonra çağrılır.
 */
export function agacMevsim(sh: THREE.WebGLProgramParametersWithUniforms): void {
  mevsimEkle(sh);
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying float vMvUst;\nvarying float vMvH;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      vMvUst = normal.y;
      vMvH = fract(sin(dot(floor(instanceMatrix[3].xz * 4.0), vec2(12.9898, 78.233))) * 43758.5453);`);
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying float vMvUst;\nvarying float vMvH;')
    .replace('#include <color_fragment>', `#include <color_fragment>
      { float yp = mvYesil(diffuseColor.rgb) * step(diffuseColor.b * 1.25, diffuseColor.r) * step(0.18, vMvH);
        float isik = diffuseColor.g / 0.45;
        vec3 guz = vMvH < 0.5 ? vec3(0.86, 0.5, 0.06) : vMvH < 0.8 ? vec3(0.8, 0.27, 0.04) : vec3(0.6, 0.12, 0.05);
        diffuseColor.rgb = mix(diffuseColor.rgb, guz * isik, yp * uGuz);
        diffuseColor.rgb = mix(diffuseColor.rgb, mvKar, smoothstep(0.15, 0.6, vMvUst) * uKar * 0.9); }`);
}
