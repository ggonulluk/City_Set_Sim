import { DURAK_KART as K, DURAK_KART_METIN as M } from '../data/durakTalep';
import { T } from '../data/metinler';
import type { DurakBilgi } from '../sim/durakTalep';

export interface DurakKartVeri extends DurakBilgi { ikon: string; ad: string; arac: string }

/** Saf: kartın içi (test edilir). */
export function durakHtml(d: DurakKartVeri): string {
  const satir = (ikon: string, ad: string, n: number) => `<div class="dsat"><span>${ikon} ${ad}</span><b>${K.kisi(n)}</b></div>`;
  return `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${d.ikon} ${d.ad}</h4>`
    + satir('👥', K.bekleyen, d.bekleyen) + satir(d.arac, K.binen, d.binen) + satir('🏠', K.evler, d.evler)
    + `<p class="knot${d.hal === 'kalabalik' ? ' az' : ''}">${K.yuz[d.hal]} ${M[d.hal]}</p>`;
}

/** Durağa dokununca açılan kart (SORULAR 233). */
export class DurakKart {
  readonly el = document.createElement('div');
  private html = '';
  constructor(root: HTMLElement) {
    this.el.className = 'dcard dkart';
    this.el.hidden = true;
    root.append(this.el);
    this.el.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('.x')) this.el.hidden = true; });
  }
  get acik(): boolean { return !this.el.hidden; }
  goster(d: DurakKartVeri): void {
    const h = durakHtml(d);
    if (h !== this.html) this.el.innerHTML = this.html = h;
    this.el.hidden = false;
  }
  kapat(): void { this.el.hidden = true; }
}
