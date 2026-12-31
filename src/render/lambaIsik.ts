import * as THREE from 'three';

/**
 * Lamba ışığı (SORULAR 311): lambaların yeri bir kez küçük bir dokuya parlak leke olarak yazılır; gece her yüzey yalnızca
 * kendi yerindeki lekeye bakar. Lamba sayısı artınca yük artmaz, çizim çağrısı ve üçgen eklenmez.
 * harita: orta ve yüksek grafikte ışık haritası. yumusak: düşük grafikte (ya da harita false iken) yumuşak kenarlı iz.
 * İkisi de false olursa eski keskin kenarlı daire döner. kesinti: elektrik kesintisinde o çevrenin lambaları da söner (SORULAR 314).
 */
export const LAMBA = { harita: true, yumusak: true, yaricap: 1.15, guc: 1.55, izGuc: 0.5, eskiGuc: 0.35, kesinti: true };
/** Park feneri: sokak lambasından küçük ve loş (SORULAR 312). acik: false = yalnızca başı yanar. */
export const FENER = { acik: true, yaricap: 0.5, guc: 0.6 };
/** Karede kaç doku noktası (büyük haritada bellek için daha az). */
const NOKTA = (N: number) => (N > 64 ? 6 : 8);

const uni = { uLmb: { value: null as THREE.DataTexture | null }, uLmbN: { value: 64 }, uLmbG: { value: 0 } };
let bos = true;

/** Işık haritası bu grafik düzeyinde çizilir mi. */
export const haritaAcik = (duzey: number): boolean => LAMBA.harita && duzey >= 1;
/** Her karede: gece 0..1 ve grafik düzeyi. */
export function lambaGece(gece: number, duzey: number): void { uni.uLmbG.value = haritaAcik(duzey) && !bos ? gece * LAMBA.guc : 0; }
export const lambaGuc = (): number => uni.uLmbG.value;

/** Lekeler (saf): R parlaklık, G lambanın yer yüksekliği. `yer`: x, y, z, x, y, z... Dönen dizi W × W × 2. */
export function lambaLeke(N: number, yer: ArrayLike<number>, fener: ArrayLike<number> = []): { W: number; veri: Float32Array } {
  const q = NOKTA(N), W = N * q, a = new Float32Array(W * W * 2);
  const yaz = (yer: ArrayLike<number>, R: number, guc: number): void => {
    const D = R + 1.5 / q; // yükseklik biraz daha geniş yazılır: kenarda süzme sıfırla karışmasın
    for (let n = 0; n < yer.length; n += 3) {
      const x = yer[n], y = yer[n + 1], z = yer[n + 2];
      for (let j = Math.max(0, Math.floor((z - D) * q)); j <= Math.min(W - 1, (z + D) * q); j++) for (let i = Math.max(0, Math.floor((x - D) * q)); i <= Math.min(W - 1, (x + D) * q); i++) {
        const d = Math.hypot((i + 0.5) / q - x, (j + 0.5) / q - z), k = (j * W + i) * 2;
        if (d > D) continue;
        const v = d < R ? guc * (1 - (d / R) ** 2) ** 2 : 0;
        a[k + 1] = a[k + 1] ? Math.max(a[k + 1], y) : y;
        a[k] = Math.min(1.25, a[k] + v);
      }
    }
  };
  yaz(yer, LAMBA.yaricap, 1);
  yaz(fener, FENER.yaricap, FENER.guc);
  return { W, veri: a };
}

/** Lambalar değişince dokuyu yenile. */
export function lambaYaz(N: number, yer: ArrayLike<number>, fener: ArrayLike<number> = []): void {
  bos = !yer.length && !fener.length;
  uni.uLmb.value?.dispose();
  uni.uLmb.value = null;
  if (bos) return;
  const { W, veri } = lambaLeke(N, yer, fener), h = new Uint16Array(veri.length);
  for (let k = 0; k < veri.length; k++) if (veri[k]) h[k] = THREE.DataUtils.toHalfFloat(veri[k]);
  const t = new THREE.DataTexture(h, W, W, THREE.RGFormat, THREE.HalfFloatType);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  uni.uLmb.value = t; uni.uLmbN.value = N;
}

const KESINTI_EN_COK = 8;
const kesintiUni = { value: Array.from({ length: KESINTI_EN_COK }, () => new THREE.Vector3()) };
type Daire = readonly [x: number, z: number, r: number];
/** Karanlık yerlerden yalnızca elektrik kesintileri; kapalı dükkânın küçük dairesi sokak lambasını söndürmez. */
export const kesintiler = (karanlik: readonly Daire[]): Daire[] => (LAMBA.kesinti ? karanlik.filter((d) => d[2] >= 1).slice(0, KESINTI_EN_COK) : []);
export function kesintiYaz(d: readonly Daire[]): void { kesintiUni.value.forEach((v, k) => { if (d[k]) v.set(d[k][0], d[k][1], d[k][2]); else v.set(0, 0, 0); }); }
/** Kesintide kalan lambalar düşer (saf). kok: her lambanın durduğu yer (x, z); binalarla aynı kural: uzaklık < yarıçap ise sönük. */
export const yananlar = (yer: readonly number[], kok: readonly number[], d: readonly Daire[]): readonly number[] =>
  !d.length ? yer : yer.filter((_, n) => { const k = Math.floor(n / 3) * 2; return !d.some(([x, z, r]) => Math.hypot(kok[k] - x, kok[k + 1] - z) < r); });
/** Lamba başı ve yer izi (MeshBasicMaterial): kesintideki örnek `sonuk` rengine döner. */
export function kesintiMalzeme(m: THREE.MeshBasicMaterial, sonuk: THREE.Color): void {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uKesinti = kesintiUni; sh.uniforms.uSonuk = { value: sonuk };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform vec3 uKesinti[${KESINTI_EN_COK}];\nvarying float vYanar;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  vYanar = 1.0;
#ifdef USE_INSTANCING
  for (int kk = 0; kk < ${KESINTI_EN_COK}; kk++) vYanar *= step(uKesinti[kk].z, distance(instanceMatrix[3].xz, uKesinti[kk].xy));
#endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSonuk;\nvarying float vYanar;')
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(uSonuk, outgoingLight, step(0.5, vYanar));\n#include <opaque_fragment>');
  };
}

const VARY = '#include <common>\nvarying vec3 vLmb;';
/** Gölgelendiriciye lamba ışığını ekle; şablonu uymayan malzemeye dokunmaz. */
export function lambaEkle(sh: { vertexShader: string; fragmentShader: string; uniforms: Record<string, unknown> }): boolean {
  if (!sh.vertexShader.includes('#include <project_vertex>') || !sh.fragmentShader.includes('#include <opaque_fragment>')) return false;
  Object.assign(sh.uniforms, uni);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', VARY).replace('#include <project_vertex>', `#include <project_vertex>
  vec4 lmbP = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  lmbP = instanceMatrix * lmbP;
#endif
  vLmb = (modelMatrix * lmbP).xyz;`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `${VARY}\nuniform sampler2D uLmb;\nuniform float uLmbN;\nuniform float uLmbG;`)
    .replace('#include <opaque_fragment>', `if (uLmbG > 0.01) {
    vec2 lmb = texture2D(uLmb, vLmb.xz / uLmbN).rg;
    float lmbY = vLmb.y - lmb.g; // lambanın yerinden yükseklik: çatı ve köprü altı aydınlanmaz
    float lmbA = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); // renk biraz solar (çimen neon olmasın), açık yüzey patlamaz
    outgoingLight += mix(diffuseColor.rgb, vec3(lmbA), 0.5) * vec3(1.0, 0.78, 0.45) * (1.0 - 0.45 * smoothstep(0.1, 0.6, lmbA)) * (lmb.r * uLmbG * (1.0 - smoothstep(0.15, 0.75, lmbY)) * smoothstep(-0.75, -0.35, lmbY));
  }
  #include <opaque_fragment>`);
  return true;
}

const sarili = new WeakSet<THREE.Material>();
/** Malzemeyi sar (ilk çizimden önce): kendi gölgelendirici eki ve anahtarı korunur. */
export function lambaMalzeme(m: THREE.Material): void {
  if (!LAMBA.harita || sarili.has(m) || !(m as THREE.MeshStandardMaterial).isMeshStandardMaterial) return;
  sarili.add(m);
  const eski = m.onBeforeCompile, anahtar = Object.hasOwn(m, 'customProgramCacheKey') ? m.customProgramCacheKey : () => eski.toString();
  m.onBeforeCompile = (sh, r) => { eski.call(m, sh, r); lambaEkle(sh); };
  m.customProgramCacheKey = () => `${anahtar.call(m)}|lamba`;
  m.needsUpdate = true;
}
export function lambaSar(kok: THREE.Object3D): void {
  kok.traverse((o) => { const x = (o as THREE.Mesh).material; if (x) for (const m of Array.isArray(x) ? x : [x]) lambaMalzeme(m); });
}

/** Yumuşak kenarlı iz: ortası parlak, kenara doğru söner (toplamalı karışımda siyah = görünmez). */
export function yumusakIz(r: number, x: number): THREE.BufferGeometry {
  const g = new THREE.RingGeometry(0.001, r, 18, 5).rotateX(-Math.PI / 2), p = g.getAttribute('position'), c = new Float32Array(p.count * 3);
  for (let k = 0; k < p.count; k++) c.fill((1 - Math.min(1, Math.hypot(p.getX(k), p.getZ(k)) / r) ** 2) ** 2, k * 3, k * 3 + 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g.translate(x, 0.02, 0);
}
