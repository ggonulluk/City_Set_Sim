import { KATLI } from '../data/yollar';
import { deckHeightAt } from './terrain';
import type { World } from './world';

/**
 * Not 106: üst geçit havada çizilir; ekranda göründüğü yer zeminde başka bir kareye düşer.
 * (x, z) noktasında üst geçit ya da rampa varsa yolun üst yüzeyinin yüksekliği, yoksa null.
 */
export function gecitYuksekligi(w: World, x: number, z: number): number | null {
  const i = Math.floor(x), j = Math.floor(z);
  if (!w.inBounds(i, j)) return null;
  const k = w.idx(i, j), t = w.terrain, H = KATLI.yukseklik;
  if (w.viaduct[k]) return deckHeightAt(t, x, z) + H;
  const v = w.rampaOf(k);
  if (v < 0) return null;
  // Rampa: geçidin kenarında H, karenin dış kenarında yer
  const vi = v % w.size + 0.5, vj = Math.floor(v / w.size) + 0.5;
  const d = w.viaAxis(v) === 0 ? Math.abs(z - vj) : Math.abs(x - vi);
  return deckHeightAt(t, x, z) + H * Math.max(0, Math.min(1, 1.5 - d));
}

/**
 * Bakış ışını (başlangıç o, yön d) zemine (t = zemin) inmeden önce üst geçidin ya da rampanın yüzeyine
 * değiyor mu: değdiği kare, yoksa null. Yalnızca zeminin biraz üstünden başlayarak kısa adımlarla yürür.
 */
export function ustGecitIsabet(w: World, o: [number, number, number], d: [number, number, number], zemin: number): [number, number] | null {
  if (d[1] >= 0) return null;
  const yZemin = o[1] + d[1] * zemin;
  const t0 = Math.max(0, (o[1] - (yZemin + KATLI.yukseklik + 0.6)) / -d[1]);
  for (let t = t0; t <= zemin; t += 0.03) {
    const x = o[0] + d[0] * t, y = o[1] + d[1] * t, z = o[2] + d[2] * t;
    const h = gecitYuksekligi(w, x, z);
    if (h !== null && y <= h + 0.02) return [Math.floor(x), Math.floor(z)];
  }
  return null;
}
