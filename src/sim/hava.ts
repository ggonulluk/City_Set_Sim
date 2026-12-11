import { HAVA, type HavaTur } from '../data/hava';
import { hash2 } from './rng';

/** Bir andaki hava: tür ve görüntü için yumuşak geçişli değerler (0..1). */
export interface Hava {
  tur: HavaTur;
  /** Bulutluluk: ışık kısılır, bulut gölgesi. */
  bulut: number;
  /** Yağmur yoğunluğu. */
  yagmur: number;
  /** Kar yoğunluğu. */
  kar: number;
  /** Gökkuşağı görünürlüğü. */
  gokkusagi: number;
}

/** Bir dilimin türü: şehrin tohumu ve dilim sırasından (kayıt gerekmez, hep aynı çıkar). */
export function dilimTuru(seed: number, dilim: number, mevsim: number): HavaTur {
  const o = HAVA.olasilik[((mevsim % 4) + 4) % 4];
  const r = hash2(seed, dilim, 0x4a7a);
  if (dilim <= 0) return 'acik'; // yeni şehir açık havayla başlar
  if (r < o.yagis) return mevsim === 3 ? 'kar' : 'yagmur';
  if (r < o.yagis + o.bulutlu) return 'bulutlu';
  return 'acik';
}

const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

/**
 * Havanın durumu. gun 1'den, saat 0-24; mevsim: o günün mevsimi (world.season).
 * Dilim başında bir saat içinde önceki dilimden yumuşakça geçilir.
 */
export function havaAt(seed: number, gun: number, saat: number, mevsim: number, oncekiMevsim = mevsim): Hava {
  const D = 24 / HAVA.dilim;
  const dilim = (gun - 1) * D + Math.floor(saat / HAVA.dilim);
  const ici = saat - Math.floor(saat / HAVA.dilim) * HAVA.dilim;
  const tur = dilimTuru(seed, dilim, mevsim);
  const onceki = dilimTuru(seed, dilim - 1, ici < HAVA.gecis && Math.floor(saat / HAVA.dilim) === 0 ? oncekiMevsim : mevsim);
  const f = smooth(ici / HAVA.gecis);
  const mix = (a: number, b: number) => a + (b - a) * f;
  const deger = (t: HavaTur) => ({ bulut: HAVA.bulut[t], yagmur: t === 'yagmur' ? 1 : 0, kar: t === 'kar' ? 1 : 0 });
  const a = deger(onceki), b = deger(tur);
  const g = HAVA.gokkusagi;
  const gokkusagi = onceki === 'yagmur' && tur === 'acik' && saat >= g.gunBasi && saat <= g.gunSonu
    ? smooth(ici / HAVA.gecis) * (1 - smooth((ici - g.saat + 0.5) / 0.5)) : 0;
  return { tur, bulut: mix(a.bulut, b.bulut), yagmur: mix(a.yagmur, b.yagmur), kar: mix(a.kar, b.kar), gokkusagi };
}
