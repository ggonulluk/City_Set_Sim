/** Öğretici ve tur ortak: hedefi parlatmak, rehber kartını hedefin üstünden çekmek. */

/** Seçicilerden ekranda görünen ilki. */
export function gorunenHedef(root: HTMLElement, seciciler: readonly string[]): HTMLElement | null {
  for (const s of seciciler) { const x = root.querySelector<HTMLElement>(s); if (x && x.getClientRects().length) return x; }
  return null;
}

/** Rehber kartı parlayan yeri örtüyorsa hemen altına (ekranın alt yarısındaysa üstüne) geçer. */
export function karttanKacin(el: HTMLElement, h: HTMLElement): void {
  const a = h.getBoundingClientRect(), b = el.getBoundingClientRect();
  if (a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom) return;
  if (a.top + a.bottom < innerHeight) { el.style.top = `${Math.round(a.bottom + 10)}px`; el.style.bottom = 'auto'; }
  else { el.style.bottom = `${Math.round(innerHeight - a.top + 10)}px`; el.style.top = 'auto'; }
}
