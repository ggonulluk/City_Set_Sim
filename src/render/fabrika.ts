import * as THREE from 'three';
import { GeoBuilder } from './geo';

/**
 * Fabrika biçimleri (Not 105, 3. adım): ne ürettiği bahçesindeki ürününden anlaşılır.
 * Ürün çatıya konmaz: çatıdaki nesne dükkânın işaretidir (`dukkan.ts`). Fabrikayı baca, silo, tank, vinç ve gri çatı anlatır.
 * Anahtarlar buildingView `TIPLER` ile aynı: günümüzde `~4`..`~7`, eski çağlarda `~2`.
 */
const DUVAR = '#ffffff', CAM = '#5d87a8', TABAN = '#9a968d', KAPI = '#6b5d4f', CATI = '#8a949c', CELIK = '#c9cfd4';
const TUGLA = '#a9553c', KIREMIT = '#b5523a', AHSAP = '#7a4f2e', SARI_CAM = '#e0b866', CAM50 = '#7fb0cf';

const taban = (w: number, d: number) => new GeoBuilder().box(w, 0.6, d, 0, -0.55, 0, TABAN);
/** Düz çatılı salon. */
const salon = (g: GeoBuilder, w: number, h: number, d: number, x: number, z: number, cati = CATI) =>
  g.box(w, h, d, x, 0.05, z, DUVAR).box(w + 0.04, 0.04, d + 0.04, x, 0.05 + h, z, cati);
/** Testere dişi çatı: n diş, w genişlikte. */
function testere(g: GeoBuilder, w: number, d: number, x: number, y: number, z: number, n: number, renk = '#7c8893'): void {
  const e = w / n;
  for (let k = 0; k < n; k++) {
    const o = x - w / 2 + e * (k + 0.5);
    g.add(new THREE.BoxGeometry(e * 1.08, 0.03, d).rotateZ(0.5).translate(o, y + e * 0.27, z), renk).box(0.015, e * 0.5, d - 0.02, o + e * 0.44, y, z, '#cfe3f2');
  }
}
/** Tonoz (yarım silindir) çatı, mahyası z yönünde; bas: yayvanlık. */
const tonoz = (g: GeoBuilder, w: number, d: number, x: number, y: number, z: number, renk: string, bas = 0.6) =>
  g.add(new THREE.CylinderGeometry(w / 2, w / 2, d, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).scale(1, bas, 1).translate(x, y, z), renk);
const camlar = (g: GeoBuilder, x: number, y: number, z: number, w: number, n: number, pw = 0.1, ph = 0.1, renk = CAM) => {
  for (let k = 0; k < n; k++) g.panel(pw, ph, x - w / 2 + (w / n) * (k + 0.5), y, z + 0.006, renk, 1);
};
const baca = (g: GeoBuilder, x: number, y: number, z: number, h: number, r = 0.05, renk = '#c8553f') =>
  g.cylinder(r, h, x, y, z, renk, 8).cylinder(r * 1.15, 0.05, x, y + h * 0.8, z, '#f1f1f1', 8);
/** Yatık silindir, ekseni x (ya da z). */
const yatik = (g: GeoBuilder, r: number, boy: number, x: number, y: number, z: number, renk: string, eksenZ = false) => {
  const c = new THREE.CylinderGeometry(r, r, boy, 10);
  return g.add((eksenZ ? c.rotateX(Math.PI / 2) : c.rotateZ(Math.PI / 2)).translate(x, y, z), renk);
};
/** Küçük otomobil, burnu +z. */
function oto(g: GeoBuilder, x: number, z: number, renk: string, eski = false): void {
  g.box(0.12, 0.05, 0.22, x, 0.07, z, renk).box(0.1, 0.045, eski ? 0.1 : 0.12, x, 0.12, z - 0.015, '#cfe3f2').box(0.09, 0.012, 0.09, x, 0.165, z - 0.015, renk);
  for (const s of [-0.07, 0.07]) g.box(0.125, 0.035, 0.04, x, 0.05, z + s, '#2b2b2b');
}

/**
 * `glow` özniteliğinin küçük değeri: "duvar boyasıyla boyama". Örnek rengi bütün modeli çarpar; 1900'ün tuğla
 * rengi fıçıyı ve arabayı da koyu kırmızı yapıyordu. Gölgelendirici bu değerde modelin kendi rengini kullanır.
 */
export const BOYASIZ = 0.02;
const KIREMIT_RENK = new THREE.Color(KIREMIT);

/** Canlı renkli parçaları (ürün, vinç, ağaç, tuğla baca) boyasız işaretler; duvar, taban, gri çatı ve kiremit çatı boyanır. */
function urunBoyasiz(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const c = g.getAttribute('color'), w = g.getAttribute('glow'), r = new THREE.Color(), hsl = { h: 0, s: 0, l: 0 };
  for (let k = 0; k < c.count; k++) {
    r.setRGB(c.getX(k), c.getY(k), c.getZ(k));
    if (w.getX(k) === 0 && Math.abs(r.r - KIREMIT_RENK.r) + Math.abs(r.g - KIREMIT_RENK.g) > 1e-3 && r.getHSL(hsl, THREE.SRGBColorSpace).s > 0.3) w.setX(k, BOYASIZ);
  }
  return g;
}

const BICIM: Record<string, () => THREE.BufferGeometry> = {
  // ---------- Günümüz, 1. seviye: atölyeler ----------
  'sanayi-1~4': () => {
    // Boya atölyesi: önünde renk renk boya kutuları
    const g = taban(0.84, 0.8);
    salon(g, 0.7, 0.34, 0.44, 0, -0.14);
    g.panel(0.22, 0.24, -0.18, 0.05, 0.086, KAPI); camlar(g, 0.14, 0.19, 0.08, 0.34, 2);
    g.cylinder(0.03, 0.14, 0.2, 0.43, -0.2, CELIK, 6);
    for (const [x, z, c] of [[0.06, 0.2, '#e8483c'], [0.2, 0.2, '#f5c518'], [0.34, 0.2, '#3f8fd8'], [0.13, 0.32, '#5aa83f'], [0.27, 0.32, '#a45cc8']] as [number, number, string][])
      g.cylinder(0.055, 0.1, x, 0.05, z, '#eceae4', 8).cylinder(0.048, 0.015, x, 0.15, z, c, 8).cylinder(0.057, 0.04, x, 0.08, z, c, 8);
    return g.build();
  },
  'sanayi-1~5': () => {
    // Çömlek atölyesi: şişe biçimli tuğla fırın, dizili çömlekler
    const g = taban(0.84, 0.78);
    g.box(0.42, 0.32, 0.5, -0.17, 0.05, -0.08, DUVAR).roof(0.5, 0.18, 0.58, -0.17, 0.37, -0.08, '#6f6b63');
    g.add(new THREE.CylinderGeometry(0.06, 0.17, 0.5, 10).translate(0.22, 0.3, -0.14), TUGLA).cylinder(0.075, 0.04, 0.22, 0.54, -0.14, '#3d3a36', 10).panel(0.09, 0.12, 0.22, 0.05, 0.035, '#f29a3a', 1);
    g.panel(0.16, 0.22, -0.24, 0.05, 0.176, KAPI); camlar(g, -0.06, 0.18, 0.17, 0.12, 1);
    for (let k = 0; k < 4; k++) g.add(new THREE.SphereGeometry(0.05, 8, 5).translate(-0.02 + k * 0.12, 0.1, 0.29), k % 2 ? '#d98a5b' : '#c4693e').cylinder(0.025, 0.035, -0.02 + k * 0.12, 0.14, 0.29, k % 2 ? '#d98a5b' : '#c4693e', 8);
    return g.build();
  },
  'sanayi-1~6': () => {
    // Oyuncak atölyesi: bahçede dev tahta küpler ve top
    const g = taban(0.84, 0.82);
    g.box(0.66, 0.32, 0.44, 0, 0.05, -0.14, DUVAR); testere(g, 0.66, 0.44, 0, 0.37, -0.14, 3);
    g.panel(0.2, 0.22, -0.2, 0.05, 0.086, KAPI); camlar(g, 0.12, 0.18, 0.08, 0.32, 2);
    for (const [x, y, z, c] of [[0.02, 0.05, 0.26, '#e8483c'], [0.15, 0.05, 0.26, '#3f8fd8'], [0.085, 0.17, 0.26, '#f5c518']] as [number, number, number, string][]) g.box(0.12, 0.12, 0.12, x, y, z, c).panel(0.06, 0.06, x, y + 0.03, z + 0.061, '#ffffff');
    g.add(new THREE.SphereGeometry(0.07, 10, 6).translate(0.32, 0.12, 0.26), '#5aa83f');
    return g.build();
  },
  'sanayi-1~7': () => {
    // Konteyner atölyesi: üst üste renkli konteynerler, küçük vinç
    const g = taban(0.88, 0.8);
    const kutu = (w: number, x: number, y: number, z: number, c: string) => { g.box(w, 0.17, 0.2, x, y, z, c); for (let k = 0; k < 4; k++) g.box(0.012, 0.15, 0.008, x - w * 0.36 + k * w * 0.24, y + 0.01, z + 0.102, '#ffffff'); };
    kutu(0.42, -0.17, 0.05, -0.24, '#3f8fd8'); kutu(0.42, -0.17, 0.22, -0.24, '#e8923c'); kutu(0.42, -0.17, 0.05, 0.02, '#4fa35a');
    salon(g, 0.3, 0.38, 0.5, 0.24, -0.12);
    g.panel(0.18, 0.24, 0.24, 0.05, 0.136, KAPI);
    g.box(0.03, 0.5, 0.03, -0.34, 0.05, 0.28, '#f2c230').box(0.36, 0.03, 0.03, -0.2, 0.55, 0.28, '#f2c230').box(0.008, 0.16, 0.008, -0.06, 0.39, 0.28, '#3d3a36').box(0.1, 0.08, 0.08, -0.06, 0.31, 0.28, '#c79a5b');
    return g.build();
  },
  // ---------- Günümüz, 2. seviye: fabrikalar ----------
  'sanayi-2~4': () => {
    // Meyve suyu fabrikası: parlak tanklar, önünde meyve kasaları
    const g = taban(0.92, 0.88);
    salon(g, 0.54, 0.46, 0.56, -0.16, -0.12); camlar(g, -0.16, 0.34, 0.16, 0.5, 4, 0.09, 0.08);
    g.panel(0.24, 0.22, -0.16, 0.05, 0.166, KAPI);
    for (const [z, c] of [[-0.28, '#f29a3a'], [-0.04, '#e8574a']] as [number, string][]) g.cylinder(0.11, 0.62, 0.29, 0.05, z, CELIK, 12).cylinder(0.113, 0.12, 0.29, 0.3, z, c, 12).add(new THREE.SphereGeometry(0.11, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1).translate(0.29, 0.67, z), '#e9eef1');
    yatik(g, 0.02, 0.2, 0.13, 0.42, -0.28, CELIK);
    for (let k = 0; k < 4; k++) {
      const x = -0.34 + k * 0.17, c = ['#f29a3a', '#e8483c', '#8fc94a', '#f5c518'][k];
      g.box(0.14, 0.07, 0.12, x, 0.05, 0.3, '#b98a52');
      for (const [a, b] of [[-0.035, -0.025], [0.035, -0.025], [0, 0.03]]) g.add(new THREE.IcosahedronGeometry(0.034, 0).translate(x + a, 0.13, 0.3 + b), c);
    }
    return g.build();
  },
  'sanayi-2~5': () => {
    // İplik fabrikası: testere çatı, bahçede dev makaralar
    const g = taban(0.92, 0.9);
    g.box(0.84, 0.42, 0.52, 0, 0.05, -0.17, DUVAR); testere(g, 0.84, 0.52, 0, 0.47, -0.17, 5);
    camlar(g, 0.12, 0.2, 0.09, 0.56, 4); g.panel(0.2, 0.24, -0.3, 0.05, 0.096, KAPI);
    ['#e8483c', '#3f8fd8', '#f5c518', '#4fa35a'].forEach((c, k) => {
      const x = -0.3 + k * 0.2;
      g.cylinder(0.075, 0.02, x, 0.05, 0.27, '#c69a63', 10).cylinder(0.06, 0.14, x, 0.07, 0.27, c, 10).cylinder(0.075, 0.02, x, 0.21, 0.27, '#c69a63', 10);
    });
    return g.build();
  },
  'sanayi-2~6': () => {
    // Kâğıt fabrikası: tonoz çatı, üst üste kâğıt ruloları, kısa baca
    const g = taban(0.92, 0.9);
    g.box(0.52, 0.4, 0.8, -0.16, 0.05, 0, DUVAR); tonoz(g, 0.56, 0.84, -0.16, 0.45, 0, '#9aa4ae', 0.7);
    g.panel(0.28, 0.28, -0.16, 0.05, 0.406, KAPI); baca(g, -0.34, 0.45, -0.28, 0.5, 0.045);
    for (const [z, y] of [[0.3, 0.14], [0.1, 0.14], [0.2, 0.31]]) {
      yatik(g, 0.09, 0.24, 0.28, y, z, '#f6f1e4'); yatik(g, 0.03, 0.246, 0.28, y, z, '#b98a52');
    }
    g.box(0.24, 0.3, 0.3, 0.28, 0.05, -0.24, DUVAR).box(0.28, 0.03, 0.34, 0.28, 0.35, -0.24, CATI); camlar(g, 0.28, 0.2, -0.09, 0.2, 1, 0.12);
    return g.build();
  },
  'sanayi-2~7': () => {
    // Çevreci fabrika: çatı boyu güneş panelleri, yeşil duvar, ağaçlar
    const g = taban(0.92, 0.9).box(0.92, 0.012, 0.2, 0, 0.05, 0.34, '#8fcf6a');
    salon(g, 0.8, 0.44, 0.6, 0, -0.1);
    for (let k = 0; k < 4; k++) g.add(new THREE.BoxGeometry(0.16, 0.015, 0.5).rotateZ(-0.4).translate(-0.29 + k * 0.195, 0.58, -0.1), '#27496d').box(0.012, 0.06, 0.46, -0.29 + k * 0.195, 0.53, -0.1, CELIK);
    g.box(0.2, 0.34, 0.02, 0.28, 0.08, 0.21, '#5aa83f'); camlar(g, 0, 0.28, 0.2, 0.26, 2); g.panel(0.22, 0.24, -0.26, 0.05, 0.206, KAPI);
    for (const x of [-0.02, 0.18, 0.36]) g.cylinder(0.015, 0.09, x, 0.05, 0.35, '#7a5a3a', 6).add(new THREE.IcosahedronGeometry(0.07, 0).translate(x, 0.19, 0.35), '#4f9a3a');
    return g.build();
  },
  // ---------- Günümüz, 3. seviye: büyük fabrikalar ----------
  'sanayi-3~4': () => {
    // Otomobil fabrikası: uzun salon, camlı yönetim binası, sıra sıra yeni arabalar
    const g = taban(0.98, 0.96);
    g.box(0.62, 0.5, 0.58, -0.16, 0.05, -0.17, DUVAR); testere(g, 0.62, 0.58, -0.16, 0.55, -0.17, 4);
    g.box(0.28, 0.86, 0.5, 0.32, 0.05, -0.17, DUVAR).box(0.3, 0.04, 0.54, 0.32, 0.91, -0.17, CATI);
    for (let f = 0; f < 4; f++) camlar(g, 0.32, 0.16 + f * 0.19, 0.08, 0.26, 2, 0.1, 0.11);
    g.panel(0.26, 0.28, -0.28, 0.05, 0.126, KAPI); camlar(g, 0, 0.24, 0.12, 0.26, 2);
    baca(g, -0.38, 0.55, -0.36, 0.7, 0.05);
    ['#e8483c', '#3f8fd8', '#f5c518', '#ffffff', '#4fa35a'].forEach((c, k) => oto(g, -0.36 + k * 0.18, 0.33, c));
    return g.build();
  },
  'sanayi-3~5': () => {
    // Konteyner tesisi: köprülü vinç altında renkli konteynerler
    const g = taban(0.98, 0.96);
    salon(g, 0.9, 0.56, 0.36, 0, -0.27); camlar(g, 0, 0.42, -0.09, 0.84, 6, 0.09, 0.08);
    for (let k = 0; k < 3; k++) g.panel(0.2, 0.24, -0.28 + k * 0.28, 0.05, -0.084, KAPI);
    const renk = ['#e8483c', '#3f8fd8', '#4fa35a', '#f2a23a', '#8a63c0', '#3aa6a6', '#e8923c'];
    let n = 0;
    for (const x of [-0.16, 0.13]) for (const z of [0.12, 0.28]) for (let y = 0; y < (z < 0.2 ? 2 : 1 + (x > 0 ? 1 : 0)); y++) g.box(0.26, 0.12, 0.13, x, 0.05 + y * 0.125, z, renk[n++ % renk.length]);
    for (const x of [-0.38, 0.38]) for (const z of [0.04, 0.4]) g.box(0.035, 0.72, 0.035, x, 0.05, z, '#f2c230');
    for (const z of [0.04, 0.4]) g.box(0.8, 0.045, 0.04, 0, 0.77, z, '#f2c230');
    return g.box(0.12, 0.05, 0.42, -0.1, 0.81, 0.22, '#e8923c').box(0.01, 0.24, 0.01, -0.1, 0.55, 0.22, '#3d3a36').box(0.24, 0.1, 0.12, -0.1, 0.45, 0.22, '#f1f1f1').build();
  },
  'sanayi-3~6': () => {
    // Makine fabrikası: ön yüzde büyük dişli, camlı yüksek salon, iki baca
    const g = taban(0.98, 0.94);
    salon(g, 0.56, 0.9, 0.66, -0.14, -0.08); salon(g, 0.3, 0.42, 0.6, 0.31, -0.06);
    for (const x of [-0.36, 0.08]) for (let f = 0; f < 4; f++) camlar(g, x, 0.14 + f * 0.2, 0.25, 0.09, 1, 0.07, 0.13);
    const disli = (x: number, y: number, r: number, c: string, n: number) => {
      g.add(new THREE.CylinderGeometry(r, r, 0.05, 14).rotateX(Math.PI / 2).translate(x, y, 0.28), c);
      for (let k = 0; k < n; k++) g.add(new THREE.BoxGeometry(r * 0.32, r * 0.34, 0.05).translate(0, r * 1.08, 0).rotateZ((k / n) * Math.PI * 2).translate(x, y, 0.28), c);
      g.add(new THREE.CylinderGeometry(r * 0.38, r * 0.38, 0.012, 10).rotateX(Math.PI / 2).translate(x, y, 0.31), '#3d4a55');
    };
    disli(-0.17, 0.72, 0.12, '#f2a23a', 8); disli(-0.06, 0.52, 0.065, '#3f8fd8', 7);
    g.panel(0.22, 0.24, -0.14, 0.05, 0.256, KAPI).panel(0.2, 0.26, 0.31, 0.05, 0.246, KAPI);
    baca(g, 0.24, 0.51, -0.24, 0.72, 0.05); baca(g, 0.39, 0.51, -0.24, 0.56, 0.045);
    return g.box(0.12, 0.1, 0.1, 0.1, 0.05, 0.36, '#8a949c').box(0.12, 0.1, 0.1, 0.26, 0.05, 0.36, '#8a949c').cylinder(0.03, 0.04, 0.1, 0.15, 0.36, '#f2a23a', 8).cylinder(0.03, 0.04, 0.26, 0.15, 0.36, '#3f8fd8', 8).build();
  },
  'sanayi-3~7': () => {
    // Süt fabrikası: parlak süt tankları, dev süt şişeleri, süt kamyonu
    const g = taban(0.98, 0.94);
    salon(g, 0.5, 0.62, 0.6, -0.2, -0.1, '#5f9fd0'); camlar(g, -0.2, 0.44, 0.2, 0.46, 4, 0.08, 0.1);
    g.panel(0.26, 0.26, -0.2, 0.05, 0.206, KAPI).box(0.5, 0.05, 0.012, -0.2, 0.35, 0.204, '#5f9fd0');
    for (const [x, z, h] of [[0.18, -0.3, 0.95], [0.36, -0.3, 0.95], [0.18, -0.1, 0.72], [0.36, -0.1, 0.72]]) g.cylinder(0.082, h, x, 0.05, z, '#eef2f4', 12).cylinder(0.084, 0.05, x, 0.05 + h * 0.6, z, '#5f9fd0', 12).add(new THREE.ConeGeometry(0.082, 0.06, 12).translate(x, 0.08 + h, z), CELIK);
    yatik(g, 0.075, 0.3, 0.24, 0.16, 0.28, '#eef2f4').box(0.1, 0.14, 0.13, 0.43, 0.06, 0.28, '#5f9fd0').box(0.4, 0.03, 0.12, 0.26, 0.06, 0.28, '#2b2b2b');
    for (const x of [-0.38, -0.27, -0.16]) g.cylinder(0.04, 0.13, x, 0.05, 0.34, '#ffffff', 8).cylinder(0.02, 0.05, x, 0.18, 0.34, '#ffffff', 8).cylinder(0.024, 0.018, x, 0.23, 0.34, '#5f9fd0', 8);
    return g.build();
  },
  // ---------- 1900 ----------
  'sanayi-1@1900~2': () => {
    // Tuğla ocağı: kubbeli fırın, istif tuğlalar
    const g = taban(0.84, 0.8);
    g.add(new THREE.SphereGeometry(0.25, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.15, 1).translate(-0.12, 0.05, -0.1), TUGLA).panel(0.14, 0.16, -0.12, 0.05, 0.156, '#f29a3a', 1);
    g.cylinder(0.05, 0.34, -0.12, 0.3, -0.1, TUGLA, 8).cylinder(0.062, 0.04, -0.12, 0.64, -0.1, '#3d3a36', 8);
    g.box(0.26, 0.26, 0.34, 0.25, 0.05, -0.16, DUVAR).roof(0.32, 0.14, 0.4, 0.25, 0.31, -0.16, KIREMIT).panel(0.1, 0.18, 0.25, 0.05, 0.016, AHSAP);
    for (let k = 0; k < 3; k++) for (let y = 0; y < 3 - k; y++) g.box(0.13, 0.05, 0.11, -0.02 + k * 0.15, 0.05 + y * 0.055, 0.28, y % 2 ? '#c4693e' : '#b5563a');
    return g.build();
  },
  'sanayi-2@1900~2': () => {
    // Zeytinyağı fabrikası: taş bina, kemerli kapı, istif fıçılar
    const g = taban(0.92, 0.86);
    g.box(0.8, 0.46, 0.46, 0, 0.05, -0.15, DUVAR).roof(0.88, 0.22, 0.54, 0, 0.51, -0.15, KIREMIT);
    g.panel(0.18, 0.2, -0.22, 0.05, 0.086, AHSAP).add(new THREE.CircleGeometry(0.09, 10, 0, Math.PI).translate(-0.22, 0.25, 0.086), AHSAP);
    camlar(g, 0.16, 0.24, 0.08, 0.4, 3, 0.08, 0.14, SARI_CAM); baca(g, 0.32, 0.5, -0.24, 0.56, 0.05, TUGLA);
    const fici = (x: number, y: number) => { yatik(g, 0.065, 0.15, x, y, 0.28, '#a5713f', true); for (const z of [0.23, 0.33]) yatik(g, 0.068, 0.015, x, y, z, '#4a4a4a', true); };
    fici(0.06, 0.115); fici(0.2, 0.115); fici(0.34, 0.115); fici(0.13, 0.23); fici(0.27, 0.23);
    return g.build();
  },
  'sanayi-3@1900~2': () => {
    // Lokomotif fabrikası: tonoz çatılı yüksek hangar, kapıda buharlı lokomotif
    const g = taban(0.96, 0.96);
    g.box(0.6, 0.52, 0.62, -0.12, 0.05, -0.14, DUVAR); tonoz(g, 0.66, 0.66, -0.12, 0.57, -0.14, '#6f6b63', 0.75);
    g.panel(0.3, 0.34, -0.12, 0.05, 0.176, '#4a2f1c'); for (const x of [-0.35, 0.11]) camlar(g, x, 0.22, 0.17, 0.1, 1, 0.07, 0.2, SARI_CAM);
    g.box(0.24, 0.36, 0.5, 0.32, 0.05, -0.18, DUVAR).box(0.27, 0.04, 0.54, 0.32, 0.41, -0.18, '#7a3a2a');
    for (const x of [0.27, 0.39]) baca(g, x, 0.42, -0.32, 0.8, 0.045, TUGLA);
    for (const x of [-0.17, -0.07]) g.box(0.014, 0.015, 0.3, x, 0.05, 0.32, '#8a8f96');
    yatik(g, 0.06, 0.2, -0.12, 0.155, 0.35, '#1f1f22', true).box(0.13, 0.15, 0.09, -0.12, 0.08, 0.215, '#1f1f22').box(0.15, 0.02, 0.11, -0.12, 0.23, 0.215, '#c0302a');
    g.box(0.12, 0.03, 0.24, -0.12, 0.065, 0.32, '#c0302a').cylinder(0.02, 0.09, -0.12, 0.2, 0.41, '#1f1f22', 8).cylinder(0.03, 0.02, -0.12, 0.29, 0.41, '#1f1f22', 8);
    for (let k = 0; k < 3; k++) g.box(0.2, 0.035, 0.09, 0.32, 0.05 + k * 0.037, 0.3, k % 2 ? '#8a6a4a' : AHSAP);
    return g.build();
  },
  // ---------- 1950 ----------
  'sanayi-1@1950~2': () => {
    // Mobilya atölyesi: kelebek çatı, önünde pastel sandalyeler ve kereste
    const g = taban(0.84, 0.8);
    g.box(0.68, 0.32, 0.44, 0, 0.05, -0.13, DUVAR);
    for (const s of [-1, 1]) g.add(new THREE.BoxGeometry(0.4, 0.03, 0.54).rotateZ(s * 0.18).translate(s * 0.19, 0.41, -0.11), '#5f7f8f');
    g.panel(0.2, 0.22, -0.2, 0.05, 0.096, '#5ab3c4'); camlar(g, 0.13, 0.17, 0.09, 0.34, 2, 0.13, 0.1, CAM50);
    ['#e86a8a', '#f5c96a', '#5ab3c4'].forEach((c, k) => { const x = -0.02 + k * 0.15; g.box(0.08, 0.02, 0.08, x, 0.11, 0.27, c).box(0.08, 0.1, 0.015, x, 0.13, 0.235, c); for (const a of [-0.03, 0.03]) g.box(0.012, 0.06, 0.07, x + a, 0.05, 0.27, AHSAP); });
    for (let k = 0; k < 3; k++) g.box(0.2, 0.03, 0.1, -0.27, 0.05 + k * 0.034, 0.27, '#c9955a');
    return g.build();
  },
  'sanayi-2@1950~2': () => {
    // Buzdolabı fabrikası: üç tonozlu salon, sevkiyata hazır beyaz buzdolapları
    const g = taban(0.92, 0.9);
    g.box(0.84, 0.4, 0.54, 0, 0.05, -0.15, DUVAR);
    for (let k = 0; k < 3; k++) tonoz(g, 0.28, 0.58, -0.28 + k * 0.28, 0.45, -0.15, '#8fb3bd', 0.6);
    for (let k = 1; k < 3; k++) g.panel(0.2, 0.1, -0.28 + k * 0.28, 0.27, 0.126, CAM50, 1); g.panel(0.2, 0.26, -0.28, 0.05, 0.126, '#4a4f57');
    for (let k = 0; k < 4; k++) { const x = -0.06 + k * 0.13; g.box(0.1, 0.2, 0.09, x, 0.05, 0.3, k % 2 ? '#bfe3dc' : '#fbfaf6').panel(0.09, 0.008, x, 0.185, 0.347, '#9aa4ae').box(0.01, 0.05, 0.01, x + 0.03, 0.12, 0.35, '#8a949c'); }
    baca(g, -0.34, 0.45, -0.34, 0.55, 0.045);
    return g.build();
  },
  'sanayi-3@1950~2': () => {
    // Otomobil fabrikası: dev tonozlar, su kulesi, pastel arabalar
    const g = taban(0.98, 0.96);
    g.box(0.7, 0.5, 0.58, -0.12, 0.05, -0.17, DUVAR);
    for (const x of [-0.295, 0.055]) tonoz(g, 0.35, 0.62, x, 0.55, -0.17, '#8a949c', 0.75);
    g.panel(0.26, 0.28, -0.29, 0.05, 0.126, '#4a4f57').panel(0.32, 0.1, 0.05, 0.32, 0.126, CAM50, 1).panel(0.32, 0.1, 0.05, 0.14, 0.126, CAM50, 1);
    for (const [x, z] of [[0.3, -0.34], [0.42, -0.34], [0.3, -0.22], [0.42, -0.22]]) g.box(0.02, 0.8, 0.02, x, 0.05, z, '#5a6670');
    g.cylinder(0.11, 0.2, 0.36, 0.85, -0.28, '#5ab3c4', 12).add(new THREE.ConeGeometry(0.125, 0.09, 12).translate(0.36, 1.095, -0.28), '#8a949c');
    baca(g, -0.4, 0.55, -0.38, 0.62, 0.05); baca(g, -0.12, 0.6, -0.38, 0.57, 0.05);
    ['#e86a8a', '#8fd3c1', '#f5c96a', '#9cc4e8', '#f4efe6'].forEach((c, k) => oto(g, -0.36 + k * 0.18, 0.33, c, true));
    return g.build();
  },
};

export const FABRIKA: Record<string, () => THREE.BufferGeometry> = Object.fromEntries(Object.entries(BICIM).map(([k, f]) => [k, () => urunBoyasiz(f())]));
