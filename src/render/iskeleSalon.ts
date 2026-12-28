import * as THREE from 'three';
import { GeoBuilder } from './geo';

/**
 * İstanbul iskele salonları (SORULAR 271): A çinili taş, B ahşap. Kendi çizimimiz; belirli bir iskelenin kopyası değil,
 * şirket adı ve logosu yok. Yerel +z suya doğru, taban 0,02. Rıhtım, basamaklar ve iskele tahtası ortaktır (vapurView `iskele`).
 * Yolcular salonun yanından dolanır (`VapurSefer.giris`, yanda 0,42 ve 0,36): duvarlar `ISKELE_EN` içinde kalmalı.
 */
export const ISKELE_EN = 0.35;
const DAR = 0.93;
/** `glow` işareti: bayrak bezi; 10 Kasım'da `vapurView` malzemesi yarıya indirir. */
export const ISKELE_BAYRAK = 0.3;
/** Yanları daraltılmış kutu: kırma çatı. */
const kes = (g: GeoBuilder, w: number, h: number, d: number, tw: number, td: number, x: number, y: number, z: number, c: string) => {
  const b = new THREE.BoxGeometry(w, h, d), p = b.getAttribute('position');
  for (let k = 0; k < p.count; k++) if (p.getY(k) > 0) { p.setX(k, p.getX(k) * tw / w); p.setZ(k, p.getZ(k) * td / d); }
  b.computeVertexNormals(); g.add(b.translate(x, y + h / 2, z), c);
};
/** Söveli kemerli açıklık; `gl` 1 ise cam gece yanar. */
const kemer = (g: GeoBuilder, x: number, y: number, z: number, rot: number, w: number, h: number, sove: string, cam: string, sivri: boolean, gl = 1) => {
  const nx = Math.round(Math.sin(rot)), nz = Math.round(Math.cos(rot));
  const ciz = (ww: number, hh: number, o: number, c: string, e: number) => {
    const s = new THREE.Shape(), r = ww / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, hh);
    if (sivri) { s.lineTo(r * 0.72, hh + r * 0.62); s.lineTo(0, hh + r * 1.15); s.lineTo(-r * 0.72, hh + r * 0.62); }
    else for (let k = 1; k < 5; k++) s.lineTo(Math.cos(k * Math.PI / 5) * r, hh + Math.sin(k * Math.PI / 5) * r);
    s.lineTo(-r, hh); s.closePath();
    g.add(new THREE.ShapeGeometry(s).rotateY(rot).translate(x + nx * o, y, z + nz * o), c, e);
  };
  ciz(w + 0.026, h, 0.002, sove, 0); ciz(w, h, 0.005, cam, gl);
};
const bayrak = (g: GeoBuilder, y: number, z: number) => { g.cylinder(0.006, 0.2, 0, y, z, '#e8e8e8', 5); g.add(new THREE.BoxGeometry(0.09, 0.055, 0.005).translate(0.05, y + 0.1675, z), '#d8232a', ISKELE_BAYRAK); };
/** Salonu yanlardan daraltıp ortak iskeleye ekler. */
const salon = (g: GeoBuilder, ciz: (s: GeoBuilder) => unknown): GeoBuilder => { const s = new GeoBuilder(); ciz(s); return g.addBuilt(s.build().scale(DAR, 1, 1)); };
/** A: çinili taş iskele: iki yanda alçak kanat, ortada yüksek salon, sivri kemer, turkuaz çini, geniş saçak. */
export const ciniliIskele = (hepsi: GeoBuilder): GeoBuilder => salon(hepsi, (g) => {
  const TAS = '#efe3c6', SIL = '#fbf6e8', CINI = '#1f8f9c', LAC = '#214f86', SACAK = '#7a5638', KIR = '#b5533c', CAM = '#6fa3bf', z = -0.16;
  // kanatlar
  g.box(0.75, 0.04, 0.5, 0, 0.02, z, '#cdbf9f').box(0.72, 0.26, 0.46, 0, 0.06, z, TAS);
  g.box(0.732, 0.03, 0.472, 0, 0.275, z, CINI).box(0.736, 0.008, 0.476, 0, 0.268, z, SIL);
  g.box(0.86, 0.018, 0.58, 0, 0.32, z, SACAK); kes(g, 0.86, 0.07, 0.58, 0.52, 0.24, 0, 0.338, z, KIR);
  // orta salon
  g.box(0.36, 0.51, 0.54, 0, 0.06, z, TAS).box(0.372, 0.055, 0.552, 0, 0.445, z, CINI).box(0.38, 0.01, 0.56, 0, 0.437, z, SIL).box(0.38, 0.01, 0.56, 0, 0.5, z, SIL);
  g.box(0.48, 0.02, 0.64, 0, 0.57, z, SACAK); kes(g, 0.48, 0.11, 0.64, 0.02, 0.2, 0, 0.59, z, KIR);
  bayrak(g, 0.69, z);
  for (const [f, rot] of [[1, 0], [-1, Math.PI]] as const) {
    const on = z + f * 0.27, yan = z + f * 0.23;
    kemer(g, 0, 0.06, on, rot, 0.13, 0.15, SIL, '#5b4636', true, 0);
    for (const s of [-1, 1]) kemer(g, s * 0.122, 0.09, on, rot, 0.056, 0.12, SIL, CAM, true);
    for (const s of [-1, 0, 1]) kemer(g, s * 0.115, 0.335, on, rot, 0.055, 0.05, SIL, CAM, true);
    for (const s of [-1, 1]) for (const t of [0.227, 0.318]) kemer(g, s * t, 0.1, yan, rot, 0.044, 0.09, SIL, CAM, true);
    for (const s of [-1, 1]) g.box(0.022, 0.17, 0.005, s * 0.272, 0.08, yan, CINI).box(0.013, 0.013, 0.008, s * 0.272, 0.13, yan, '#f4eedd').box(0.013, 0.013, 0.008, s * 0.272, 0.19, yan, '#f4eedd');
    // çini pano: kapının iki omzunda lacivert kareler
    for (const s of [-1, 1]) g.box(0.022, 0.022, 0.006, s * 0.078, 0.272, on, LAC);
    for (let k = -4; k <= 4; k++) g.box(0.014, 0.02, 0.005, k * 0.038, 0.462, z + f * 0.277, k % 2 ? '#f4eedd' : LAC);
    // payandalar
    for (const s of [-1, 1]) g.box(0.012, 0.012, 0.06, s * 0.17, 0.55, z + f * 0.29, SACAK);
  }
  for (const s of [-1, 1]) for (const t of [-0.13, 0, 0.13]) kemer(g, s * 0.36, 0.1, z + t, s * Math.PI / 2, 0.06, 0.09, SIL, CAM, true);
});
/** B: ahşap iskele: beyaz lambri, yeşil doğrama, denize bakan direkli sundurma, oymalı saçak, küçük saatli alınlık. */
export const ahsapIskele = (hepsi: GeoBuilder): GeoBuilder => salon(hepsi, (g) => {
  const AK = '#f7f3e8', CIZ = '#e2dccb', YES = '#2f6f5a', KIR = '#a94c38', CAM = '#7fb0c9', z = -0.2;
  g.box(0.74, 0.008, 0.74, 0, 0.02, -0.05, '#9c7a52').box(0.7, 0.34, 0.4, 0, 0.02, z, AK);
  for (let k = 0; k < 4; k++) g.box(0.706, 0.005, 0.406, 0, 0.1 + k * 0.06, z, CIZ);
  g.box(0.712, 0.03, 0.412, 0, 0.02, z, YES).box(0.712, 0.016, 0.412, 0, 0.345, z, YES);
  // sundurma
  for (const x of [-0.31, -0.17, 0.17, 0.31]) g.box(0.022, 0.28, 0.022, x, 0.02, 0.26, YES);
  g.box(0.78, 0.016, 0.36, 0, 0.3, 0.14, '#7a5638'); kes(g, 0.78, 0.05, 0.36, 0.74, 0.18, 0, 0.316, 0.14, KIR);
  for (let k = -7; k <= 7; k++) g.add(new THREE.CylinderGeometry(0.022, 0.002, 0.03, 3).translate(k * 0.05, 0.287, 0.312), AK);
  for (const s of [-1, 1]) g.box(0.13, 0.012, 0.012, s * 0.24, 0.1, 0.26, AK).box(0.12, 0.03, 0.05, s * 0.25, 0.028, 0.08, '#8a6a46');
  g.box(0.84, 0.018, 0.54, 0, 0.362, z, '#7a5638'); kes(g, 0.84, 0.14, 0.54, 0.46, 0.06, 0, 0.38, z, KIR);
  // alınlık ve saat
  g.box(0.24, 0.12, 0.06, 0, 0.37, 0.05, AK); g.add(new THREE.CylinderGeometry(0.0, 0.17, 0.08, 4).rotateY(Math.PI / 4).scale(1, 1, 0.35).translate(0, 0.53, 0.05), YES);
  g.add(new THREE.CircleGeometry(0.036, 12).translate(0, 0.44, 0.082), '#22384a').add(new THREE.CircleGeometry(0.029, 12).translate(0, 0.44, 0.084), '#fffdf4').box(0.005, 0.022, 0.002, 0, 0.44, 0.086, '#22384a').box(0.017, 0.005, 0.002, 0.007, 0.438, 0.086, '#22384a');
  for (const [f, rot] of [[1, 0], [-1, Math.PI]] as const) {
    const on = z + f * 0.2;
    kemer(g, 0, 0.06, on, rot, 0.13, 0.15, YES, '#5b4636', false, 0);
    for (const x of [-0.265, -0.15, 0.15, 0.265]) kemer(g, x, 0.13, on, rot, 0.07, 0.1, YES, CAM, false);
  }
  for (const s of [-1, 1]) for (const t of [-0.1, 0.1]) kemer(g, s * 0.35, 0.13, z + t, s * Math.PI / 2, 0.075, 0.1, YES, CAM, false);
  bayrak(g, 0.51, z);
});
