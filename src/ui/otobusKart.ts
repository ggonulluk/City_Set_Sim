import { T } from '../data/metinler';
import { OTOBUSLERIM as O, OTOBUSLERIM_KART as K, OTOBUSLERIM_METIN as M } from '../data/otobuslerim';
import type { OtobusBilgi } from '../sim/otobuslerim';

/** Saf: kartın içi (test edilir). */
export function otobusHtml(b: OtobusBilgi): string {
  const satir = (ad: string, deger: string) => `<div class="dsat"><span>${ad}</span><b>${deger}</b></div>`;
  const not = `<p class="knot${b.hal === 'az' || b.hal === 'sinir' || b.hal === 'kalabalik' ? ' az' : ''}">${K.yuz[b.hal]} ${M.hal[b.hal]}</p>`;
  const bas = `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>🚌 ${K.baslik}</h4>`;
  if (b.hal === 'yok') return bas + not;
  const pay = Math.min(100, Math.round(b.karsilanan * 100));
  return bas
    + `<div class="okip"><button data-kip="kendi" aria-pressed="${!b.ben}">${K.kendi}</button><button data-kip="ben" aria-pressed="${b.ben}">${K.ben}</button></div>`
    + `<div class="dsat osay"><span>${K.sayi}</span><b><button data-oto="-1" aria-label="${K.azalt}"${!b.ben || b.n <= O.enAz ? ' disabled' : ''}>➖</button><i>${b.n}</i><button data-oto="1" aria-label="${K.ekle}"${!b.ben || b.n >= b.enCok ? ' disabled' : ''}>➕</button></b></div>`
    + `<small>${K.sinir(b.belediye, b.enCok, b.oneri)}</small>`
    + satir(K.karsilanan, `%${pay}`) + `<div class="obar"><i style="width:${pay}%"></i></div>`
    + satir(`🚗 ${K.araba}`, String(b.araba))
    + (b.gider === null ? '' : satir(`🪙 ${K.gider}`, b.gider ? `−${b.gider}` : '0'))
    + not
    + (b.kalabalik < 0 ? '' : `<div class="dsat"><span>🚏 ${K.enKalabalik}</span><button class="ogit" data-git>${K.goster}</button></div>`);
}

export interface OtobusEylem { kip(ben: boolean): void; ayar(d: number): void; goster(): void }

/** 🚌 Otobüslerim kartı (SORULAR 233): durak kartından ve trafik danışmanından açılır. */
export class OtobusKart {
  readonly el = document.createElement('div');
  private html = '';
  constructor(root: HTMLElement, a: OtobusEylem) {
    this.el.className = 'dcard dkart okart';
    this.el.hidden = true;
    root.append(this.el);
    this.el.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('button');
      if (!b) return;
      if (b.classList.contains('x')) this.kapat();
      else if (b.dataset.kip) a.kip(b.dataset.kip === 'ben');
      else if (b.dataset.oto) a.ayar(Number(b.dataset.oto));
      else if ('git' in b.dataset) a.goster();
    });
  }
  get acik(): boolean { return !this.el.hidden; }
  goster(b: OtobusBilgi): void {
    const h = otobusHtml(b);
    if (h !== this.html) this.el.innerHTML = this.html = h;
    this.el.hidden = false;
  }
  kapat(): void { this.el.hidden = true; }
}
