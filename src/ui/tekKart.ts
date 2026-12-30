/** Kart gibi davranan öğe: yalnızca `hidden`. */
export interface Kart { hidden: HTMLElement['hidden'] }

/** Saf: `acilan` dışındaki açık kartları kapat (Not 119: aynı anda tek bilgi kartı). */
export function otekileriKapat(kartlar: readonly Kart[], acilan: Kart): void {
  for (const k of kartlar) if (k !== acilan && !k.hidden) k.hidden = true;
}

/** Saf: açık kart varsa kapat ve true döndür (Esc). */
export function acikKartiKapat(kartlar: readonly Kart[]): boolean {
  let kapandi = false;
  for (const k of kartlar) if (!k.hidden) { k.hidden = true; kapandi = true; }
  return kapandi;
}

/**
 * Üst bilgi kartları (bütçe, su, refah, günlük, danışman, ses...): biri açılınca ötekiler kapanır.
 * Kartların kendi açma kodu bunu bilmez; `hidden` özniteliği izlenir, yeni kart listeye eklenince kurala uyar.
 */
export class TekKart {
  private izleyici = new MutationObserver((ms) => {
    for (const m of ms) { const el = m.target as HTMLElement; if (!el.hidden) otekileriKapat(this.kartlar, el); }
  });
  constructor(private kartlar: HTMLElement[]) {
    for (const k of kartlar) this.izleyici.observe(k, { attributes: true, attributeFilter: ['hidden'] });
  }
  /** Hiçbir bilgi kartı açık değil. */
  get bos(): boolean { return this.kartlar.every((k) => k.hidden); }
  kapat(): boolean { return acikKartiKapat(this.kartlar); }
}
