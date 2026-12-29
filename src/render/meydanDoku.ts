import * as THREE from 'three';
import { SUS_SIRASI } from '../data/suslar';
import type { World } from '../sim/world';
import { ARAZI_MEVSIM, mevsimEkle } from './mevsimBoya';

/**
 * Meydan taşı (SORULAR 215): kesme taş ve derz, dışta koyu bordür, çeşmenin çevresinde halka döşeme.
 * Desen yüzeyin üstüne gölgelendiricide çizilir: ek üçgen ve çizim çağrısı yok. Uzaklaştıkça ortalama
 * renge yumuşar (ince çizgi titremesin); düşük grafikte (uTas 0) sade renkler kalır. Kışın üstüne hafif kar serpilir.
 */
export const meydanUni = { uTas: { value: 1 }, /** Su yüzeyi: plajın kumu bunun altında çizilmez. */ uSu: { value: 0 } };

const MEYDAN = SUS_SIRASI.indexOf('meydan') + 1;
/** Halka döşemenin yarıçapı (kare). */
export const HALKA = 1.42;
/** Komşular bit sırasıyla: +x, −x, +z, −z, sonra köşeler. */
const KOMSU = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const;

/** Karenin bordür bitleri: komşusu meydan olmayan kenarlar ve (iki kenarı da meydansa) içe dönen köşeler. */
export function meydanKenar(w: World, i: number, j: number, no = MEYDAN): number {
  const ac = (di: number, dj: number) => !w.inBounds(i + di, j + dj) || w.ground[w.idx(i + di, j + dj)] !== no;
  return KOMSU.reduce((m, [di, dj], b) => (ac(di, dj) && (b < 4 || (!ac(di, 0) && !ac(0, dj))) ? m | (1 << b) : m), 0);
}

/** Plajın karaya bakan açık kenarları. Suya bakan yanı su çizgisi keser; yanındaki taş ya da kum ile boşluk kalmaz. */
export function plajKenar(w: World, i: number, j: number): number {
  const kara = (di: number, dj: number) => { if (!w.inBounds(i + di, j + dj)) return false; const k = w.idx(i + di, j + dj); return !w.ground[k] && w.terrain.tiles[k] !== 0; };
  return KOMSU.reduce((m, [di, dj], b) => (kara(di, dj) && (b < 4 || (!kara(di, 0) && !kara(0, dj))) ? m | (1 << b) : m), 0);
}
/** `tas` özniteliğinin üçüncü sayısı: karenin çeşidi ve bordür bitleri. −1 düz renk; 0..255 meydan ve kordon; ek 0,2 su altını keser. */
export const TAS_KOD = { plaj: (bit: number) => -2 - bit, kiyi: (bit: number) => 512 + bit, kesik: 0.2 };

/** Kareye halkası uzanan en yakın çeşmenin ortası. */
export function meydanCesme(w: World, i: number, j: number): [number, number] | null {
  let out: [number, number] | null = null, en = Infinity;
  for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
    const u = Math.hypot(di, dj);
    if (u < en && w.inBounds(i + di, j + dj) && w.decorAt(i + di, j + dj) === 'cesme') { en = u; out = [i + di + 0.5, j + dj + 0.5]; }
  }
  return out;
}

/** Zemin geometrisinin köşe verisi: `tas` (karedeki yer, bordür bitleri; meydan değilse −1) ve `cesme`. */
export class MeydanVeri {
  private tas: number[] = [];
  private cesme: number[] = [];
  /** pos: şimdiye dek yazılan köşeler; yeni eklenenler (i, j) karesine aittir. */
  ekle(w: World, i: number, j: number, meydan: boolean, pos: number[], kesik = false): void {
    const bit = meydan ? meydanKenar(w, i, j) + (kesik ? TAS_KOD.kesik : 0) : -1, c = (meydan && meydanCesme(w, i, j)) || [-99, -99];
    for (let k = this.tas.length; k < pos.length; k += 3) { this.tas.push(pos[k] - i, pos[k + 2] - j, bit); this.cesme.push(c[0], c[1]); }
  }
  /** Eklenen köşelere hazır bit yaz (kordon: 0 kesme taş, bordürsüz; −1 düz renk). */
  ham(i: number, j: number, bit: number, pos: number[]): void {
    for (let k = this.tas.length; k < pos.length; k += 3) { this.tas.push(pos[k] - i, pos[k + 2] - j, bit); this.cesme.push(-99, -99); }
  }
  /** Tek köşe (teras kendi kodunu verir). */
  tek(tas: [number, number, number]): void { this.tas.push(...tas); this.cesme.push(-99, -99); }
  yaz(g: THREE.BufferGeometry): THREE.BufferGeometry {
    g.setAttribute('tas', new THREE.Float32BufferAttribute(this.tas, 3));
    g.setAttribute('cesme', new THREE.Float32BufferAttribute(this.cesme, 2));
    return g;
  }
}

export function meydanDoku(sh: THREE.WebGLProgramParametersWithUniforms): void {
  Object.assign(sh.uniforms, meydanUni);
  mevsimEkle(sh); // kar: çimle aynı takvim (uKar)
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec3 tas; attribute vec2 cesme; varying float vTasY;\nvarying vec3 vTas; varying vec2 vTasP; varying vec2 vTasC;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTas = tas; vTasY = position.y; vTasP = position.xz; vTasC = position.xz - cesme;');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', `#include <common>
      uniform float uTas; uniform float uSu; varying float vTasY; varying vec3 vTas; varying vec2 vTasP; varying vec2 vTasC;
      float tasZar(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float tasBenek(vec2 p) { // yumuşak kar öbekleri
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(tasZar(i), tasZar(i + vec2(1.0, 0.0)), f.x), mix(tasZar(i + vec2(0.0, 1.0)), tasZar(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float tasBit(float m, float b) { return mod(floor(m / b), 2.0); }
      // q: taş birimiyle yer; en: karşılık gelen dünya boyu. Derz payını döndürür.
      float tasDerz(vec2 q, vec2 en, float px) {
        vec2 f = abs(fract(q) - 0.5), u = (0.5 - f) * en;
        return 1.0 - smoothstep(0.007 - px * 0.5, 0.011 + px, min(u.x, u.y));
      }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
      float karDerz = 0.0;
      bool plaj = vTas.z < -1.5;
      if (plaj || (vTas.z > -0.5 && fract(vTas.z + 0.05) > 0.15)) {
        // SORULAR 280: su çizgisinin altı çizilmez (saydam sudan köşeli üçgen görünmesin)
        float yuk = vTasY - 0.032 - uSu;
        if (!plaj && yuk < -0.01) discard;
        if (plaj) {
          float dalga = tasBenek(vTasP * 3.1) * 0.6 + tasBenek(vTasP * 7.3) * 0.4;
          if (yuk < 0.01 + dalga * 0.03) discard;
          float m = floor(-vTas.z - 1.5); vec2 a = 1.0 - vTas.xy, b = vTas.xy;
          float ux = min(mix(9.0, a.x, tasBit(m, 1.0)), mix(9.0, b.x, tasBit(m, 2.0))), uz = min(mix(9.0, a.y, tasBit(m, 4.0)), mix(9.0, b.y, tasBit(m, 8.0)));
          // Karaya bakan kenar: dış köşe yuvarlak, çizgi hafif dalgalı
          float u = (ux < 0.42 && uz < 0.42) ? 0.42 - length(vec2(0.42 - ux, 0.42 - uz)) : min(ux, uz);
          u = min(u, min(mix(9.0, length(a), tasBit(m, 16.0)), mix(9.0, length(vec2(b.x, a.y)), tasBit(m, 32.0))));
          u = min(u, min(mix(9.0, length(vec2(a.x, b.y)), tasBit(m, 64.0)), mix(9.0, length(b), tasBit(m, 128.0)))) - 0.02 - dalga * 0.13;
          if (u < 0.0) discard;
          vec3 kum = vec3(0.80, 0.64, 0.36) * (0.93 + 0.12 * dalga);
          kum = mix(kum * vec3(0.93, 0.97, 0.85), kum, smoothstep(0.0, 0.14, u));
          diffuseColor.rgb = mix(kum * vec3(0.72, 0.68, 0.66), kum, smoothstep(0.03, 0.17, yuk + dalga * 0.05)); // suya yakın yer ıslak
        }
      }
      if (vTas.z > 1500.0) { // teras çimi: araziyle aynı mevsim${ARAZI_MEVSIM}
      } else if (vTas.z > 1000.0) { // teras duvarı: sıra sıra taş (vTas.x duvar boyunca, vTas.y yükseklik)
        if (uTas > 0.5) {
          float px = max(fwidth(vTas.x), fwidth(vTas.y)), s = floor(vTas.y * ${(1 / 0.105).toFixed(4)});
          vec2 q = vec2(vTas.x * 4.5 + 0.5 * mod(s, 2.0) + 0.3 * tasZar(vec2(s, 3.0)), vTas.y * ${(1 / 0.105).toFixed(4)});
          float zar = tasZar(floor(q)), derz = tasDerz(q, vec2(0.222, 0.105), px);
          vec3 r = diffuseColor.rgb, tasi = r * (0.84 + 0.32 * zar) * mix(vec3(1.0), vec3(1.06, 1.0, 0.92), step(0.7, zar));
          diffuseColor.rgb = mix(r, mix(tasi, r * 0.55, derz), 1.0 - smoothstep(0.03, 0.075, px));
        }
      } else if (uTas > 0.5 && vTas.z > -0.5) {
        float px = max(fwidth(vTasP.x), fwidth(vTasP.y));
        float yakin = 1.0 - smoothstep(0.03, 0.075, px); // taş ekranda birkaç noktaya inince desen söner
        bool kiyi = vTas.z > 511.0;
        float m = floor(vTas.z + 0.5) - (kiyi ? 512.0 : 0.0);
        vec2 a = 1.0 - vTas.xy, b = vTas.xy;
        // Bordüre uzaklık: açık kenarlar ve içe dönen köşeler
        float u = min(min(mix(9.0, a.x, tasBit(m, 1.0)), mix(9.0, b.x, tasBit(m, 2.0))), min(mix(9.0, a.y, tasBit(m, 4.0)), mix(9.0, b.y, tasBit(m, 8.0))));
        u = min(u, min(mix(9.0, max(a.x, a.y), tasBit(m, 16.0)), mix(9.0, max(b.x, a.y), tasBit(m, 32.0))));
        u = min(u, min(mix(9.0, max(a.x, b.y), tasBit(m, 64.0)), mix(9.0, max(b.x, b.y), tasBit(m, 128.0))));
        float r = length(vTasC);
        vec3 renk; vec2 q; vec2 en; float ton = 0.1;
        if (kiyi) { // rıhtım: iri, serin gri kesme taş; kenarda açık renk uzun taşlar
          if (u < 0.13) { q = vec2((vTasP.x + vTasP.y) * 2.0, 0.5); en = vec2(0.5, 9.0); renk = vec3(0.6, 0.57, 0.5); ton = 0.06; }
          else {
            float s = floor(vTasP.y * 4.0);
            q = vec2(vTasP.x * 2.5 + 0.5 * mod(s, 2.0), vTasP.y * 4.0); en = vec2(0.4, 0.25);
            renk = vec3(0.4, 0.41, 0.4); ton = 0.17;
          }
        } else if (u < 0.13) {
          q = vec2((vTasP.x + vTasP.y) * 4.0, 0.5); en = vec2(0.25, 9.0); // kenar boyunca uzun taşlar
          renk = vec3(0.36, 0.29, 0.22);
        } else if (r < ${HALKA.toFixed(2)}) {
          float s = floor(r / 0.177), n = max(8.0, floor(s * 5.0 + 5.0));
          q = vec2((atan(vTasC.y, vTasC.x) / 6.2831853 + 0.5) * n + s * 0.5, r / 0.177); en = vec2(6.2831853 * r / n, 0.177);
          renk = s > 6.5 ? vec3(0.42, 0.33, 0.25) : mod(s, 2.0) < 0.5 ? vec3(0.62, 0.5, 0.38) : vec3(0.7, 0.62, 0.5);
        } else {
          float s = floor(vTasP.y * 6.0);
          q = vec2(vTasP.x * 4.0 + 0.5 * mod(s, 2.0), vTasP.y * 6.0); en = vec2(0.25, 1.0 / 6.0);
          renk = vec3(0.65, 0.575, 0.46);
        }
        float zar = tasZar(floor(q));
        vec3 tasi = renk * (1.0 + (zar - 0.5) * 2.0 * ton) * mix(vec3(1.0), vec3(1.05, 1.0, 0.93), step(0.72, zar));
        float derz = max(tasDerz(q, en, px), 1.0 - smoothstep(0.004, 0.012 + px, abs(u - 0.13)));
        diffuseColor.rgb = mix(renk * 0.96, mix(tasi, renk * 0.58, derz), yakin);
        karDerz = derz * yakin;
      }
      if (uKar > 0.0 && vTas.z > -0.5 && vTas.z < 1000.0) {
        // Hafif serpinti: öbek öbek ve derzlerde; üstünde yürünen taş görünür kalır
        float obek = 0.65 * tasBenek(vTasP * 2.3) + 0.35 * tasBenek(vTasP * 6.1);
        diffuseColor.rgb = mix(diffuseColor.rgb, mvKar, uKar * min(0.7, 0.55 * smoothstep(0.5, 0.68, obek) + 0.22 * karDerz));
      }`);
}
