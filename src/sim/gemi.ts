import { HARITALAR, type MapType } from '../data/haritalar';
import { GEMI } from '../data/gemi';
import { Tile, tileAt, type Terrain } from './terrain';

/**
 * Ticaret gemileri (Not 74): saf yardımcılar (gemi yolu, liman suyu) ve gemi trafiği.
 * Kare numarası k = j * N + i. Görüntü yalnızca `GemiTrafik.gemiler`i okur.
 */

/** Geniş su: kare ve R (`GEMI.genislik`) yarıçapındaki her kare su (harita dışı su sayılır). R = 0: her su karesi. */
export function genisSu(t: Terrain, N: number, dolu: (k: number) => boolean, R = GEMI.genislik): Uint8Array {
  const g = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let ok = !dolu(j * N + i);
    for (let y = j - R; ok && y <= j + R; y++) for (let x = i - R; ok && x <= i + R; x++)
      if (x >= 0 && y >= 0 && x < N && y < N && tileAt(t, x, y) !== Tile.Water) ok = false;
    if (ok) g[j * N + i] = 1;
  }
  return g;
}

/** Kenar karesi hangi kenarda: 0 kuzey (j=0), 1 güney, 2 batı (i=0), 3 doğu; köşe ilk eşleşen; içeride -1. */
function kenar(i: number, j: number, N: number): number {
  return j === 0 ? 0 : j === N - 1 ? 1 : i === 0 ? 2 : i === N - 1 ? 3 : -1;
}

/** İzinli karelerde (gec) en kısa yol: kaynaklardan hedef sınamasını geçen ilk kareye. Yoksa null. */
export function suYolu(N: number, gec: (k: number) => boolean, kaynak: number[], hedef: (k: number) => boolean): number[] | null {
  const from = new Int32Array(N * N).fill(-2), q: number[] = [];
  for (const k of kaynak) if (gec(k) && from[k] === -2) { from[k] = -1; q.push(k); }
  for (let h = 0; h < q.length; h++) {
    const k = q[h];
    if (hedef(k)) {
      const yol = [k];
      for (let p = from[k]; p >= 0; p = from[p]) yol.push(p);
      return yol.reverse();
    }
    const i = k % N, j = (k - i) / N;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = i + di, y = j + dj;
      if (x < 0 || y < 0 || x >= N || y >= N) continue;
      const n = y * N + x;
      if (from[n] === -2 && gec(n)) { from[n] = k; q.push(n); }
    }
  }
  return null;
}

/** Su parçaları: birbirine bağlı (izinli) su kümelerinin numarası; izinsiz kare -1. */
function parcalar(gec: Uint8Array, N: number): Int32Array {
  const parca = new Int32Array(N * N).fill(-1);
  for (let s = 0, p = 0; s < N * N; s++) {
    if (!gec[s] || parca[s] >= 0) continue;
    const q = [s]; parca[s] = p;
    for (let h = 0; h < q.length; h++) {
      const k = q[h], i = k % N, j = (k - i) / N;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = i + di, y = j + dj, n = y * N + x;
        if (x >= 0 && y >= 0 && x < N && y < N && gec[n] && parca[n] < 0) { parca[n] = p; q.push(n); }
      }
    }
    p++;
  }
  return parca;
}

/** a kenarından b kenarına, yalnızca `gec` karelerinden en kısa yol (yoksa null). */
function kenardanKenara(gec: Uint8Array, N: number, a: number, b: number): number[] | null {
  const parca = parcalar(gec, N), enIyi = new Map<number, number>();
  // Kaynak: her su parçasından kenarın ortasına en yakın kare (hepsinden başlarsa gemi harita kenarına sürtünür)
  const orta = (k: number) => Math.abs((a < 2 ? k % N : Math.floor(k / N)) - (N - 1) / 2);
  for (let k = 0; k < N * N; k++) {
    if (!gec[k] || kenar(k % N, Math.floor(k / N), N) !== a) continue;
    const e = enIyi.get(parca[k]);
    if (e === undefined || orta(k) < orta(e)) enIyi.set(parca[k], k);
  }
  if (!enIyi.size) return null;
  return suYolu(N, (k) => gec[k] === 1, [...enIyi.values()], (k) => kenar(k % N, Math.floor(k / N), N) === b);
}

/**
 * Gemi yolu: suyun bir kenarından başka bir kenarına. Sıra: karşılıklı kenarlar (kuzey-güney, batı-doğu), olmazsa
 * komşu kenarlar; her birinde önce geniş su (`genisler[0]`), olmazsa dar su. `GEMI.enKisa`dan kısa yol sayılmaz;
 * aynı aşamada birden çoksa en uzunu (gemi çok görünsün). Yoksa null.
 */
export function gemiYolu(genisler: Uint8Array | Uint8Array[], N: number): number[] | null {
  const liste = Array.isArray(genisler) ? genisler : [genisler];
  for (const ciftler of [[[0, 1], [2, 3]], [[0, 2], [0, 3], [1, 2], [1, 3]]]) for (const g of liste) {
    let en: number[] | null = null;
    for (const [a, b] of ciftler) {
      const yol = kenardanKenara(g, N, a, b);
      if (yol && yol.length >= GEMI.enKisa && (!en || yol.length > en.length)) en = yol;
    }
    if (en) return en;
  }
  return null;
}

/**
 * Körfez yolu (SORULAR 317): deniz yalnızca bir kenara açılıyorsa gemi oradan girer, geniş suyun en iç noktasında döner,
 * gelişinin yanından geçerek aynı kenardan çıkar. Kenarlar arası yol varsa kullanılmaz. Yoksa null.
 */
export function korfezYolu(genis: Uint8Array, N: number): number[] | null {
  const parca = parcalar(genis, N), kiyi = new Map<number, number[]>();
  for (let k = 0; k < N * N; k++) { const e = kenar(k % N, Math.floor(k / N), N); if (genis[k] && e >= 0) { const id = parca[k] * 4 + e; kiyi.set(id, [...(kiyi.get(id) ?? []), k]); } }
  const L = [...kiyi.values()].sort((a, b) => b.length - a.length)[0];
  if (!L) return null;
  const gec = (k: number) => genis[k] === 1, u = new Int32Array(N * N).fill(-1), q = [...L];
  for (const k of L) u[k] = 0;
  for (let h = 0; h < q.length; h++) { const k = q[h], i = k % N; for (const n of [i ? k - 1 : -1, i < N - 1 ? k + 1 : -1, k - N, k + N]) if (n >= 0 && n < N * N && gec(n) && u[n] < 0) { u[n] = u[k] + 1; q.push(n); } }
  const ic = q[q.length - 1], giris = L[Math.floor(L.length / 3)], cikis = L[Math.floor((L.length * 2) / 3)];
  const git = suYolu(N, gec, [giris], (k) => k === ic);
  if (!git || git.length < GEMI.enKisa) return null;
  // Dönüş gelişin üstünden geçmesin; dar yerde mecbursa geçer
  const uzak = (a: number, b: number) => Math.max(Math.abs((a % N) - (b % N)), Math.abs(Math.floor(a / N) - Math.floor(b / N)));
  for (const ara of [2, 1, 0]) {
    const yakin = new Uint8Array(N * N);
    if (ara) for (const k of git) if (uzak(k, ic) > ara) for (let y = 1 - ara; y < ara; y++) for (let x = 1 - ara; x < ara; x++) { const i = (k % N) + x, j = Math.floor(k / N) + y; if (i >= 0 && j >= 0 && i < N && j < N) yakin[j * N + i] = 1; }
    const don = suYolu(N, (k) => gec(k) && !yakin[k], [ic], (k) => k === cikis);
    if (don) return [...git, ...don.slice(1)];
  }
  return null;
}

/** Gemi yolunun bağlı olduğu su (gemi yolundan bütün su karelerine yayılır; limanın yanında bu su olmalı). */
export function yolSuyu(t: Terrain, N: number, yol: number[], dolu: (k: number) => boolean): Uint8Array {
  const s = new Uint8Array(N * N), q = [...yol];
  for (const k of yol) s[k] = 1;
  for (let h = 0; h < q.length; h++) {
    const k = q[h], i = k % N, j = (k - i) / N;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = i + di, y = j + dj;
      if (x < 0 || y < 0 || x >= N || y >= N) continue;
      const n = y * N + x;
      if (!s[n] && tileAt(t, x, y) === Tile.Water && !dolu(n)) { s[n] = 1; q.push(n); }
    }
  }
  return s;
}

/** Bir gemi: kare yolu boyunca ilerler (d: kare cinsinden yol), limanda bekler. */
export interface Gemi {
  yol: number[];
  d: number;
  /** Limanın yol üstündeki sırası (yoksa -1) ve kalan bekleme (saat). */
  liman: number;
  bekle: number;
  ugradi: boolean;
  /** Görüntü için kimlik (tohumlu renk). */
  no: number;
}

/** Gemi trafiğinin dünyadan istediği (World bunu sağlar; test için küçük sahte de olur). */
export interface GemiDunya {
  readonly terrain: Terrain;
  readonly size: number;
  readonly version: { terrain: number; buildings: number; decor?: number };
  readonly buildings: Map<number, { service?: string; i: number; j: number; w?: number }>;
  buildingAt(i: number, j: number): unknown;
  /** Kıyıya bağlı tekne (gemi yolu bu kareden geçmez). */
  tekneVar?(k: number): boolean;
  readonly map?: MapType;
  gemiGelir(para: number, liman: boolean): void;
}

/**
 * Gemi trafiği (Not 74): gemi yolunu arazi ya da binalar değişince yeniden bulur; `GEMI.aralikSaat`te bir
 * gemi çıkarır (sıra ile iki yönden). Liman varsa gemi limanın önüne uğrar, bekler, sonra yoluna devam eder.
 * Yolun sonuna varınca para bırakır (`gemiGelir`). Kayda girmez: yüklenince gemiler baştan başlar.
 */
export class GemiTrafik {
  gemiler: Gemi[] = [];
  /** Kenardan kenara geniş su yolu (yoksa null) ve ona bağlı su. */
  yol: number[] | null = null;
  su: Uint8Array | null = null;
  /** Limana uğrayan gemiden sonra dükkânlara mal gelen kalan saat. */
  malSaat = 0;
  private key = '';
  private sonraki = GEMI.aralikSaat;
  private no = 0;

  /** Gemi yolu ve liman suyu güncel mi; değilse yeniden bul. */
  guncelle(w: GemiDunya): void {
    const key = `${w.version.terrain}:${w.version.buildings}:${w.tekneVar ? w.version.decor : 0}:${w.size}`;
    if (key === this.key) return;
    this.key = key;
    const N = w.size, dolu = (k: number) => !!w.buildingAt(k % N, Math.floor(k / N)) || !!w.tekneVar?.(k);
    // Önce geniş sudan (gemi kıyıya sürtünmesin); bulunmazsa dar sudan (Boğaz bazı yerde dar)
    this.yol = w.map && HARITALAR[w.map].denizsiz ? null : gemiYolu([genisSu(w.terrain, N, dolu), genisSu(w.terrain, N, dolu, 0)], N);
    if (!this.yol && w.map && HARITALAR[w.map].korfez) this.yol = korfezYolu(genisSu(w.terrain, N, dolu), N);
    this.su = this.yol ? yolSuyu(w.terrain, N, this.yol, dolu) : null;
    // Yol değişti: yolu artık olmayan gemiler kaldırılır (yeni gemi az sonra gelir)
    this.gemiler = this.gemiler.filter((g) => g.yol.every((k) => !dolu(k) && tileAt(w.terrain, k % N, Math.floor(k / N)) === Tile.Water));
  }

  /** Limanın önündeki su karesi (gemi yoluna bağlı); yoksa -1. */
  limanSuyu(w: GemiDunya, b: { i: number; j: number; w?: number }): number {
    if (!this.su) return -1;
    // Limanın çevresinde (3 kare) gemi yoluna bağlı su; en açıktaki (5×5 çevresi en çok su: gemi kumsala oturmasın),
    // eşitse limana en yakın olan
    const N = w.size, n = b.w ?? 1, su = this.su, R = 3;
    let en = -1, enPuan = -Infinity;
    for (let j = b.j - R; j < b.j + n + R; j++) for (let i = b.i - R; i < b.i + n + R; i++) {
      if (i < 0 || j < 0 || i >= N || j >= N || !su[j * N + i]) continue;
      let acik = 0;
      for (let y = j - 2; y <= j + 2; y++) for (let x = i - 2; x <= i + 2; x++) if (x < 0 || y < 0 || x >= N || y >= N || su[y * N + x]) acik++;
      const uzak = Math.max(b.i - i, i - (b.i + n - 1), b.j - j, j - (b.j + n - 1), 0);
      const puan = Math.min(acik, 20) * 10 - uzak;
      if (puan > enPuan) { enPuan = puan; en = j * N + i; }
    }
    // Limanın hemen yanında yol suyu yoksa (yalnızca 2 kare ötede) liman kurulmaz
    if (en >= 0) { let bitisik = false; for (let j = b.j - 1; j <= b.j + n && !bitisik; j++) for (let i = b.i - 1; i <= b.i + n; i++) if (i >= 0 && j >= 0 && i < N && j < N && su[j * N + i]) { bitisik = true; break; } if (!bitisik) return -1; }
    return en;
  }

  /** Limanlar (gemi yoluna bağlı olanlar) ve önlerindeki su. */
  limanlar(w: GemiDunya): number[] {
    const out: number[] = [];
    for (const b of w.buildings.values()) if (b.service === 'liman') { const s = this.limanSuyu(w, b); if (s >= 0) out.push(s); }
    return out;
  }

  /** Bir oyun saati: gemi çıkar, mal süresi azalır. */
  saat(w: GemiDunya): void {
    this.guncelle(w);
    if (this.malSaat > 0) this.malSaat--;
    if (--this.sonraki > 0) return;
    this.sonraki = GEMI.aralikSaat;
    if (!this.yol || this.gemiler.length >= GEMI.azami) return;
    const N = w.size, no = this.no++;
    const [bas, son] = no % 2 ? [this.yol[this.yol.length - 1], this.yol[0]] : [this.yol[0], this.yol[this.yol.length - 1]];
    const limanlar = this.limanlar(w);
    let yol = no % 2 ? [...this.yol].reverse() : this.yol, liman = -1;
    if (limanlar.length && this.su) {
      const su = this.su, gec = (k: number) => su[k] === 1, hedef = limanlar[no % limanlar.length];
      const git = suYolu(N, gec, [bas], (k) => k === hedef), don = suYolu(N, gec, [hedef], (k) => k === son);
      if (git && don) { yol = [...git, ...don.slice(1)]; liman = git.length - 1; }
    }
    this.gemiler.push({ yol, d: 0, liman, bekle: GEMI.bekle, ugradi: false, no });
  }

  /** Bir tik: gemiler ilerler (dt oyun saati). Limanda bekler; yolun sonunda para bırakıp kaybolur. */
  adim(w: GemiDunya, dt: number): void {
    for (const g of this.gemiler) {
      if (g.liman >= 0 && !g.ugradi && g.d >= g.liman) {
        g.d = g.liman;
        g.bekle -= dt;
        if (g.bekle <= 0) { g.ugradi = true; this.malSaat = GEMI.malSaat; }
        continue;
      }
      g.d += GEMI.hiz * dt;
    }
    const kalan: Gemi[] = [];
    for (const g of this.gemiler) {
      if (g.d < g.yol.length - 1) { kalan.push(g); continue; }
      w.gemiGelir(g.ugradi ? GEMI.liman : GEMI.gecis, g.ugradi);
    }
    this.gemiler = kalan;
  }

  /** Günlük gelir tahmini (bütçe kartı): gemi sayısı × geçiş başına gelir. */
  gunluk(w: GemiDunya): number {
    this.guncelle(w);
    if (!this.yol) return 0;
    return (24 / GEMI.aralikSaat) * (this.limanlar(w).length ? GEMI.liman : GEMI.gecis);
  }
}
