import { GOL } from '../data/baraj';
import { Tile, type Terrain } from './terrain';

/** Kurulmuş baraj gölü: duvarın baktığı yan, göl yüzü (L), göl kareleri, duvarın uç kareleri; yıkınca geri dönecek köşe ve dereler. */
export interface BarajGol {
  y: number;
  L: number;
  g: number[];
  uc: number[];
  /** [köşe, eski yükseklik, yeni yükseklik] */
  c: [number, number, number][];
  /** [kare, eski dere, yeni dere] */
  s: [number, number, number][];
}

/** Göl yerinin bilmesi gerekenler: kare boş mu, köşe kilitli mi, dere geçer mi. */
export interface GolYeri {
  terrain: Terrain;
  bos(k: number): boolean;
  kilit(x: number, y: number): boolean;
  dereOk(k: number): boolean;
}

const YON = [[0, 1], [1, 0], [0, -1], [-1, 0]] as const;

/** (i, j): 3×3 barajın sol-üst karesi. Dört yönden en geniş (eşitse en yüksek) gölü veren seçilir; yoksa null. */
export function golPlani(w: GolYeri, i: number, j: number): BarajGol | null {
  let en: BarajGol | null = null;
  for (let y = 0; y < 4; y++) {
    if (en && en.g.length >= GOL.boylar[0]) { const p = yonPlani(w, i, j, y, GOL.boylar.slice(0, 1)); if (p && p.L > en.L) en = p; continue; }
    const p = yonPlani(w, i, j, y, GOL.boylar);
    if (p && (!en || p.g.length > en.g.length || (p.g.length === en.g.length && p.L > en.L))) en = p;
  }
  return en;
}

function yonPlani(w: GolYeri, i: number, j: number, y: number, boylar: number[]): BarajGol | null {
  const t = w.terrain, N = t.size, C = N + 1, H = t.heights, [di, dj] = YON[y], tx = dj ? 1 : 0, ty = di ? 1 : 0;
  // u: duvar sırasından suya doğru, v: duvar boyunca (−1..1 barajın kendisi)
  const kare = (u: number, v: number): number => {
    const a = i + 1 + di * (u - 1) + tx * v, b = j + 1 + dj * (u - 1) + ty * v;
    return a > 0 && b > 0 && a < N - 1 && b < N - 1 ? b * N + a : -1;
  };
  const kose = (k: number): number[] => { const x = k % N, a = ((k - x) / N) * C + x; return [a, a + 1, a + C, a + C + 1]; };
  const ort = (k: number): number => kose(k).reduce((s, a) => s + H[a], 0) / 4;
  // Önünde su: orta sırada en çok GOL.dere kare ötede; arası dere olabilmeli
  let akar = 0;
  for (let u = 3; u < 3 + GOL.dere + 1 && !akar; u++) {
    const k = kare(u, 0);
    if (k < 0) return null;
    if (t.tiles[k] === Tile.Water || t.streams[k]) akar = u; else if (!w.dereOk(k)) return null;
  }
  if (!akar) return null;
  const oy = t.tiles[kare(akar, 0)] === Tile.Water ? t.waterLevel : ort(kare(akar, 0));
  const govde = new Set<number>(), kuru = (k: number) => w.bos(k) && t.tiles[k] !== Tile.Water && t.tiles[k] !== Tile.Snow && !t.gol?.[k];
  for (let u = 0; u < 3; u++) for (let v = -1; v <= 1; v++) { const k = kare(u, v); if (k < 0) return null; govde.add(k); }
  const uc = [kare(0, -2), kare(0, 2)];
  if (uc.some((k) => k < 0 || !kuru(k))) return null;
  const cevre = (k: number): number[] => [k - N - 1, k - N, k - N + 1, k - 1, k + 1, k + N - 1, k + N, k + N + 1];
  const yer = (k: number): boolean => {
    const x = k % N, z = (k - x) / N;
    return x > 1 && z > 1 && x < N - 2 && z < N - 2 && kuru(k) && !cevre(k).some((m) => !govde.has(m) && (t.tiles[m] === Tile.Water || !!t.gol?.[m]));
  };
  const orta = kare(1, 0), ox = orta % N, oz = (orta - ox) / N, taban = ort(kare(0, 0));
  for (const hedef of boylar) {
    const g = new Set<number>(), sinir = new Set<number>([-1, 0, 1].map((v) => kare(-1, v))), red = new Set<number>();
    if (sinir.has(-1)) return null;
    while (g.size < hedef) {
      let en = -1, puan = Infinity;
      for (const k of sinir) {
        if (red.has(k)) continue;
        const x = (k % N) - ox, z = Math.floor(k / N) - oz, u = x * di + z * dj, v = x * tx + z * ty; // u ≤ −2: duvarın arkası
        if (u > -2 || !yer(k)) { red.add(k); continue; }
        const p = Math.hypot(v, -u - 3.8) + 0.9 * Math.max(0, ort(k) - taban);
        if (p < puan) { puan = p; en = k; }
      }
      if (en < 0) break;
      sinir.delete(en); g.add(en);
      for (const m of [en + 1, en - 1, en + N, en - N]) if (!g.has(m) && !govde.has(m)) sinir.add(m);
    }
    // Tek kare çıkıntılar göle girmez (kıyı yuvarlak dursun); duvara dayanan üç kare gölün kendisi olmalı
    for (let n = 0, sil = true; sil && n < 4; n++) {
      sil = false;
      for (const k of [...g]) if ([k + 1, k - 1, k + N, k - N].filter((m) => g.has(m) || govde.has(m)).length < 2) { g.delete(k); sil = true; }
    }
    if (g.size < hedef * 0.8 || [-1, 0, 1].some((v) => !g.has(kare(-1, v)))) continue;
    const p = sekil(w, y, [...g], uc, govde, kose, ort, oy, (u) => [-1, 0, 1].map((v) => kare(u, v)));
    if (p) { for (let u = akar - 1; u > 0; u--) { const k = kare(u, 0); if (!t.streams[k]) p.s.push([k, 0, 1]); } return p; }
  }
  return null;
}

/** Göl yüzünü ve değişecek köşeleri bul; kilitli köşe ya da çok derin kazı varsa null. */
function sekil(w: GolYeri, y: number, g: number[], uc: number[], govde: Set<number>, kose: (k: number) => number[], ort: (k: number) => number, oy: number, sira: (u: number) => number[]): BarajGol | null {
  const t = w.terrain, N = t.size, C = N + 1, H = t.heights, W = t.waterLevel;
  const su = new Set(g), say = new Map<number, number>(), kiyi = new Set<number>();
  for (const k of g) {
    for (const c of kose(k)) say.set(c, (say.get(c) ?? 0) + 1);
    for (const m of [k - N - 1, k - N, k - N + 1, k - 1, k + 1, k + N - 1, k + N, k + N + 1]) if (!su.has(m) && !govde.has(m)) kiyi.add(m);
  }
  const L = Math.min(...[...kiyi].map(ort)) + GOL.set - 0.08;
  if (L < Math.max(oy, W) + GOL.fark || Math.max(...g.map(ort)) - (L - 0.45) > GOL.oyuk) return null;
  const yeni = new Map<number, number>(), kilitli = (c: number) => w.kilit(c % C, Math.floor(c / C));
  const duvar = new Set(sira(0).flatMap(kose)); // duvar sırasının köşeleri
  const on = new Set([...sira(1), ...sira(2)].flatMap(kose));
  const dip = Math.max(L - GOL.derin, W + 0.06), kenar = L + GOL.kiyi;
  const yuksek = (c: number): boolean => { if (H[c] >= kenar) return true; if (kilitli(c)) return false; yeni.set(c, kenar); return true; };
  for (const [c, n] of say) {
    if (n === 4) yeni.set(c, dip);
    else if (duvar.has(c)) { if (kilitli(c)) return null; yeni.set(c, L - 0.3); }
    else if (!yuksek(c)) return null;
    else if (H[c] > L + 0.35 && !kilitli(c)) yeni.set(c, L + 0.35); // dik kıyı biraz yatar
  }
  // Duvarın uçları toprağa girer
  for (const k of uc) for (const c of kose(k)) if (!duvar.has(c) && !say.has(c) && !yuksek(c)) return null;
  // Duvarın önü düzlük: kilitli köşe varsa (yol) onun yüksekliğinde
  const kil = [...on].filter(kilitli).map((c) => H[c]), kara = [...on].map((c) => Math.max(H[c], W)), tavan = L - GOL.onAlcak;
  if (kil.length && Math.max(...kil) - Math.min(...kil) > 0.05) return null;
  const F = kil.length ? kil[0] : Math.max(W + 0.1, Math.min(L - 0.5, kara.reduce((a, b) => a + b, 0) / kara.length));
  if (F > tavan || F < W + 0.08) return null;
  for (const c of on) if (!kilitli(c)) { if (Math.abs(H[c] - F) > 1.2) return null; yeni.set(c, F); }
  const c: BarajGol['c'] = [];
  for (const [k, h] of yeni) if (Math.abs(H[k] - h) > 1e-4) c.push([k, H[k], h]);
  const s: BarajGol['s'] = [];
  for (const k of [...g, ...uc, ...govde]) if (t.streams[k]) s.push([k, t.streams[k], 0]);
  return { y, L, g, uc, c, s };
}

/** Araziye uygula: köşeler, dereler ve göl işareti (kare türleri ayrıca yenilenir). */
export function golKaz(t: Terrain, p: BarajGol): void {
  for (const [k, , h] of p.c) t.heights[k] = h;
  for (const [k, , d] of p.s) t.streams[k] = d;
  golIsaretle(t, p, p.L);
}

/** Yıkınca arazi eski hâline döner; başka bir yapının tuttuğu köşe olduğu gibi kalır. */
export function golKapat(t: Terrain, p: BarajGol, tutulan: (x: number, y: number) => boolean): void {
  const C = t.size + 1;
  golIsaretle(t, p, 0);
  for (const [k, eski] of p.c) if (!tutulan(k % C, Math.floor(k / C))) t.heights[k] = eski;
  for (const [k, eski, yeni] of p.s) if (t.streams[k] === yeni) t.streams[k] = eski;
}

export function golIsaretle(t: Terrain, p: BarajGol, L: number): void {
  t.gol ??= new Float32Array(t.size * t.size);
  for (const k of p.g) t.gol[k] = L;
  if (!L && !t.gol.some((x) => x)) t.gol = undefined;
}

/** Gölü saran dikdörtgen (kare): [i0, j0, i1, j1], bir kare payla. */
export function golKutu(p: BarajGol, N: number): [number, number, number, number] {
  let i0 = N, j0 = N, i1 = 0, j1 = 0;
  const C = N + 1;
  for (const [c] of p.c) { const x = c % C, y = Math.floor(c / C); i0 = Math.min(i0, x); i1 = Math.max(i1, x); j0 = Math.min(j0, y); j1 = Math.max(j1, y); }
  for (const k of p.g) { const x = k % N, y = Math.floor(k / N); i0 = Math.min(i0, x); i1 = Math.max(i1, x); j0 = Math.min(j0, y); j1 = Math.max(j1, y); }
  return [i0 - 1, j0 - 1, i1 + 1, j1 + 1];
}
