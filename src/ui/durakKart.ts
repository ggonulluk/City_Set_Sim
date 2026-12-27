import { DURAK_KART as K, DURAK_KART_METIN as M } from '../data/durakTalep';
import { OTOBUSLERIM_KART, OTOBUSLERIM_METIN } from '../data/otobuslerim';
import { T } from '../data/metinler';
import type { DurakBilgi } from '../sim/durakTalep';

export interface DurakKartVeri extends DurakBilgi { ikon: string; ad: string; arac: string;
  /** 🚌 Otobüslerim düğmesi (yalnızca otobüs durağı); `ekle`: otobüs eklenebiliyor. */
  otobus?: { ekle: boolean };
}

/** Kartın cümlesi (okunan da budur). */
export const durakCumle = (d: Pick<DurakKartVeri, 'hal' | 'otobus'>): string => d.hal === 'kalabalik' && d.otobus?.ekle ? OTOBUSLERIM_METIN.durak : M[d.hal];

/** Saf: kartın içi (test edilir). */
export function durakHtml(d: DurakKartVeri): string {
  const satir = (ikon: string, ad: string, n: number) => `<div class="dsat"><span>${ikon} ${ad}</span><b>${K.kisi(n)}</b></div>`;
  return `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${d.ikon} ${d.ad}</h4>`
    + satir('👥', K.bekleyen, d.bekleyen) + satir(d.arac, K.binen, d.binen) + satir('🏠', K.evler, d.evler)
    + `<p class="knot${d.hal === 'kalabalik' ? ' az' : ''}">${K.yuz[d.hal]} ${durakCumle(d)}</p>`
    + (d.otobus ? `<button class="ogit" data-otobus>🚌 ${OTOBUSLERIM_KART.baslik}</button>` : '');
}

/** Durağa dokununca açılan kart (SORULAR 233). */
export class DurakKart {
  readonly el = document.createElement('div');
  /** 🚌 Otobüslerim'i aç (main bağlar). */
  onOtobus: () => void = () => {};
  private html = '';
  constructor(root: HTMLElement) {
    this.el.className = 'dcard dkart';
    this.el.hidden = true;
    root.append(this.el);
    this.el.addEventListener('click', (e) => {
      const b = e.target as HTMLElement;
      if (b.closest('.x')) this.el.hidden = true; else if (b.closest('[data-otobus]')) this.onOtobus();
    });
  }
  get acik(): boolean { return !this.el.hidden; }
  goster(d: DurakKartVeri): void {
    const h = durakHtml(d);
    if (h !== this.html) this.el.innerHTML = this.html = h;
    this.el.hidden = false;
  }
  kapat(): void { this.el.hidden = true; }
}
