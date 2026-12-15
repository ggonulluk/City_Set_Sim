import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { GeoBuilder } from './geo';

/**
 * Not 80: gemi, vapur ve uçak için yuvarlak hatlı parçalar (arabaların `rb` diliyle aynı).
 * Tekne gövdesi üstten bakışta sivri baş (+z) ve yuvarlak kıçlı bir çizgiden yukarı çekilir (extrude),
 * kenarları pahlanır (bevel): kutu köşesi kalmaz. Malzemeler arabalardaki gibi düz gölgeli (flatShading).
 */

/** Üstten bakış tekne çizgisi: en w, boy L (baş dahil), bas baş uzunluğu, kic kıç yuvarlağı; iki uçlu teknede bas = kic. */
export function tekneCizgi(w: number, L: number, bas: number, kic: number, ikiBas = false): THREE.Shape {
  const a = w / 2, y0 = -L / 2, y1 = L / 2;
  const s = new THREE.Shape();
  s.moveTo(-a, y0 + kic);
  if (ikiBas) s.quadraticCurveTo(-a, y0 + kic * 0.3, 0, y0);
  else s.quadraticCurveTo(-a, y0, -a * 0.4, y0).lineTo(a * 0.4, y0);
  if (ikiBas) s.quadraticCurveTo(a, y0 + kic * 0.3, a, y0 + kic);
  else s.quadraticCurveTo(a, y0, a, y0 + kic);
  s.lineTo(a, y1 - bas);
  s.quadraticCurveTo(a, y1 - bas * 0.25, 0, y1);
  s.quadraticCurveTo(-a, y1 - bas * 0.25, -a, y1 - bas);
  s.closePath();
  return s;
}

export interface TekneAyar {
  /** Baş (pruva) uzunluğu. */
  bas: number;
  /** Kıç yuvarlağı. */
  kic: number;
  /** Kenar yuvarlama (pah). */
  r?: number;
  /** Kıç da sivri (iki başlı vapur). */
  ikiBas?: boolean;
}

/** Tekne gövdesi: taban y = 0, üst y = h, boy z boyunca ortalı (baş +z). */
export function tekneGovde(w: number, L: number, h: number, o: TekneAyar): THREE.BufferGeometry {
  const r = Math.min(o.r ?? 0.015, h / 3, w / 4);
  const k = r > 0.006 ? r : 0;
  const sh = tekneCizgi(w - 2 * k, L - 2 * k, Math.max(0.01, o.bas - k), Math.max(0.01, o.kic - k), o.ikiBas);
  // İnce parça (güverte) pahsız; pah tek basamak, eğri 4 parça: üçgen bütçesi (tests/ucgen-butcesi.test.ts).
  const pah = r > 0.006;
  const g = new THREE.ExtrudeGeometry(sh, { depth: pah ? h - 2 * r : h, bevelEnabled: pah, bevelThickness: r, bevelSize: r, bevelSegments: 1, curveSegments: 4 });
  // Şekil düzlemi xy (y = baş yönü), çekme +z: x ekseninde 90° döndür → çekme aşağı, baş +z.
  return g.rotateX(Math.PI / 2).translate(0, pah ? h - r : h, 0);
}

/** Yuvarlatılmış kutu, `GeoBuilder.box` gibi: (x, z) taban merkezi, y0 taban. */
export function yuvarlakKutu(g: GeoBuilder, w: number, h: number, d: number, x: number, y0: number, z: number, r: number, color: THREE.ColorRepresentation): GeoBuilder {
  const rr = Math.min(r, w / 2, h / 2, d / 2) * 0.999;
  return g.add(new RoundedBoxGeometry(w, h, d, 1, rr).translate(x, y0 + h / 2, z), color);
}

/**
 * Kanat ya da kuyruk: üstten bakışta yamuk (kök kirişi kok, uç kirişi uc, açıklık span, geri ok ok; +x ileri),
 * kalınlık t, kenarları yuvarlatılmış. Kök z = 0'da, taban y = 0; yon +1 açıklık +z'ye, -1 -z'ye.
 */
export function kanat(kok: number, uc: number, span: number, ok: number, t: number, yon: 1 | -1 = 1): THREE.BufferGeometry {
  const r = Math.min(t * 0.45, 0.02);
  const sp = -yon * span;
  const s = new THREE.Shape();
  s.moveTo(kok / 2, 0).lineTo(kok / 2 - ok, sp).lineTo(kok / 2 - ok - uc, sp).lineTo(-kok / 2, 0).closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, t - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 1, curveSegments: 2 });
  // xy → xz: -x ekseninde 90°: şeklin y'si -z'ye, çekme yukarı.
  return g.rotateX(-Math.PI / 2).translate(0, r, 0);
}

