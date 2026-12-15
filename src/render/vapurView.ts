import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Tile, tileAt } from '../sim/terrain';
import { surfaceY } from './smoothTerrain';
import { GeoBuilder } from './geo';
import { tekneGovde, yuvarlakKutu } from './tekne';
import { VAPUR } from '../data/raylar';
import { gorunur } from './gorus';
import type { World } from '../sim/world';

/** Bir hattın vapur yolu: iskele uçlarından su kareleri boyunca yumuşatılmış çizgi. */
interface Hat { pts: THREE.Vector3[]; acc: number[]; len: number; sayi: number }

/**
 * Vapur (Not 64): iskeleler, hat boyunca şamandıralar ve gidip gelen vapurlar (yalnızca görüntü;
 * yolcu payı simülasyonda `Traffic.computeRailShare`). Günümüz ve 1950 İstanbul vapuru, 1900 yandan çarklı.
 */
export class VapurView {
  readonly group = new THREE.Group();
  private statics: THREE.Mesh;
  /** Vapurlar: çağa göre iki model, her biri örneklemeli. */
  private gemiler: Record<'yeni' | 'eski', THREE.InstancedMesh>;
  private hatlar: Hat[] = [];
  private seen = { r: -1, t: -1, c: '' };
  private time = 0;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3(1, 1, 1);
  private up = new THREE.Vector3(0, 1, 0);

  constructor(private world: World) {
    this.statics = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true }));
    this.statics.castShadow = this.statics.receiveShadow = true;
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true });
    const yap = (g: THREE.BufferGeometry) => { const x = new THREE.InstancedMesh(g, mat, 48); x.count = 0; x.castShadow = true; x.frustumCulled = false; return x; };
    this.gemiler = { yeni: yap(istanbulVapuru()), eski: yap(carkliVapur()) };
    this.group.add(this.statics, this.gemiler.yeni, this.gemiler.eski);
  }

  update(dt = 0): void {
    const v = this.world.version;
    if (v.rails !== this.seen.r || v.terrain !== this.seen.t || this.world.cag !== this.seen.c) {
      if (v.terrain !== this.seen.t) this.world.vapurYenile(); // arazi değişince su yolu yeniden
      this.seen = { r: v.rails, t: v.terrain, c: this.world.cag };
      this.rebuild();
    }
    this.time += dt;
    this.yazGemiler();
  }

  /** Vapurlar hattın iki ucu arasında gidip gelir; uçta `VAPUR.bekle` sn bekler. Aynı hattakiler eşit aralıklı. */
  private yazGemiler(): void {
    const eski = this.world.cag === '1900', mesh = this.gemiler[eski ? 'eski' : 'yeni'];
    this.gemiler[eski ? 'yeni' : 'eski'].count = 0;
    const W = this.world.terrain.waterLevel;
    let n = 0;
    for (const h of this.hatlar) {
      const yol = h.len / VAPUR.hiz, T = 2 * (yol + VAPUR.bekle);
      for (let g = 0; g < h.sayi && n < 48; g++) {
        const u = (this.time + (g * T) / h.sayi) % T;
        // Gidiş: bekle, yol; dönüş: bekle, yol (geri)
        const yarim = yol + VAPUR.bekle, geri = u >= yarim, v = geri ? u - yarim : u;
        const f = v < VAPUR.bekle ? 0 : Math.min(1, (v - VAPUR.bekle) / yol);
        const d = (geri ? 1 - f : f) * h.len;
        konum(h, d, this.p);
        if (!gorunur(this.p.x, this.p.z, 1)) continue;
        // Yön: yolun teğeti (iki uçlu vapur: geri giderken de aynı yöne bakar, model simetrik)
        konum(h, Math.min(h.len, d + 0.05), tmpA); konum(h, Math.max(0, d - 0.05), tmpB);
        const yaw = Math.atan2(tmpA.x - tmpB.x, tmpA.z - tmpB.z);
        this.p.y = W + 0.015 * Math.sin(this.time * 1.7 + g * 2.1 + h.len); // hafif dalga
        this.q.setFromAxisAngle(this.up, yaw);
        mesh.setMatrixAt(n++, this.m.compose(this.p, this.q, this.s));
      }
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
  }

  private rebuild(): void {
    const w = this.world, t = w.terrain, N = w.size, W = t.waterLevel;
    const parts: THREE.BufferGeometry[] = [];
    const eski = w.cag === '1900';
    const buoys = new GeoBuilder();
    this.hatlar = [];
    w.vapurlar.forEach(([a, b], n) => {
      const yol = w.vapurYollari[n] ?? [a, b];
      this.hatlar.push(hatYap(yol, N, W));
      for (const [uc, komsu] of [[a, yol[1]], [b, yol[yol.length - 2]]]) {
        const i = uc % N, j = Math.floor(uc / N);
        // İskelenin yüzü: hattın ilk su karesine doğru (yoksa herhangi bir su komşusu)
        let ki = komsu % N, kj = Math.floor(komsu / N);
        if (komsu === undefined || Math.abs(ki - i) + Math.abs(kj - j) !== 1) {
          const s = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([di, dj]) => tileAt(t, i + di, j + dj) === Tile.Water) ?? [0, 1];
          ki = i + s[0]; kj = j + s[1];
        }
        parts.push(iskele(i + 0.5, surfaceY(t, i + 0.5, j + 0.5), j + 0.5, Math.atan2(ki - i, kj - j), W, eski));
      }
      // Şamandıralar: su karelerinde, aralıklı (iskelelerin hemen önü hariç)
      for (let k = 2; k < yol.length - 2; k += VAPUR.samandira) {
        const x = (yol[k] % N) + 0.5, z = Math.floor(yol[k] / N) + 0.5;
        buoys.cylinder(0.05, 0.08, x, W - 0.02, z, '#e8412c', 8).cylinder(0.035, 0.05, x, W + 0.06, z, '#f4f1ea', 8);
      }
    });
    if (w.vapurlar.length) parts.push(buoys.build());
    this.statics.geometry.dispose();
    this.statics.geometry = parts.length ? mergeGeometries(parts) ?? new THREE.BufferGeometry() : new THREE.BufferGeometry();
    parts.forEach((p) => p.dispose());
  }

  dispose(): void {
    this.statics.geometry.dispose();
    (this.statics.material as THREE.Material).dispose();
    for (const g of Object.values(this.gemiler)) g.geometry.dispose();
    (this.gemiler.yeni.material as THREE.Material).dispose();
  }
}

/**
 * İskele: karada bekleme salonu, suya uzanan ahşap iskele, babalar. Yerel +z suya doğru.
 * Günümüz: krem salon, kırmızı kiremit; 1900: ahşap salon, kurşuni çatı.
 */
export function iskele(x: number, y: number, z: number, yaw: number, W: number, eski: boolean): THREE.BufferGeometry {
  const g = new GeoBuilder();
  // İskele tahtası hep su seviyesinin hemen üstünde; kara yüksekse salondan basamaklarla inilir
  const deck = W + 0.08 - y, fark = -deck;
  g.box(0.9, 0.4 + Math.max(0, fark), 0.9, 0, -0.38 - Math.max(0, fark), 0, '#9a968d'); // taş rıhtım (suya kadar)
  g.box(0.66, 0.34, 0.4, 0, 0.02, -0.18, eski ? '#b98d5e' : '#f1e6cf');
  g.roof(0.74, 0.16, 0.48, 0, 0.36, -0.18, eski ? '#6d767c' : '#b5533c');
  g.panel(0.14, 0.22, 0, 0.02, 0.021, '#5b4636').panel(0.12, 0.1, -0.2, 0.16, 0.021, '#86b7d6', 1).panel(0.12, 0.1, 0.2, 0.16, 0.021, '#86b7d6', 1);
  g.box(0.24, 0.07, 0.02, 0, 0.27, 0.025, '#2f6fb0'); // tabela
  if (fark > 0.06) {
    // Basamaklar: salonun önünden (yerel z 0.05) rıhtım kenarına (0.45) doğru iner
    const n = Math.min(8, Math.max(2, Math.round(fark / 0.06)));
    for (let k = 0; k < n; k++) {
      const h = fark * (1 - (k + 1) / n);
      g.box(0.3, h + 0.04, 0.4 / n, 0, deck + 0.02, 0.05 + (k + 0.5) * (0.4 / n), '#b9b3a6');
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

const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();

/**
 * Hat çizgisi: iskelenin ucundan (kıyıdan ~1.55 kare suya) su karelerinin ortalarından karşı iskeleye;
 * iki kez Chaikin yumuşatması (uçlar sabit). Vapur sayısı uzunlukla (`VAPUR.hatBasina`, en az 1, en çok `azami`).
 */
export function hatYap(yol: number[], N: number, W: number): Hat {
  const xz = (k: number): [number, number] => [(k % N) + 0.5, Math.floor(k / N) + 0.5];
  const ic = yol.slice(1, -1).map(xz);
  const uc = (iskeleK: number, su: [number, number] | undefined): [number, number] => {
    const [x, z] = xz(iskeleK);
    if (!su) return [x, z];
    // İskelenin ucuna burunla yanaşır: iskele 1.17 kare uzanır, vapurun yarı boyu ~0.37
    const L = Math.hypot(su[0] - x, su[1] - z) || 1;
    return [x + ((su[0] - x) / L) * 1.55, z + ((su[1] - z) / L) * 1.55];
  };
  let p: [number, number][] = [uc(yol[0], ic[0]), ...ic, uc(yol[yol.length - 1], ic[ic.length - 1])];
  for (let r = 0; r < 2 && p.length > 2; r++) {
    const q: [number, number][] = [p[0]];
    for (let k = 0; k < p.length - 1; k++) {
      const [ax, az] = p[k], [bx, bz] = p[k + 1];
      if (k > 0) q.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25]);
      if (k < p.length - 2) q.push([ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]);
    }
    q.push(p[p.length - 1]);
    p = q;
  }
  const pts = p.map(([x, z]) => new THREE.Vector3(x, W, z));
  const acc = [0];
  for (let k = 1; k < pts.length; k++) acc.push(acc[k - 1] + pts[k].distanceTo(pts[k - 1]));
  const len = acc[acc.length - 1];
  return { pts, acc, len, sayi: Math.max(1, Math.min(VAPUR.azami, Math.round(len * VAPUR.hatBasina))) };
}

/** Hat üzerinde d uzaklığındaki nokta. */
export function konum(h: Hat, d: number, out: THREE.Vector3): THREE.Vector3 {
  if (h.pts.length < 2 || h.len <= 0) return out.copy(h.pts[0] ?? out);
  let k = 1;
  while (k < h.acc.length - 1 && h.acc[k] < d) k++;
  const a = h.pts[k - 1], b = h.pts[k], L = h.acc[k] - h.acc[k - 1] || 1;
  return out.lerpVectors(a, b, Math.max(0, Math.min(1, (d - h.acc[k - 1]) / L)));
}

/**
 * İstanbul vapuru (günümüz ve 1950): koyu su hattı, beyaz gövde, iki katlı salon (pencere şeritli),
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
