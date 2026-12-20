import * as THREE from 'three';
import { deckHeightAt, heightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { KopruTur } from '../data/kopruler';

/**
 * Köprü biçimleri (Not 63): yalnızca görüntü, kurallar aynı (yol suda köprü olur).
 * Düz bir köprü açıklığı uzunsa asma köprü (iki kule, ana halatlar, askılar: Boğaz köprüleri gibi),
 * orta uzunlukta fenerli ve korkuluklu alçak köprü (Galata Köprüsü gibi), kısa açıklık eskisi gibi.
 */
export const KOPRU = {
  /** Bu kadar ve daha uzun düz açıklık asma köprü olur (kare). */
  asma: 4,
  /** Bu kadar ve daha uzun açıklık fenerli alçak köprü (asmadan kısaysa). */
  fenerli: 2,
  /** Asma köprü kulesinin güverteden yüksekliği: açıklıkla büyür, sınırlı. */
  kuleTaban: 0.55,
  kuleAdim: 0.12,
  kuleEnCok: 1.6,
  /** Halatın kule arasındaki en alçak noktası (güverteden). */
  sarkma: 0.18,
  /** Halatların ve kulelerin yoldan yana uzaklığı. */
  yan: 0.44,
};

/** Düz köprü açıklığı: başlangıç karesi, eksen (0: x boyunca, 1: z boyunca), uzunluk. */
export interface Aciklik { i: number; j: number; eksen: 0 | 1; uzunluk: number }

/** Bir yol karesi köprü mü (suda). */
export function kopruMu(w: World, i: number, j: number): boolean {
  return w.surfaceRoad(i, j) && heightAt(w.terrain, i + 0.5, j + 0.5) < w.terrain.waterLevel + 0.18;
}

/**
 * Düz köprü açıklıkları: aynı eksende birbirine bağlı ardışık köprü kareleri.
 * Kavşaklı (yana da bağlı) kare açıklığı bölmez; açıklık yalnızca eksen boyunca bağlantıyla sürer.
 */
export function kopruAcikliklari(w: World): Aciklik[] {
  const out: Aciklik[] = [];
  const N = w.size;
  for (const eksen of [0, 1] as const) {
    // eksen 0: x boyunca (maske biti 1: +x, 3: -x); eksen 1: z boyunca (0: +z, 2: -z)
    const ileri = eksen === 0 ? 2 : 1, geri = eksen === 0 ? 8 : 4;
    const di = eksen === 0 ? 1 : 0, dj = eksen === 0 ? 0 : 1;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      if (!kopruMu(w, i, j)) continue;
      const m = w.roadMask(i, j);
      if (!(m & ileri)) continue;
      // Açıklığın başı: geride bağlı bir köprü karesi yok
      if (m & geri && kopruMu(w, i - di, j - dj)) continue;
      let n = 1, a = i, b = j;
      while (w.roadMask(a, b) & ileri && kopruMu(w, a + di, b + dj)) { a += di; b += dj; n++; }
      if (n >= KOPRU.fenerli || w.kopruTur[w.idx(i, j)]) out.push({ i, j, eksen, uzunluk: n });
    }
  }
  return out;
}

/**
 * Not 125: açıklığın görünümü. Seçilen tür (açıklığın ilk karesi) önce gelir;
 * kendiliğinden (0) ve henüz kendi görüntüsü olmayan türler eski kurala düşer.
 */
export type Bicim = 'asma' | 'fenerli' | 'duz';
export function aciklikBicim(w: World, a: Aciklik, eski = false): Bicim {
  const tur = w.kopruTur[w.idx(a.i, a.j)];
  if (tur === KopruTur.Asma) return 'asma';
  if (tur === KopruTur.Fenerli) return 'fenerli';
  if (tur === KopruTur.Duz) return 'duz';
  return a.uzunluk >= KOPRU.asma && !eski ? 'asma' : 'fenerli';
}

/** Açıklıktaki kareler (sütun ayağı konmayacak yerler için). */
export function aciklikKareleri(a: Aciklik): [number, number][] {
  return Array.from({ length: a.uzunluk }, (_, k) => (a.eksen === 0 ? [a.i + k, a.j] : [a.i, a.j + k]) as [number, number]);
}

type Renk = THREE.Color;
const C = {
  kule: new THREE.Color('#dfe3e8'),
  kuleKoyu: new THREE.Color('#aeb5bd'),
  halat: new THREE.Color('#7d8792'),
  fener: new THREE.Color('#2f3a44'),
  isik: new THREE.Color('#ffe08a'),
  korkuluk: new THREE.Color('#9aa3ab'),
};

/** Ham üçgen yazıcı: dikey/eğik parçalar (yüzeye oturmaz). */
class Parca {
  constructor(private pos: number[], private col: number[]) {}

  private tri(a: number[], b: number[], c: number[], r: Renk): void {
    this.pos.push(...a, ...b, ...c);
    for (let k = 0; k < 3; k++) this.col.push(r.r, r.g, r.b);
  }

  /** Eksene hizalı kutu: merkez (x, z), taban y0, tepe y1, yarı genişlikler. */
  kutu(x: number, z: number, y0: number, y1: number, hx: number, hz: number, r: Renk): void {
    const p = [[x - hx, z - hz], [x + hx, z - hz], [x + hx, z + hz], [x - hx, z + hz]];
    for (let k = 0; k < 4; k++) {
      const [ax, az] = p[k], [bx, bz] = p[(k + 1) % 4];
      this.tri([ax, y1, az], [bx, y1, bz], [ax, y0, az], r);
      this.tri([bx, y1, bz], [bx, y0, bz], [ax, y0, az], r);
    }
    this.tri([p[0][0], y1, p[0][1]], [p[2][0], y1, p[2][1]], [p[1][0], y1, p[1][1]], r);
    this.tri([p[0][0], y1, p[0][1]], [p[3][0], y1, p[3][1]], [p[2][0], y1, p[2][1]], r);
  }

  /** İki nokta arasında ince çubuk: iki dik şerit (her açıdan görünür). */
  cubuk(a: THREE.Vector3, b: THREE.Vector3, w: number, r: Renk): void {
    const d = b.clone().sub(a);
    const yan = new THREE.Vector3(-d.z, 0, d.x);
    if (yan.lengthSq() < 1e-8) yan.set(1, 0, 0);
    yan.normalize().multiplyScalar(w);
    const ust = new THREE.Vector3().crossVectors(d, yan).normalize().multiplyScalar(w);
    for (const o of [yan, ust]) {
      const a0 = a.clone().sub(o), a1 = a.clone().add(o), b0 = b.clone().sub(o), b1 = b.clone().add(o);
      this.tri(a0.toArray(), b0.toArray(), a1.toArray(), r);
      this.tri(a1.toArray(), b0.toArray(), b1.toArray(), r);
    }
  }
}

/** Açıklık boyunca nokta: s (0..uzunluk, kare) ve yana kayma. */
function nokta(a: Aciklik, s: number, yan: number): [number, number] {
  return a.eksen === 0 ? [a.i + s, a.j + 0.5 + yan] : [a.i + 0.5 + yan, a.j + s];
}

/** Köprü yapılarını (kule, halat, askı, fener, korkuluk) üçgen dizilerine ekler. */
export function kopruYapilari(w: World, acikliklar: Aciklik[], pos: number[], col: number[], eski = false): void {
  const t = w.terrain, p = new Parca(pos, col);
  const deck = (x: number, z: number) => deckHeightAt(t, x, z);
  for (const a of acikliklar) {
    const L = a.uzunluk, bicim = aciklikBicim(w, a, eski);
    if (bicim === 'duz') continue;
    if (bicim === 'asma') {
      // Asma köprü: kuleler açıklığın beşte birinde, halat kıyıdan kuleye çıkar, arada sarkar
      const H = Math.min(KOPRU.kuleEnCok, KOPRU.kuleTaban + KOPRU.kuleAdim * L);
      const s1 = L * 0.2, s2 = L * 0.8;
      for (const s of [s1, s2]) {
        for (const yan of [-KOPRU.yan, KOPRU.yan]) {
          const [x, z] = nokta(a, s, yan);
          p.kutu(x, z, heightAt(t, x, z) - 0.05, deck(x, z) + H, 0.05, 0.05, C.kule);
        }
        // Kulenin iki bacağını bağlayan kirişler
        for (const f of [0.55, 1]) {
          const [x0, z0] = nokta(a, s, -KOPRU.yan), [x1, z1] = nokta(a, s, KOPRU.yan);
          const y = deck(x0, z0) + H * f;
          p.cubuk(new THREE.Vector3(x0, y, z0), new THREE.Vector3(x1, y, z1), 0.035, C.kuleKoyu);
        }
      }
      // Halat yüksekliği: kıyıda güverte, kulede tepe, ortada sarkma (parabol)
      const yHalat = (s: number, d0: number) => {
        if (s <= s1) return d0 + 0.05 + (H - 0.05) * Math.pow(s / s1, 1.3);
        if (s >= s2) return d0 + 0.05 + (H - 0.05) * Math.pow((L - s) / (L - s2), 1.3);
        const u = (s - s1) / (s2 - s1);
        return d0 + KOPRU.sarkma + (H - KOPRU.sarkma) * (2 * u - 1) * (2 * u - 1);
      };
      const adim = 0.25;
      for (const yan of [-KOPRU.yan, KOPRU.yan]) {
        let once: THREE.Vector3 | null = null;
        for (let s = 0; s <= L + 1e-6; s += adim) {
          const [x, z] = nokta(a, s, yan), d0 = deck(x, z);
          const q = new THREE.Vector3(x, yHalat(s, d0), z);
          if (once) p.cubuk(once, q, 0.014, C.halat);
          // Askılar: halattan güverteye
          if (s > 0.2 && s < L - 0.2 && Math.abs(s - s1) > 0.1 && Math.abs(s - s2) > 0.1) p.cubuk(new THREE.Vector3(x, d0 + 0.03, z), q, 0.006, C.halat);
          once = q;
        }
      }
    } else {
      // Fenerli alçak köprü: iki yanda korkuluk, yarım karede bir fener
      for (const yan of [-0.47, 0.47]) {
        const [x0, z0] = nokta(a, 0, yan), [x1, z1] = nokta(a, L, yan);
        p.cubuk(new THREE.Vector3(x0, deck(x0, z0) + 0.1, z0), new THREE.Vector3(x1, deck(x1, z1) + 0.1, z1), 0.012, C.korkuluk);
        for (let s = 0.25; s < L; s += 0.5) {
          const [x, z] = nokta(a, s, yan), d0 = deck(x, z);
          p.kutu(x, z, d0, d0 + 0.32, 0.012, 0.012, C.fener);
          p.kutu(x, z, d0 + 0.32, d0 + 0.37, 0.03, 0.03, C.isik);
        }
      }
    }
  }
}
