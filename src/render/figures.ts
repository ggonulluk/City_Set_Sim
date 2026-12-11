import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { GeoBuilder } from './geo';

/**
 * Görsel paket 1: yuvarlak hatlı araçlar ve yürüyen figürler.
 * Yürüyüş tamamen köşe gölgelendiricisinde: bacaklar kalça, kollar omuz çevresinde sin(zaman + faz) ile sallanır.
 * Örnek başına 'aWalk' (faz, yürüyor mu) özniteliği; işlemci yalnızca bu iki sayıyı yazar.
 */

/** Yürüyüş saati: oyun hızıyla ilerler (duraklatınca adımlar da durur). */
export const walkClock = { value: 0 };

const rb = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 2, r);
const cap = (r: number, len: number) => new THREE.CapsuleGeometry(r, len, 3, 8);
const sph = (r: number, w = 10, h = 7) => new THREE.SphereGeometry(r, w, h);

/** Yuvarlak lastik + gri jant; zs: aks konumları, half: aks yarı genişliği. */
function wheels(g: GeoBuilder, zs: number[], half: number, r = 0.024): GeoBuilder {
  for (const z of zs) for (const s of [-1, 1]) {
    g.add(new THREE.CylinderGeometry(r, r, 0.022, 12).rotateZ(Math.PI / 2).translate(s * half, r, z), '#2b2b2b', 0, 0, 1);
    g.add(new THREE.CylinderGeometry(r * 0.5, r * 0.5, 0.024, 8).rotateZ(Math.PI / 2).translate(s * half, r, z), '#c9ccd2', 0, 0, 1);
  }
  return g;
}
/** Ön farlar (sarımsı) ve arka stoplar (kırmızı); w: yan uzaklık. */
function lamps(g: GeoBuilder, w: number, y: number, zf: number, zb: number): GeoBuilder {
  for (const s of [-1, 1]) {
    g.add(sph(0.011, 8, 6).scale(1, 1, 0.5).translate(s * w, y, zf), '#fff6d0', 0, 0, 1);
    g.add(sph(0.009, 8, 6).scale(1, 1, 0.5).translate(s * w, y, zb), '#e03b2f', 0, 0, 1);
  }
  return g;
}
const GLASS = '#bcd9ee';
/** Eski kutu modellerle aynı taban: tekerlek altı y = 0.012. */
const LIFT = 0.012;

/** Günümüzün yaygın araçları (+z'ye bakar, gövde beyaz: örnek rengiyle boyanır). */
export function roundVehicles() {
  const car = lamps(wheels(new GeoBuilder(true)
    .add(rb(0.13, 0.055, 0.24, 0.022).translate(0, 0.05, 0), '#ffffff')
    .add(rb(0.112, 0.06, 0.13, 0.028).translate(0, 0.09, -0.012), '#ffffff')
    .add(rb(0.116, 0.042, 0.134, 0.018).translate(0, 0.095, -0.012), GLASS, 0, 0, 1), [0.075, -0.075], 0.062), 0.042, 0.055, 0.121, -0.121);
  const van = lamps(wheels(new GeoBuilder(true)
    .add(rb(0.14, 0.12, 0.27, 0.03).translate(0, 0.088, -0.01), '#ffffff')
    .add(rb(0.142, 0.045, 0.06, 0.015).translate(0, 0.11, 0.1), GLASS, 0, 0, 1)
    .add(rb(0.144, 0.03, 0.17, 0.012).translate(0, 0.11, -0.05), GLASS, 0, 0, 1), [0.085, -0.085], 0.068), 0.048, 0.06, 0.125, -0.145);
  const truck = lamps(wheels(new GeoBuilder(true)
    .add(rb(0.15, 0.11, 0.1, 0.03).translate(0, 0.085, 0.12), '#ffffff')
    .add(rb(0.152, 0.045, 0.06, 0.014).translate(0, 0.11, 0.14), GLASS, 0, 0, 1)
    .add(rb(0.16, 0.15, 0.24, 0.02).translate(0, 0.11, -0.06), '#e8e4da', 0, 0, 1), [0.12, -0.02, -0.13], 0.075), 0.05, 0.06, 0.17, -0.18);
  const tir = lamps(wheels(new GeoBuilder(true)
    .add(rb(0.15, 0.12, 0.1, 0.03).translate(0, 0.09, 0.2), '#ffffff')
    .add(rb(0.152, 0.048, 0.06, 0.014).translate(0, 0.118, 0.22), GLASS, 0, 0, 1)
    .add(rb(0.16, 0.16, 0.36, 0.02).translate(0, 0.12, -0.05), '#f1efe8', 0, 0, 1), [0.2, 0.08, -0.12, -0.2], 0.075), 0.05, 0.06, 0.25, -0.23);
  const bus = (body: string, roof?: string) => {
    const g = new GeoBuilder(true)
      .add(rb(0.16, 0.16, 0.4, 0.035).translate(0, 0.105, 0), body)
      .add(rb(0.164, 0.055, 0.36, 0.015).translate(0, 0.135, -0.01), GLASS, 0, 0, 1)
      .add(rb(0.13, 0.07, 0.02, 0.008).translate(0, 0.13, 0.192), GLASS, 0, 0, 1);
    if (roof) g.add(rb(0.15, 0.02, 0.38, 0.008).translate(0, 0.19, 0), roof, 0, 0, 1);
    return lamps(wheels(g, [0.13, -0.13], 0.075), 0.055, 0.06, 0.201, -0.201);
  };
  const done = (g: GeoBuilder) => g.build().translate(0, LIFT, 0);
  return { car: done(car), van: done(van), truck: done(truck), tir: done(tir), bus: done(bus('#2f6fb8')), cityBus: done(bus('#3fae6a', '#f2f2ee')) };
}

/** Yaya (+z'ye bakar, ~0,15 boy). Tişört ve kollar örnek rengini alır; ten, saç, pantolon almaz. */
export function walkerModel(): THREE.BufferGeometry {
  const g = new GeoBuilder(true);
  for (const s of [-1, 1]) g.add(cap(0.009, 0.035).translate(s * 0.011, 0.026, 0), '#3b4a63', 0, s, 1);
  g.add(rb(0.044, 0.058, 0.032, 0.014).translate(0, 0.08, 0), '#ffffff');
  for (const s of [-1, 1]) {
    g.add(cap(0.0075, 0.034).translate(s * 0.028, 0.08, 0), '#ffffff', 0, 2 * s, 0);
    g.add(sph(0.008, 6, 4).translate(s * 0.028, 0.058, 0), '#f1c7a0', 0, 2 * s, 1);
  }
  g.add(sph(0.022).translate(0, 0.128, 0), '#f1c7a0', 0, 0, 1);
  g.add(sph(0.0235).scale(1, 0.75, 1).translate(0, 0.137, -0.003), '#4a3426', 0, 0, 1);
  for (const s of [-1, 1]) g.add(sph(0.003, 4, 3).translate(s * 0.008, 0.13, 0.021), '#222222', 0, 0, 1);
  return g.build();
}

export interface Gait {
  /** Uzuvların döndüğü yatay eksen: insan +z'ye bakar ('z'), hayvan +x'e ('x'). */
  axis: 'z' | 'x';
  hip: number;
  shoulder: number;
  /** rad/sn ve en büyük açı. */
  speed: number;
  swing: number;
}

const KEEP_COLOR = '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n  if (limb.y > 0.5) vColor.rgb = color.rgb;\n#endif';

/** Örnek rengini (araç boyası) yalnızca 'limb'.y = 0 parçalara uygula: cam, tekerlek, far, yük kasası kendi renginde kalır. */
export function keepColorMaterial(mat: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute vec2 limb;\n' + sh.vertexShader.replace('#include <color_vertex>', KEEP_COLOR);
  };
  mat.customProgramCacheKey = () => 'keep-color';
  return mat;
}

/**
 * Malzemeye yürüyüşü ekle. Geometride 'limb' (modelden) ve 'aWalk' (örnek başına) öznitelikleri olmalı.
 * 'aWalk' = (faz, yürüyor 0..1): duran figürün uzuvları düz durur.
 */
export function walkMaterial(mat: THREE.MeshStandardMaterial, gait: Gait): THREE.MeshStandardMaterial {
  const f = (n: number) => n.toFixed(4);
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uWalkT = walkClock;
    sh.vertexShader = 'uniform float uWalkT;\nattribute vec2 limb;\nattribute vec2 aWalk;\n' + sh.vertexShader
      .replace('#include <color_vertex>', KEEP_COLOR)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  {
    float sw = sin(uWalkT * ${f(gait.speed)} + aWalk.x) * aWalk.y;
    transformed.y += abs(sw) * 0.004;
    if (limb.x != 0.0) {
      bool arm = abs(limb.x) > 1.5;
      float pv = arm ? ${f(gait.shoulder)} : ${f(gait.hip)};
      float a = sw * ${f(gait.swing)} * sign(limb.x) * (arm ? -0.8 : 1.0);
      float c = cos(a), s = sin(a);
      float y = transformed.y - pv, h = transformed.${gait.axis};
      transformed.y = pv + y * c - h * s;
      transformed.${gait.axis} = h * c + y * s;
    }
  }`);
  };
  mat.customProgramCacheKey = () => `walk-${gait.axis}-${gait.speed}-${gait.swing}`;
  return mat;
}

/** InstancedMesh'e örnek başına yürüyüş özniteliği ekler. */
export function addWalkAttr(mesh: THREE.InstancedMesh): THREE.InstancedBufferAttribute {
  const a = new THREE.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count * 2), 2);
  a.setUsage(THREE.DynamicDrawUsage);
  mesh.geometry.setAttribute('aWalk', a);
  return a;
}

export const HUMAN_GAIT: Gait = { axis: 'z', hip: 0.05, shoulder: 0.1, speed: 9, swing: 0.6 };
