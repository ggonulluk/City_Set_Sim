import * as THREE from 'three';
import { GeoBuilder, type Cam, type Kutu } from './geo';

/**
 * Yüksek binaların yan ve arka pencereleri (Not 105 sonrası). Modeller pencereyi yalnızca ön yüze koyar;
 * burada ön yüzdeki her pencere sırası aynı kattan yan ve arka yüzlere de dizilir. Yeni malzeme ya da çizim çağrısı yok.
 */
export const CEVRE_PENCERE = {
  /** Bu modellere uygulanır: iki ve üçüncü seviye ev ve dükkân (her çağ ve biçim). */
  model: /^(konut|ticaret)-[23]/,
  /** Bundan yüksek cam vitrin ya da merdiven camıdır, yana taşınmaz. */
  enYuksek: 0.18,
  /** Bundan geniş cam şerit penceredir: yüzde tek şerit olur. */
  serit: 0.3,
  /** Pencerenin önünde bu kadar yakında başka duvar varsa konmaz. */
  bosluk: 0.09,
  duvardan: 0.006,
};

const EPS = 0.012;

/** Nokta kutunun içinde mi? */
const icinde = (k: Kutu, x: number, y: number, z: number): boolean =>
  Math.abs(x - k.x) < k.w / 2 && Math.abs(z - k.z) < k.d / 2 && y > k.y && y < k.y + k.h;

/** Ön yüz pencerelerinden yan ve arka pencerelerin yeri (saf): x, z merkez; a yüzün baktığı açı. */
export function cevreCamlari(kutular: Kutu[], camlar: Cam[]): (Cam & { a: number })[] {
  const C = CEVRE_PENCERE, out: (Cam & { a: number })[] = [], gorulen = new Set<string>();
  for (const c of camlar) {
    if (c.h > C.enYuksek || c.renk === '#ffffff') continue;
    const n = kutular.findIndex((k) => !k.engel && Math.abs(k.z + k.d / 2 - c.z) < EPS && Math.abs(c.x - k.x) + c.w / 2 <= k.w / 2 + 0.001 && c.y >= k.y && c.y + c.h <= k.y + k.h);
    if (n < 0) continue;
    const anahtar = `${n}:${c.y.toFixed(3)}`;
    if (gorulen.has(anahtar)) continue; // sıradaki öbür pencere: bu kat dizildi
    gorulen.add(anahtar);
    const k = kutular[n];
    for (const [a, en, derin] of [[Math.PI / 2, k.d, k.w], [-Math.PI / 2, k.d, k.w], [Math.PI, k.w, k.d]]) {
      const serit = c.w > C.serit, adet = serit ? 1 : Math.max(1, Math.round(en / (c.w * 2)));
      const w = serit ? en * 0.86 : Math.min(c.w, (en / adet) * 0.6), nx = Math.sin(a), nz = Math.cos(a);
      for (let q = 0; q < adet; q++) {
        const t = -en / 2 + (en / adet) * (q + 0.5);
        const X = k.x + nx * (derin / 2 + C.duvardan) + nz * t, Z = k.z + nz * (derin / 2 + C.duvardan) - nx * t;
        const kapali = [0.002, C.bosluk].some((u) => [-w / 2, 0, w / 2].some((s) => [c.y, c.y + c.h].some((y) =>
          kutular.some((o, m) => m !== n && icinde(o, X + nx * u + nz * s, y, Z + nz * u - nx * s)))));
        if (!kapali) out.push({ x: X, y: c.y, z: Z, w, h: c.h, renk: c.renk, a });
      }
    }
  }
  return out;
}

/** Modele yan ve arka pencereleri ekler. */
export function cevrePencere(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const { kutular, camlar } = geo.userData as { kutular: Kutu[]; camlar: Cam[] };
  const ek = cevreCamlari(kutular, camlar);
  if (!ek.length) return geo;
  const g = new GeoBuilder().addBuilt(geo);
  for (const c of ek) g.add(new THREE.PlaneGeometry(c.w, c.h).rotateY(c.a).translate(c.x, c.y + c.h / 2, c.z), c.renk, 1);
  return g.build();
}
