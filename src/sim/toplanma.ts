import { SUS_SIRASI, TOPLANMA } from '../data/suslar';
import { MAX_BUILD_SLOPE, Tile, tileSlope } from './terrain';
import type { World } from './world';
import { Zone } from './world';

/** Afet toplanma alanı (SORULAR 270): tabelanın çevresindeki açık yer ve oraya yürüyebilen evler. */
const NO = SUS_SIRASI.indexOf('toplanma') + 1;
const YON = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;

export interface ToplanmaAlani {
  /** İnsanların durabileceği, tabelaya bitişik açık kareler (tabelanın karesi dahil). */
  kareler: number[];
  /** Kaç kişi sığar. */
  kisi: number;
  /** Yürüyerek gelebilen evler (bina anahtarı: sol üst kare). */
  evler: number[];
  /** Eksik olan: önce yer, sonra ev. */
  eksik: 'dar' | 'evYok' | null;
}

export const toplanmaMi = (w: World, k: number): boolean => w.decor[k] === NO;

/** Açık yer: düz, kuru, boş toprak; meydan taşı, patika ve park da olur. Bina dibi değil, bölge değil (yarın bina çıkar). */
export function acikYer(w: World, i: number, j: number): boolean {
  if (!w.inBounds(i, j)) return false;
  const k = w.idx(i, j), b = w.buildingAt(i, j);
  if (w.terrain.tiles[k] === Tile.Water || tileSlope(w.terrain, i, j) > MAX_BUILD_SLOPE) return false;
  if (w.roads[k] || w.rails[k] || w.zones[k] || w.agacVar(k) || w.isStream(i, j)) return false;
  return b ? b.service === 'park' : !w.decor[k] || w.decor[k] === NO;
}

/** Tabelanın alanı. `k` karesinde henüz tabela yoksa da hesaplanır (kurmadan önce bakmak için). */
export function toplanmaAlani(w: World, k: number): ToplanmaAlani {
  const N = w.size, ti = k % N, tj = Math.floor(k / N), R = TOPLANMA.yaricap;
  const kareler = [k], gor = new Set(kareler);
  for (let q = 0; q < kareler.length; q++) for (const [di, dj] of YON) {
    const i = kareler[q] % N + di, j = Math.floor(kareler[q] / N) + dj, n = j * N + i;
    if (Math.abs(i - ti) > R || Math.abs(j - tj) > R || gor.has(n) || !acikYer(w, i, j)) continue;
    gor.add(n); kareler.push(n);
  }
  // Alandan başlayıp kaldırım ve patika boyunca geriye: hangi evler yürüyerek gelebilir
  const uzak = new Map<number, number>(), sira: number[] = [];
  const ekle = (i: number, j: number, u: number) => {
    if (!w.inBounds(i, j)) return;
    const n = w.idx(i, j);
    if (u > TOPLANMA.yol || uzak.has(n) || !w.traffic.yurunur(n)) return;
    uzak.set(n, u); sira.push(n);
  };
  for (const n of kareler) for (const [di, dj] of [[0, 0], ...YON]) ekle(n % N + di, Math.floor(n / N) + dj, 1);
  for (let q = 0; q < sira.length; q++) for (const [di, dj] of YON) ekle(sira[q] % N + di, Math.floor(sira[q] / N) + dj, uzak.get(sira[q])! + 1);
  const evler: number[] = [];
  for (const [key, b] of w.buildings) if (b.zone === Zone.Residential && uzak.has(w.walkAccess(b))) evler.push(key);
  return { kareler, kisi: Math.min(TOPLANMA.enCok, kareler.length * TOPLANMA.kareKisi), evler, eksik: kareler.length < TOPLANMA.enAzKare ? 'dar' : evler.length ? null : 'evYok' };
}
