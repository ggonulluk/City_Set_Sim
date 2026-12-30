import * as THREE from 'three';
import { GeoBuilder } from './geo';

/**
 * Uzak görünüm (LOD): kamera uzaklaşınca araç ve yayalar kutu benzeri sade modelle çizilir.
 * Yalnızca görüntü: simülasyon, renkler ve konumlar aynı. Yakında ayrıntılı model.
 */
export const LOD = {
  /** Bu görüş yüksekliğinin (rig.viewH) üstünde sade model; düşük grafikte daha erken. */
  uzak: 18,
  uzakDusuk: 12,
  /** Ayrıntılı bina modelleri (render/koyModel.ts): bunun üstünde sade karşılığı. */
  bina: 18,
  binaDusuk: 12,
  /** Titremesin diye geri dönüşte pay (yakınlaşırken uzak − pay altına inince ayrıntılı). */
  pay: 2,
  /** Bu görüş yüksekliğinin altında tam ayrıntı; arada orta ayrıntı (performans 2. adım). */
  yakin: 6,
  /** Sade modelin üçgen bütçesi (test bekçisi). */
  azamiUcgen: 40,
};

/** Sade modele geçilsin mi: önceki duruma göre payla (histerezis). */
export function lodUzak(viewH: number, onceki: boolean, dusuk: boolean, esik = dusuk ? LOD.uzakDusuk : LOD.uzak): boolean {
  return onceki ? viewH > esik - LOD.pay : viewH > esik;
}

/** Tam ayrıntıya geçilsin mi (çok yakın): payla. */
export function lodYakin(viewH: number, onceki: boolean): boolean {
  return onceki ? viewH < LOD.yakin + 1 : viewH < LOD.yakin;
}

/** Geometrinin alanca en baskın rengi; 'limb' varsa yalnızca örnek rengini alan (keep = 0) parçalardan. */
export function baskinRenk(g: THREE.BufferGeometry): THREE.Color {
  const pos = g.getAttribute('position'), col = g.getAttribute('color'), limb = g.getAttribute('limb');
  const alan = new Map<string, number>();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const tri = (k: number) => (g.index ? g.index.getX(k) : k);
  const n = g.index ? g.index.count : pos.count;
  for (let k = 0; k + 2 < n; k += 3) {
    const i0 = tri(k), i1 = tri(k + 1), i2 = tri(k + 2);
    if (limb && limb.getY(i0) > 0.5) continue;
    a.fromBufferAttribute(pos, i0); b.fromBufferAttribute(pos, i1); c.fromBufferAttribute(pos, i2);
    const s = b.sub(a).cross(c.sub(a)).length() / 2;
    const key = col ? `${col.getX(i0).toFixed(3)},${col.getY(i0).toFixed(3)},${col.getZ(i0).toFixed(3)}` : '1,1,1';
    alan.set(key, (alan.get(key) ?? 0) + s);
  }
  let best = '1,1,1', bs = -1;
  for (const [k, s] of alan) if (s > bs) { bs = s; best = k; }
  const [r, gg, bb] = best.split(',').map(Number);
  return new THREE.Color(r, gg, bb);
}

/**
 * Aracın sade hali: gövde kutusu + üstte daha kısa kabin kutusu (24 üçgen), boyutlar ayrıntılı modelin sınır kutusundan.
 * Renk baskın gövde rengi: beyazsa örnek rengiyle (araç boyası) boyanır, görev aracında kendi rengi kalır.
 */
export function sadeArac(g: THREE.BufferGeometry): THREE.BufferGeometry {
  g.computeBoundingBox();
  const bb = g.boundingBox!, w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y, d = bb.max.z - bb.min.z;
  const x = (bb.max.x + bb.min.x) / 2, z = (bb.max.z + bb.min.z) / 2, renk = baskinRenk(g);
  const alt = h * 0.55;
  return new GeoBuilder(true)
    .box(w * 0.96, alt, d, x, bb.min.y, z, renk)
    .box(w * 0.82, h - alt, d * 0.6, x, bb.min.y + alt, z - d * 0.05, renk)
    .build();
}

/** Yayanın sade hali: pantolon, tişört (örnek rengi), baş; 36 üçgen. */
export function sadeYaya(): THREE.BufferGeometry {
  const g = new GeoBuilder(true);
  g.add(new THREE.BoxGeometry(0.036, 0.05, 0.022).translate(0, 0.025, 0), '#3b4a63', 0, 0, 1);
  g.add(new THREE.BoxGeometry(0.05, 0.058, 0.032).translate(0, 0.08, 0), '#ffffff', 0, 0, 0);
  g.add(new THREE.BoxGeometry(0.04, 0.042, 0.04).translate(0, 0.13, 0), '#f1c7a0', 0, 0, 1);
  return g.build();
}

/** Geometrinin üçgen sayısı. */
export function ucgen(g: THREE.BufferGeometry): number {
  return (g.index ? g.index.count : g.getAttribute('position').count) / 3;
}
