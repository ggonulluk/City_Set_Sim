import { classifyTile, cornerHeight, Tile, TreeKind, type Terrain, type Tree } from './terrain';
import { Rng } from './rng';
import { clamp, smoothstep } from './math';
import { ATOLYE } from '../data/haritalar';

/**
 * Harita atölyesi fırçaları. Saf veri: araziyi değiştirir, görüntü katmanı sürüm sayaçlarından anlar.
 * Yükseklikler köşelerde tutulur; fırça köşeleri yumuşak bir düşüşle (merkezde güçlü) değiştirir.
 */
export type Brush = 'yukselt' | 'alcalt' | 'duzle' | 'sifirla' | 'rampa' | 'su' | 'dere' | 'kanal' | 'doldur' | 'orman' | 'temizle';
export const BRUSHES: Brush[] = ['yukselt', 'alcalt', 'duzle', 'sifirla', 'rampa', 'su', 'dere', 'kanal', 'doldur', 'orman', 'temizle'];

/** Sıfırla fırçasının indirdiği "zemin" yüksekliği: su seviyesinin biraz üstü (düz çayır). */
export const ZEMIN_PAYI = 0.6;

/** Şehir içinde düzenleme: yol, bina ve patika altındaki köşelere dokunulmaz, ağaç yalnızca boş kareye. */
export interface EditGuard {
  /** Köşe (x, y) kilitli mi. */
  lockCorner(x: number, y: number): boolean;
  /** Bu kareye ağaç dikilebilir / buradan ağaç kaldırılabilir mi. */
  treeOk(i: number, j: number): boolean;
}

export interface PaintResult { terrain: boolean; trees: boolean }

/** Geri al için arazinin kopyası. */
export interface Snapshot { heights: Float32Array; tiles: Uint8Array; trees: Tree[] }

export function snapshot(t: Terrain): Snapshot {
  return { heights: t.heights.slice(), tiles: t.tiles.slice(), trees: t.trees.map((tr) => ({ ...tr })) };
}

export function restore(t: Terrain, s: Snapshot): void {
  t.heights.set(s.heights);
  t.tiles.set(s.tiles);
  t.trees = s.trees.map((tr) => ({ ...tr }));
}

export class MapEditor {
  private rng: Rng;
  /** Düzle fırçasının hedef yüksekliği (sürüklemenin başındaki nokta). */
  private flatTarget: number | null = null;

  /** Son fırça vuruşunda değişen köşe ve ağaçlı kare sayısı (ücret için). */
  changedCorners = 0;
  plantedTiles = 0;

  constructor(private t: Terrain, seed = 1, private guard: EditGuard | null = null) {
    this.rng = new Rng(seed ^ 0x6d2b79f5);
  }

  /** Yeni sürükleme başladı (düzle hedefi sıfırlanır). */
  beginStroke(): void {
    this.flatTarget = null;
  }

  /** (i, j) karesinin ortasına r yarıçaplı fırça. */
  paint(brush: Brush, i: number, j: number, r: number): PaintResult {
    const t = this.t;
    const cx = i + 0.5, cz = j + 0.5;
    this.changedCorners = this.plantedTiles = 0;
    if (brush === 'orman' || brush === 'temizle') return { terrain: false, trees: this.paintTrees(brush, cx, cz, r) };
    if (brush === 'rampa') return { terrain: false, trees: false }; // rampa iki noktayla: ramp()

    const S = t.size + 1;
    if (brush === 'dere' || brush === 'kanal') return this.channel(brush, i, j, r);
    if (brush === 'duzle' && this.flatTarget === null) this.flatTarget = (cornerHeight(t, i, j) + cornerHeight(t, i + 1, j + 1)) / 2;
    let changed = false;
    const i0 = Math.max(0, Math.floor(cx - r)), i1 = Math.min(t.size, Math.ceil(cx + r));
    const j0 = Math.max(0, Math.floor(cz - r)), j1 = Math.min(t.size, Math.ceil(cz + r));
    for (let y = j0; y <= j1; y++) for (let x = i0; x <= i1; x++) {
      const d = Math.hypot(x - cx, y - cz) / r;
      if (d >= 1) continue;
      const w = 1 - smoothstep(0, 1, d);
      const k = y * S + x;
      const h = t.heights[k];
      let n = h;
      if (brush === 'yukselt') n = h + ATOLYE.adim * w;
      else if (brush === 'alcalt') n = h - ATOLYE.adim * w;
      else if (brush === 'duzle') n = h + (this.flatTarget! - h) * Math.min(1, w * 1.2);
      else if (brush === 'su') n = Math.min(h, h + (t.waterLevel - 0.7 - h) * Math.min(1, w * 1.5));
      // Doldur: su ve kıyı kara olur (kumsal düzeyine çıkar, yüksek yere dokunmaz)
      else if (brush === 'doldur') { const g = t.waterLevel + 0.3; n = h < g ? h + (g - h) * Math.min(1, w * 1.5) : h; }
      // Sıfırla: tepeyi zemin düzeyine indirir (alçak yere dokunmaz)
      else if (brush === 'sifirla') { const g = t.waterLevel + ZEMIN_PAYI; n = h > g ? h + (g - h) * Math.min(1, w * 1.3) : h; }
      n = clamp(n, ATOLYE.enAlcak, ATOLYE.enYuksek);
      if (n !== h && !this.guard?.lockCorner(x, y)) { t.heights[k] = n; changed = true; this.changedCorners++; }
    }
    if (!changed) return { terrain: false, trees: false };
    // Etkilenen kareleri yeniden sınıfla; orman olmayan karedeki ağaçlar gider.
    const trees = this.retile(i0 - 1, j0 - 1, i1, j1);
    return { terrain: true, trees };
  }

  /**
   * Dere ve kanal: sürüklenen kareler boyunca su yolu.
   * Dere tek kare genişliğinde ve sığ, kıyısı yumuşak. Kanal düz kenarlı ve derin; genişliği fırça boyutuyla (1-3 kare).
   */
  private channel(brush: 'dere' | 'kanal', i: number, j: number, r: number): PaintResult {
    const t = this.t, S = t.size + 1, W = t.waterLevel;
    const half = brush === 'dere' ? 0.5 : r < 2 ? 0.5 : r < 4 ? 1 : 1.5;
    const depth = brush === 'dere' ? W - 0.3 : W - 0.55;
    const bank = brush === 'dere' ? 1.5 : half; // derenin kıyısı yatık, kanalınki dik
    const cx = i + 0.5, cz = j + 0.5;
    const i0 = Math.max(0, Math.floor(cx - bank)), i1 = Math.min(t.size, Math.ceil(cx + bank));
    const j0 = Math.max(0, Math.floor(cz - bank)), j1 = Math.min(t.size, Math.ceil(cz + bank));
    let changed = false;
    for (let y = j0; y <= j1; y++) for (let x = i0; x <= i1; x++) {
      const d = Math.max(Math.abs(x - cx), Math.abs(y - cz));
      const k = y * S + x, h = t.heights[k];
      let n = h;
      if (d <= half + 1e-6) n = Math.min(h, depth);
      else if (d <= bank) n = Math.min(h, h + (W + 0.2 - h) * 0.5); // yatık kıyı: suya doğru iner
      if (Math.abs(n - h) > 1e-4 && !this.guard?.lockCorner(x, y)) { t.heights[k] = n; changed = true; this.changedCorners++; }
    }
    if (!changed) return { terrain: false, trees: false };
    return { terrain: true, trees: this.retile(i0 - 1, j0 - 1, i1, j1) };
  }

  /**
   * Rampa: a karesinden b karesine düz bir eğim (a ve b'nin yüksekliği arasında doğrusal).
   * Çizginin çevresinde r yarıçapında; kenarlara doğru yumuşak geçiş.
   */
  ramp(a: { i: number; j: number }, b: { i: number; j: number }, r: number): PaintResult {
    const t = this.t, S = t.size + 1;
    this.changedCorners = this.plantedTiles = 0;
    const center = (p: { i: number; j: number }) => (cornerHeight(t, p.i, p.j) + cornerHeight(t, p.i + 1, p.j) + cornerHeight(t, p.i, p.j + 1) + cornerHeight(t, p.i + 1, p.j + 1)) / 4;
    const ha = center(a), hb = center(b);
    const ax = a.i + 0.5, az = a.j + 0.5, bx = b.i + 0.5, bz = b.j + 0.5;
    const dx = bx - ax, dz = bz - az, len2 = dx * dx + dz * dz;
    const i0 = Math.max(0, Math.floor(Math.min(ax, bx) - r)), i1 = Math.min(t.size, Math.ceil(Math.max(ax, bx) + r));
    const j0 = Math.max(0, Math.floor(Math.min(az, bz) - r)), j1 = Math.min(t.size, Math.ceil(Math.max(az, bz) + r));
    let changed = false;
    for (let y = j0; y <= j1; y++) for (let x = i0; x <= i1; x++) {
      const u = len2 > 0 ? clamp(((x - ax) * dx + (y - az) * dz) / len2, 0, 1) : 0;
      const d = Math.hypot(x - (ax + dx * u), y - (az + dz * u)) / r;
      if (d >= 1) continue;
      const w = d < 0.55 ? 1 : 1 - smoothstep(0.55, 1, d);
      const k = y * S + x, h = t.heights[k];
      const n = clamp(h + (ha + (hb - ha) * u - h) * w, ATOLYE.enAlcak, ATOLYE.enYuksek);
      if (Math.abs(n - h) > 1e-4 && !this.guard?.lockCorner(x, y)) { t.heights[k] = n; changed = true; this.changedCorners++; }
    }
    if (!changed) return { terrain: false, trees: false };
    return { terrain: true, trees: this.retile(i0 - 1, j0 - 1, i1, j1) };
  }

  /** Dikdörtgendeki karelerin türünü yeniden hesapla. Ağaç listesi değiştiyse true. */
  retile(i0: number, j0: number, i1: number, j1: number): boolean {
    const t = this.t, N = t.size;
    const gone = new Set<number>();
    for (let j = Math.max(0, j0); j <= Math.min(N - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(N - 1, i1); i++) {
      const k = j * N + i;
      const before = t.tiles[k];
      const after = classifyTile(t, i, j, before === Tile.Forest);
      t.tiles[k] = after;
      // Suya, kuma, kayaya ve kara ağaç dikilmez
      if (after === Tile.Water || after === Tile.Sand || after === Tile.Rock || after === Tile.Snow) gone.add(k);
    }
    if (!gone.size) return false;
    const n = t.trees.length;
    t.trees = t.trees.filter((tr) => !gone.has(Math.floor(tr.z) * N + Math.floor(tr.x)));
    return t.trees.length !== n;
  }

  private paintTrees(brush: 'orman' | 'temizle', cx: number, cz: number, r: number): boolean {
    const t = this.t, N = t.size;
    const hit = new Set<number>();
    for (let j = Math.max(0, Math.floor(cz - r)); j < Math.min(N, Math.ceil(cz + r)); j++)
      for (let i = Math.max(0, Math.floor(cx - r)); i < Math.min(N, Math.ceil(cx + r)); i++)
        if (Math.hypot(i + 0.5 - cx, j + 0.5 - cz) < r) hit.add(j * N + i);
    let changed = false;
    if (brush === 'temizle') {
      const n = t.trees.length;
      t.trees = t.trees.filter((tr) => !hit.has(Math.floor(tr.z) * N + Math.floor(tr.x)));
      for (const k of [...hit]) if (this.guard && !this.guard.treeOk(k % N, Math.floor(k / N))) hit.delete(k);
      for (const k of hit) if (t.tiles[k] === Tile.Forest) { t.tiles[k] = Tile.Grass; changed = true; }
      return changed || t.trees.length !== n;
    }
    for (const k of hit) {
      if (t.tiles[k] !== Tile.Grass) continue; // yalnızca çayıra orman
      const i = k % N, j = Math.floor(k / N);
      if (this.guard && !this.guard.treeOk(i, j)) continue;
      t.tiles[k] = Tile.Forest;
      this.plantedTiles++;
      const high = (cornerHeight(t, i, j) + cornerHeight(t, i + 1, j + 1)) / 2 > 2.0;
      for (let m = this.rng.int(2, 3); m > 0; m--) {
        t.trees.push({
          x: i + this.rng.range(0.15, 0.85), z: j + this.rng.range(0.15, 0.85),
          kind: high || this.rng.chance(0.3) ? TreeKind.Conifer : TreeKind.Round,
          scale: this.rng.range(0.8, 1.25), rot: this.rng.range(0, Math.PI * 2),
        });
      }
      changed = true;
    }
    return changed;
  }
}
