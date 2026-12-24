import * as THREE from 'three';

/**
 * Islak yol (Not 50): asfalt koyulaşır, su birikintileri göğün rengini yansıtır. Yalnızca var olan yol
 * malzemesinde renk; yeni çizim çağrısı yok. Değerleri main.ts ayarlar.
 */
export const islakUni = { uIslak: { value: 0 }, uGok: { value: new THREE.Color('#a9b4bf') }, uIslakT: { value: 0 } };

export function islakYol(sh: THREE.WebGLProgramParametersWithUniforms): void {
  Object.assign(sh.uniforms, islakUni);
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec2 vYol;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvYol = (modelMatrix * vec4(transformed, 1.0)).xz;');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform float uIslak; uniform float uIslakT; uniform vec3 uGok;\nvarying vec2 vYol; float suPay = 0.0;')
    .replace('#include <color_fragment>', `#include <color_fragment>
      if (uIslak > 0.0) {
        vec2 q = vYol * 2.6;
        float n = sin(q.x + 1.7 * sin(q.y * 0.7)) * sin(q.y * 1.3 + 1.5 * sin(q.x * 0.6)) + 0.4 * sin(q.x * 2.1 + q.y * 1.7);
        suPay = smoothstep(0.55, 0.95, n) * uIslak;
        diffuseColor.rgb *= 1.0 - 0.38 * uIslak;
      }`)
    .replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight, uGok * (0.66 + 0.06 * sin(uIslakT * 2.0 + vYol.x * 9.0 + vYol.y * 7.0)), suPay * 0.55);
      #include <opaque_fragment>`);
}
