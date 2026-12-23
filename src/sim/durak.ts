import type { Eylem } from '../data/eylem';
import { TOPLU, TOPLU_METIN } from '../data/topluTasima';
import { OTOBUS } from '../data/otobus';
import type { World } from './world';

/** SORULAR 169: bu yerin yürüme uzaklığında durak konabilecek döşeli ray var mı. */
export function durakYeriVar(w: World, i: number, j: number, r = TOPLU.yaricap): boolean {
  for (let y = j - r; y <= j + r; y++) for (let x = i - r; x <= i + r; x++) {
    const kind = w.stopKind(x, y);
    if (kind && w.isUnlocked('ray', kind)) return true;
  }
  return false;
}

/**
 * SORULAR 169: durak bekleyen mahalle için 👉: ray varsa Ray durağı açılır; yoksa önce tramvay
 * (durak yalnızca döşeli raya konur, oyuncu elinde durakla kalmasın). Belediye varsa ray yerine otobüs durağı önerilir.
 */
export function durakEylem(w: World): Eylem {
  const u = w.traffic.durakAgi.uzak;
  if (!u || durakYeriVar(w, u.i, u.j)) return { arac: 'ray', ray: 4 };
  return w.serviceCount('belediye') && w.isUnlocked('yol', OTOBUS.tur) ? { arac: 'yol', yol: OTOBUS.tur } : { arac: 'ray', ray: 2, soz: TOPLU_METIN.rayYok };
}

/** Tanıtım görevi (tramvay, tren, metro): hat çizildiyse sıra durakta. Sonuç ray, yol ve bina sürümüne göre önbellekte. */
export function rayGorevEylem(w: World, tur: number): () => Eylem {
  let seen = '', e: Eylem = { arac: 'ray', ray: tur };
  return () => {
    const v = w.version, key = `${v.rails}.${v.roads}.${v.buildings}`;
    if (key === seen) return e;
    seen = key;
    let yer = 0;
    for (let k = 0; k < w.size * w.size && yer < 2; k++) if (w.stopKind(k % w.size, Math.floor(k / w.size)) === tur) yer++;
    return (e = { arac: 'ray', ray: yer >= 2 ? 4 : tur });
  };
}
