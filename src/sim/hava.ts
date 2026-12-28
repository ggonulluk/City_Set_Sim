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
  /** Sabah sisi (yağışsız sabahlarda). */
  sis: number;
  /** Fırtına gücü 0..1 (SORULAR 262; yalnızca görüntü ve ses). */
  firtina?: number;
}

/** Bir dilimin türü: şehrin tohumu, dilim sırası ve ay (0 Mart .. 11 Şubat) (kayıt gerekmez, hep aynı çıkar). */
export function dilimTuru(seed: number, dilim: number, ay: number): HavaTur {
  const o = HAVA.ay[((ay % 12) + 12) % 12];
  const r = hash2(seed, dilim, 0x4a7a);
  if (dilim <= 0) return 'acik'; // yeni şehir açık havayla başlar
  if (r < o.yagis) return hash2(seed, dilim, 0x5e0) < o.kar ? 'kar' : 'yagmur';
  if (r < o.yagis + o.bulutlu) return 'bulutlu';
  return 'acik';
}

const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

/**
 * Havanın durumu. gun 1'den, saat 0-24; ay: o günün ayı (world.ay, 0 Mart .. 11 Şubat).
 * Dilim başında bir saat içinde önceki dilimden yumuşakça geçilir.
 */
export function havaAt(seed: number, gun: number, saat: number, ay: number, oncekiAy = ay): Hava {
  const D = 24 / HAVA.dilim;
  const dilim = (gun - 1) * D + Math.floor(saat / HAVA.dilim);
  const ici = saat - Math.floor(saat / HAVA.dilim) * HAVA.dilim;
  const tur = dilimTuru(seed, dilim, ay);
  const onceki = dilimTuru(seed, dilim - 1, ici < HAVA.gecis && Math.floor(saat / HAVA.dilim) === 0 ? oncekiAy : ay);
  const f = smooth(ici / HAVA.gecis);
  const mix = (a: number, b: number) => a + (b - a) * f;
  const deger = (t: HavaTur) => ({ bulut: HAVA.bulut[t], yagmur: t === 'yagmur' ? 1 : 0, kar: t === 'kar' ? 1 : 0 });
  const a = deger(onceki), b = deger(tur);
  const g = HAVA.gokkusagi;
  const gokkusagi = onceki === 'yagmur' && tur === 'acik' && saat >= g.gunBasi && saat <= g.gunSonu
    ? smooth(ici / HAVA.gecis) * (1 - smooth((ici - g.saat + 0.5) / 0.5)) : 0;
  return { tur, bulut: mix(a.bulut, b.bulut), yagmur: mix(a.yagmur, b.yagmur), kar: mix(a.kar, b.kar), gokkusagi, sis: sabahSisi(seed, gun, saat, ay) };
}

/** Sabah sisi 0..1: güne göre seçilir; sabahın iki diliminden biri yağışlıysa ya da ilk gün (açık başlar) yok. */
export function sabahSisi(seed: number, gun: number, saat: number, ay: number): number {
  const S = HAVA.sis;
  if (gun <= 1 || saat <= S.bas || saat >= S.son || hash2(seed, gun, 0x515) >= S.ay[((ay % 12) + 12) % 12]) return 0;
  const ilk = (gun - 1) * (24 / HAVA.dilim), yagis = (t: HavaTur) => t === 'yagmur' || t === 'kar';
  if (yagis(dilimTuru(seed, ilk, ay)) || yagis(dilimTuru(seed, ilk + 1, ay))) return 0;
  return smooth((saat - S.bas) / (S.tam - S.bas)) * (1 - smooth((saat - S.bit) / (S.son - S.bit)));
}

/** Yolun ıslaklığı 0..1: yağmurda çabuk ıslanır, sonra yavaş kurur. `gecen`: geçen oyun saati. */
export function islaklikAdim(once: number, yagmur: number, gecen: number): number {
  const I = HAVA.islak, h = Math.max(0, gecen);
  return yagmur > once ? Math.min(yagmur, once + h / I.islan) : Math.max(yagmur, once - h / I.kuru);
}
