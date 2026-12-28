import { FIRTINA_KART } from '../data/firtina';
import * as THREE from 'three';
import type { Hava } from '../sim/hava';
import { HAVA } from '../data/hava';

/** Günün bir anındaki ışık ayarları. */
export interface Daylight {
  sun: number;
  sunColor: THREE.Color;
  hemi: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  /** Arka plan (gökyüzü) üst ve alt renkleri. */
  skyTop: THREE.Color;
  skyBottom: THREE.Color;
  /** 0 gündüz .. 1 gece: pencere ışıkları bununla yanar. */
  night: number;
}

/** [saat, güneş, güneş rengi, gök ışığı, gök rengi, zemin rengi, arka üst, arka alt, gece] */
type Key = [number, number, string, number, string, string, string, string, number];

/**
 * Anahtar anlar. Gece bile çocukların şehri rahat görebileceği kadar aydınlık tutulur.
 * Güneşin yönü sabit kalır: gölge haritası her karede yeniden çizilmesin (performans).
 */
const KEYS: Key[] = [
  [0, 0.45, '#9fb4ff', 0.95, '#7d90cc', '#2d2c40', '#24345c', '#3c5182', 1],
  [4.5, 0.45, '#9fb4ff', 0.95, '#7d90cc', '#2d2c40', '#24345c', '#3c5182', 1],
  [6, 1.3, '#ffb47e', 1.0, '#ffd8c2', '#6b5a43', '#f6c6a6', '#a9c8e6', 0.5],
  [7.5, 2.4, '#fff0d8', 1.35, '#e4f3ff', '#6b5a43', '#e9f6fb', '#93c9e0', 0],
  [16.5, 2.6, '#fff1d6', 1.4, '#e4f3ff', '#6b5a43', '#e9f6fb', '#93c9e0', 0],
  [18.5, 1.4, '#ff9c62', 1.0, '#f4c0a8', '#6b5a43', '#f3b08a', '#7f7aa8', 0.45],
  [20, 0.5, '#a9b4ff', 0.8, '#7c88c8', '#2d2c40', '#3a4472', '#56629a', 0.9],
  [21, 0.45, '#9fb4ff', 0.95, '#7d90cc', '#2d2c40', '#24345c', '#3c5182', 1],
  [24, 0.45, '#9fb4ff', 0.95, '#7d90cc', '#2d2c40', '#24345c', '#3c5182', 1],
];

const tmp = new THREE.Color();
const out: Daylight = {
  sun: 0, sunColor: new THREE.Color(), hemi: 0, hemiSky: new THREE.Color(), hemiGround: new THREE.Color(),
  skyTop: new THREE.Color(), skyBottom: new THREE.Color(), night: 0,
};

/** Saate göre ışık (anahtar anlar arasında yumuşak geçiş). Aynı nesneyi döner. */
export function daylight(hour: number): Daylight {
  const h = ((hour % 24) + 24) % 24;
  let k = 0;
  while (k < KEYS.length - 2 && KEYS[k + 1][0] <= h) k++;
  const a = KEYS[k], b = KEYS[k + 1];
  const f = (h - a[0]) / (b[0] - a[0]);
  const mix = (o: THREE.Color, x: string, y: string) => o.set(x).lerp(tmp.set(y), f);
  out.sun = a[1] + (b[1] - a[1]) * f;
  mix(out.sunColor, a[2], b[2]);
  out.hemi = a[3] + (b[3] - a[3]) * f;
  mix(out.hemiSky, a[4], b[4]);
  mix(out.hemiGround, a[5], b[5]);
  mix(out.skyTop, a[6], b[6]);
  mix(out.skyBottom, a[7], b[7]);
  out.night = a[8] + (b[8] - a[8]) * f;
  return out;
}

/** Saat simgesi: çocuk sayıları okumasa da günün hangi anı olduğunu anlasın. */
export function clockIcon(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  return h < 5 || h >= 20.5 ? '🌙' : h < 7.5 ? '🌅' : h < 17.5 ? '☀️' : '🌇';
}

const GRI_GUN = new THREE.Color('#a9b4bf'), GRI_GECE = new THREE.Color('#2f3646');

/** Hava olayları (Not 50): bulutlu havada güneş kısılır, gök griye döner. Gece zaten karanlık: az etkiler. */
export function withWeather(d: Daylight, h: Hava): Daylight {
  const b = h.bulut;
  if (b <= 0) return d;
  d.sun *= 1 - 0.6 * b;
  d.hemi *= 1 - 0.1 * b;
  tmp.copy(GRI_GUN).lerp(GRI_GECE, d.night);
  d.skyTop.lerp(tmp, 0.65 * b);
  d.skyBottom.lerp(tmp, 0.55 * b);
  d.sunColor.lerp(tmp.set('#dfe6ee'), 0.5 * b);
  const f = h.firtina ?? 0; // fırtınada gök koyu kurşuni; şimşek çakmaz (yanıp sönen ışık bazı gözlere dokunur)
  if (f > 0) { d.sun *= 1 - 0.5 * f; d.hemi *= 1 - 0.16 * f; tmp.set('#4e5b6a').lerp(GRI_GECE, d.night); d.skyTop.lerp(tmp, 0.6 * f); d.skyBottom.lerp(tmp, 0.45 * f); }
  return d;
}

/** Saat simgesi havaya göre (açıkta güneş/ay). */
export function weatherIcon(h: Hava, hour: number): string {
  if (h.gokkusagi > 0.3) return HAVA.ikon.gokkusagi;
  if ((h.firtina ?? 0) > 0.5) return h.kar > 0.5 ? FIRTINA_KART.ikonKar : FIRTINA_KART.ikon;
  if (h.kar > 0.5) return HAVA.ikon.kar;
  if (h.yagmur > 0.5) return HAVA.ikon.yagmur;
  if (h.sis > 0.4) return HAVA.ikon.sis;
  if (h.bulut > 0.4) return HAVA.ikon.bulutlu;
  return clockIcon(hour);
}
