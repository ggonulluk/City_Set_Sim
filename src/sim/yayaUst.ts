import { KORDON } from '../data/kordon';
import { YAYA_UST, type YayaUstRed } from '../data/yayaUst';
import { OTOYOL, RoadType } from '../data/yollar';
import { deckHeightAt, Tile, tileAt, type Terrain } from './terrain';
import type { World } from './world';

/** Yaya zeminden biraz yukarıda çizilir (kaldırım boyu); kordonun yüksekliği üstünün ta kendisi olduğundan o pay düşülür. */
const KORDON_TABAN = 0.06;

/** Geçidin iki yanındaki kareler (yolun karşısı yönünde); harita dışı null. */
export function yanlar(w: World, i: number, j: number): ([number, number] | null)[] {
  const ew = (w.roadMask(i, j) & 0b1010) !== 0;
  return [-1, 1].map((s) => { const x = ew ? i : i + s, y = ew ? j + s : j; return w.inBounds(x, y) ? [x, y] : null; });
}

/** Bu şehirde üst geçide asansör eklenebilir mi. */
export const asansorOlur = (w: World): boolean => YAYA_UST.asansor.acik && YAYA_UST.asansor.caglar.includes(w.cag);

/** Yaya üst geçidi buraya neden konamaz (null: konur). mevcut: duran geçidin hâlâ geçerli olup olmadığına bakılır. */
export function yayaUstRed(w: World, i: number, j: number, mevcut = false): YayaUstRed | null {
  if (!w.inBounds(i, j)) return 'yol';
  const k = w.idx(i, j), oto = w.roads[k] === OTOYOL.tur;
  if (!oto && w.roads[k] !== RoadType.Bulvar) return 'yol';
  if (!mevcut && w.yayaUst[k]) return w.yayaUst[k] === 2 ? 'var' : asansorOlur(w) ? null : 'cag'; // ikinci dokunuş: asansör
  if (w.tunnels[k] || w.viaduct[k] || w.rampaOf(k) >= 0 || tileAt(w.terrain, i, j) === Tile.Water) return 'kopru';
  const m = w.roadMask(i, j);
  // İki ucu da yola bağlı düz yol (yolun ucunda yaya zaten dolaşır)
  if (m !== 0b1010 && m !== 0b0101) return 'duz';
  if (w.rails[k]) return 'ray';
  // Yaya geçidinin yerine konabilir (geçit kalkar); gişenin yerine konmaz
  if (w.gise[k] || (w.crossings[k] && !(YAYA_UST.ogret && !mevcut))) return 'gecit';
  if (w.otobus[k]) return 'durak';
  if (oto) for (const y of yanlar(w, i, j)) if (!y || !(w.traffic.yurunur(w.idx(...y)) && !w.isRoad(...y)) && (mevcut || !w.canPath(...y) || tileAt(w.terrain, ...y) === Tile.Water)) return 'yan';
  if (mevcut) return null;
  const [di, dj] = m === 0b1010 ? [1, 0] : [0, 1];
  for (const s of [1, -1]) { const x = i + di * s, y = j + dj * s; if (w.inBounds(x, y) && w.yayaUst[w.idx(x, y)]) return 'yakin'; }
  // Merdivenin bastığı yerler köprünün ortasıyla yaklaşık aynı yükseklikte olmalı
  const y0 = deckHeightAt(w.terrain, i + 0.5, j + 0.5), B = YAYA_UST.bulvar, O = YAYA_UST.otoyol;
  for (const s of [1, -1]) {
    const [a, c] = oto ? [0, s * O.alt] : [B.alt, s * B.merdiven];
    if (Math.abs(deckHeightAt(w.terrain, i + 0.5 + di * a + dj * c, j + 0.5 + dj * a + di * c) - y0) > YAYA_UST.egim) return 'dik';
  }
  return null;
}

/** Otoyol geçidinin merdivenlerinden biri hiçbir patikaya ya da yola bağlanmıyor mu (kurulunca söylenir). */
export function yayaUstBagsiz(w: World, i: number, j: number): boolean {
  if (w.roads[w.idx(i, j)] !== OTOYOL.tur) return false;
  return yanlar(w, i, j).some((y) => !y || ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => {
    const x = y[0] + a, z = y[1] + b;
    return w.inBounds(x, z) && !(x === i && z === j) && w.traffic.yurunur(w.idx(x, z));
  }));
}

/** Bu şehirde yaya üst geçidi kurulabilir mi (çağ, kilit, anahtar): danışman ve istek yalnızca o zaman önerir. */
export const yayaUstOnerilir = (w: World): boolean => YAYA_UST.acik && YAYA_UST.ogret && YAYA_UST.caglar.includes(w.cag) && w.isUnlocked('yol', YAYA_UST.tur);

/** Yolun bir yanındaki evler ile öbür yanındaki dükkânlar birbirinden kopuk mu: ikisinin azı (0: değil). */
export function karsiYaka(w: World, i: number, j: number, r: number): number {
  const ew = (w.roadMask(i, j) & 0b1010) !== 0, ev = [0, 0], dukkan = [0, 0];
  for (let c = -r; c <= r; c++) for (let a = -r; a <= r; a++) {
    const b = c ? w.buildingAt(ew ? i + a : i + c, ew ? j + c : j + a) : undefined;
    if (b?.zone === 1) ev[c < 0 ? 0 : 1]++;
    else if (b?.zone === 2) dukkan[c < 0 ? 0 : 1]++;
  }
  return Math.max(Math.min(ev[0], dukkan[1]), Math.min(ev[1], dukkan[0]));
}

/** Geçit üstündeki yol: yol boyunca ve yolun karşısına konum, köprü yüksekliğinin payı (0-1). */
export type UstNokta = readonly [boyuna: number, karsi: number, h: number];

/** Bir yakanın köşesinden ötekine: köşe, merdiven, köprü, merdiven, köşe. s: gidilen yaka (1 ya da -1). */
export function ustYol(oto: boolean, s: number, asansor = false): UstNokta[] {
  const B = YAYA_UST.bulvar, O = YAYA_UST.otoyol, e = s * YAYA_UST.serit;
  if (asansor) { // kulenin önüne yürür, düşey çıkar, köprüden geçer, öbür kuleden iner
    const x = YAYA_UST.asansor.boyuna, c = oto ? YAYA_UST.asansor.otoyol : YAYA_UST.asansor.bulvar, on = oto ? O.alt : B.kaldirim, bas = oto ? e : TRAFIK_KOSE;
    return [[bas, -s * on, 0], [x, -s * on, 0], [x, -s * c, 0], [x, -s * c, 1], [e, -s * 0.46, 1], [e, s * 0.46, 1], [x, s * c, 1], [x, s * c, 0], [x, s * on, 0], [bas, s * on, 0]];
  }
  if (oto) return [[e, -s * O.alt, 0], [e, -s * O.ust, 1], [e, s * O.ust, 1], [e, s * O.alt, 0]];
  return [[TRAFIK_KOSE, -s * B.kaldirim, 0], [B.alt, -s * B.merdiven, 0], [B.ust, -s * B.merdiven, 1], [e, -s * (B.merdiven - 0.03), 1],
    [e, s * (B.merdiven - 0.03), 1], [B.ust, s * B.merdiven, 1], [B.alt, s * B.merdiven, 0], [TRAFIK_KOSE, s * B.kaldirim, 0]];
}
/** Bulvarda yayanın köşesi (yol boyunca). */
export const TRAFIK_KOSE = 0.43;

const boyu = (a: UstNokta, b: UstNokta) => Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * YAYA_UST.yukseklik);
const uzunluk = (oto: boolean, asansor: boolean) => { const p = ustYol(oto, 1, asansor); let L = 0; for (let n = 1; n < p.length; n++) L += boyu(p[n - 1], p[n]); return L; };
const BOY = [false, true].map((oto) => uzunluk(oto, false)), BOY_ASANSOR = [false, true].map((oto) => uzunluk(oto, true));
/** Rotada sayılan boy; asansörle geçen de aynı sürede geçer. */
export const ustBoy = (oto: boolean): number => BOY[oto ? 1 : 0];

/** t (0-1) kadar yürümüş yayanın yeri ve gidiş yönü. */
export function ustNokta(oto: boolean, s: number, t: number, asansor = false): { p: UstNokta; d: [number, number] } {
  const p = ustYol(oto, s, asansor);
  let u = Math.max(0, Math.min(1, t)) * (asansor ? BOY_ASANSOR : BOY)[oto ? 1 : 0];
  for (let n = 1; ; n++) {
    const L = boyu(p[n - 1], p[n]);
    if (u <= L || n === p.length - 1) {
      const q = Math.min(1, u / L), a = p[n - 1], b = p[n];
      return { p: [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q], d: a[0] === b[0] && a[1] === b[1] ? [0, s] : [b[0] - a[0], b[1] - a[1]] }; // asansörde karşıya bakar
    }
    u -= L;
  }
}

/** Yayanın bastığı yükseklik: yerde arazi, geçitte merdiven ve köprü. */
export function yayaZemin(t: Terrain, p: { x: number; z: number; ust?: number; kare?: number; kot?: number; kotPay?: number }): number {
  const y = deckHeightAt(t, p.x, p.z);
  if (p.kotPay) return Math.max(y, y + (Math.max(p.kot!, y + KORDON.pay) - KORDON_TABAN - y) * p.kotPay);
  if (!p.ust || p.kare === undefined) return y;
  const orta = deckHeightAt(t, p.kare % t.size + 0.5, Math.floor(p.kare / t.size) + 0.5);
  return y + (orta - y) * p.ust + p.ust * YAYA_UST.yukseklik;
}
