import { YOKUS } from '../data/yollar';

/**
 * Not 118: yokuşta hız çarpanı (≤ 1). egim: gidilen karenin yüksekliği eksi gelinen karenin (artı = yukarı).
 * NaN (tünel, üst geçit, köprü) düz sayılır.
 */
export function yokusCarpani(egim: number, agir = false): number {
  if (!(Math.abs(egim) > YOKUS.esik)) return 1;
  const a = Math.abs(egim) - YOKUS.esik;
  return egim > 0 ? 1 / (1 + YOKUS.yukari * a * (agir ? YOKUS.agir : 1)) : 1 / (1 + YOKUS.asagi * a);
}

export const agirArac = (kind: number): boolean => YOKUS.agirAraclar.includes(kind);

/** Bir yol karesinin en dik komşu yol farkı (trafik haritası ve danışman). h: kare yüksekliği (NaN: sayılmaz). */
export function kareEgimi(k: number, size: number, roads: ArrayLike<number>, h: (k: number) => number): number {
  const i = k % size, hk = h(k);
  if (Number.isNaN(hk)) return 0;
  let m = 0;
  for (const n of [i + 1 < size ? k + 1 : -1, i > 0 ? k - 1 : -1, k + size < size * size ? k + size : -1, k - size]) {
    if (n < 0 || !roads[n]) continue;
    const hn = h(n);
    if (!Number.isNaN(hn)) m = Math.max(m, Math.abs(hn - hk));
  }
  return m;
}
