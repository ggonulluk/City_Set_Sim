import * as THREE from 'three';
import { GeoBuilder } from './geo';

/** Gar modelleri (SORULAR 239). */
/** `glow` işareti: dik çatı; kar dik yüzde de tutar (mevsimBoya.ts). Işık vermez. */
export const DIK_CATI = 0.04;
const BASE = '#8a8578';
/** Yukarı doğru daralan kutu: dik çatı. */
const dik = (g: GeoBuilder, w: number, h: number, d: number, tx: number, tz: number, x: number, y: number, z: number, c: string) => {
  const b = new THREE.BoxGeometry(w, h, d), p = b.getAttribute('position');
  for (let k = 0; k < p.count; k++) if (p.getY(k) > 0) { p.setX(k, p.getX(k) * tx / w); p.setZ(k, p.getZ(k) * tz / d); }
  b.computeVertexNormals(); g.add(b.translate(x, y + h / 2, z), c, h > d / 2 || h > w / 2 ? DIK_CATI : 0);
};
const yon = (rot: number): [number, number] => [Math.round(Math.sin(rot)), Math.round(Math.cos(rot))];
/** Söveli pencere; kemerli olursa üstünde yarım daire. (x, z) duvar yüzünde, rot dışa bakan yön. */
const pencere = (g: GeoBuilder, x: number, y: number, z: number, rot: number, w: number, h: number, sove: string, cam: string, kemer = false) => {
  const [nx, nz] = yon(rot), lev = (ww: number, hh: number, yy: number, o: number, c: string, gl: number) =>
    g.add(new THREE.PlaneGeometry(ww, hh).rotateY(rot).translate(x + nx * o, yy + hh / 2, z + nz * o), c, gl);
  lev(w + 0.02, h + 0.016, y - 0.008, 0.002, sove, 0); lev(w, h, y, 0.004, cam, 1);
  if (kemer) {
    const yar = (r: number, o: number, c: string, gl: number) => g.add(new THREE.CircleGeometry(r, 5, 0, Math.PI).rotateY(rot).translate(x + nx * o, y + h, z + nz * o), c, gl);
    yar(w / 2 + 0.012, 0.0025, sove, 0); yar(w / 2, 0.0045, cam, 1);
  }
};
/**
 * Haydarpaşa Garı (3 × 2, kıyı). Deniz −z: kuleli cephe, saatli alınlık, basamaklar. Kara +z: U avluda üç ray (ortadaki x = 0,
 * önüne gelen oyun rayıyla aynı hizada) ve iki peron.
 */
export const haydarpasaModel = () => {
  const g = new GeoBuilder().box(2.94, 0.59, 1.94, 0, -0.58, 0, BASE).box(2.92, 0.02, 1.92, 0, 0, 0, '#cfc8b8');
  const TAS = '#d9c99a', ALT = '#c3b382', SILME = '#efe4c4', CATI = '#59626c', KOYU = '#454d56', CAM = '#4f6478', BAKIR = '#6fa08c', ALTIN = '#d8b04a', BEYAZ = '#f4eedd';
  // Rıhtım, korkuluk, babalar ve denize inen basamaklar (deniz −z)
  g.box(2.92, 0.02, 0.14, 0, 0.02, -0.89, '#e6e0d2');
  for (const s of [-1, 1]) { g.box(0.86, 0.012, 0.012, s * 1.02, 0.085, -0.945, BEYAZ); for (let k = 0; k < 7; k++) g.add(new THREE.CylinderGeometry(0.01, 0.01, 0.065, 4, 1, true).translate(s * (0.62 + k * 0.135), 0.062, -0.945), BEYAZ); }
  for (let k = 0; k < 5; k++) g.box(1.0 - k * 0.06, 0.016, 0.21 - k * 0.036, 0, 0.02 + k * 0.016, -0.755 + k * 0.018, k % 2 ? '#e9e3d6' : '#d8d1c2');
  // Gövde: denize bakan ana kanat, solda uzun, sağda kısa kol (U)
  const T = 0.02, H1 = 0.24, H = 0.74;
  const govde = (w: number, d: number, x: number, z: number) => {
    g.box(w + 0.02, H1, d + 0.02, x, T, z, ALT).box(w, H - H1, d, x, T + H1, z, TAS);
    g.box(w + 0.05, 0.022, d + 0.05, x, T + H1, z, SILME).box(w + 0.03, 0.012, d + 0.03, x, T + 0.49, z, SILME);
    g.box(w + 0.05, 0.02, d + 0.05, x, T + H - 0.03, z, SILME).box(w + 0.08, 0.022, d + 0.08, x, T + H - 0.01, z, BEYAZ);
  };
  const CY = T + H + 0.012;
  govde(2.2, 0.44, 0, -0.42); govde(0.44, 1.06, -0.88, 0.3); govde(0.44, 0.56, 0.88, 0.05);
  dik(g, 2.24, 0.3, 0.48, 1.92, 0.12, 0, CY, -0.42, CATI); g.box(1.9, 0.018, 0.02, 0, CY + 0.295, -0.42, KOYU);
  dik(g, 0.48, 0.28, 1.28, 0.12, 0.98, -0.88, CY, 0.21, CATI); g.box(0.02, 0.018, 0.96, -0.88, CY + 0.275, 0.21, KOYU);
  dik(g, 0.48, 0.28, 0.78, 0.12, 0.48, 0.88, CY, -0.04, CATI); g.box(0.02, 0.018, 0.46, 0.88, CY + 0.275, -0.04, KOYU);
  // Kat düzeni: zemin kemerli, asma kat alçak, birinci kat yüksek, ikinci kat ikiz; aralarda yarım sütunlar
  const sira = (x0: number, x1: number, n: number, sabit: number, rot: number, ikiz = true, kemer = true) => {
    const [nx, nz] = yon(rot), ad = (x1 - x0) / n;
    const P = (t: number): [number, number] => nz ? [t, sabit] : [sabit, t];
    for (let k = 0; k < n; k++) {
      const t = x0 + (k + 0.5) * ad, [x, z] = P(t), o = 0.01;
      pencere(g, x + nx * o, 0.05, z + nz * o, rot, 0.07, kemer ? 0.07 : 0.1, SILME, CAM, kemer);
      pencere(g, x + nx * o, 0.187, z + nz * o, rot, 0.06, 0.036, SILME, CAM);
      pencere(g, x, 0.315, z, rot, 0.058, 0.13, BEYAZ, CAM);
      if (ikiz) for (const s of [-1, 1]) { const [a, b] = P(t + s * 0.02); pencere(g, a, 0.565, b, rot, 0.026, 0.1, BEYAZ, CAM); }
      else pencere(g, x, 0.565, z, rot, 0.056, 0.1, BEYAZ, CAM);
      const [px, pz] = P(t + ad / 2);
      if (k < n - 1) g.add(new THREE.PlaneGeometry(0.018, H - H1 - 0.05).rotateY(rot).translate(px + nx * 0.006, T + H1 + 0.25, pz + nz * 0.006), SILME);
    }
  };
  for (const s of [-1, 1]) sira(s > 0 ? 0.3 : -0.92, s > 0 ? 0.92 : -0.3, 5, -0.64, Math.PI);
  sira(-0.64, 0.64, 9, -0.2, 0, false, false);
  sira(-0.36, 0.81, 9, -1.1, -Math.PI / 2, false); sira(-0.17, 0.8, 7, -0.66, Math.PI / 2, false, false);
  sira(-0.36, 0.31, 5, 1.1, Math.PI / 2, false); sira(-0.17, 0.3, 3, 0.66, -Math.PI / 2, false, false);
  sira(-1.07, -0.69, 3, 0.83, 0, false); sira(0.69, 1.07, 3, 0.33, 0, false);
  // Orta bölüm: öne çıkan giriş, üç büyük kemerli vitray, balkon, kıvrımlı alınlık ve saat
  const OZ = -0.66;
  g.box(0.56, H1 + 0.01, 0.1, 0, T, OZ, ALT).box(0.54, H - H1 + 0.02, 0.09, 0, T + H1, OZ, TAS).box(0.6, 0.026, 0.13, 0, T + H1, OZ, SILME).box(0.6, 0.026, 0.13, 0, T + H, OZ, BEYAZ);
  for (const x of [-0.17, 0, 0.17]) {
    pencere(g, x, 0.1, OZ - 0.05, Math.PI, 0.1, 0.09, SILME, '#5d4632', true);
    pencere(g, x, 0.34, OZ - 0.045, Math.PI, 0.1, 0.2, BEYAZ, '#5f8fa8', true);
    for (const [yy, c] of [[0.4, '#e0a33a'], [0.47, '#c4553f'], [0.54, '#5fa07a']] as const) g.add(new THREE.PlaneGeometry(0.1, 0.012).rotateY(Math.PI).translate(x, yy, OZ - 0.0505), c, 1);
    pencere(g, x, 0.67, OZ - 0.045, Math.PI, 0.06, 0.055, BEYAZ, CAM);
  }
  for (const x of [-0.255, -0.085, 0.085, 0.255]) { g.cylinder(0.013, 0.36, x, 0.29, OZ - 0.058, BEYAZ, 8); g.box(0.036, 0.02, 0.036, x, 0.65, OZ - 0.055, SILME); }
  g.box(0.5, 0.016, 0.06, 0, 0.283, OZ - 0.075, BEYAZ).box(0.5, 0.01, 0.01, 0, 0.332, OZ - 0.1, BEYAZ); for (let k = 0; k < 11; k++) g.add(new THREE.CylinderGeometry(0.007, 0.007, 0.036, 4, 1, true).translate(-0.24 + k * 0.048, 0.316, OZ - 0.1), BEYAZ);
  const al = new THREE.Shape(); al.moveTo(-0.27, 0); al.lineTo(-0.27, 0.06); al.quadraticCurveTo(-0.16, 0.08, -0.15, 0.19); al.quadraticCurveTo(-0.1, 0.3, 0, 0.31); al.quadraticCurveTo(0.1, 0.3, 0.15, 0.19); al.quadraticCurveTo(0.16, 0.08, 0.27, 0.06); al.lineTo(0.27, 0);
  const AY = T + H + 0.026, alin = (o: number, d: number, z: number, c: string) => { const e = new THREE.ExtrudeGeometry(al, { depth: d, bevelEnabled: false, curveSegments: 4 }); g.add(e.scale(o, o, 1).translate(0, AY, z), c); };
  alin(1.08, 0.05, OZ - 0.025, BEYAZ); alin(0.94, 0.03, OZ - 0.04, TAS);
  dik(g, 0.5, 0.26, 0.3, 0.06, 0.26, 0, AY, OZ + 0.17, CATI);
  g.add(new THREE.CircleGeometry(0.088, 18).rotateY(Math.PI).translate(0, AY + 0.16, OZ - 0.042), ALTIN); g.add(new THREE.CircleGeometry(0.075, 18).rotateY(Math.PI).translate(0, AY + 0.16, OZ - 0.044), '#fffbea', 1);
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.add(new THREE.PlaneGeometry(0.005, k % 3 ? 0.01 : 0.018).rotateZ(-a).rotateY(Math.PI).translate(-Math.sin(a) * 0.062, AY + 0.16 + Math.cos(a) * 0.062, OZ - 0.0455), KOYU); }
  for (const [a, u, w] of [[-0.9, 0.04, 0.01], [0.9, 0.056, 0.007]] as const) g.add(new THREE.PlaneGeometry(w, u).translate(0, u / 2, 0).rotateZ(-a).rotateY(Math.PI).translate(0, AY + 0.16, OZ - 0.0465), KOYU);
  for (const s of [-1, 1]) g.add(new THREE.SphereGeometry(0.02, 6, 4).translate(s * 0.27, AY + 0.09, OZ), BEYAZ);
  g.cylinder(0.006, 0.2, 0, AY + 0.33, OZ, '#666', 4).box(0.13, 0.075, 0.004, -0.068, AY + 0.45, OZ, '#e30a17');
  for (const s of [-1, 1]) { // ay ve yıldız, bayrağın iki yüzünde
    const rot = s < 0 ? Math.PI : 0, by = AY + 0.487, bz = OZ + s * 0.004;
    g.add(new THREE.RingGeometry(0.012, 0.02, 9, 1, 0.75, 4.8).rotateY(rot).translate(-0.068 - s * 0.018, by, bz), '#ffffff');
    g.add(new THREE.CircleGeometry(0.0095, 3).rotateY(rot).translate(-0.068 + s * 0.012, by, bz), '#ffffff');
  }
  // Deniz köşelerinde yukarı doğru incelen yuvarlak kuleler: bilezikler, pencereler, bakır fener, sivri külah
  for (const s of [-1, 1]) {
    const x = s * 1.08, z = -0.62, kat = (r0: number, r1: number, h: number, y: number, c: string, n = 14) => g.add(new THREE.CylinderGeometry(r1, r0, h, n, 1, r0 === r1 || r1 < r0 && h > 0.03).translate(x, y + h / 2, z), c, c === CATI ? DIK_CATI : 0);
    kat(0.2, 0.185, H1, T, ALT); kat(0.195, 0.195, 0.024, T + H1, SILME); kat(0.175, 0.155, 0.6, T + H1 + 0.02, TAS);
    kat(0.178, 0.178, 0.014, T + 0.49, SILME); kat(0.17, 0.185, 0.03, T + H1 + 0.62, BEYAZ); kat(0.14, 0.135, 0.1, T + H1 + 0.65, TAS); kat(0.15, 0.17, 0.022, T + H1 + 0.75, BEYAZ);
    kat(0.175, 0.095, 0.12, T + H1 + 0.77, CATI); kat(0.095, 0.012, 0.3, T + H1 + 0.89, CATI); kat(0.1, 0.1, 0.012, T + H1 + 0.885, BAKIR);
    g.add(new THREE.SphereGeometry(0.02, 8, 5).translate(x, T + H1 + 1.2, z), ALTIN); g.cylinder(0.004, 0.09, x, T + H1 + 1.21, z, ALTIN, 4);
    for (let k = 0; k < 5; k++) {
      const a = Math.PI + s * (-0.35 + k * -0.55), nx = Math.sin(a), nz = Math.cos(a);
      for (const [y, h, w, r] of [[0.06, 0.1, 0.06, 0.2], [0.315, 0.13, 0.05, 0.178], [0.565, 0.1, 0.045, 0.169], [0.925, 0.055, 0.045, 0.143]] as const)
        for (const [e, o, c, gl] of [[0.018, 0, BEYAZ, 0], [0, 0.002, CAM, 1]] as const) g.add(new THREE.PlaneGeometry(w + e, h + e).rotateY(a).translate(x + nx * (r + o), y + h / 2, z + nz * (r + o)), c, gl);
    }
  }
  // Çatı pencereleri ve bacalar
  const catiPen = (x: number, z: number, rot: number) => {
    const [nx, nz] = yon(rot);
    g.add(new THREE.BoxGeometry(0.07, 0.09, 0.1).rotateY(rot).translate(x, CY + 0.085, z), BEYAZ); g.add(new THREE.PlaneGeometry(0.042, 0.055).rotateY(rot).translate(x + nx * 0.052, CY + 0.09, z + nz * 0.052), CAM, 1);
    g.add(new THREE.ConeGeometry(0.062, 0.05, 4).rotateY(Math.PI / 4).scale(1, 1, 1.25).rotateY(rot).translate(x, CY + 0.153, z), KOYU, DIK_CATI);
  };
  for (const x of [-0.82, -0.6, -0.4, 0.4, 0.6, 0.82]) catiPen(x, -0.585, Math.PI);
  for (const x of [-0.5, -0.17, 0.17, 0.5]) catiPen(x, -0.255, 0);
  for (const z of [-0.1, 0.16, 0.42, 0.68]) { catiPen(-1.045, z, -Math.PI / 2); if (z > 0) catiPen(-0.715, z, Math.PI / 2); }
  for (const z of [-0.1, 0.16]) catiPen(1.045, z, Math.PI / 2);
  for (const [x, z] of [[-0.62, -0.42], [0.62, -0.42], [-0.88, 0.25], [0.88, 0.0]] as const) g.box(0.05, 0.16, 0.05, x, CY + 0.2, z, ALT).box(0.062, 0.016, 0.062, x, CY + 0.36, z, SILME);
  // Avlu: iki peron, raylar, demir ayaklı sundurma, tamponlar, bekleyen vagon
  for (const x of [-0.42, 0, 0.42]) {
    g.box(0.24, 0.012, 1.08, x, 0.02, 0.4, '#8d8577');
    for (let k = 0; k < 12; k++) g.add(new THREE.PlaneGeometry(0.19, 0.035).rotateX(-Math.PI / 2).translate(x, 0.036, -0.08 + k * 0.088), '#6a4f38');
    for (const s of [-1, 1]) g.box(0.012, 0.014, 1.06, x + s * 0.055, 0.037, 0.4, '#b9bec4');
    g.box(0.15, 0.05, 0.03, x, 0.05, -0.12, '#c0392b');
  }
  for (const [x, w] of [[-0.21, 0.17], [0.21, 0.17]] as const) {
    g.box(w, 0.05, 1.02, x, 0.02, 0.38, '#ddd6c6').box(w + 0.004, 0.006, 0.02, x, 0.07, 0.88, '#f2c230');
    for (let k = 0; k < 4; k++) g.cylinder(0.009, 0.22, x, 0.07, -0.05 + k * 0.28, '#3f5a4c', 6);
    dik(g, w + 0.07, 0.05, 1.0, 0.03, 0.98, x, 0.29, 0.38, '#6d8f7f');
  }
  for (const [z, c] of [[0.3, '#8a2f2a'], [0.7, '#8a2f2a']] as const) g.box(0.13, 0.12, 0.36, -0.42, 0.055, z, c).box(0.134, 0.04, 0.33, -0.42, 0.115, z, '#f0e3bd').box(0.12, 0.018, 0.36, -0.42, 0.175, z, '#5a5f66');
  // Ağaçlar, fenerler, kol önünde küçük meydan
  for (const [x, z, s] of [[1.3, -0.3, 0.8], [1.3, 0.1, 0.7], [1.3, 0.55, 0.9], [0.95, 0.7, 0.8], [-1.33, -0.2, 0.7], [-1.33, 0.4, 0.75]] as const) { g.cylinder(0.02 * s, 0.12 * s, x, 0.02, z, '#7a5534', 5); g.add(new THREE.IcosahedronGeometry(0.11 * s, 0).translate(x, 0.21 * s, z), '#5a9a48'); }
  for (const x of [-0.75, 0.75]) { g.cylinder(0.006, 0.17, x, 0.04, -0.87, '#3a4147', 5); g.add(new THREE.SphereGeometry(0.018, 6, 4).translate(x, 0.225, -0.87), '#fff3c4', 1); }
  return g.build();
};

/** Tren garı (3 × 1), her haritada: ön yüz +z, peron −z tarafında (ray oradan geçer). */
export const trenGariModel = () => {
  const g = new GeoBuilder().box(2.94, 0.59, 0.94, 0, -0.58, 0, BASE).box(2.92, 0.02, 0.92, 0, 0, 0, '#cdc7ba');
  const DUVAR = '#f0dfc0', KUSAK = '#b8573f', CATI = '#a8483a', SOVE = '#fff8ea', CAM = '#5a7a96', KOYU = '#454d56';
  for (const s of [-1, 1]) {
    const x = s * 0.72;
    g.box(0.86, 0.32, 0.4, x, 0.02, 0.08, DUVAR).box(0.88, 0.05, 0.42, x, 0.02, 0.08, KUSAK).box(0.9, 0.022, 0.44, x, 0.33, 0.08, SOVE);
    dik(g, 0.94, 0.17, 0.48, 0.68, 0.04, x, 0.35, 0.08, CATI);
    for (let k = 0; k < 4; k++) for (const [z, r] of [[0.28, 0], [-0.12, Math.PI]] as const) pencere(g, x - 0.315 + k * 0.21, 0.11, z, r, 0.09, 0.11, SOVE, CAM, true);
    g.box(0.05, 0.13, 0.05, x + s * 0.18, 0.44, 0.08, KUSAK);
  }
  g.box(0.6, 0.52, 0.5, 0, 0.02, 0.09, DUVAR).box(0.62, 0.05, 0.52, 0, 0.02, 0.09, KUSAK).box(0.64, 0.026, 0.54, 0, 0.53, 0.09, SOVE);
  dik(g, 0.66, 0.2, 0.56, 0.3, 0.2, 0, 0.555, 0.09, CATI);
  for (const [z, r] of [[0.34, 0], [-0.16, Math.PI]] as const) { for (const x of [-0.19, 0, 0.19]) { pencere(g, x, 0.03, z, r, 0.11, 0.14, SOVE, '#6b5440', true); pencere(g, x, 0.31, z, r, 0.1, 0.11, SOVE, CAM, true); } }
  // Saat kulesi
  g.box(0.2, 0.36, 0.2, 0, 0.6, 0.09, DUVAR).box(0.24, 0.024, 0.24, 0, 0.95, 0.09, SOVE); dik(g, 0.25, 0.22, 0.25, 0.01, 0.01, 0, 0.974, 0.09, CATI);
  for (let k = 0; k < 4; k++) { const r = k * Math.PI / 2, [nx, nz] = yon(r), d = (o: number, q: THREE.BufferGeometry, c: string, gl = 0) => g.add(q.rotateY(r).translate(nx * o, 0.85, 0.09 + nz * o), c, gl);
    d(0.101, new THREE.CircleGeometry(0.078, 18), '#d8b04a'); d(0.103, new THREE.CircleGeometry(0.066, 18), '#fffbea', 1);
    d(0.105, new THREE.PlaneGeometry(0.01, 0.04).translate(0, 0.02, 0).rotateZ(0.9), KOYU); d(0.105, new THREE.PlaneGeometry(0.008, 0.054).translate(0, 0.027, 0).rotateZ(-0.9), KOYU); }
  // Peron: sundurma, banklar, sarı çizgi
  g.box(2.8, 0.05, 0.28, 0, 0.02, -0.3, '#ddd6c6').box(2.8, 0.006, 0.025, 0, 0.07, -0.42, '#f2c230');
  for (let k = 0; k < 8; k++) g.cylinder(0.012, 0.24, -1.26 + k * 0.36, 0.07, -0.36, '#3f5a4c', 6);
  dik(g, 2.76, 0.05, 0.32, 2.7, 0.04, 0, 0.31, -0.31, '#6d8f7f');
  for (const x of [-0.9, -0.4, 0.4, 0.9]) g.box(0.16, 0.012, 0.05, x, 0.11, -0.22, '#9a6a3c').box(0.16, 0.05, 0.01, x, 0.122, -0.197, '#9a6a3c');
  for (const x of [-1.3, -0.45, 0.45, 1.3]) { g.cylinder(0.022, 0.1, x, 0.02, 0.38, '#7a5534', 5); g.add(new THREE.IcosahedronGeometry(0.085, 0).translate(x, 0.17, 0.38), '#5a9a48'); }
  return g.build();
};
