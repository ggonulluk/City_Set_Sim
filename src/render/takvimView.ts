import * as THREE from 'three';
import { deckHeightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { hash2 } from '../sim/rng';
import { TAKVIM_SUS, fisekAt, type SusTuru } from '../data/takvim';
import { gfx } from './quality';

/**
 * Takvim süsleri (Yaşayan şehir A): yılbaşında yol boyunca renkli ampul dizileri, 23 Nisan'da flama dizileri,
 * 29 Ekim'de ay yıldızlı bayraklar, yeni yılın ilk saatinde ve 29 Ekim akşamı havai fişek. Yalnızca görüntü; olay yokken sahnede hiçbir şey çizilmez.
 * Bütçe: süs 2 çizim çağrısı (parçalar + ip), havai fişek 1 (noktalar).
 */
const DIZI = 5; // bir kare kenarındaki süs sayısı

export class TakvimView {
  readonly group = new THREE.Group();
  private parca: THREE.InstancedMesh | null = null;
  private ip: THREE.LineSegments | null = null;
  private key = '';
  private zaman = { value: 0 };
  private fisek: Fisek | null = null;
  /** Bir yerin üstünde kısa kutlama (köy tamamlandı): merkez, süre ve bitiş anı. */
  private kut: { yer: THREE.Vector3; sure: number; bitis: number } | null = null;
  kutla(yer: THREE.Vector3, sure: number): void { this.kut = { yer, sure, bitis: 0 }; }

  constructor(private world: World) {
    this.group.userData.noAO = true; // ışıklar ve kıvılcımlar AO almasın
  }

  dispose(): void {
    this.temizle();
    if (this.fisek) { this.group.remove(this.fisek.points); this.fisek.dispose(); this.fisek = null; }
  }

  /** Her kare: olay değişince süsleri kurar, ışıkları kırpıştırır, havai fişeği oynatır. */
  update(time: number, merkez: THREE.Vector3, yaricap: number, pikselBirim = 40): void {
    const w = this.world, o = w.takvimOlay;
    const v = w.version;
    const key = o?.sus ? `${o.sus}|${v.roads}|${v.terrain}|${w.cag}|${gfx.level}` : '';
    if (key !== this.key) { this.key = key; this.kur(o?.sus ?? null); }
    this.zaman.value = time;
    if (this.kut && !this.kut.bitis) this.kut.bitis = time + this.kut.sure;
    if (this.kut && time > this.kut.bitis) this.kut = null;
    const fisek = !!this.kut || fisekAt(w.ay, w.hour, w.year);
    if (fisek && !this.fisek) { this.fisek = new Fisek(gfx.level >= 1 ? TAKVIM_SUS.fisek.kivilcim : TAKVIM_SUS.fisek.kivilcim / 2, this.kut ? undefined : o?.fisekRenk); this.group.add(this.fisek.points); }
    if (!fisek && this.fisek) { this.group.remove(this.fisek.points); this.fisek.dispose(); this.fisek = null; }
    this.fisek?.update(time, this.kut?.yer ?? merkez, this.kut ? 2.5 : yaricap, w.seed, pikselBirim);
  }

  /** Havai fişek şu an oynuyor mu (ses için). */
  get fisekVar(): boolean { return !!this.fisek; }

  private temizle(): void {
    ((this.parca?.material as THREE.MeshBasicMaterial | undefined)?.map)?.dispose();
    for (const m of [this.parca, this.ip]) if (m) { this.group.remove(m); m.geometry.dispose(); (m.material as THREE.Material).dispose(); }
    this.parca = this.ip = null;
  }

  private kur(sus: SusTuru | null): void {
    this.temizle();
    if (!sus) return;
    const w = this.world, N = w.size, t = w.terrain;
    const eski = w.cag === '1900';
    const renkler = sus === 'isik' ? (eski ? TAKVIM_SUS.isik.eski : TAKVIM_SUS.isik.gunumuz) : sus === 'bayrak' ? TAKVIM_SUS.bayrak : ['#ffffff'];
    const azami = gfx.level >= 1 ? TAKVIM_SUS.azami : TAKVIM_SUS.azami / 2;
    // Her seçilen yol karesinin kaldırım kenarında bir dizi (kenar: bağlantısız yön)
    let diziler: [number, number, number, number, number, number][] = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      if (!w.surfaceRoad(i, j) || w.isJunction(i, j)) continue;
      if (hash2(w.seed, i * 7 + 3, j * 13 + 5) > TAKVIM_SUS.oran) continue;
      const m = w.roadMask(i, j);
      const ew = !!(m & 2) || !!(m & 8);
      const yan = hash2(w.seed, i, j) < 0.5 ? -0.46 : 0.46;
      const [x0, z0, x1, z1] = ew ? [i, j + 0.5 + yan, i + 1, j + 0.5 + yan] : [i + 0.5 + yan, j, i + 0.5 + yan, j + 1];
      const y0 = deckHeightAt(t, x0, z0) + 0.62, y1 = deckHeightAt(t, x1, z1) + 0.62;
      diziler.push([x0, y0, z0, x1, y1, z1]);
    }
    // Sınırı aşarsa haritanın her yerinden eşit aralıkla seç (yalnızca üst sıralar dolmasın)
    const en = Math.floor(azami / DIZI);
    if (diziler.length > en) { const adim = diziler.length / en; diziler = Array.from({ length: en }, (_, k) => diziler[Math.floor(k * adim)]); }
    if (!diziler.length) return;
    // İp: her dizi sarkık bir yay (4 parça)
    const ipNokta: number[] = [];
    const nokta = (d: typeof diziler[0], f: number): [number, number, number] =>
      [d[0] + (d[3] - d[0]) * f, d[1] + (d[4] - d[1]) * f - 0.12 * 4 * f * (1 - f), d[2] + (d[5] - d[2]) * f];
    for (const d of diziler) for (let k = 0; k < 4; k++) ipNokta.push(...nokta(d, k / 4), ...nokta(d, (k + 1) / 4));
    const ipGeo = new THREE.BufferGeometry();
    ipGeo.setAttribute('position', new THREE.Float32BufferAttribute(ipNokta, 3));
    this.ip = new THREE.LineSegments(ipGeo, new THREE.LineBasicMaterial({ color: eski ? '#5a4632' : '#333a40' }));
    // Parçalar: ampul (küçük çokyüzlü) ya da üçgen flama
    const geo = sus === 'isik' ? new THREE.IcosahedronGeometry(0.035, 0) : sus === 'bayrak' ? flama() : new THREE.PlaneGeometry(0.168, 0.112).translate(0, -0.056, 0);
    const mat = new THREE.MeshBasicMaterial({ side: sus === 'isik' ? THREE.FrontSide : THREE.DoubleSide, map: sus === 'ayYildiz' ? bayrakDokusu() : null });
    if (sus === 'isik') kirpistir(mat, this.zaman);
    if (sus === 'ayYildiz') ikiYuzlu(mat);
    const n = diziler.length * DIZI;
    const mesh = new THREE.InstancedMesh(geo, mat, n);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), c = new THREE.Color();
    let k = 0;
    for (const d of diziler) {
      const yon = Math.atan2(d[3] - d[0], d[5] - d[2]);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yon + Math.PI / 2);
      for (let e = 0; e < DIZI; e++) {
        const [x, y, z] = nokta(d, (e + 0.5) / DIZI);
        p.set(x, y - (sus === 'isik' ? 0.03 : 0), z);
        m4.compose(p, q, s);
        mesh.setMatrixAt(k, m4);
        mesh.setColorAt(k, c.set(renkler[(k + (sus === 'bayrak' ? 0 : Math.floor(hash2(k, 1, 7) * renkler.length))) % renkler.length]));
        k++;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    this.parca = mesh;
    this.group.add(this.ip, this.parca);
  }

  /** Test ve ölçüm için: süs parçası sayısı. */
  get parcaSayisi(): number { return this.parca?.count ?? 0; }
}

/** Üçgen flama: üst kenarı ipte, ucu aşağıda (1 üçgen). */
function flama(): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.06, 0, 0, 0.06, 0, 0, 0, -0.13, 0], 3));
  g.computeVertexNormals();
  return g;
}

/**
 * Bayrağın (x, y) noktası beyaz mı: ölçü birimi bayrağın eni (G), boyu 1,5 G; x uçkurluktan, y ortadan.
 * Oranlar Türk Bayrağı Kanunu'ndaki gibi: ay dış çapı 1/2, iç çapı 2/5, yıldız çemberi 1/4, iç çember ile yıldız arası 1/3.
 */
export function ayYildizMi(x: number, y: number): boolean {
  const ic = 0.5 + 0.0625;
  if (Math.hypot(x - 0.5, y) < 0.25 && Math.hypot(x - ic, y) > 0.2) return true;
  // Yıldız: bir ucu aya bakar; beş kolun kenar doğrularından en az dördünün içinde olan nokta
  const yx = x - (ic - 0.2 + 1 / 3 + 0.125), R = 0.125 * Math.cos((2 * Math.PI) / 5);
  let n = 0;
  for (let k = 0; k < 5; k++) { const a = (k * 2 * Math.PI) / 5; if (-yx * Math.cos(a) + y * Math.sin(a) < R) n++; }
  return n >= 4;
}

/** Ay yıldızlı bayrak (kodla; 3 × 3 örnekle yumuşak kenar, uzakta mipmap). */
function bayrakDokusu(): THREE.DataTexture {
  const h = 64, w = 96, d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let n = 0;
    for (let a = 0; a < 9; a++) if (ayYildizMi((x + ((a % 3) + 0.5) / 3) / h, (y + (Math.floor(a / 3) + 0.5) / 3) / h - 0.5)) n++;
    const o = (y * w + x) * 4, b = n / 9;
    d[o] = 227 + 28 * b; d[o + 1] = 10 + 245 * b; d[o + 2] = 23 + 232 * b; d[o + 3] = 255;
  }
  const t = new THREE.DataTexture(d, w, h);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/** Bayrağın arka yüzü de doğru okunur: ay hep solda, yıldız sağda (ayna görüntüsü olmaz). */
function ikiYuzlu(mat: THREE.MeshBasicMaterial): void {
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor *= texture2D(map, vec2(gl_FrontFacing ? vMapUv.x : 1.0 - vMapUv.x, vMapUv.y));');
  };
  mat.customProgramCacheKey = () => 'takvim-bayrak';
}

/** Ampuller sırayla yanıp söner (gölgelendiricide, örnek sırasından evre). */
function kirpistir(mat: THREE.MeshBasicMaterial, zaman: { value: number }): void {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uZaman = zaman;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uZaman;\nvarying float vParla;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvParla = 0.55 + 0.45 * step(0.0, sin(uZaman * 2.2 + float(gl_InstanceID) * 2.3));');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vParla;')
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb *= vParla;');
  };
}

/**
 * Havai fişek: aynı anda birkaç patlama, kıvılcımlar dışa açılır, yavaşça düşer ve söner (toplamalı karışım: sönen
 * kıvılcım saydamlaşır). Kameranın baktığı yerin üstünde; patlamalar tohumla ve zamanla yer değiştirir.
 */
class Fisek {
  readonly points: THREE.Points;
  private pos: Float32Array;
  private col: Float32Array;
  private yon: Float32Array;
  private renk: THREE.Color[];

  constructor(private kivilcim: number, renkler: string[] = TAKVIM_SUS.isik.gunumuz) {
    this.renk = renkler.map((r) => new THREE.Color(r));
    const n = TAKVIM_SUS.fisek.patlama * kivilcim;
    this.pos = new Float32Array(n * 3);
    this.col = new Float32Array(n * 3);
    this.yon = new Float32Array(n * 3);
    // Küre üstünde düzgün yayılmış yönler (altın açı)
    for (let k = 0; k < kivilcim; k++) {
      const y = 1 - (2 * (k + 0.5)) / kivilcim, r = Math.sqrt(1 - y * y), a = k * 2.39996;
      for (let b = 0; b < TAKVIM_SUS.fisek.patlama; b++) {
        const o = (b * kivilcim + k) * 3;
        this.yon[o] = Math.cos(a) * r; this.yon[o + 1] = y; this.yon[o + 2] = Math.sin(a) * r;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    this.points = new THREE.Points(g, new THREE.PointsMaterial({ size: 4, sizeAttenuation: false, map: kivilcimDokusu(), alphaTest: 0.01, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.points.frustumCulled = false;
  }

  update(time: number, merkez: THREE.Vector3, yaricap: number, seed: number, pikselBirim: number): void {
    (this.points.material as THREE.PointsMaterial).size = Math.max(4, 0.2 * pikselBirim);
    const P = TAKVIM_SUS.fisek.patlama, K = this.kivilcim, omur = 2.4;
    for (let b = 0; b < P; b++) {
      const faz = time / omur + b / P, tur = Math.floor(faz), f = faz - tur; // 0..1 patlama ömrü
      const hx = (hash2(seed, tur, b * 3 + 1) - 0.5) * yaricap * 1.2, hz = (hash2(seed, tur, b * 3 + 2) - 0.5) * yaricap * 1.2;
      const cx = merkez.x + hx, cz = merkez.z + hz, cy = merkez.y + 3.5 + hash2(seed, tur, b * 3 + 3) * 2;
      const c = this.renk[Math.floor(hash2(seed, tur, b) * this.renk.length)];
      const acil = 1 - Math.pow(1 - Math.min(1, f * 2.5), 3); // hızlı açılır, yavaşlar
      const sonum = f < 0.1 ? f / 0.1 : Math.sqrt(Math.max(0, 1 - (f - 0.1) / 0.9));
      for (let k = 0; k < K; k++) {
        const o = (b * K + k) * 3;
        this.pos[o] = cx + this.yon[o] * acil * 1.6;
        this.pos[o + 1] = cy + this.yon[o + 1] * acil * 1.6 - f * f * 1.2;
        this.pos[o + 2] = cz + this.yon[o + 2] * acil * 1.6;
        this.col[o] = c.r * sonum; this.col[o + 1] = c.g * sonum; this.col[o + 2] = c.b * sonum;
      }
    }
    const g = this.points.geometry;
    g.attributes.position.needsUpdate = true;
    g.attributes.color.needsUpdate = true;
  }

  dispose(): void {
    this.points.geometry.dispose();
    (this.points.material as THREE.PointsMaterial).map?.dispose();
    (this.points.material as THREE.Material).dispose();
  }
}

/** Yuvarlak, ortası parlak kıvılcım (16 × 16, kodla; DOM gerekmez). */
function kivilcimDokusu(): THREE.DataTexture {
  const n = 16, d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const r = Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / (n / 2);
    const a = Math.max(0, 1 - r) ** 1.6;
    const o = (y * n + x) * 4;
    d[o] = d[o + 1] = d[o + 2] = 255; d[o + 3] = Math.round(a * 255);
  }
  const t = new THREE.DataTexture(d, n, n);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
