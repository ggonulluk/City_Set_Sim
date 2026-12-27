import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { tekneGovde, yuvarlakKutu } from './tekne';
const BEYAZ = '#f7f5ef', CAM = '#2f4d68', SIYAH = '#1f2328', AHSAP = '#8a5a34', KIRMIZI = '#d23a2a', SARI = '#e8b32f', GRI = '#c9c4b8';
/** Baş ve kıç yukarı kalkar (borda kavisi). */
const kavis = (g: THREE.BufferGeometry, taban: number, bas: number, kic: number, L: number) => {
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = p.getZ(i) / (L / 2); if (y > taban) p.setY(i, y + (t > 0 ? bas : kic) * Math.abs(t) ** 3); }
  g.computeVertexNormals(); return g;
};
/**
 * Klasik İstanbul vapuru (SORULAR 245): tek başlı, burnu +z. Siyah borda, kırmızı su kesimi, açık ahşap güverte, sarı baca,
 * kıçta bayrak. Şirket adı ve arması yok. Camların `glow` değeri 1: gece yanar (`vapurView` malzemesi).
 */
export function klasikVapur(): THREE.BufferGeometry {
  const g = new GeoBuilder(), L = 0.92;
  const tek = { bas: 0.26, kic: 0.1 }, kb = 0.035, kk = 0.012;
  const yan = (w: number, h: number, x: number, y: number, z: number, c: string, glow = 0) => { for (const s of [-1, 1]) g.add(new THREE.PlaneGeometry(w, h).rotateY(s * Math.PI / 2).translate(s * x, y, z), c, glow); };
  const on = (w: number, h: number, x: number, y: number, z: number, c: string, yon: 1 | -1, glow = 0) => g.add(new THREE.PlaneGeometry(w, h).rotateY(yon > 0 ? 0 : Math.PI).translate(x, y, yon * z), c, glow);
  // Gövde: kırmızı su kesimi, siyah borda, beyaz küpeşte
  g.add(kavis(tekneGovde(0.25, L - 0.03, 0.046, { ...tek, r: 0.005 }), 9, 0, 0, L).translate(0, -0.03, 0), '#a8322a');
  g.add(kavis(tekneGovde(0.262, L - 0.01, 0.043, { ...tek, r: 0.012 }), 0.03, kb, kk, L).translate(0, 0.01, 0), SIYAH);
  g.add(kavis(tekneGovde(0.27, L, 0.03, { ...tek, r: 0.004 }), -1, kb, kk, L).translate(0, 0.05, 0), BEYAZ);
  // Alt salon: sıra sıra büyük pencereler
  const salonZ = -0.045, salonL = 0.58;
  yuvarlakKutu(g, 0.232, 0.07, salonL, 0, 0.074, salonZ, 0.016, BEYAZ);
  const pn = 9;
  for (let k = 0; k < pn; k++) yan(0.041, 0.033, 0.1168, 0.112, salonZ + ((k - (pn - 1) / 2) * (salonL - 0.07)) / (pn - 1), CAM, 1);
  for (const y of [1, -1] as const) for (const x of [-0.06, 0, 0.06]) on(0.04, 0.034, x, 0.111, salonL / 2 + y * salonZ + 0.0008, x ? CAM : AHSAP, y, x ? 1 : 0);
  // Üst güverte: ahşap zemin, açık yan gezinti yeri, direkler, küpeşte
  const guv = salonL + 0.09;
  g.add(new THREE.BoxGeometry(0.256, 0.01, guv).translate(0, 0.149, salonZ), GRI);
  g.add(new THREE.BoxGeometry(0.246, 0.003, guv - 0.012).translate(0, 0.1555, salonZ), '#a9794c');
  const ustL = salonL - 0.13;
  yuvarlakKutu(g, 0.17, 0.062, ustL, 0, 0.155, salonZ, 0.012, BEYAZ);
  const un = 7;
  for (let k = 0; k < un; k++) yan(0.04, 0.03, 0.0858, 0.191, salonZ + ((k - (un - 1) / 2) * (ustL - 0.06)) / (un - 1), CAM, 1);
  yan(guv, 0.006, 0.1262, 0.186, salonZ, BEYAZ); yan(guv, 0.012, 0.1262, 0.166, salonZ, BEYAZ);
  g.add(new THREE.BoxGeometry(0.003, 0.004, guv).translate(0.1255, 0.187, salonZ), BEYAZ).add(new THREE.BoxGeometry(0.003, 0.004, guv).translate(-0.1255, 0.187, salonZ), BEYAZ);
  for (const s of [-1, 1]) { g.add(new THREE.BoxGeometry(0.25, 0.004, 0.003).translate(0, 0.187, salonZ + s * guv / 2), BEYAZ); for (let k = 0; k < 6; k++) g.add(new THREE.BoxGeometry(0.004, 0.066, 0.004).translate(s * 0.1235, 0.187, salonZ + (k - 2.5) * (guv - 0.02) / 5), BEYAZ); }
  // Ahşap banklar: yan gezinti yeri, baş ve kıç açık güverte
  for (const s of [-1, 1]) for (const z of [-0.14, 0, 0.14]) g.add(new THREE.BoxGeometry(0.014, 0.012, 0.09).translate(s * 0.097, 0.162, salonZ + z), AHSAP);
  for (const s of [-1, 1]) g.add(new THREE.BoxGeometry(0.15, 0.012, 0.016).translate(0, 0.162, salonZ + s * (guv / 2 - 0.035)), AHSAP);
  // Gölgelik çatı
  yuvarlakKutu(g, 0.262, 0.01, guv - 0.02, 0, 0.219, salonZ, 0.004, BEYAZ);
  // Kaptan köşkü
  {
    const z = salonZ + ustL / 2 - 0.03;
    yuvarlakKutu(g, 0.11, 0.05, 0.075, 0, 0.228, z, 0.01, BEYAZ);
    for (const x of [-0.034, 0, 0.034]) g.add(new THREE.PlaneGeometry(0.029, 0.022).translate(x, 0.258, z + 0.0382), CAM, 1);
    yan(0.045, 0.022, 0.0558, 0.258, z, CAM, 1);
    yuvarlakKutu(g, 0.13, 0.008, 0.095, 0, 0.277, z, 0.003, GRI);
  }
  // Baca: sarı, siyah başlık, geriye yatık
  const bz = -0.06, yat = -0.16;
  const baca = (r0: number, r1: number, h: number, y: number, c: string) => g.add(new THREE.CylinderGeometry(r0, r1, h, 14).scale(0.85, 1, 1.35).translate(0, y, 0).rotateX(yat).translate(0, 0.226, bz), c);
  baca(0.031, 0.035, 0.09, 0.045, SARI); baca(0.0315, 0.0315, 0.028, 0.104, SIYAH); baca(0.034, 0.034, 0.006, 0.119, SIYAH);
  // Filikalar (matafora üstünde) ve can simitleri
  for (const s of [-1, 1]) for (const z of [-0.17, 0.05]) {
    g.add(tekneGovde(0.03, 0.085, 0.018, { bas: 0.025, kic: 0.025, ikiBas: true, r: 0.004 }).translate(s * 0.102, 0.24, z), '#ef7d2a');
    g.add(new THREE.BoxGeometry(0.022, 0.003, 0.06).translate(s * 0.102, 0.2585, z), BEYAZ);
    for (const d of [-0.028, 0.028]) g.add(new THREE.BoxGeometry(0.03, 0.012, 0.004).translate(s * 0.1, 0.234, z + d), GRI);
  }
  for (const z of [-0.2, 0.16]) for (const s of [-1, 1]) { const f = (r: number, x: number, c: string) => g.add(new THREE.CircleGeometry(r, 10).rotateY(s * Math.PI / 2).translate(s * x, 0.17, salonZ + z), c); f(0.013, 0.1268, KIRMIZI); f(0.006, 0.1274, BEYAZ); }
  // Lastik usturmaçalar
  for (const z of [-0.2, -0.07, 0.07, 0.2]) for (const s of [-1, 1]) g.add(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 8).rotateZ(Math.PI / 2).translate(s * 0.134, 0.045, z), '#14161a');
  // Direk, radar, kıçta bayrak
  const dz = salonZ + 0.1;
  g.add(new THREE.CylinderGeometry(0.003, 0.004, 0.13, 5).translate(0, 0.29, dz), GRI); g.add(new THREE.BoxGeometry(0.06, 0.004, 0.004).translate(0, 0.33, dz), GRI);
  const kz = -L / 2 + 0.045;
  g.add(new THREE.CylinderGeometry(0.0025, 0.0025, 0.12, 5).translate(0, 0.14, kz), '#d9d4c8');
  for (const s of [-1, 1]) { const f = (o: THREE.BufferGeometry, x: number, c: string) => g.add(o.rotateY(s * Math.PI / 2).translate(s * x, 0.175, kz - 0.036), c);
    f(new THREE.PlaneGeometry(0.07, 0.046), 0.0006, KIRMIZI); g.add(new THREE.CircleGeometry(0.0125, 10).rotateY(s * Math.PI / 2).translate(s * 0.0012, 0.175, kz - 0.03), '#fff'); g.add(new THREE.CircleGeometry(0.01, 10).rotateY(s * Math.PI / 2).translate(s * 0.0018, 0.175, kz - 0.034), KIRMIZI); g.add(new THREE.CircleGeometry(0.0055, 5).rotateY(s * Math.PI / 2).translate(s * 0.0024, 0.175, kz - 0.044), '#fff'); }
  const geo = g.build();
  geo.scale(0.93, 0.93, 0.93); // boyu eski vapur kadar: iskeleye aynı yerden yanaşır
  return geo;
}
