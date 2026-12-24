import { BORU, suYapisiMi } from '../data/boru';
import type { Building, World } from './world';

export interface BoruAgi {
  /** Su yapıları (boş: şehirde su yapısı yok, ağ da yok). */
  kaynaklar: Building[];
  /** Ağdaki kareler, kaynağa yakından uzağa. */
  sira: number[];
  /** Karenin suyu aldığı kare (kendisi: kaynağın çıkışı); −1: boru yok. */
  ata: Int32Array;
  /** Karenin suyu hangi kaynaktan (kaynaklar dizini); −1: boru yok. */
  kaynak: Int16Array;
  /** Kareden sonra su alan bina sayısı (kalınlık). */
  yuk: Float32Array;
  /** Atasına komşu olmayan kareler: yolu kopuk mahalleye giden kesik çizgili hat. */
  atlama: Set<number>;
  /** Bina → borunun ayrıldığı kare; `kopuk`: yola uzak, kesik çizgili hat. */
  uc: Map<Building, { k: number; kopuk: boolean }>;
}

const orta = (b: Building): [number, number] => [b.i + (b.w ?? 1) / 2, b.j + (b.d ?? b.w ?? 1) / 2];

/** Saf: borular yolların (ve patikaların) altından en yakın su yapısına bağlanır. World sürümlere göre önbelleğe alır. */
export function boruHesap(w: World): BoruAgi {
  const N = w.size, ag: BoruAgi = { kaynaklar: [], sira: [], ata: new Int32Array(N * N).fill(-1), kaynak: new Int16Array(N * N).fill(-1), yuk: new Float32Array(N * N), atlama: new Set(), uc: new Map() };
  const { ata, kaynak, sira } = ag;
  const yol = (k: number) => w.roads[k] !== 0 || w.paths[k] !== 0;
  /** Binanın çevresindeki en yakın yol kareleri (önce bitişik halka). */
  const yakin = (b: Building): number[] => {
    const W = b.w ?? 1, D = b.d ?? W;
    for (let r = 1; r <= BORU.uzak; r++) {
      const l: number[] = [];
      for (let j = Math.max(0, b.j - r); j < Math.min(N, b.j + D + r); j++) for (let i = Math.max(0, b.i - r); i < Math.min(N, b.i + W + r); i++) if (yol(j * N + i)) l.push(j * N + i);
      if (l.length) return l;
    }
    return [];
  };
  const binalar: Building[] = [];
  for (const b of w.buildings.values()) if (suYapisiMi(b.service)) ag.kaynaklar.push(b); else binalar.push(b);
  if (!ag.kaynaklar.length) return ag;
  const koy = (k: number, a: number, n: number) => { ata[k] = a; kaynak[k] = n; sira.push(k); };
  let h = 0;
  const yay = () => {
    for (; h < sira.length; h++) {
      const k = sira[h], i = k % N;
      for (const m of [i > 0 ? k - 1 : -1, i < N - 1 ? k + 1 : -1, k - N, k + N]) if (m >= 0 && m < N * N && ata[m] < 0 && yol(m)) koy(m, k, kaynak[k]);
    }
  };
  ag.kaynaklar.forEach((s, n) => { const k = yakin(s).find((x) => ata[x] < 0); if (k !== undefined) koy(k, k, n); });
  if (!sira.length) { const [x, z] = orta(ag.kaynaklar[0]); const k = Math.floor(z) * N + Math.floor(x); koy(k, k, 0); } // hiçbir su yapısı yola yakın değil
  yay();
  const enYakin = (x: number, z: number): number => {
    let iyi = sira[0], d = Infinity;
    for (const k of sira) { const m = Math.hypot((k % N) + 0.5 - x, Math.floor(k / N) + 0.5 - z); if (m < d) { d = m; iyi = k; } }
    return iyi;
  };
  for (const b of binalar) {
    const l = yakin(b);
    let k = l.find((x) => ata[x] >= 0);
    if (k === undefined && l.length) {
      // Yolu şehirden kopuk mahalle: en yakın borudan tek hat, sonra kendi yolları
      k = l[0];
      const a = enYakin((k % N) + 0.5, Math.floor(k / N) + 0.5);
      koy(k, a, kaynak[a]); ag.atlama.add(k);
      yay();
    }
    if (k !== undefined) ag.uc.set(b, { k, kopuk: false });
    else ag.uc.set(b, { k: enYakin(...orta(b)), kopuk: true });
  }
  for (const { k } of ag.uc.values()) ag.yuk[k]++;
  for (let n = sira.length - 1; n >= 0; n--) { const k = sira[n]; if (ata[k] !== k) ag.yuk[ata[k]] += ag.yuk[k]; }
  return ag;
}

/** Damlanın yolu: su yapısından binaya nokta dizisi (kare ortaları). Bina ağda değilse null. */
export function damlaYolu(w: World, ag: BoruAgi, b: Building): { kaynak: Building; yol: [number, number][] } | null {
  const u = ag.uc.get(b);
  if (!u) return null;
  const yol: [number, number][] = [orta(b)];
  let k = u.k;
  for (;;) {
    yol.push([(k % w.size) + 0.5, Math.floor(k / w.size) + 0.5]);
    if (ag.ata[k] === k) break;
    k = ag.ata[k];
  }
  const s = ag.kaynaklar[ag.kaynak[k]];
  yol.push(orta(s));
  return { kaynak: s, yol: yol.reverse() };
}

/**
 * Kaçağın yeri: binaya gelen borunun son karelerinden biri (`uygun`: su birikintisinin göründüğü düz sokak).
 * `sec` olay kimliğidir: rastgelelik akışına dokunmaz. Uygun kare yoksa −1 (olay eskisi gibi binada kalır).
 */
export function kacakYeri(ag: BoruAgi, b: Building, sec: number, uygun: (k: number) => boolean): number {
  const u = ag.uc.get(b);
  if (!u || u.kopuk) return -1;
  const l: number[] = [];
  for (let k = u.k, n = 0; n < BORU.kacakUzak; n++) {
    if (uygun(k)) l.push(k);
    if (ag.ata[k] === k || ag.atlama.has(k)) break;
    k = ag.ata[k];
  }
  return l.length ? l[(Math.imul(sec, 0x9e3779b1) >>> 8) % l.length] : -1;
}

export const yolBoyu = (yol: [number, number][]): number => yol.reduce((s, p, n) => (n ? s + Math.hypot(p[0] - yol[n - 1][0], p[1] - yol[n - 1][1]) : 0), 0);
/** Damlanın yolculuk süresi (saniye). */
export const damlaSuresi = (yol: [number, number][]): number => Math.min(BORU.enCok, Math.max(BORU.enAz, yolBoyu(yol) / BORU.hiz));
/** Yolun `t` (0-1) oranındaki noktası. */
export function yolNokta(yol: [number, number][], t: number): [number, number] {
  let kalan = yolBoyu(yol) * Math.min(1, Math.max(0, t));
  for (let n = 1; n < yol.length; n++) {
    const [a, b] = [yol[n - 1], yol[n]], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (kalan <= d && d > 0) return [a[0] + ((b[0] - a[0]) * kalan) / d, a[1] + ((b[1] - a[1]) * kalan) / d];
    kalan -= d;
  }
  return yol[yol.length - 1];
}
