import { FIRTINA, type FirtinaKaynak, type FirtinaSeviye } from '../data/firtina';
import { HAVA, type HavaTur } from '../data/hava';
import { SU } from '../data/su';
import { takvimAt } from '../data/takvim';
import { YIL } from '../data/zaman';
import { dilimTuru } from './hava';
import type { World } from './world';

/** Günde kaç hava dilimi var. */
const D = 24 / HAVA.dilim;
export const simdiki = (w: World): number => (w.day - 1) * D + Math.floor((w.hour + 1e-6) / HAVA.dilim);
const gunOf = (dilim: number): number => Math.floor(dilim / D) + 1;

/** Dilimin ayı ve havası; kural world.hava ile aynı (kurak yaz yağmuru siler). */
export function dilimHava(w: World, dilim: number): { ay: number; tur: HavaTur } {
  const gun = gunOf(dilim), ay = (((w.ay + gun - w.day) % YIL.gun) + YIL.gun) % YIL.gun, tur = dilimTuru(w.seed, dilim, ay);
  return { ay, tur: tur === 'yagmur' && ay === SU.kurak.ay && w.kurakYilGun(gun) ? 'acik' : tur };
}

/** Dilim sırasıyla fırtına: [bas, son). `kar`: yağışın çoğu kar. */
export interface Firtina { bas: number; son: number; kar: boolean }

/** Fırtına bir bayramın ya da 10 Kasım'ın saatlerine değiyor mu. */
export function ozelGun(w: World, f: Firtina): boolean {
  for (let x = f.bas; x < f.son; x++) {
    const { ay } = dilimHava(w, x), yil = w.yilGun(gunOf(x));
    for (let s = 0; s < HAVA.dilim; s++) if (takvimAt(ay, (x % D) * HAVA.dilim + s, yil)) return true;
  }
  return false;
}

const bellek = new WeakMap<World, Map<string, Firtina[]>>();

/** Bir yılda (çağın başından 12'şer gün) başlayan fırtınalar: yağışlardan en çok `FIRTINA.yilda`; önce bayrama değmeyen, sonra uzun olan. */
function yilinki(w: World, yil: number): Firtina[] {
  let b = bellek.get(w);
  if (!b) bellek.set(w, b = new Map());
  const anahtar = `${w.cagGun}|${yil}`;
  const eski = b.get(anahtar);
  if (eski) return eski;
  if (b.size > 8) b.clear();
  const l: Firtina[] = [], ilk = Math.max(0, (w.cagGun - 1 + yil * YIL.gun) * D), son = (w.cagGun - 1 + (yil + 1) * YIL.gun) * D;
  const yagis = (d: number) => { const t = d < 0 ? 'acik' : dilimHava(w, d).tur; return t === 'yagmur' || t === 'kar'; };
  for (let d = ilk; d < son; d++) {
    if (!yagis(d) || yagis(d - 1)) continue;
    let n = 0, kar = 0;
    while (n < FIRTINA.enUzun && yagis(d + n)) { if (dilimHava(w, d + n).tur === 'kar') kar++; n++; }
    if (n >= FIRTINA.dilim && gunOf(d) > FIRTINA.gun) l.push({ bas: d, son: d + n, kar: kar * 2 > n });
  }
  const v = l.sort((x, y) => +ozelGun(w, x) - +ozelGun(w, y) || (y.son - y.bas) - (x.son - x.bas) || x.bas - y.bas).slice(0, FIRTINA.yilda).sort((x, y) => x.bas - y.bas);
  b.set(anahtar, v);
  return v;
}

/** Fırtına kimin şehrinde olur: 12+, bütçeli oyun, yeterince büyük şehir; hava olayları kapalıysa ve Görev Modu'nda yok. */
export const firtinaOlur = (w: World): boolean =>
  FIRTINA.acik && w.events?.yas === 'buyuk' && w.mode !== 'serbest' && !w.merkez && !w.havaKapali && w.rekor >= FIRTINA.nufus;

/** Verilen dilimden sonra biten ilk fırtına (süren ya da sıradaki), yoksa undefined. Şartlara bakmaz. */
export function siradakiFirtina(w: World, dilim = simdiki(w)): Firtina | undefined {
  const yil = Math.floor((gunOf(dilim) - w.cagGun) / YIL.gun);
  for (let y = Math.max(0, yil - 1); y <= yil + 1; y++) for (const f of yilinki(w, y)) if (f.son > dilim) return f;
  return undefined;
}

/** O dilim fırtınalı mı (tahmin satırları). */
export const firtinaDilimi = (w: World, dilim: number): boolean => { const f = firtinaOlur(w) ? siradakiFirtina(w, dilim) : undefined; return !!f && f.bas <= dilim; };

/** Fırtınanın görüntü gücü 0..1. */
export function firtinaGucu(w: World): number {
  if (!firtinaOlur(w)) return 0;
  const f = siradakiFirtina(w), saat = (w.day - 1) * 24 + w.hour;
  if (!f || f.bas * HAVA.dilim >= saat) return 0;
  return Math.min(1, (saat - f.bas * HAVA.dilim) / FIRTINA.baslar, Math.max(0, f.son * HAVA.dilim - saat) / FIRTINA.diner);
}

/** Haberi kim verir: uydu, teknoloji merkezi ya da hiçbiri (gökyüzüne bakılır). */
export function firtinaKaynagi(w: World): FirtinaKaynak {
  if (w.uzay.gokte) return 'uydu';
  for (const b of w.buildings.values()) if (b.service === 'teknoloji' && w.serviceConnected(b)) return 'merkez';
  return 'yok';
}

export interface FirtinaBilgi extends Firtina { hal: 'geliyor' | 'suruyor'; kaynak: FirtinaKaynak; seviye: FirtinaSeviye }

/** Bilinen fırtına: sürüyorsa ya da haberi gelecek kadar yakınsa. Bayram ve 10 Kasım saatlerine denk gelirse uyarı sarıda kalır. */
export function firtinaBilgi(w: World): FirtinaBilgi | null {
  if (!firtinaOlur(w)) return null;
  const d = simdiki(w), f = siradakiFirtina(w, d);
  if (!f) return null;
  const kaynak = firtinaKaynagi(w);
  if (f.bas - d > FIRTINA.onceden[kaynak]) return null;
  return { ...f, hal: f.bas <= d ? 'suruyor' : 'geliyor', kaynak, seviye: ozelGun(w, f) ? 'sari' : 'turuncu' };
}
