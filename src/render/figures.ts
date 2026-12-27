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
/** Uzuvların salınım payı: 10 Kasım saygı duruşunda 0 (herkes ayakları bitişik durur), öteki zamanlarda 1. */
export const walkPay = { value: 1 };

/** Orta mesafe ayrıntısı (performans 2. adım): aynı biçim, daha az kenar. `ortaAyrinti(fn)` içinde 1. */
let orta = 0;
/** fn'in kurduğu modeller orta ayrıntıyla (yuvarlatma tek basamak, küre ve kapsül az dilimli) kurulur. */
export function ortaAyrinti<T>(fn: () => T): T {
  orta = 1;
  try { return fn(); } finally { orta = 0; }
}
const rb = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, orta ? 1 : 2, r);
const cap = (r: number, len: number) => orta ? new THREE.CapsuleGeometry(r, len, 1, 5) : new THREE.CapsuleGeometry(r, len, 3, 8);
const sph = (r: number, w = 10, h = 7) => orta ? new THREE.SphereGeometry(r, Math.max(4, Math.round(w / 2)), Math.max(3, Math.round(h / 2))) : new THREE.SphereGeometry(r, w, h);

/** Yuvarlak lastik + gri jant; zs: aks konumları, half: aks yarı genişliği. */
function wheels(g: GeoBuilder, zs: number[], half: number, r = 0.024): GeoBuilder {
  for (const z of zs) for (const s of [-1, 1]) {
    g.add(new THREE.CylinderGeometry(r, r, 0.022, orta ? 6 : 12).rotateZ(Math.PI / 2).translate(s * half, r, z), '#2b2b2b', 0, 0, 1);
    if (!orta) g.add(new THREE.CylinderGeometry(r * 0.5, r * 0.5, 0.024, 8).rotateZ(Math.PI / 2).translate(s * half, r, z), '#c9ccd2', 0, 0, 1);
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
  // Arazi aracı: yüksek ve uzun tavanlı; küçük araba: kısa, yuvarlak
  const suv = lamps(wheels(new GeoBuilder(true)
    .add(rb(0.138, 0.066, 0.25, 0.02).translate(0, 0.06, 0), '#ffffff')
    .add(rb(0.124, 0.066, 0.18, 0.022).translate(0, 0.112, -0.03), '#ffffff')
    .add(rb(0.128, 0.042, 0.172, 0.014).translate(0, 0.114, -0.03), GLASS, 0, 0, 1), [0.08, -0.08], 0.066), 0.045, 0.064, 0.126, -0.126);
  const mini = lamps(wheels(new GeoBuilder(true)
    .add(rb(0.126, 0.058, 0.19, 0.026).translate(0, 0.052, 0), '#ffffff')
    .add(rb(0.112, 0.07, 0.13, 0.034).translate(0, 0.1, -0.018), '#ffffff')
    .add(rb(0.116, 0.044, 0.126, 0.02).translate(0, 0.102, -0.018), GLASS, 0, 0, 1), [0.06, -0.06], 0.062), 0.04, 0.056, 0.096, -0.096);
  const van = lamps(wheels(new GeoBuilder(true)
    .add(rb(0.14, 0.12, 0.27, 0.03).translate(0, 0.088, -0.01), '#ffffff')
    .add(rb(0.142, 0.045, 0.06, 0.015).translate(0, 0.11, 0.1), GLASS, 0, 0, 1)
    .add(rb(0.144, 0.03, 0.17, 0.012).translate(0, 0.11, -0.05), GLASS, 0, 0, 1), [0.085, -0.085], 0.068), 0.048, 0.06, 0.125, -0.145);
  const truck = lamps(wheels(new GeoBuilder(true)
    .add(rb(0.15, 0.11, 0.1, 0.03).translate(0, 0.085, 0.12), '#f1efe8', 0, 0, 1)
    .add(rb(0.152, 0.045, 0.06, 0.014).translate(0, 0.11, 0.14), GLASS, 0, 0, 1)
    .add(rb(0.16, 0.15, 0.24, 0.02).translate(0, 0.11, -0.06), '#ffffff'), [0.12, -0.02, -0.13], 0.075), 0.05, 0.06, 0.17, -0.18);
  const tir = lamps(wheels(new GeoBuilder(true)
    .add(rb(0.15, 0.12, 0.1, 0.03).translate(0, 0.09, 0.2), '#f1efe8', 0, 0, 1)
    .add(rb(0.152, 0.048, 0.06, 0.014).translate(0, 0.118, 0.22), GLASS, 0, 0, 1)
    .add(rb(0.16, 0.16, 0.36, 0.02).translate(0, 0.12, -0.05), '#ffffff'), [0.2, 0.08, -0.12, -0.2], 0.075), 0.05, 0.06, 0.25, -0.23);
  const bus = (body: string, roof?: string) => {
    const g = new GeoBuilder(true)
      .add(rb(0.16, 0.16, 0.4, 0.035).translate(0, 0.105, 0), body)
      .add(rb(0.164, 0.055, 0.36, 0.015).translate(0, 0.135, -0.01), GLASS, 0, 0, 1)
      .add(rb(0.13, 0.07, 0.02, 0.008).translate(0, 0.13, 0.192), GLASS, 0, 0, 1);
    if (roof) g.add(rb(0.15, 0.02, 0.38, 0.008).translate(0, 0.19, 0), roof, 0, 0, 1);
    return lamps(wheels(g, [0.13, -0.13], 0.075), 0.055, 0.06, 0.201, -0.201);
  };
  const done = (g: GeoBuilder) => g.build().translate(0, LIFT, 0);
  return { car: done(car), suv: done(suv), mini: done(mini), van: done(van), truck: done(truck), tir: done(tir), bus: done(bus('#2f6fb8')), cityBus: done(bus('#3fae6a', '#f2f2ee')) };
}

/** Yuvarlatılmış kutu, eski `box` gibi taban yüksekliğiyle: (x, z) taban merkezi, y0 taban. */
function rbox(g: GeoBuilder, w: number, h: number, d: number, x: number, y0: number, z: number, r: number, color: string): GeoBuilder {
  return g.add(rb(w, h, d, Math.min(r, w / 2, h / 2, d / 2) * 0.999).translate(x, y0 + h / 2, z), color);
}
/** Tepe lambası: yuvarlak gövde, sol kırmızı sağ mavi (ya da tek renk). */
function lightbar(g: GeoBuilder, y: number, z: number, w = 0.09, a = '#ff3b3b', b = '#3b7bff'): GeoBuilder {
  rbox(g, w + 0.008, 0.012, 0.034, 0, y, z, 0.005, '#e8e8ea');
  rbox(g, w / 2, 0.02, 0.03, -w / 4, y + 0.008, z, 0.009, a);
  return rbox(g, w / 2, 0.02, 0.03, w / 4, y + 0.008, z, 0.009, b);
}

/**
 * Günümüzün görev ve hizmet araçları (görsel paket 2). Renkler modelde: örnek rengi beyaz.
 * Kabin + kasa düzeni eski kutu modellerle aynı ölçüde (aynı şerit, aynı uzunluk).
 */
export function roundMissionVehicles() {
  const GL = GLASS;
  // Kabinli kamyon iskeleti: kabin önde (z), kasa arkada
  const cab = (g: GeoBuilder, color: string, z: number, h = 0.105, w = 0.15) => {
    rbox(g, w, h, 0.1, 0, 0.03, z, 0.028, color);
    return rbox(g, w + 0.002, 0.042, 0.05, 0, 0.03 + h - 0.058, z + 0.03, 0.012, GL);
  };

  const fire = new GeoBuilder();
  cab(fire, '#e8412c', 0.14, 0.12, 0.16);
  rbox(fire, 0.17, 0.13, 0.25, 0, 0.035, -0.06, 0.02, '#d63a28');
  for (const zz of [-0.14, -0.06, 0.02]) rbox(fire, 0.172, 0.05, 0.05, 0, 0.07, zz, 0.008, '#b8b8bc'); // dolap kapakları
  for (const s of [-1, 1]) fire.add(new THREE.BoxGeometry(0.008, 0.008, 0.3).translate(s * 0.022, 0.178, -0.06), '#d8d8d8'); // merdiven
  for (let k = 0; k < 6; k++) fire.add(new THREE.BoxGeometry(0.044, 0.006, 0.006).translate(0, 0.178, -0.19 + k * 0.05), '#d8d8d8');
  lightbar(fire, 0.15, 0.14, 0.1);
  lamps(wheels(fire, [0.14, -0.02, -0.14], 0.075), 0.055, 0.06, 0.191, -0.186);

  const ambulance = new GeoBuilder();
  rbox(ambulance, 0.15, 0.13, 0.28, 0, 0.03, -0.01, 0.03, '#f7f7f4');
  rbox(ambulance, 0.152, 0.045, 0.06, 0, 0.1, 0.1, 0.014, GL);
  rbox(ambulance, 0.154, 0.024, 0.2, 0, 0.085, -0.04, 0.008, '#e8412c');
  ambulance.add(new THREE.BoxGeometry(0.005, 0.04, 0.012).translate(0.078, 0.07, -0.06), '#e8412c').add(new THREE.BoxGeometry(0.005, 0.012, 0.04).translate(0.078, 0.07, -0.06), '#e8412c');
  ambulance.add(new THREE.BoxGeometry(0.005, 0.04, 0.012).translate(-0.078, 0.07, -0.06), '#e8412c').add(new THREE.BoxGeometry(0.005, 0.012, 0.04).translate(-0.078, 0.07, -0.06), '#e8412c');
  lightbar(ambulance, 0.158, 0.08);
  lamps(wheels(ambulance, [0.085, -0.085], 0.072), 0.05, 0.06, 0.13, -0.15);

  const police = new GeoBuilder()
    .add(rb(0.13, 0.055, 0.24, 0.022).translate(0, 0.05, 0), '#f7f7f4')
    .add(rb(0.133, 0.024, 0.2, 0.008).translate(0, 0.058, 0), '#2f5fb8')
    .add(rb(0.112, 0.06, 0.13, 0.028).translate(0, 0.09, -0.012), '#f7f7f4')
    .add(rb(0.116, 0.042, 0.134, 0.018).translate(0, 0.095, -0.012), GL);
  lightbar(police, 0.117, -0.012, 0.08);
  lamps(wheels(police, [0.075, -0.075], 0.062), 0.042, 0.055, 0.121, -0.121);

  const repair = new GeoBuilder();
  rbox(repair, 0.14, 0.12, 0.27, 0, 0.03, -0.01, 0.03, '#f08a24');
  rbox(repair, 0.142, 0.045, 0.06, 0, 0.092, 0.1, 0.014, GL);
  rbox(repair, 0.143, 0.018, 0.27, 0, 0.075, -0.01, 0.008, '#ffffff');
  for (const zz of [-0.1, -0.03]) repair.add(new THREE.BoxGeometry(0.008, 0.006, 0.07).translate(0, 0.153, zz), '#9a9aa0'); // tavan merdiveni
  lightbar(repair, 0.148, 0.06, 0.08, '#ffb020', '#ffb020');
  lamps(wheels(repair, [0.085, -0.085], 0.068), 0.048, 0.06, 0.125, -0.145);

  // İşçi servisi (SORULAR 176): okul servisinin gövdesi, beyaz ve mavi şeritli
  const isci = new GeoBuilder();
  rbox(isci, 0.15, 0.15, 0.32, 0, 0.03, 0, 0.035, '#f4f6f8');
  rbox(isci, 0.153, 0.05, 0.27, 0, 0.11, -0.015, 0.014, GL);
  rbox(isci, 0.154, 0.03, 0.31, 0, 0.066, 0, 0.006, '#2f6fe0');
  rbox(isci, 0.12, 0.06, 0.02, 0, 0.1, 0.152, 0.008, GL);
  lamps(wheels(isci, [0.1, -0.1], 0.072), 0.05, 0.06, 0.161, -0.161);

  const school = new GeoBuilder();
  rbox(school, 0.15, 0.15, 0.32, 0, 0.03, 0, 0.035, '#f6c21c');
  rbox(school, 0.153, 0.05, 0.27, 0, 0.11, -0.015, 0.014, GL);
  rbox(school, 0.154, 0.014, 0.31, 0, 0.075, 0, 0.006, '#2b2b2b');
  rbox(school, 0.12, 0.06, 0.02, 0, 0.1, 0.152, 0.008, GL);
  school.add(new THREE.BoxGeometry(0.09, 0.016, 0.004).translate(0, 0.17, 0.162), '#2b2b2b'); // "OKUL" tabelası
  lamps(wheels(school, [0.1, -0.1], 0.072), 0.05, 0.06, 0.161, -0.161);

  const garbage = new GeoBuilder();
  cab(garbage, '#f2f2ee', 0.12);
  rbox(garbage, 0.16, 0.15, 0.24, 0, 0.035, -0.06, 0.04, '#3f8f4f');
  rbox(garbage, 0.162, 0.05, 0.06, 0, 0.11, -0.17, 0.02, '#2f6f3f');
  garbage.add(new THREE.BoxGeometry(0.163, 0.012, 0.2).translate(0, 0.09, -0.06), '#f2f2ee');
  lamps(wheels(garbage, [0.12, -0.02, -0.13], 0.075), 0.05, 0.06, 0.17, -0.2);

  const mixer = new GeoBuilder();
  cab(mixer, '#f2f2ee', 0.12);
  rbox(mixer, 0.15, 0.03, 0.26, 0, 0.03, -0.06, 0.01, '#7a7a7a');
  mixer.add(new THREE.CylinderGeometry(0.068, 0.045, 0.2, 14).rotateX(Math.PI / 2 - 0.25).translate(0, 0.13, -0.06), '#e8e4da');
  mixer.add(new THREE.SphereGeometry(0.068, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(-Math.PI / 2 - 0.25).translate(0, 0.155, 0.035), '#e8e4da');
  for (const t of [-0.05, 0.02]) mixer.add(new THREE.TorusGeometry(0.062, 0.006, 4, 16).rotateX(-0.25).translate(0, 0.13 + t * 0.25, -0.06 + t), '#d9822b'); // spiral şerit
  lamps(wheels(mixer, [0.12, -0.02, -0.13], 0.075), 0.05, 0.06, 0.17, -0.19);

  const post = new GeoBuilder();
  rbox(post, 0.13, 0.11, 0.24, 0, 0.03, -0.01, 0.03, '#f2c230');
  rbox(post, 0.132, 0.04, 0.05, 0, 0.085, 0.09, 0.012, GL);
  rbox(post, 0.133, 0.022, 0.18, 0, 0.07, -0.04, 0.008, '#2f5fb8');
  post.add(new THREE.BoxGeometry(0.004, 0.02, 0.03).translate(0.067, 0.11, -0.04), '#ffffff').add(new THREE.BoxGeometry(0.004, 0.02, 0.03).translate(-0.067, 0.11, -0.04), '#ffffff'); // zarf
  lamps(wheels(post, [0.075, -0.075], 0.062), 0.044, 0.055, 0.11, -0.13);

  // SORULAR 159: kasa beyaz, örnek rengiyle boyanır (carView CARGO_COLORS); kabin, cam ve şerit kendi renginde
  const cargo = new GeoBuilder(true)
    .add(rb(0.14, 0.095, 0.1, 0.028).translate(0, 0.0775, 0.12), '#f2f2ee', 0, 0, 1)
    .add(rb(0.142, 0.042, 0.05, 0.012).translate(0, 0.088, 0.15), GL, 0, 0, 1)
    .add(rb(0.15, 0.14, 0.2, 0.02).translate(0, 0.105, -0.05), '#ffffff')
    .add(rb(0.153, 0.03, 0.08, 0.01).translate(0, 0.105, -0.05), '#f2f2ee', 0, 0, 1);
  lamps(wheels(cargo, [0.11, -0.02, -0.11], 0.07), 0.048, 0.06, 0.17, -0.15);

  const done = (g: GeoBuilder) => g.build().translate(0, LIFT, 0);
  return { fire: done(fire), ambulance: done(ambulance), police: done(police), repair: done(repair), school: done(school), garbage: done(garbage), mixer: done(mixer), post: done(post), cargo: done(cargo), isci: done(isci) };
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

/** Taraftarın atkısı ve bayrağı (SORULAR 210): beyaz parçalar takım rengine boyanır; yayayla aynı konumda çizilir. */
export function taraftarSusu(): THREE.BufferGeometry {
  const g = new GeoBuilder(true);
  g.add(new THREE.TorusGeometry(0.017, 0.0075, 5, 10).rotateX(Math.PI / 2).translate(0, 0.109, 0), '#ffffff');
  g.box(0.013, 0.042, 0.007, 0.01, 0.066, 0.019, '#ffffff');
  g.add(new THREE.CylinderGeometry(0.0032, 0.0032, 0.21, 4).translate(-0.036, 0.165, 0.004), '#7a5a3a', 0, 0, 1);
  g.add(new THREE.BoxGeometry(0.004, 0.084, 0.125).translate(-0.036, 0.225, -0.06), '#ffffff');
  g.add(new THREE.BoxGeometry(0.0046, 0.026, 0.125).translate(-0.036, 0.225, -0.06), '#ffffff', 0, 0, 1);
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
  /** Bacağın ön-arka uzaklığı (dört ayaklılarda kalça noktası ±reach; insanda 0). */
  reach?: number;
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
 * `poz`: çalışan görevliler (isHareketi.ts) için örnek başına 'aPoz' = (sol kol, sağ kol, öne eğim, ellerin yaklaşması); işi olan kol yürürken sallanmaz.
 */
export function walkMaterial(mat: THREE.MeshStandardMaterial, gait: Gait, poz = false): THREE.MeshStandardMaterial {
  const f = (n: number) => n.toFixed(4);
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uWalkT = walkClock;
    sh.uniforms.uWalkPay = walkPay;
    sh.vertexShader = 'uniform float uWalkT;\nuniform float uWalkPay;\nattribute vec2 limb;\nattribute vec2 aWalk;\n' + (poz ? 'attribute vec4 aPoz;\n' : '') + sh.vertexShader
      .replace('#include <color_vertex>', KEEP_COLOR)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  {
    float sw = sin(uWalkT * ${f(gait.speed)} + aWalk.x) * aWalk.y * uWalkPay;
    transformed.y += abs(sw) * 0.004;
    if (limb.x != 0.0) {
      bool arm = abs(limb.x) > 1.5;
      float pv = arm ? ${f(gait.shoulder)} : ${f(gait.hip)};
      float a = sw * ${f(gait.swing)} * sign(limb.x) * (arm ? -0.8 : 1.0)${poz ? ' * (arm ? 1.0 - clamp(max(aPoz.w, abs(aPoz.x) * 3.0), 0.0, 1.0) : 1.0) - (arm ? (limb.x < 0.0 ? aPoz.x : aPoz.y) : 0.0)' : ''};
      float c = cos(a), s = sin(a);
      float h0 = sign(transformed.${gait.axis}) * ${f(gait.reach ?? 0)};
      float y = transformed.y - pv, h = transformed.${gait.axis} - h0;
${poz ? '      if (arm) transformed.x += sign(limb.x) * y * aPoz.w * 0.55;\n' : ''}      transformed.y = pv + y * c - h * s;
      transformed.${gait.axis} = h0 + h * c + y * s;
    }${poz ? `
    if (abs(limb.x) != 1.0) {
      float pc = cos(aPoz.z), ps = sin(aPoz.z), py = transformed.y - ${f(gait.hip)}, pz = transformed.z;
      transformed.y = ${f(gait.hip)} + py * pc - pz * ps;
      transformed.z = pz * pc + py * ps;
    }` : ''}
  }`);
  };
  mat.customProgramCacheKey = () => `walk-${gait.axis}-${gait.hip}-${gait.shoulder}-${gait.speed}-${gait.swing}-${gait.reach ?? 0}${poz ? '-poz' : ''}`;
  return mat;
}

/** InstancedMesh'e örnek başına yürüyüş özniteliği ekler. */
export function addWalkAttr(mesh: THREE.InstancedMesh): THREE.InstancedBufferAttribute {
  const a = new THREE.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count * 2), 2);
  a.setUsage(THREE.DynamicDrawUsage);
  mesh.geometry.setAttribute('aWalk', a);
  return a;
}

/**
 * Sokak hayvanları (görsel paket 3), +x'e bakar. Gövde beyaz: kedi ve köpek örnek rengiyle boyanır; göz, burun boyanmaz.
 * Dört ayaklılarda çapraz çiftler birlikte adım atar (sol ön + sağ arka): limb ±1.
 */
export type HayvanTur = 'kedi' | 'kopek' | 'tavuk' | 'inek' | 'sincap';
export function animalModel(tur: HayvanTur): THREE.BufferGeometry {
  const g = new GeoBuilder(true);
  const legs = (pts: [number, number][], r: number, len: number, color: string, keep = 0) => {
    // Bacak kalça noktasından aşağı; kod: ön-sol ve arka-sağ +1, ötekiler -1
    for (const [x, z] of pts) g.add(cap(r, Math.max(0.001, len - 2 * r)).translate(x, len / 2, z), color, 0, x * z > 0 ? 1 : -1, keep);
  };
  const eyes = (x: number, y: number, dz: number, r = 0.004) => { for (const s of [-1, 1]) g.add(sph(r, 6, 4).translate(x, y, s * dz), '#222222', 0, 0, 1); };
  switch (tur) {
    case 'kedi': {
      const L = 0.04;
      g.add(cap(0.024, 0.06).rotateZ(Math.PI / 2).translate(0, L + 0.012, 0), '#ffffff');
      g.add(sph(0.027).translate(0.058, L + 0.038, 0), '#ffffff');
      for (const s of [-1, 1]) g.add(new THREE.ConeGeometry(0.011, 0.026, 4).translate(0.055, L + 0.07, s * 0.015), '#ffffff');
      g.add(sph(0.005, 6, 4).translate(0.085, L + 0.034, 0), '#e88a9a', 0, 0, 1);
      eyes(0.079, L + 0.046, 0.011);
      g.add(cap(0.006, 0.05).rotateZ(0.45).translate(-0.058, L + 0.04, 0), '#ffffff');
      legs([[0.032, 0.014], [0.032, -0.014], [-0.032, 0.014], [-0.032, -0.014]], 0.008, L, '#ffffff');
      break;
    }
    case 'kopek': {
      const L = 0.048;
      g.add(cap(0.028, 0.07).rotateZ(Math.PI / 2).translate(0, L + 0.014, 0), '#ffffff');
      g.add(sph(0.031).translate(0.075, L + 0.045, 0), '#ffffff');
      g.add(sph(0.017).scale(1.4, 0.85, 1).translate(0.11, L + 0.036, 0), '#ffffff');
      g.add(sph(0.007, 6, 4).translate(0.132, L + 0.042, 0), '#2a2a2a', 0, 0, 1);
      for (const s of [-1, 1]) g.add(sph(0.014).scale(0.6, 1.5, 0.7).translate(0.068, L + 0.048, s * 0.032), '#5a4030', 0, 0, 1);
      eyes(0.098, L + 0.056, 0.013);
      g.add(cap(0.007, 0.045).rotateZ(-0.7).translate(-0.072, L + 0.045, 0), '#ffffff');
      legs([[0.042, 0.017], [0.042, -0.017], [-0.042, 0.017], [-0.042, -0.017]], 0.009, L, '#ffffff');
      break;
    }
    case 'tavuk': {
      const L = 0.022;
      g.add(sph(0.03, 10, 7).scale(1.15, 0.9, 0.85).translate(0, L + 0.026, 0), '#fbf6ea', 0, 0, 1);
      g.add(sph(0.018).translate(0.03, L + 0.06, 0), '#fbf6ea', 0, 0, 1);
      g.add(new THREE.ConeGeometry(0.006, 0.016, 5).rotateZ(-Math.PI / 2).translate(0.052, L + 0.058, 0), '#f2b134', 0, 0, 1);
      g.add(sph(0.008, 6, 4).scale(1, 1.2, 0.5).translate(0.028, L + 0.079, 0), '#e3402f', 0, 0, 1);
      eyes(0.042, L + 0.064, 0.01, 0.003);
      g.add(new THREE.ConeGeometry(0.016, 0.03, 5).rotateZ(0.9).translate(-0.03, L + 0.04, 0), '#efe6d2', 0, 0, 1); // kuyruk
      for (const s of [-1, 1]) g.add(cap(0.0035, L).translate(0, L / 2, s * 0.01), '#f2b134', 0, s, 1);
      break;
    }
    case 'sincap': {
      const L = 0.02, R = '#b8652e';
      g.add(cap(0.018, 0.035).rotateZ(Math.PI / 2 + 0.35).translate(0, L + 0.018, 0), R, 0, 0, 1);
      g.add(sph(0.019).translate(0.035, L + 0.042, 0), R, 0, 0, 1);
      g.add(sph(0.012, 6, 4).translate(0.012, L + 0.012, 0), '#f3e2c8', 0, 0, 1);
      for (const s of [-1, 1]) g.add(new THREE.ConeGeometry(0.006, 0.018, 4).translate(0.03, L + 0.066, s * 0.01), R, 0, 0, 1);
      eyes(0.048, L + 0.047, 0.01, 0.003);
      // Kabarık kuyruk: arkadan yukarı kıvrılır
      g.add(sph(0.019, 8, 6).translate(-0.04, L + 0.03, 0), '#c97a3f', 0, 0, 1);
      g.add(sph(0.022, 8, 6).translate(-0.052, L + 0.062, 0), '#c97a3f', 0, 0, 1);
      g.add(sph(0.016, 8, 6).translate(-0.04, L + 0.09, 0), '#d99a62', 0, 0, 1);
      legs([[0.02, 0.01], [0.02, -0.01], [-0.02, 0.01], [-0.02, -0.01]], 0.006, L, R, 1);
      break;
    }
    case 'inek': {
      const L = 0.07;
      g.add(rb(0.21, 0.1, 0.11, 0.035).translate(0, L + 0.04, 0), '#f6f3ee', 0, 0, 1);
      g.add(rb(0.08, 0.075, 0.075, 0.025).translate(0.135, L + 0.06, 0), '#f6f3ee', 0, 0, 1);
      g.add(rb(0.04, 0.04, 0.068, 0.014).translate(0.18, L + 0.045, 0), '#f2b0b0', 0, 0, 1);
      for (const s of [-1, 1]) {
        g.add(new THREE.ConeGeometry(0.006, 0.025, 5).rotateX(s * 0.6).translate(0.125, L + 0.105, s * 0.03), '#e8dcc0', 0, 0, 1);
        g.add(sph(0.012).scale(0.5, 0.8, 1.4).translate(0.12, L + 0.085, s * 0.045), '#f6f3ee', 0, 0, 1);
      }
      eyes(0.172, L + 0.075, 0.025, 0.005);
      g.add(sph(0.032, 8, 6).scale(1, 0.7, 0.2).translate(-0.03, L + 0.05, 0.055), '#2a2a2a', 0, 0, 1);
      g.add(sph(0.026, 8, 6).scale(1, 0.7, 0.2).translate(0.04, L + 0.04, -0.055), '#2a2a2a', 0, 0, 1);
      g.add(cap(0.006, 0.07).rotateZ(-0.25).translate(-0.108, L + 0.02, 0), '#f6f3ee', 0, 0, 1);
      legs([[0.075, 0.035], [0.075, -0.035], [-0.075, 0.035], [-0.075, -0.035]], 0.013, L, '#f6f3ee', 1);
      break;
    }
  }
  return g.build();
}

/** Hayvan yürüyüşleri: kalça yüksekliği modelle aynı. */
export const ANIMAL_GAIT: Record<HayvanTur, Gait> = {
  kedi: { axis: 'x', hip: 0.04, shoulder: 0.04, speed: 12, swing: 0.55, reach: 0.032 },
  kopek: { axis: 'x', hip: 0.048, shoulder: 0.048, speed: 13, swing: 0.6, reach: 0.042 },
  tavuk: { axis: 'x', hip: 0.022, shoulder: 0.022, speed: 16, swing: 0.6, reach: 0 },
  sincap: { axis: 'x', hip: 0.02, shoulder: 0.02, speed: 18, swing: 0.6, reach: 0.02 },
  inek: { axis: 'x', hip: 0.07, shoulder: 0.07, speed: 6, swing: 0.4, reach: 0.075 },
};

export const HUMAN_GAIT: Gait = { axis: 'z', hip: 0.05, shoulder: 0.1, speed: 9, swing: 0.6 };
