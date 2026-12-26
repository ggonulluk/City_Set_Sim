import type { OgutTuru } from '../data/ogutler';
import { GUNDELIK } from '../data/araclar';
import { OTOBUS } from '../data/otobus';
import { RoadType, YOKUS, YURUME } from '../data/yollar';
import { OGUT_EYLEM, type Eylem } from '../data/eylem';
import { darYol } from './darYol';
import { kareEgimi } from './yokus';
import { asansorOlur, yayaUstOnerilir, yayaUstRed } from './yayaUst';
import { DIRS, type World } from './world';

export interface Ogut {
  tur: OgutTuru;
  /** Gösterilecek kare (yoksa genel öğüt). */
  i?: number;
  j?: number;
  /** Dar yolun tamamı: 📍 basılınca parlar (SORULAR 234). */
  kareler?: number[];
  /** Önem: büyük olan önce. */
  onem: number;
}

/** Öğüdün aracı; dolan yol zaten caddeyse bulvar açılır (cadde üstüne cadde bir şey değiştirmez). */
export function ogutEylem(o: Ogut, w: World): Eylem | undefined {
  const e = OGUT_EYLEM[o.tur];
  return o.tur === 'dar' && w.roads[w.idx(o.i!, o.j!)] === RoadType.Cadde ? { arac: 'yol', yol: RoadType.Bulvar } : e;
}

/** Bu doluluğun üstündeki yol karesi tıkalı sayılır. */
export const SIKISIK = 0.75;

/**
 * Trafik danışmanı: şehre bakar, sorunun nedenini bulur ve yerini gösterir.
 * Saf: yalnızca okur. En önemli birkaç öğüdü döndürür.
 */
export function trafficAdvice(w: World, max = 4): Ogut[] {
  const t = w.traffic, n = w.size;
  const out: Ogut[] = [];

  // 1) Tıkalı yerler: en dolu kareler, birbirinden uzak en fazla iki tane
  const hot: number[] = [];
  for (let k = 0; k < n * n; k++) if (w.roads[k] && t.load[k] > SIKISIK) hot.push(k);
  // Kuyruk kavşağın önünde birikir (SORULAR 152) ve bütün kareleri aynı doluluktadır: kavşağa bitişik kare öne geçer
  const yolVerYani = (k: number) => [[0, 0], ...DIRS].some(([di, dj]) => {
    const i = (k % n) + di, j = Math.floor(k / n) + dj;
    return w.inBounds(i, j) && t.isJunctionTile(j * n + i) && w.junctions[j * n + i] === 0;
  });
  const sira = new Map(hot.map((k) => [k, t.load[k] + (yolVerYani(k) ? 1 : 0)]));
  hot.sort((a, b) => sira.get(b)! - sira.get(a)!);
  const picked: number[] = [];
  for (const k of hot) {
    if (picked.length >= 2) break;
    const i = k % n, j = Math.floor(k / n);
    if (picked.some((p) => Math.abs((p % n) - i) + Math.abs(Math.floor(p / n) - j) < 8)) continue;
    picked.push(k);
    // Yakında (kendisi ya da komşusu) yol-ver kavşağı varsa sorun kavşakta
    let junction = -1;
    for (const [di, dj] of [[0, 0], ...DIRS]) {
      const ii = i + di, jj = j + dj;
      if (!w.inBounds(ii, jj)) continue;
      const kk = jj * n + ii;
      if (t.isJunctionTile(kk) && w.junctions[kk] === 0) { junction = kk; break; }
    }
    const onem = 3 + t.load[k];
    // Yakında yaya geçidi ya da yaya yeşili isteyen ışık varsa sorun yayalara yol vermek
    let zebra = -1, ust = -1;
    for (let dj = -2; dj <= 2 && ust < 0; dj++) for (let di = -2; di <= 2; di++) {
      const ii = i + di, jj = j + dj;
      if (!w.inBounds(ii, jj)) continue;
      const q = jj * n + ii;
      if (zebra < 0 && (w.crossings[q] || t.pedCalls(q))) zebra = q;
      // Bulvardaki geçidin yerine yaya üst geçidi konabiliyorsa öğüt o (SORULAR 230)
      if (w.crossings[q] && w.roads[q] === RoadType.Bulvar && yayaUstOnerilir(w) && !yayaUstRed(w, ii, jj)) { ust = q; break; }
    }
    if (ust >= 0) out.push({ tur: asansorOlur(w) ? 'ustGecitAsansor' : 'ustGecit', i: ust % n, j: Math.floor(ust / n), onem });
    else if (zebra >= 0) out.push({ tur: 'gecit', i: zebra % n, j: Math.floor(zebra / n), onem });
    else if (junction >= 0) out.push({ tur: 'kavsak', i: junction % n, j: Math.floor(junction / n), onem });
    else if (w.roads[k] < 3) out.push({ tur: 'dar', i, j, onem, kareler: darYol(w, k) });
    else out.push({ tur: 'bulvar', i, j, onem });
  }

  // 2) Maç akşamı
  if (t.matchOn && t.score < 0.7) {
    const s = [...w.buildings.values()].find((b) => b.service === 'stadyum');
    out.push({ tur: 'mac', i: s?.i, j: s?.j, onem: 2.5 });
  }

  // 3) Toplu taşıma: henüz en fazlasına ulaşılmadıysa
  if (w.population >= 80 && t.score < 0.9 && t.hallCount && !t.otobusTurlari.length && w.isUnlocked('yol', OTOBUS.tur)) out.push({ tur: 'otobusDurak', onem: 1.6 });
  else if (w.population >= 80 && t.belediyePayi < GUNDELIK.belediyeOtobusu.azamiAzaltma && t.score < 0.9) {
    out.push({ tur: w.isUnlocked('hizmet', 'belediye') ? 'otobus' : 'otobusKilit', onem: t.hallCount ? 1.2 : 2 });
  }

  // 3b) Raylı sistem: büyük şehirde raylı pay düşükse
  if (w.population >= 250 && t.railShare < 0.08 && t.score < 0.85) {
    out.push({ tur: 'ray', onem: t.railShare > 0 ? 1.1 : 1.6 });
  }

  // 4) Yürüme: evler gidilecek yerlerden uzak ya da patika yok
  if (w.population >= 40 && t.walkShare < YURUME.pay + YURUME.patikaPay * 0.5) {
    let far: { i: number; j: number } | null = null, noPath: { i: number; j: number } | null = null;
    let nFar = 0, nNoPath = 0;
    for (const b of w.buildings.values()) {
      if (b.zone !== 1) continue;
      const lv = t.walkLevel(b);
      if (lv === 0) { nFar++; far ??= b; } else if (lv === 1) { nNoPath++; noPath ??= b; }
    }
    if (far && nFar >= nNoPath) out.push({ tur: 'yurume', i: far.i, j: far.j, onem: 1.5 });
    else if (noPath) out.push({ tur: 'patika', i: noPath.i, j: noPath.j, onem: 1.3 });
  }

  // 5) Not 118: kalabalık dik yokuş (en dolu olanı)
  let yokus = -1, yokusDolu = YOKUS.danismanDoluluk;
  for (let k = 0; k < n * n; k++) {
    if (!w.roads[k] || t.load[k] <= yokusDolu) continue;
    if (kareEgimi(k, n, w.roads, (q) => w.yolYuksek(q)) < YOKUS.dik) continue;
    yokus = k; yokusDolu = t.load[k];
  }
  if (yokus >= 0) out.push({ tur: 'yokus', i: yokus % n, j: Math.floor(yokus / n), onem: 1.4 + yokusDolu });

  if (!picked.length && t.score > 0.75 && out.every((o) => o.onem < 2)) out.unshift({ tur: 'iyi', onem: 10 });
  return out.sort((a, b) => b.onem - a.onem).slice(0, max);
}
