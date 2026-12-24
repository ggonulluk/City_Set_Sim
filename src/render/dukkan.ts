import * as THREE from 'three';
import { GeoBuilder } from './geo';

/**
 * Dükkân işaretleri (SORULAR 195, Not 105): her dükkân modeli aynı üç işareti taşır, apartmanlarda hiçbiri yoktur:
 * çizgili tente, geniş vitrin ve ne sattığını gösteren kocaman bir nesne (her yönden görünsün diye çatıda; 1900'de duvarda asma tabela).
 * Var olan modele eklenir: yeni çizim çağrısı yok.
 */

/**
 * `glow` özniteliğinin küçük değeri: "bunu çatı kiremidi sanma". Gölgelendirici eğimli kırmızı yüzeyleri
 * çatı sayıp rengini değiştirir; tentenin çizgisi koyulaşmasın.
 */
export const CATI_DEGIL = 0.01;

type Nesne = 'poset' | 'fincan' | 'cicek' | 'elma' | 'tisort' | 'hediye';
interface Isaret {
  /** Tente: genişlik, duvara bağlandığı y ve z, öne uzanışı, renk; x merkez (yoksa 0). */
  tente?: [number, number, number, number, string, number?];
  /** Yeni vitrin: genişlik, y, yükseklik, z. */
  vitrin?: [number, number, number, number];
  /** Çatıdaki nesne: tür, x, y (taban), z, boy, renk. */
  cati?: [Nesne, number, number, number, number, string];
  /** Kulenin köşesinde dikey tabela: x, y, z, yükseklik, renk. */
  dikey?: [number, number, number, number, string];
  /** Duvardan sokağa uzanan asma tabela: x, y, z, renk. */
  asma?: [number, number, number, string];
}

const KIRMIZI = '#e8412c', YESIL = '#2f9f5a', MAVI = '#2f6fb0', TURUNCU = '#ef8a2c', MOR = '#8a4fb0', PEMBE = '#e8609a', BORDO = '#a8322c', KOYU_YESIL = '#2f6b45', LACIVERT = '#2f4f7a';

export const DUKKAN: Record<string, Isaret> = {
  'ticaret-1': { tente: [0.68, 0.4, 0.3, 0.19, KIRMIZI], cati: ['poset', 0, 0.51, -0.06, 0.3, TURUNCU] },
  'ticaret-1~1': { tente: [0.6, 0.38, 0.09, 0.1, TURUNCU], cati: ['fincan', 0, 0.47, -0.12, 0.26, KIRMIZI] },
  'ticaret-1~2': { tente: [0.56, 0.36, 0.17, 0.15, PEMBE], cati: ['cicek', 0, 0.62, -0.06, 0.32, PEMBE] },
  'ticaret-1~3': { tente: [0.76, 0.36, 0.19, 0.17, YESIL], cati: ['elma', 0.2, 0.43, -0.2, 0.26, KIRMIZI] },
  'ticaret-2': { tente: [0.8, 0.43, 0.37, 0.12, MAVI], cati: ['tisort', 0, 0.9, -0.05, 0.4, MAVI] },
  'ticaret-2~1': { tente: [0.8, 0.41, 0.385, 0.1, KIRMIZI], cati: ['hediye', 0, 0.89, -0.1, 0.32, MOR] },
  'ticaret-2~2': { tente: [0.84, 0.4, 0.39, 0.1, YESIL], cati: ['poset', 0, 0.89, 0, 0.4, YESIL] },
  'ticaret-2~3': { tente: [0.74, 0.34, 0.375, 0.115, TURUNCU], cati: ['fincan', 0, 1, 0, 0.36, TURUNCU] },
  'ticaret-3': { tente: [0.74, 0.27, 0.37, 0.12, KIRMIZI], vitrin: [0.66, 0.07, 0.14, 0.37], cati: ['poset', -0.02, 2.65, -0.02, 0.5, KIRMIZI], dikey: [0.36, 1.1, 0.24, 1.1, KIRMIZI] },
  'ticaret-3~1': { tente: [0.84, 0.27, 0.35, 0.14, MOR], vitrin: [0.74, 0.07, 0.14, 0.35], cati: ['hediye', -0.2, 2.37, 0, 0.36, MOR], dikey: [0.385, 1, 0.12, 0.9, MOR] },
  'ticaret-3~2': { tente: [0.8, 0.26, 0.41, 0.08, MAVI], vitrin: [0.6, 0.07, 0.14, 0.412], cati: ['tisort', 0, 2.27, 0, 0.42, MAVI], dikey: [0.345, 0.85, 0.22, 0.55, MAVI] },
  'ticaret-3~3': { tente: [0.8, 0.25, 0.4, 0.09, YESIL], vitrin: [0.68, 0.07, 0.13, 0.4], cati: ['poset', 0, 2.52, 0, 0.46, YESIL], dikey: [0.38, 1, 0, 0.9, YESIL] },
  'ticaret-1@1900': { asma: [0.27, 0.47, 0.26, KOYU_YESIL] },
  'ticaret-1@1900~1': { asma: [0.24, 0.44, 0.06, BORDO] },
  'ticaret-1@1900~2': { tente: [0.4, 0.4, 0.16, 0.12, BORDO, 0.14], asma: [0.33, 0.44, 0.16, BORDO] },
  'ticaret-2@1900': { tente: [0.8, 0.42, 0.37, 0.12, BORDO], asma: [0.33, 0.6, 0.36, BORDO] },
  'ticaret-2@1900~1': { tente: [0.72, 0.36, 0.3, 0.17, KOYU_YESIL], asma: [0.33, 0.55, 0.29, KOYU_YESIL] },
  'ticaret-2@1900~2': { tente: [0.8, 0.4, 0.262, 0.14, LACIVERT], asma: [0.36, 0.62, 0.26, LACIVERT] },
  'ticaret-3@1900': { tente: [0.84, 0.38, 0.41, 0.08, BORDO], vitrin: [0.76, 0.07, 0.2, 0.404] },
  'ticaret-3@1900~1': { tente: [0.84, 0.44, 0.41, 0.08, LACIVERT] },
  'ticaret-3@1900~2': { tente: [0.88, 0.46, 0.392, 0.09, KOYU_YESIL] },
  'ticaret-1@1950': { cati: ['elma', -0.16, 0.54, -0.05, 0.24, KIRMIZI] },
  'ticaret-1@1950~1': { cati: ['fincan', 0, 0.43, -0.02, 0.22, MAVI] },
  'ticaret-1@1950~2': { cati: ['cicek', 0, 0.415, -0.08, 0.28, PEMBE] },
  'ticaret-2@1950': { tente: [0.66, 0.3, 0.375, 0.11, KIRMIZI, -0.07], cati: ['fincan', 0.16, 0.55, -0.12, 0.28, KIRMIZI] },
  'ticaret-2@1950~1': { tente: [0.54, 0.42, 0.35, 0.13, MAVI, -0.13], cati: ['tisort', -0.12, 0.79, 0, 0.38, MAVI] },
  'ticaret-2@1950~2': { tente: [0.78, 0.36, 0.21, 0.16, TURUNCU], cati: ['hediye', 0, 0.68, -0.1, 0.32, MOR] },
  'ticaret-3@1950': { tente: [0.74, 0.42, 0.37, 0.12, KIRMIZI], cati: ['poset', 0, 1.79, -0.06, 0.36, KIRMIZI] },
  'ticaret-3@1950~1': { tente: [0.84, 0.34, 0.352, 0.13, YESIL], cati: ['hediye', -0.18, 1.43, 0, 0.32, YESIL] },
  'ticaret-3@1950~2': { tente: [0.8, 0.36, 0.352, 0.13, MAVI], cati: ['tisort', 0.14, 1.315, -0.09, 0.42, MAVI], dikey: [0.4, 0.55, 0.1, 0.7, MAVI] },
};

/** Birim boyda (1) nesneler: taban y = 0, yüzü +z. */
const NESNE: Record<Nesne, (ekle: (g: THREE.BufferGeometry, c: string) => void, renk: string) => void> = {
  poset: (e, r) => {
    e(new THREE.BoxGeometry(0.72, 0.68, 0.42).translate(0, 0.34, 0), r);
    e(new THREE.BoxGeometry(0.74, 0.12, 0.44).translate(0, 0.3, 0), '#ffffff');
    for (const z of [0.13, -0.13]) e(new THREE.TorusGeometry(0.2, 0.045, 3, 6, Math.PI).translate(0, 0.68, z), '#fff3d6');
  },
  fincan: (e, r) => {
    e(new THREE.CylinderGeometry(0.4, 0.27, 0.62, 10).translate(0, 0.37, 0), '#fffaf0');
    e(new THREE.CylinderGeometry(0.385, 0.345, 0.2, 10).translate(0, 0.4, 0), r);
    e(new THREE.CylinderGeometry(0.34, 0.34, 0.02, 10).translate(0, 0.685, 0), '#5a3a26');
    e(new THREE.CylinderGeometry(0.56, 0.46, 0.07, 10).translate(0, 0.035, 0), r);
    e(new THREE.TorusGeometry(0.17, 0.055, 4, 7).translate(0.44, 0.4, 0), '#fffaf0');
  },
  cicek: (e, r) => {
    e(new THREE.BoxGeometry(0.08, 0.4, 0.08).translate(0, 0.2, 0), '#3f9e4a');
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 + Math.PI / 2; e(new THREE.IcosahedronGeometry(0.19, 0).scale(1, 1, 0.7).translate(Math.cos(a) * 0.25, 0.64 + Math.sin(a) * 0.25, 0), r); }
    e(new THREE.IcosahedronGeometry(0.16, 0).translate(0, 0.64, 0), '#ffd21f');
  },
  elma: (e, r) => {
    e(new THREE.SphereGeometry(0.42, 9, 6).scale(1, 0.92, 1).translate(0, 0.39, 0), r);
    e(new THREE.BoxGeometry(0.06, 0.2, 0.06).translate(0, 0.84, 0), '#6b4426');
    e(new THREE.BoxGeometry(0.28, 0.05, 0.16).rotateZ(0.4).translate(0.17, 0.88, 0), '#4caf50');
  },
  tisort: (e, r) => {
    e(new THREE.BoxGeometry(0.56, 0.86, 0.2).translate(0, 0.43, 0), r);
    for (const s of [1, -1]) e(new THREE.BoxGeometry(0.42, 0.26, 0.19).rotateZ(-s * 0.5).translate(s * 0.4, 0.66, 0), r);
    e(new THREE.BoxGeometry(0.58, 0.14, 0.22).translate(0, 0.34, 0), '#ffffff');
    e(new THREE.BoxGeometry(0.24, 0.06, 0.21).translate(0, 0.85, 0), '#ffffff');
  },
  hediye: (e, r) => {
    e(new THREE.BoxGeometry(0.76, 0.62, 0.7).translate(0, 0.31, 0), r);
    e(new THREE.BoxGeometry(0.16, 0.64, 0.72).translate(0, 0.32, 0), '#ffd23f');
    e(new THREE.BoxGeometry(0.78, 0.64, 0.14).translate(0, 0.32, 0), '#ffd23f');
    for (const s of [1, -1]) e(new THREE.TorusGeometry(0.13, 0.05, 4, 6).translate(s * 0.15, 0.76, 0), '#ffd23f');
  },
};

/** Modele dükkân işaretlerini ekler (yan pencerelerden sonra: pencere hesabına karışmaz). */
export function dukkanYap(key: string, geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const d = DUKKAN[key];
  if (!d) return geo;
  const g = new GeoBuilder().addBuilt(geo);
  const ekle = (p: THREE.BufferGeometry, c: string) => { g.add(p, c, CATI_DEGIL); };
  if (d.vitrin) { const [w, y, h, z] = d.vitrin; g.panel(w, h, 0, y, z + 0.005, '#a9d5ee', 1); }
  if (d.tente) {
    const [w, y, z, derin, renk, x = 0] = d.tente, n = Math.max(5, Math.round(w / 0.11) | 1), en = w / n, egim = 0.55, boy = derin / Math.cos(egim);
    // Tek gövde (gölgesi ve altı için), çizgiler üstünde ince levha
    ekle(new THREE.BoxGeometry(w, 0.016, boy).rotateX(egim).translate(x, y - (Math.sin(egim) * boy) / 2, z + derin / 2), '#ffffff');
    for (let k = 0; k < n; k++) {
      if (k % 2) continue;
      const X = x - w / 2 + en * (k + 0.5), alt = y - Math.sin(egim) * boy;
      ekle(new THREE.PlaneGeometry(en, boy).rotateX(egim - Math.PI / 2).translate(X, (y + alt) / 2 + 0.014, z + derin / 2 + 0.004), renk);
      ekle(new THREE.PlaneGeometry(en, 0.045).translate(X, alt - 0.016, z + derin + 0.006), renk); // sarkan etek
    }
  }
  if (d.cati) {
    const [tur, x, y, z, boy, renk] = d.cati;
    NESNE[tur]((p, c) => ekle(p.scale(boy, boy, boy).translate(x, y, z), c), renk);
  }
  if (d.dikey) {
    const [x, y, z, h, renk] = d.dikey;
    ekle(new THREE.BoxGeometry(0.06, h, 0.18).translate(x, y + h / 2, z), renk);
    for (const s of [1, -1]) for (let k = 0; k < 4; k++) // ışıklı kutucuklar, iki yandan görünür
      g.add(new THREE.PlaneGeometry(0.1, 0.1).rotateY((s * Math.PI) / 2).translate(x + s * 0.032, y + (h / 4) * (k + 0.5), z), '#fff3c4', 1);
  }
  if (d.asma) {
    const [x, y, z, renk] = d.asma;
    ekle(new THREE.BoxGeometry(0.02, 0.02, 0.14).translate(x, y + 0.15, z + 0.06), '#3d3a36');
    ekle(new THREE.BoxGeometry(0.03, 0.13, 0.12).translate(x, y + 0.07, z + 0.07), renk);
    ekle(new THREE.BoxGeometry(0.034, 0.05, 0.08).translate(x, y + 0.07, z + 0.07), '#f6c945');
  }
  return g.build();
}
