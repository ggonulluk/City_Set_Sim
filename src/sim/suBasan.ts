import type { Eylem } from '../data/eylem';
import { FIRTINA, FIRTINA_METIN } from '../data/firtina';
import { hash2 } from './rng';
import { bilesenler } from './tekYon';
import { Tile } from './terrain';
import type { World } from './world';

/** Fırtınada su basan yol parçası; `no` en küçük karesi (yol değişmedikçe aynı kalır). */
export interface SuYeri { no: number; kareler: number[] }

export interface SuOnlem {
  depo: boolean; agac: boolean; set: boolean;
  /** 2 çok, 1 orta, 0 az (su basmaz). */
  risk: number;
  /** Kıyı seti eksik kıyı kareleri. */
  eksik: number[];
}
export const ONLEMLER = ['depo', 'agac', 'set'] as const;

/** Yerin önlemleri: hepsi şehirde görünen şeyler, ayrıca kayda yazılmaz. */
export function suOnlem(w: World, y: SuYeri): SuOnlem {
  const N = w.size, O = FIRTINA.onlem, yer = y.kareler.map((k) => [k % N, Math.floor(k / N)]);
  const yakin = (i: number, j: number, r: number) => yer.some(([a, b]) => Math.max(Math.abs(a - i), Math.abs(b - j)) <= r);
  const kiyi: number[] = [];
  for (let k = 0; k < N * N; k++) if (yakin(k % N, Math.floor(k / N), FIRTINA.su.uzak) && w.kiyiKaresi(k)) kiyi.push(k);
  const eksik = kiyi.filter((k) => !w.setler[k]);
  if (!O.acik) return { depo: false, agac: false, set: false, risk: 2, eksik };
  const agac = new Set<number>();
  for (const t of w.terrain.trees) if (yakin(Math.floor(t.x), Math.floor(t.z), O.agacUzak)) agac.add(Math.floor(t.z) * N + Math.floor(t.x));
  for (let k = 0; k < N * N; k++) if (w.decor[k] && yakin(k % N, Math.floor(k / N), O.agacUzak) && w.decorAt(k % N, Math.floor(k / N)) === 'susAgaci') agac.add(k);
  let depo = false;
  for (const b of w.buildings.values()) if (b.service === 'yagmurdeposu' && yakin(b.i, b.j, O.depoUzak) && w.serviceConnected(b)) depo = true;
  const o = { depo, agac: agac.size >= O.agac, set: kiyi.length > 0 && kiyi.length - eksik.length >= kiyi.length * O.set };
  return { ...o, risk: Math.max(0, 2 - ONLEMLER.filter((x) => o[x]).length), eksik };
}
export const ortaKare = (w: World, y: SuYeri): [number, number] => { const k = y.kareler[y.kareler.length >> 1]; return [k % w.size, Math.floor(k / w.size)]; };
/** Eksik önlem için Götür: önce kıyı seti (yeri parlar), o tamamsa depo. */
export function onlemEylem(w: World, y: SuYeri): Eylem {
  const o = w.suOnlem(y), yer = ortaKare(w, y);
  return !o.set && o.eksik.length ? { arac: 'sus', sus: 'kiyiSeti', yer, soz: FIRTINA_METIN.onlem.kur } : !o.depo ? { arac: 'hizmet', hizmet: 'yagmurdeposu', yer } : { arac: 'arazi', firca: 'orman', yer };
}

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
    if (a !== b) for (const k of w.traffic.yolBul(a, b, true) ?? []) if (alcak.has(k)) (gecen.get(k) ?? gecen.set(k, new Set()).get(k)!).add(n);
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
export interface FirtinaSonuc { bas: number; kar: boolean; /** Kum torbasının koruduğu yer. */ kum?: number; /** Rüzgâr gülleri: durdurulan, arızalanan, onarım. */ gul?: { bagli: number; ariza: number; onarim: number }; vapur?: 'onceden' | 'kaptan'; yer: number; /** Önlemlerin koruduğu yer. */ korunan: number; kapatilan: number; kalan: number; gider: number; bitis: number }
