import { KALEMLER } from '../data/butceRapor';
import { KASABA_KART, KASABA_METIN } from '../data/kasaba';
import { T } from '../data/metinler';
import type { ButceGun } from '../sim/vergi';

export type DurakButce = Pick<ButceGun, 'gelir' | 'gider' | 'calisan' | 'isyeri' | 'alisveris' | 'bakim' | 'indirim' | 'indirimOran' | 'yol'>;

/** Saf: okunan cümle. */
export const durakSoz = (n: number, b: DurakButce): string => { const D = KASABA_METIN.durak; return n === 0 ? D.gelir : n === 1 ? D.bakim : b.indirimOran > 0 ? D.denge : D.dengeBitti; };

/** Saf: durak kartının içi; her durak tek bir bütçe konusunu anlatır. */
export function durakHtml(n: number, nufus: number, b: DurakButce): string {
  const K = KASABA_KART.durak, f = (x: number) => Math.round(Math.abs(x)).toLocaleString('tr-TR');
  const satir = (ad: string, x: number, eksi = false) => `<div class="dsat"><span>${ad}</span><b>${Math.round(x) === 0 ? '0' : `${eksi ? '−' : '+'}${f(x)}`}</b></div>`;
  const kalem = (k: 'calisan' | 'isyeri' | 'alisveris' | 'indirim', x: number) => satir(`${KALEMLER[k].ikon} ${KALEMLER[k].ad}`, x);
  const net = b.gelir - b.gider;
  const satirlar = n === 0 ? kalem('calisan', b.calisan) + kalem('isyeri', b.isyeri) + kalem('alisveris', b.alisveris)
    : n === 1 ? satir(`➖ ${T.butce.bakim}`, b.bakim, true) + kalem('indirim', b.indirim) + satir(`➖ ${T.butce.yol}`, b.yol, true)
    : satir(`➕ ${T.butce.gelir}`, b.gelir) + satir(`➖ ${T.butce.gider}`, b.gider, true) + satir(T.butce.net, net, net < 0) + kalem('indirim', b.indirim);
  return `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${K.baslik(nufus)}</h4><p class="kkonu"><b>${K.konu[n]}</b> <small>(${T.butce.gunluk.toLowerCase()})</small></p>${satirlar}<p class="knot">${durakSoz(n, b)}</p><button class="ogit" data-butce>${K.butce}</button>`;
}

/** Kasaba dönemi durak kartı (SORULAR 294, 2. adım): 100, 250 ve 500 kişide bir kez kendiliğinden açılır. */
export class KasabaKart {
  readonly el = document.createElement('div');
  onButce: () => void = () => {};
  constructor(root: HTMLElement) {
    this.el.className = 'dcard dkart kaskart';
    this.el.hidden = true;
    root.append(this.el);
    this.el.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('.x')) this.el.hidden = true;
      else if (t.closest('[data-butce]')) { this.el.hidden = true; this.onButce(); }
    });
  }
  ac(n: number, nufus: number, b: DurakButce): void { this.el.innerHTML = durakHtml(n, nufus, b); this.el.hidden = false; this.el.scrollTop = 0; }
}
