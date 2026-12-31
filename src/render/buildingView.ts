import { FABRIKA } from './fabrika';
import { harfH, kalpGeo } from './isaret';
import { BINA_MEVSIM, mevsimEkle } from './mevsimBoya';
import * as THREE from 'three';
import { KAMU_MODEL, itfaiye as itfaiyeYakin, polis as polisYakin, belediye as belediyeYakin } from './kamuModel';
import type { Highlight } from './highlight';
import { cornerHeight, Tile, tileAt } from '../sim/terrain';
import type { Building, World } from '../sim/world';
import { BINALAR, type Cag } from '../data/binalar';
import { hash2 } from '../sim/rng';
import { gfx } from './quality';
import { CATI_DEGIL, DUKKAN, dukkanYap } from './dukkan';
import { stadyumModel } from './stadyum';
import { haydarpasaModel, trenGariModel } from './gar';
import { anitkabirModel, ankaraKalesiModel, birinciMeclisModel } from './ankara';
import { asansorModel, izmirSaatModel, kadifekaleModel } from './izmir';
import { BAYRAK, GeoBuilder } from './geo';
import { kanat } from './tekne';
import { BAHCE_MEVSIM, bahceHali } from '../data/mevsim';
import { PAZAR_MODEL, bahce as bahceYakin, bahceUzak, pazar as pazarYakin, pazarKapali, pazarUzak } from './pazarModel';
import { ESNAF_MODEL, balikci as balikciYakin, balikciUzak, benzinci as benzinciYakin, benzinciUzak, firin as firinYakin, firinUzak } from './esnafModel';
import { LISE_MODEL, lise as liseYakin, liseUzak, market as marketYakin, marketUzak } from './liseModel';
import { OKUL_MODEL, hastane as hastaneYakin, hastaneUzak, okul as okulYakin, okulUzak } from './okulModel';
import { PARK_MODEL, park as parkYakin } from './parkModel';
import { KOY_MODEL, cami as camiYakin, ciftlik as ciftlikYakin, suru, tarla as tarlaYakin } from './koyModel';
import { CEVRE_PENCERE, cevrePencere } from './cevrePencere';
import { Suzgec } from './gorus';
import { ARSA_YAPI } from '../data/arsa';
import { duvarRengi, PALET_1900, PALET_1950, PALET_GUNUMUZ } from './duvarRenk';
import { BINA_RENK } from '../data/binaKart';
import { HIZMETLER, KAPSAM_BILGI, type Kapsam } from '../data/hizmetler';

/*
 * Bina modelleri: şimdilik kodla üretilen low-poly modeller.
 * Ön yüz yerel +z yönüne bakar; bina yola dönük döndürülür.
 * Temel (gri kaide) aşağı uzanır, böylece eğimli arazide havada kalmaz.
 */
const WALL = '#ffffff'; // duvarlar beyaz: örnek rengiyle (instance color) boyanır
const GLASS = '#5d87a8';
const DARK = '#3d3a36';
const BASE = '#9a968d';

function windowsRow(g: GeoBuilder, y: number, w: number, d: number, n: number, color = GLASS) {
  const gap = w / n;
  for (let k = 0; k < n; k++) g.panel(gap * 0.5, 0.12, -w / 2 + gap * (k + 0.5), y, d / 2 + 0.006, color, 1);
}

/** Beşik çatı: mahya x yönünde, (x, z) taban merkezi, y taban yüksekliği. */
function gable(g: GeoBuilder, w: number, h: number, d: number, x: number, y: number, z: number, color: THREE.ColorRepresentation): GeoBuilder {
  const L = x - w / 2, R = x + w / 2, F = z + d / 2, B = z - d / 2, T = y + h;
  const v = [
    L, y, F, R, y, F, R, T, z, L, y, F, R, T, z, L, T, z, // ön yamaç
    R, y, B, L, y, B, L, T, z, R, y, B, L, T, z, R, T, z, // arka yamaç
    L, y, B, L, y, F, L, T, z, R, y, F, R, y, B, R, T, z, // alınlıklar
  ];
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  geo.computeVertexNormals();
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((v.length / 3) * 2), 2));
  return g.add(geo, color);
}

/**
 * Ev tipleri (Not 51): `<model>~<n>` aynı seviyenin başka bir görünümü. Bina karesinden seçilir
 * (yalnızca görüntü; kayıt ve oyun değişmez). Tanımı olmayan tip ana modele düşer.
 */
export const TIP_SAYISI = 4;

/**
 * Not 105: `~4`..`~7` ek biçimler (günümüz konutu ve fabrikası). Yarısı eski biçiminde kalır: n yerine n + TIP_SAYISI.
 * Böylece kayıtlı şehirlerde evlerin yalnızca yarısı değişir, öbür bölge ve çağlar aynı kalır.
 */
export function tipSec(i: number, j: number, var_: (n: number) => boolean): number {
  const n = Math.floor(hash2(i, j, 51) * TIP_SAYISI), ek = n + TIP_SAYISI;
  if (hash2(i, j, 1054) < 0.5 && var_(ek)) return ek;
  return n > 0 && var_(n) ? n : 0;
}

/** Yüzü sokağa bakan beşik çatı (mahya z yönünde): alınlık duvar renginde, çatı saçaklı. */
function onCati(g: GeoBuilder, w: number, h: number, d: number, x: number, y: number, z: number, color: string): GeoBuilder {
  const F = z + d / 2, B = z - d / 2, T = y + h, e = 0.05, L = x - w / 2, R = x + w / 2;
  const ek = (v: number[], c: string) => {
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    geo.computeVertexNormals();
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((v.length / 3) * 2), 2));
    g.add(geo, c);
  };
  ek([L, y, F, R, y, F, x, T, F, R, y, B, L, y, B, x, T, B], WALL);
  const dy = (e * h) / (w / 2), t = 0.03, l = L - e, r = R + e, a = y - dy, f = F + 0.04, b = B - 0.04, U = T + t;
  ek([
    r, a, f, r, a, b, x, U, b, r, a, f, x, U, b, x, U, f, // sağ yamaç
    l, a, b, l, a, f, x, U, f, l, a, b, x, U, f, x, U, b, // sol yamaç
    r, a, f, x, U, f, x, T - t, f, l, a, f, x, T - t, f, x, U, f, // ön saçak kalınlığı
    r, a, b, x, T - t, b, x, U, b, l, a, b, x, U, b, x, T - t, b, // arka saçak kalınlığı
  ], color);
  return g;
}

/** Aralıklı pencere sırası, istenen yerde: x merkezi, n pencere, toplam w genişlik, z yüzey. */
function pencereler(g: GeoBuilder, x: number, y: number, z: number, w: number, n: number, pw = 0.1, ph = 0.12): void {
  for (let k = 0; k < n; k++) g.panel(pw, ph, x - w / 2 + (w / n) * (k + 0.5), y, z + 0.006, GLASS, 1);
}

export const TIPLER: Record<string, () => THREE.BufferGeometry> = {
  // ---------- 1. seviye: küçük evler ----------
  'konut-1~1': () => {
    // Beşik çatılı, verandalı ev
    const g = new GeoBuilder().box(0.7, 0.6, 0.6, 0, -0.55, 0, BASE);
    g.box(0.6, 0.34, 0.42, 0, 0.05, -0.06, WALL);
    gable(g, 0.7, 0.26, 0.54, 0, 0.39, -0.06, '#c4553b');
    g.box(0.6, 0.03, 0.14, 0, 0.05, 0.22, '#b58a5c').box(0.62, 0.03, 0.16, 0, 0.3, 0.22, '#d9d2c4');
    g.box(0.03, 0.25, 0.03, -0.27, 0.05, 0.28, '#f4efe6').box(0.03, 0.25, 0.03, 0.27, 0.05, 0.28, '#f4efe6');
    g.panel(0.12, 0.2, 0, 0.05, 0.151, DARK).panel(0.12, 0.1, -0.18, 0.15, 0.151, GLASS, 1).panel(0.12, 0.1, 0.18, 0.15, 0.151, GLASS, 1);
    return g.build();
  },
  'konut-1~2': () => {
    // L biçimli ev: ana ev + yan kanat
    const g = new GeoBuilder().box(0.7, 0.6, 0.66, 0, -0.55, 0, BASE);
    g.box(0.36, 0.36, 0.56, -0.14, 0.05, -0.02, WALL).roof(0.44, 0.28, 0.64, -0.14, 0.41, -0.02, '#c4553b');
    g.box(0.3, 0.28, 0.3, 0.17, 0.05, 0.11, WALL).roof(0.38, 0.22, 0.38, 0.17, 0.33, 0.11, '#c4553b');
    g.panel(0.11, 0.19, 0.17, 0.05, 0.261, DARK).panel(0.12, 0.1, -0.14, 0.17, 0.261, GLASS, 1);
    return g.box(0.16, 0.02, 0.1, 0.17, 0.05, 0.32, '#d9d2c4').build();
  },
  'konut-1~3': () => {
    // Düz çatılı modern ev: geniş cam, çatı saçağı, saksı
    const g = new GeoBuilder().box(0.7, 0.6, 0.6, 0, -0.55, 0, BASE);
    g.box(0.58, 0.36, 0.48, 0, 0.05, -0.02, WALL).box(0.66, 0.04, 0.56, 0, 0.41, -0.02, '#e8e4dc');
    g.box(0.26, 0.2, 0.3, 0.12, 0.45, -0.08, WALL).box(0.3, 0.03, 0.34, 0.12, 0.65, -0.08, '#e8e4dc');
    g.panel(0.3, 0.22, -0.1, 0.1, 0.221, GLASS, 1).panel(0.1, 0.2, 0.19, 0.05, 0.221, '#8a6a4a');
    return g.box(0.08, 0.06, 0.08, -0.26, 0.05, 0.26, '#b0603c').box(0.07, 0.07, 0.07, -0.26, 0.11, 0.26, '#5aa83f').build();
  },
  // ---------- 2. seviye: iki katlı evler ----------
  'konut-2~1': () => {
    // Beşik çatılı, balkonlu iki katlı ev
    const g = new GeoBuilder().box(0.7, 0.6, 0.62, 0, -0.55, 0, BASE);
    g.box(0.6, 0.62, 0.5, 0, 0.05, -0.03, WALL);
    gable(g, 0.7, 0.3, 0.6, 0, 0.67, -0.03, '#9c4a3c');
    g.box(0.36, 0.03, 0.12, 0, 0.36, 0.27, '#d9d2c4').box(0.36, 0.1, 0.01, 0, 0.39, 0.33, '#f4efe6');
    g.panel(0.12, 0.22, 0, 0.05, 0.221, DARK);
    windowsRow(g, 0.18, 0.6, 0.44, 2);
    windowsRow(g, 0.43, 0.6, 0.5, 3);
    return g.build();
  },
  'konut-2~2': () => {
    // İkiz sıra ev: iki kapı, iki çatı, renk farkı çatıda
    const g = new GeoBuilder().box(0.76, 0.6, 0.6, 0, -0.55, 0, BASE);
    g.box(0.34, 0.58, 0.5, -0.17, 0.05, 0, WALL).box(0.34, 0.5, 0.5, 0.17, 0.05, 0, WALL);
    gable(g, 0.38, 0.24, 0.56, -0.17, 0.63, 0, '#c4553b');
    gable(g, 0.38, 0.24, 0.56, 0.17, 0.55, 0, '#5e6b78');
    g.panel(0.1, 0.2, -0.24, 0.05, 0.251, DARK).panel(0.1, 0.2, 0.1, 0.05, 0.251, DARK);
    g.panel(0.1, 0.1, -0.1, 0.15, 0.251, GLASS, 1).panel(0.1, 0.1, 0.24, 0.15, 0.251, GLASS, 1);
    g.panel(0.12, 0.1, -0.17, 0.4, 0.251, GLASS, 1).panel(0.12, 0.1, 0.17, 0.34, 0.251, GLASS, 1);
    return g.build();
  },
  'konut-2~3': () => {
    // Düz çatılı küçük apartman: üç kat, balkon şeritleri
    const g = new GeoBuilder().box(0.72, 0.6, 0.64, 0, -0.55, 0, BASE);
    g.box(0.62, 0.8, 0.54, 0, 0.05, 0, WALL).box(0.66, 0.04, 0.58, 0, 0.85, 0, '#d8d2c6');
    for (let f = 0; f < 3; f++) {
      windowsRow(g, 0.12 + f * 0.25, 0.62, 0.54, 3);
      if (f > 0) g.box(0.5, 0.025, 0.07, 0, 0.08 + f * 0.25, 0.3, '#e8e4dc');
    }
    return g.panel(0.14, 0.2, 0, 0.05, 0.271, DARK).box(0.16, 0.1, 0.16, -0.16, 0.89, -0.1, '#b9b3a6').build();
  },
  // ---------- 3. seviye: yüksek konutlar ----------
  'konut-3~1': () => {
    // Basamaklı kule: geniş alt, dar üst, çatı bahçesi
    const g = new GeoBuilder().box(0.86, 0.6, 0.86, 0, -0.55, 0, BASE);
    g.box(0.8, 0.8, 0.8, 0, 0.05, 0, WALL).box(0.84, 0.04, 0.84, 0, 0.85, 0, '#d8d2c6');
    g.box(0.56, 0.8, 0.56, 0, 0.89, 0, WALL).box(0.6, 0.04, 0.6, 0, 1.69, 0, '#d8d2c6');
    g.box(0.7, 0.02, 0.1, 0, 0.89, 0.34, '#7cbf5a');
    for (let f = 0; f < 3; f++) windowsRow(g, 0.15 + f * 0.24, 0.8, 0.8, 4);
    for (let f = 0; f < 3; f++) windowsRow(g, 0.98 + f * 0.24, 0.56, 0.56, 3);
    return g.panel(0.2, 0.22, 0, 0.05, 0.401, DARK).build();
  },
  'konut-3~2': () => {
    // Geniş blok: alçak ve enli, balkon şeritli, iki giriş
    const g = new GeoBuilder().box(0.9, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.86, 1.08, 0.66, 0, 0.05, 0, WALL).box(0.9, 0.05, 0.7, 0, 1.13, 0, '#d8d2c6');
    for (let f = 0; f < 4; f++) {
      windowsRow(g, 0.16 + f * 0.24, 0.86, 0.66, 5);
      if (f > 0) g.box(0.8, 0.025, 0.07, 0, 0.12 + f * 0.24, 0.365, '#e8e4dc');
    }
    g.panel(0.14, 0.2, -0.22, 0.05, 0.331, DARK).panel(0.14, 0.2, 0.22, 0.05, 0.331, DARK);
    return g.box(0.2, 0.12, 0.2, 0.25, 1.18, -0.12, '#b9b3a6').build();
  },
  'konut-3~3': () => {
    // Yuvarlak kule: cam kuşaklı silindir
    const g = new GeoBuilder().box(0.86, 0.6, 0.86, 0, -0.55, 0, BASE);
    g.cylinder(0.38, 1.6, 0, 0.05, 0, WALL, 12);
    for (let f = 0; f < 6; f++) g.add(new THREE.CylinderGeometry(0.385, 0.385, 0.1, 12, 1, true).translate(0, 0.25 + f * 0.24, 0), GLASS, 1);
    g.cylinder(0.41, 0.05, 0, 1.65, 0, '#d8d2c6', 12).cylinder(0.12, 0.14, 0, 1.7, 0, '#b9b3a6', 8);
    return g.box(0.22, 0.24, 0.1, 0, 0.05, 0.38, '#d8d2c6').panel(0.14, 0.2, 0, 0.05, 0.431, DARK).build();
  },
  // ---------- Günümüz konutu, ek biçimler (Not 105, 2. adım) ----------
  'konut-1~4': () => {
    // Yüzü sokağa bakan sivri çatılı ev, bacalı
    const g = new GeoBuilder().box(0.6, 0.6, 0.7, 0, -0.55, 0, BASE);
    g.box(0.46, 0.3, 0.56, 0, 0.05, -0.02, WALL);
    onCati(g, 0.46, 0.36, 0.56, 0, 0.35, -0.02, '#c4553b');
    g.panel(0.11, 0.2, -0.1, 0.05, 0.266, DARK); pencereler(g, 0.11, 0.14, 0.26, 0.12, 1); pencereler(g, 0, 0.42, 0.26, 0.1, 1);
    return g.box(0.07, 0.2, 0.07, 0.13, 0.52, -0.16, '#8c4a3a').box(0.16, 0.02, 0.08, -0.1, 0.05, 0.31, '#d9d2c4').build();
  },
  'konut-1~5': () => {
    // Garajlı ev: kırma çatılı gövde, yanda düz çatılı garaj
    const g = new GeoBuilder().box(0.84, 0.6, 0.62, 0, -0.55, 0, BASE);
    g.box(0.48, 0.36, 0.48, -0.15, 0.05, -0.02, WALL).roof(0.58, 0.24, 0.58, -0.15, 0.41, -0.02, '#c4553b');
    g.box(0.28, 0.25, 0.42, 0.23, 0.05, -0.05, WALL).box(0.31, 0.03, 0.46, 0.23, 0.3, -0.05, '#e8e4dc');
    g.panel(0.2, 0.17, 0.23, 0.05, 0.166, '#c9ccd0').panel(0.2, 0.012, 0.23, 0.1, 0.168, '#9da2a8').panel(0.2, 0.012, 0.23, 0.155, 0.168, '#9da2a8');
    g.panel(0.1, 0.2, -0.05, 0.05, 0.226, DARK); pencereler(g, -0.25, 0.15, 0.22, 0.2, 1, 0.14);
    return g.box(0.22, 0.012, 0.14, 0.23, 0.05, 0.235, '#c7c2b8').build();
  },
  'konut-1~6': () => {
    // Bahçeli alçak ev: geniş saçaklı çatı, çit ve çalılar
    const g = new GeoBuilder().box(0.84, 0.6, 0.76, 0, -0.55, 0, BASE).box(0.84, 0.012, 0.76, 0, 0.05, 0, '#8fcf6a');
    g.box(0.66, 0.27, 0.38, 0, 0.05, -0.14, WALL).roof(0.82, 0.2, 0.54, 0, 0.32, -0.14, '#c4553b');
    g.panel(0.1, 0.19, 0, 0.05, 0.056, DARK); pencereler(g, -0.2, 0.14, 0.05, 0.16, 1, 0.14, 0.1); pencereler(g, 0.2, 0.14, 0.05, 0.16, 1, 0.14, 0.1);
    g.box(0.1, 0.014, 0.3, 0, 0.052, 0.21, '#d9d2c4');
    for (const x of [-0.23, 0.23]) g.box(0.34, 0.06, 0.02, x, 0.06, 0.35, '#f4efe6').box(0.12, 0.09, 0.09, x * 1.3, 0.05, 0.13, '#5aa83f');
    return g.build();
  },
  'konut-1~7': () => {
    // Çatı katlı ev: beşik çatı, çatıda pencere çıkması
    const g = new GeoBuilder().box(0.72, 0.6, 0.62, 0, -0.55, 0, BASE);
    g.box(0.6, 0.32, 0.48, 0, 0.05, -0.02, WALL);
    gable(g, 0.68, 0.34, 0.6, 0, 0.37, -0.02, '#c4553b');
    g.box(0.18, 0.18, 0.2, 0.12, 0.42, 0.11, WALL).box(0.22, 0.025, 0.24, 0.12, 0.6, 0.11, '#d9d2c4');
    pencereler(g, 0.12, 0.46, 0.21, 0.12, 1, 0.1, 0.09);
    g.panel(0.11, 0.2, -0.16, 0.05, 0.226, DARK); pencereler(g, 0.12, 0.15, 0.22, 0.3, 2);
    return g.box(0.07, 0.18, 0.07, -0.2, 0.58, -0.08, '#8c4a3a').box(0.18, 0.02, 0.08, -0.16, 0.05, 0.27, '#d9d2c4').build();
  },
  'konut-2~4': () => {
    // Yüzü sokağa bakan iki katlı ev, giriş saçağı
    const g = new GeoBuilder().box(0.7, 0.6, 0.72, 0, -0.55, 0, BASE);
    g.box(0.54, 0.56, 0.58, 0, 0.05, -0.03, WALL);
    onCati(g, 0.54, 0.32, 0.58, 0, 0.61, -0.03, '#9c4a3c');
    g.panel(0.12, 0.21, 0.13, 0.05, 0.266, DARK).box(0.2, 0.025, 0.1, 0.13, 0.28, 0.3, '#d9d2c4');
    pencereler(g, -0.12, 0.14, 0.26, 0.22, 1, 0.16); pencereler(g, 0, 0.4, 0.26, 0.5, 3); pencereler(g, 0, 0.68, 0.26, 0.1, 1);
    return g.box(0.08, 0.22, 0.08, -0.15, 0.74, -0.18, '#8c4a3a').build();
  },
  'konut-2~5': () => {
    // Teraslı villa: üst kat yana kaymış, teras korkuluğu
    const g = new GeoBuilder().box(0.86, 0.6, 0.7, 0, -0.55, 0, BASE);
    g.box(0.78, 0.31, 0.54, 0, 0.05, -0.03, WALL).box(0.82, 0.03, 0.6, 0, 0.36, -0.03, '#e8e4dc');
    g.box(0.44, 0.3, 0.5, -0.16, 0.39, -0.03, WALL).box(0.52, 0.035, 0.6, -0.16, 0.69, -0.02, '#e8e4dc');
    g.box(0.33, 0.07, 0.012, 0.235, 0.39, 0.255, '#bcd6e2').box(0.012, 0.07, 0.54, 0.395, 0.39, -0.015, '#bcd6e2');
    g.panel(0.26, 0.2, -0.2, 0.09, 0.246, GLASS, 1).panel(0.12, 0.21, 0.06, 0.05, 0.246, '#8a6a4a'); pencereler(g, 0.26, 0.16, 0.24, 0.18, 1, 0.16);
    pencereler(g, -0.16, 0.45, 0.22, 0.42, 2, 0.15, 0.15);
    return g.box(0.08, 0.07, 0.08, 0.3, 0.39, -0.2, '#b0603c').box(0.12, 0.1, 0.12, 0.3, 0.46, -0.2, '#5aa83f').build();
  },
  'konut-2~6': () => {
    // Cumbalı ev: üst katta çıkma, kırma çatı
    const g = new GeoBuilder().box(0.74, 0.6, 0.66, 0, -0.55, 0, BASE);
    g.box(0.62, 0.64, 0.48, 0, 0.05, -0.06, WALL).roof(0.76, 0.26, 0.62, 0, 0.69, -0.06, '#9c4a3c');
    g.box(0.28, 0.27, 0.13, 0, 0.36, 0.235, WALL).box(0.32, 0.03, 0.17, 0, 0.63, 0.235, '#9c4a3c').box(0.3, 0.025, 0.14, 0, 0.335, 0.235, '#d9d2c4');
    pencereler(g, 0, 0.43, 0.3, 0.26, 2, 0.09, 0.13);
    g.panel(0.13, 0.22, 0, 0.05, 0.186, DARK);
    for (const x of [-0.22, 0.22]) { pencereler(g, x, 0.15, 0.18, 0.12, 1); pencereler(g, x, 0.43, 0.18, 0.12, 1); }
    return g.build();
  },
  'konut-2~7': () => {
    // Köşe kuleli ev: beşik çatı, yanda sivri külahlı yuvarlak kule
    const g = new GeoBuilder().box(0.8, 0.6, 0.7, 0, -0.55, 0, BASE);
    g.box(0.56, 0.56, 0.46, 0.08, 0.05, -0.07, WALL);
    gable(g, 0.62, 0.26, 0.56, 0.08, 0.61, -0.07, '#9c4a3c');
    g.cylinder(0.15, 0.7, -0.22, 0.05, 0.12, WALL, 10).add(new THREE.ConeGeometry(0.2, 0.26, 10).translate(-0.22, 0.88, 0.12), '#9c4a3c');
    pencereler(g, -0.22, 0.18, 0.268, 0.1, 1, 0.08); pencereler(g, -0.22, 0.5, 0.268, 0.1, 1, 0.08);
    g.panel(0.12, 0.21, 0.06, 0.05, 0.166, DARK); pencereler(g, 0.25, 0.16, 0.16, 0.14, 1); pencereler(g, 0.15, 0.4, 0.16, 0.36, 2);
    return g.build();
  },
  'konut-3~4': () => {
    // İkiz kule: ortak giriş katı, farklı boyda iki dar kule
    const g = new GeoBuilder().box(0.9, 0.6, 0.76, 0, -0.55, 0, BASE);
    g.box(0.86, 0.3, 0.7, 0, 0.05, 0, WALL).box(0.88, 0.03, 0.72, 0, 0.35, 0, '#d8d2c6');
    for (const [x, h, n] of [[-0.22, 1.3, 5], [0.22, 0.98, 4]]) {
      g.box(0.36, h, 0.54, x, 0.38, -0.05, WALL).box(0.4, 0.04, 0.58, x, 0.38 + h, -0.05, '#d8d2c6').box(0.14, 0.1, 0.14, x, 0.42 + h, -0.1, '#b9b3a6');
      for (let f = 0; f < n; f++) pencereler(g, x, 0.48 + f * 0.24, 0.22, 0.34, 2, 0.11);
    }
    for (const x of [-0.27, 0.27]) pencereler(g, x, 0.13, 0.35, 0.28, 2);
    return g.panel(0.18, 0.22, 0, 0.05, 0.356, DARK).box(0.26, 0.03, 0.1, 0, 0.29, 0.4, '#e8e4dc').build();
  },
  'konut-3~5': () => {
    // Avlulu L blok: önde yeşil avlu
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.55, 0, BASE).box(0.5, 0.012, 0.5, 0.18, 0.05, 0.18, '#8fcf6a');
    g.box(0.86, 1.2, 0.36, 0, 0.05, -0.25, WALL).box(0.9, 0.04, 0.4, 0, 1.25, -0.25, '#d8d2c6');
    g.box(0.32, 0.94, 0.5, -0.27, 0.05, 0.18, WALL).box(0.36, 0.04, 0.52, -0.27, 0.99, 0.18, '#d8d2c6');
    for (let f = 0; f < 5; f++) pencereler(g, 0.16, 0.15 + f * 0.22, -0.07, 0.52, 3, 0.11, 0.11);
    for (let f = 0; f < 4; f++) pencereler(g, -0.27, 0.15 + f * 0.22, 0.43, 0.3, 2, 0.1, 0.11);
    g.box(0.05, 0.12, 0.05, 0.28, 0.05, 0.24, '#7a5a3a').box(0.2, 0.18, 0.2, 0.28, 0.17, 0.24, '#5aa83f');
    return g.box(0.2, 0.12, 0.18, 0.2, 1.29, -0.27, '#b9b3a6').build();
  },
  'konut-3~6': () => {
    // Merdiven gibi alçalan teras evler: her basamakta bahçe
    const g = new GeoBuilder().box(0.9, 0.6, 0.8, 0, -0.55, 0, BASE);
    [[-0.28, 1.36, 5], [0, 0.94, 3], [0.28, 0.52, 2]].forEach(([x, h, n], k) => {
      g.box(0.28, h, 0.72, x, 0.05, 0, WALL).box(0.29, 0.035, 0.76, x, 0.05 + h, 0, k ? '#7cbf5a' : '#d8d2c6');
      for (let f = 0; f < n; f++) pencereler(g, x, 0.17 + f * 0.25, 0.36, 0.26, 2, 0.09);
      if (k) g.box(0.24, 0.07, 0.05, x, 0.085 + h, 0.3, '#4f9a3a').box(0.12, 0.13, 0.12, x, 0.085 + h, -0.18, '#5aa83f');
    });
    return g.box(0.14, 0.1, 0.2, -0.28, 1.445, -0.1, '#b9b3a6').build();
  },
  'konut-3~7': () => {
    // Balkonlu ince kule: orta şeritte balkonlar, kırma çatı
    const g = new GeoBuilder().box(0.8, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.64, 1.42, 0.62, 0, 0.05, -0.03, WALL).roof(0.76, 0.24, 0.74, 0, 1.47, -0.03, '#9c4a3c');
    for (let f = 0; f < 5; f++) {
      const y = 0.2 + f * 0.25;
      pencereler(g, -0.23, y, 0.28, 0.14, 1); pencereler(g, 0.23, y, 0.28, 0.14, 1);
      if (f > 0) { g.panel(0.2, 0.16, 0, y, 0.286, GLASS, 1); g.box(0.28, 0.025, 0.11, 0, y - 0.035, 0.335, '#e8e4dc').box(0.28, 0.07, 0.012, 0, y - 0.01, 0.384, '#f4efe6'); }
    }
    return g.panel(0.18, 0.22, 0, 0.05, 0.286, DARK).box(0.28, 0.025, 0.12, 0, 0.29, 0.34, '#d8d2c6').build();
  },
  // ---------- Kırsal (Not 51, 2. adım) ----------
  'kirsal-1~1': () => {
    // Bostanlı köy evi: beşik çatı, sebze sıraları, korkuluk
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#a9d47f');
    g.box(0.44, 0.3, 0.36, 0.14, 0.02, -0.2, '#f6ecd8');
    gable(g, 0.52, 0.22, 0.44, 0.14, 0.32, -0.2, '#b8503a');
    g.panel(0.1, 0.17, 0.14, 0.02, -0.019, '#7a4a2e').panel(0.09, 0.08, 0.3, 0.14, -0.019, GLASS, 1);
    for (let k = 0; k < 3; k++) {
      g.box(0.34, 0.03, 0.07, -0.18, 0.02, 0.1 + k * 0.12, '#8a5a36');
      for (let m = 0; m < 4; m++) g.add(new THREE.IcosahedronGeometry(0.03, 0).translate(-0.31 + m * 0.085, 0.07, 0.1 + k * 0.12), k === 1 ? '#e0483c' : '#4fa83a');
    }
    g.box(0.06, 0.32, 0.06, -0.33, 0.02, 0.4, '#fff8ec');
    return g.box(0.22, 0.2, 0.18, -0.25, 0.02, -0.25, '#c69a63').build();
  },
  'kirsal-1~2': () => {
    // İki katlı çiftlik evi: ahşap balkon, merdiven, saman balyaları
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#b3d688');
    g.box(0.5, 0.52, 0.4, -0.08, 0.02, -0.14, '#efe2c8').roof(0.62, 0.26, 0.52, -0.08, 0.54, -0.14, '#9c4a3c');
    g.box(0.5, 0.03, 0.14, -0.08, 0.28, 0.12, WOOD).box(0.5, 0.08, 0.015, -0.08, 0.31, 0.19, WOOD);
    g.panel(0.1, 0.18, -0.08, 0.02, 0.061, '#7a4a2e');
    g.panel(0.09, 0.09, -0.24, 0.12, 0.061, GLASS, 1).panel(0.09, 0.09, 0.08, 0.12, 0.061, GLASS, 1).panel(0.09, 0.09, -0.08, 0.36, 0.061, GLASS, 1);
    for (const [x, z] of [[0.3, 0.25], [0.3, 0.05], [0.36, 0.15]]) g.add(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 8).rotateZ(Math.PI / 2).translate(x, 0.08, z), '#e3c25a');
    return g.build();
  },
  'kirsal-1~3': () => {
    // Küçük ahşap ev + kuyu, çiçekli çit
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#9fd07a');
    g.box(0.4, 0.28, 0.34, -0.16, 0.02, -0.16, '#a8774a');
    gable(g, 0.48, 0.22, 0.42, -0.16, 0.3, -0.16, '#6b4a3a');
    g.panel(0.1, 0.16, -0.16, 0.02, 0.011, '#5a3a24').panel(0.08, 0.08, -0.3, 0.13, 0.011, GLASS, 1);
    g.cylinder(0.08, 0.1, 0.26, 0.02, 0.18, '#a7a29a', 10).box(0.02, 0.18, 0.02, 0.19, 0.02, 0.18, WOOD).box(0.02, 0.18, 0.02, 0.33, 0.02, 0.18, WOOD);
    gable(g, 0.2, 0.08, 0.14, 0.26, 0.2, 0.18, '#8c4a3a');
    for (let k = 0; k < 9; k++) g.box(0.025, 0.09, 0.025, -0.42 + k * 0.105, 0.02, 0.43, '#fff8ec');
    for (let k = 0; k < 5; k++) g.add(new THREE.IcosahedronGeometry(0.03, 0).translate(-0.36 + k * 0.18, 0.12, 0.43), ['#f58fb0', '#ffd21f', '#ffffff', '#e0283c', '#b48cf0'][k]);
    return tree(g, 0.3, -0.28, 0.7), g.build();
  },
  'kirsal-2~1': () => {
    // Köy kahvesi: çardak, masalar, ağaç gölgesi
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#c2dd9a');
    g.box(0.52, 0.32, 0.38, -0.1, 0.02, -0.18, '#f4e9d2');
    gable(g, 0.6, 0.2, 0.46, -0.1, 0.34, -0.18, '#b8503a');
    g.panel(0.3, 0.14, -0.1, 0.08, 0.011, '#86b7d6', 1);
    for (const [x, z] of [[-0.3, 0.12], [0.3, 0.12], [-0.3, 0.38], [0.3, 0.38]]) g.box(0.03, 0.3, 0.03, x, 0.02, z, WOOD);
    g.box(0.66, 0.02, 0.32, 0, 0.32, 0.25, '#6aa84f');
    for (const x of [-0.14, 0.14]) g.cylinder(0.07, 0.02, x, 0.12, 0.25, '#fff8ec', 8).box(0.02, 0.1, 0.02, x, 0.02, 0.25, WOOD);
    return tree(g, 0.32, -0.3, 0.6), g.build();
  },
  'kirsal-3~1': () => {
    // Meyve bahçesi ve ağıl: sıra ağaçlar, ahşap çit, kulübe
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#a7c96c');
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) tree(g, -0.3 + c * 0.22, 0.12 + r * 0.22, 0.45);
    g.box(0.3, 0.24, 0.26, 0.24, 0.02, -0.24, '#b8432f');
    gable(g, 0.36, 0.14, 0.32, 0.24, 0.26, -0.24, '#7a2e22');
    for (let k = 0; k < 5; k++) g.box(0.02, 0.08, 0.02, -0.4 + k * 0.1, 0.02, -0.1, '#c69a63');
    g.box(0.44, 0.015, 0.015, -0.2, 0.07, -0.1, '#c69a63');
    for (const [x, z] of [[-0.32, -0.3], [-0.16, -0.26]]) g.box(0.1, 0.06, 0.06, x, 0.05, z, '#ffffff').box(0.04, 0.04, 0.04, x + 0.06, 0.08, z, '#3d3a36');
    return g.build();
  },
  // ---------- 1900 (Not 51, 2. adım) ----------
  'konut-1@1900~1': () => {
    // Beşik çatılı taş ev: dış merdiven, kemerli kapı, bahçe duvarı
    const g = new GeoBuilder().box(0.66, 0.6, 0.58, 0, -0.55, 0, BASE);
    g.box(0.54, 0.34, 0.42, 0, 0.05, -0.05, '#d9cdb5');
    gable(g, 0.62, 0.24, 0.5, 0, 0.39, -0.05, ROOF_OLD);
    g.panel(0.1, 0.2, -0.12, 0.05, 0.161, WOOD).panel(0.1, 0.04, -0.12, 0.25, 0.161, '#efe6d2');
    oldWindow(g, 0.12, 0.17, 0.161);
    for (let k = 0; k < 3; k++) g.box(0.12, 0.03, 0.06, -0.12, 0.05 + k * 0.03, 0.2 - k * 0.03, '#c9bca2');
    g.box(0.62, 0.1, 0.03, 0, 0.05, 0.27, '#cbbd9f');
    return chimney(g, 0.18, 0.45, -0.12, 0.16, 0.035, '#c9b79a').build();
  },
  'konut-1@1900~2': () => {
    // Asmalı köy evi: düz toprak dam, asma çardağı, ocak bacası
    const g = new GeoBuilder().box(0.66, 0.6, 0.58, 0, -0.55, 0, BASE);
    g.box(0.5, 0.3, 0.38, -0.06, 0.05, -0.08, WALL).box(0.54, 0.04, 0.42, -0.06, 0.35, -0.08, '#a08060');
    g.panel(0.1, 0.19, -0.16, 0.05, 0.111, WOOD);
    oldWindow(g, 0.06, 0.15, 0.111);
    for (const x of [-0.26, 0.22]) g.box(0.025, 0.26, 0.025, x, 0.05, 0.24, WOOD);
    g.box(0.52, 0.02, 0.18, -0.02, 0.31, 0.17, '#5aa83f');
    for (let k = 0; k < 4; k++) g.add(new THREE.IcosahedronGeometry(0.025, 0).translate(-0.2 + k * 0.12, 0.28, 0.22), '#7a3a8c');
    return chimney(g, 0.12, 0.39, -0.16, 0.12, 0.035, '#c9b79a').build();
  },
  'konut-2@1900~1': () => {
    // Kagir konak: simetrik cephe, ortada balkon, kırma çatı ve iki baca
    const g = new GeoBuilder().box(0.72, 0.6, 0.62, 0, -0.55, 0, BASE);
    g.box(0.66, 0.64, 0.52, 0, 0.05, 0, WALL).box(0.7, 0.03, 0.56, 0, 0.37, 0, '#e7dfcf');
    g.roof(0.76, 0.28, 0.62, 0, 0.69, 0, ROOF_OLD);
    g.panel(0.12, 0.22, 0, 0.05, 0.262, WOOD);
    for (const x of [-0.2, 0.2]) { oldWindow(g, x, 0.14, 0.262, 0.08, 0.14); oldWindow(g, x, 0.45, 0.262, 0.08, 0.15); }
    g.box(0.24, 0.02, 0.08, 0, 0.4, 0.3, '#e7dfcf').box(0.24, 0.06, 0.01, 0, 0.42, 0.34, '#3d3a36');
    oldWindow(g, 0, 0.45, 0.262, 0.08, 0.16, false);
    chimney(g, -0.22, 0.75, -0.1, 0.14, 0.035); chimney(g, 0.22, 0.75, -0.1, 0.14, 0.035);
    return g.build();
  },
  'konut-2@1900~2': () => {
    // Ahşap köşk: geniş saçak, üst kat cumbalı, bahçe kapısı
    const g = new GeoBuilder().box(0.72, 0.6, 0.62, 0, -0.55, 0, BASE);
    g.box(0.58, 0.6, 0.48, -0.03, 0.05, -0.03, '#e8d9bd');
    g.box(0.22, 0.24, 0.1, 0.12, 0.36, 0.26, '#e8d9bd');
    gable(g, 0.72, 0.28, 0.62, -0.03, 0.65, -0.03, '#8c4a3a');
    for (let k = 0; k < 4; k++) g.box(0.6, 0.012, 0.01, -0.03, 0.12 + k * 0.12, 0.215, '#c9b08a');
    g.panel(0.1, 0.21, -0.18, 0.05, 0.212, WOOD);
    oldWindow(g, 0.12, 0.15, 0.212); oldWindow(g, 0.12, 0.43, 0.312, 0.08, 0.12, false); oldWindow(g, -0.18, 0.43, 0.212);
    return g.box(0.08, 0.14, 0.03, -0.3, 0.05, 0.29, WOOD).box(0.08, 0.14, 0.03, -0.1, 0.05, 0.29, WOOD).build();
  },
  'konut-3@1900~1': () => {
    // Köşe apartmanı: yuvarlak köşe kulesi, kubbe, kat silmeleri
    const g = new GeoBuilder().box(0.86, 0.6, 0.86, 0, -0.55, 0, BASE);
    g.box(0.74, 1.06, 0.7, -0.02, 0.05, -0.02, WALL);
    g.cylinder(0.16, 1.18, 0.28, 0.05, 0.26, WALL, 10);
    g.add(new THREE.SphereGeometry(0.17, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(0.28, 1.23, 0.26), '#5f7f78');
    for (let f = 0; f < 4; f++) {
      const y = 0.05 + f * 0.26;
      if (f > 0) g.box(0.78, 0.025, 0.74, -0.02, y, -0.02, '#e7dfcf');
      oldWindows(g, y + 0.08, 0.5, 0.336, 2, 0.08, 0.14, false);
    }
    g.panel(0.14, 0.2, -0.2, 0.05, 0.337, WOOD);
    g.box(0.78, 0.05, 0.74, -0.02, 1.11, -0.02, '#e7dfcf');
    return chimney(g, -0.25, 1.16, -0.2, 0.14, 0.04).build();
  },
  // ---------- 1950 (Not 51, 2. adım) ----------
  'konut-1@1950~1': () => {
    // Kelebek çatılı ev: V çatı, taş baca, araba altlığı
    const g = new GeoBuilder().box(0.66, 0.6, 0.58, 0, -0.55, 0, BASE);
    g.box(0.46, 0.28, 0.44, -0.08, 0.05, 0, WALL);
    g.add(new THREE.BoxGeometry(0.28, 0.03, 0.52).rotateZ(-0.22).translate(-0.2, 0.37, 0), '#e06a4e');
    g.add(new THREE.BoxGeometry(0.28, 0.03, 0.52).rotateZ(0.22).translate(0.04, 0.37, 0), '#e06a4e');
    g.box(0.08, 0.34, 0.08, -0.28, 0.05, -0.1, '#b9a690');
    g.box(0.2, 0.02, 0.4, 0.24, 0.26, 0, '#e9e4d8').box(0.02, 0.21, 0.02, 0.32, 0.05, 0.18, '#d8d3c8');
    g.panel(0.22, 0.13, -0.12, 0.14, 0.221, GLASS, 1).panel(0.08, 0.19, 0.08, 0.05, 0.221, '#2f8f8a');
    return g.build();
  },
  'konut-1@1950~2': () => {
    // Yarım katlı ev: iki seviye, çatılar kaydırılmış, köşe pencere
    const g = new GeoBuilder().box(0.66, 0.6, 0.58, 0, -0.55, 0, BASE);
    g.box(0.3, 0.26, 0.46, -0.16, 0.05, 0, WALL).box(0.3, 0.42, 0.4, 0.14, 0.05, -0.03, '#ece6da');
    g.add(new THREE.BoxGeometry(0.36, 0.03, 0.52).rotateX(0.1).translate(-0.16, 0.33, 0), '#5f7f8f');
    g.add(new THREE.BoxGeometry(0.36, 0.03, 0.46).rotateX(0.1).translate(0.14, 0.49, -0.03), '#5f7f8f');
    g.panel(0.16, 0.11, -0.16, 0.13, 0.231, GLASS, 1).panel(0.16, 0.12, 0.14, 0.3, 0.171, GLASS, 1).panel(0.08, 0.18, 0.14, 0.05, 0.171, '#f2c94c');
    return g.box(0.2, 0.03, 0.04, -0.16, 0.1, 0.25, '#e0283c').build();
  },
  'konut-2@1950~1': () => {
    // Dış galerili apartman: açık koridor, renkli kapılar, merdiven kulesi
    const g = new GeoBuilder().box(0.72, 0.6, 0.62, 0, -0.55, 0, BASE);
    g.box(0.6, 0.72, 0.46, -0.03, 0.05, -0.05, WALL).box(0.64, 0.04, 0.5, -0.03, 0.77, -0.05, '#d8d2c6');
    g.box(0.14, 0.84, 0.16, 0.28, 0.05, 0.1, '#e9e4d8').panel(0.06, 0.6, 0.28, 0.15, 0.181, '#a9cfe3', 1);
    for (let f = 0; f < 3; f++) {
      const y = 0.05 + f * 0.24;
      if (f > 0) g.box(0.6, 0.025, 0.1, -0.03, y, 0.23, BALCONY).box(0.6, 0.05, 0.01, -0.03, y + 0.025, 0.28, '#c9c4b8');
      for (let k = 0; k < 3; k++) g.panel(0.07, 0.15, -0.23 + k * 0.2, y + 0.02, 0.181, ['#e06a4e', '#2f8f8a', '#f2c94c'][(k + f) % 3]).panel(0.08, 0.07, -0.13 + k * 0.2, y + 0.08, 0.181, '#7fb0cf', 1);
    }
    return g.build();
  },
  'konut-2@1950~2': () => {
    // Köşe pencereli apartman: yuvarlatılmış köşe, eğik çatı, çiçeklikler
    const g = new GeoBuilder().box(0.72, 0.6, 0.62, 0, -0.55, 0, BASE);
    g.box(0.5, 0.84, 0.52, -0.07, 0.05, 0, WALL).cylinder(0.12, 0.84, 0.18, 0.05, 0.14, WALL, 10);
    g.add(new THREE.BoxGeometry(0.68, 0.04, 0.6).rotateX(-0.1).translate(0, 0.92, 0), '#5f7f8f');
    for (let f = 0; f < 3; f++) {
      g.add(new THREE.CylinderGeometry(0.123, 0.123, 0.1, 10, 1, true, 0, Math.PI).translate(0.18, 0.2 + f * 0.26, 0.14), '#7fb0cf', 1);
      windowsRow(g, 0.18 + f * 0.26, 0.4, 0.52, 2, '#7fb0cf');
      g.box(0.16, 0.03, 0.04, -0.17, 0.15 + f * 0.26, 0.28, '#e0283c');
    }
    return g.panel(0.12, 0.14, -0.07, 0.05, 0.262, '#5a4632').build();
  },
  'konut-3@1950~1': () => {
    // Kırık plaklı blok: ızgara cephe, renkli balkon panelleri, çatı terası
    const g = new GeoBuilder().box(0.86, 0.6, 0.84, 0, -0.55, 0, BASE);
    g.box(0.8, 1.32, 0.66, 0, 0.05, 0, WALL).box(0.84, 0.04, 0.7, 0, 1.37, 0, '#d8d2c6');
    for (let f = 0; f < 5; f++) {
      const y = 0.18 + f * 0.24;
      windowsRow(g, y, 0.8, 0.66, 4, '#7fb0cf');
      for (let k = 0; k < 4; k++) g.panel(0.16, 0.05, -0.3 + k * 0.2, y - 0.07, 0.333, ['#f6c6b4', '#bfe3d0', '#f7e3a1', '#bcd9ee'][(k + f) % 4]);
    }
    g.box(0.3, 0.12, 0.3, -0.2, 1.41, -0.1, '#e9e4d8').box(0.34, 0.02, 0.34, -0.2, 1.53, -0.1, '#c9c4b8');
    return g.panel(0.16, 0.16, 0.2, 0.05, 0.331, '#5a4632').build();
  },
  // ---------- Eski çağ evleri ve köy, ek biçimler (Not 105, 4. adım) ----------
  'konut-1@1900~3': () => {
    // Çıkmalı küçük ev: taş alt kat, sokağa taşan ahşap üst kat
    const g = new GeoBuilder().box(0.66, 0.6, 0.58, 0, -0.55, 0, BASE);
    g.box(0.44, 0.2, 0.34, 0, 0.05, -0.08, '#c9bca2').box(0.54, 0.24, 0.46, 0, 0.27, -0.03, WALL).box(0.56, 0.02, 0.48, 0, 0.25, -0.03, WOOD);
    g.roof(0.68, 0.22, 0.6, 0, 0.51, -0.03, ROOF_OLD);
    for (const x of [-0.2, 0.2]) g.add(new THREE.BoxGeometry(0.03, 0.13, 0.03).rotateX(0.7).translate(x, 0.2, 0.14), WOOD);
    g.panel(0.1, 0.17, 0, 0.05, 0.091, WOOD);
    oldWindow(g, -0.14, 0.33, 0.201, 0.07, 0.11); oldWindow(g, 0.14, 0.33, 0.201, 0.07, 0.11);
    return chimney(g, 0.18, 0.55, -0.14, 0.16, 0.035, '#c9b79a').build();
  },
  'konut-2@1900~3': () => {
    // Bahçe duvarlı konak: L plan, köşede açık sofa, duvarda çift kanatlı kapı
    const g = new GeoBuilder().box(0.78, 0.6, 0.78, 0, -0.55, 0, BASE);
    g.box(0.64, 0.6, 0.34, 0, 0.05, -0.18, WALL).box(0.3, 0.6, 0.3, -0.17, 0.05, 0.12, WALL);
    g.roof(0.74, 0.24, 0.44, 0, 0.65, -0.18, ROOF_OLD).roof(0.4, 0.2, 0.42, -0.17, 0.65, 0.12, ROOF_OLD);
    g.box(0.32, 0.02, 0.24, 0.15, 0.34, 0.1, WOOD).box(0.32, 0.07, 0.012, 0.15, 0.36, 0.215, WOOD);
    for (const x of [0.01, 0.29]) g.box(0.025, 0.56, 0.025, x, 0.05, 0.2, WOOD);
    g.box(0.34, 0.02, 0.26, 0.15, 0.61, 0.1, ROOF_OLD);
    oldWindow(g, -0.17, 0.43, 0.271, 0.08, 0.14); oldWindow(g, -0.17, 0.14, 0.271, 0.08, 0.13);
    oldWindow(g, 0.2, 0.42, -0.009, 0.08, 0.13, false); g.panel(0.1, 0.2, 0.13, 0.05, -0.009, WOOD);
    g.box(0.24, 0.14, 0.03, -0.24, 0.05, 0.36, '#cbbd9f').box(0.3, 0.14, 0.03, 0.21, 0.05, 0.36, '#cbbd9f').box(0.17, 0.12, 0.02, -0.03, 0.05, 0.36, WOOD);
    return g.add(new THREE.IcosahedronGeometry(0.08, 0).translate(0.27, 0.16, 0.28), '#5aa83f').build();
  },
  'konut-3@1900~2': () => {
    // Çift cumbalı apartman: iki sıra cumba, üçgen alınlık, işlemeli kapı
    const g = new GeoBuilder().box(0.86, 0.6, 0.86, 0, -0.55, 0, BASE);
    g.box(0.78, 1.1, 0.64, 0, 0.05, -0.07, WALL).box(0.82, 0.05, 0.68, 0, 1.15, -0.07, '#e7dfcf');
    onCati(g, 0.5, 0.2, 0.6, 0, 1.2, -0.05, ROOF_OLD);
    for (const x of [-0.23, 0.23]) {
      g.box(0.24, 0.8, 0.12, x, 0.33, 0.3, WALL).box(0.27, 0.03, 0.15, x, 0.3, 0.3, '#e7dfcf').box(0.27, 0.03, 0.15, x, 1.12, 0.3, '#e7dfcf');
      for (let f = 0; f < 3; f++) oldWindow(g, x, 0.4 + f * 0.26, 0.361, 0.11, 0.14, false);
      oldWindow(g, x, 0.11, 0.251, 0.1, 0.13);
    }
    g.panel(0.13, 0.2, 0, 0.05, 0.251, WOOD).box(0.18, 0.025, 0.06, 0, 0.27, 0.27, '#e7dfcf');
    for (let f = 0; f < 3; f++) oldWindow(g, 0, 0.4 + f * 0.26, 0.251, 0.07, 0.14, false);
    chimney(g, -0.32, 1.2, -0.25, 0.16, 0.04); chimney(g, 0.32, 1.2, -0.25, 0.16, 0.04);
    return g.build();
  },
  'konut-3@1900~3': () => {
    // Avlulu apartman: iki kanat, arduvaz tavan arası, avluda ağaç
    const g = new GeoBuilder().box(0.9, 0.6, 0.88, 0, -0.55, 0, BASE);
    g.box(0.8, 0.84, 0.34, 0, 0.05, -0.2, WALL);
    for (const x of [-0.28, 0.28]) g.box(0.24, 0.84, 0.42, x, 0.05, 0.16, WALL);
    const cati = (w: number, d: number, x: number, z: number) => { g.box(w + 0.04, 0.03, d + 0.04, x, 0.89, z, '#e7dfcf').box(w - 0.04, 0.16, d - 0.04, x, 0.92, z, '#5a6470').box(w - 0.08, 0.02, d - 0.08, x, 1.08, z, '#48515c'); };
    cati(0.8, 0.34, 0, -0.2); for (const x of [-0.28, 0.28]) cati(0.24, 0.42, x, 0.16);
    for (const x of [-0.28, 0.28]) { for (let f = 0; f < 3; f++) oldWindow(g, x, 0.13 + f * 0.27, 0.371, 0.09, 0.14); g.panel(0.08, 0.1, x, 0.95, 0.351, '#e0b866', 1); }
    for (let f = 1; f < 3; f++) oldWindow(g, 0, 0.13 + f * 0.27, -0.029, 0.09, 0.14, false);
    g.panel(0.12, 0.2, 0, 0.05, -0.029, WOOD).box(0.3, 0.02, 0.36, 0, 0.05, 0.16, '#cbbd9f');
    tree(g, 0, 0.2, 0.55);
    return chimney(g, 0.2, 1.08, -0.24, 0.14, 0.04).build();
  },
  'konut-1@1950~3': () => {
    // Üçgen ev: çatısı yere kadar inen küçük ev, camlı cephe
    const g = new GeoBuilder().box(0.66, 0.6, 0.62, 0, -0.55, 0, BASE);
    onCati(g, 0.5, 0.54, 0.42, 0, 0.07, -0.05, '#e06a4e');
    g.box(0.5, 0.02, 0.5, 0, 0.05, 0, '#e9e4d8');
    g.panel(0.09, 0.18, -0.07, 0.07, 0.161, '#2f8f8a').panel(0.13, 0.13, 0.07, 0.1, 0.161, GLASS, 1).panel(0.12, 0.08, 0, 0.32, 0.161, GLASS, 1);
    g.box(0.05, 0.42, 0.06, 0.2, 0.2, -0.16, '#b9a690');
    return g.box(0.14, 0.05, 0.05, -0.23, 0.05, 0.27, '#e0283c').add(new THREE.IcosahedronGeometry(0.06, 0).translate(0.26, 0.11, 0.25), '#5aa83f').build();
  },
  'konut-2@1950~3': () => {
    // Köprü ev: ince direkler üstünde üst kat, altında bahçe ve araba yeri
    const g = new GeoBuilder().box(0.74, 0.6, 0.66, 0, -0.55, 0, BASE);
    g.box(0.28, 0.28, 0.44, -0.2, 0.05, -0.06, '#d9cdb5').box(0.66, 0.3, 0.46, 0, 0.35, -0.02, WALL);
    g.box(0.7, 0.03, 0.54, 0, 0.32, 0.02, '#e9e4d8').box(0.72, 0.035, 0.56, 0, 0.65, 0.01, '#5f7f8f');
    for (const x of [0.08, 0.3]) for (const z of [-0.2, 0.2]) g.box(0.022, 0.27, 0.022, x, 0.05, z, '#d8d3c8');
    g.panel(0.36, 0.13, 0.12, 0.43, 0.212, '#7fb0cf', 1).panel(0.12, 0.13, -0.2, 0.43, 0.212, '#7fb0cf', 1);
    g.box(0.66, 0.05, 0.012, 0, 0.35, 0.285, '#f2c94c').panel(0.09, 0.18, -0.24, 0.05, 0.161, '#e06a4e').panel(0.08, 0.08, -0.12, 0.14, 0.161, '#7fb0cf', 1);
    g.box(0.12, 0.05, 0.22, 0.19, 0.07, 0, '#8fd3c1').box(0.1, 0.045, 0.11, 0.19, 0.12, -0.02, '#cfe3f2');
    for (const z of [-0.07, 0.07]) g.box(0.125, 0.04, 0.045, 0.19, 0.05, z, '#2b2b2b');
    return g.build();
  },
  'konut-3@1950~2': () => {
    // Basamaklı blok: her iki katta bir geri çekilen, teras bahçeli
    const g = new GeoBuilder().box(0.88, 0.6, 0.86, 0, -0.55, 0, BASE);
    const kat = [[0.8, 0.74, 0], [0.64, 0.6, -0.07], [0.46, 0.46, -0.14]];
    kat.forEach(([w, d, z], k) => {
      const y = 0.05 + k * 0.5;
      g.box(w, 0.48, d, 0, y, z, WALL).box(w + 0.03, 0.03, d + 0.03, 0, y + 0.47, z, '#d8d2c6');
      for (let f = 0; f < 2; f++) for (let m = 0; m < 4 - k; m++) if (k || f || m !== 1) g.panel(0.11, 0.12, -w / 2 + (w / (4 - k)) * (m + 0.5), y + 0.12 + f * 0.22, z + d / 2 + 0.006, '#7fb0cf', 1);
      if (k < 2) for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) g.box(0.14, 0.04, 0.06, x, y + 0.5, z + d / 2 - 0.05, ['#e0283c', '#5aa83f'][k]);
    });
    return g.panel(0.13, 0.18, -0.1, 0.05, 0.377, '#2f8f8a').box(0.12, 0.1, 0.14, 0, 1.52, -0.14, '#e9e4d8').build();
  },
  'konut-3@1950~3': () => {
    // Ayaklı kule: pilotiler üstünde ince uzun apartman, renkli dikey bant
    const g = new GeoBuilder().box(0.8, 0.6, 0.76, 0, -0.55, 0, BASE);
    for (const x of [-0.25, 0.25]) for (const z of [-0.2, 0.2]) g.box(0.04, 0.24, 0.04, x, 0.05, z, '#e9e4d8');
    g.box(0.2, 0.24, 0.26, 0, 0.05, -0.04, '#b9a690').panel(0.12, 0.17, 0, 0.05, 0.096, '#5a4632');
    g.box(0.62, 1.42, 0.52, 0, 0.29, 0, WALL).box(0.12, 1.5, 0.05, 0, 0.29, 0.27, '#e06a4e');
    for (let f = 0; f < 6; f++) {
      const y = 0.38 + f * 0.225;
      for (const x of [-0.19, 0.19]) g.panel(0.17, 0.1, x, y, 0.267, '#7fb0cf', 1).box(0.2, 0.02, 0.06, x, y - 0.05, 0.285, BALCONY);
    }
    g.box(0.66, 0.03, 0.56, 0, 1.71, 0, '#d8d2c6').box(0.24, 0.12, 0.2, -0.12, 1.74, -0.06, '#e9e4d8');
    return g.box(0.012, 0.3, 0.012, 0.2, 1.74, -0.1, '#5a6670').box(0.12, 0.012, 0.012, 0.2, 1.96, -0.1, '#5a6670').build();
  },
  'ticaret-1@1900~2': () => {
    // Mahalle fırını: taş bina, yanında kubbeli ocak ve baca, tezgâhta ekmek
    const g = new GeoBuilder().box(0.78, 0.6, 0.7, 0, -0.55, 0, BASE);
    g.box(0.42, 0.38, 0.44, 0.14, 0.05, -0.06, WALL).roof(0.5, 0.2, 0.52, 0.14, 0.43, -0.06, ROOF_OLD);
    g.add(new THREE.SphereGeometry(0.18, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.2, 1).translate(-0.2, 0.05, -0.08), '#c98d6a');
    g.panel(0.1, 0.1, -0.2, 0.08, 0.106, '#f29a3a', 1); chimney(g, -0.2, 0.22, -0.14, 0.4, 0.04);
    g.panel(0.1, 0.2, 0.26, 0.05, 0.161, WOOD).panel(0.18, 0.13, 0.08, 0.15, 0.161, '#e8c477', 1);
    g.box(0.24, 0.1, 0.1, 0.06, 0.05, 0.25, WOOD);
    for (let k = 0; k < 3; k++) g.add(new THREE.SphereGeometry(0.035, 6, 4).scale(1, 0.7, 1.3).translate(-0.01 + k * 0.07, 0.165, 0.25), '#d99a4e');
    return g.build();
  },
  'ticaret-2@1900~2': () => {
    // Kemerli dükkân sırası: üç kemer, üstte iki pencereli kat, düz korniş
    const g = new GeoBuilder().box(0.88, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.8, 0.74, 0.62, 0, 0.05, -0.05, WALL).box(0.84, 0.05, 0.66, 0, 0.79, -0.05, '#e7dfcf').box(0.82, 0.025, 0.64, 0, 0.4, -0.05, '#e7dfcf');
    g.box(0.3, 0.12, 0.05, 0, 0.84, 0.24, WALL).roof(0.34, 0.07, 0.08, 0, 0.96, 0.24, ROOF_OLD);
    for (const x of [-0.26, 0, 0.26]) g.panel(0.17, 0.17, x, 0.06, 0.261, x ? '#e3b45a' : WOOD, x ? 1 : 0).add(new THREE.CircleGeometry(0.085, 8, 0, Math.PI).translate(x, 0.23, 0.261), '#e3b45a', 1);
    for (const x of [-0.26, 0, 0.26]) oldWindow(g, x, 0.5, 0.261, 0.09, 0.15);
    return chimney(g, -0.28, 0.84, -0.22, 0.14, 0.035).build();
  },
  'ticaret-3@1900~2': () => {
    // Pasaj: ortada camlı beşik tonoz, iki yanda dükkân katları
    const g = new GeoBuilder().box(0.94, 0.6, 0.92, 0, -0.55, 0, BASE);
    for (const x of [-0.29, 0.29]) {
      g.box(0.28, 0.9, 0.78, x, 0.05, 0, WALL).box(0.31, 0.04, 0.82, x, 0.95, 0, '#e7dfcf').box(0.24, 0.12, 0.7, x, 0.99, 0, '#5a6470');
      for (let f = 1; f < 3; f++) oldWindow(g, x, 0.24 + f * 0.26, 0.391, 0.11, 0.15, false);
    }
    g.box(0.3, 0.66, 0.74, 0, 0.05, 0, WALL).add(new THREE.CylinderGeometry(0.15, 0.15, 0.76, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).translate(0, 0.71, 0), '#a9cfd8');
    g.panel(0.2, 0.34, 0, 0.05, 0.372, WOOD).add(new THREE.CircleGeometry(0.1, 10, 0, Math.PI).translate(0, 0.39, 0.372), '#e3b45a', 1);
    return g.box(0.014, 0.16, 0.014, 0, 0.85, 0.36, '#3d3a36').build();
  },
  'ticaret-1@1950~2': () => {
    // Çiçekli yaz büfesi: yuvarlak gövde, disk çatı, iki şemsiyeli masa
    const g = new GeoBuilder().box(0.74, 0.6, 0.72, 0, -0.55, 0, BASE);
    g.cylinder(0.2, 0.3, 0, 0.05, -0.08, WALL, 14).cylinder(0.205, 0.12, 0, 0.17, -0.08, '#a9d5ee', 14).cylinder(0.3, 0.035, 0, 0.35, -0.08, '#e86a8a', 16).cylinder(0.24, 0.03, 0, 0.385, -0.08, '#fbf6ea', 16);
    for (const x of [-0.24, 0.24]) g.cylinder(0.012, 0.2, x, 0.05, 0.22, '#d8d3c8', 5).cylinder(0.06, 0.012, x, 0.13, 0.22, '#fbf6ea', 8).add(new THREE.ConeGeometry(0.1, 0.06, 8).translate(x, 0.27, 0.22), x < 0 ? '#5ab3c4' : '#f5c96a');
    return g.build();
  },
  'ticaret-2@1950~2': () => {
    // Zikzak çatılı mağaza: katlanmış levha çatı, boydan vitrin
    const g = new GeoBuilder().box(0.88, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.8, 0.5, 0.58, 0, 0.05, -0.08, WALL);
    for (let k = 0; k < 4; k++) onCati(g, 0.2, 0.12, 0.62, -0.3 + k * 0.2, 0.55, -0.07, ['#e06a4e', '#f2c94c'][k % 2]);
    for (let k = 0; k < 3; k++) g.panel(0.2, 0.2, -0.27 + k * 0.27, 0.07, 0.212, '#a9d5ee', 1);
    return g.panel(0.6, 0.07, 0, 0.42, 0.212, '#2f8f8a').build();
  },
  'ticaret-3@1950~2': () => {
    // Büyük mağaza: yuvarlak cam kule, yatay bantlar, geniş vitrinli taban
    const g = new GeoBuilder().box(0.92, 0.6, 0.9, 0, -0.55, 0, BASE);
    g.box(0.84, 0.34, 0.74, 0, 0.05, -0.02, WALL).box(0.88, 0.035, 0.78, 0, 0.39, -0.02, '#e9e4d8');
    g.box(0.54, 0.86, 0.56, 0.13, 0.42, -0.09, WALL).box(0.57, 0.035, 0.59, 0.13, 1.28, -0.09, '#e9e4d8');
    g.cylinder(0.19, 1.12, -0.2, 0.42, 0.02, '#8fbad6', 14);
    for (let f = 0; f < 5; f++) g.cylinder(0.2, 0.03, -0.2, 0.42 + f * 0.27, 0.02, '#e9e4d8', 14);
    for (let f = 0; f < 3; f++) g.panel(0.4, 0.1, 0.17, 0.54 + f * 0.24, 0.197, '#7fb0cf', 1);
    for (const x of [-0.27, 0, 0.27]) g.panel(0.22, 0.17, x, 0.07, 0.357, '#a9d5ee', 1);
    return g.build();
  },
  'kirsal-2~2': () => {
    // Köy fırını: kubbeli taş ocak, odun istifi, ekmek tezgâhı
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#bfda94');
    g.box(0.42, 0.32, 0.38, 0.18, 0.02, -0.2, '#f4e9d2');
    gable(g, 0.5, 0.2, 0.46, 0.18, 0.34, -0.2, '#a8553c');
    g.panel(0.1, 0.18, 0.28, 0.02, -0.009, '#7a4a2e').panel(0.12, 0.1, 0.09, 0.13, -0.009, GLASS, 1);
    g.add(new THREE.SphereGeometry(0.17, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.15, 1).translate(-0.22, 0.02, -0.2), '#d8c3a0').panel(0.09, 0.09, -0.22, 0.05, -0.024, '#f29a3a', 1).cylinder(0.035, 0.3, -0.22, 0.16, -0.26, '#b9a690', 8);
    for (let k = 0; k < 3; k++) for (let m = 0; m < 3 - k; m++) g.add(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 6).rotateX(Math.PI / 2).translate(-0.4 + m * 0.062 + k * 0.031, 0.05 + k * 0.053, 0.1), '#8a5a36');
    g.box(0.34, 0.12, 0.12, 0.14, 0.02, 0.24, '#b98a52');
    for (let k = 0; k < 4; k++) g.add(new THREE.SphereGeometry(0.036, 6, 4).scale(1, 0.75, 1.3).translate(0.02 + k * 0.08, 0.16, 0.24), '#d99a4e');
    for (const x of [-0.04, 0.32]) g.box(0.02, 0.32, 0.02, x, 0.02, 0.32, WOOD);
    return g.add(new THREE.BoxGeometry(0.42, 0.015, 0.22).rotateX(0.15).translate(0.14, 0.35, 0.24), '#e8c477').build();
  },
  'kirsal-2~3': () => {
    // Süt evi: beyaz bina, güğümler, küçük el arabası, gölgede ağaç
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#b3d688');
    g.box(0.54, 0.34, 0.4, -0.1, 0.02, -0.18, '#fbf8f0').box(0.55, 0.06, 0.41, -0.1, 0.02, -0.18, '#5d87a8').roof(0.64, 0.2, 0.5, -0.1, 0.36, -0.18, '#5f7f8f');
    g.panel(0.12, 0.2, -0.22, 0.02, 0.031, '#5d87a8').panel(0.2, 0.1, 0.03, 0.15, 0.031, GLASS, 1);
    for (const [x, z] of [[-0.02, 0.14], [0.09, 0.14], [0.035, 0.23], [0.15, 0.23]]) g.cylinder(0.04, 0.1, x, 0.02, z, '#cfd6db', 8).cylinder(0.025, 0.04, x, 0.12, z, '#b4bcc3', 8);
    g.box(0.18, 0.05, 0.12, -0.27, 0.08, 0.28, '#c98d4e').box(0.012, 0.012, 0.2, -0.34, 0.12, 0.36, WOOD).box(0.012, 0.012, 0.2, -0.2, 0.12, 0.36, WOOD);
    g.add(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 8).rotateZ(Math.PI / 2).translate(-0.27, 0.07, 0.2), '#4a4a4a');
    return tree(g, 0.32, -0.28, 0.7), g.build();
  },
  'kirsal-3~2': () => {
    // Seracı: iki cam sera, domates ve biber sıraları, su deposu
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#a7c96c');
    for (const x of [-0.27, 0.05]) {
      g.add(new THREE.CylinderGeometry(0.14, 0.14, 0.46, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).translate(x, 0.02, -0.18), '#d6ecef');
      for (let k = 0; k < 4; k++) g.add(new THREE.TorusGeometry(0.143, 0.006, 3, 8, Math.PI).translate(x, 0.02, -0.4 + k * 0.147), '#ffffff');
      g.panel(0.08, 0.11, x, 0.02, 0.056, '#6aa84f');
    }
    for (let r = 0; r < 3; r++) { g.box(0.6, 0.025, 0.05, -0.1, 0.02, 0.16 + r * 0.11, '#8a5a36'); for (let m = 0; m < 6; m++) g.add(new THREE.IcosahedronGeometry(0.028, 0).translate(-0.36 + m * 0.104, 0.07, 0.16 + r * 0.11), m % 2 ? '#4fa83a' : ['#e0483c', '#f2a23a', '#e0283c'][r]); }
    for (const [x, z] of [[0.25, -0.32], [0.39, -0.32], [0.25, -0.18], [0.39, -0.18]]) g.box(0.02, 0.26, 0.02, x, 0.02, z, WOOD);
    g.cylinder(0.1, 0.16, 0.32, 0.28, -0.25, '#5d87a8', 10);
    return g.box(0.14, 0.09, 0.12, 0.33, 0.02, 0.27, '#c98d4e').box(0.12, 0.02, 0.1, 0.33, 0.11, 0.27, '#e0483c').build();
  },
  'kirsal-3~3': () => {
    // Arıcı: ahşap ev, renkli kovanlar, çiçek tarlası
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#a9d47f');
    g.box(0.4, 0.28, 0.32, -0.2, 0.02, -0.24, '#c69a63');
    gable(g, 0.48, 0.22, 0.4, -0.2, 0.3, -0.24, '#7a5a3a');
    g.panel(0.1, 0.17, -0.27, 0.02, -0.079, '#5a3a24').panel(0.09, 0.09, -0.11, 0.12, -0.079, GLASS, 1);
    ['#f5c96a', '#8fc7e8', '#f4a6b8', '#a8d8a0', '#ffffff', '#f5c96a'].forEach((c, k) => { const x = 0.14 + (k % 3) * 0.12, z = -0.32 + Math.floor(k / 3) * 0.17; g.box(0.085, 0.11, 0.085, x, 0.05, z, c).box(0.1, 0.02, 0.1, x, 0.16, z, '#8a949c').box(0.05, 0.03, 0.05, x, 0.02, z, WOOD).panel(0.04, 0.012, x, 0.065, z + 0.044, '#3d3a36'); });
    for (let r = 0; r < 4; r++) for (let m = 0; m < 9; m++) g.add(new THREE.OctahedronGeometry(0.026, 0).translate(-0.38 + m * 0.095 + (r % 2) * 0.03, 0.05, 0.1 + r * 0.095), ['#b48cf0', '#ffd21f', '#f58fb0', '#ffffff'][r]);
    return g.build();
  },
  // ---------- Dükkân tipleri (Not 51, 3. adım) ----------
  'ticaret-1~1': () => {
    // Köşe kafe: geniş cam, düz çatı, önünde şemsiyeli masalar
    const g = new GeoBuilder().box(0.74, 0.6, 0.7, 0, -0.55, 0, BASE);
    g.box(0.6, 0.38, 0.42, 0, 0.05, -0.12, WALL).box(0.66, 0.04, 0.48, 0, 0.43, -0.12, '#d9d4c9');
    g.panel(0.46, 0.22, 0, 0.08, 0.091, '#86b7d6', 1).box(0.4, 0.08, 0.02, 0, 0.47, 0.1, '#7a4f2e');
    for (const x of [-0.2, 0.2]) {
      g.cylinder(0.07, 0.02, x, 0.15, 0.24, '#f4efe6', 10).cylinder(0.012, 0.32, x, 0.05, 0.24, '#8a8f96', 6);
      g.add(new THREE.ConeGeometry(0.15, 0.08, 10).translate(x, 0.4, 0.24), x < 0 ? '#e8574a' : '#3fa36b');
    }
    return g.build();
  },
  'ticaret-1~2': () => {
    // Çiçekçi: beşik çatılı küçük dükkân, vitrin önünde renkli saksılar
    const g = new GeoBuilder().box(0.72, 0.6, 0.66, 0, -0.55, 0, BASE);
    g.box(0.56, 0.36, 0.46, 0, 0.05, -0.06, WALL);
    gable(g, 0.64, 0.24, 0.54, 0, 0.41, -0.06, '#3f8f6a');
    g.panel(0.36, 0.2, -0.06, 0.08, 0.171, '#86b7d6', 1).panel(0.1, 0.22, 0.2, 0.05, 0.171, DARK);
    g.box(0.5, 0.05, 0.12, 0, 0.05, 0.25, '#b58a5c');
    for (let k = 0; k < 5; k++) g.add(new THREE.IcosahedronGeometry(0.045, 0).translate(-0.2 + k * 0.1, 0.13, 0.25), ['#e0283c', '#ffd21f', '#f58fb0', '#ffffff', '#b07ad6'][k]);
    return g.build();
  },
  'ticaret-1~3': () => {
    // Mahalle marketi: enli ve alçak, yeşil saçak, çatıda tabela, önünde alışveriş arabaları
    const g = new GeoBuilder().box(0.8, 0.6, 0.66, 0, -0.55, 0, BASE);
    g.box(0.76, 0.34, 0.5, 0, 0.05, -0.06, WALL).box(0.8, 0.04, 0.54, 0, 0.39, -0.06, '#d9d4c9');
    g.panel(0.6, 0.2, 0, 0.07, 0.191, '#86b7d6', 1);
    g.box(0.5, 0.12, 0.03, 0, 0.43, -0.06, '#f6c945').box(0.02, 0.05, 0.02, -0.2, 0.43, -0.06, '#8a8f96');
    for (const x of [0.22, 0.3]) g.box(0.06, 0.06, 0.09, x, 0.07, 0.32, '#c9cfd4');
    return g.build();
  },
  'ticaret-2~1': () => {
    // Cam dükkân, üstünde ofis katı: üst kat hafif geride, önde teras
    const g = new GeoBuilder().box(0.86, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.8, 0.36, 0.72, 0, 0.05, 0, WALL).panel(0.7, 0.24, 0, 0.08, 0.366, '#86b7d6', 1);
    g.box(0.84, 0.04, 0.76, 0, 0.41, 0, '#d0cbc0');
    g.box(0.8, 0.4, 0.52, 0, 0.45, -0.1, WALL).box(0.84, 0.04, 0.56, 0, 0.85, -0.1, '#d0cbc0');
    windowsRow(g, 0.58, 0.8, 0.32, 4, '#6f9fc4');
    for (let k = 0; k < 6; k++) g.box(0.025, 0.08, 0.025, -0.36 + k * 0.144, 0.45, 0.36, '#e8eef3');
    return g.box(0.5, 0.1, 0.03, 0, 0.3, 0.37, '#e8574a').build();
  },
  'ticaret-2~2': () => {
    // Revaklı çarşı: zeminde sütunlu yürüyüş yolu, üstte iki kat
    const g = new GeoBuilder().box(0.88, 0.6, 0.82, 0, -0.55, 0, BASE);
    g.box(0.8, 0.3, 0.56, 0, 0.05, -0.1, WALL).panel(0.68, 0.2, 0, 0.07, 0.181, '#86b7d6', 1);
    g.box(0.84, 0.5, 0.78, 0, 0.35, 0, WALL).box(0.88, 0.04, 0.82, 0, 0.85, 0, '#d0cbc0');
    for (let k = 0; k < 5; k++) g.box(0.05, 0.3, 0.05, -0.36 + k * 0.18, 0.05, 0.36, '#e9e5dd');
    windowsRow(g, 0.45, 0.84, 0.78, 5, '#6f9fc4'); windowsRow(g, 0.66, 0.84, 0.78, 5, '#6f9fc4');
    return g.build();
  },
  'ticaret-2~3': () => {
    // Cam küp ofis: çerçeveli cam cephe, çatıda yeşillik
    const g = new GeoBuilder().box(0.84, 0.6, 0.84, 0, -0.55, 0, BASE);
    g.box(0.74, 0.86, 0.74, 0, 0.05, 0, '#8fbad6');
    for (let f = 1; f < 4; f++) g.box(0.76, 0.025, 0.76, 0, 0.05 + f * 0.215, 0, '#e8eef3');
    for (const x of [-0.37, 0, 0.37]) g.box(0.025, 0.86, 0.76, x, 0.05, 0, '#e8eef3');
    g.box(0.78, 0.04, 0.78, 0, 0.91, 0, '#e8eef3').box(0.5, 0.05, 0.5, 0, 0.95, 0, '#7cbf5a');
    return g.panel(0.18, 0.2, 0, 0.05, 0.376, DARK).build();
  },
  'ticaret-3~1': () => {
    // İkiz kule: iki ince cam kule, arada köprü
    const g = new GeoBuilder().box(0.88, 0.6, 0.84, 0, -0.55, 0, BASE).box(0.84, 0.2, 0.7, 0, 0.05, 0, '#e9e5dd');
    for (const x of [-0.2, 0.2]) {
      g.box(0.3, 2.0, 0.4, x, 0.25, 0, '#7fb0d3');
      for (let f = 0; f < 7; f++) g.box(0.32, 0.025, 0.42, x, 0.45 + f * 0.26, 0, '#e8eef3');
      g.box(0.18, 0.12, 0.2, x, 2.25, 0, '#c9cfd4');
    }
    return g.box(0.12, 0.1, 0.2, 0, 1.4, 0, '#e8eef3').cylinder(0.015, 0.3, 0.2, 2.37, 0, '#888', 4).build();
  },
  'ticaret-3~2': () => {
    // Basamaklı ofis kulesi: üç kademe, her kademede teras
    const g = new GeoBuilder().box(0.9, 0.6, 0.9, 0, -0.55, 0, BASE);
    const k = [[0.8, 0.7], [0.62, 0.7], [0.44, 0.7]];
    let y = 0.05;
    for (const [w, h] of k) {
      g.box(w, h, w, 0, y, 0, '#86b3cf');
      for (let f = 0; f < 3; f++) g.box(w + 0.02, 0.02, w + 0.02, 0, y + 0.2 + f * 0.2, 0, '#e8eef3');
      g.box(w + 0.04, 0.04, w + 0.04, 0, y + h, 0, '#d8dee3');
      y += h + 0.04;
    }
    return g.cylinder(0.015, 0.35, 0, y, 0, '#888', 4).build();
  },
  'ticaret-3~3': () => {
    // Yuvarlak cam ofis kulesi: halkalar, tepede çatı kafesi ve anten
    const g = new GeoBuilder().box(0.88, 0.6, 0.88, 0, -0.55, 0, BASE).box(0.8, 0.18, 0.8, 0, 0.05, 0, '#e9e5dd');
    g.cylinder(0.34, 2.1, 0, 0.23, 0, '#7fb0d3', 14);
    for (let f = 0; f < 8; f++) g.cylinder(0.355, 0.03, 0, 0.42 + f * 0.24, 0, '#e8eef3', 14);
    g.cylinder(0.36, 0.05, 0, 2.33, 0, '#d8dee3', 14).cylinder(0.14, 0.14, 0, 2.38, 0, '#c9cfd4', 10);
    return g.cylinder(0.012, 0.4, 0, 2.52, 0, '#888', 4).build();
  },
  // ---------- Fabrika tipleri (Not 51, 3. adım) ----------
  ...FABRIKA,
  'sanayi-1~1': () => {
    // Kemer çatılı depo: oluklu yarım silindir, büyük kapı, paletler
    const g = new GeoBuilder().box(0.8, 0.6, 0.76, 0, -0.55, 0, BASE);
    g.box(0.7, 0.2, 0.62, 0, 0.05, -0.04, WALL);
    g.add(new THREE.CylinderGeometry(0.35, 0.35, 0.62, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).scale(1, 0.75, 1).translate(0, 0.25, -0.04), '#9aa4ae');
    g.panel(0.28, 0.24, 0, 0.05, 0.271, '#6b5d4f');
    for (const x of [-0.26, 0.26]) g.box(0.14, 0.05, 0.12, x, 0.05, 0.32, '#c79a5b').box(0.12, 0.08, 0.1, x, 0.1, 0.32, '#d6b07a');
    return g.build();
  },
  'sanayi-1~2': () => {
    // Marangoz atölyesi: beşik çatı, yan sundurma, istif keresteler
    const g = new GeoBuilder().box(0.8, 0.6, 0.72, 0, -0.55, 0, BASE);
    g.box(0.5, 0.36, 0.56, -0.1, 0.05, -0.04, WALL);
    gable(g, 0.58, 0.22, 0.64, -0.1, 0.41, -0.04, '#6f6b63');
    g.box(0.2, 0.02, 0.5, 0.26, 0.3, -0.04, '#8a949c');
    for (const z of [-0.22, 0.14]) g.box(0.02, 0.25, 0.02, 0.34, 0.05, z, '#8a949c');
    for (let k = 0; k < 3; k++) g.box(0.16, 0.04, 0.4, 0.26, 0.05 + k * 0.045, -0.04, '#c9955a');
    return g.panel(0.2, 0.24, -0.1, 0.05, 0.241, '#6b5d4f').build();
  },
  'sanayi-1~3': () => {
    // Küçük kimya atölyesi: düz çatılı bina, yatık tank, boru
    const g = new GeoBuilder().box(0.8, 0.6, 0.74, 0, -0.55, 0, BASE);
    g.box(0.42, 0.4, 0.6, -0.16, 0.05, -0.02, WALL).box(0.46, 0.04, 0.64, -0.16, 0.45, -0.02, '#8a949c');
    g.add(new THREE.CylinderGeometry(0.11, 0.11, 0.5, 10).rotateX(Math.PI / 2).translate(0.24, 0.2, -0.04), '#e9e5dd');
    for (const z of [-0.2, 0.12]) g.box(0.12, 0.1, 0.04, 0.24, 0.05, z, '#8a949c');
    g.add(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 6).rotateZ(Math.PI / 2).translate(0.07, 0.36, -0.04), '#c8553f');
    return g.panel(0.2, 0.22, -0.16, 0.05, 0.281, '#6b5d4f').build();
  },
  'sanayi-2~1': () => {
    // Testere dişi çatılı fabrika ve silo
    const g = new GeoBuilder().box(0.88, 0.6, 0.82, 0, -0.55, 0, BASE);
    g.box(0.6, 0.42, 0.74, -0.12, 0.05, 0, WALL);
    for (let k = 0; k < 4; k++) g.add(new THREE.BoxGeometry(0.15, 0.04, 0.74).rotateZ(0.6).translate(-0.35 + k * 0.155, 0.52, 0), '#7c8893').box(0.02, 0.1, 0.72, -0.29 + k * 0.155, 0.47, 0, '#cfe3f2');
    g.cylinder(0.13, 0.8, 0.3, 0.05, -0.15, '#d9d6cf', 12).add(new THREE.ConeGeometry(0.13, 0.12, 12).translate(0.3, 0.91, -0.15), '#9aa4ae');
    return g.panel(0.3, 0.28, -0.12, 0.05, 0.371, '#6b5d4f').build();
  },
  'sanayi-2~2': () => {
    // Gıda fabrikası: iki silo, eğik taşıyıcı bant, beyaz bina
    const g = new GeoBuilder().box(0.88, 0.6, 0.82, 0, -0.55, 0, BASE);
    g.box(0.5, 0.5, 0.7, 0.14, 0.05, 0, WALL).box(0.54, 0.04, 0.74, 0.14, 0.55, 0, '#8a949c');
    for (const z of [-0.2, 0.15]) g.cylinder(0.1, 0.85, -0.28, 0.05, z, '#e9e5dd', 10).add(new THREE.SphereGeometry(0.1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2).translate(-0.28, 0.9, z), '#c9cfd4');
    g.add(new THREE.BoxGeometry(0.42, 0.04, 0.08).rotateZ(-0.6).translate(-0.06, 0.72, -0.02), '#8a949c');
    windowsRow(g, 0.3, 0.5, 0.7, 3, '#6f9fc4');
    return g.panel(0.22, 0.22, 0.14, 0.05, 0.356, '#6b5d4f').build();
  },
  'sanayi-2~3': () => {
    // Lojistik deposu: uzun alçak bina, üç yükleme kapısı, tır
    const g = new GeoBuilder().box(0.9, 0.6, 0.86, 0, -0.55, 0, BASE);
    g.box(0.86, 0.42, 0.5, 0, 0.05, -0.16, WALL).box(0.88, 0.04, 0.52, 0, 0.47, -0.16, '#8a949c');
    for (let k = 0; k < 3; k++) g.panel(0.18, 0.2, -0.27 + k * 0.27, 0.07, 0.091, '#6b5d4f').box(0.2, 0.03, 0.06, -0.27 + k * 0.27, 0.27, 0.12, '#e9e5dd');
    g.box(0.18, 0.16, 0.36, 0.22, 0.07, 0.26, '#e8574a').box(0.18, 0.12, 0.12, 0.22, 0.07, 0.42, '#f2f2ee');
    return g.build();
  },
  'sanayi-3~1': () => {
    // Rafineri: küre tanklar, borular, yüksek alev bacası
    const g = new GeoBuilder().box(0.94, 0.6, 0.92, 0, -0.55, 0, BASE);
    g.box(0.36, 0.5, 0.5, -0.24, 0.05, 0.12, WALL).box(0.4, 0.04, 0.54, -0.24, 0.55, 0.12, '#8a949c');
    for (const [x, z] of [[0.22, 0.2], [0.22, -0.22]]) g.add(new THREE.SphereGeometry(0.17, 12, 8).translate(x, 0.34, z), '#e9e5dd').cylinder(0.02, 0.17, x, 0.05, z, '#8a949c', 6);
    g.cylinder(0.05, 1.5, -0.3, 0.05, -0.3, '#c8553f').cylinder(0.055, 0.06, -0.3, 1.2, -0.3, '#f1f1f1');
    g.add(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 6).rotateZ(Math.PI / 2).translate(0, 0.45, -0.22), '#9aa4ae');
    return g.cylinder(0.03, 0.9, -0.05, 0.05, -0.32, '#9aa4ae', 6).build();
  },
  'sanayi-3~2': () => {
    // Büyük fabrika: iki salon, çizgili yüksek baca, vinç
    const g = new GeoBuilder().box(0.94, 0.6, 0.92, 0, -0.55, 0, BASE);
    g.box(0.44, 0.7, 0.84, -0.22, 0.05, 0, WALL).box(0.48, 0.05, 0.88, -0.22, 0.75, 0, '#8a949c');
    g.box(0.4, 0.46, 0.6, 0.24, 0.05, -0.12, WALL).box(0.44, 0.04, 0.64, 0.24, 0.51, -0.12, '#8a949c');
    g.cylinder(0.07, 1.3, 0.3, 0.55, -0.3, '#d9d6cf', 10);
    for (const y of [1.3, 1.6]) g.cylinder(0.075, 0.08, 0.3, y, -0.3, '#c8553f', 10);
    g.box(0.03, 0.6, 0.03, 0.34, 0.05, 0.3, '#f2c230').box(0.4, 0.03, 0.03, 0.2, 0.65, 0.3, '#f2c230');
    return g.panel(0.3, 0.34, -0.22, 0.05, 0.421, '#6b5d4f').build();
  },
  'sanayi-3~3': () => {
    // Çelik fabrikası: yüksek döküm binası, eğik bant, üç baca
    const g = new GeoBuilder().box(0.94, 0.6, 0.92, 0, -0.55, 0, BASE);
    g.box(0.5, 0.95, 0.6, -0.16, 0.05, -0.1, WALL).roof(0.54, 0.18, 0.64, -0.16, 1.0, -0.1, '#6f6b63');
    g.box(0.3, 0.4, 0.4, 0.28, 0.05, 0.2, WALL);
    g.add(new THREE.BoxGeometry(0.5, 0.05, 0.1).rotateZ(0.7).translate(0.15, 0.6, 0.2), '#8a949c');
    for (let k = 0; k < 3; k++) g.cylinder(0.05, 0.6, -0.34 + k * 0.18, 1.0, -0.3, '#c8553f');
    return g.panel(0.26, 0.34, -0.16, 0.05, 0.201, '#6b5d4f').build();
  },
  // ---------- 1900 ve 1950 dükkân/fabrika tipleri ----------
  'ticaret-1@1900~1': () => {
    // Kahvehane: asmalı çardak, önünde hasır iskemleler
    const g = new GeoBuilder().box(0.74, 0.6, 0.7, 0, -0.55, 0, BASE);
    g.box(0.6, 0.36, 0.4, 0, 0.05, -0.14, WALL).roof(0.68, 0.22, 0.48, 0, 0.41, -0.14, ROOF_OLD);
    g.panel(0.2, 0.24, -0.1, 0.05, 0.061, WOOD).panel(0.14, 0.14, 0.16, 0.15, 0.061, '#e8c477', 1);
    for (const x of [-0.28, 0.28]) g.box(0.03, 0.3, 0.03, x, 0.05, 0.28, WOOD);
    g.box(0.62, 0.05, 0.28, 0, 0.35, 0.16, '#5f9a3f');
    for (const x of [-0.12, 0.12]) g.cylinder(0.05, 0.12, x, 0.05, 0.18, '#b98a52', 8);
    return g.build();
  },
  'ticaret-2@1900~1': () => {
    // Cumbalı dükkân: zeminde dükkân, üstte cumbalı konut
    const g = new GeoBuilder().box(0.86, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.78, 0.7, 0.66, 0, 0.05, -0.04, WALL).roof(0.86, 0.26, 0.74, 0, 0.75, -0.04, ROOF_OLD);
    g.panel(0.6, 0.22, 0, 0.07, 0.291, '#e3b45a', 1).box(0.62, 0.03, 0.08, 0, 0.32, 0.33, WOOD);
    g.box(0.4, 0.3, 0.14, 0, 0.38, 0.36, WALL).roof(0.44, 0.1, 0.18, 0, 0.68, 0.36, ROOF_OLD);
    oldWindows(g, 0.45, 0.36, 0.431, 2, 0.08, 0.14, false);
    return g.box(0.36, 0.06, 0.02, 0, 0.3, 0.30, '#2f4f3a').build();
  },
  'ticaret-3@1900~1': () => {
    // Bedesten: uzun taş yapı, sıra sıra küçük kubbeler
    const g = new GeoBuilder().box(0.92, 0.6, 0.9, 0, -0.55, 0, BASE);
    g.box(0.84, 0.6, 0.82, 0, 0.05, 0, WALL).box(0.88, 0.05, 0.86, 0, 0.65, 0, '#e7dfcf');
    for (const x of [-0.28, 0, 0.28]) for (const z of [-0.22, 0.22]) dome(g, 0.12, x, 0.7, z, '#8a9aa4');
    for (let k = 0; k < 4; k++) {
      const x = -0.3 + k * 0.2;
      g.panel(0.1, 0.22, x, 0.06, 0.411, '#e3b45a', 1).add(new THREE.CircleGeometry(0.05, 8, 0, Math.PI).translate(x, 0.28, 0.411), '#e3b45a', 1);
    }
    return g.build();
  },
  'sanayi-1@1900~1': () => {
    // Su değirmeni: taş bina, büyük ahşap çark
    const g = new GeoBuilder().box(0.8, 0.6, 0.72, 0, -0.55, 0, BASE);
    g.box(0.5, 0.4, 0.56, -0.08, 0.05, 0, WALL).roof(0.58, 0.24, 0.64, -0.08, 0.45, 0, ROOF_OLD);
    g.add(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 12).rotateZ(Math.PI / 2).translate(0.24, 0.3, 0.02), WOOD);
    g.add(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 8).rotateZ(Math.PI / 2).translate(0.24, 0.3, 0.02), '#4a2f1c');
    g.box(0.06, 0.02, 0.6, 0.24, 0.05, 0.02, '#5d87a8');
    return g.panel(0.16, 0.24, -0.08, 0.05, 0.281, WOOD).build();
  },
  'sanayi-2@1900~1': () => {
    // Dokuma fabrikası: testere dişi tuğla çatı, kemerli pencereler
    const g = new GeoBuilder().box(0.86, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.78, 0.4, 0.72, 0, 0.05, 0, WALL);
    for (let k = 0; k < 4; k++) g.add(new THREE.BoxGeometry(0.2, 0.04, 0.72).rotateZ(0.6).translate(-0.29 + k * 0.195, 0.5, 0), '#6f6b63');
    for (let k = 0; k < 4; k++) {
      const x = -0.28 + k * 0.187;
      g.panel(0.09, 0.14, x, 0.12, 0.362, '#e0b866', 1).add(new THREE.CircleGeometry(0.045, 8, 0, Math.PI).translate(x, 0.26, 0.362), '#e0b866', 1);
    }
    return chimney(g, -0.3, 0.45, -0.25, 0.5, 0.05).build();
  },
  'sanayi-3@1900~1': () => {
    // Gazhane: çelik iskeletli gaz deposu, tuğla bina, baca
    const g = new GeoBuilder().box(0.92, 0.6, 0.9, 0, -0.55, 0, BASE);
    g.box(0.4, 0.5, 0.7, -0.24, 0.05, 0.04, WALL).roof(0.46, 0.2, 0.76, -0.24, 0.55, 0.04, '#6f6b63');
    g.cylinder(0.24, 0.6, 0.18, 0.05, -0.05, '#8a8f96', 14);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; g.box(0.025, 0.8, 0.025, 0.18 + Math.cos(a) * 0.27, 0.05, -0.05 + Math.sin(a) * 0.27, '#5a4a3a'); }
    g.add(new THREE.TorusGeometry(0.27, 0.012, 4, 16).rotateX(Math.PI / 2).translate(0.18, 0.84, -0.05), '#5a4a3a');
    return chimney(g, -0.35, 0.5, -0.25, 0.6, 0.05).build();
  },
  'ticaret-1@1950~1': () => {
    // Büfe: kelebek saçaklı küçük kulübe, pastel, gazete standı
    const g = new GeoBuilder().box(0.72, 0.6, 0.66, 0, -0.55, 0, BASE);
    g.box(0.46, 0.34, 0.36, 0, 0.05, -0.06, WALL).panel(0.36, 0.16, 0, 0.14, 0.121, '#f7e3a1', 1);
    g.add(new THREE.BoxGeometry(0.34, 0.03, 0.56).rotateZ(-0.2).translate(-0.16, 0.44, 0.02), '#e86a8a');
    g.add(new THREE.BoxGeometry(0.34, 0.03, 0.56).rotateZ(0.2).translate(0.16, 0.44, 0.02), '#e86a8a');
    g.box(0.16, 0.18, 0.06, 0.24, 0.05, 0.24, '#5ab3c4').box(0.12, 0.08, 0.02, 0.24, 0.12, 0.275, '#ffffff');
    return g.build();
  },
  'ticaret-2@1950~1': () => {
    // Yuvarlak köşeli mağaza: kavisli cam köşe, yatay pencere şeritleri, neon tabela
    const g = new GeoBuilder().box(0.86, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.56, 0.7, 0.7, -0.12, 0.05, 0, WALL);
    g.cylinder(0.22, 0.7, 0.16, 0.05, 0.13, '#8fbad6', 14).cylinder(0.24, 0.04, 0.16, 0.75, 0.13, '#e9e4d8', 14);
    g.box(0.6, 0.04, 0.74, -0.12, 0.75, 0, '#e9e4d8');
    for (const y of [0.2, 0.45]) g.panel(0.5, 0.1, -0.15, y, 0.351, '#7fb0cf', 1);
    return g.box(0.06, 0.4, 0.04, 0.1, 0.3, 0.37, '#ff5f8a').build();
  },
  'ticaret-3@1950~1': () => {
    // İşhanı: yatay şerit pencereli levha blok, zeminde revak
    const g = new GeoBuilder().box(0.88, 0.6, 0.86, 0, -0.55, 0, BASE);
    g.box(0.84, 0.24, 0.6, 0, 0.05, -0.1, WALL);
    for (let k = 0; k < 5; k++) g.box(0.04, 0.24, 0.04, -0.38 + k * 0.19, 0.05, 0.28, '#e9e4d8');
    g.box(0.84, 1.1, 0.7, 0, 0.29, 0, WALL).box(0.88, 0.04, 0.74, 0, 1.39, 0, '#d8d2c6');
    for (let f = 0; f < 5; f++) g.panel(0.78, 0.09, 0, 0.36 + f * 0.21, 0.351, '#7fb0cf', 1);
    return g.box(0.3, 0.14, 0.3, 0.2, 1.43, -0.1, '#e9e4d8').build();
  },
  'sanayi-1@1950~1': () => {
    // Prefabrik hangar depo: yarım silindir, ön cephe, pastel kapı
    const g = new GeoBuilder().box(0.8, 0.6, 0.76, 0, -0.55, 0, BASE);
    g.add(new THREE.CylinderGeometry(0.34, 0.34, 0.66, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).translate(0, 0.05, -0.02), '#a9b4bd');
    g.panel(0.22, 0.22, 0, 0.05, 0.311, '#5ab3c4').panel(0.08, 0.06, -0.18, 0.18, 0.311, '#7fb0cf', 1).panel(0.08, 0.06, 0.18, 0.18, 0.311, '#7fb0cf', 1);
    return g.build();
  },
  'sanayi-2@1950~1': () => {
    // Şişe fabrikası: uzun bina, ayaklı su kulesi, kısa baca
    const g = new GeoBuilder().box(0.86, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.56, 0.46, 0.7, -0.12, 0.05, 0, WALL).box(0.6, 0.04, 0.74, -0.12, 0.51, 0, '#8a949c');
    for (const y of [0.15, 0.32]) g.panel(0.46, 0.08, -0.12, y, 0.351, '#7fb0cf', 1);
    for (const [x, z] of [[0.24, -0.1], [0.36, -0.1], [0.24, 0.02], [0.36, 0.02]]) g.box(0.02, 0.6, 0.02, x, 0.05, z, '#5a6670');
    g.cylinder(0.11, 0.2, 0.3, 0.65, -0.04, '#d64a3a', 12).add(new THREE.ConeGeometry(0.12, 0.08, 12).translate(0.3, 0.89, -0.04), '#8a949c');
    return chimney(g, -0.32, 0.51, -0.25, 0.3, 0.04, '#c8553f').build();
  },
  'sanayi-3@1950~1': () => {
    // Çimento fabrikası: yüksek silolar, eğik bant, döner fırın
    const g = new GeoBuilder().box(0.92, 0.6, 0.9, 0, -0.55, 0, BASE);
    for (const x of [-0.3, -0.1]) g.cylinder(0.1, 1.2, x, 0.05, -0.2, '#d9d6cf', 12);
    g.box(0.36, 0.12, 0.26, -0.2, 1.25, -0.2, '#c9c4b8');
    g.add(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 10).rotateZ(Math.PI / 2 - 0.1).translate(0.12, 0.25, 0.22), '#9aa4ae');
    g.add(new THREE.BoxGeometry(0.6, 0.04, 0.08).rotateZ(-0.9).translate(0.12, 0.7, -0.1), '#8a949c');
    g.box(0.3, 0.36, 0.3, 0.3, 0.05, -0.22, WALL);
    return chimney(g, 0.36, 0.41, -0.3, 0.6, 0.05, '#c8553f').build();
  },
};

export const MODELS: Record<string, () => THREE.BufferGeometry> = {
  'konut-1': () => {
    const g = new GeoBuilder().box(0.62, 0.6, 0.55, 0, -0.55, 0, BASE);
    g.box(0.56, 0.36, 0.5, 0, 0.05, 0, WALL).roof(0.68, 0.3, 0.62, 0, 0.41, 0, '#c4553b');
    g.panel(0.12, 0.2, 0.12, 0.05, 0.266, DARK).panel(0.12, 0.1, -0.13, 0.17, 0.266, GLASS, 1);
    return g.box(0.07, 0.18, 0.07, 0.15, 0.5, -0.1, '#8c4a3a').build();
  },
  'konut-2': () => {
    const g = new GeoBuilder().box(0.7, 0.6, 0.62, 0, -0.55, 0, BASE);
    g.box(0.64, 0.66, 0.56, 0, 0.05, 0, WALL).roof(0.76, 0.32, 0.68, 0, 0.71, 0, '#9c4a3c');
    g.panel(0.12, 0.22, 0, 0.05, 0.296, DARK);
    windowsRow(g, 0.2, 0.64, 0.56, 3); windowsRow(g, 0.45, 0.64, 0.56, 3);
    return g.build();
  },
  'konut-3': () => {
    const g = new GeoBuilder().box(0.84, 0.6, 0.84, 0, -0.55, 0, BASE);
    g.box(0.78, 1.5, 0.78, 0, 0.05, 0, WALL).box(0.82, 0.05, 0.82, 0, 1.55, 0, '#d8d2c6').box(0.24, 0.14, 0.24, 0.15, 1.6, -0.1, '#b9b3a6');
    for (let f = 0; f < 5; f++) windowsRow(g, 0.2 + f * 0.27, 0.78, 0.78, 4);
    return g.panel(0.2, 0.22, 0, 0.05, 0.406, DARK).build();
  },
  // ---------- Kırsal (Not 31): bahçeli, alçak ----------
  'kirsal-1': () => {
    // Bahçeli köy evi: çitle çevrili çimen, ağaç, küçük ev
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#9fd07a');
    g.box(0.46, 0.3, 0.4, -0.12, 0.02, -0.14, '#f4ead6').roof(0.58, 0.26, 0.52, -0.12, 0.32, -0.14, '#b8503a');
    g.panel(0.1, 0.17, -0.12, 0.02, 0.061, '#7a4a2e').panel(0.1, 0.09, 0.03, 0.14, 0.061, GLASS, 1);
    for (let k = 0; k < 9; k++) g.box(0.025, 0.1, 0.025, -0.42 + k * 0.105, 0.02, 0.43, '#fff8ec');
    g.box(0.88, 0.02, 0.015, 0, 0.08, 0.43, '#fff8ec');
    tree(g, 0.3, -0.25, 0.75);
    for (let k = 0; k < 4; k++) g.add(new THREE.IcosahedronGeometry(0.035, 0).translate(0.1 + (k % 2) * 0.12, 0.05, 0.22 + Math.floor(k / 2) * 0.1), ['#e0283c', '#ffd21f', '#f58fb0', '#ffffff'][k]);
    return g.build();
  },
  'kirsal-2': () => {
    // Köy bakkalı: tek katlı, tenteli, önünde kasalar
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#b9d98f');
    g.box(0.6, 0.34, 0.46, 0, 0.02, -0.1, '#f2e3c4').roof(0.7, 0.2, 0.56, 0, 0.36, -0.1, '#8c5a3a');
    g.panel(0.36, 0.16, 0, 0.06, 0.131, '#86b7d6', 1);
    g.add(new THREE.BoxGeometry(0.6, 0.02, 0.18).rotateX(0.35).translate(0, 0.3, 0.2), '#3f9e5a');
    for (const x of [-0.18, 0.18]) g.box(0.12, 0.08, 0.1, x, 0.02, 0.3, '#c98d4e').box(0.1, 0.03, 0.08, x, 0.1, 0.3, ['#e0283c', '#f2a23a'][x < 0 ? 0 : 1]);
    tree(g, -0.35, 0.3, 0.6);
    return g.build();
  },
  'kirsal-3': () => {
    // Çiftlik: kırmızı ahır, silo, ekin tarlası
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#a7c96c');
    for (let k = 0; k < 4; k++) g.box(0.82, 0.03, 0.06, 0, 0.02, 0.18 + k * 0.08, k % 2 ? '#d9b44a' : '#c2963a');
    g.box(0.44, 0.3, 0.34, -0.14, 0.02, -0.2, '#b8432f');
    g.add(new THREE.CylinderGeometry(0.25, 0.25, 0.34, 3, 1).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).scale(1, 0.5, 1).translate(-0.14, 0.35, -0.2), '#7a2e22');
    g.panel(0.14, 0.18, -0.14, 0.02, -0.029, '#fff4e6');
    g.cylinder(0.1, 0.55, 0.26, 0.02, -0.22, '#d8dde2', 10).add(new THREE.SphereGeometry(0.1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(0.26, 0.57, -0.22), '#9aa4ae');
    return g.build();
  },
  'ticaret-1': () => {
    const g = new GeoBuilder().box(0.72, 0.6, 0.66, 0, -0.55, 0, BASE);
    g.box(0.66, 0.42, 0.6, 0, 0.05, 0, WALL).box(0.7, 0.04, 0.64, 0, 0.47, 0, '#d9d4c9');
    g.panel(0.5, 0.2, 0, 0.08, 0.316, '#86b7d6', 1);
    return g.box(0.4, 0.09, 0.03, 0, 0.5, 0.25, '#f6c945').build();
  },
  'ticaret-2': () => {
    const g = new GeoBuilder().box(0.86, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.8, 0.8, 0.74, 0, 0.05, 0, WALL).box(0.84, 0.05, 0.78, 0, 0.85, 0, '#d0cbc0');
    g.panel(0.72, 0.24, 0, 0.1, 0.386, '#86b7d6', 1);
    windowsRow(g, 0.55, 0.8, 0.74, 4, '#6f9fc4');
    return g.box(0.5, 0.1, 0.03, 0, 0.72, 0.39, '#3fa36b').build();
  },
  'ticaret-3': () => {
    const g = new GeoBuilder().box(0.82, 0.6, 0.82, 0, -0.55, 0, BASE);
    g.box(0.74, 0.2, 0.74, 0, 0.05, 0, '#e9e5dd');
    g.box(0.66, 2.2, 0.66, 0, 0.25, 0, '#7fb0d3');
    for (let f = 0; f < 8; f++) g.box(0.68, 0.03, 0.68, 0, 0.45 + f * 0.26, 0, '#e8eef3');
    return g.box(0.3, 0.2, 0.3, 0, 2.45, 0, '#c9cfd4').cylinder(0.015, 0.3, 0.1, 2.65, 0.1, '#888', 4).build();
  },
  'sanayi-1': () => {
    const g = new GeoBuilder().box(0.8, 0.6, 0.72, 0, -0.55, 0, BASE);
    g.box(0.74, 0.36, 0.66, 0, 0.05, 0, WALL);
    for (let k = 0; k < 3; k++) g.add(new THREE.BoxGeometry(0.25, 0.04, 0.66).rotateZ(0.45).translate(-0.24 + k * 0.245, 0.48, 0), '#7c8893');
    return g.panel(0.24, 0.24, -0.15, 0.05, 0.346, '#6b5d4f').build();
  },
  'sanayi-2': () => {
    const g = new GeoBuilder().box(0.86, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.8, 0.55, 0.74, 0, 0.05, 0, WALL).box(0.84, 0.05, 0.78, 0, 0.6, 0, '#8a949c');
    g.cylinder(0.07, 0.75, 0.25, 0.6, -0.2, '#c8553f').cylinder(0.075, 0.08, 0.25, 1.25, -0.2, '#f1f1f1');
    return g.panel(0.3, 0.3, -0.12, 0.05, 0.386, '#6b5d4f').build();
  },
  'sanayi-3': () => {
    const g = new GeoBuilder().box(0.92, 0.6, 0.9, 0, -0.55, 0, BASE);
    g.box(0.6, 0.7, 0.84, -0.14, 0.05, 0, WALL).box(0.64, 0.05, 0.88, -0.14, 0.75, 0, '#8a949c');
    g.cylinder(0.12, 0.95, 0.3, 0.05, -0.2, '#d9d6cf', 10).cylinder(0.12, 0.95, 0.3, 0.05, 0.15, '#d9d6cf', 10);
    g.cylinder(0.06, 0.6, -0.3, 0.8, -0.25, '#c8553f');
    return g.panel(0.34, 0.32, -0.14, 0.05, 0.436, '#6b5d4f').build();
  },
};

/*
 * 1900'ler (Not 2, 40): aynı kapasite, eski biçim. Ahşap cumbalı evler, taş apartmanlar, tuğla fabrikalar.
 * Anahtar `<model>@1900`; şehrin çağı 1900 ise bu model seçilir.
 */
const ROOF_OLD = '#b5523a';
const WOOD = '#7a4f2e';
const SHUTTER = '#3f6b4a';
const BRICK = '#a9553c';
/** Pencere: ince çerçeve + yanan cam + iki yanında kepenk. */
function oldWindow(g: GeoBuilder, x: number, y: number, z: number, w = 0.08, h = 0.13, shutters = true) {
  g.panel(w + 0.02, h + 0.02, x, y - 0.01, z, '#efe6d2').panel(w, h, x, y, z + 0.002, '#e0b866', 1);
  if (shutters) g.panel(w * 0.45, h, x - w * 0.75, y, z + 0.002, SHUTTER).panel(w * 0.45, h, x + w * 0.75, y, z + 0.002, SHUTTER);
}
function oldWindows(g: GeoBuilder, y: number, w: number, z: number, n: number, ww = 0.08, hh = 0.13, shutters = true) {
  const gap = w / n;
  for (let k = 0; k < n; k++) oldWindow(g, -w / 2 + gap * (k + 0.5), y, z, ww, hh, shutters);
}
const chimney = (g: GeoBuilder, x: number, y: number, z: number, h: number, r = 0.05, color = BRICK) =>
  g.cylinder(r, h, x, y, z, color, 8).cylinder(r * 1.25, 0.04, x, y + h, z, '#3d3a36', 8);

Object.assign(MODELS, {
  'konut-1@1900': () => {
    // Tek katlı kerpiç/taş ev: kiremit çatı, ahşap kapı, bahçe duvarı
    const g = new GeoBuilder().box(0.62, 0.6, 0.55, 0, -0.55, 0, BASE);
    g.box(0.54, 0.32, 0.46, 0, 0.05, -0.02, WALL).roof(0.66, 0.26, 0.58, 0, 0.37, -0.02, ROOF_OLD);
    g.panel(0.1, 0.2, 0.12, 0.05, 0.212, WOOD);
    oldWindow(g, -0.12, 0.15, 0.212);
    g.box(0.58, 0.08, 0.03, 0, 0.05, 0.27, '#d8ccb4');
    return chimney(g, -0.16, 0.45, -0.1, 0.16, 0.035, '#c9b79a').build();
  },
  'konut-2@1900': () => {
    // İki katlı ahşap konak: üst kat öne taşan cumba, kepenkli uzun pencereler
    const g = new GeoBuilder().box(0.7, 0.6, 0.62, 0, -0.55, 0, BASE);
    g.box(0.62, 0.32, 0.52, 0, 0.05, -0.02, '#d9cdb5');
    g.box(0.66, 0.36, 0.56, 0, 0.37, 0.02, WALL);
    g.box(0.34, 0.3, 0.1, 0, 0.4, 0.33, WALL).box(0.36, 0.03, 0.12, 0, 0.7, 0.33, WOOD); // cumba
    for (const x of [-0.14, 0, 0.14]) g.add(new THREE.BoxGeometry(0.025, 0.08, 0.025).rotateX(0.6).translate(x, 0.36, 0.3), WOOD); // payanda
    g.roof(0.78, 0.3, 0.7, 0, 0.73, 0.02, ROOF_OLD);
    g.panel(0.11, 0.22, -0.18, 0.05, 0.242, WOOD);
    oldWindow(g, 0.12, 0.13, 0.242, 0.07, 0.12);
    for (const x of [-0.1, 0.1]) oldWindow(g, x, 0.47, 0.382, 0.07, 0.14, false);
    oldWindow(g, -0.26, 0.47, 0.302, 0.06, 0.14); oldWindow(g, 0.26, 0.47, 0.302, 0.06, 0.14);
    return chimney(g, 0.2, 0.8, -0.12, 0.14, 0.035).build();
  },
  'konut-3@1900': () => {
    // Dört katlı taş apartman: kat silmeleri, balkonlar, düz çatı ve bacalar
    const g = new GeoBuilder().box(0.84, 0.6, 0.84, 0, -0.55, 0, BASE);
    g.box(0.76, 1.12, 0.72, 0, 0.05, 0, WALL);
    for (let f = 0; f < 4; f++) {
      const y = 0.05 + f * 0.27;
      if (f > 0) g.box(0.8, 0.025, 0.76, 0, y, 0, '#e7dfcf');
      oldWindows(g, y + 0.08, 0.76, 0.361, 3, 0.09, 0.15, false);
      if (f > 0) g.box(0.2, 0.02, 0.08, 0, y + 0.06, 0.4, '#e7dfcf').box(0.2, 0.06, 0.01, 0, y + 0.08, 0.44, '#3d3a36');
    }
    g.panel(0.14, 0.2, 0.25, 0.05, 0.362, WOOD);
    g.box(0.82, 0.06, 0.78, 0, 1.17, 0, '#e7dfcf');
    chimney(g, -0.25, 1.23, -0.2, 0.14, 0.04); chimney(g, 0.25, 1.23, -0.2, 0.14, 0.04);
    return g.build();
  },
  'ticaret-1@1900': () => {
    // Mahalle bakkalı: ahşap vitrin, çizgili tente, tabela, önünde sandıklar
    const g = new GeoBuilder().box(0.72, 0.6, 0.66, 0, -0.55, 0, BASE);
    g.box(0.64, 0.4, 0.56, 0, 0.05, -0.02, WALL).roof(0.74, 0.22, 0.66, 0, 0.45, -0.02, ROOF_OLD);
    g.panel(0.5, 0.24, 0, 0.06, 0.262, WOOD).panel(0.42, 0.17, 0, 0.09, 0.265, '#e8c477', 1);
    for (let k = 0; k < 6; k++) g.add(new THREE.BoxGeometry(0.105, 0.02, 0.18).rotateX(0.4).translate(-0.27 + k * 0.105, 0.36, 0.33), k % 2 ? '#ffffff' : '#c8423a', CATI_DEGIL);
    g.box(0.36, 0.08, 0.02, 0, 0.42, 0.27, '#2f4f3a');
    for (const x of [-0.2, 0.2]) g.box(0.1, 0.06, 0.08, x, 0.05, 0.36, '#b98a52').box(0.08, 0.03, 0.06, x, 0.11, 0.36, x < 0 ? '#e0283c' : '#f2a23a');
    return g.build();
  },
  'ticaret-2@1900': () => {
    // İki katlı han: zeminde kemerli dükkânlar, üstte pencereler, korkuluklu düz çatı
    const g = new GeoBuilder().box(0.86, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.8, 0.72, 0.72, 0, 0.05, 0, WALL);
    for (let k = 0; k < 3; k++) {
      const x = -0.25 + k * 0.25;
      g.panel(0.16, 0.2, x, 0.06, 0.362, '#e3b45a', 1);
      g.add(new THREE.CircleGeometry(0.08, 10, 0, Math.PI).translate(x, 0.26, 0.362), '#e3b45a', 1);
    }
    g.box(0.84, 0.03, 0.76, 0, 0.38, 0, '#e7dfcf');
    oldWindows(g, 0.48, 0.8, 0.361, 4, 0.08, 0.15, false);
    g.box(0.84, 0.05, 0.76, 0, 0.77, 0, '#e7dfcf');
    for (let k = 0; k < 7; k++) g.box(0.03, 0.06, 0.03, -0.36 + k * 0.12, 0.82, 0.36, '#e7dfcf');
    return g.box(0.42, 0.07, 0.02, 0, 0.66, 0.372, '#7a2e22').build();
  },
  'ticaret-3@1900': () => {
    // Kubbeli çarşı / pasaj: üç kat, köşe kuleleri, ortada kubbe, saat
    const g = new GeoBuilder().box(0.92, 0.6, 0.9, 0, -0.55, 0, BASE);
    g.box(0.84, 0.96, 0.8, 0, 0.05, 0, WALL);
    for (let f = 0; f < 3; f++) { const y = 0.05 + f * 0.31; if (f) g.box(0.88, 0.03, 0.84, 0, y, 0, '#e7dfcf'); oldWindows(g, y + 0.1, 0.84, 0.401, 5, 0.07, 0.15, false); }
    g.panel(0.2, 0.26, 0, 0.05, 0.403, '#e3b45a', 1);
    g.box(0.88, 0.06, 0.84, 0, 1.01, 0, '#e7dfcf');
    for (const [x, z] of [[-0.38, 0.36], [0.38, 0.36], [-0.38, -0.36], [0.38, -0.36]]) g.box(0.12, 0.22, 0.12, x, 1.01, z, WALL).roof(0.14, 0.1, 0.14, x, 1.23, z, '#5d7d8c');
    g.cylinder(0.2, 0.12, 0, 1.07, 0, WALL, 12);
    dome(g, 0.2, 0, 1.19, 0, '#5d7d8c');
    return g.cylinder(0.02, 0.12, 0, 1.38, 0, '#c9a227', 6).build();
  },
  'sanayi-1@1900': () => {
    // Tuğla atölye: tepe pencereli beşik çatı, büyük ahşap kapı, küçük baca
    const g = new GeoBuilder().box(0.8, 0.6, 0.72, 0, -0.55, 0, BASE);
    g.box(0.72, 0.36, 0.64, 0, 0.05, 0, WALL).roof(0.8, 0.22, 0.72, 0, 0.41, 0, '#6f6b63');
    g.box(0.5, 0.06, 0.1, 0, 0.55, 0, '#cfe3f2');
    g.panel(0.26, 0.26, -0.14, 0.05, 0.322, WOOD).panel(0.012, 0.26, -0.14, 0.05, 0.324, '#4a2f1c');
    oldWindow(g, 0.2, 0.18, 0.322, 0.1, 0.12, false);
    return chimney(g, 0.26, 0.4, -0.2, 0.32, 0.045).build();
  },
  'sanayi-2@1900': () => {
    // Tuğla fabrika: iki kat kemerli pencereler, yüksek baca (beyaz bant)
    const g = new GeoBuilder().box(0.86, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.78, 0.6, 0.72, 0, 0.05, 0, WALL).box(0.82, 0.05, 0.76, 0, 0.65, 0, '#7a3a2a');
    for (const y of [0.12, 0.4]) for (let k = 0; k < 4; k++) {
      const x = -0.28 + k * 0.187;
      g.panel(0.09, 0.12, x, y, 0.362, '#e0b866', 1).add(new THREE.CircleGeometry(0.045, 8, 0, Math.PI).translate(x, y + 0.12, 0.362), '#e0b866', 1);
    }
    g.cylinder(0.08, 1.0, 0.26, 0.05, -0.24, BRICK, 10).cylinder(0.085, 0.06, 0.26, 0.85, -0.24, '#f1f1f1', 10).cylinder(0.09, 0.04, 0.26, 1.05, -0.24, '#3d3a36', 10);
    return g.build();
  },
  'sanayi-3@1900': () => {
    // Buharlı fabrika: uzun salon, iki yüksek baca, ayaklı su deposu
    const g = new GeoBuilder().box(0.92, 0.6, 0.9, 0, -0.55, 0, BASE);
    g.box(0.62, 0.55, 0.84, -0.14, 0.05, 0, WALL).roof(0.68, 0.24, 0.9, -0.14, 0.6, 0, '#6f6b63');
    for (let k = 0; k < 3; k++) g.panel(0.1, 0.16, -0.34 + k * 0.2, 0.18, 0.422, '#e0b866', 1);
    g.panel(0.2, 0.22, -0.14, 0.05, 0.424, WOOD);
    for (const z of [-0.28, 0.02]) g.cylinder(0.075, 1.25, 0.3, 0.05, z, BRICK, 10).cylinder(0.08, 0.05, 0.3, 1.0, z, '#f1f1f1', 10).cylinder(0.085, 0.04, 0.3, 1.3, z, '#3d3a36', 10);
    for (const [x, z] of [[0.22, 0.24], [0.38, 0.24], [0.22, 0.4], [0.38, 0.4]]) g.box(0.02, 0.36, 0.02, x, 0.05, z, '#4a4a4a');
    g.cylinder(0.11, 0.16, 0.3, 0.41, 0.32, '#8a6a4a', 10);
    return g.add(new THREE.ConeGeometry(0.12, 0.08, 10).translate(0.3, 0.61, 0.32), '#5a4a3a').build();
  },
} satisfies Record<string, () => THREE.BufferGeometry>);

/** Ön yüze n sıra pencere (gece yanar). */
function floors(g: GeoBuilder, w: number, d: number, from: number, step: number, count: number, per: number, color = GLASS, z = 0) {
  for (let f = 0; f < count; f++) {
    const gap = w / per;
    for (let k = 0; k < per; k++) g.panel(gap * 0.5, 0.11, -w / 2 + gap * (k + 0.5), from + f * step, z + d / 2 + 0.006, color, 1);
  }
}
const tree = (g: GeoBuilder, x: number, z: number, s = 1) => {
  g.cylinder(0.025 * s, 0.12 * s, x, 0, z, '#7a5534', 5);
  g.add(new THREE.IcosahedronGeometry(0.11 * s, 0).translate(x, 0.2 * s, z), '#4f9a3c');
};
export { BAYRAK };
function bez(g: GeoBuilder, w: number, h: number, x: number, y: number, z: number, direk: number, renk: string): GeoBuilder {
  return g.add(new THREE.BoxGeometry(w, h, 0.01).translate(x, y + h / 2, z), renk, BAYRAK.isaret + direk * BAYRAK.boy);
}
/** Duvara yapışık pencere levhası; rotY: yüzün baktığı yön (0 = +z). */
const yuzPencere = (g: GeoBuilder, x: number, y: number, z: number, rotY: number, w: number, h: number, color: string, glow = 0) =>
  g.add(new THREE.PlaneGeometry(w, h).rotateY(rotY).translate(x, y + h / 2, z), color, glow);
/** Yarım kubbe (çeyrek küre); rotY: açık değil, dışa bakan yüzün yönü (0 = +z). */
const yarimKubbe = (g: GeoBuilder, r: number, x: number, y: number, z: number, rotY: number, color: string, seg = 16) =>
  g.add(new THREE.SphereGeometry(r, seg, Math.max(3, seg / 3), 0, Math.PI, 0, Math.PI / 2).scale(1, 0.85, 1).rotateY(rotY).translate(x, y, z), color);
/** Ayrıntılı minare (Not 121): kaide, gövde, şerefeler (korkuluklu), petek, külah ve alem. */
const minareAyrinti = (g: GeoBuilder, x: number, z: number, h: number, color: string, serefe: number, r: number) => {
  g.box(r * 2.6, 0.14, r * 2.6, x, 0.02, z, color);
  g.cylinder(r, h, x, 0.02, z, color, 10);
  for (let k = 0; k < serefe; k++) {
    const y = 0.02 + h * (serefe === 1 ? 0.7 : 0.56 + (k * 0.3) / (serefe - 1));
    g.cylinder(r * 1.7, 0.025, x, y, z, color, 10).cylinder(r * 1.75, 0.035, x, y + 0.025, z, '#d6cdbd', 10);
  }
  g.cylinder(r * 0.85, 0.08, x, 0.02 + h, z, color, 10);
  g.add(new THREE.ConeGeometry(r * 1.1, 0.3, 10).translate(x, 0.02 + h + 0.08 + 0.15, z), '#7f8c96');
  g.cylinder(0.006, 0.06, x, 0.02 + h + 0.38, z, '#c9b26a', 4);
};
const dome = (g: GeoBuilder, r: number, x: number, y: number, z: number, color: string, seg = 12) =>
  g.add(new THREE.SphereGeometry(r, seg, seg / 2, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, y, z), color);

/**
 * 1950'ler (Not 2, 40): pastel sıva, düz ya da hafif eğik çatı, balkon şeritleri, neon tabelalar.
 * Anahtar `<model>@1950`. Duvar beyaz: `PALET_1950` (render/duvarRenk.ts) ile boyanır.
 */
const BALCONY = '#f4f1ea';
const NEON = '#ff5fa2';
function balconies(g: GeoBuilder, y0: number, step: number, n: number, w: number, d: number) {
  for (let f = 0; f < n; f++) g.box(w * 0.86, 0.025, 0.08, 0, y0 + f * step, d / 2 + 0.04, BALCONY).box(w * 0.86, 0.05, 0.01, 0, y0 + f * step + 0.025, d / 2 + 0.08, '#c9c4b8');
}
Object.assign(MODELS, {
  'konut-1@1950': () => {
    // Tek katlı bungalov: alçak eğik çatı, geniş pencere, yanda garaj, çiçek kutusu
    const g = new GeoBuilder().box(0.66, 0.6, 0.58, 0, -0.55, 0, BASE);
    g.box(0.44, 0.3, 0.46, -0.08, 0.05, 0, WALL).box(0.2, 0.22, 0.42, 0.24, 0.05, -0.02, '#e9e4d8');
    g.add(new THREE.BoxGeometry(0.66, 0.04, 0.58).rotateX(0.12).translate(0, 0.4, 0), '#5f7f8f');
    g.panel(0.2, 0.12, -0.14, 0.15, 0.236, GLASS, 1).panel(0.09, 0.2, 0.06, 0.05, 0.236, '#c2563b');
    g.panel(0.16, 0.16, 0.24, 0.05, 0.196, '#d8d3c8');
    g.box(0.2, 0.03, 0.04, -0.14, 0.12, 0.25, '#e0283c');
    return g.build();
  },
  'konut-2@1950': () => {
    // Dört katlı apartman: balkon şeritleri, düz çatı, merdiven camı
    const g = new GeoBuilder().box(0.7, 0.6, 0.62, 0, -0.55, 0, BASE);
    g.box(0.64, 0.9, 0.56, 0, 0.05, 0, WALL).box(0.68, 0.04, 0.6, 0, 0.95, 0, '#d8d2c6');
    for (let f = 0; f < 4; f++) windowsRow(g, 0.12 + f * 0.21, 0.64, 0.56, 3, '#7fb0cf');
    balconies(g, 0.27, 0.21, 3, 0.64, 0.56);
    g.panel(0.1, 0.7, 0.26, 0.15, 0.286, '#a9cfe3', 1).panel(0.12, 0.14, 0, 0.05, 0.286, '#5a4632');
    return g.build();
  },
  'konut-3@1950': () => {
    // Modernist blok: yatay pencere bantları, pilotiler, çatıda su deposu
    const g = new GeoBuilder().box(0.84, 0.6, 0.84, 0, -0.55, 0, BASE);
    for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) g.box(0.05, 0.16, 0.05, x, 0.05, z, '#b9b3a6');
    g.box(0.5, 0.16, 0.4, 0, 0.05, 0, '#8a949c').panel(0.2, 0.12, 0, 0.05, 0.201, GLASS, 1);
    g.box(0.8, 1.2, 0.72, 0, 0.21, 0, WALL).box(0.84, 0.04, 0.76, 0, 1.41, 0, '#d8d2c6');
    for (let f = 0; f < 5; f++) g.panel(0.7, 0.1, 0, 0.28 + f * 0.22, 0.366, '#7fb0cf', 1);
    balconies(g, 0.25, 0.22, 5, 0.8, 0.72);
    g.cylinder(0.08, 0.16, 0.2, 1.45, -0.15, '#c9c4b8', 8);
    return g.build();
  },
  'ticaret-1@1950': () => {
    // Köşe dükkânı: geniş vitrin, çizgili tente, yuvarlak neon tabela
    const g = new GeoBuilder().box(0.72, 0.6, 0.66, 0, -0.55, 0, BASE);
    g.box(0.66, 0.44, 0.6, 0, 0.05, 0, WALL).box(0.7, 0.05, 0.64, 0, 0.49, 0, '#3f8f8f');
    g.panel(0.54, 0.22, -0.02, 0.07, 0.301, '#a9cfe3', 1);
    for (let k = 0; k < 6; k++) g.add(new THREE.BoxGeometry(0.11, 0.025, 0.2).rotateX(0.35).translate(-0.275 + k * 0.11, 0.35, 0.38), k % 2 ? '#ffffff' : '#3f8f8f');
    g.cylinder(0.1, 0.02, 0.2, 0.55, 0.25, NEON, 12).panel(0.14, 0.06, 0.2, 0.57, 0.27, '#ffffff', 1);
    return g.build();
  },
  'ticaret-2@1950': () => {
    // Lokanta: yuvarlak köşe, krom şerit, büyük camlar, çatıda yazı
    const g = new GeoBuilder().box(0.86, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.66, 0.46, 0.74, -0.07, 0.05, 0, WALL).cylinder(0.14, 0.46, 0.26, 0.05, 0.23, '#ffffff', 12);
    g.box(0.8, 0.04, 0.76, 0, 0.27, 0.01, '#c9ccd0');
    g.panel(0.6, 0.16, -0.08, 0.08, 0.371, '#a9cfe3', 1).panel(0.6, 0.12, -0.08, 0.31, 0.371, '#a9cfe3', 1);
    g.box(0.7, 0.04, 0.78, -0.03, 0.51, 0, '#c2563b');
    g.box(0.5, 0.14, 0.03, -0.08, 0.55, 0.2, '#ffd23f').panel(0.42, 0.08, -0.08, 0.58, 0.216, NEON, 1);
    return g.build();
  },
  'ticaret-3@1950': () => {
    // Büyük mağaza: kademeli kule, dikey neon tabela, saat
    const g = new GeoBuilder().box(0.82, 0.6, 0.82, 0, -0.55, 0, BASE);
    g.box(0.76, 0.5, 0.74, 0, 0.05, 0, WALL).box(0.8, 0.04, 0.78, 0, 0.55, 0, '#c9ccd0');
    g.panel(0.66, 0.24, 0, 0.1, 0.371, '#a9cfe3', 1);
    g.box(0.58, 0.8, 0.56, 0, 0.59, -0.04, WALL).box(0.62, 0.04, 0.6, 0, 1.39, -0.04, '#c9ccd0');
    for (let f = 0; f < 3; f++) g.panel(0.5, 0.12, 0, 0.68 + f * 0.24, 0.241, '#7fb0cf', 1);
    g.box(0.34, 0.36, 0.3, 0, 1.43, -0.06, WALL).panel(0.16, 0.16, 0, 1.52, 0.091, '#ffffff', 1);
    g.box(0.04, 0.8, 0.12, 0.33, 0.6, 0.2, '#2b2b2b').panel(0.03, 0.72, 0.33, 0.64, 0.262, NEON, 1);
    return g.build();
  },
  'sanayi-1@1950': () => {
    // Atölye: testere dişi çatı, beton duvar, açık kapı
    const g = new GeoBuilder().box(0.8, 0.6, 0.72, 0, -0.55, 0, BASE);
    g.box(0.74, 0.34, 0.66, 0, 0.05, 0, WALL);
    for (let k = 0; k < 3; k++) {
      g.add(new THREE.BoxGeometry(0.25, 0.03, 0.66).rotateZ(0.6).translate(-0.24 + k * 0.245, 0.47, 0), '#6b6560');
      g.add(new THREE.BoxGeometry(0.01, 0.13, 0.64).translate(-0.24 + k * 0.245 + 0.1, 0.45, 0), '#a9cfe3', 1);
    }
    g.panel(0.26, 0.24, -0.15, 0.05, 0.336, '#4a4f57').panel(0.12, 0.08, 0.2, 0.25, 0.336, GLASS, 1);
    return g.build();
  },
  'sanayi-2@1950': () => {
    // Fabrika: beton ve tuğla, yüksek su deposu, tek baca
    const g = new GeoBuilder().box(0.86, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.8, 0.52, 0.74, 0, 0.05, 0, WALL).box(0.84, 0.05, 0.78, 0, 0.57, 0, '#6b6560');
    g.panel(0.6, 0.1, 0, 0.36, 0.371, '#a9cfe3', 1);
    for (const [x, z] of [[-0.3, -0.3], [-0.16, -0.3], [-0.3, -0.16], [-0.16, -0.16]]) g.box(0.02, 0.3, 0.02, x, 0.62, z, '#5a5a52');
    g.cylinder(0.12, 0.16, -0.23, 0.92, -0.23, '#8a949c', 10).add(new THREE.ConeGeometry(0.13, 0.08, 10).translate(-0.23, 1.12, -0.23), '#6b6560');
    g.cylinder(0.06, 0.7, 0.25, 0.62, -0.2, '#a9553c', 8).cylinder(0.068, 0.05, 0.25, 1.28, -0.2, '#3d3a36', 8);
    return g.panel(0.28, 0.28, -0.12, 0.05, 0.371, '#4a4f57').build();
  },
  'sanayi-3@1950': () => {
    // Büyük tesis: iki gaz tankı, iki baca, boru köprüsü
    const g = new GeoBuilder().box(0.92, 0.6, 0.9, 0, -0.55, 0, BASE);
    g.box(0.56, 0.66, 0.84, -0.16, 0.05, 0, WALL).box(0.6, 0.05, 0.88, -0.16, 0.71, 0, '#6b6560');
    oldWindows(g, 0.35, 0.5, 0.421, 4, 0.08, 0.18, false);
    g.add(new THREE.SphereGeometry(0.14, 12, 8).translate(0.3, 0.3, -0.22), '#d9d6cf').cylinder(0.03, 0.18, 0.3, 0.05, -0.22, '#8a949c', 6);
    g.add(new THREE.SphereGeometry(0.14, 12, 8).translate(0.3, 0.3, 0.18), '#d9d6cf').cylinder(0.03, 0.18, 0.3, 0.05, 0.18, '#8a949c', 6);
    g.box(0.36, 0.03, 0.03, 0.12, 0.5, -0.02, '#8a949c');
    chimney(g, -0.32, 0.76, -0.28, 0.7, 0.06, '#c8553f'); chimney(g, -0.12, 0.76, -0.28, 0.55, 0.05, '#c8553f');
    return g.panel(0.3, 0.3, -0.16, 0.05, 0.421, '#4a4f57').build();
  },
} satisfies Record<string, () => THREE.BufferGeometry>);

/**
 * Hizmet binası modelleri. Ölçüler kare cinsinden; n×n alanın ortası orijindir, ön yüz +z (yola dönük).
 * Ayırt edici biçimler: çocuk binayı simgesinden önce şeklinden tanısın.
 */
/** Çağ değil, yapının hâli olan model ekleri (`@kis` gibi): her çağda yüklenir. Yeni hâl buraya yazılmazsa model görünmez. */
/** Hastanenin H levhası. */
const HASTANE_MAVI = '#2f6fb8';

/** Sağlık yapılarının işareti: öne bakan kırmızı kalp; (x, y) ortası, b boyu. */
function kalp(g: GeoBuilder, x: number, y: number, z: number, b: number): GeoBuilder {
  return g.add(kalpGeo(b).translate(x, y, z), '#e2574c');
}

export const HAL_EKI = ['gol', 'kirsal', 'tamam', 'kis', 'kapali', 'cicek'];

export const SERVICE_MODELS: Record<string, () => THREE.BufferGeometry> = {
  'hizmet-park': () => {
    const g = new GeoBuilder().box(0.96, 0.6, 0.96, 0, -0.58, 0, '#8fbf6a');
    g.box(0.96, 0.02, 0.14, 0, 0.02, 0, '#e3d6b4').box(0.14, 0.02, 0.96, 0, 0.02, 0, '#e3d6b4');
    tree(g, -0.28, -0.28, 1.2); tree(g, 0.28, -0.3); tree(g, -0.3, 0.28); tree(g, 0.3, 0.3, 1.1);
    g.cylinder(0.1, 0.05, 0, 0.02, 0, '#9fb8c8', 10).cylinder(0.08, 0.02, 0, 0.07, 0, '#6fb6e0', 10); // havuz
    return g.box(0.18, 0.04, 0.05, 0.2, 0.05, 0.12, '#8a5a3a').build(); // bank
  },
  'hizmet-okul': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#cfe3b4');
    g.box(1.3, 0.62, 0.55, -0.2, 0.02, -0.45, '#f2b65a').box(1.36, 0.05, 0.6, -0.2, 0.64, -0.45, '#c9583a');
    g.box(0.5, 0.62, 0.9, 0.55, 0.02, -0.1, '#f2b65a').box(0.56, 0.05, 0.96, 0.55, 0.64, -0.1, '#c9583a');
    floors(g, 1.3, 0.55, 0.12, 0.27, 2, 6, GLASS, -0.45);
    g.panel(0.22, 0.26, -0.2, 0.02, -0.165, DARK);
    g.box(0.9, 0.015, 0.55, -0.35, 0.02, 0.45, '#e07a3f'); // oyun alanı
    g.cylinder(0.012, 0.9, -0.85, 0.02, 0.75, '#dcdcdc', 5); bez(g, 0.22, 0.13, -0.74, 0.76, 0.75, 0.9, '#e8412c');
    tree(g, 0.6, 0.65); tree(g, 0.25, 0.75, 0.9);
    return g.build();
  },
  'hizmet-lise': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#cfe3b4');
    g.box(1.6, 0.9, 0.7, 0, 0.02, -0.35, '#b8674d').box(1.66, 0.05, 0.76, 0, 0.92, -0.35, '#7d3f2f');
    floors(g, 1.6, 0.7, 0.12, 0.27, 3, 8, GLASS, -0.35);
    g.box(0.3, 0.3, 0.1, 0, 0.92, -0.05, '#e8e1d3').cylinder(0.08, 0.02, 0, 1.06, 0.0, '#ffffff', 12);
    g.panel(0.26, 0.28, 0, 0.02, 0.006, DARK);
    g.box(1.2, 0.015, 0.6, 0, 0.02, 0.55, '#3f9e5f').box(1.2, 0.016, 0.03, 0, 0.022, 0.55, '#ffffff'); // spor sahası
    return g.build();
  },
  'hizmet-universite': () => {
    const g = new GeoBuilder().box(2.9, 0.59, 2.9, 0, -0.58, 0, BASE).box(2.88, 0.02, 2.88, 0, 0, 0, '#b9d99a');
    g.box(1.4, 1.0, 0.9, 0, 0.02, -0.6, '#ece4d2').roof(1.5, 0.35, 1.0, 0, 1.02, -0.6, '#8a8577');
    for (let k = 0; k < 6; k++) g.cylinder(0.05, 0.8, -0.55 + k * 0.22, 0.02, -0.1, '#f7f2e6', 8);
    g.box(1.4, 0.08, 0.18, 0, 0.82, -0.1, '#f7f2e6');
    g.box(0.6, 0.7, 1.6, -1.05, 0.02, 0.2, '#ece4d2').box(0.6, 0.7, 1.6, 1.05, 0.02, 0.2, '#ece4d2');
    g.box(0.64, 0.05, 1.64, -1.05, 0.72, 0.2, '#8a8577').box(0.64, 0.05, 1.64, 1.05, 0.72, 0.2, '#8a8577');
    floors(g, 1.4, 0.9, 0.15, 0.3, 2, 6, GLASS, -0.6);
    dome(g, 0.3, 0, 1.2, -0.6, '#7fa7b8');
    g.box(1.0, 0.02, 1.0, 0, 0.02, 0.85, '#e3d6b4');
    tree(g, -0.5, 1.1); tree(g, 0.5, 1.1); tree(g, -1.1, 1.2, 1.2); tree(g, 1.1, 1.2, 1.2);
    return g.build();
  },
  /** SORULAR 207: laboratuvar, gözlem kubbesi, montaj atölyesi ve çanak anten. */
  'hizmet-teknoloji': () => {
    const g = new GeoBuilder().box(2.92, 0.59, 2.92, 0, -0.58, 0, BASE).box(2.88, 0.02, 2.88, 0, 0, 0, '#cfd6cf');
    g.box(1.7, 0.78, 1.05, -0.45, 0.02, -0.75, '#eef2f4').box(1.74, 0.08, 1.09, -0.45, 0.8, -0.75, '#2f6fb8');
    for (let q = 0; q < 2; q++) for (let k = 0; k < 5; k++) g.panel(0.26, 0.2, -1.09 + k * 0.32, 0.27 + q * 0.32, -0.222, GLASS, 1);
    g.cylinder(0.36, 0.16, -0.8, 0.88, -0.8, '#dfe5e8', 16);
    dome(g, 0.36, -0.8, 1.04, -0.8, '#f6f8f9', 18);
    g.add(new THREE.BoxGeometry(0.09, 0.34, 0.05).rotateX(-0.75).translate(-0.8, 1.27, -0.56), '#33404a');
    // Montaj atölyesi: büyük kapı, kırmızı çatı
    g.box(0.9, 0.58, 1.55, 0.9, 0.02, 0.3, '#f7efe2').box(0.95, 0.07, 1.6, 0.9, 0.6, 0.3, '#e2483d');
    g.box(0.62, 0.42, 0.03, 0.9, 0.02, 1.08, '#5b6670').box(0.62, 0.02, 0.035, 0.9, 0.16, 1.08, '#8d9aa3').box(0.62, 0.02, 0.035, 0.9, 0.3, 1.08, '#8d9aa3');
    // Çanak anten
    g.cylinder(0.06, 0.34, -0.85, 0.02, 0.6, '#8d9499', 10);
    // Sığ çanak: dışı gri, içi beyaz; odağında kırmızı alıcı
    const canak = (r: number, ters: boolean) => {
      const c = new THREE.SphereGeometry(r, 18, 4, 0, Math.PI * 2, 0, 0.8);
      if (ters) { c.index!.array.reverse(); c.computeVertexNormals(); }
      return c.translate(0, -r, 0).rotateX(Math.PI + 1.0).rotateY(0.15).translate(-0.85, 0.52, 0.56);
    };
    g.add(canak(0.6, false), '#9fb0ba').add(canak(0.59, true), '#ffffff');
    g.add(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 5).translate(0, 0.17, 0).rotateX(1.0).rotateY(0.15).translate(-0.85, 0.52, 0.56), '#5b6670');
    g.add(new THREE.SphereGeometry(0.045, 8, 6).translate(0, 0.35, 0).rotateX(1.0).rotateY(0.15).translate(-0.85, 0.52, 0.56), '#e2483d');
    tree(g, -0.1, 1.15); tree(g, -1.25, 1.2); tree(g, 0.15, 0.35);
    return g.build();
  },
  /** SORULAR 207: fırlatma rampası; roketi FirlatmaView ortaya koyar. */
  'hizmet-firlatma': () => {
    const g = new GeoBuilder().box(2.92, 0.59, 2.92, 0, -0.58, 0, BASE).box(2.88, 0.02, 2.88, 0, 0, 0, '#c9ccce');
    g.cylinder(0.85, 0.06, 0, 0.02, 0, '#8d9499', 32).cylinder(0.3, 0.045, 0, 0.075, 0, '#5b6670', 20);
    g.add(new THREE.TorusGeometry(0.85, 0.03, 6, 32).rotateX(Math.PI / 2).translate(0, 0.085, 0), '#f2c230');
    // Servis kulesi: kırmızı beyaz kafes ve rokete uzanan kol
    for (const [a, c] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) g.box(0.035, 1.75, 0.035, -0.52 + a, 0.05, c, '#d9553f');
    for (let q = 0; q < 7; q++) g.box(0.28, 0.025, 0.28, -0.52, 0.23 + q * 0.25, 0, q % 2 ? '#f4f4f0' : '#d9553f');
    g.box(0.2, 0.04, 0.08, -0.29, 1.2, 0, '#8d9499');
    // Kumanda odası ve yakıt küreleri
    g.box(0.8, 0.38, 0.55, 0.95, 0.02, 1.0, '#e8edf0').box(0.84, 0.08, 0.59, 0.95, 0.4, 1.0, '#2f6fb8');
    for (let q = 0; q < 3; q++) g.panel(0.16, 0.14, 0.71 + q * 0.24, 0.16, 1.278, GLASS, 1);
    for (const z of [-0.95, -0.37]) { g.cylinder(0.05, 0.16, 1.05, 0.02, z, '#8d9499'); g.add(new THREE.SphereGeometry(0.24, 16, 10).translate(1.05, 0.33, z), '#f3f5f6'); }
    return g.build();
  },
  'hizmet-hastane': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#cfd6d9');
    g.box(1.5, 1.3, 0.9, 0, 0.02, -0.3, '#f7f7f4').box(1.54, 0.04, 0.94, 0, 1.32, -0.3, '#d9dde0');
    floors(g, 1.5, 0.9, 0.15, 0.27, 4, 7, '#7fb3d5', -0.3);
    g.box(0.6, 0.45, 0.4, 0, 0.02, 0.35, '#f7f7f4').box(0.7, 0.04, 0.5, 0, 0.47, 0.35, '#e8412c'); // acil girişi
    g.panel(0.3, 0.25, 0, 0.02, 0.556, '#86b7d6', 1);
    // Çatının ön kenarında ve üstünde H levhası (kırmızı haç korunan işaret, kullanılmaz)
    g.box(0.44, 0.44, 0.05, 0, 1.36, 0.1, HASTANE_MAVI).add(harfH(0.32).translate(0, 1.58, 0.127), '#ffffff');
    g.box(0.5, 0.03, 0.5, 0, 1.36, -0.38, HASTANE_MAVI).add(harfH(0.36).rotateX(-Math.PI / 2).translate(0, 1.393, -0.38), '#ffffff');
    return g.build();
  },
  'hizmet-saglikOcagi': () => {
    // Küçük, düz çatılı mahalle sağlık yapısı: çatıda kalpli levha (kırmızı haç korunan işaret, kullanılmaz), önünde bank
    const g = new GeoBuilder().box(0.96, 0.6, 0.96, 0, -0.58, 0, '#d5dadc');
    g.box(0.74, 0.38, 0.5, 0, 0.02, -0.16, '#f7f7f4').box(0.78, 0.04, 0.54, 0, 0.4, -0.16, '#4fae9b').box(0.745, 0.06, 0.505, 0, 0.1, -0.16, '#4fae9b');
    g.box(0.3, 0.3, 0.1, -0.16, 0.02, 0.12, '#eef4f3').box(0.36, 0.03, 0.2, -0.16, 0.3, 0.16, '#4fae9b').panel(0.16, 0.24, -0.16, 0.02, 0.172, '#86b7d6', 1);
    for (const x of [0.1, 0.26]) g.panel(0.1, 0.14, x, 0.2, 0.092, '#86b7d6', 1);
    g.box(0.26, 0.24, 0.03, 0.2, 0.44, 0.06, '#ffffff');
    kalp(g, 0.2, 0.56, 0.076, 0.075);
    g.box(0.2, 0.02, 0.07, 0.28, 0.09, 0.3, '#b9834f').box(0.02, 0.07, 0.06, 0.2, 0.02, 0.3, '#6b6b6b').box(0.02, 0.07, 0.06, 0.36, 0.02, 0.3, '#6b6b6b');
    g.box(0.18, 0.1, 0.1, -0.36, 0.02, 0.36, '#5da04a').box(0.18, 0.1, 0.1, 0.38, 0.02, 0.4, '#5da04a');
    return g.build();
  },
  'hizmet-itfaiye': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#b8b4ab');
    g.box(1.3, 0.7, 1.0, -0.15, 0.02, -0.25, '#d64532').box(1.36, 0.05, 1.06, -0.15, 0.72, -0.25, '#8f2a1f');
    for (let k = 0; k < 3; k++) g.panel(0.32, 0.4, -0.55 + k * 0.4, 0.02, 0.256, '#e8e4da'); // garaj kapıları
    g.panel(1.1, 0.1, -0.15, 0.52, 0.256, '#ffffff');
    g.box(0.35, 1.4, 0.35, 0.7, 0.02, -0.55, '#d64532').box(0.42, 0.06, 0.42, 0.7, 1.42, -0.55, '#8f2a1f'); // kule
    return g.build();
  },
  'hizmet-polis': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#b8b4ab');
    g.box(1.4, 0.75, 0.9, 0, 0.02, -0.3, '#e9edf2').box(1.44, 0.05, 0.94, 0, 0.77, -0.3, '#2c4f8a');
    g.box(1.41, 0.1, 0.91, 0, 0.5, -0.3, '#2f6fd0');
    floors(g, 1.4, 0.9, 0.14, 0.3, 2, 6, GLASS, -0.3);
    g.panel(0.26, 0.3, 0, 0.02, 0.156, DARK);
    g.box(0.16, 0.08, 0.1, 0.45, 0.82, -0.3, '#3f8cff').box(0.16, 0.08, 0.1, 0.62, 0.82, -0.3, '#ff3b2f'); // tepe lambası
    g.box(1.2, 0.015, 0.5, 0, 0.02, 0.55, '#6b7178'); // otopark
    return g.build();
  },
  'hizmet-belediye': () => {
    const yeni = KAMU_MODEL.belediye, cati = yeni ? '#a4523a' : '#b9ad94'; // yakın modelin kiremidiyle aynı: yaklaşınca renk atlamasın
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#e3d6b4');
    g.box(1.5, 0.85, 1.0, 0, 0.02, -0.3, '#efe6d2').box(1.56, 0.06, 1.06, 0, 0.87, -0.3, cati);
    for (let k = 0; k < 5; k++) g.cylinder(0.05, 0.7, -0.5 + k * 0.25, 0.02, 0.25, '#faf6ec', 8);
    g.box(1.3, 0.1, 0.2, 0, 0.72, 0.25, '#faf6ec').roof(1.3, 0.2, 0.25, 0, 0.82, 0.25, cati);
    g.box(0.36, 0.5, 0.36, 0, 0.93, -0.35, '#efe6d2'); // saat kulesi
    if (yeni) g.add(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 12).rotateX(Math.PI / 2).translate(0, 1.2, -0.165), '#ffffff'); else g.cylinder(0.1, 0.02, 0, 1.15, -0.165, '#ffffff', 12);
    dome(g, 0.2, 0, 1.43, -0.35, '#7d9a8a');
    g.cylinder(0.012, 0.7, 0.8, 0.02, 0.75, '#dcdcdc', 5); bez(g, 0.2, 0.12, 0.9, 0.58, 0.75, 0.7, '#e8412c');
    return g.build();
  },
  'hizmet-banka': () => {
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE);
    g.box(0.8, 0.7, 0.7, 0, 0.02, -0.06, '#d9d2c2').roof(0.86, 0.18, 0.76, 0, 0.72, -0.06, '#9e9584');
    for (let k = 0; k < 4; k++) g.cylinder(0.035, 0.55, -0.27 + k * 0.18, 0.02, 0.33, '#f4efe3', 8);
    g.box(0.8, 0.07, 0.12, 0, 0.57, 0.33, '#f4efe3');
    g.panel(0.2, 0.3, 0, 0.02, 0.296, '#86b7d6', 1);
    return g.build();
  },
  // Not 37: postane (sarı tabelalı küçük bina, önünde posta kutusu)
  'hizmet-postane': () => {
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE);
    g.box(0.78, 0.55, 0.62, 0, 0.02, -0.08, '#efe7d6').roof(0.86, 0.2, 0.7, 0, 0.57, -0.08, '#c0563a');
    g.box(0.5, 0.12, 0.02, 0, 0.38, 0.235, '#f2c230');
    g.panel(0.18, 0.28, 0, 0.02, 0.231, '#86b7d6', 1).panel(0.14, 0.14, -0.25, 0.2, 0.231, '#86b7d6').panel(0.14, 0.14, 0.25, 0.2, 0.231, '#86b7d6');
    g.box(0.1, 0.18, 0.08, 0.3, 0.02, 0.36, '#f2c230').box(0.1, 0.03, 0.08, 0.3, 0.2, 0.36, '#2f5fb8'); // posta kutusu
    return g.build();
  },
  // Not 37: kargo deposu (geniş depo, yükleme kapıları, önde kamyonet)
  'hizmet-kargo': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#b8b4ab');
    g.box(1.6, 0.6, 1.0, 0, 0.02, -0.35, '#d7d2c6').roof(1.66, 0.18, 1.06, 0, 0.62, -0.35, '#7d8790');
    for (const x of [-0.5, 0, 0.5]) g.panel(0.36, 0.38, x, 0.02, 0.151, '#8a8f96').box(0.38, 0.03, 0.04, x, 0.42, 0.17, '#d9822b');
    g.box(0.6, 0.12, 0.02, -0.4, 0.5, 0.151, '#d9822b');
    g.box(0.24, 0.24, 0.42, 0.55, 0.04, 0.6, '#d9822b').box(0.24, 0.16, 0.16, 0.55, 0.04, 0.88, '#f2f2ee'); // kamyonet
    for (const [x, z] of [[-0.6, 0.55], [-0.4, 0.55], [-0.5, 0.75]]) g.box(0.16, 0.14, 0.16, x, 0.02, z, '#c79a5b'); // koliler
    return g.build();
  },
  // Not 74: liman (ön +z yol tarafı, arka -z su tarafı): ambar, renkli konteyner yığınları, rıhtım vinci, babalar
  'hizmet-liman': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#a9adb0');
    g.box(1.3, 0.42, 0.5, -0.2, 0.02, 0.6, '#cfd5d8').roof(1.36, 0.14, 0.56, -0.2, 0.44, 0.6, '#3e6f9a'); // ambar
    for (const x of [-0.6, -0.2, 0.2]) g.panel(0.26, 0.3, x, 0.02, 0.851, '#7d8790');
    g.box(0.5, 0.1, 0.02, -0.2, 0.33, 0.852, '#2f6fb0'); // tabela
    const renk = ['#d0433a', '#2f6fb0', '#e8a23a', '#3f9b4a', '#e4e1d6', '#8b4fa0'];
    let n = 0;
    for (const [x, z, kat] of [[-0.55, 0.05, 2], [-0.55, -0.25, 3], [0.05, 0.05, 1], [0.05, -0.25, 2], [0.55, 0.15, 2]] as const)
      for (let k = 0; k < kat; k++) g.box(0.5, 0.14, 0.24, x, 0.02 + k * 0.145, z, renk[n++ % renk.length]); // konteyner
    g.box(1.9, 0.04, 0.16, 0, 0.0, -0.87, '#cfc9bd'); // rıhtım kenarı
    for (const x of [-0.7, -0.1, 0.5]) g.cylinder(0.035, 0.06, x, 0.02, -0.86, '#2f2f33', 6); // babalar
    // Rıhtım vinci: iki ayak, üst kiriş, suya uzanan kol
    for (const x of [0.45, 0.85]) g.box(0.06, 0.95, 0.06, x, 0.02, -0.55, '#e8a23a').box(0.06, 0.95, 0.06, x, 0.02, -0.25, '#e8a23a');
    g.box(0.5, 0.08, 0.4, 0.65, 0.97, -0.4, '#e8a23a').box(0.12, 0.06, 1.1, 0.65, 1.02, -0.75, '#e8a23a');
    g.box(0.16, 0.12, 0.16, 0.65, 0.88, -0.85, '#45494e').box(0.01, 0.3, 0.01, 0.65, 0.58, -0.85, '#2f2f33');
    return g.build();
  },
  'hizmet-liman@1900': () => {
    // Eski liman: taş ambar, ahşap rıhtım, ahşap vinç (bumba), fıçı ve sandıklar
    const g = base2('#bdb6a6');
    g.box(1.2, 0.55, 0.55, -0.25, 0.02, 0.55, BRICK).roof(1.3, 0.3, 0.65, -0.25, 0.57, 0.55, ROOF_OLD);
    g.panel(0.36, 0.38, -0.25, 0.02, 0.83, WOOD);
    oldRow(g, -0.25, 0.42, 1.0, 0.83, 4, 0.08, 0.08, false);
    g.box(1.9, 0.05, 0.7, 0, 0.0, -0.6, '#8a6a46'); // ahşap rıhtım
    for (const [x, z] of [[-0.6, -0.1], [-0.45, -0.05], [-0.52, 0.12], [0.1, -0.05]]) g.cylinder(0.07, 0.15, x, 0.02, z, '#7a5230', 8); // fıçılar
    for (const [x, z] of [[0.3, 0.1], [0.48, 0.12], [0.39, 0.28]]) g.box(0.16, 0.14, 0.16, x, 0.02, z, '#a07848');
    g.cylinder(0.04, 0.8, 0.7, 0.05, -0.5, WOOD, 6); // direk
    g.box(0.05, 0.05, 0.75, 0.7, 0.72, -0.78, WOOD).box(0.01, 0.3, 0.01, 0.7, 0.42, -1.1, '#3d3a36'); // bumba ve halat
    for (const x of [-0.7, -0.1]) g.cylinder(0.035, 0.07, x, 0.05, -0.9, '#3d3a36', 6);
    return g.build();
  },
  // Not 56: geri dönüşüm merkezi (yeşil çatılı tesis, renkli kumbaralar, kâğıt ve şişe balyaları)
  'hizmet-geridonusum': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#b8b4ab');
    g.box(1.3, 0.55, 0.9, -0.2, 0.02, -0.42, '#e4e1d6').roof(1.36, 0.2, 0.96, -0.2, 0.57, -0.42, '#3f9b4a');
    g.panel(0.42, 0.36, -0.45, 0.02, 0.031, '#7d8790').panel(0.3, 0.2, 0.15, 0.22, 0.031, '#86b7d6', 1);
    g.box(0.34, 0.34, 0.03, 0.15, 0.6, 0.04, '#3f9b4a').box(0.2, 0.2, 0.02, 0.15, 0.67, 0.06, '#ffffff'); // ♻ tabela
    const kumbara = ['#2f7fd6', '#f2c230', '#3f9b4a', '#e8412c'];
    kumbara.forEach((c, k) => g.box(0.22, 0.3, 0.22, -0.7 + k * 0.3, 0.02, 0.5, c).box(0.24, 0.03, 0.24, -0.7 + k * 0.3, 0.32, 0.5, '#2f3a40'));
    for (const [x, z, c] of [[0.6, -0.55, '#c7b48a'], [0.6, -0.25, '#c7b48a'], [0.82, -0.4, '#8fc7e8']] as const) g.box(0.2, 0.18, 0.22, x, 0.02, z, c); // balyalar
    g.box(0.24, 0.26, 0.46, 0.7, 0.04, 0.42, '#3f9b4a').box(0.24, 0.18, 0.16, 0.7, 0.04, 0.73, '#f2f2ee'); // kamyon
    return g.build();
  },
  // Not 56: hayvan barınağı (sıcak renkli ev, pati tabelası, çitli bahçe, köpek kulübesi)
  'hizmet-barinak': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#7fb35a');
    g.box(1.0, 0.5, 0.7, -0.4, 0.02, -0.5, '#f0c987').roof(1.08, 0.26, 0.78, -0.4, 0.52, -0.5, '#c0583c');
    g.panel(0.2, 0.3, -0.55, 0.02, -0.149, '#8a5a3a').panel(0.24, 0.18, -0.2, 0.18, -0.149, '#86b7d6', 1);
    g.box(0.3, 0.3, 0.03, -0.4, 0.82, -0.14, '#ffffff').box(0.12, 0.1, 0.02, -0.4, 0.88, -0.12, '#c0583c'); // pati tabela
    for (const x of [-0.47, -0.33]) g.box(0.05, 0.05, 0.02, x, 0.98, -0.12, '#c0583c');
    // çitli bahçe
    for (let k = 0; k <= 6; k++) { g.box(0.04, 0.2, 0.04, -0.85 + k * 0.28, 0.02, 0.85, '#f2efe6'); g.box(0.04, 0.2, 0.04, 0.85, 0.02, -0.85 + k * 0.28, '#f2efe6'); }
    g.box(1.72, 0.03, 0.03, 0, 0.16, 0.85, '#f2efe6').box(0.03, 0.03, 1.72, 0.85, 0.16, 0, '#f2efe6');
    g.box(0.34, 0.22, 0.3, 0.45, 0.02, 0.1, '#b8452e').roof(0.38, 0.14, 0.34, 0.45, 0.24, 0.1, '#6e3a2a').panel(0.12, 0.12, 0.45, 0.02, 0.251, '#2f2a26'); // kulübe
    g.cylinder(0.08, 0.04, 0.1, 0.02, 0.45, '#9aa4ad', 10).cylinder(0.08, 0.04, -0.2, 0.02, 0.5, '#e8412c', 10); // mama kapları
    g.box(0.12, 0.1, 0.2, -0.45, 0.02, 0.4, '#d6a46a').box(0.08, 0.08, 0.08, -0.45, 0.1, 0.52, '#d6a46a'); // köpek
    return g.build();
  },
  // Not 56: kütüphane (sütunlu giriş, kitap tabelası, okuma bankı)
  'hizmet-kutuphane': () => {
    const g = new GeoBuilder().box(0.96, 0.59, 0.96, 0, -0.58, 0, BASE).box(0.94, 0.02, 0.94, 0, 0, 0, '#d9d2c3');
    g.box(0.78, 0.6, 0.6, 0, 0.02, -0.1, '#e9dcc0').roof(0.84, 0.22, 0.66, 0, 0.62, -0.1, '#4f6f9a');
    g.box(0.84, 0.06, 0.2, 0, 0.02, 0.28, '#cfc6b4'); // basamak
    for (const x of [-0.3, -0.1, 0.1, 0.3]) g.cylinder(0.035, 0.46, x, 0.08, 0.3, '#f4efe4', 8);
    g.box(0.84, 0.06, 0.2, 0, 0.54, 0.28, '#f4efe4');
    g.panel(0.16, 0.3, 0, 0.08, 0.201, '#6b4a2f').panel(0.14, 0.14, -0.26, 0.26, 0.201, '#86b7d6', 1).panel(0.14, 0.14, 0.26, 0.26, 0.201, '#86b7d6', 1);
    // kitap tabelası: üç renkli kitap sırtı
    ['#e8412c', '#2f7fd6', '#f2c230'].forEach((c, k) => g.box(0.06, 0.16, 0.03, -0.07 + k * 0.07, 0.62, 0.39, c));
    g.box(0.24, 0.04, 0.08, 0.3, 0.1, 0.42, '#8a5a3a'); // bank
    return g.build();
  },
  // Not 8: buğday tarlası (sarı ekin sıraları, küçük ambar, saman balyaları)
  'hizmet-tarla': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#8a6a3e');
    for (let k = 0; k < 7; k++) g.box(1.1, 0.12, 0.13, 0.3, 0.02, -0.8 + k * 0.23, k % 2 ? '#e2bf4a' : '#d6ae36');
    g.box(0.55, 0.42, 0.6, -0.62, 0.02, -0.5, '#b8452e').roof(0.62, 0.22, 0.66, -0.62, 0.44, -0.5, '#6e3a2a'); // ambar
    g.panel(0.2, 0.26, -0.62, 0.02, -0.199, '#f1e7d0');
    g.cylinder(0.09, 0.14, -0.6, 0.02, 0.35, '#e8cf74', 10).cylinder(0.09, 0.14, -0.6, 0.02, 0.6, '#e8cf74', 10); // balyalar
    // traktör ayrı görüntüde (render/tarimView.ts): gündüz sıralarda gidip gelir, gece ahırın önünde
    return g.build();
  },
  // Not 8: fırın (tuğla, büyük baca, ekmek tabelası)
  'hizmet-firin': () => {
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE);
    g.box(0.78, 0.5, 0.62, 0, 0.02, -0.08, '#c98a5c').roof(0.86, 0.2, 0.7, 0, 0.52, -0.08, '#8a4a32');
    g.box(0.14, 0.45, 0.14, 0.24, 0.55, -0.22, '#a0583c').box(0.18, 0.04, 0.18, 0.24, 1.0, -0.22, '#6e3a2a'); // baca
    g.box(0.44, 0.1, 0.02, 0, 0.36, 0.235, '#f2c230');
    g.panel(0.18, 0.26, -0.15, 0.02, 0.231, '#86b7d6', 1).panel(0.22, 0.16, 0.16, 0.12, 0.231, '#ffcf7a', 1);
    g.box(0.5, 0.03, 0.14, 0, 0.32, 0.31, '#e8412c'); // tente
    return g.build();
  },
  // Not 8: market (cam önyüz, yeşil tente, önde alışveriş arabaları)
  'hizmet-market': () => {
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE);
    g.box(0.84, 0.5, 0.6, 0, 0.02, -0.1, '#eef0ea').box(0.88, 0.06, 0.64, 0, 0.52, -0.1, '#5a9e4a');
    g.panel(0.66, 0.3, 0, 0.04, 0.201, '#86b7d6', 1);
    g.box(0.84, 0.03, 0.16, 0, 0.38, 0.28, '#4cb04a').box(0.5, 0.1, 0.02, 0, 0.42, 0.203, '#ffffff');
    for (const x of [-0.28, -0.14]) g.box(0.1, 0.08, 0.14, x, 0.04, 0.36, '#b7bcc2');
    g.box(0.12, 0.16, 0.1, 0.3, 0.02, 0.36, '#e0a050'); // ekmek sepeti
    return g.build();
  },
  // Not 8: taş ocağı (basamaklı gri çukur, taş blokları, küçük vinç, damperli kamyon)
  'hizmet-tasocagi': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#b9b2a4');
    g.box(1.2, 0.1, 1.0, -0.2, 0.02, -0.3, '#8e8a80').box(0.9, 0.1, 0.7, -0.2, 0.12, -0.35, '#a29d92').box(0.6, 0.1, 0.4, -0.2, 0.22, -0.4, '#8e8a80');
    for (const [x, z] of [[0.55, -0.6], [0.7, -0.35], [0.55, -0.1]]) g.box(0.18, 0.16, 0.18, x, 0.02, z, '#c9c3b6');
    g.box(0.05, 0.75, 0.05, 0.75, 0.02, 0.2, '#e0a030').box(0.5, 0.04, 0.04, 0.55, 0.74, 0.2, '#e0a030'); // vinç
    g.box(0.26, 0.2, 0.4, -0.5, 0.04, 0.6, '#d9822b').box(0.24, 0.12, 0.26, -0.5, 0.24, 0.52, '#8e8a80'); // damper
    return g.build();
  },
  // Not 8: maden (kaya yamacında tünel ağzı, ahşap kirişler, raylı vagon)
  'hizmet-maden': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, '#6f6b63').box(1.9, 0.02, 1.9, 0, 0, 0, '#8a8478');
    g.box(1.6, 0.8, 0.8, 0, 0.02, -0.5, '#7d776c').roof(1.6, 0.35, 0.8, 0, 0.82, -0.5, '#6f6b63');
    g.panel(0.5, 0.5, 0, 0.02, -0.099, '#2b2722');
    g.box(0.08, 0.56, 0.08, -0.3, 0.02, -0.06, '#8a5a32').box(0.08, 0.56, 0.08, 0.3, 0.02, -0.06, '#8a5a32').box(0.7, 0.08, 0.1, 0, 0.56, -0.06, '#8a5a32');
    g.box(0.06, 0.02, 1.0, -0.1, 0.02, 0.45, '#5a5048').box(0.06, 0.02, 1.0, 0.1, 0.02, 0.45, '#5a5048'); // ray
    g.box(0.3, 0.18, 0.24, 0, 0.05, 0.5, '#5c6670').box(0.26, 0.06, 0.2, 0, 0.23, 0.5, '#3d3a36'); // vagon
    g.box(0.12, 0.5, 0.12, 0.7, 0.02, 0.6, '#c0563a').box(0.3, 0.1, 0.3, 0.7, 0.5, 0.6, '#d9822b'); // bekçi kulübesi
    return g.build();
  },
  'hizmet-cami': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#e3dccb');
    g.box(1.1, 0.6, 1.1, 0, 0.02, -0.2, '#f1ece0');
    dome(g, 0.5, 0, 0.62, -0.2, '#8fa9b8');
    g.cylinder(0.04, 0.12, 0, 1.1, -0.2, '#c9b26a', 6);
    for (const [x, z] of [[-0.55, -0.75], [0.55, -0.75]]) dome(g, 0.12, x, 0.62, z, '#8fa9b8');
    // Minare
    g.cylinder(0.07, 1.7, 0.75, 0.02, 0.4, '#f6f2e8', 10).cylinder(0.1, 0.05, 0.75, 1.3, 0.4, '#e2dccc', 10);
    g.add(new THREE.ConeGeometry(0.08, 0.3, 10).translate(0.75, 1.87, 0.4), '#8fa9b8');
    g.panel(0.26, 0.35, 0, 0.02, 0.356, '#6a8a9a');
    tree(g, -0.65, 0.65); tree(g, -0.25, 0.75, 0.8);
    return g.build();
  },
  // Not 63: İstanbul'un ikonik yapıları (yalnızca İstanbul haritasında)
  // Not 121: ikonik yapılar daha ayrıntılı (şehirde birer tane; bütçe `IKONIK_BUTCE`)
  'hizmet-ayasofya': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#d9cfbd');
    const DUVAR = '#d99a78', KOYU = '#c27d5c', KURSUN = '#8d9aa6', PEN = '#4a3a30', TAS = '#efe8da';
    // Gövde (giriş +z, mihrap −z) ve kubbeyi taşıyan üst kat
    g.box(1.06, 0.46, 1.24, 0, 0.02, -0.05, DUVAR).box(1.12, 0.03, 1.3, 0, 0.48, -0.05, KOYU);
    g.box(0.8, 0.12, 0.8, 0, 0.51, -0.05, KOYU);
    // Yanlarda dev payandalar (iki basamaklı)
    for (const sx of [-1, 1]) for (const z of [-0.5, -0.05, 0.4]) {
      g.box(0.14, 0.5, 0.17, sx * 0.6, 0.02, z, KOYU).box(0.1, 0.12, 0.13, sx * 0.58, 0.52, z, KOYU);
    }
    // Pencere sıraları: yan yüzler (iki kat) ve ön/arka
    for (const sx of [-1, 1]) for (const z of [-0.32, -0.18, 0.08, 0.22]) for (const y of [0.12, 0.3]) yuzPencere(g, sx * 0.531, y, z, sx * Math.PI / 2, 0.05, 0.09, PEN);
    for (const x of [-0.3, -0.15, 0, 0.15, 0.3]) yuzPencere(g, x, 0.32, -0.671, Math.PI, 0.05, 0.08, PEN);
    // Kubbe kasnağı, çevresinde ışıklı pencere halkası (geceleri yanar)
    g.cylinder(0.42, 0.11, 0, 0.63, -0.05, KOYU, 24);
    for (let k = 0; k < 20; k++) {
      const a = (k / 20) * Math.PI * 2;
      g.add(new THREE.PlaneGeometry(0.04, 0.06).rotateY(a).translate(Math.sin(a) * 0.422, 0.685, -0.05 + Math.cos(a) * 0.422), PEN, 1);
    }
    // Ana kubbe: geniş ve basık, kurşun; tepede alem
    g.add(new THREE.SphereGeometry(0.44, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.72, 1).translate(0, 0.74, -0.05), KURSUN);
    g.cylinder(0.012, 0.08, 0, 1.05, -0.05, '#c9b26a', 4);
    g.add(new THREE.SphereGeometry(0.022, 6, 4).translate(0, 1.14, -0.05), '#c9b26a');
    // Yarım kubbeler (doğu ve batı) ve köşelerdeki küçük yarım kubbeler (eksedra)
    for (const sz of [-1, 1]) {
      yarimKubbe(g, 0.34, 0, 0.56, -0.05 + sz * 0.36, sz > 0 ? 0 : Math.PI, KURSUN);
      for (const sx of [-1, 1]) yarimKubbe(g, 0.15, sx * 0.24, 0.48, -0.05 + sz * 0.56, Math.atan2(sx, sz), KURSUN, 10);
    }
    // Giriş revakı (narteks): alçak, pencereli, ortada kapı
    g.box(1.0, 0.28, 0.2, 0, 0.02, 0.67, DUVAR).box(1.04, 0.03, 0.24, 0, 0.3, 0.67, KOYU);
    for (const x of [-0.36, -0.22, 0.22, 0.36]) g.panel(0.06, 0.1, x, 0.12, 0.771, PEN);
    g.panel(0.14, 0.2, 0, 0.02, 0.771, '#5b4636');
    // Dört farklı minare: batıda iki ince beyaz (iki şerefe), güneydoğuda kalın tuğla, kuzeydoğuda kısa taş
    minareAyrinti(g, -0.8, 0.78, 1.62, TAS, 2, 0.045);
    minareAyrinti(g, 0.8, 0.78, 1.62, TAS, 2, 0.045);
    minareAyrinti(g, -0.8, -0.8, 1.42, '#b9674a', 1, 0.06);
    minareAyrinti(g, 0.8, -0.8, 1.5, '#e4dccb', 1, 0.052);
    // Bahçede türbe ve ağaçlar
    g.cylinder(0.11, 0.18, 0.55, 0.02, -0.78, TAS, 8);
    g.add(new THREE.SphereGeometry(0.11, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).translate(0.55, 0.2, -0.78), KURSUN);
    tree(g, -0.55, 0.85, 0.6); tree(g, 0.55, 0.85, 0.6); tree(g, -0.75, 0.1, 0.7);
    return g.build();
  },
  'hizmet-sultanahmet': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#e1dccf');
    const TAS = '#cfcac0', KOYU = '#b9b3a6', KURSUN = '#7f97ad', PEN = '#3f4f60', AK = '#f1ede4', Z = -0.15;
    // Gövde (gri taş), saçak ve iki sıra pencere
    g.box(1.1, 0.5, 1.1, 0, 0.02, Z, TAS).box(1.14, 0.03, 1.14, 0, 0.52, Z, KOYU);
    for (const [rot, fx, fz] of [[0, 0, 1], [Math.PI, 0, -1], [Math.PI / 2, 1, 0], [-Math.PI / 2, -1, 0]] as const)
      for (const t of [-0.36, -0.18, 0, 0.18, 0.36]) for (const y of [0.12, 0.32]) {
        if (fz === 1 && y < 0.2) continue; // ön alt sıra avluya açılır
        yuzPencere(g, fx * 0.551 + (fz ? t : 0), y, Z + fz * 0.551 + (fx ? t : 0), rot, 0.05, 0.1, PEN);
      }
    // Dört yönde yarım kubbe, aralarında küçük yarım kubbeler (basamaklı kubbe dizisi)
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const rot = Math.atan2(dx, dz);
      yarimKubbe(g, 0.3, dx * 0.27, 0.55, Z + dz * 0.27, rot, KURSUN, 14);
      for (const s2 of [-1, 1]) yarimKubbe(g, 0.12, dx * 0.4 + dz * s2 * 0.2, 0.55, Z + dz * 0.4 - dx * s2 * 0.2, rot, KURSUN, 8);
    }
    for (const [x, z] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]]) dome(g, 0.12, x, 0.55, Z + z, KURSUN, 8);
    // Ağırlık kuleleri (kasnağın dört köşesinde küçük kubbeli kuleler)
    for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) {
      g.cylinder(0.055, 0.24, x, 0.55, Z + z, TAS, 8);
      dome(g, 0.055, x, 0.79, Z + z, KURSUN, 6);
      g.cylinder(0.005, 0.05, x, 0.84, Z + z, '#c9b26a', 3);
    }
    // Kasnak: ışıklı pencere halkası; ana kubbe ve alem
    g.cylinder(0.36, 0.13, 0, 0.62, Z, KOYU, 24);
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      g.add(new THREE.PlaneGeometry(0.035, 0.07).rotateY(a).translate(Math.sin(a) * 0.362, 0.69, Z + Math.cos(a) * 0.362), PEN, 1);
    }
    g.add(new THREE.SphereGeometry(0.37, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.85, 1).translate(0, 0.75, Z), KURSUN);
    g.cylinder(0.01, 0.07, 0, 1.06, Z, '#c9b26a', 4);
    g.add(new THREE.SphereGeometry(0.02, 6, 4).translate(0, 1.15, Z), '#c9b26a');
    // Avlu: üç yanında küçük kubbeli revak, ortada şadırvan, önde taç kapı
    const A0 = 0.44, A1 = 0.9;
    g.box(1.1, 0.02, A1 - A0, 0, 0.02, (A0 + A1) / 2, '#e8e2d4');
    g.box(1.1, 0.16, 0.1, 0, 0.02, A1 - 0.05, TAS);
    for (const sx of [-1, 1]) g.box(0.1, 0.16, A1 - A0, sx * 0.5, 0.02, (A0 + A1) / 2, TAS);
    for (let k = 0; k < 8; k++) dome(g, 0.055, -0.455 + k * 0.13, 0.18, A1 - 0.05, KURSUN, 6);
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) dome(g, 0.055, sx * 0.5, 0.18, A0 + 0.08 + k * 0.13, KURSUN, 6);
    for (const x of [-0.39, -0.26, -0.13, 0.13, 0.26, 0.39]) yuzPencere(g, x, 0.04, A1 - 0.101, Math.PI, 0.06, 0.09, '#8c8578'); // revak kemerleri
    g.cylinder(0.08, 0.08, 0, 0.02, 0.67, '#e6e1d6', 8);
    dome(g, 0.08, 0, 0.1, 0.67, KURSUN, 8);
    g.box(0.22, 0.26, 0.06, 0, 0.02, A1 + 0.01, TAS);
    g.panel(0.12, 0.18, 0, 0.02, A1 + 0.041, '#4f6a86');
    // Altı minare: caminin köşelerinde üç şerefeli dört, avlu köşelerinde iki şerefeli iki
    for (const [x, z] of [[-0.72, -0.78], [0.72, -0.78], [-0.72, 0.4], [0.72, 0.4]]) minareAyrinti(g, x, z, 1.6, AK, 3, 0.042);
    for (const [x, z] of [[-0.72, 0.88], [0.72, 0.88]]) minareAyrinti(g, x, z, 1.34, AK, 2, 0.04);
    tree(g, -0.82, -0.2, 0.6); tree(g, 0.82, -0.2, 0.6);
    return g.build();
  },
  'hizmet-suleymaniye': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#ddd6c4');
    const TAS = '#ece3cc', KOYU = '#d8cdb0', KURSUN = '#8899a6', PEN = '#4a4030', AK = '#f4efe2', Z = -0.2;
    // Gövde (krem taş), yan galeriler ve payanda kuleleri
    g.box(0.8, 0.56, 1.0, 0, 0.02, Z, TAS).box(0.84, 0.03, 1.04, 0, 0.58, Z, KOYU);
    for (const sx of [-1, 1]) {
      g.box(0.14, 0.34, 1.0, sx * 0.47, 0.02, Z, TAS).box(0.16, 0.02, 1.02, sx * 0.47, 0.36, Z, KOYU);
      for (let k = 0; k < 5; k++) dome(g, 0.065, sx * 0.47, 0.38, Z - 0.4 + k * 0.2, KURSUN, 6); // galeri kubbeleri
      for (const z of [-0.45, 0.05]) g.box(0.08, 0.5, 0.12, sx * 0.4, 0.02, Z + z, KOYU); // payandalar
      for (const z of [-0.3, -0.1, 0.1, 0.3]) for (const y of [0.08, 0.2]) yuzPencere(g, sx * 0.541, y, Z + z, sx * Math.PI / 2, 0.04, 0.08, PEN);
      for (const z of [-0.3, -0.1, 0.1, 0.3]) yuzPencere(g, sx * 0.401, 0.42, Z + z, sx * Math.PI / 2, 0.04, 0.09, PEN);
    }
    for (const x of [-0.24, -0.08, 0.08, 0.24]) for (const y of [0.16, 0.38]) yuzPencere(g, x, y, Z - 0.501, Math.PI, 0.05, 0.1, PEN);
    // Kıble ekseninde iki yarım kubbe, köşelerde ağırlık kuleleri
    for (const dz of [-1, 1]) yarimKubbe(g, 0.28, 0, 0.6, Z + dz * 0.3, dz > 0 ? 0 : Math.PI, KURSUN, 14);
    for (const [x, z] of [[-0.3, -0.32], [0.3, -0.32], [-0.3, 0.32], [0.3, 0.32]]) {
      g.cylinder(0.05, 0.26, x, 0.6, Z + z, TAS, 8);
      dome(g, 0.05, x, 0.86, Z + z, KURSUN, 6);
    }
    // Kasnak (ışıklı pencereler), ana kubbe, alem
    g.cylinder(0.36, 0.14, 0, 0.66, Z, KOYU, 24);
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      g.add(new THREE.PlaneGeometry(0.035, 0.08).rotateY(a).translate(Math.sin(a) * 0.362, 0.69, Z + Math.cos(a) * 0.362), PEN, 1);
    }
    g.add(new THREE.SphereGeometry(0.37, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.9, 1).translate(0, 0.8, Z), KURSUN);
    g.cylinder(0.01, 0.07, 0, 1.13, Z, '#c9b26a', 4);
    g.add(new THREE.SphereGeometry(0.02, 6, 4).translate(0, 1.22, Z), '#c9b26a');
    // Avlu: revak kubbeleri, şadırvan, taç kapı
    const A0 = 0.3, A1 = 0.88;
    g.box(1.0, 0.02, A1 - A0, 0, 0.02, (A0 + A1) / 2, '#e9e1cc');
    g.box(1.0, 0.15, 0.1, 0, 0.02, A1 - 0.05, TAS);
    for (const sx of [-1, 1]) g.box(0.1, 0.15, A1 - A0, sx * 0.45, 0.02, (A0 + A1) / 2, TAS);
    for (let k = 0; k < 7; k++) dome(g, 0.055, -0.39 + k * 0.13, 0.17, A1 - 0.05, KURSUN, 6);
    for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) dome(g, 0.055, sx * 0.45, 0.17, A0 + 0.08 + k * 0.13, KURSUN, 6);
    g.cylinder(0.07, 0.07, 0, 0.02, 0.58, '#e6ddc8', 8);
    dome(g, 0.075, 0, 0.09, 0.58, KURSUN, 8);
    g.box(0.2, 0.24, 0.06, 0, 0.02, A1 + 0.01, TAS);
    g.panel(0.11, 0.16, 0, 0.02, A1 + 0.041, '#5b4f3c');
    // Dört minare: caminin yanında üç şerefeli iki uzun, avlunun ucunda iki şerefeli iki kısa
    for (const sx of [-1, 1]) {
      minareAyrinti(g, sx * 0.62, 0.26, 1.66, AK, 3, 0.042);
      minareAyrinti(g, sx * 0.62, 0.88, 1.2, AK, 2, 0.04);
    }
    // Arkada sekizgen türbe (Kanuni), ağaç
    g.cylinder(0.14, 0.2, 0.55, 0.02, -0.82, TAS, 8).cylinder(0.15, 0.025, 0.55, 0.22, -0.82, KOYU, 8);
    dome(g, 0.12, 0.55, 0.245, -0.82, KURSUN, 8);
    tree(g, -0.75, -0.75, 0.8); tree(g, -0.8, -0.35, 0.6);
    return g.build();
  },
  'hizmet-izmirSaat': izmirSaatModel,
  'hizmet-asansor': asansorModel,
  'hizmet-kadifekale': kadifekaleModel,
  'hizmet-anitkabir': anitkabirModel,
  'hizmet-ankaraKalesi': ankaraKalesiModel,
  'hizmet-birinciMeclis': birinciMeclisModel,
  'hizmet-galata': () => {
    const g = new GeoBuilder().box(0.96, 0.59, 0.96, 0, -0.58, 0, BASE).box(0.94, 0.02, 0.94, 0, 0, 0, '#cfc6b4');
    const TAS = '#b9a68a', SIRA = '#a8957a', PEN = '#4a3a2c';
    g.add(new THREE.CylinderGeometry(0.28, 0.31, 0.16, 20).translate(0, 0.1, 0), SIRA); // kaide
    g.cylinder(0.27, 1.34, 0, 0.18, 0, TAS, 20); // taş gövde
    for (let k = 0; k < 7; k++) g.cylinder(0.274, 0.018, 0, 0.36 + k * 0.17, 0, SIRA, 20); // taş sıra çizgileri
    // Mazgal pencereler: kat kat, dönüşümlü dizilim
    for (let f = 0; f < 4; f++) for (let k = 0; k < 6; k++) {
      const a = ((k + (f % 2) * 0.5) / 6) * Math.PI * 2;
      g.add(new THREE.PlaneGeometry(0.035, 0.08).rotateY(a).translate(Math.sin(a) * 0.272, 0.48 + f * 0.24, Math.cos(a) * 0.272), PEN);
    }
    // Konsollar ve seyir balkonu (korkuluk halkası), kemerli seyir katı (ışıklı)
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      g.box(0.03, 0.06, 0.06, Math.sin(a) * 0.29, 1.44, Math.cos(a) * 0.29, SIRA);
    }
    g.cylinder(0.34, 0.035, 0, 1.5, 0, '#8a7a66', 20);
    g.add(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 20, 1, true).translate(0, 1.565, 0), '#6f6252');
    g.cylinder(0.28, 0.2, 0, 1.535, 0, '#d8ccb4', 20);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      g.add(new THREE.PlaneGeometry(0.06, 0.12).rotateY(a).translate(Math.sin(a) * 0.282, 1.57, Math.cos(a) * 0.282), '#86b7d6', 1);
    }
    g.cylinder(0.31, 0.03, 0, 1.735, 0, SIRA, 20);
    g.add(new THREE.ConeGeometry(0.31, 0.56, 20).translate(0, 2.045, 0), '#5a6670'); // konik külah
    g.cylinder(0.012, 0.14, 0, 2.32, 0, '#c9b26a', 4);
    g.add(new THREE.SphereGeometry(0.02, 6, 4).translate(0, 2.47, 0), '#c9b26a');
    // Kemerli kapı ve önünde küçük meydan taşları
    g.box(0.16, 0.24, 0.04, 0, 0.02, 0.29, SIRA);
    g.panel(0.1, 0.18, 0, 0.02, 0.311, '#5b4636');
    g.add(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, 0.2, 0.311), '#5b4636');
    tree(g, -0.36, 0.34, 0.6); tree(g, 0.36, -0.34, 0.6); tree(g, 0.36, 0.36, 0.45);
    return g.build();
  },
  'hizmet-kizkulesi': () => {
    // Yuvarlak kayalık ada, kare kaide yok: denizde su altından kare görünmesin (kullanıcı görüntüsü 2026-12-15)
    const g = new GeoBuilder().cylinder(0.46, 0.62, 0, -0.6, 0, '#6f6b65', 14); // suya inen kaya
    g.add(new THREE.CylinderGeometry(0.36, 0.44, 0.06, 14).translate(0, 0.01, 0), '#8d8a84'); // kıyı taşları
    for (const [x, z, s] of [[0.38, 0.22, 0.09], [-0.4, -0.15, 0.1], [0.2, -0.4, 0.07], [-0.25, 0.38, 0.06]])
      g.add(new THREE.DodecahedronGeometry(s, 0).scale(1, 0.6, 1).translate(x, 0.0, z), '#7a766f'); // dağınık kayalar
    g.cylinder(0.33, 0.03, 0, 0.02, 0, '#a9a49b', 14); // taş avlu
    g.add(new THREE.CylinderGeometry(0.335, 0.335, 0.05, 14, 1, true).translate(0, 0.07, 0), '#c9c3b8'); // avlu duvarı
    // Ana yapı: iki katlı beyaz bina, pencere sıraları, kurşun çatı
    const AK = '#f3efe8', PEN = '#86b7d6', KURSUN = '#8f9aa0';
    g.box(0.5, 0.32, 0.36, -0.04, 0.05, 0.06, AK).box(0.54, 0.02, 0.4, -0.04, 0.37, 0.06, '#d9d3c8');
    g.roof(0.54, 0.1, 0.4, -0.04, 0.39, 0.06, '#9aa3a8');
    for (const x of [-0.22, -0.1, 0.02, 0.14]) for (const y of [0.1, 0.24]) yuzPencere(g, x, y, 0.241, 0, 0.05, 0.08, PEN, 1);
    for (const z of [-0.04, 0.08, 0.18]) for (const y of [0.1, 0.24]) yuzPencere(g, -0.291, y, z, -Math.PI / 2, 0.05, 0.08, PEN, 1);
    g.panel(0.07, 0.12, 0.08, 0.05, 0.242, '#5b4636'); // kapı
    // Kule: kare gövde, pencereler, korkuluklu balkon, sekizgen fener katı, kurşun külah, bayrak
    const KX = 0.14, KZ = -0.16;
    g.box(0.2, 0.66, 0.2, KX, 0.05, KZ, AK);
    for (const [rot, fx, fz] of [[0, 0, 1], [Math.PI, 0, -1], [Math.PI / 2, 1, 0], [-Math.PI / 2, -1, 0]] as const)
      for (const y of [0.44, 0.58]) yuzPencere(g, KX + fx * 0.101, y, KZ + fz * 0.101, rot, 0.045, 0.08, PEN, 1);
    g.box(0.28, 0.025, 0.28, KX, 0.71, KZ, '#d9d3c8');
    g.add(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 8, 1, true).rotateY(Math.PI / 8).translate(KX, 0.76, KZ), '#9a948a');
    g.cylinder(0.1, 0.14, KX, 0.735, KZ, AK, 8);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      g.add(new THREE.PlaneGeometry(0.05, 0.08).rotateY(a).translate(KX + Math.sin(a) * 0.098, 0.76, KZ + Math.cos(a) * 0.098), PEN, 1);
    }
    g.add(new THREE.ConeGeometry(0.13, 0.26, 8).rotateY(Math.PI / 8).translate(KX, 1.005, KZ), KURSUN);
    g.cylinder(0.008, 0.16, KX, 1.12, KZ, '#777', 4).box(0.08, 0.05, 0.005, KX + 0.04, 1.23, KZ, '#e8412c');
    // İskele: tahta, direkler ve küçük kayık
    g.box(0.12, 0.025, 0.24, -0.1, 0.0, 0.42, '#9a7a56');
    for (const [x, z] of [[-0.15, 0.36], [-0.05, 0.36], [-0.15, 0.52], [-0.05, 0.52]]) g.cylinder(0.012, 0.1, x, -0.07, z, '#6f5638', 4);
    g.box(0.07, 0.04, 0.18, 0.02, -0.01, 0.46, '#c9583a').box(0.05, 0.01, 0.14, 0.02, 0.03, 0.46, '#e9dcc4');
    return g.build();
  },
  // Not 124: Topkapı Sarayı (3 × 2). Önde (+z) Babüsselam kapısı, solda Divan ve Adalet Kulesi, sağda mutfak bacaları, arkada Harem ve köşkler
  'hizmet-topkapi': () => {
    const g = new GeoBuilder().box(2.94, 0.59, 1.94, 0, -0.58, 0, BASE).box(2.92, 0.02, 1.92, 0, 0, 0, '#b3cc94');
    const AK = '#efe9dc', TAS = '#d9cfbb', KOYU = '#b8ab92', KURSUN = '#8d9aa6', PEN = '#4a3f33', SACAK = '#a99a80', SERVI = '#3f6a3a';
    const servi = (x: number, z: number, h = 0.26) => {
      g.cylinder(0.012, 0.04, x, 0.02, z, '#6f5638', 4);
      g.add(new THREE.ConeGeometry(0.045, h, 6).translate(x, 0.06 + h / 2, z), SERVI);
    };
    // Sur: dış duvar, kapı açıklıklı
    for (const [w, d, x, z] of [[2.86, 0.05, 0, 0.93], [2.86, 0.05, 0, -0.93], [0.05, 1.86, -1.43, 0], [0.05, 1.86, 1.43, 0]] as const) g.box(w, 0.12, d, x, 0.02, z, KOYU);
    // Avlular: taş yollar ve çimen; iki avlu arası duvar
    g.box(0.16, 0.012, 1.8, 0, 0.02, 0, '#e4dccb').box(2.8, 0.012, 0.14, 0, 0.02, 0.08, '#e4dccb');
    g.box(2.84, 0.1, 0.04, 0, 0.02, 0.4, KOYU);
    // Babüsselam: kapı yapısı ve iki sekizgen kule, sivri külahlar
    g.box(0.36, 0.2, 0.14, 0, 0.02, 0.4, AK).box(0.42, 0.025, 0.2, 0, 0.22, 0.4, SACAK);
    g.panel(0.1, 0.14, 0, 0.02, 0.471, '#5b4636');
    for (const sx of [-1, 1]) {
      g.cylinder(0.065, 0.34, sx * 0.2, 0.02, 0.4, AK, 8);
      g.add(new THREE.ConeGeometry(0.075, 0.28, 8).translate(sx * 0.2, 0.36 + 0.14, 0.4), KURSUN);
      g.cylinder(0.004, 0.05, sx * 0.2, 0.64, 0.4, '#c9b26a', 3);
    }
    // Divan (Kubbealtı): geniş saçaklı alçak yapı, üç küçük kubbe; yanında Adalet Kulesi
    g.box(0.56, 0.18, 0.3, -0.62, 0.02, 0.1, AK).box(0.68, 0.025, 0.42, -0.62, 0.2, 0.1, SACAK);
    for (const x of [-0.8, -0.62, -0.44]) dome(g, 0.08, x, 0.225, 0.1, KURSUN, 8);
    for (const x of [-0.82, -0.7, -0.54, -0.42]) yuzPencere(g, x, 0.06, 0.251, 0, 0.05, 0.08, PEN, 1);
    g.box(0.14, 0.62, 0.14, -0.98, 0.02, 0.06, TAS);
    for (const [rot, fx, fz] of [[0, 0, 1], [Math.PI / 2, 1, 0], [-Math.PI / 2, -1, 0], [Math.PI, 0, -1]] as const)
      yuzPencere(g, -0.98 + fx * 0.071, 0.5, 0.06 + fz * 0.071, rot, 0.04, 0.08, PEN, 1);
    g.cylinder(0.08, 0.12, -0.98, 0.64, 0.06, AK, 8).cylinder(0.095, 0.02, -0.98, 0.64, 0.06, SACAK, 8);
    g.add(new THREE.ConeGeometry(0.085, 0.3, 8).translate(-0.98, 0.76 + 0.15, 0.06), KURSUN);
    g.cylinder(0.004, 0.06, -0.98, 1.06, 0.06, '#c9b26a', 3);
    // Mutfaklar: sağda uzun yapı, sıra sıra kubbe ve baca
    g.box(0.3, 0.16, 1.1, 1.15, 0.02, -0.2, TAS).box(0.34, 0.02, 1.14, 1.15, 0.18, -0.2, SACAK);
    for (let k = 0; k < 8; k++) {
      const z = -0.68 + k * 0.137;
      dome(g, 0.055, 1.15, 0.2, z, KURSUN, 6);
      g.cylinder(0.018, 0.1, 1.15, 0.25, z, AK, 6);
    }
    // Arz Odası (üçüncü avlu ortası): geniş saçak, revak sütunları
    g.box(0.34, 0.16, 0.22, 0.1, 0.02, -0.32, AK).roof(0.5, 0.1, 0.36, 0.1, 0.18, -0.32, '#9aa3a8');
    for (const x of [-0.06, 0.02, 0.1, 0.18, 0.26]) g.cylinder(0.01, 0.16, x, 0.02, -0.18, AK, 4);
    // Harem: solda arkada sık yapılar, küçük kubbeler, pencereler
    for (const [w, h, d, x, z] of [[0.5, 0.22, 0.3, -0.95, -0.55], [0.3, 0.28, 0.24, -0.55, -0.62], [0.26, 0.18, 0.2, -1.2, -0.25], [0.24, 0.2, 0.22, -0.68, -0.3]] as const) {
      g.box(w, h, d, x, 0.02, z, AK).box(w + 0.04, 0.02, d + 0.04, x, h + 0.02, z, SACAK);
      yuzPencere(g, x - w / 4, h * 0.4, z + d / 2 + 0.001, 0, 0.04, 0.07, PEN, 1);
      yuzPencere(g, x + w / 4, h * 0.4, z + d / 2 + 0.001, 0, 0.04, 0.07, PEN, 1);
    }
    for (const [x, z, r, y] of [[-1.05, -0.55, 0.08, 0.26], [-0.85, -0.55, 0.06, 0.26], [-0.55, -0.62, 0.09, 0.32], [-1.2, -0.25, 0.06, 0.22], [-0.68, -0.3, 0.07, 0.24]] as const) dome(g, r, x, y, z, KURSUN, 8);
    // Dördüncü avlu: Bağdat Köşkü (kubbeli, geniş saçaklı) ve Sarayburnu’na bakan teras
    g.box(0.2, 0.16, 0.2, 0.75, 0.02, -0.72, AK);
    g.add(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 8).translate(0.75, 0.19, -0.72), SACAK);
    dome(g, 0.08, 0.75, 0.2, -0.72, KURSUN, 8);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; g.cylinder(0.008, 0.16, 0.75 + Math.sin(a) * 0.13, 0.02, -0.72 + Math.cos(a) * 0.13, AK, 4); }
    g.box(0.5, 0.02, 0.3, 0.4, 0.02, -0.75, '#e4dccb');
    // Servi ağaçları ve birkaç çınar
    for (const [x, z] of [[-0.3, 0.6], [0.3, 0.6], [-0.6, 0.62], [0.6, 0.62], [-1.0, 0.7], [1.0, 0.7], [0.45, 0.22], [-0.25, 0.22], [0.5, -0.1], [-0.25, -0.75], [1.3, -0.75], [0.15, -0.72]] as const) servi(x, z);
    tree(g, 0.85, 0.65, 0.75); tree(g, -1.2, 0.6, 0.7); tree(g, 0.7, 0.15, 0.6);
    return g.build();
  },
  // Not 124: Dolmabahçe Sarayı (3 × 1, kıyı). Arkada (−z) deniz rıhtımı ve uzun beyaz cephe, ortada kubbeli Muayede salonu, önde süslü kapı ve saat kulesi
  'hizmet-dolmabahce': () => {
    const g = new GeoBuilder().box(2.94, 0.59, 0.94, 0, -0.58, 0, BASE).box(2.92, 0.02, 0.92, 0, 0, 0, '#a9c98e');
    const AK = '#f4f1ea', KREM = '#e7dfcc', ALTIN = '#c9a64a', CATI = '#8d9aa6', PEN = '#5a7a96';
    // Rıhtım ve korkuluk (deniz tarafı)
    g.box(2.9, 0.03, 0.16, 0, 0.02, -0.38, '#e8e4da');
    g.box(2.9, 0.035, 0.015, 0, 0.09, -0.455, AK);
    for (let k = 0; k < 15; k++) g.box(0.02, 0.07, 0.02, -1.4 + k * 0.2, 0.05, -0.455, AK);
    // Cephe: iki kanat (selamlık, harem) ve ortada yüksek Muayede salonu
    const kanat = (x: number, w: number) => {
      g.box(w, 0.34, 0.42, x, 0.02, -0.08, AK).box(w + 0.04, 0.03, 0.46, x, 0.36, -0.08, KREM).box(w - 0.04, 0.06, 0.38, x, 0.39, -0.08, AK);
      const n = Math.round(w / 0.1);
      for (let k = 0; k < n; k++) {
        const px = x - w / 2 + (k + 0.5) * (w / n);
        for (const [zz, rot] of [[0.131, 0], [-0.291, Math.PI]] as const) {
          for (const y of [0.07, 0.21]) yuzPencere(g, px, y, zz, rot, 0.045, 0.09, PEN, 1);
          g.add(new THREE.PlaneGeometry(0.012, 0.34).rotateY(rot).translate(px + w / n / 2, 0.19, zz + (rot ? -0.001 : 0.001)), KREM);
        }
      }
      for (const sx of [-1, 1]) g.box(0.012, 0.04, 0.42, x + sx * (w / 2 - 0.05), 0.45, -0.08, KREM); // çatı korkuluğu uçları
    };
    kanat(-0.92, 0.96);
    kanat(0.92, 0.96);
    g.box(0.84, 0.48, 0.5, 0, 0.02, -0.08, AK).box(0.88, 0.03, 0.54, 0, 0.5, -0.08, KREM);
    for (const x of [-0.3, -0.15, 0, 0.15, 0.3]) for (const [zz, rot] of [[0.171, 0], [-0.331, Math.PI]] as const) {
      yuzPencere(g, x, 0.08, zz, rot, 0.06, 0.12, PEN, 1);
      yuzPencere(g, x, 0.28, zz, rot, 0.06, 0.14, PEN, 1);
    }
    // Ortada alınlık (üçgen) ve kubbe
    for (const zz of [0.19, -0.35]) g.add(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 3, 1).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).scale(1.4, 0.5, 1).translate(0, 0.55, zz), KREM);
    g.cylinder(0.26, 0.08, 0, 0.53, -0.08, KREM, 20);
    g.add(new THREE.SphereGeometry(0.27, 20, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.6, 1).translate(0, 0.61, -0.08), CATI);
    g.cylinder(0.008, 0.06, 0, 0.77, -0.08, ALTIN, 4);
    // Ön bahçe: çit, süslü Saltanat Kapısı, havuz
    for (const sx of [-1, 1]) {
      g.box(1.22, 0.06, 0.015, sx * 0.84, 0.02, 0.44, '#4a4f55');
      for (let k = 0; k < 7; k++) g.box(0.025, 0.1, 0.025, sx * (0.25 + k * 0.2), 0.02, 0.44, AK);
    }
    for (const sx of [-1, 1]) g.box(0.06, 0.26, 0.06, sx * 0.13, 0.02, 0.44, AK).box(0.08, 0.03, 0.08, sx * 0.13, 0.28, 0.44, ALTIN);
    g.box(0.32, 0.06, 0.06, 0, 0.26, 0.44, AK);
    g.add(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, 0.32, 0.44), ALTIN);
    g.cylinder(0.11, 0.03, 0, 0.02, 0.28, '#e8e4da', 12).cylinder(0.095, 0.01, 0, 0.045, 0.28, '#5aa6d6', 12);
    g.cylinder(0.015, 0.08, 0, 0.05, 0.28, AK, 6);
    // Saat kulesi: kademeli ince kule, dört yüzde saat
    const SX = 1.3, SZ = 0.3;
    g.box(0.1, 0.3, 0.1, SX, 0.02, SZ, KREM).box(0.08, 0.2, 0.08, SX, 0.32, SZ, AK).box(0.06, 0.08, 0.06, SX, 0.52, SZ, KREM);
    for (const [rot, fx, fz] of [[0, 0, 1], [Math.PI / 2, 1, 0], [-Math.PI / 2, -1, 0], [Math.PI, 0, -1]] as const)
      g.add(new THREE.CircleGeometry(0.028, 10).rotateY(rot).translate(SX + fx * 0.041, 0.44, SZ + fz * 0.041), '#fbf6e6', 1);
    g.add(new THREE.SphereGeometry(0.035, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).translate(SX, 0.6, SZ), CATI);
    tree(g, -1.3, 0.3, 0.65); tree(g, -0.6, 0.3, 0.55); tree(g, 0.6, 0.3, 0.55);
    return g.build();
  },
  'hizmet-haydarpasa': haydarpasaModel,
  'hizmet-trenGari': trenGariModel,
  // Not 124: Beylerbeyi Sarayı (2 × 1, kıyı). Arkada (−z) rıhtım ve iki deniz köşkü, ortada beyaz iki katlı saray, önde teraslı bahçe
  'hizmet-beylerbeyi': () => {
    const g = new GeoBuilder().box(1.94, 0.59, 0.94, 0, -0.58, 0, BASE).box(1.92, 0.02, 0.92, 0, 0, 0, '#a9c98e');
    const AK = '#f4f1ea', KREM = '#e3dac6', CATI = '#7f8c96', PEN = '#5a7a96';
    // Rıhtım ve korkuluk
    g.box(1.9, 0.03, 0.16, 0, 0.02, -0.38, '#e8e4da');
    g.box(1.9, 0.035, 0.015, 0, 0.09, -0.455, AK);
    for (let k = 0; k < 10; k++) g.box(0.02, 0.07, 0.02, -0.9 + k * 0.2, 0.05, -0.455, AK);
    // Saray: iki kat, kat silmesi, pilastırlar, kırma çatı
    g.box(1.1, 0.36, 0.4, 0, 0.02, -0.08, AK).box(1.14, 0.025, 0.44, 0, 0.19, -0.08, KREM).box(1.14, 0.03, 0.44, 0, 0.38, -0.08, KREM);
    g.roof(1.14, 0.12, 0.44, 0, 0.41, -0.08, CATI);
    for (let k = 0; k < 10; k++) {
      const x = -0.495 + k * 0.11;
      for (const [zz, rot] of [[0.121, 0], [-0.281, Math.PI]] as const) {
        for (const y of [0.06, 0.24]) yuzPencere(g, x, y, zz, rot, 0.045, 0.09, PEN, 1);
      }
    }
    for (const sx of [-1, 1]) for (const z of [-0.08]) g.box(0.012, 0.36, 0.42, sx * 0.53, 0.02, z, KREM); // köşe pilastırları
    // Orta giriş: öne çıkan bölüm, sütunlar ve alınlık
    g.box(0.3, 0.38, 0.06, 0, 0.02, 0.15, AK).box(0.34, 0.03, 0.08, 0, 0.4, 0.15, KREM);
    for (const x of [-0.12, -0.04, 0.04, 0.12]) g.cylinder(0.012, 0.36, x, 0.02, 0.19, AK, 6);
    g.panel(0.08, 0.14, 0, 0.02, 0.181, '#6b5440');
    // Deniz köşkleri: iki köşede küçük kare köşk, sivri çadır çatı
    for (const sx of [-1, 1]) {
      const x = sx * 0.78;
      g.box(0.2, 0.17, 0.2, x, 0.02, -0.32, AK).box(0.23, 0.02, 0.23, x, 0.19, -0.32, KREM);
      g.add(new THREE.ConeGeometry(0.16, 0.14, 4).rotateY(Math.PI / 4).translate(x, 0.21 + 0.07, -0.32), CATI);
      for (const [rot, fx, fz] of [[0, 0, 1], [Math.PI, 0, -1], [sx * Math.PI / 2, sx, 0]] as const)
        yuzPencere(g, x + fx * 0.101, 0.07, -0.32 + fz * 0.101, rot, 0.05, 0.09, PEN, 1);
    }
    // Teraslı bahçe: basamaklar, havuz, ağaçlar
    g.box(1.6, 0.04, 0.2, 0, 0.02, 0.33, '#9fc082').box(0.24, 0.02, 0.1, 0, 0.02, 0.21, '#e8e4da');
    g.cylinder(0.08, 0.03, -0.45, 0.02, 0.3, '#e8e4da', 10).cylinder(0.065, 0.01, -0.45, 0.045, 0.3, '#5aa6d6', 10);
    tree(g, 0.45, 0.3, 0.6); tree(g, 0.8, 0.28, 0.65); tree(g, -0.8, 0.3, 0.6);
    return g.build();
  },
  // Not 57: baraj (beton duvar, arkasında göl, ortada savak, önde türbin binası)
  'hizmet-baraj': () => {
    const g = new GeoBuilder().box(2.92, 0.59, 2.92, 0, -0.58, 0, BASE).box(2.9, 0.02, 2.9, 0, 0, 0, '#9fb08a');
    g.box(2.86, 0.48, 1.3, 0, 0.02, -0.78, '#8aa86a').box(2.6, 0.04, 1.12, 0, 0.48, -0.8, '#4a9fd6'); // set ve göl
    g.box(2.9, 0.75, 0.32, 0, 0.02, -0.02, '#b9b6ad').box(2.9, 0.05, 0.4, 0, 0.77, -0.02, '#d9d6cc');
    for (let k = 0; k < 4; k++) g.box(0.6, 0.06, 0.12, 0, 0.62 - k * 0.18, 0.2 + k * 0.1, '#a9d4ef'); // savak
    g.box(0.6, 0.03, 1.2, 0, 0.02, 0.8, '#4a9fd6'); // akan su
    g.box(0.36, 0.3, 0.3, -1.0, 0.82, -0.02, '#e4e1d6').roof(0.4, 0.12, 0.34, -1.0, 1.12, -0.02, '#4f8fb8'); // kontrol kulübesi
    g.box(0.7, 0.36, 0.5, 0.95, 0.02, 0.75, '#e4e1d6').roof(0.76, 0.14, 0.56, 0.95, 0.38, 0.75, '#4f8fb8'); // türbin binası
    g.panel(0.2, 0.22, 0.85, 0.02, 1.001, '#7d8790').panel(0.18, 0.12, 1.1, 0.16, 1.001, '#86b7d6', 1);
    for (const x of [-1.3, -0.7, 0.7, 1.3]) g.box(0.04, 0.12, 0.04, x, 0.82, 0.16, '#8c949c'); // korkuluk
    return g.build();
  },
  // SORULAR 269: göllü baraj; duvar ile su ayrı katmanda (render/barajView.ts), burada türbin binası ve savağın taş yatağı
  'hizmet-baraj@gol': () => {
    const g = new GeoBuilder().box(0.86, 0.5, 1.06, 0.98, -0.47, 0.42, BASE);
    g.box(0.62, 0.4, 0.8, 0.98, 0.03, 0.42, '#e4e1d6').roof(0.7, 0.15, 0.88, 0.98, 0.43, 0.42, '#4f8fb8');
    for (const x of [0.8, 1.0, 1.2]) g.panel(0.1, 0.14, x, 0.2, 0.821, '#86b7d6', 1);
    for (const s of [-1, 1]) g.box(0.07, 0.42, 0.9, s * 0.5, -0.3, -0.35, '#b9b6ad'); // savak yanları
    return g.build();
  },
  // Not 57: yağmur suyu deposu (yeşil tank, oluk borusu, damla tabelası)
  'hizmet-yagmurdeposu': () => {
    const g = new GeoBuilder().box(0.96, 0.59, 0.96, 0, -0.58, 0, BASE).box(0.94, 0.02, 0.94, 0, 0, 0, '#9fc58a');
    g.cylinder(0.28, 0.6, -0.05, 0.02, -0.05, '#5aa06a', 14).cylinder(0.3, 0.05, -0.05, 0.62, -0.05, '#3f7f4f', 14);
    g.box(0.04, 0.75, 0.04, 0.3, 0.02, -0.3, '#8c949c').box(0.34, 0.04, 0.04, 0.14, 0.74, -0.3, '#8c949c'); // oluk
    g.box(0.06, 0.06, 0.12, 0.2, 0.12, 0.25, '#8c949c'); // musluk
    g.cylinder(0.08, 0.12, 0.25, 0.02, 0.36, '#2f7fd6', 10); // kova
    return g.panel(0.2, 0.2, -0.05, 0.3, 0.231, '#3fa9e8').build();
  },
  // Not 57: 1900 sarnıç (taş, kubbeli)
  'hizmet-yagmurdeposu@1900': () => {
    const g = new GeoBuilder().box(0.96, 0.59, 0.96, 0, -0.58, 0, BASE).box(0.94, 0.02, 0.94, 0, 0, 0, '#c9bfa6');
    g.cylinder(0.34, 0.3, 0, 0.02, 0, '#c9b89a', 12);
    g.add(new THREE.SphereGeometry(0.32, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.32, 0), '#b8a586');
    g.box(0.16, 0.2, 0.04, 0, 0.02, 0.34, '#6e5a44').cylinder(0.05, 0.08, 0, 0.62, 0, '#9a8a70', 8);
    return g.build();
  },
  'hizmet-sukulesi': () => {
    const g = new GeoBuilder().box(0.96, 0.59, 0.96, 0, -0.58, 0, BASE).box(0.94, 0.02, 0.94, 0, 0, 0, '#c9d4c0');
    for (const [x, z] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) g.cylinder(0.035, 1.1, x, 0.02, z, '#8c949c', 6);
    g.box(0.5, 0.03, 0.03, 0, 0.55, -0.22, '#8c949c').box(0.5, 0.03, 0.03, 0, 0.55, 0.22, '#8c949c');
    g.add(new THREE.SphereGeometry(0.36, 14, 8).scale(1, 0.75, 1).translate(0, 1.38, 0), '#6fb6e0'); // depo
    g.cylinder(0.3, 0.04, 0, 1.1, 0, '#4f8fb8', 14);
    g.add(new THREE.ConeGeometry(0.06, 0.12, 8).translate(0, 1.7, 0), '#4f8fb8');
    return g.panel(0.3, 0.1, 0, 1.3, 0.36, '#ffffff').build();
  },
  'hizmet-aritma': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#b8c2b0');
    // Arıtma havuzları (yuvarlak) ve bina
    g.cylinder(0.42, 0.14, -0.45, 0.02, -0.45, '#c9ccc8', 16).cylinder(0.36, 0.02, -0.45, 0.15, -0.45, '#3fa9e8', 16);
    g.cylinder(0.42, 0.14, 0.45, 0.02, -0.45, '#c9ccc8', 16).cylinder(0.36, 0.02, 0.45, 0.15, -0.45, '#58b8c9', 16);
    g.box(0.95, 0.5, 0.55, -0.35, 0.02, 0.5, '#e3e7ea').box(1.0, 0.04, 0.6, -0.35, 0.52, 0.5, '#7da2b8');
    for (let k = 0; k < 4; k++) if (k !== 1) g.panel(0.14, 0.12, -0.35 - 0.36 + k * 0.24, 0.28, 0.781, GLASS, 1);
    g.panel(0.18, 0.24, -0.35, 0.02, 0.776, DARK);
    g.cylinder(0.14, 0.7, 0.55, 0.02, 0.5, '#d9dee2', 10).cylinder(0.15, 0.03, 0.55, 0.72, 0.5, '#7da2b8', 10);
    return g.build();
  },
  'hizmet-ruzgar': () => {
    const g = new GeoBuilder().box(0.96, 0.59, 0.96, 0, -0.58, 0, BASE).box(0.94, 0.02, 0.94, 0, 0, 0, '#a9cf8a');
    g.add(new THREE.CylinderGeometry(0.035, 0.07, 1.9, 8).translate(0, 0.97, 0), '#f4f4f2'); // kule
    g.box(0.12, 0.12, 0.26, 0, 1.86, 0.02, '#f4f4f2'); // gövde
    g.add(new THREE.SphereGeometry(0.05, 8, 6).translate(0, 1.92, 0.17), '#e8412c');
    // Üç kanat (kanat ön yüze dik düzlemde, Y biçiminde)
    for (let k = 0; k < 3; k++) {
      const a = (k * 2 * Math.PI) / 3;
      g.add(new THREE.BoxGeometry(0.05, 0.62, 0.015).translate(0, 0.33, 0).rotateZ(a).translate(0, 1.92, 0.18), '#f4f4f2');
    }
    return g.build();
  },
  'hizmet-gunes': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#a9cf8a');
    // Eğik panel sıraları (güneşe dönük)
    for (let r = 0; r < 3; r++) {
      const z = -0.6 + r * 0.55;
      for (const x of [-0.45, 0.45]) {
        g.box(0.04, 0.18, 0.04, x - 0.3, 0.02, z, '#8c949c').box(0.04, 0.18, 0.04, x + 0.3, 0.02, z, '#8c949c');
        g.add(new THREE.BoxGeometry(0.78, 0.025, 0.4).rotateX(-0.45).translate(x, 0.3, z), '#2f4f86');
        g.add(new THREE.BoxGeometry(0.8, 0.012, 0.42).rotateX(-0.45).translate(x, 0.285, z), '#d0d4d8');
      }
    }
    return g.box(0.3, 0.3, 0.25, 0.75, 0.02, 0.8, '#e3e7ea').build(); // inverter kulübesi
  },
  'hizmet-otogar': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#b8b4ab');
    // Terminal binası ve peronlar üstünde sundurma
    g.box(1.5, 0.5, 0.5, 0, 0.02, -0.6, '#e9e4d8').box(1.56, 0.05, 0.56, 0, 0.52, -0.6, '#3f7fbf');
    for (let k = 0; k < 5; k++) g.panel(0.18, 0.2, -0.6 + k * 0.3, 0.2, -0.344, GLASS, 1);
    g.panel(0.6, 0.1, 0, 0.4, -0.344, '#3f7fbf');
    g.box(1.6, 0.03, 0.7, 0, 0.55, 0.15, '#f2f2ee'); // sundurma
    for (const x of [-0.7, 0, 0.7]) g.cylinder(0.025, 0.53, x, 0.02, 0.45, '#8c949c', 6);
    for (const x of [-0.4, 0.4]) g.box(0.06, 0.04, 0.7, x, 0.02, 0.15, '#f2d64a'); // peron çizgileri
    // Bekleyen otobüs
    g.box(0.22, 0.24, 0.6, -0.7, 0.04, 0.2, '#2f6fb8').box(0.23, 0.08, 0.56, -0.7, 0.16, 0.2, '#cfe3f2');
    return g.build();
  },
  'hizmet-lunapark': () => {
    const g = new GeoBuilder().box(2.9, 0.59, 2.9, 0, -0.58, 0, BASE).box(2.88, 0.02, 2.88, 0, 0, 0, '#9fd17a');
    g.box(2.6, 0.015, 0.25, 0, 0.02, 0.9, '#e3d6b4').box(0.25, 0.015, 2.4, 0, 0.02, 0, '#e3d6b4');
    // Dönme dolap
    const wx = -0.6, wy = 1.25, wz = -0.6, R = 0.95;
    g.box(0.08, wy, 0.08, wx - 0.35, 0.02, wz, '#8c949c').box(0.08, wy, 0.08, wx + 0.35, 0.02, wz, '#8c949c');
    g.add(new THREE.TorusGeometry(R, 0.03, 6, 28).translate(wx, wy, wz), '#e8412c');
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      g.add(new THREE.BoxGeometry(0.025, R, 0.025).translate(0, R / 2, 0).rotateZ(a).translate(wx, wy, wz), '#f4f4f2');
      g.box(0.14, 0.12, 0.12, wx + Math.sin(a) * R, wy - Math.cos(a) * R - 0.12, wz, ['#f2c230', '#3f9fe0', '#4cc38a', '#e2649b'][k % 4]);
    }
    // Atlıkarınca
    g.cylinder(0.5, 0.06, 0.75, 0.02, 0.4, '#f7e1b5', 16).cylinder(0.04, 0.5, 0.75, 0.08, 0.4, '#d9c08a', 6);
    g.add(new THREE.ConeGeometry(0.58, 0.3, 16).translate(0.75, 0.73, 0.4), '#e2649b');
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; g.box(0.06, 0.12, 0.14, 0.75 + Math.sin(a) * 0.36, 0.12, 0.4 + Math.cos(a) * 0.36, '#ffffff'); }
    // Çadır ve tezgâhlar
    g.add(new THREE.ConeGeometry(0.35, 0.45, 8).translate(0.8, 0.25, -0.9), '#f2c230');
    g.box(0.3, 0.25, 0.25, -0.9, 0.02, 1.1, '#f6a5c0').box(0.3, 0.25, 0.25, 0.9, 0.02, 1.1, '#9fd4f5');
    tree(g, 1.25, 1.25); tree(g, -1.25, 1.25);
    return g.build();
  },
  'hizmet-stadyum': () => stadyumModel(BASE),
  'hizmet-kayak': () => {
    // Dağ evi: derin taş temel (dik yamaçta havada kalmasın), ahşap gövde, karlı çatı, kayak askısı
    const g = new GeoBuilder().box(1.92, 2.99, 1.92, 0, -2.98, 0, '#8f8a80').box(1.9, 0.02, 1.9, 0, 0, 0, '#eef2f5');
    g.box(1.2, 0.55, 0.8, -0.2, 0.02, -0.3, '#9c6b45').box(1.22, 0.08, 0.82, -0.2, 0.3, -0.3, '#7d5233');
    g.add(new THREE.CylinderGeometry(0, 0.6, 0.45, 4, 1).rotateY(Math.PI / 4).scale(1.25, 1, 0.8).translate(-0.2, 0.8, -0.3), '#f4f7fa');
    for (let k = 0; k < 4; k++) g.panel(0.16, 0.16, -0.62 + k * 0.28, 0.25, 0.101, GLASS, 1);
    g.panel(0.2, 0.3, 0.25, 0.02, 0.101, DARK).box(0.5, 0.12, 0.03, -0.2, 0.62, 0.11, '#e8412c');
    // Kayak askısı ve dikili kayaklar
    g.box(0.7, 0.04, 0.05, 0.4, 0.35, 0.5, '#7d5233').box(0.05, 0.35, 0.05, 0.08, 0.02, 0.5, '#7d5233').box(0.05, 0.35, 0.05, 0.72, 0.02, 0.5, '#7d5233');
    ['#e8412c', '#2f6fe0', '#f2c230', '#4cc38a'].forEach((c, k) => g.box(0.04, 0.45, 0.02, 0.16 + k * 0.15, 0.02, 0.54, c));
    // Bayraklı kapı (kayak pisti başlangıcı)
    g.box(0.03, 0.5, 0.03, 0.75, 0.02, -0.7, '#ffffff').box(0.2, 0.12, 0.01, 0.85, 0.38, -0.7, '#e8412c');
    g.box(0.03, 0.5, 0.03, 0.35, 0.02, -0.7, '#ffffff').box(0.2, 0.12, 0.01, 0.45, 0.38, -0.7, '#2f6fe0');
    return g.build();
  },
  'hizmet-restoran': () => {
    // Manzaralı restoran: derin temel, camlı salon, terasta şemsiyeli masalar
    const g = new GeoBuilder().box(0.96, 2.99, 0.96, 0, -2.98, 0, '#8f8a80').box(0.94, 0.02, 0.94, 0, 0, 0, '#c9b79a');
    g.box(0.6, 0.4, 0.45, 0, 0.02, -0.2, '#f2ead8').box(0.66, 0.05, 0.5, 0, 0.42, -0.2, '#9c4a3c');
    g.panel(0.5, 0.2, 0, 0.12, 0.026, '#86b7d6', 1).box(0.4, 0.09, 0.02, 0, 0.47, 0.04, '#f2c230');
    for (const x of [-0.25, 0.25]) {
      g.cylinder(0.08, 0.1, x, 0.02, 0.3, '#ffffff', 8).cylinder(0.012, 0.3, x, 0.02, 0.3, '#8c949c', 4);
      g.add(new THREE.ConeGeometry(0.17, 0.1, 8).translate(x, 0.36, 0.3), x < 0 ? '#e8412c' : '#3f9fe0');
    }
    return g.box(0.92, 0.08, 0.02, 0, 0.02, 0.46, '#7d5233').build();
  },
  // ---------- Eğlence (Not 26) ----------
  'hizmet-dondurma': () => {
    // Küçük dükkân, çizgili tente, dev külah tabela, önde iki masa
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#f3e9d9');
    g.box(0.6, 0.42, 0.4, 0, 0.02, -0.2, '#fde4ec').box(0.64, 0.04, 0.44, 0, 0.44, -0.2, '#f2f2ee');
    for (let k = 0; k < 4; k++) g.add(new THREE.BoxGeometry(0.15, 0.025, 0.18).rotateX(0.4).translate(-0.225 + k * 0.15, 0.36, 0.05), k % 2 ? '#ffffff' : '#ff7fa8');
    g.panel(0.36, 0.18, 0, 0.12, 0.006, '#86b7d6', 1);
    g.add(new THREE.ConeGeometry(0.07, 0.22, 8).rotateX(Math.PI).translate(0.25, 0.6, -0.2), '#e0a35a');
    g.add(new THREE.IcosahedronGeometry(0.08, 1).translate(0.25, 0.74, -0.2), '#ffd1e0');
    for (const x of [-0.22, 0.18]) g.cylinder(0.07, 0.015, x, 0.13, 0.3, '#ffffff', 8).cylinder(0.01, 0.13, x, 0.02, 0.3, '#8c949c', 4);
    return g.build();
  },
  'hizmet-lokanta': () => {
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#d9c7a8');
    g.box(0.7, 0.5, 0.5, 0, 0.02, -0.16, '#f4e6c8').roof(0.78, 0.22, 0.58, 0, 0.52, -0.16, '#b5523b');
    g.panel(0.2, 0.28, -0.15, 0.02, 0.096, '#6b4a33').panel(0.22, 0.16, 0.16, 0.16, 0.096, '#86b7d6', 1);
    g.box(0.36, 0.08, 0.02, 0, 0.4, 0.1, '#3f8a3a'); // tabela
    for (const x of [-0.25, 0.05, 0.3]) g.box(0.12, 0.08, 0.12, x, 0.02, 0.32, '#ffffff').box(0.04, 0.05, 0.04, x + 0.09, 0.02, 0.32, '#8a5a3a');
    return g.build();
  },
  'hizmet-sinema': () => {
    // Yüksek cephe, büyük afiş, ışıklı saçak
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#c9c3b6');
    g.box(0.8, 0.85, 0.66, 0, 0.02, -0.1, '#6b3a8a').box(0.84, 0.05, 0.7, 0, 0.87, -0.1, '#2c2140');
    g.panel(0.5, 0.32, 0, 0.42, 0.236, '#ffd23f', 1).panel(0.4, 0.22, 0, 0.47, 0.237, '#e8412c', 1);
    g.box(0.8, 0.05, 0.22, 0, 0.32, 0.34, '#f2f2ee');
    for (let k = 0; k < 6; k++) g.box(0.04, 0.03, 0.03, -0.33 + k * 0.13, 0.3, 0.45, '#fff6b0');
    g.panel(0.36, 0.28, 0, 0.02, 0.236, '#2c2140');
    return g.build();
  },
  'hizmet-avm': () => {
    // Geniş camlı kutu, girişte kubbe, çatıda tabela, önde otopark
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#6b7178');
    g.box(1.7, 0.75, 1.05, 0, 0.02, -0.35, '#e9edf2').box(1.74, 0.05, 1.09, 0, 0.77, -0.35, '#9aa4ae');
    floors(g, 1.7, 1.05, 0.12, 0.3, 2, 8, '#7fb6d8', -0.35);
    g.box(0.5, 0.55, 0.25, 0, 0.02, 0.28, '#7fb6d8');
    dome(g, 0.22, 0, 0.57, 0.28, '#bfe0f2');
    g.box(0.9, 0.2, 0.04, 0, 0.82, 0.16, '#e8412c').panel(0.7, 0.1, 0, 0.87, 0.181, '#ffffff', 1);
    for (let k = 0; k < 5; k++) g.box(0.02, 0.01, 0.35, -0.8 + k * 0.4, 0.02, 0.7, '#f2f2ee'); // park çizgileri
    return g.build();
  },
  'hizmet-konser': () => {
    // Dalga çatılı salon ve açık sahne
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#d9d4c7');
    g.box(1.5, 0.6, 1.0, 0, 0.02, -0.35, '#f2ead8');
    for (let k = 0; k < 3; k++) g.add(new THREE.CylinderGeometry(0.25, 0.25, 1.0, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, 0.7, 1).translate(-0.5 + k * 0.5, 0.62, -0.35), ['#e8412c', '#f2c230', '#2f9e8f'][k]);
    floors(g, 1.5, 1.0, 0.12, 0.25, 1, 6, GLASS, -0.35);
    // Sahne ve hoparlörler
    g.box(1.0, 0.12, 0.45, 0, 0.02, 0.5, '#3d3a36').box(1.0, 0.03, 0.05, 0, 0.6, 0.3, '#3d3a36');
    g.box(0.12, 0.3, 0.1, -0.55, 0.02, 0.5, '#222').box(0.12, 0.3, 0.1, 0.55, 0.02, 0.5, '#222');
    for (let k = 0; k < 4; k++) g.add(new THREE.ConeGeometry(0.04, 0.1, 6).rotateX(Math.PI).translate(-0.3 + k * 0.2, 0.55, 0.3), ['#ff5d7a', '#3fa9f5', '#ffd23f', '#57c76a'][k]);
    return g.build();
  },
  // ---------- Turistik yerler (Not 29) ----------
  'hizmet-muze': () => {
    // Sütunlu, üçgen alınlıklı klasik yapı, geniş merdiven
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#e3dccb');
    for (let k = 0; k < 3; k++) g.box(1.5 - k * 0.06, 0.06, 1.3 - k * 0.06, 0, 0.02 + k * 0.06, -0.1, '#efe9dc');
    g.box(1.3, 0.7, 0.85, 0, 0.2, -0.25, '#f4efe3');
    for (let k = 0; k < 6; k++) g.cylinder(0.045, 0.62, -0.55 + k * 0.22, 0.2, 0.3, '#fbf8f0', 8);
    g.box(1.36, 0.08, 0.3, 0, 0.82, 0.2, '#f4efe3');
    g.add(new THREE.CylinderGeometry(0, 0.75, 0.25, 3, 1).rotateY(Math.PI / 2).scale(1.0, 1, 0.5).translate(0, 1.02, 0.2), '#e3dccb');
    g.box(1.36, 0.1, 0.9, 0, 0.9, -0.25, '#d9d0bd');
    g.panel(0.24, 0.4, 0, 0.2, 0.176, DARK);
    g.box(0.5, 0.25, 0.04, 0.65, 0.02, 0.8, '#3d6a8a').panel(0.4, 0.12, 0.65, 0.1, 0.821, '#ffffff'); // afiş
    return g.build();
  },
  'hizmet-heykel': () => {
    // Kaide üstünde küçük figür
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#cfe3b4');
    g.box(0.5, 0.03, 0.5, 0, 0.02, 0, '#d9d4c7').box(0.26, 0.3, 0.26, 0, 0.05, 0, '#cbc4b3');
    g.box(0.12, 0.22, 0.08, 0, 0.35, 0, '#8fa9a0').add(new THREE.IcosahedronGeometry(0.06, 0).translate(0, 0.62, 0), '#8fa9a0');
    g.box(0.18, 0.04, 0.04, 0.06, 0.5, 0, '#8fa9a0'); // uzanan kol
    tree(g, -0.32, 0.3, 0.8); tree(g, 0.32, -0.3, 0.8);
    return g.build();
  },
  'hizmet-anit': () => {
    // Uzun dikilitaş, çevresinde çiçek
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#e3dccb');
    g.box(0.46, 0.08, 0.46, 0, 0.02, 0, '#cbc4b3').box(0.3, 0.12, 0.3, 0, 0.1, 0, '#d9d4c7');
    g.add(new THREE.CylinderGeometry(0.06, 0.11, 1.4, 4, 1).rotateY(Math.PI / 4).translate(0, 0.92, 0), '#e9e1d0');
    g.add(new THREE.ConeGeometry(0.085, 0.16, 4).rotateY(Math.PI / 4).translate(0, 1.7, 0), '#c9b26a');
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; g.add(new THREE.IcosahedronGeometry(0.04, 0).translate(Math.cos(a) * 0.32, 0.06, Math.sin(a) * 0.32), ['#e0283c', '#ffd21f', '#f58fb0'][k % 3]); }
    return g.build();
  },
  'hizmet-buyukAnit': () => {
    // Kafes kule: dört ayak, katlar, sivri tepe (uzaktan şehir simgesi)
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#cfe3b4');
    g.box(1.9, 0.021, 0.2, 0, 0, 0, '#e3d6b4').box(0.2, 0.021, 1.9, 0, 0, 0, '#e3d6b4');
    const C = '#8a6a4a';
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(new THREE.BoxGeometry(0.08, 1.4, 0.08).translate(0, 0.7, 0).rotateZ(x * 0.32).rotateX(-z * 0.32).translate(x * 0.7, 0, z * 0.7), C);
    g.box(0.95, 0.06, 0.95, 0, 0.75, 0, C).box(0.6, 0.06, 0.6, 0, 1.3, 0, C);
    g.add(new THREE.CylinderGeometry(0.04, 0.16, 1.2, 4, 1).rotateY(Math.PI / 4).translate(0, 1.95, 0), C);
    g.add(new THREE.ConeGeometry(0.04, 0.4, 4).translate(0, 2.75, 0), '#c9b26a');
    g.panel(0.7, 0.05, 0, 0.79, 0.481, '#fff6b0', 1); // gece ışıkları
    return g.build();
  },
  'hizmet-saat': () => {
    // Taş saat kulesi: dört yüzde saat, sivri çatı
    const g = new GeoBuilder().box(0.92, 0.6, 0.92, 0, -0.58, 0, BASE).box(0.9, 0.02, 0.9, 0, 0.004, 0, '#d9d4c7');
    g.box(0.4, 0.1, 0.4, 0, 0.02, 0, '#bdb4a2').box(0.32, 1.3, 0.32, 0, 0.1, 0, '#e3d3b0');
    for (let k = 0; k < 3; k++) g.box(0.34, 0.03, 0.34, 0, 0.45 + k * 0.35, 0, '#c9b896');
    for (let d = 0; d < 4; d++) {
      const a = d * Math.PI / 2;
      g.add(new THREE.CircleGeometry(0.11, 16).translate(0, 1.22, 0.162).rotateY(a), '#ffffff', 1);
      g.add(new THREE.BoxGeometry(0.012, 0.08, 0.005).translate(0, 1.25, 0.166).rotateY(a), '#222');
    }
    g.add(new THREE.ConeGeometry(0.27, 0.45, 4).rotateY(Math.PI / 4).translate(0, 1.63, 0), '#5a7a8a');
    g.panel(0.12, 0.2, 0, 0.1, 0.161, DARK);
    return g.build();
  },
  'hizmet-kilise': () => {
    const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#cfe3b4');
    g.box(0.8, 0.6, 1.3, -0.1, 0.02, -0.25, '#e9e1d0');
    g.roof(0.95, 0.45, 1.45, -0.1, 0.62, -0.25, '#8a4a3a');
    // Çan kulesi
    g.box(0.36, 1.3, 0.36, -0.1, 0.02, 0.55, '#e9e1d0');
    g.add(new THREE.ConeGeometry(0.28, 0.6, 4).rotateY(Math.PI / 4).translate(-0.1, 1.62, 0.55), '#8a4a3a');
    g.box(0.03, 0.22, 0.03, -0.1, 1.92, 0.55, '#c9b26a').box(0.14, 0.03, 0.03, -0.1, 2.05, 0.55, '#c9b26a');
    g.panel(0.16, 0.28, -0.1, 0.02, 0.736, DARK);
    g.panel(0.12, 0.2, -0.1, 0.9, 0.736, '#c96f5a', 1);
    tree(g, 0.65, 0.65); tree(g, 0.6, -0.6, 1.1);
    return g.build();
  },
};

/**
 * 1900'ler hizmet binaları (Not 2, 40): `hizmet-<id>@1900`. Taş, tuğla ve ahşap; kiremit çatı, kepenkli pencere.
 * Buhar santrali yalnızca eski çağlarda kurulur, bu yüzden çağ eki yok.
 */
const STONE = '#ddd0b4';
const STONE_D = '#b9a98a';
const CREAM = '#efe6d2';
const base2 = (c: string) => new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, c);
const base1 = (c: string) => new GeoBuilder().box(0.96, 0.59, 0.96, 0, -0.58, 0, BASE).box(0.94, 0.02, 0.94, 0, 0, 0, c);
/** x0 ortalı, w genişliğinde n pencere. */
function oldRow(g: GeoBuilder, x0: number, y: number, w: number, z: number, n: number, ww = 0.08, hh = 0.13, sh = true) {
  const gap = w / n;
  for (let k = 0; k < n; k++) oldWindow(g, x0 - w / 2 + gap * (k + 0.5), y, z, ww, hh, sh);
}
const flag = (g: GeoBuilder, x: number, y: number, z: number, h = 0.6) =>
  bez(g.cylinder(0.012, h, x, y, z, '#dcdcdc', 5), 0.2, 0.12, x + 0.1, y + h - 0.13, z, h, '#d0302a');
/** Atlı araba: tahta kasa, iki tekerlek, at. */
function carriage(g: GeoBuilder, x: number, z: number, c = '#6d4a2e') {
  g.box(0.16, 0.1, 0.3, x, 0.08, z, c).box(0.17, 0.02, 0.31, x, 0.18, z, '#3d3a36');
  for (const s of [-1, 1]) g.add(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 10).rotateZ(Math.PI / 2).translate(x + s * 0.09, 0.07, z - 0.04), '#3d2a1a');
  g.box(0.06, 0.08, 0.2, x, 0.1, z + 0.3, '#7a5534').box(0.05, 0.08, 0.06, x, 0.16, z + 0.42, '#7a5534');
  for (const dx of [-0.02, 0.02]) for (const dz of [0.23, 0.37]) g.box(0.015, 0.1, 0.015, x + dx, 0, z + dz, '#5a3e26');
}

Object.assign(SERVICE_MODELS, {
  'hizmet-okul@1900': () => {
    // Taş mektep: tek kat, çan kulesi, toprak avlu
    const g = base2('#cfd9a8');
    g.box(1.4, 0.5, 0.6, 0, 0.02, -0.4, STONE).roof(1.55, 0.28, 0.72, 0, 0.52, -0.4, ROOF_OLD);
    oldRow(g, 0, 0.22, 1.3, -0.098, 6, 0.09, 0.17, false);
    g.panel(0.16, 0.26, 0, 0.02, -0.096, WOOD);
    g.box(0.22, 0.32, 0.22, 0, 0.62, -0.4, STONE).roof(0.3, 0.22, 0.3, 0, 0.94, -0.4, ROOF_OLD);
    g.panel(0.08, 0.12, 0, 0.75, -0.289, DARK);
    g.box(1.6, 0.012, 0.65, 0, 0.02, 0.45, '#d9c9a3');
    flag(g, -0.8, 0.02, 0.75, 0.8);
    tree(g, 0.7, 0.7); tree(g, 0.35, 0.8, 0.9);
    return g.build();
  },
  'hizmet-saglikOcagi@1900': () => {
    // Dispanser: tek katlı, kepenkli taş ev, bahçede kalpli levha ve gaz lambası
    const g = new GeoBuilder().box(0.96, 0.6, 0.96, 0, -0.58, 0, '#cbbf9f');
    g.box(0.7, 0.4, 0.5, 0, 0.02, -0.14, '#efe0bf').box(0.71, 0.06, 0.51, 0, 0.02, -0.14, '#b98d62');
    gable(g, 0.8, 0.24, 0.62, 0, 0.42, -0.14, '#b5563c');
    g.box(0.05, 0.2, 0.05, 0.22, 0.52, -0.2, '#9a6a4c').panel(0.14, 0.28, 0, 0.02, 0.112, WOOD);
    for (const x of [-0.22, 0.22]) {
      g.panel(0.12, 0.18, x, 0.14, 0.112, '#86b7d6', 1);
      for (const k of [-0.085, 0.085]) g.box(0.04, 0.19, 0.012, x + k, 0.135, 0.112, '#4f7f6a');
    }
    g.box(0.02, 0.34, 0.02, -0.38, 0.02, 0.3, '#5b4636').box(0.2, 0.17, 0.02, -0.38, 0.3, 0.3, '#ffffff');
    kalp(g, -0.38, 0.39, 0.312, 0.055);
    g.cylinder(0.012, 0.42, 0.38, 0.02, 0.34, DARK, 6).box(0.06, 0.08, 0.06, 0.38, 0.44, 0.34, '#ffe39a');
    return g.build();
  },
  'hizmet-hastane@1900': () => {
    // İki katlı taş hastane, ortada alınlık, H levhası
    const g = base2('#cfe3b4');
    g.box(1.6, 0.78, 0.62, 0, 0.02, -0.4, CREAM).box(1.66, 0.05, 0.68, 0, 0.8, -0.4, STONE_D).roof(1.62, 0.3, 0.64, 0, 0.85, -0.4, ROOF_OLD);
    oldRow(g, 0, 0.14, 1.5, -0.088, 7, 0.08, 0.15);
    oldRow(g, 0, 0.5, 1.5, -0.088, 7, 0.08, 0.15);
    g.box(0.5, 0.86, 0.1, 0, 0.02, -0.06, STONE).roof(0.56, 0.18, 0.12, 0, 0.88, -0.06, ROOF_OLD);
    g.panel(0.18, 0.3, 0, 0.02, -0.008, WOOD);
    g.panel(0.17, 0.17, 0, 0.69, -0.008, HASTANE_MAVI).add(harfH(0.12).translate(0, 0.775, -0.004), '#ffffff');
    g.box(1.0, 0.012, 0.6, 0, 0.02, 0.45, '#d9c9a3');
    tree(g, -0.7, 0.6); tree(g, 0.7, 0.6); tree(g, -0.75, 0.85, 0.9); tree(g, 0.75, 0.85, 0.9);
    return g.build();
  },
  'hizmet-itfaiye@1900': () => {
    // Tuğla tulumba binası: iki büyük ahşap kapı ve yüksek yangın gözetleme kulesi
    const g = base2('#c9c2b0');
    g.box(1.1, 0.6, 0.7, -0.3, 0.02, -0.35, BRICK).roof(1.2, 0.28, 0.8, -0.3, 0.62, -0.35, ROOF_OLD);
    for (const x of [-0.58, -0.08]) g.panel(0.36, 0.42, x, 0.02, 0.003, WOOD).panel(0.02, 0.42, x, 0.02, 0.005, '#3d2a1a');
    oldRow(g, -0.3, 0.48, 1.0, 0.003, 4, 0.07, 0.08, false);
    g.box(0.36, 1.5, 0.36, 0.6, 0.02, -0.5, BRICK).box(0.46, 0.26, 0.46, 0.6, 1.52, -0.5, CREAM).roof(0.56, 0.24, 0.56, 0.6, 1.78, -0.5, ROOF_OLD);
    for (const s of [-1, 1]) g.panel(0.1, 0.16, 0.6 + s * 0.1, 1.57, -0.268, DARK);
    g.cylinder(0.05, 0.1, 0.6, 2.02, -0.5, '#c9a43a', 6);
    carriage(g, 0.45, 0.35, '#c0302a');
    return g.build();
  },
  'hizmet-polis@1900': () => {
    // Taş karakol: iki kat, kapı üstünde fener, bayrak
    const g = base2('#c9c2b0');
    g.box(1.2, 0.75, 0.6, -0.15, 0.02, -0.4, STONE_D).box(1.26, 0.05, 0.66, -0.15, 0.77, -0.4, '#8a7a60').roof(1.22, 0.24, 0.62, -0.15, 0.82, -0.4, ROOF_OLD);
    oldRow(g, -0.15, 0.14, 1.1, -0.098, 5, 0.08, 0.15, false);
    oldRow(g, -0.15, 0.5, 1.1, -0.098, 5, 0.08, 0.15, false);
    g.panel(0.18, 0.28, -0.15, 0.02, -0.096, '#2f3f5a');
    g.box(0.06, 0.08, 0.06, -0.15, 0.34, -0.06, '#f2d64a');
    flag(g, 0.65, 0.02, -0.3, 1.0);
    g.box(0.6, 0.012, 0.5, 0.4, 0.02, 0.45, '#d9c9a3');
    tree(g, -0.6, 0.6); tree(g, 0.7, 0.7);
    return g.build();
  },
  'hizmet-belediye@1900': () => {
    // Sütunlu taş belediye sarayı, saat kulesi
    const g = base2('#cfd6c0');
    g.box(1.6, 0.8, 0.7, 0, 0.02, -0.4, CREAM).box(1.7, 0.06, 0.8, 0, 0.82, -0.4, STONE_D);
    oldRow(g, -0.55, 0.15, 0.5, -0.048, 2, 0.08, 0.16, false); oldRow(g, 0.55, 0.15, 0.5, -0.048, 2, 0.08, 0.16, false);
    oldRow(g, -0.55, 0.5, 0.5, -0.048, 2, 0.08, 0.16, false); oldRow(g, 0.55, 0.5, 0.5, -0.048, 2, 0.08, 0.16, false);
    g.box(0.8, 0.04, 0.3, 0, 0.02, 0.08, STONE_D);
    for (let k = 0; k < 5; k++) g.cylinder(0.035, 0.7, -0.32 + k * 0.16, 0.06, 0.18, '#f6f1e4', 8);
    g.add(new THREE.ConeGeometry(0.5, 0.2, 3).rotateX(Math.PI / 2).rotateZ(Math.PI).scale(1, 1, 0.3).translate(0, 0.86, 0.12), STONE_D);
    g.panel(0.18, 0.3, 0, 0.02, -0.047, WOOD);
    g.box(0.36, 0.42, 0.36, 0, 0.88, -0.4, CREAM).panel(0.18, 0.18, 0, 1.0, -0.218, '#ffffff', 1);
    dome(g, 0.2, 0, 1.3, -0.4, '#6f8f7a');
    flag(g, 0, 1.48, -0.4, 0.35);
    g.box(1.6, 0.012, 0.55, 0, 0.02, 0.62, '#d9c9a3');
    return g.build();
  },
  'hizmet-banka@1900': () => {
    // Küçük sütunlu taş banka
    const g = base1('#c9c2b0');
    g.box(0.72, 0.6, 0.5, 0, 0.02, -0.12, '#e3dac6').box(0.78, 0.06, 0.56, 0, 0.62, -0.12, STONE_D);
    for (let k = 0; k < 4; k++) g.cylinder(0.03, 0.54, -0.24 + k * 0.16, 0.06, 0.2, '#f6f1e4', 8);
    g.box(0.66, 0.04, 0.22, 0, 0.02, 0.2, STONE_D).box(0.7, 0.05, 0.22, 0, 0.6, 0.2, STONE_D);
    g.panel(0.14, 0.24, 0, 0.06, 0.132, '#5a3e26');
    g.panel(0.3, 0.06, 0, 0.5, 0.132, '#c9a43a');
    return g.build();
  },
  'hizmet-postane@1900': () => {
    // Hardal renkli posta binası, kırmızı levha, önünde posta kutusu
    const g = base1('#c9c2b0');
    g.box(0.66, 0.5, 0.52, 0, 0.02, -0.12, '#d9b56a').roof(0.74, 0.24, 0.6, 0, 0.52, -0.12, ROOF_OLD);
    oldWindow(g, -0.2, 0.18, 0.142, 0.08, 0.15); oldWindow(g, 0.2, 0.18, 0.142, 0.08, 0.15);
    g.panel(0.14, 0.24, 0, 0.02, 0.142, WOOD).panel(0.3, 0.07, 0, 0.4, 0.143, '#c0302a');
    g.box(0.08, 0.16, 0.06, 0.3, 0.02, 0.32, '#c0302a');
    return g.build();
  },
  'hizmet-market@1900': () => {
    // Bakkal: ahşap dükkân, çizgili tente, önünde sandıklar
    const g = base1('#c9c2b0');
    g.box(0.62, 0.45, 0.5, 0, 0.02, -0.12, '#e8dcc0').roof(0.7, 0.22, 0.58, 0, 0.47, -0.12, ROOF_OLD);
    g.panel(0.4, 0.22, -0.06, 0.08, 0.132, '#e0b866', 1).panel(0.12, 0.26, 0.21, 0.02, 0.132, WOOD);
    for (let k = 0; k < 5; k++) g.box(0.13, 0.025, 0.2, -0.26 + k * 0.13, 0.33, 0.23, k % 2 ? '#ffffff' : '#c0302a');
    g.box(0.12, 0.08, 0.1, -0.2, 0.02, 0.34, WOOD).box(0.1, 0.03, 0.08, -0.2, 0.1, 0.34, '#e8a23a');
    g.box(0.12, 0.08, 0.1, -0.05, 0.02, 0.36, WOOD).box(0.1, 0.03, 0.08, -0.05, 0.1, 0.36, '#6fae3c');
    return g.build();
  },
  'hizmet-sinema@1900': () => {
    // Süslü cepheli sinema, ışıklı tente
    const g = base2('#c9c2b0');
    g.box(1.5, 0.85, 1.0, 0, 0.02, -0.3, '#d8b98a').box(1.56, 0.06, 1.06, 0, 0.87, -0.3, '#9a7a52');
    g.box(0.7, 0.22, 0.08, 0, 0.93, 0.16, '#d8b98a');
    dome(g, 0.12, 0, 1.15, 0.16, '#c9a43a');
    g.box(1.1, 0.04, 0.3, 0, 0.42, 0.33, '#3d3a36').panel(1.1, 0.08, 0, 0.46, 0.481, '#f2d64a', 1);
    g.panel(0.36, 0.3, 0, 0.02, 0.202, '#6d2a2a');
    for (const x of [-0.5, 0.5]) g.panel(0.2, 0.28, x, 0.08, 0.202, '#e8dcc0').panel(0.16, 0.22, x, 0.11, 0.204, '#b84a3a');
    oldRow(g, 0, 0.6, 1.2, 0.202, 5, 0.08, 0.14, false);
    return g.build();
  },
  'hizmet-avm@1900': () => {
    // Kapalı çarşı: alçak taş yapı, sıra sıra kubbe, kemerli kapı
    const g = base2('#d9c9a3');
    g.box(1.8, 0.45, 1.5, 0, 0.02, -0.15, STONE);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) dome(g, 0.24, -0.58 + c * 0.58, 0.47, -0.5 + r * 0.6, '#a6aeb0');
    g.panel(0.3, 0.34, 0, 0.02, 0.602, '#5a3e26').add(new THREE.CircleGeometry(0.15, 10, 0, Math.PI).translate(0, 0.36, 0.602), '#5a3e26');
    for (const x of [-0.6, 0.6]) {
      g.panel(0.36, 0.2, x, 0.06, 0.602, '#e0b866', 1);
      g.box(0.4, 0.02, 0.18, x, 0.3, 0.69, x < 0 ? '#2f7a8a' : '#b84a3a');
    }
    return g.build();
  },
  'hizmet-otogar@1900': () => {
    // Araba durağı: ahşap ahır, saman balyaları, bekleyen atlı araba
    const g = base2('#c8b48a');
    g.box(1.4, 0.5, 0.6, 0, 0.02, -0.55, WOOD).roof(1.5, 0.3, 0.72, 0, 0.52, -0.55, '#8a5a3a');
    for (let k = 0; k < 4; k++) g.panel(0.24, 0.32, -0.5 + k * 0.33, 0.02, -0.248, '#2e221a');
    g.panel(0.5, 0.08, 0, 0.4, -0.247, '#efe6d2');
    for (const [x, z] of [[0.75, -0.05], [0.6, 0.1], [0.8, 0.2]]) g.add(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 10).rotateZ(Math.PI / 2).translate(x, 0.1, z), '#e0c060');
    carriage(g, -0.4, 0.1, '#2f5a3a');
    carriage(g, 0.1, 0.3);
    return g.build();
  },
  'hizmet-kargo@1900': () => {
    // Nakliye ambarı: büyük tuğla depo, iki kanatlı kapı, sandıklar
    const g = base2('#bdb6a6');
    g.box(1.5, 0.7, 1.0, 0, 0.02, -0.35, BRICK).roof(1.6, 0.35, 1.1, 0, 0.72, -0.35, '#6b6560');
    g.panel(0.5, 0.5, -0.3, 0.02, 0.152, WOOD).panel(0.02, 0.5, -0.3, 0.02, 0.154, '#3d2a1a');
    g.panel(0.3, 0.3, 0.4, 0.02, 0.152, WOOD);
    oldRow(g, 0, 0.55, 1.3, 0.152, 5, 0.08, 0.08, false);
    for (const [x, z] of [[0.35, 0.45], [0.55, 0.5], [0.45, 0.68]]) g.box(0.16, 0.14, 0.16, x, 0.02, z, '#a07848');
    carriage(g, -0.55, 0.45, '#a07848');
    return g.build();
  },
  'hizmet-ruzgar@1900': () => {
    // Yel değirmeni: taş gövde, sivri çatı, dört kanat
    const g = base1('#a9cf8a');
    g.add(new THREE.CylinderGeometry(0.18, 0.27, 0.95, 12).translate(0, 0.5, 0), '#e3dac6');
    g.add(new THREE.ConeGeometry(0.23, 0.28, 12).translate(0, 1.11, 0), ROOF_OLD);
    g.panel(0.1, 0.18, 0, 0.02, 0.255, WOOD);
    oldWindow(g, 0, 0.5, 0.228, 0.06, 0.09, false);
    g.box(0.05, 0.05, 0.12, 0, 0.82, 0.22, WOOD);
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      g.add(new THREE.BoxGeometry(0.02, 0.62, 0.02).translate(0, 0.31, 0).rotateZ(a).translate(0, 0.85, 0.29), WOOD);
      g.add(new THREE.BoxGeometry(0.11, 0.42, 0.01).translate(0.06, 0.38, 0).rotateZ(a).translate(0, 0.85, 0.3), '#efe6d2');
    }
    return g.build();
  },
  'hizmet-santral': () => {
    // Buhar santrali: tuğla kazan dairesi, iki yüksek baca, kömür yığını
    const g = base2('#a8a39a');
    g.box(1.3, 0.7, 0.8, -0.2, 0.02, -0.35, BRICK).roof(1.36, 0.25, 0.86, -0.2, 0.72, -0.35, '#5f5a55');
    oldRow(g, -0.2, 0.22, 1.2, 0.052, 5, 0.1, 0.26, false);
    g.panel(0.22, 0.3, -0.2, 0.02, 0.054, '#3d2a1a');
    chimney(g, 0.6, 0.02, -0.65, 1.7, 0.1);
    chimney(g, 0.6, 0.02, -0.2, 1.35, 0.09);
    g.box(0.06, 0.06, 0.3, 0.32, 0.5, -0.42, '#6b6560');
    g.add(new THREE.ConeGeometry(0.32, 0.26, 8).translate(0.5, 0.15, 0.55), '#2e2b28');
    g.add(new THREE.ConeGeometry(0.2, 0.18, 7).translate(0.15, 0.11, 0.7), '#3a3632');
    g.box(0.3, 0.12, 0.18, -0.6, 0.02, 0.6, '#5a3e26').box(0.26, 0.06, 0.14, -0.6, 0.14, 0.6, '#2e2b28');
    return g.build();
  },
} satisfies Record<string, () => THREE.BufferGeometry>);

/**
 * Not 8: sofra (çiftlik, meyve bahçesi, balıkçı) ve hizmet zinciri (benzinci, tamirci).
 * Her birinin 1900 karşılığı var: ahşap ahır, taş çit, yelkenli kayık, gaz yağı deposu, demirci.
 */
const cow = (g: GeoBuilder, x: number, z: number, a = 0) => {
  const r = (dx: number, dz: number) => [x + dx * Math.cos(a) - dz * Math.sin(a), z + dx * Math.sin(a) + dz * Math.cos(a)] as const;
  const [bx, bz] = r(0, 0), [hx, hz] = r(0, 0.11);
  g.add(new THREE.BoxGeometry(0.07, 0.06, 0.16).rotateY(-a).translate(bx, 0.06, bz), '#f4f1ea');
  g.add(new THREE.BoxGeometry(0.072, 0.03, 0.05).rotateY(-a).translate(bx, 0.07, bz), '#2b2b2b');
  g.add(new THREE.BoxGeometry(0.05, 0.05, 0.05).rotateY(-a).translate(hx, 0.08, hz), '#f4f1ea');
  for (const [dx, dz] of [[-0.025, 0.05], [0.025, 0.05], [-0.025, -0.05], [0.025, -0.05]]) { const [lx, lz] = r(dx, dz); g.box(0.015, 0.035, 0.015, lx, 0, lz, '#5a4a3a'); }
};
const fruitTree = (g: GeoBuilder, x: number, z: number, fruit: string) => {
  g.cylinder(0.025, 0.12, x, 0, z, '#7a5534', 5);
  g.add(new THREE.IcosahedronGeometry(0.13, 0).translate(x, 0.22, z), '#4f9a3c');
  for (const [dx, dy, dz] of [[0.09, 0.2, 0.05], [-0.07, 0.25, 0.06], [0.03, 0.3, -0.09], [-0.05, 0.16, -0.08]]) g.add(new THREE.IcosahedronGeometry(0.025, 0).translate(x + dx, dy, z + dz), fruit);
};
const fence = (g: GeoBuilder, w: number, d: number, c: string, h = 0.08) => {
  g.box(w, h, 0.02, 0, 0.02, -d / 2, c).box(w, h, 0.02, 0, 0.02, d / 2, c).box(0.02, h, d, -w / 2, 0.02, 0, c).box(0.02, h, d, w / 2, 0.02, 0, c);
};
function boat(g: GeoBuilder, x: number, z: number, sail: boolean) {
  g.box(0.14, 0.05, 0.34, x, 0.03, z, sail ? '#8a5a3a' : '#f2f2ee').box(0.15, 0.015, 0.35, x, 0.08, z, sail ? '#5a3e26' : '#2f6fe0');
  g.add(new THREE.ConeGeometry(0.07, 0.1, 4).rotateX(Math.PI / 2).rotateZ(Math.PI / 4).scale(1, 0.5, 1).translate(x, 0.055, z + 0.21), sail ? '#8a5a3a' : '#f2f2ee');
  if (sail) {
    g.cylinder(0.008, 0.42, x, 0.08, z - 0.02, '#5a3e26', 5);
    g.add(new THREE.ConeGeometry(0.12, 0.34, 3).scale(0.12, 1, 1).translate(x, 0.3, z - 0.09), '#f2ead0'); // üçgen yelken
  } else g.box(0.08, 0.08, 0.08, x, 0.09, z - 0.06, '#e3e7ea').panel(0.06, 0.03, x, 0.13, z - 0.019, GLASS);
}

function ciftlik1900(yeniInek = false): THREE.BufferGeometry {
  // Ahşap ahır, saman yığını, taş çitli ağıl
  const g = base2('#b9cf8a');
  g.box(0.8, 0.42, 0.6, -0.45, 0.02, -0.5, WOOD).roof(0.92, 0.34, 0.72, -0.45, 0.44, -0.5, '#b89a5a');
  g.panel(0.26, 0.3, -0.45, 0.02, -0.198, '#4a3222');
  g.add(new THREE.ConeGeometry(0.22, 0.4, 10).translate(0.3, 0.22, -0.6), '#e0c060');
  const f = new GeoBuilder(); fence(f, 1.6, 0.8, '#a8a39a', 0.07); g.add(f.build().translate(0, 0, 0.45), '#ffffff');
  if (yeniInek) { if (!KOY_MODEL.gezen) for (const x of suru()) g.addBuilt(x); }
  else { cow(g, -0.4, 0.4, 0.6); cow(g, 0.1, 0.55, -0.4); cow(g, 0.45, 0.3, 1.2); }
  g.cylinder(0.05, 0.07, 0.06, 0.02, 0.78, '#7a4f2e', 8); // su kovası
  return g.build();
}

Object.assign(SERVICE_MODELS, {
  'hizmet-ciftlik': () => {
    // Kırmızı ahır, silo, çitli mera, inekler
    const g = base2('#a9cf8a');
    g.box(0.8, 0.45, 0.6, -0.45, 0.02, -0.5, '#c0392b').roof(0.9, 0.3, 0.7, -0.45, 0.47, -0.5, '#6b6560');
    g.panel(0.3, 0.32, -0.45, 0.02, -0.198, '#f2f2ee').panel(0.24, 0.28, -0.45, 0.03, -0.196, '#8a2a22');
    g.cylinder(0.16, 0.9, 0.2, 0.02, -0.65, '#c9ccc8', 12); dome(g, 0.16, 0.2, 0.92, -0.65, '#8c949c');
    const f = new GeoBuilder(); fence(f, 1.6, 0.8, '#f2f2ee'); g.add(f.build().translate(0, 0, 0.45), '#ffffff');
    cow(g, -0.4, 0.4, 0.6); cow(g, 0.1, 0.55, -0.4); cow(g, 0.45, 0.3, 1.2);
    g.box(0.25, 0.06, 0.08, 0.55, 0.02, 0.65, '#8a6a44'); // yemlik
    return g.build();
  },
  'hizmet-ciftlik@1900': () => ciftlik1900(),
  'hizmet-bahce': () => {
    // Sıra sıra meyve ağaçları, kasalar, küçük depo
    const g = base2('#9fcf7a');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) fruitTree(g, -0.6 + c * 0.5, -0.65 + r * 0.5, r === 1 ? '#f2c230' : '#e8412c');
    g.box(0.36, 0.26, 0.26, 0.62, 0.02, 0.62, '#e8dcc0').roof(0.42, 0.14, 0.32, 0.62, 0.28, 0.62, '#4f8fb8');
    for (const x of [0.0, 0.16]) g.box(0.12, 0.07, 0.1, x, 0.02, 0.72, '#c98a3a').box(0.1, 0.02, 0.08, x, 0.09, 0.72, '#e8412c');
    return g.build();
  },
  'hizmet-bahce@1900': () => {
    const g = base2('#a9cf8a');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) fruitTree(g, -0.6 + c * 0.5, -0.65 + r * 0.5, r === 1 ? '#f2c230' : '#e8412c');
    const f = new GeoBuilder(); fence(f, 1.84, 1.84, '#a8a39a', 0.06); g.add(f.build(), '#ffffff');
    g.box(0.02, 0.3, 0.02, 0.5, 0.02, 0.6, WOOD).box(0.02, 0.3, 0.02, 0.58, 0.02, 0.6, WOOD); // merdiven
    for (let k = 0; k < 4; k++) g.box(0.1, 0.012, 0.012, 0.54, 0.06 + k * 0.07, 0.6, WOOD);
    for (const x of [0.0, 0.16]) g.box(0.12, 0.07, 0.1, x, 0.02, 0.72, WOOD).box(0.1, 0.02, 0.08, x, 0.09, 0.72, '#e8412c');
    return g.build();
  },
  'hizmet-balikci': () => {
    // Mavi kulübe, iskele, motorlu tekne (tekne arkada: su tarafı)
    const g = base1('#d9cfa8');
    g.box(0.42, 0.3, 0.34, -0.12, 0.02, 0.12, '#4f8fb8').roof(0.5, 0.16, 0.42, -0.12, 0.32, 0.12, '#f2f2ee');
    g.panel(0.1, 0.2, -0.12, 0.02, 0.292, '#2f4a6a');
    g.box(0.24, 0.03, 0.6, 0.28, 0.02, -0.2, '#a07848');
    boat(g, 0.28, -0.32, false);
    g.box(0.1, 0.06, 0.08, -0.3, 0.02, 0.38, '#c98a3a');
    return g.build();
  },
  'hizmet-balikci@1900': () => {
    const g = base1('#d9cfa8');
    g.box(0.42, 0.3, 0.34, -0.12, 0.02, 0.12, WOOD).roof(0.5, 0.18, 0.42, -0.12, 0.32, 0.12, ROOF_OLD);
    g.panel(0.1, 0.2, -0.12, 0.02, 0.292, '#4a3222');
    g.box(0.24, 0.03, 0.6, 0.28, 0.02, -0.2, '#8a6a44');
    boat(g, 0.28, -0.32, true);
    for (const x of [-0.34, -0.26]) g.cylinder(0.01, 0.3, x, 0.02, -0.25, '#5a3e26', 4);
    g.box(0.12, 0.08, 0.012, -0.3, 0.12, -0.25, '#c9c2b0'); // kurutulan ağ
    return g.build();
  },
  'hizmet-benzinci': () => {
    // Tente, iki pompa adası, market kulübesi, yüksek fiyat direği
    const g = base2('#bdbab2');
    g.box(1.2, 0.05, 0.8, 0, 0.5, 0.25, '#f2f2ee').box(1.22, 0.06, 0.82, 0, 0.45, 0.25, '#d04a3a');
    for (const x of [-0.35, 0.35]) {
      g.box(0.05, 0.45, 0.05, x, 0.02, 0.25, '#e3e7ea');
      g.box(0.3, 0.03, 0.12, x, 0.02, 0.25, '#9a968d').box(0.1, 0.2, 0.08, x - 0.08, 0.05, 0.25, '#d04a3a').box(0.1, 0.2, 0.08, x + 0.08, 0.05, 0.25, '#2f6fe0');
    }
    g.box(0.9, 0.35, 0.35, -0.1, 0.02, -0.68, '#f2f2ee').panel(0.6, 0.18, -0.1, 0.1, -0.499, GLASS, 1).box(0.92, 0.05, 0.37, -0.1, 0.37, -0.68, '#d04a3a');
    g.box(0.04, 0.9, 0.04, 0.75, 0.02, 0.75, '#8c949c').box(0.24, 0.28, 0.04, 0.75, 0.75, 0.75, '#d04a3a').panel(0.18, 0.12, 0.75, 0.83, 0.771, '#ffffff', 1);
    return g.build();
  },
  'hizmet-benzinci@1900': () => {
    // Gaz yağı deposu: tahta ambar, varil yığını, el pompası
    const g = base2('#c8b48a');
    g.box(1.0, 0.45, 0.55, -0.25, 0.02, -0.55, WOOD).roof(1.1, 0.24, 0.65, -0.25, 0.47, -0.55, '#6b6560');
    g.panel(0.3, 0.32, -0.25, 0.02, -0.273, '#3d2a1a').panel(0.4, 0.08, -0.25, 0.37, -0.272, '#efe6d2');
    for (const [x, z, y] of [[0.4, -0.5, 0], [0.55, -0.5, 0], [0.47, -0.5, 0.14], [0.4, -0.35, 0], [0.55, -0.35, 0]]) g.cylinder(0.065, 0.14, x, 0.02 + y, z, '#6b2a22', 10);
    g.cylinder(0.04, 0.32, 0.1, 0.02, 0.35, '#c9a43a', 8).box(0.14, 0.02, 0.02, 0.15, 0.3, 0.35, '#3d3a36');
    carriage(g, -0.45, 0.4, '#6b2a22');
    return g.build();
  },
  'hizmet-tamirci': () => {
    // Garaj: iki kepenk, lastik yığını, bekleyen araba
    const g = base1('#bdbab2');
    g.box(0.78, 0.42, 0.5, 0, 0.02, -0.18, '#e3e7ea').box(0.8, 0.05, 0.52, 0, 0.44, -0.18, '#7f8c99');
    for (const x of [-0.19, 0.19]) g.panel(0.3, 0.3, x, 0.02, 0.072, '#9aa3ab').panel(0.3, 0.02, x, 0.18, 0.074, '#7f8c99');
    g.panel(0.36, 0.06, 0, 0.35, 0.073, '#e8a23a');
    for (let k = 0; k < 3; k++) g.add(new THREE.TorusGeometry(0.05, 0.02, 6, 10).rotateX(Math.PI / 2).translate(0.35, 0.03 + k * 0.04, 0.3), '#2b2b2b');
    g.box(0.13, 0.08, 0.24, -0.2, 0.03, 0.3, '#2f6fe0').box(0.11, 0.06, 0.12, -0.2, 0.11, 0.28, '#cfe3f2');
    return g.build();
  },
  'hizmet-tamirci@1900': () => {
    // Demirci: taş ocak, baca, örs, at nalı tabelası
    const g = base1('#c8b48a');
    g.box(0.7, 0.38, 0.48, -0.05, 0.02, -0.2, STONE_D).roof(0.8, 0.22, 0.58, -0.05, 0.4, -0.2, ROOF_OLD);
    g.panel(0.3, 0.28, -0.12, 0.02, 0.042, '#2e221a').panel(0.16, 0.1, -0.12, 0.06, 0.044, '#ff8a3d', 1);
    chimney(g, 0.2, 0.3, -0.3, 0.45, 0.06);
    g.box(0.12, 0.08, 0.06, 0.25, 0.02, 0.3, '#3d3a36').box(0.16, 0.04, 0.07, 0.25, 0.1, 0.3, '#3d3a36'); // örs
    g.add(new THREE.TorusGeometry(0.05, 0.012, 5, 10, Math.PI * 1.4).rotateZ(-0.7 * Math.PI + Math.PI / 2).translate(-0.12, 0.38, 0.045), '#8c949c');
    carriage(g, 0.3, -0.05, '#7a4f2e');
    return g.build();
  },
} satisfies Record<string, () => THREE.BufferGeometry>);

/** 1950'ler hizmetleri: yalnızca dönemine göre belirgin değişenler; ötekiler günümüz modelini kullanır. */
Object.assign(SERVICE_MODELS, {
  'hizmet-saglikOcagi@1950': SERVICE_MODELS['hizmet-saglikOcagi@1900'],
  'hizmet-ruzgar@1950': SERVICE_MODELS['hizmet-ruzgar@1900'],
  'hizmet-market@1950': SERVICE_MODELS['hizmet-market@1900'],
  'hizmet-yagmurdeposu@1950': SERVICE_MODELS['hizmet-yagmurdeposu@1900'],
  'hizmet-sinema@1950': () => {
    // Neon tabelalı sinema: dikey isim levhası, ışıklı saçak, afişler
    const g = base2('#c9c2b0');
    g.box(1.5, 0.8, 1.0, 0, 0.02, -0.3, '#f2d7e3').box(1.56, 0.05, 1.06, 0, 0.82, -0.3, '#3f8f8f');
    g.box(1.2, 0.06, 0.34, 0, 0.42, 0.36, '#3f8f8f').panel(1.2, 0.08, 0, 0.36, 0.531, '#ffd23f', 1);
    g.box(0.16, 0.9, 0.08, 0.5, 0.5, 0.25, '#2b2b2b').panel(0.12, 0.8, 0.5, 0.55, 0.291, NEON, 1);
    g.panel(0.4, 0.3, -0.1, 0.02, 0.202, '#6d2a2a');
    for (const x of [-0.55, 0.25]) g.panel(0.2, 0.28, x, 0.08, 0.202, '#ffffff').panel(0.16, 0.22, x, 0.11, 0.204, '#3f7fbf');
    return g.build();
  },
  'hizmet-benzinci@1950': () => {
    // Yuvarlak çatılı benzinci: kanatlı tente, yuvarlak pompalar, büro
    const g = base2('#bdbab2');
    g.add(new THREE.BoxGeometry(1.2, 0.04, 0.6).rotateX(-0.12).translate(0, 0.5, 0.3), '#f4f1ea');
    g.box(1.22, 0.06, 0.04, 0, 0.47, 0.6, '#c0392b');
    g.box(0.06, 0.48, 0.06, 0, 0.02, 0.3, '#c0392b');
    for (const x of [-0.35, 0.35]) g.box(0.1, 0.24, 0.1, x, 0.02, 0.3, '#c0392b').add(new THREE.SphereGeometry(0.06, 10, 6).translate(x, 0.3, 0.3), '#ffffff', 1);
    g.box(0.9, 0.36, 0.4, -0.1, 0.02, -0.62, '#f4f1ea').cylinder(0.2, 0.36, 0.35, 0.02, -0.62, '#f4f1ea', 14);
    g.panel(0.6, 0.18, -0.15, 0.1, -0.419, GLASS, 1).box(0.94, 0.04, 0.44, -0.1, 0.38, -0.62, '#c0392b');
    g.box(0.04, 0.8, 0.04, 0.75, 0.02, 0.75, '#8c949c').cylinder(0.14, 0.04, 0.75, 0.8, 0.77, '#c0392b', 14);
    return g.build();
  },
  'hizmet-avm@1950': () => {
    // Pasaj: camlı tonoz çatı, iki yanda dükkân vitrinleri
    const g = base2('#d9d6cf');
    g.box(1.8, 0.5, 1.5, 0, 0.02, -0.15, '#e9e4d8');
    g.add(new THREE.CylinderGeometry(0.3, 0.3, 1.4, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).translate(0, 0.52, -0.15), '#a9cfe3');
    for (const x of [-0.6, 0.6]) g.panel(0.5, 0.26, x, 0.06, 0.602, '#a9cfe3', 1).box(0.5, 0.02, 0.15, x, 0.34, 0.68, x < 0 ? '#3f8f8f' : '#c2563b');
    g.panel(0.36, 0.4, 0, 0.02, 0.602, '#4a4f57').panel(0.5, 0.1, 0, 0.42, 0.603, NEON, 1);
    return g.build();
  },
} satisfies Record<string, () => THREE.BufferGeometry>);

/**
 * Kırsal hizmetler (Not 116): köyün ortasındaki hizmet binası bu modeli alır. Kural aynı, yalnızca görüntü ve ad.
 * Alçak gövde, beşik çatı, badana ya da taş, ahşap çit, bol bahçe.
 */
const BADANA = '#f6f0e2';
const KIRSAL_CIM = '#a9d47f';
/** Kırsal kaide: çim katmanı kaidenin üstünden biraz yüksek, kaideyle çakışmasın. */
const kirsalTaban = () => new GeoBuilder().box(1.92, 0.6, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.03, 1.9, 0, 0, 0, KIRSAL_CIM);
function citSirasi(g: GeoBuilder, x0: number, x1: number, z: number, renk = '#c69a63') {
  const n = Math.max(2, Math.round((x1 - x0) / 0.12));
  for (let k = 0; k <= n; k++) g.box(0.025, 0.1, 0.025, x0 + ((x1 - x0) * k) / n, 0.02, z, renk);
  g.box(x1 - x0, 0.02, 0.015, (x0 + x1) / 2, 0.08, z, renk);
}
/** Muhtarlık (Not 116). `tamam`: köyün her şeyi tamam, bayrak dizileri ve çiçekler (SORULAR 167). */
function muhtarlik(tamam: boolean): THREE.BufferGeometry {
  // Muhtarlık: küçük badanalı oda, yeşil kapı, ilan panosu, çınar altında bank, köy çeşmesi
  const g = kirsalTaban();
  g.box(1.2, 0.012, 0.9, 0.1, 0.02, 0.4, '#ddd0b4'); // meydan taşı
  g.box(0.8, 0.42, 0.55, -0.4, 0.02, -0.45, BADANA);
  gable(g, 0.9, 0.24, 0.65, -0.4, 0.44, -0.45, '#b8503a');
  g.panel(0.14, 0.26, -0.4, 0.02, -0.173, '#3f7a4a').panel(0.4, 0.08, -0.4, 0.31, -0.172, '#3f7a4a');
  g.panel(0.1, 0.1, -0.65, 0.16, -0.173, GLASS, 1).panel(0.1, 0.1, -0.15, 0.16, -0.173, GLASS, 1);
  g.box(0.3, 0.2, 0.03, 0.15, 0.12, -0.3, WOOD).panel(0.26, 0.16, 0.15, 0.14, -0.284, '#f3ead2'); // ilan panosu
  g.box(0.02, 0.12, 0.02, 0.05, 0.0, -0.3, WOOD).box(0.02, 0.12, 0.02, 0.25, 0.0, -0.3, WOOD);
  // Çınar ve bank
  g.cylinder(0.06, 0.5, 0.55, 0.02, -0.35, '#7a5a3a', 7);
  g.add(new THREE.IcosahedronGeometry(0.38, 0).scale(1, 0.75, 1).translate(0.55, 0.75, -0.35), '#5e9e48');
  g.box(0.3, 0.03, 0.08, 0.55, 0.1, -0.05, WOOD).box(0.3, 0.08, 0.02, 0.55, 0.13, -0.09, WOOD);
  // Çeşme: taş gövde, oluk, yalak
  g.box(0.22, 0.32, 0.1, -0.3, 0.02, 0.45, STONE_D).roof(0.26, 0.08, 0.14, -0.3, 0.34, 0.45, ROOF_OLD);
  g.box(0.28, 0.06, 0.14, -0.3, 0.02, 0.56, STONE_D).box(0.24, 0.01, 0.1, -0.3, 0.08, 0.56, '#6fb6e0');
  flag(g, 0.75, 0.02, 0.7, 0.75);
  citSirasi(g, -0.9, 0.9, -0.88);
  tree(g, -0.8, 0.75, 1.1);
  if (tamam) {
    const RENK = ['#e8412c', '#f6c21c', '#2f80ed', '#ffffff', '#4caf50'];
    // Bayrak dizileri: önde ve iki yanda direkten direğe, ortada sarkık
    const dizi = (x0: number, z0: number, x1: number, z1: number) => {
      const n = 9, yon = Math.atan2(-(z1 - z0), x1 - x0);
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, y = 0.92 - Math.sin(t * Math.PI) * 0.14;
        const f = new THREE.Shape([new THREE.Vector2(-0.07, 0), new THREE.Vector2(0.07, 0), new THREE.Vector2(0, -0.17)]);
        g.add(new THREE.ExtrudeGeometry(f, { depth: 0.012, bevelEnabled: false }).rotateY(yon).translate(x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t), RENK[k % RENK.length]);
      }
    };
    for (const [x, z] of [[-0.88, 0.88], [0.88, 0.88], [0.88, -0.8], [-0.88, -0.8]]) g.cylinder(0.016, 0.95, x, 0.02, z, '#f2f2ee', 6);
    dizi(-0.88, 0.88, 0.88, 0.88); dizi(0.88, 0.88, 0.88, -0.8); dizi(-0.88, -0.8, -0.88, 0.88);
    // Çiçek tarhları: evin önü, meydanın kıyısı
    const cicek = (x: number, z: number, k: number) => g.box(0.012, 0.07, 0.012, x, 0.02, z, '#4e8f3e').add(new THREE.OctahedronGeometry(0.04, 0).translate(x, 0.11, z), ['#e65a8c', '#f6c21c', '#ffffff', '#e8412c'][k % 4]);
    g.box(0.3, 0.05, 0.1, -0.64, 0.02, -0.1, '#8a5a36').box(0.3, 0.05, 0.1, -0.15, 0.02, -0.1, '#8a5a36').box(1.2, 0.03, 0.12, 0.2, 0.02, 0.8, '#8a5a36');
    for (let k = 0; k < 4; k++) { cicek(-0.75 + k * 0.073, -0.1, k); cicek(-0.26 + k * 0.073, -0.1, k + 1); }
    for (let k = 0; k < 13; k++) cicek(-0.36 + k * 0.093, 0.8 + (k % 2 ? 0.025 : -0.025), k);
  }
  return g.build();
}
Object.assign(SERVICE_MODELS, {
  'hizmet-itfaiye@kirsal': () => {
    // Köy itfaiyesi: tek garajlı badanalı yapı, ahşap çan kulesi, su tankı, küçük arazöz
    const g = kirsalTaban();
    g.box(1.8, 0.012, 0.7, 0, 0.02, 0.55, '#d9c9a3'); // toprak avlu
    g.box(0.9, 0.5, 0.7, -0.25, 0.02, -0.4, BADANA);
    gable(g, 1.0, 0.3, 0.8, -0.25, 0.52, -0.4, '#c0392b');
    g.panel(0.46, 0.38, -0.25, 0.02, -0.048, '#c0392b').panel(0.02, 0.38, -0.25, 0.02, -0.046, '#7a1f16');
    g.panel(0.5, 0.07, -0.25, 0.42, -0.046, '#ffffff');
    // Çan kulesi: dört ahşap direk, küçük çatı, sarı çan
    for (const [dx, dz] of [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]]) g.box(0.035, 0.95, 0.035, 0.5 + dx, 0.02, -0.5 + dz, WOOD);
    g.box(0.24, 0.03, 0.24, 0.5, 0.5, -0.5, WOOD);
    g.roof(0.34, 0.2, 0.34, 0.5, 0.97, -0.5, '#8f2a1f');
    g.add(new THREE.CylinderGeometry(0.03, 0.06, 0.09, 8).translate(0.5, 0.86, -0.5), '#e0b23a');
    g.cylinder(0.12, 0.26, 0.55, 0.02, 0.05, '#9aa4ae', 10).cylinder(0.125, 0.02, 0.55, 0.28, 0.05, '#c0392b', 10); // su tankı
    // Küçük arazöz
    g.box(0.22, 0.14, 0.4, -0.25, 0.06, 0.35, '#d64532').box(0.2, 0.08, 0.12, -0.25, 0.2, 0.47, '#d64532');
    g.panel(0.16, 0.05, -0.25, 0.22, 0.531, GLASS, 1);
    for (const s of [-1, 1]) for (const z of [0.22, 0.48]) g.add(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 8).rotateZ(Math.PI / 2).translate(-0.25 + s * 0.11, 0.06, z), DARK);
    citSirasi(g, -0.9, 0.9, -0.88);
    tree(g, -0.75, -0.7, 1.2); tree(g, 0.75, 0.6, 1.3);
    return g.build();
  },
  'hizmet-ambar': () => {
    // Ambar (Not 114, 3. aşama): ahşap kırmızı ambar, büyük çift kanatlı kapı, saman balyaları, küçük silo
    const g = new GeoBuilder().box(0.96, 0.6, 0.96, 0, -0.58, 0, BASE).box(0.94, 0.03, 0.94, 0, 0, 0, KIRSAL_CIM);
    g.box(0.9, 0.012, 0.36, 0, 0.03, 0.29, '#d9c9a3');
    g.box(0.5, 0.36, 0.44, -0.1, 0.02, -0.18, '#b8432f');
    gable(g, 0.58, 0.26, 0.52, -0.1, 0.38, -0.18, '#6b2a20');
    g.panel(0.26, 0.28, -0.1, 0.02, 0.041, '#f3e6c8').panel(0.012, 0.28, -0.1, 0.02, 0.043, '#6b2a20');
    for (const s of [-1, 1]) g.add(new THREE.PlaneGeometry(0.18, 0.012).rotateZ(s * 0.98).translate(-0.1 + s * 0.065, 0.16, 0.044), '#6b2a20');
    g.panel(0.12, 0.08, -0.1, 0.44, 0.041, '#f3e6c8');
    g.cylinder(0.11, 0.6, 0.3, 0.02, -0.22, '#d8dde2', 10).add(new THREE.SphereGeometry(0.11, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(0.3, 0.62, -0.22), '#9aa4ae');
    for (const [x, z, y] of [[0.22, 0.26, 0.08], [0.34, 0.3, 0.08], [0.28, 0.28, 0.2]]) g.add(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 8).rotateZ(Math.PI / 2).translate(x, y, z), '#e3c25a');
    citSirasi(g, -0.45, 0.45, 0.45);
    return g.build();
  },
  'hizmet-saglikOcagi@kirsal': () => {
    // Köy sağlık ocağı: badanalı tek oda, sundurmalı kapı, bahçede kalpli levha, alçak çit
    const g = new GeoBuilder().box(0.96, 0.6, 0.96, 0, -0.58, 0, BASE).box(0.95, 0.03, 0.95, 0, 0, 0, KIRSAL_CIM);
    g.box(0.66, 0.34, 0.46, -0.04, 0.02, -0.16, BADANA).box(0.67, 0.07, 0.47, -0.04, 0.02, -0.16, '#c9a27a');
    gable(g, 0.76, 0.2, 0.58, -0.04, 0.36, -0.16, '#c0573d');
    g.panel(0.14, 0.25, -0.2, 0.02, 0.076, WOOD).panel(0.12, 0.14, 0, 0.14, 0.076, GLASS, 1).panel(0.12, 0.14, 0.18, 0.14, 0.076, GLASS, 1);
    g.box(0.3, 0.02, 0.16, -0.2, 0.3, 0.14, '#a5673f').box(0.02, 0.29, 0.02, -0.33, 0.02, 0.2, WOOD).box(0.02, 0.29, 0.02, -0.07, 0.02, 0.2, WOOD);
    g.box(0.02, 0.3, 0.02, 0.34, 0.02, 0.22, WOOD).box(0.18, 0.16, 0.02, 0.34, 0.3, 0.22, '#ffffff');
    kalp(g, 0.34, 0.385, 0.232, 0.05);
    g.box(0.14, 0.012, 0.4, -0.2, 0.026, 0.27, '#d9c9a3');
    citSirasi(g, -0.45, -0.3, 0.45, '#fff8ec'); citSirasi(g, -0.1, 0.45, 0.45, '#fff8ec');
    return g.build();
  },
  'hizmet-polis@kirsal': () => {
    // Köy karakolu: tek katlı taş yapı, mavi kapı ve pervazlar, bayrak, nöbet kulübesi, çit
    const g = kirsalTaban();
    g.box(1.1, 0.45, 0.6, -0.15, 0.02, -0.4, STONE);
    gable(g, 1.2, 0.26, 0.7, -0.15, 0.47, -0.4, ROOF_OLD);
    g.panel(0.16, 0.28, -0.15, 0.02, -0.098, '#2f5d9a');
    for (const x of [-0.5, 0.2]) g.panel(0.12, 0.13, x, 0.2, -0.098, '#2f5d9a').panel(0.09, 0.1, x, 0.215, -0.096, GLASS, 1);
    g.panel(0.36, 0.07, -0.15, 0.36, -0.097, '#2f5d9a');
    flag(g, 0.6, 0.02, -0.55, 1.0);
    g.box(0.18, 0.3, 0.18, 0.62, 0.02, 0.45, '#efe6d2'); // nöbet kulübesi
    gable(g, 0.24, 0.1, 0.24, 0.62, 0.32, 0.45, '#2f5d9a');
    g.box(1.0, 0.012, 0.5, -0.2, 0.02, 0.4, '#d9c9a3');
    g.box(0.2, 0.12, 0.34, -0.45, 0.06, 0.4, '#2f5d9a').box(0.18, 0.08, 0.16, -0.45, 0.18, 0.36, '#e9edf2'); // jip
    citSirasi(g, -0.9, 0.9, 0.88, '#fff8ec');
    tree(g, -0.75, -0.7, 1.2); tree(g, 0.3, -0.75, 1.1);
    return g.build();
  },
  'hizmet-belediye@kirsal': () => muhtarlik(false),
  'hizmet-belediye@tamam': () => muhtarlik(true),
  'hizmet-okul@kirsal': () => {
    // Köy okulu: tek katlı uzun badanalı yapı, sıra pencereler, bayrak direği, salıncak, bahçe çiti
    const g = kirsalTaban();
    g.box(1.4, 0.48, 0.55, -0.15, 0.02, -0.45, BADANA);
    g.box(1.41, 0.08, 0.56, -0.15, 0.02, -0.45, '#c9a27a'); // süpürgelik
    gable(g, 1.5, 0.28, 0.65, -0.15, 0.5, -0.45, ROOF_OLD);
    for (let k = 0; k < 5; k++) if (k !== 2) g.panel(0.14, 0.18, -0.71 + k * 0.28, 0.17, -0.173, GLASS, 1);
    g.panel(0.16, 0.3, -0.15, 0.02, -0.173, WOOD);
    g.box(0.06, 0.06, 0.06, -0.15, 0.36, -0.15, '#f2d64a');
    g.box(1.6, 0.012, 0.75, 0, 0.02, 0.45, '#d9c9a3'); // toprak bahçe
    flag(g, -0.75, 0.02, 0.35, 0.9);
    // Salıncak
    for (const x of [0.3, 0.7]) g.box(0.03, 0.38, 0.03, x, 0.02, 0.5, '#e07a3f');
    g.box(0.43, 0.03, 0.03, 0.5, 0.4, 0.5, '#e07a3f');
    for (const x of [0.42, 0.58]) g.box(0.008, 0.26, 0.008, x, 0.13, 0.5, '#5a5a5a').box(0.08, 0.02, 0.05, x, 0.12, 0.5, '#3f8cd0');
    citSirasi(g, -0.9, 0.9, 0.88, '#fff8ec');
    tree(g, 0.75, -0.7, 1.2); tree(g, -0.2, 0.75, 1.0);
    return g.build();
  },
} satisfies Record<string, () => THREE.BufferGeometry>);

/** 1950'ler: pastel sıva (nane, somon, tereyağı, gök mavisi); fabrikalar beton gri ve kiremit. */

// Yüksek ev ve dükkânlar: yan ve arka yüzlere de pencere
for (const M of [MODELS, TIPLER]) for (const [k, yap] of Object.entries(M)) if (CEVRE_PENCERE.model.test(k)) M[k] = () => cevrePencere(yap());
// Dükkânlar apartmandan ayrılsın: tente, vitrin, çatıda sattığı şey
for (const M of [MODELS, TIPLER]) for (const [k, yap] of Object.entries(M)) if (DUKKAN[k]) M[k] = () => dukkanYap(k, yap());

const GROW_TIME = 0.6;
const coverColor = new THREE.Color();
const easeOutBack = (x: number) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;

const DRESS_VARY = 'varying vec3 vObjP;\nvarying vec3 vObjN;\nvarying float vHs;\nvarying float vRawGlow;';
/**
 * Bina giydirme (görsel paket, gölgelendiricide; üçgen eklemez):
 * - Çeşitlilik (her düzeyde): kırmızı kiremit çatı binaya göre dört renkten birini alır, duvar tonu hafif oynar.
 * - Sahte gölgelenme (uDress): duvar dibi koyu, saçak altı koyu.
 * - Desen (uDress): çatıda kiremit sırası, duvarda tuğla derzi ve sıva kumu. `fwidth` ile uzakta söner (hare yok).
 * Model uzayında çalışır: taban y = 0, birim kare.
 */
const DRESS_FRAG = `#include <color_fragment>
  {
    vec3 n = normalize(vObjN); vec3 p = vObjP;
    bool roof = n.y > 0.3 && n.y < 0.97 && !(vRawGlow > 0.005 && vRawGlow < 0.5); // ara değer: CATI_DEGIL (dükkân tentesi)
    bool wall = abs(n.y) < 0.2 && vRawGlow < 0.5;
    float k = 1.0;
#if VARIETY
    if (roof && diffuseColor.r > diffuseColor.g * 1.35 && diffuseColor.r > diffuseColor.b * 1.35) {
      int v = int(floor(vHs * 4.0));
      if (v == 1) diffuseColor.rgb = vec3(0.13, 0.16, 0.21);
      else if (v == 2) diffuseColor.rgb = vec3(0.3, 0.15, 0.08);
      else if (v == 3) diffuseColor.rgb = vec3(0.42, 0.1, 0.06);
    }
    if (wall) k *= 0.93 + 0.14 * fract(vHs * 7.31);
#endif
    if (uDress > 0.5) {
      float ao = mix(0.68, 1.0, smoothstep(0.0, 0.3, p.y));
      if (n.y < -0.5) ao *= 0.8;
      k *= ao;
      if (roof) {
        float rr = p.y * 30.0;
        float fade = 1.0 - smoothstep(0.25, 0.7, fwidth(rr));
        k *= 1.0 - 0.13 * (1.0 - smoothstep(0.0, 0.3, fract(rr))) * fade;
      } else if (wall) {
        float hor = abs(n.x) > 0.5 ? p.z : p.x;
        float ry = p.y * 24.0;
        float jt = fract(hor * 12.0 + mod(floor(ry), 2.0) * 0.5);
        float fade = 1.0 - smoothstep(0.25, 0.7, fwidth(ry));
        float line = 1.0 - min(smoothstep(0.0, 0.1, fract(ry)), smoothstep(0.0, 0.06, jt));
        float nz = fract(sin(dot(floor(p * 80.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        k *= (1.0 - 0.08 * line * fade) * (0.975 + 0.05 * nz);
      }
    }
    diffuseColor.rgb *= k;
  }`;

const BAHCE_SIRA = { meyve: 0, cicek: 0.0625, kis: 0.125 };

/** Uzaktan çizilen sade karşılıklar (SORULAR 308): anahtar ayrıntılı modelle aynı. Ayrıntılısı `SERVICE_MODELS`te. */
export const SADE_MODELS: Record<string, () => THREE.BufferGeometry> = {};
const ayrintili = (k: string, yap: () => THREE.BufferGeometry, sade = SERVICE_MODELS[k]) => { SADE_MODELS[k] = sade; SERVICE_MODELS[k] = yap; };
if (KOY_MODEL.cami) ayrintili('hizmet-cami', camiYakin);
if (KOY_MODEL.ciftlik) { ayrintili('hizmet-ciftlik', ciftlikYakin); ayrintili('hizmet-ciftlik@1900', () => ciftlik1900(true)); }
if (KOY_MODEL.tarla) ayrintili('hizmet-tarla', tarlaYakin);
if (PARK_MODEL.park) ayrintili('hizmet-park', parkYakin);
if (KAMU_MODEL.itfaiye) ayrintili('hizmet-itfaiye', itfaiyeYakin);
if (KAMU_MODEL.polis) ayrintili('hizmet-polis', polisYakin);
if (KAMU_MODEL.belediye) ayrintili('hizmet-belediye', belediyeYakin);
if (OKUL_MODEL.okul) ayrintili('hizmet-okul', okulYakin, okulUzak);
if (OKUL_MODEL.hastane) ayrintili('hizmet-hastane', hastaneYakin, hastaneUzak);
if (ESNAF_MODEL.firin) ayrintili('hizmet-firin', firinYakin, firinUzak);
if (ESNAF_MODEL.balikci) ayrintili('hizmet-balikci', balikciYakin, balikciUzak);
if (ESNAF_MODEL.benzinci) ayrintili('hizmet-benzinci', benzinciYakin, benzinciUzak);
if (LISE_MODEL.market) ayrintili('hizmet-market', marketYakin, marketUzak);
if (LISE_MODEL.lise) ayrintili('hizmet-lise', liseYakin, liseUzak);
if (PAZAR_MODEL.bahce) {
  ayrintili('hizmet-bahce', () => bahceYakin(), () => bahceUzak());
  if (BAHCE_MEVSIM.acik) for (const h of ['cicek', 'kis'] as const) ayrintili(`hizmet-bahce@${h}`, () => bahceYakin(h), () => bahceUzak(h));
}

/** Her model için bir InstancedMesh: binlerce bina birkaç çizim çağrısında. */
/** Aynı anda en çok bu kadar karanlık yer (olay tavanıyla aynı). */
const KARANLIK_EN_COK = 8;

export class BuildingView {
  readonly group = new THREE.Group();
  private meshes = new Map<string, THREE.InstancedMesh>();
  private material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true });
  /** Hizmet binaları: aynı giydirme ama örnek çeşitliliği yok (her biri tek, tanınır kalsın). */
  /** 10 Kasım: bayrakların inişi, 0 tepede, 1 yarıda (main yazar). */
  readonly yarim = { value: 0 };
  private serviceMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true });
  /** Bina giydirme (görsel paket): 0 = yalnızca çeşitlilik (düşük grafik), 1 = gölgelenme ve desen de. */
  readonly dress = { value: 1 };
  /** Gölge için aynı yassılaşmayı yapan derinlik malzemesi (gizlenen binanın gölgesi de kaybolsun). */
  private depthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  /** Bölgedeki binaları gizleme: merkez (dünya x,z), yarıçap (kare), açık mı (0/1). main.ts her karede ayarlar. */
  readonly cut = { center: { value: new THREE.Vector2() }, radius: { value: 8 }, on: { value: 0 } };
  /** 0 gündüz .. 1 gece. Pencerelerin ışığı (main.ts saatten ayarlar). */
  readonly night = { value: 0 };
  /** SORULAR 164: ışığı sönen yerler (x, z, yarıçap): elektrik kesintisi, kapalı dükkân ve fabrika. */
  readonly karanlik = { value: Array.from({ length: KARANLIK_EN_COK }, () => new THREE.Vector3()) };
  /** Yık aracında silinecek binayı parlatma (main.ts verir, ilk çizimden önce). */
  highlight: Highlight | null = null;
  /** Kapsam görünümü: binalar hizmet düzeyine göre boyanır (gri = yok, renkli = var). */
  private coverKind: Kapsam | null = null;

  get kapsamAcik(): boolean { return this.coverKind !== null; }

  setCoverage(kind: Kapsam | null): void {
    if (kind === this.coverKind) return;
    this.coverKind = kind;
    this.writeMatrices(performance.now() / 1000);
  }
  private seen = -1;
  private seenTerrain = 0;
  /** Binanın görünmeye başladığı an (yeni ya da seviye atlamış). */
  private born = new Map<string, number>();
  /** Yakın ve uzak hâli olan modeller; aynı örnek kümesi yalnızca biçimini değiştirir (çizim çağrısı artmaz). */
  private ayrinti = new Map<string, { yakin: THREE.BufferGeometry; uzak: THREE.BufferGeometry }>();
  setUzak(uzak: boolean): void {
    for (const [key, a] of this.ayrinti) this.meshes.get(key)!.geometry = uzak ? a.uzak : a.yakin;
  }
  private lists = new Map<string, Building[]>();
  /** Büyüme animasyonu sürüyor mu (gölgeler her karede yenilenmeli). */
  animating = false;
  /** Çağ geçişi fotoğrafı: bu karede kurulan binalar tam boy görünür. */
  buyumesiz = false;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private s = new THREE.Vector3();
  private p = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);

  constructor(private world: World) {
    this.setupMaterial(this.material, true);
    this.setupMaterial(this.serviceMaterial, false);
    this.depthMaterial.onBeforeCompile = (sh) => {
      this.addCut(sh);
      sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          // Bölgedeki binaları gizle: dairenin içindeki binalar yere yassılaşır, yalnızca taban izi kalır.
          float cutF = uCutOn * (1.0 - smoothstep(uCutR * 0.8, uCutR, distance(instanceMatrix[3].xz, uCutCenter)));
          transformed.y *= mix(1.0, 0.04, cutF);`);
    };
    // Yalnızca şehrin çağındaki modeller (Not 2, 40): eski çağ modeli varsa günümüz karşılığı yüklenmez
    // Çağ atlamasından sonra yenilenmemiş binalar eski çağın modelini kullanır (Not 2, 40, 3. adım)
    const cags = new Set([world.cag, ...[...world.buildings.values()].flatMap((b) => (b.cag ? [b.cag] : []))]);
    const era = (m: Record<string, unknown>) => ([key]: [string, unknown]) =>
      HAL_EKI.some((x) => key.endsWith(`@${x}`)) ? true : key.includes('@') ? cags.has(key.slice(key.indexOf('@') + 1) as Cag) : [...cags].some((c) => !m[`${key}@${c}`]);
    // Ev tipleri (Not 51): kırsal her çağda, diğerleri kendi çağında
    const tips = Object.entries(TIPLER).filter(([k]) => k.startsWith('kirsal') || (k.includes('@') ? cags.has(k.slice(k.indexOf('@') + 1, k.indexOf('~')) as Cag) : cags.has('gunumuz')));
    for (const [key, make] of [...Object.entries(MODELS).filter(era(MODELS)), ...tips, ...Object.entries(SERVICE_MODELS).filter(era(SERVICE_MODELS))]) {
      const mesh = new THREE.InstancedMesh(make(), key.startsWith('hizmet') ? this.serviceMaterial : this.material, key.startsWith('hizmet') ? 16 : 256);
      mesh.customDepthMaterial = this.depthMaterial;
      mesh.count = 0;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      if (SADE_MODELS[key]) this.ayrinti.set(key, { yakin: mesh.geometry, uzak: SADE_MODELS[key]() });
      this.meshes.set(key, mesh);
      this.group.add(mesh);
    }
  }

  /**
   * Bina malzemesi: gece pencere ışıkları ('glow' + binaya göre sabit rastgelelik, bazı evlerde ışık kapalı),
   * bölgedeki binaları gizleme, Yık vurgusu ve giydirme (`DRESS_FRAG`).
   */
  private setupMaterial(mat: THREE.MeshStandardMaterial, variety: boolean): void {
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uNight = this.night;
      sh.uniforms.uKaranlik = this.karanlik;
      sh.uniforms.uDress = this.dress;
      sh.uniforms.uYarim = this.yarim;
      this.addCut(sh);
      this.highlight?.inject(sh);
      sh.vertexShader = sh.vertexShader
        .replace('#include <color_vertex>', `#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nif (glow > 0.015 && glow < 0.03) vColor.rgb = color.rgb; // BOYASIZ (fabrika ürünü)\n#endif`)
        .replace('#include <common>', `#include <common>\nuniform float uYarim;\nuniform vec3 uKaranlik[${KARANLIK_EN_COK}];\n` + 'attribute float glow;\nvarying float vGlow;\n' + DRESS_VARY)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec2 ip = instanceMatrix[3].xz;
          float hs = fract(sin(dot(ip, vec2(12.9898, 78.233))) * 43758.5453);
          float row = fract(sin(dot(ip + (position.xy + vec2(position.z, 0.0)) * 7.0, vec2(39.3468, 11.135))) * 24634.6345);
          if (glow > 0.0305 && glow < 0.0345) transformed.y -= (glow - ${BAYRAK.isaret}) * ${(BAYRAK.in / BAYRAK.boy).toFixed(1)} * uYarim; // 10 Kasım: bayrak yarıda
          vGlow = glow > 1.5 ? 0.35 : glow * step(0.05, glow) * step(0.25, hs) * step(0.3, row); // 1.5 üstü: bütünüyle ışıklandırılan yapı (Anıtkabir)
          for (int kk = 0; kk < ${KARANLIK_EN_COK}; kk++) vGlow *= step(uKaranlik[kk].z, distance(ip, uKaranlik[kk].xy));
          vObjP = position; vObjN = normal; vHs = hs; vRawGlow = glow;
          // Bölgedeki binaları gizle: dairenin içindeki binalar yere yassılaşır, yalnızca taban izi kalır.
          float cutF = uCutOn * (1.0 - smoothstep(uCutR * 0.8, uCutR, distance(instanceMatrix[3].xz, uCutCenter)));
          transformed.y *= mix(1.0, 0.04, cutF);`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>\nuniform float uNight;\nuniform float uDress;\nvarying float vGlow;\n${DRESS_VARY}\n#define VARIETY ${variety ? 1 : 0}`)
        .replace('#include <color_fragment>', DRESS_FRAG + BINA_MEVSIM)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.78, 0.42) * vGlow * uNight * 1.4;');
      mevsimEkle(sh);
    };
    mat.customProgramCacheKey = () => `bina-${variety ? 'v' : 's'}`;
  }

  private addCut(sh: THREE.WebGLProgramParametersWithUniforms): void {
    sh.uniforms.uCutCenter = this.cut.center;
    sh.uniforms.uCutR = this.cut.radius;
    sh.uniforms.uCutOn = this.cut.on;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uCutCenter;\nuniform float uCutR;\nuniform float uCutOn;');
  }

  update(time: number): void {
    this.dress.value = gfx.level >= 1 ? 1 : 0;
    this.karanlik.value.forEach((v, k) => { const d = this.world.events.karanlik[k]; if (d) v.set(d[0], d[1], d[2]); else v.set(0, 0, 0); });
    // Not 116: bölge değişince köy modeli de değişebilir
    const gor = this.world.version.buildings * 100003 + this.world.version.zones + (this.world.yazAcik ? 0.5 : 0) + (this.pazarVar && this.world.pazarAcik ? 0.25 : 0) + (this.bahceVar ? BAHCE_SIRA[bahceHali(this.world.ay)] : 0); // havuzun kış hâli mevsimle değişir
    const koyTamam = [...this.world.koyTamam.muhtar].join(); // köy tamamlanınca muhtarlık süslenir
    if (gor !== this.seen || koyTamam !== this.seenKoy) {
      this.seenKoy = koyTamam;
      this.seen = gor;
      this.rebuild(time);
    } else if (this.animating || this.world.version.terrain !== this.seenTerrain) {
      this.seenTerrain = this.world.version.terrain;
      this.writeMatrices(time);
    }
    // Görüş dairesi değiştiyse ekrandaki binaları yeniden süz (performans 2. adım)
    for (const f of this.suzgec.values()) { f.uygula(); f.mesh.visible = f.mesh.count > 0; } // ekranda örneği olmayan biçim hiç işlenmez
  }

  private seenKoy = '';
  /** Görüş süzgeci (model başına): tam liste saklanır, yalnızca ekrandakiler çizilir. */
  private suzgec = new Map<string, Suzgec>();

  /** Ev tipi (Not 51): karenin sabit karmasından; tanımlı değilse ana model. */
  private tipKey(base: string, i: number, j: number): string {
    const n = tipSec(i, j, (k) => this.meshes.has(`${base}~${k}`));
    return n ? `${base}~${n}` : base;
  }

  /** Çağa göre model anahtarı: `<model>@<çağ>` varsa o. */
  private eraKey(model: string, cag: Cag = this.world.cag): string {
    const k = `${model}@${cag}`;
    return this.meshes.has(k) ? k : model;
  }

  /** Binanın çizilen modelinin tepesi (dünya yüksekliği): simgeler bunun üstünde durur (SORULAR 214). */
  private tepeler = new Map<number, number>();
  tepe(b: Building): number {
    return this.tepeler.get(b.id) ?? cornerHeight(this.world.terrain, b.i, b.j) + 1;
  }

  /** Şehirde semt pazarı var mı: yoksa sabah akşam yeniden kurulum yapılmaz (SORULAR 193). */
  private pazarVar = false;
  /** Meyve bahçesi var mı: yoksa mevsim dönünce yeniden kurulum yapılmaz (SORULAR 316). */
  private bahceVar = false;

  private rebuild(time: number): void {
    this.lists.clear();
    this.pazarVar = this.bahceVar = false;
    const tamam = this.world.koyTamam.muhtar;
    const alive = new Set<string>();
    for (const b of this.world.buildings.values()) {
      const cag = b.cag ?? this.world.cag;
      const koyK = b.service && this.world.koyHizmeti(b) ? `hizmet-${b.service}@${b.service === 'belediye' && tamam.has(this.world.idx(b.i, b.j)) ? 'tamam' : 'kirsal'}` : '';
      if (b.service === 'pazar') this.pazarVar = true;
      const bahceH = b.service === 'bahce' && this.eraKey('hizmet-bahce', cag) === 'hizmet-bahce' ? bahceHali(this.world.ay) : 'meyve';
      if (b.service === 'bahce') this.bahceVar = true;
      const kisK = b.service && HIZMETLER[b.service].yaz && !this.world.yazAcik ? `hizmet-${b.service}@kis` : b.service === 'pazar' && !this.world.pazarAcik ? 'hizmet-pazar@kapali' : bahceH !== 'meyve' ? `hizmet-bahce@${bahceH}` : '';
      const base = b.gol ? 'hizmet-baraj@gol' : kisK && this.meshes.has(kisK) ? kisK : koyK && this.meshes.has(koyK) ? koyK : b.service ? this.eraKey(`hizmet-${b.service}`, cag) : this.world.density[this.world.idx(b.i, b.j)] === 2 ? `kirsal-${b.zone}` : this.eraKey(BINALAR[b.zone as 1 | 2 | 3][b.level - 1].model, cag);
      const ars = b.service || !ARSA_YAPI.acik ? null : this.world.arsaAt(b.i, b.j); // SORULAR 315: arsadaki binalar tek elden, aynı biçim ve renkte
      const key = b.service ? base : ars ? this.tipKey(base, ars.i, ars.j) : this.tipKey(base, b.i, b.j);
      if (!this.lists.has(key)) this.lists.set(key, []);
      this.lists.get(key)!.push(b);
      const bk = `${b.id}:${b.level}:${b.cag ?? ''}`; // yenilenen bina yeniden büyür
      alive.add(bk);
      if (!this.born.has(bk)) this.born.set(bk, this.seen <= 0 || this.buyumesiz ? time - GROW_TIME : time);
    }
    for (const k of this.born.keys()) if (!alive.has(k)) this.born.delete(k);

    for (const [key, mesh] of this.meshes) {
      const list = this.lists.get(key) ?? [];
      if (list.length > mesh.instanceMatrix.count) {
        // Kapasite yetmezse büyüt
        const bigger = new THREE.InstancedMesh(mesh.geometry, mesh.material, Math.max(list.length, mesh.instanceMatrix.count * 2));
        bigger.customDepthMaterial = this.depthMaterial;
        bigger.castShadow = bigger.receiveShadow = true;
        bigger.frustumCulled = false;
        this.group.remove(mesh);
        mesh.dispose();
        this.group.add(bigger);
        this.meshes.set(key, bigger);
      }
    }
    this.writeMatrices(time);
  }

  private writeMatrices(time: number): void {
    const t = this.world.terrain;
    const tint = new THREE.Color();
    const arsaRenk = (b: Building): [number, number, number] => { const a = ARSA_YAPI.acik ? this.world.arsaAt(b.i, b.j) : null; return a ? [a.no, a.i, a.j] : [b.id, b.i, b.j]; };
    this.animating = false;
    this.tepeler.clear();
    for (const [key, mesh] of this.meshes) {
      const list = this.lists.get(key) ?? [];
      const bicim = this.ayrinti.get(key)?.yakin ?? mesh.geometry; // simge yüksekliği uzaklaşınca oynamasın
      if (list.length && !bicim.boundingBox) bicim.computeBoundingBox();
      const boy = bicim.boundingBox?.max.y ?? 0;
      mesh.count = list.length;
      list.forEach((b, k) => {
        const n = b.w ?? 1, m = b.d ?? n;
        let h = -Infinity, sum = 0;
        for (let dj = 0; dj <= m; dj++) for (let di = 0; di <= n; di++) { const c = cornerHeight(t, b.i + di, b.j + dj); h = Math.max(h, c); sum += c; }
        if (b.gol) h = cornerHeight(t, b.i + 1 + (b.facing === 1 ? 1 : 0), b.j + 1 + (b.facing === 0 ? 1 : 0)); // göllü baraj: duvarın önündeki düzlük
        // Dağ binası dik yamaçta: en yüksek köşeye değil ortalamaya otur (yamaca gömülür, taş kaide aşağı uzanır)
        if (b.service && HIZMETLER[b.service].dag) h = Math.min(h, sum / ((n + 1) * (m + 1)) + 0.25);
        // Denizdeki yapı (Kız Kulesi): su yüzüne otur, kaya kaide suya iner
        else if (b.service && HIZMETLER[b.service].ada && tileAt(t, b.i, b.j) === Tile.Water) h = t.waterLevel - 0.02;
        const age = (time - (this.born.get(`${b.id}:${b.level}:${b.cag ?? ''}`) ?? 0)) / GROW_TIME;
        const g = age >= 1 ? 1 : Math.max(0.01, easeOutBack(Math.max(0, age)));
        if (age < 1) this.animating = true;
        const jitter = b.service ? 1 : 0.97 + hash2(b.id, 3) * 0.06;
        this.tepeler.set(b.id, h + boy * jitter);
        this.p.set(b.i + n / 2, h, b.j + m / 2);
        this.q.setFromAxisAngle(this.up, Math.atan2(DIR_X[b.facing], DIR_Z[b.facing]));
        this.s.set(jitter * (0.6 + 0.4 * g), jitter * g, jitter * (0.6 + 0.4 * g));
        mesh.setMatrixAt(k, this.m.compose(this.p, this.q, this.s));
        if (this.coverKind && !b.service) {
          const v = Math.min(1, this.world.coverageAt(b.i, b.j, this.coverKind) * 1.4);
          tint.set('#8d949b').lerp(coverColor.set(KAPSAM_BILGI[this.coverKind].renk), v);
        } else tint.set(b.service ? '#ffffff' : b.renk ? BINA_RENK[b.renk - 1].renk : duvarRengi(key.includes('@1900') ? PALET_1900 : key.includes('@1950') ? PALET_1950 : PALET_GUNUMUZ, b.zone as 1 | 2 | 3, ...arsaRenk(b)));
        mesh.setColorAt(k, tint);
      });
      let f = this.suzgec.get(key);
      if (!f || f.mesh !== mesh) { f = new Suzgec(mesh); this.suzgec.set(key, f); }
      f.yakala(list.length);
    }
  }

  dispose(): void {
    for (const mesh of this.meshes.values()) { mesh.geometry.dispose(); mesh.dispose(); }
    for (const a of this.ayrinti.values()) { a.yakin.dispose(); a.uzak.dispose(); }
    this.material.dispose();
    this.serviceMaterial.dispose();
    this.depthMaterial.dispose();
  }
}

const DIR_X = [0, 1, 0, -1];
const DIR_Z = [1, 0, -1, 0];

/**
 * Not 77: ✈️ havalimanı (3 × 8 kare). Model uzun kenarı x ekseninde: önde (+z) terminal ve kule, arkada pist.
 * 1900'de zeplin iskelesi: çayır alan, demir kule, hangar. Uçaklar ve zeplin ayrı katmanda uçar (render/ucakView.ts).
 */
Object.assign(SERVICE_MODELS, {
  'hizmet-havalimani': () => {
    const g = new GeoBuilder().box(7.94, 0.59, 2.94, 0, -0.58, 0, BASE).box(7.92, 0.02, 2.92, 0, 0, 0, '#8fbf6a');
    // Pist: koyu asfalt, beyaz orta çizgi ve uç işaretleri
    g.box(7.6, 0.02, 0.78, 0, 0.02, -0.85, '#4a4d52');
    for (let k = 0; k < 9; k++) g.box(0.4, 0.005, 0.05, -3.2 + k * 0.8, 0.04, -0.85, '#f2f2ee');
    for (const x of [-3.6, 3.6]) for (let k = 0; k < 4; k++) g.box(0.25, 0.005, 0.07, x, 0.04, -1.1 + k * 0.17, '#f2f2ee');
    for (let k = 0; k < 12; k++) for (const z of [-1.27, -0.43]) g.box(0.05, 0.04, 0.05, -3.7 + k * 0.67, 0.02, z, k % 2 ? '#f2c230' : '#e8412c'); // pist ışıkları
    // Apron ve taksi yolu
    g.box(5.2, 0.02, 0.6, -0.6, 0.02, -0.15, '#8d9196').box(0.3, 0.02, 0.4, 2.4, 0.02, -0.4, '#8d9196');
    // Terminal: uzun cam bina, dalgalı çatı
    g.box(4.6, 0.55, 0.8, -0.8, 0.02, 0.85, '#e4e8ea');
    g.box(4.7, 0.08, 0.9, -0.8, 0.57, 0.85, '#3e6f9a');
    for (let k = 0; k < 10; k++) g.panel(0.34, 0.32, -2.85 + k * 0.45, 0.14, 1.252, '#86b7d6', 1);
    g.panel(0.5, 0.36, -0.8, 0.02, 1.253, '#5a6a78');
    g.box(1.2, 0.14, 0.03, -0.8, 0.42, 1.27, '#2f6fb0'); // tabela
    // Yolcu köprüleri
    for (const x of [-2.2, -0.8, 0.6]) g.box(0.12, 0.12, 0.42, x, 0.22, 0.3, '#c9ced2');
    // Kontrol kulesi
    g.cylinder(0.14, 1.5, 2.6, 0.02, 0.8, '#e4e8ea', 10);
    g.cylinder(0.3, 0.26, 2.6, 1.52, 0.8, '#86b7d6', 10);
    g.cylinder(0.33, 0.06, 2.6, 1.78, 0.8, '#3e6f9a', 10);
    g.box(0.02, 0.25, 0.02, 2.6, 1.84, 0.8, '#d0433a');
    // Otopark
    g.box(1.1, 0.02, 0.7, 3.4, 0.02, 0.9, '#6e7276');
    const renk = ['#d0433a', '#2f6fb0', '#e8a23a', '#f2f2ee', '#3f9b4a'];
    for (let k = 0; k < 8; k++) g.box(0.12, 0.08, 0.2, 2.98 + (k % 4) * 0.28, 0.04, 0.72 + Math.floor(k / 4) * 0.36, renk[k % renk.length]);
    // Apronda duran uçak
    ucakGovde(g, 1.2, 0.04, -0.15, 0.55);
    return g.build();
  },
  'hizmet-havalimani@1900': () => {
    const g = new GeoBuilder().box(7.94, 0.59, 2.94, 0, -0.58, 0, '#9a8f7a').box(7.92, 0.02, 2.92, 0, 0, 0, '#86b35a');
    // Çayır iniş alanı, toprak yol
    g.box(7.4, 0.012, 1.2, 0, 0.02, -0.75, '#9cc46c');
    g.box(6.5, 0.02, 0.3, -0.4, 0.02, 0.45, '#b59a6e');
    // Demir bağlama kulesi (kafes): dört ayak, kuşaklar, tepede halka
    const kx = 1.8, kz = -0.75;
    for (const [dx, dz] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) g.box(0.05, 2.1, 0.05, kx + dx * 0.7, 0.02, kz + dz * 0.7, '#4a4f55');
    for (let k = 1; k < 5; k++) g.box(0.4, 0.03, 0.4, kx, k * 0.42, kz, '#4a4f55');
    g.cylinder(0.12, 0.18, kx, 2.1, kz, '#7a5230', 8);
    // Hangar: yarım silindir çatılı uzun yapı
    g.box(2.4, 0.5, 1.0, -2.3, 0.02, -0.65, '#8a8f95');
    g.add(new THREE.CylinderGeometry(0.5, 0.5, 2.4, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2).translate(-2.3, 0.52, -0.65), '#6e747a');
    g.panel(0.6, 0.45, -2.3, 0.02, -0.149, '#4a3a2a');
    // Bekleme binası (tuğla) ve bayrak
    g.box(1.6, 0.5, 0.6, -0.6, 0.02, 1.0, BRICK).roof(1.7, 0.3, 0.7, -0.6, 0.52, 1.0, ROOF_OLD);
    for (let k = 0; k < 4; k++) g.panel(0.18, 0.22, -1.2 + k * 0.4, 0.14, 1.302, '#e8d9a8', 1);
    g.cylinder(0.02, 1.0, 0.6, 0.02, 1.1, '#e4e1d6', 6).box(0.3, 0.18, 0.01, 0.75, 0.82, 1.1, '#d0433a');
    return g.build();
  },
});

/** Not 77: küçük yolcu uçağı (burun +x), görüntü katmanı da kullanır. s: ölçek. Not 80: yuvarlak gövde, oklu kanat. */
export function ucakGovde(g: GeoBuilder, x: number, y: number, z: number, s: number): GeoBuilder {
  const p = (geo: THREE.BufferGeometry, c: string) => g.add(geo.scale(s, s, s).translate(x, y, z), c);
  p(new THREE.CapsuleGeometry(0.15, 1.5, 3, 10).rotateZ(Math.PI / 2).translate(0.1, 0.3, 0), '#f2f4f5'); // gövde
  p(new THREE.ConeGeometry(0.15, 0.5, 10).rotateZ(Math.PI / 2).scale(1, 0.8, 1).translate(-0.9, 0.33, 0), '#f2f4f5'); // kuyruk konisi
  p(new THREE.CapsuleGeometry(0.06, 0.1, 2, 6).scale(1.4, 0.7, 1.9).rotateY(Math.PI / 2).translate(0.88, 0.37, 0), '#2c3e50'); // kokpit camı
  for (const zz of [-1, 1]) p(new THREE.BoxGeometry(1.25, 0.035, 0.02).translate(0.02, 0.36, zz * 0.142), '#2c4a66'); // pencere şeridi
  for (const yon of [1, -1] as const) {
    p(kanat(0.42, 0.15, 0.95, 0.3, 0.04, yon).translate(0.08, 0.24, 0), '#d9dde0'); // kanat
    p(kanat(0.24, 0.1, 0.34, 0.14, 0.03, yon).translate(-0.98, 0.36, 0), '#d9dde0'); // yatay kuyruk
    p(new THREE.CapsuleGeometry(0.055, 0.17, 2, 8).rotateZ(Math.PI / 2).translate(0.12, 0.19, yon * 0.42), '#9aa4ad'); // motor
  }
  p(kanat(0.36, 0.14, 0.38, 0.22, 0.03).rotateX(-Math.PI / 2).translate(-0.92, 0.38, 0.015), '#2f6fb0'); // dikey kuyruk
  return g;
}

/** Not 84: küçük oyuncu figürü (gövde, baş). Hareketsiz; sahayı ilk bakışta tanıtır. */
function oyuncu(g: GeoBuilder, x: number, z: number, renk: string, y = 0.02): void {
  g.cylinder(0.022, 0.07, x, y, z, '#3b4a6b', 5).cylinder(0.026, 0.06, x, y + 0.07, z, renk, 5);
  g.add(new THREE.SphereGeometry(0.024, 6, 4).translate(x, y + 0.155, z), '#e8b98f');
}

/** Not 84: tel örgü direkleri ve üst tel (dikdörtgen çevresi). */
function cit(g: GeoBuilder, w: number, d: number, h: number, renk = '#5d6b63'): void {
  const nx = Math.max(2, Math.round(w / 0.32)), nz = Math.max(2, Math.round(d / 0.32));
  for (let k = 0; k <= nx; k++) for (const z of [-d / 2, d / 2]) g.box(0.02, h, 0.02, -w / 2 + (k * w) / nx, 0.02, z, renk);
  for (let k = 1; k < nz; k++) for (const x of [-w / 2, w / 2]) g.box(0.02, h, 0.02, x, 0.02, -d / 2 + (k * d) / nz, renk);
  g.box(w, 0.015, 0.015, 0, h, -d / 2, renk).box(0.015, 0.015, d, -w / 2, h, 0, renk).box(0.015, 0.015, d, w / 2, h, 0, renk);
}

/** Not 84: tenis kortu (2 × 1, uzun kenar x). zemin: sert kort ya da çim (1900). */
function tenisKortu(zemin: string, cizgi: string, dis: string): THREE.BufferGeometry {
  const g = new GeoBuilder().box(1.94, 0.59, 0.94, 0, -0.58, 0, BASE).box(1.92, 0.02, 0.92, 0, 0, 0, dis);
  g.box(1.5, 0.012, 0.66, 0, 0.02, 0, zemin);
  const L = 0.004, y = 0.033;
  for (const z of [-0.33, 0.33, -0.25, 0.25]) g.box(1.5, L, 0.015, 0, y, z, cizgi);
  for (const x of [-0.75, 0.75]) g.box(0.015, L, 0.66, x, y, 0, cizgi);
  for (const x of [-0.42, 0.42]) g.box(0.015, L, 0.5, x, y, 0, cizgi);
  g.box(0.84, L, 0.015, 0, y, 0, cizgi);
  // file: iki direk, ağ, beyaz üst bant
  for (const z of [-0.36, 0.36]) g.cylinder(0.012, 0.12, 0, 0.02, z, '#3c3c3c', 5);
  g.box(0.012, 0.08, 0.72, 0, 0.04, 0, '#2b2b2b').box(0.016, 0.014, 0.72, 0, 0.115, 0, '#f4f4f0');
  cit(g, 1.84, 0.84, 0.3);
  // hakem sandalyesi ve bank
  g.box(0.05, 0.2, 0.05, 0, 0.02, -0.4, '#e8e1d3').box(0.08, 0.03, 0.07, 0, 0.22, -0.4, '#2f6fb0');
  g.box(0.24, 0.04, 0.07, 0.55, 0.06, 0.4, '#8a5a3a');
  oyuncu(g, -0.55, -0.1, '#f2f2ee'); oyuncu(g, 0.5, 0.15, '#e8412c');
  g.add(new THREE.SphereGeometry(0.014, 5, 3).translate(-0.2, 0.14, 0.02), '#d7f03a'); // top
  return g.build();
}

function pazarModeli(acik: boolean): THREE.BufferGeometry {
  const g = new GeoBuilder().box(1.94, 0.59, 0.94, 0, -0.58, 0, BASE).box(1.92, 0.02, 0.92, 0, 0, 0, '#d8c8a6');
  for (let k = 0; k < 5; k++) g.box(0.012, 0.004, 0.9, -0.64 + k * 0.32, 0.02, 0, '#c4b28c'); // tezgâh yerleri
  tree(g, -0.86, -0.36, 0.9); tree(g, 0.86, -0.36, 0.9);
  // giriş takı
  for (const x of [-0.93, -0.71]) g.box(0.025, 0.34, 0.025, x, 0.02, 0.4, '#8a5a3a');
  g.box(0.27, 0.09, 0.03, -0.82, 0.34, 0.4, '#e8412c');
  const tente = ['#e8412c', '#2f9f8f', '#f2c230', '#2f6fb0', '#e07a2f', '#7a4fa8'];
  const urun = ['#e23b2e', '#f2a02c', '#5fae3a', '#8d4fa0', '#f2d23c', '#cfe0ea'];
  if (!acik) {
    for (const [x, z, n] of [[0.62, -0.3, 3], [0.46, -0.32, 2], [-0.5, -0.32, 2]] as const) for (let k = 0; k < n; k++) g.box(0.14, 0.07, 0.11, x, 0.02 + k * 0.075, z, k % 2 ? '#b98a56' : '#a3743f');
    tente.slice(0, 4).forEach((c, k) => g.add(new THREE.CylinderGeometry(0.022, 0.022, 0.3, 6).rotateZ(Math.PI / 2).translate(0, 0.045 + (k > 1 ? 0.04 : 0), -0.36 + (k % 2) * 0.05), c)); // sarılmış tenteler
    return g.build();
  }
  tente.forEach((c, k) => {
    const x = -0.5 + (k % 3) * 0.52, z = k < 3 ? -0.24 : 0.22;
    for (const dx of [-0.2, 0.2]) for (const dz of [-0.12, 0.12]) g.box(0.014, 0.3, 0.014, x + dx, 0.02, z + dz, '#e8e1d3');
    g.roof(0.48, 0.08, 0.34, x, 0.31, z, c).box(0.49, 0.025, 0.02, x, 0.29, z + 0.165, '#fbf7ee');
    g.box(0.4, 0.11, 0.17, x, 0.02, z, '#b98a56');
    for (let m = 0; m < 4; m++) g.box(0.085, 0.035, 0.14, x - 0.15 + m * 0.1, 0.13, z, urun[(k + m) % urun.length]);
  });
  oyuncu(g, -0.24, -0.02, '#2f6fb0'); oyuncu(g, 0.28, 0, '#f2c230'); oyuncu(g, 0.82, 0.12, '#e8412c'); oyuncu(g, -0.8, 0.05, '#5fae3a');
  return g.build();
}

function otelModeli(eski: boolean): THREE.BufferGeometry {
  const g = new GeoBuilder().box(0.96, 0.59, 0.96, 0, -0.58, 0, BASE).box(0.94, 0.02, 0.94, 0, 0, 0, '#d9d2c3');
  const kat = eski ? 4 : 7, h = 0.17, W = 0.7, D = 0.5, z0 = -0.14, H = 0.24 + kat * h;
  g.box(W, H, D, 0, 0.02, z0, eski ? '#ecd9b4' : '#f3ece0');
  g.box(W + 0.03, 0.03, D + 0.03, 0, 0.24, z0, eski ? '#b98f5e' : '#c9a24a');
  for (let k = 0; k < kat; k++) {
    const y = 0.32 + k * h;
    for (const x of [-0.24, 0, 0.24]) {
      g.panel(0.12, 0.1, x, y, z0 + D / 2 + 0.006, '#86b7d6', 1);
      if (!eski || k % 2) g.box(0.17, 0.035, 0.05, x, y - 0.03, z0 + D / 2 + 0.025, eski ? '#8a5a3a' : '#2f6f8f'); // balkon
    }
    for (const s of [-1, 1]) for (const z of [-0.12, 0.1]) yuzPencere(g, s * (W / 2 + 0.006), y, z0 + z, s * Math.PI / 2, 0.1, 0.1, '#86b7d6', 1);
    for (const x of [-0.2, 0.2]) yuzPencere(g, x, y, z0 - D / 2 - 0.006, Math.PI, 0.1, 0.1, '#86b7d6', 1);
  }
  const T = 0.02 + H;
  if (eski) g.roof(W + 0.08, 0.22, D + 0.08, 0, T, z0, '#a8482f');
  else {
    g.box(W + 0.04, 0.04, D + 0.04, 0, T, z0, '#c9a24a');
    for (const x of [-0.2, 0.2]) g.box(0.02, 0.1, 0.02, x, T + 0.04, z0 + 0.18, '#5d6b73');
  }
  // tabela: beş yıldız
  const ty = eski ? 0.25 : T + 0.1, tz = eski ? z0 + D / 2 + 0.03 : z0 + 0.18;
  g.box(0.5, 0.11, 0.03, 0, ty, tz, '#7a2f45');
  for (let k = 0; k < 5; k++) g.panel(0.05, 0.05, -0.18 + k * 0.09, ty + 0.03, tz + 0.017, '#ffd23f', 1);
  // cam kapı, saçak, kırmızı halı, saksılar ve bavullu konuk
  g.panel(0.24, 0.18, 0, 0.02, z0 + D / 2 + 0.007, '#ffcf7a', 1).box(0.36, 0.025, 0.2, 0, 0.215, 0.21, '#7a2f45');
  for (const x of [-0.16, 0.16]) g.box(0.018, 0.2, 0.018, x, 0.02, 0.3, '#c9a24a');
  g.box(0.16, 0.006, 0.34, 0, 0.02, 0.28, '#c8323a');
  tree(g, -0.36, 0.34, 0.8); tree(g, 0.36, 0.34, 0.8);
  oyuncu(g, 0.13, 0.38, '#2f9f8f'); g.box(0.05, 0.065, 0.03, 0.2, 0.02, 0.38, '#8a5a3a');
  return g.build();
}

function havuzModeli(yaz: boolean): THREE.BufferGeometry {
    const g = new GeoBuilder().box(1.94, 0.59, 1.94, 0, -0.58, 0, BASE).box(1.92, 0.02, 1.92, 0, 0, 0, '#e9e2d2');
    g.box(1.3, 0.03, 0.96, 0, 0.02, -0.18, '#dcd5c4'); // kenar taşı
    g.box(1.2, 0.03, 0.86, 0, 0.025, -0.18, yaz ? '#4fb3e8' : '#5f8fa8'); // su (kışın örtü)
    if (!yaz) for (const x of [-0.45, -0.15, 0.15, 0.45]) g.box(0.02, 0.012, 0.9, x, 0.055, -0.18, '#dfe6ea'); // örtünün bağları
    if (yaz) for (const z of [-0.44, -0.18, 0.08]) g.box(1.2, 0.012, 0.012, 0, 0.055, z, k(z)); // kulvar ipleri
    function k(z: number): string { return z < -0.2 ? '#e8412c' : z > 0 ? '#f2c230' : '#f4f4f0'; }
    g.box(0.24, 0.02, 0.08, -0.72, 0.1, -0.3, '#f4f4f0').box(0.04, 0.08, 0.06, -0.82, 0.02, -0.3, '#9aa4ad'); // atlama tahtası
    for (const x of [0.5, 0.6]) g.box(0.012, 0.1, 0.012, x, 0.02, 0.29, '#c9ced2'); // merdiven
    // yüzenler (yalnızca baş ve omuz suyun üstünde)
    if (yaz) for (const [x, z, c] of [[-0.25, -0.31, '#e8412c'], [0.2, -0.05, '#2f6fb0'], [-0.05, -0.45, '#f2c230']] as const) {
      g.add(new THREE.SphereGeometry(0.03, 6, 4).translate(x, 0.07, z), '#e8b98f');
      g.box(0.07, 0.01, 0.04, x, 0.055, z, c);
    }
    // şemsiyeler ve şezlonglar
    if (yaz) for (const [x, c] of [[-0.6, '#e8412c'], [-0.1, '#2f9f8f'], [0.4, '#f2c230']] as const) {
      g.cylinder(0.012, 0.3, x, 0.02, 0.55, '#f4f4f0', 5);
      g.add(new THREE.ConeGeometry(0.18, 0.08, 8).translate(x, 0.34, 0.55), c);
      g.box(0.1, 0.03, 0.22, x + 0.16, 0.04, 0.58, '#f4f4f0');
    }
    // soyunma kabini ve cankurtaran kulesi
    g.box(0.46, 0.34, 0.3, 0.62, 0.02, 0.72, '#f2efe6').roof(0.5, 0.12, 0.34, 0.62, 0.36, 0.72, '#2f6fb0');
    g.panel(0.12, 0.22, 0.52, 0.02, 0.571, '#2f6fb0').panel(0.12, 0.22, 0.72, 0.02, 0.571, '#e8412c');
    g.box(0.04, 0.34, 0.04, 0.78, 0.02, -0.05, '#e8e1d3').box(0.14, 0.03, 0.12, 0.78, 0.36, -0.05, '#e8412c');
    if (yaz) oyuncu(g, 0.78, -0.05, '#e8412c', 0.39);
    tree(g, -0.78, 0.78, 0.9); tree(g, 0.85, -0.75, 0.8);
    return g.build();
  }
Object.assign(SERVICE_MODELS, {
  // 🏀 Basketbol sahası (1 × 1): turuncu saha, beyaz çizgiler, iki pota, tel çit, iki genç
  'hizmet-basketbol': () => {
    const g = new GeoBuilder().box(0.96, 0.59, 0.96, 0, -0.58, 0, BASE).box(0.94, 0.02, 0.94, 0, 0, 0, '#8fbf6a');
    g.box(0.86, 0.012, 0.66, 0, 0.02, 0, '#d97a3a');
    const L = 0.004, y = 0.033, W = '#f6f1e6';
    for (const z of [-0.31, 0.31]) g.box(0.8, L, 0.015, 0, y, z, W);
    for (const x of [-0.4, 0.4]) g.box(0.015, L, 0.62, x, y, 0, W);
    g.box(0.015, L, 0.62, 0, y, 0, W);
    g.cylinder(0.09, L, 0, y - 0.002, 0, W, 12).cylinder(0.075, L + 0.001, 0, y - 0.001, 0, '#d97a3a', 12); // orta yuvarlak
    for (const s of [-1, 1]) {
      g.box(0.2, L + 0.001, 0.2, s * 0.3, y, 0, '#c4622b'); // boya alanı
      g.cylinder(0.014, 0.34, s * 0.44, 0.02, 0, '#4a5560', 5); // direk
      g.box(0.012, 0.12, 0.17, s * 0.41, 0.3, 0, '#f4f4f0'); // pano
      g.cylinder(0.03, 0.008, s * 0.38, 0.32, 0, '#e8412c', 8); // çember
    }
    cit(g, 0.9, 0.9, 0.18);
    oyuncu(g, -0.15, 0.08, '#2f6fb0'); oyuncu(g, 0.18, -0.1, '#f2c230');
    g.add(new THREE.SphereGeometry(0.02, 6, 4).translate(0.02, 0.2, 0), '#e0702a'); // top havada
    return g.build();
  },
  // 🎾 Tenis kortu (2 × 1): mavi sert kort, yeşil dış alan
  'hizmet-tenis': () => tenisKortu('#3f73b8', '#f6f6f2', '#5f9f6a'),
  // 1900: çim kort, kumaş tenteli seyirci bankı yerine aynı düzen
  'hizmet-tenis@1900': () => tenisKortu('#6fae5a', '#f6f6f2', '#8fbf6a'),
  // 🏊 Açık yüzme havuzu (2 × 2): taş kenarlı mavi havuz, kulvar ipleri, atlama tahtası, şemsiyeler, soyunma kabini
  'hizmet-havuz': () => havuzModeli(true),
  // SORULAR 162: kışın kapalı: yüzen, şemsiye ve cankurtaran yok, üstünde örtü
  'hizmet-havuz@kis': () => havuzModeli(false),
  // 🍅 Semt pazarı (2 × 1, SORULAR 193): gündüz renkli tenteli tezgâhlar, akşam boş meydan ve istiflenmiş kasalar
  'hizmet-pazar': () => pazarModeli(true),
  'hizmet-pazar@kapali': () => pazarModeli(false),
  // 🏨 Otel: günümüzde balkonlu kule, eski çağlarda kiremit çatılı konak
  'hizmet-otel': () => otelModeli(false),
  'hizmet-otel@1900': () => otelModeli(true),
  'hizmet-otel@1950': () => otelModeli(true),
} satisfies Record<string, () => THREE.BufferGeometry>);
// Pazar yukarıda tanımlı: SORULAR 316
if (PAZAR_MODEL.pazar) { ayrintili('hizmet-pazar', pazarYakin, pazarUzak); SERVICE_MODELS['hizmet-pazar@kapali'] = pazarKapali; }
