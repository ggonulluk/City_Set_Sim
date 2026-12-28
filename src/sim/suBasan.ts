import { FIRTINA } from '../data/firtina';
import { hash2 } from './rng';
import { bilesenler } from './tekYon';
import { Tile } from './terrain';
import type { World } from './world';

/** Fırtınada su basan yol parçası; `no` en küçük karesi (yol değişmedikçe aynı kalır). */
export interface SuYeri { no: number; kareler: number[] }

/** Suya yakın ve alçak yol karesi (köprü, tünel, üst geçit ve rampa değil). */
export function alcakYol(w: World, k: number): boolean {
  const N = w.size, S = FIRTINA.su, t = w.terrain, i = k % N, j = Math.floor(k / N);
  if (!w.roads[k] || t.tiles[k] === Tile.Water || w.tunnels[k] || w.viaduct[k] || w.rampaOf(k) >= 0) return false;
  const a = j * (N + 1) + i, h = t.heights;
  if (Math.min(h[a], h[a + 1], h[a + N + 1], h[a + N + 2]) - t.waterLevel > S.yukseklik) return false;
  for (let y = Math.max(0, j - S.uzak); y <= Math.min(N - 1, j + S.uzak); y++)
    for (let x = Math.max(0, i - S.uzak); x <= Math.min(N - 1, i + S.uzak); x++)
      if (t.tiles[y * N + x] === Tile.Water || t.streams[y * N + x]) return true;
  return false;
}

/**
 * Şehrin su basabilecek yerleri: suya yakın alçak yolun, şehrin yolculuklarının en çok geçtiği `yer` düz parçası.
 * Kimsenin geçmediği yer (karar anlamsız) ve kapatılınca bir mahalleyi yalnız bırakan yer seçilmez.
 */
export function suYerleri(w: World): SuYeri[] {
  const N = w.size, S = FIRTINA.su, alcak = new Set<number>(), out: SuYeri[] = [];
  for (let k = 0; k < N * N; k++) if (alcakYol(w, k)) alcak.add(k);
  const kapi = [...w.buildings.values()].map((b) => w.roadAccess(b)).filter((k) => k >= 0);
  if (!alcak.size || kapi.length < 2) return out;
  // Yolların önemi: örnek yolculukların bugünkü yolları
  const gecen = new Map<number, Set<number>>();
  for (let n = 0; n < S.ornek; n++) {
    const sec = (q: number) => kapi[Math.floor(hash2(n, q, w.seed) * kapi.length)], a = sec(262), b = sec(263);
    if (a !== b) for (const k of w.traffic.yolBul(a, b) ?? []) if (alcak.has(k)) (gecen.get(k) ?? gecen.set(k, new Set()).get(k)!).add(n);
  }
  const gecer = (a: number, b: number) => w.stepOk(a, Math.abs(b - a) === N ? 0 : 1, b);
  const aday: { p: number[]; puan: number }[] = [];
  for (const k of alcak) for (const d of [1, N]) {
    const p = [k];
    for (let n = k + d; p.length < S.enCok && alcak.has(n) && (d === N || n % N) && (gecer(n - d, n) || gecer(n, n - d)); n += d) p.push(n);
    for (let L = S.enAz; L <= p.length; L++) {
      const q = p.slice(0, L), puan = new Set(q.flatMap((x) => [...(gecen.get(x) ?? [])])).size;
      if (puan >= S.enAzYol) aday.push({ p: q, puan });
    }
  }
  aday.sort((a, b) => b.puan - a.puan || b.p.length - a.p.length || a.p[0] - b.p[0]);
  let yollar = Uint8Array.from(w.roads), once = bilesenler(N, yollar, gecer), deneme = 0;
  for (const { p } of aday) {
    if (out.length >= S.yer || deneme >= S.deneme) break;
    const uzak = (a: number, b: number) => Math.max(Math.abs(a % N - b % N), Math.abs(Math.floor(a / N) - Math.floor(b / N)));
    if (out.some((y) => y.kareler.some((a) => uzak(a, p[0]) < S.ara || uzak(a, p[p.length - 1]) < S.ara))) continue;
    deneme++;
    const y = yollar.slice();
    for (const k of p) y[k] = 0;
    // Kapanınca, bugün birbirine gidip gelebilen herkes yine gidip gelebilmeli (önce seçilen de kapalıyken)
    const sonra = bilesenler(N, y, gecer), es = new Map<number, number>();
    if (!kapi.every((k) => !y[k] || (es.get(once[k]) ?? es.set(once[k], sonra[k]).get(once[k])) === sonra[k])) continue;
    yollar = y; once = sonra;
    out.push({ no: p[0], kareler: p });
  }
  return out;
}

/** Biten fırtınanın özeti (sonuç kartı). */
export interface FirtinaSonuc { bas: number; kar: boolean; vapur?: 'onceden' | 'kaptan'; yer: number; kapatilan: number; kalan: number; gider: number; bitis: number }
