import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { basamakBoy, hatNokta, iskeleBicim, iskeleYonu, vapurDonus, vapurYan } from '../sim/vapur';
import { deckHeightAt } from '../sim/terrain';
import { GeoBuilder } from './geo';
import { tekneGovde, yuvarlakKutu } from './tekne';
import { ahsapIskele, ciniliIskele } from './iskeleSalon';
import { klasikVapur } from './klasikVapur';
import { VAPUR } from '../data/raylar';
import { gorunur } from './gorus';
import type { World } from '../sim/world';

/**
 * Vapur (Not 64): iskeleler, hat boyunca şamandıralar ve gidip gelen vapurlar (yalnızca görüntü;
 * yolcu payı simülasyonda `Traffic.computeRailShare`). Günümüz ve 1950'de sade iki başlı vapur, İstanbul
 * haritasında klasik tek başlı vapur (SORULAR 245); 1900 yandan çarklı.
 */
export class VapurView {
  readonly group = new THREE.Group();
  private statics: THREE.Mesh;
  /** Vapurlar: çağa göre iki model, her biri örneklemeli. */
  private gemiler: Record<'yeni' | 'eski', THREE.InstancedMesh>;
  private seen = { r: -1, t: -1, c: '' };
  private time = 0;
  /** Klasik tek başlı vapur: iskeleden çıkınca döner, camları gece yanar. */
  readonly klasik: boolean;
  /** İstanbul iskele salonları (SORULAR 271). */
  readonly salon: boolean;
  private gece = { value: 0 };
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3(1, 1, 1);
  private up = new THREE.Vector3(0, 1, 0);

  /** yarim: 10 Kasım'da bayrakların yarıya inme payı (buildingView ile ortak). */
  constructor(private world: World, yarim = { value: 0 }) {
    this.salon = VAPUR.salon.acik && VAPUR.salon.haritalar.includes(world.map);
    this.statics = new THREE.Mesh(new THREE.BufferGeometry(), this.salon ? camliMalzeme(this.gece, 0.8, yarim) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true }));
    this.statics.castShadow = this.statics.receiveShadow = true;
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true });
    this.klasik = VAPUR.klasik.acik && VAPUR.klasik.haritalar.includes(world.map);
    const yap = (g: THREE.BufferGeometry, m = mat) => { const x = new THREE.InstancedMesh(g, m, 48); x.count = 0; x.castShadow = true; x.frustumCulled = false; return x; };
    this.gemiler = { yeni: this.klasik ? yap(klasikVapur(), camliMalzeme(this.gece)) : yap(istanbulVapuru()), eski: yap(carkliVapur()) };
    this.group.add(this.statics, this.gemiler.yeni, this.gemiler.eski);
  }

  /** sn: oyun saniyesi (tik + kare payı); vapurun yeri simülasyondaki tarifeden (sim/vapur.ts). */
  update(sn = 0, gece = 0): void {
    this.gece.value = gece;
    const v = this.world.version;
    if (v.rails !== this.seen.r || v.terrain !== this.seen.t || this.world.cag !== this.seen.c) {
      if (v.terrain !== this.seen.t) this.world.vapurYenile(); // arazi değişince su yolu yeniden
      this.seen = { r: v.rails, t: v.terrain, c: this.world.cag };
      this.rebuild();
    }
    this.time = sn;
    this.yazGemiler();
  }

  private yazGemiler(): void {
    const eski = this.world.cag === '1900', mesh = this.gemiler[eski ? 'eski' : 'yeni'];
    this.gemiler[eski ? 'yeni' : 'eski'].count = 0;
    const W = this.world.terrain.waterLevel;
    let n = 0;
    for (const y of this.world.vapurSefer.yerler(this.time)) {
      const { h, d } = y;
      if (n >= 48) break;
      const [x, z] = hatNokta(h, d);
      if (!gorunur(x, z, 1)) continue;
      // Yön: yolun teğeti (iki başlı vapur geri giderken de aynı yöne bakar, model simetrik; klasik vapur döner)
      const [ax, az] = hatNokta(h, Math.min(h.len, d + 0.05)), [bx, bz] = hatNokta(h, Math.max(0, d - 0.05));
      const kl = this.klasik && !eski, L = Math.hypot(ax - bx, az - bz) || 1, yan = ((kl ? vapurYan(y) * (y.geri ? -1 : 1) : 0) + (y.yanas ?? 0) * VAPUR.aborda) / L;
      this.p.set(x - (az - bz) * yan, W + 0.015 * Math.sin(this.time * 1.7 + n * 2.1 + h.len), z + (ax - bx) * yan); // hafif dalga
      this.q.setFromAxisAngle(this.up, Math.atan2(ax - bx, az - bz) + (kl ? vapurDonus(y) : 0));
      mesh.setMatrixAt(n++, this.m.compose(this.p, this.q, this.s));
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
  }

  private rebuild(): void {
    const w = this.world, t = w.terrain, N = w.size, W = t.waterLevel;
    const parts: THREE.BufferGeometry[] = [];
    const eski = w.cag === '1900', bicim = this.salon ? iskeleBicim(w.vapurlar) : null, konan = new Set<number>();
    const buoys = new GeoBuilder();
    let samandira = 0;
    w.vapurlar.forEach(([a, b], n) => {
      const yol = w.vapurYollari[n] ?? [a, b];
      for (const [uc, komsu] of [[a, yol[1]], [b, yol[yol.length - 2]]]) {
        const i = uc % N, j = Math.floor(uc / N);
        const [di, dj] = iskeleYonu(w, uc, komsu);
        // Yükseklik yolcularla aynı hesap (`VapurSefer.yukseklik`): görüntü yüzeyi kullanılırsa yolcu havada durur
        // Ortak iskelede salon bir kez çizilir; ikinci hattın yalnızca tahtası eklenir
        parts.push(iskele(i + 0.5, deckHeightAt(t, i + 0.5, j + 0.5), j + 0.5, Math.atan2(di, dj), W, eski, bicim ? (konan.has(uc) ? null : bicim.get(uc)!) : undefined));
        konan.add(uc);
      }
      // Şamandıralar: su karelerinde, aralıklı (iskelelerin hemen önü hariç)
      const bos = this.klasik && !eski ? 5 : 2; // klasik vapurun döndüğü yerde şamandıra yok
      for (let k = bos; k < yol.length - bos; k += VAPUR.samandira) {
        const x = (yol[k] % N) + 0.5, z = Math.floor(yol[k] / N) + 0.5;
        buoys.cylinder(0.05, 0.08, x, W - 0.02, z, '#e8412c', 8).cylinder(0.035, 0.05, x, W + 0.06, z, '#f4f1ea', 8);
        samandira++;
      }
    });
    if (samandira) parts.push(buoys.build()); // kısa hatta hiç şamandıra olmaz: boş çizim kurulmaz (SORULAR 248)
    this.statics.geometry.dispose();
    this.statics.geometry = parts.length ? mergeGeometries(parts) ?? new THREE.BufferGeometry() : new THREE.BufferGeometry();
    parts.forEach((p) => p.dispose());
  }

  dispose(): void {
    this.statics.geometry.dispose();
    (this.statics.material as THREE.Material).dispose();
    for (const g of Object.values(this.gemiler)) g.geometry.dispose();
    for (const g of Object.values(this.gemiler)) (g.material as THREE.Material).dispose();
  }
}

/** Vapur ve iskele salonu malzemesi: `glow` 1 olan camlar gece sıcak ışık verir; `ISKELE_BAYRAK` bezi `yarim` payı kadar iner. */
function camliMalzeme(gece: { value: number }, roughness = 0.6, yarim = { value: 0 }): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness, flatShading: true });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uGece = gece;
    sh.uniforms.uYarim = yarim;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uYarim;\nattribute float glow;\nvarying float vCam;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCam = step(0.5, glow);\nif (glow > 0.25 && glow < 0.35) transformed.y -= uYarim * 0.085;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGece;\nvarying float vCam;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.78, 0.42) * vCam * uGece * 0.9;');
  };
  m.customProgramCacheKey = () => 'vapur-cam';
  return m;
}

/**
 * İskele: karada bekleme salonu, suya uzanan ahşap iskele, babalar. Yerel +z suya doğru.
 * Günümüz: krem salon, kırmızı kiremit; 1900: ahşap salon, kurşuni çatı. bicim: İstanbul salonu (0 çinili taş, 1 ahşap;
 * null: yalnızca rıhtım ve tahta); verilmezse sade iskele.
 */
export function iskele(x: number, y: number, z: number, yaw: number, W: number, eski: boolean, bicim?: 0 | 1 | null): THREE.BufferGeometry {
  const g = new GeoBuilder();
  // İskele tahtası hep su seviyesinin hemen üstünde; kara yüksekse salondan basamaklarla inilir
  const deck = W + 0.08 - y, fark = -deck;
  g.box(0.9, 0.4 + Math.max(0, fark), 0.9, 0, -0.38 - Math.max(0, fark), 0, '#9a968d'); // taş rıhtım (suya kadar)
  if (bicim === undefined) {
    g.box(0.66, 0.34, 0.4, 0, 0.02, -0.18, eski ? '#b98d5e' : '#f1e6cf');
    g.roof(0.74, 0.16, 0.48, 0, 0.36, -0.18, eski ? '#6d767c' : '#b5533c');
    g.panel(0.14, 0.22, 0, 0.02, 0.021, '#5b4636').panel(0.12, 0.1, -0.2, 0.16, 0.021, '#86b7d6', 1).panel(0.12, 0.1, 0.2, 0.16, 0.021, '#86b7d6', 1);
    g.box(0.24, 0.07, 0.02, 0, 0.27, 0.025, '#2f6fb0'); // tabela
  } else if (bicim !== null) (bicim ? ahsapIskele : ciniliIskele)(g);
  if (fark > 0.06) {
    // Basamaklar: rıhtımın kenarından (0.45) iskele tahtasına iner (yolcular bunlardan geçer)
    const L = basamakBoy(fark);
    const n = Math.min(8, Math.max(2, Math.round(fark / 0.06)));
    for (let k = 0; k < n; k++) {
      const h = fark * (1 - (k + 1) / n);
      g.box(0.3, h + 0.04, L / n, 0, deck + 0.02, 0.45 + (k + 0.5) * (L / n), '#b9b3a6');
    }
  }
  g.box(0.46, 0.05, 1.05, 0, deck + 0.02, 0.65, '#8a6a46'); // suya uzanan iskele (0.12-1.17)
  for (const sx of [-0.2, 0.2]) for (const sz of [0.5, 0.85, 1.12]) g.cylinder(0.03, 0.3, sx, deck - 0.28, sz, '#5e4630', 6); // kazık
  for (const sx of [-0.2, 0.2]) g.cylinder(0.03, 0.07, sx, deck + 0.07, 1.1, '#3d3a36', 6); // baba
  const geo = g.build();
  geo.rotateY(yaw);
  geo.translate(x, y, z);
  return geo;
}

/**
 * Sade vapur (İstanbul dışındaki haritalar, günümüz ve 1950): koyu su hattı, beyaz gövde, iki katlı salon (pencere şeritli),
 * sarı baca siyah başlıklı, iki uçlu (baş ve kıç aynı). Boy +z, yaklaşık 0.72 kare.
 */
export function istanbulVapuru(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  const tek = { bas: 0.16, kic: 0.16, ikiBas: true }; // iki başlı: iskeleye dönmeden yanaşır
  g.add(tekneGovde(0.25, 0.82, 0.05, { ...tek, r: 0.018 }).translate(0, -0.03, 0), '#23272c'); // su hattı
  g.add(tekneGovde(0.28, 0.86, 0.065, { ...tek, r: 0.02 }).translate(0, 0.015, 0), '#f4f2ec'); // gövde
  yuvarlakKutu(g, 0.23, 0.085, 0.5, 0, 0.078, 0, 0.03, '#f7f5ef'); // alt salon
  yuvarlakKutu(g, 0.236, 0.03, 0.46, 0, 0.105, 0, 0.012, '#2c4a66'); // pencere şeridi
  yuvarlakKutu(g, 0.2, 0.068, 0.34, 0, 0.158, 0, 0.026, '#f7f5ef'); // üst salon
  yuvarlakKutu(g, 0.206, 0.022, 0.3, 0, 0.18, 0, 0.01, '#2c4a66');
  yuvarlakKutu(g, 0.24, 0.014, 0.38, 0, 0.223, 0, 0.007, '#c9c4b8'); // üst güverte tentesi
  g.add(new THREE.CylinderGeometry(0.03, 0.038, 0.11, 12).translate(0, 0.292, 0), '#e3b23c'); // baca
  g.cylinder(0.031, 0.03, 0, 0.347, 0, '#1d1f22', 12);
  for (const z of [-0.2, 0.2]) g.cylinder(0.006, 0.08, 0, 0.237, z, '#d9d4c8', 6); // direkler
  yuvarlakKutu(g, 0.04, 0.03, 0.02, 0, 0.3, 0.2, 0.006, '#e8412c'); // bayrak
  return g.build();
}

/** 1900 yandan çarklı vapur: siyah gövde, alçak beyaz salon, iki yanda çark kutusu, uzun ince siyah baca. */
export function carkliVapur(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  const tek = { bas: 0.18, kic: 0.12 };
  g.add(tekneGovde(0.22, 0.86, 0.085, { ...tek, r: 0.02 }).translate(0, -0.035, 0), '#1f1d1b'); // gövde
  g.add(tekneGovde(0.235, 0.84, 0.015, { ...tek, r: 0.005 }).translate(0, 0.045, 0), '#8a6a46'); // güverte
  yuvarlakKutu(g, 0.17, 0.08, 0.36, 0, 0.06, 0, 0.025, '#efe9dc'); // salon
  yuvarlakKutu(g, 0.176, 0.025, 0.32, 0, 0.095, 0, 0.01, '#5b4636');
  for (const x of [-0.14, 0.14]) {
    g.add(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).translate(x, 0.04, 0), '#b8893e'); // çark kutusu
  }
  g.add(new THREE.CylinderGeometry(0.022, 0.028, 0.24, 10).translate(0, 0.265, -0.05), '#1f1d1b'); // baca
  g.cylinder(0.03, 0.02, 0, 0.385, -0.05, '#b8893e', 10);
  g.cylinder(0.006, 0.2, 0, 0.05, 0.26, '#5b4636', 6); // direk
  return g.build();
}
