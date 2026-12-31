import * as THREE from 'three';
import { FENER } from './lambaIsik';
import { GeoBuilder } from './geo';
import { gorunur } from './gorus';
import { gfx } from './quality';
import { HUMAN_GAIT, addWalkAttr, keepColorMaterial, ortaAyrinti, walkMaterial, walkPay, walkerModel } from './figures';
import { KAYDIRAK, PARK_FENER, PARK_MODEL, SALINCAK, fiskiye, kaydirakYolu, salincakModel } from './parkModel';
import { cornerHeight } from '../sim/terrain';
import type { DecorView } from './decorView';
import type { World } from '../sim/world';

/** Aynı anda çizilen en çok çeşme, park havuzu ve oyun alanı. */
const AZAMI = 32, ALAN = 12;
/** Çocukların oynadığı saatler. */
export const OYUN_SAAT = [9, 19];
const TISORT = ['#e8b23a', '#4aa06a', '#d85a7a', '#4a8fd0', '#c9583a'];
const DIR_X = [0, 1, 0, -1], DIR_Z = [1, 0, -1, 0];
const BOY = 0.9;

export interface Durus { x: number; y: number; z: number; yaw: number; otur: boolean; yuru: boolean }

/** Kaydırağa çıkıp kayan çocuk (saf): u 0..1 bir tur. Merdiven, platform, kayma, geri yürüyüş; yerel eksende. */
export function kayanCocuk(u: number): Durus {
  const K = KAYDIRAK, f = ((u % 1) + 1) % 1, ara = (a: number, b: number, q: number) => a + (b - a) * q;
  const p = (x: number, y: number, z: number, yaw: number, otur = false, yuru = true): Durus => ({ x, y, z, yaw, otur, yuru });
  if (f < 0.25) { const q = f / 0.25; return p(K.x, ara(0.02, K.ust, q), ara(K.dip, K.z + 0.06, q), Math.PI); }
  if (f < 0.35) { const q = (f - 0.25) / 0.1; return p(ara(K.x, K.x + K.yari, q), K.ust, ara(K.z + 0.06, K.z, q), Math.PI / 2); }
  if (f < 0.55) { const q = (f - 0.35) / 0.2, [x, y] = kaydirakYolu(q * q); return p(x, y + 0.005, K.z, Math.PI / 2, true, false); }
  // Kaydırağın ucundan merdivenin dibine: önce yana çıkar, sonra geri döner
  const uc = kaydirakYolu(1)[0] + 0.02, yol: [number, number][] = [[uc, K.z], [uc - 0.02, K.donus], [K.x, K.donus], [K.x, K.dip]];
  const boy = yol.slice(1).map((n, k) => Math.hypot(n[0] - yol[k][0], n[1] - yol[k][1])), top = boy.reduce((a, b) => a + b, 0);
  let d = ((f - 0.55) / 0.45) * top, k = 0;
  while (k < boy.length - 1 && d > boy[k]) d -= boy[k++];
  const q = Math.min(1, d / boy[k]), a = yol[k], b = yol[k + 1];
  return p(ara(a[0], b[0], q), 0.02, ara(a[1], b[1], q), Math.atan2(b[0] - a[0], b[1] - a[1]));
}

/** Koşan çocuk (saf): aletlerin arasındaki boş şeritte basık bir çember. */
export function kosanCocuk(t: number): Durus {
  const a = t * 0.75, x = 0.34 * Math.cos(a), z = -0.03 + 0.03 * Math.sin(a);
  return { x, y: 0.02, z, yaw: Math.atan2(-0.34 * Math.sin(a), 0.03 * Math.cos(a)), otur: false, yuru: true };
}

/** Salıncağın açısı (saf): sırayla hafifçe öne ve arkaya. */
export const salincakAci = (t: number, no: number, evre: number): number => 0.42 * Math.sin(t * 2.4 + no * 2 + evre);

/** Akan su: şeritler aşağı süzülür (glow 1), halkalar suda büyüyüp söner (glow 2 ve üstü: evre). */
function suMalzeme(saat: { value: number }): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, flatShading: true });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uSuT = saat;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uSuT; attribute float glow; varying float vSuY; varying float vHalka;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vSuY = position.y; vHalka = -1.0;
        if (glow > 1.5) { float h = fract(uSuT * 0.35 + glow); vHalka = h; transformed.xz *= 0.45 + 0.55 * h; }
        else transformed.y += sin(uSuT * 7.0 + position.x * 60.0 + position.z * 40.0) * 0.0022;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uSuT; varying float vSuY; varying float vHalka;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vHalka >= 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.098, 0.473, 0.791), smoothstep(0.45, 1.0, vHalka));
        else diffuseColor.rgb = mix(diffuseColor.rgb * 0.72, vec3(1.0), smoothstep(0.35, 0.75, 0.5 + 0.5 * sin(vSuY * 150.0 + uSuT * 9.0)));`);
  };
  mat.customProgramCacheKey = () => 'fiskiye';
  return mat;
}

/** Salıncakta ve kaydırakta oturan çocuk; kökü oturduğu yer, +z'ye bakar. */
export function oturanCocuk(): THREE.BufferGeometry {
  const g = new GeoBuilder(true), TEN = '#f1c7a0';
  for (const s of [-1, 1]) {
    g.add(new THREE.BoxGeometry(0.015, 0.015, 0.045).translate(s * 0.011, 0.01, 0.018), '#3b4a63', 0, 0, 1);
    g.add(new THREE.BoxGeometry(0.014, 0.036, 0.014).rotateX(-0.3).translate(s * 0.011, -0.008, 0.044), '#3b4a63', 0, 0, 1);
    g.add(new THREE.BoxGeometry(0.012, 0.04, 0.012).rotateX(-0.5).translate(s * 0.028, 0.055, 0.01), '#ffffff');
  }
  g.add(new THREE.BoxGeometry(0.042, 0.055, 0.03).translate(0, 0.043, 0), '#ffffff');
  g.add(new THREE.SphereGeometry(0.022, 7, 5).translate(0, 0.091, 0), TEN, 0, 0, 1);
  g.add(new THREE.SphereGeometry(0.0235, 7, 5).scale(1, 0.75, 1).translate(0, 0.1, -0.004), '#4a3426', 0, 0, 1);
  return g.build();
}

/** Çeşme ve park havuzunda akan su, oyun alanında salıncaklar ve çocuklar (SORULAR 310; yalnızca görüntü, yalnızca yakında). */
export class ParkView {
  readonly group = new THREE.Group();
  /** Deneme ve test için: çizilen su, salıncak ve çocuk sayısı. */
  readonly sayi = { su: 0, salincak: 0, cocuk: 0 };
  private saat = { value: 0 };
  private su: THREE.InstancedMesh;
  private parkSu: THREE.InstancedMesh;
  private salincak: THREE.InstancedMesh;
  private otur: THREE.InstancedMesh;
  private yuru: THREE.InstancedMesh;
  private yuruA: THREE.InstancedBufferAttribute;
  private parklar: THREE.Matrix4[] = [];
  private surum = '';
  private m = new THREE.Matrix4();
  private l = new THREE.Matrix4();
  private r = new THREE.Matrix4();
  private renk = new THREE.Color();

  constructor(private world: World, private decor: DecorView) {
    const mat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
    // Gölge haritası yalnızca şehir değişince yenilenir: hareketli gölge bırakmasın
    const yap = (g: THREE.BufferGeometry, m: THREE.Material, n: number) => { const x = new THREE.InstancedMesh(g, m, n); x.count = 0; x.visible = x.castShadow = x.frustumCulled = false; this.group.add(x); return x; };
    const suMat = suMalzeme(this.saat);
    this.su = yap(fiskiye('cesme'), suMat, AZAMI);
    this.parkSu = yap(fiskiye('park'), suMat, AZAMI);
    this.salincak = yap(salincakModel(), keepColorMaterial(mat()), ALAN * 2);
    this.otur = yap(oturanCocuk(), keepColorMaterial(mat()), ALAN * 3);
    this.yuru = yap(ortaAyrinti(walkerModel), walkMaterial(mat(), HUMAN_GAIT), ALAN * 3);
    this.yuruA = addWalkAttr(this.yuru);
  }

  private topla(): void {
    const w = this.world;
    this.parklar = [];
    for (const b of w.buildings.values()) {
      if (b.service !== 'park') continue;
      const y = Math.max(...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, c]) => cornerHeight(w.terrain, b.i + a, b.j + c)));
      this.parklar.push(new THREE.Matrix4().makeRotationY(Math.atan2(DIR_X[b.facing], DIR_Z[b.facing])).setPosition(b.i + 0.5, y, b.j + 0.5));
    }
    const v = new THREE.Vector3();
    this.decor.fenerler(FENER.acik && PARK_MODEL.park ? this.parklar.flatMap((m) => PARK_FENER.flatMap(([x, z]) => v.set(x, 0.02, z).applyMatrix4(m).toArray())) : [], this.parklar.flatMap((m) => PARK_FENER.flatMap(() => [m.elements[12], m.elements[14]])));
  }

  /** dt: oyun hızıyla çarpılmış saniye; uzak: sade modeller çiziliyor; kuru: yağmur ve kar yok. */
  update(dt: number, uzak: boolean, kuru: boolean): void {
    const w = this.world, S = this.sayi, t = (this.saat.value += dt * walkPay.value); // 10 Kasım saygı duruşunda hepsi durur
    S.su = S.salincak = S.cocuk = 0;
    let ns = 0, np = 0, nk = 0, no = 0, ny = 0;
    const key = `${w.version.buildings}|${w.version.terrain}`;
    if (key !== this.surum) { this.surum = key; this.topla(); }
    if (!uzak && this.decor.group.visible) {
      const gor = (a: THREE.Matrix4) => gorunur(a.elements[12], a.elements[14], 1);
      if (PARK_MODEL.su && !w.kis) {
        if (PARK_MODEL.cesme) for (const a of this.decor.yerler.cesme) if (ns < AZAMI && gor(a)) this.su.setMatrixAt(ns++, a);
        if (PARK_MODEL.park) for (const a of this.parklar) if (np < AZAMI && gor(a)) this.parkSu.setMatrixAt(np++, a);
      }
      const oyna = kuru && gfx.level > 0 && w.hour >= OYUN_SAAT[0] && w.hour < OYUN_SAAT[1];
      if (PARK_MODEL.oyun && PARK_MODEL.cocuk) for (const a of this.decor.yerler.oyun) {
        if (nk + 2 > ALAN * 2 || !gor(a)) continue;
        const ev = Math.abs(a.elements[12] * 7.3 + a.elements[14] * 13.1), tek = Math.floor(ev) % 2 === 0;
        const boya = (x: THREE.InstancedMesh, n: number, c: number) => x.setColorAt(n, this.renk.set(TISORT[(Math.floor(ev) + c) % TISORT.length]));
        SALINCAK.x.forEach((x, k) => {
          const dolu = oyna && (k === 0 || tek), aci = dolu ? salincakAci(t, k, ev) : 0;
          this.m.multiplyMatrices(a, this.l.makeRotationX(aci).setPosition(x, SALINCAK.y, SALINCAK.z));
          this.salincak.setMatrixAt(nk, this.m); this.salincak.setColorAt(nk++, this.renk.set(k ? '#3d8fd6' : '#e4523f'));
          if (dolu) { this.otur.setMatrixAt(no, this.m.multiply(this.r.makeScale(BOY, BOY, BOY).setPosition(0, -SALINCAK.ip, 0))); boya(this.otur, no++, k); }
        });
        if (!oyna) continue;
        for (const [k, d] of [kayanCocuk(t / 13 + ev), kosanCocuk(t + ev)].entries()) {
          this.m.multiplyMatrices(a, this.l.makeRotationY(d.yaw).scale(new THREE.Vector3(BOY, BOY, BOY)).setPosition(d.x, d.y, d.z));
          if (d.otur) { this.otur.setMatrixAt(no, this.m); boya(this.otur, no++, 2 + k); }
          else { this.yuru.setMatrixAt(ny, this.m); this.yuruA.setXY(ny, ev + k, d.yuru ? 1 : 0); boya(this.yuru, ny++, 2 + k); }
        }
      }
    }
    S.su = ns + np; S.salincak = nk; S.cocuk = no + ny;
    for (const [x, n] of [[this.su, ns], [this.parkSu, np], [this.salincak, nk], [this.otur, no], [this.yuru, ny]] as const) {
      x.visible = n > 0; x.count = n;
      if (n) { x.instanceMatrix.needsUpdate = true; if (x.instanceColor) x.instanceColor.needsUpdate = true; }
    }
    if (ny) this.yuruA.needsUpdate = true;
  }

  dispose(): void {
    for (const x of [this.su, this.parkSu, this.salincak, this.otur, this.yuru]) { x.geometry.dispose(); (x.material as THREE.Material).dispose(); x.dispose(); }
  }
}
