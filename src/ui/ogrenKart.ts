import { AKADEMI, type AkademiId } from '../data/akademi';
import { DERS_SIRASI, OGREN_KART, TURLAR, TUR_SIRASI, type TurId } from '../data/ogren';
import { OGRETICI_METIN } from '../data/ogretici';
import { T } from '../data/metinler';

export interface OgrenDurum {
  turlar: readonly string[];
  dersler: { has(id: string): boolean };
  /** Akıllı ışık yalnızca günümüzde var. */
  akilliVar: boolean;
  menuSoz: boolean;
}

/** Saf: bu ders bu şehirde açılabilir mi. */
export function dersAcik(id: AkademiId, d: Pick<OgrenDurum, 'akilliVar'>): boolean {
  return id !== 'sinyal' || d.akilliVar;
}

/** Saf: kartın içi (test edilir). */
export function ogrenHtml(d: OgrenDurum): string {
  const K = OGREN_KART;
  const satir = (veri: string, ikon: string, ad: string, ok: boolean, not = '') =>
    `<button ${veri} class="osec${ok ? ' ok' : ''}${not ? ' soluk' : ''}"><span>${ikon}</span><b>${ad}${not ? `<small>${not}</small>` : ''}</b>${ok ? '<i>✓</i>' : ''}</button>`;
  return `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${K.dugme}</h4><h5>${K.turlar}</h5><div class="oliste">`
    + TUR_SIRASI.map((t) => satir(`data-turac="${t}"`, TURLAR[t].ikon, TURLAR[t].ad, d.turlar.includes(t))).join('')
    + `</div><h5>${K.dersler}</h5><div class="oliste">`
    + DERS_SIRASI.map((id) => satir(`data-dersac="${id}"`, AKADEMI[id].ikon, AKADEMI[id].ad, d.dersler.has(id), dersAcik(id, d) ? '' : K.cagNot)).join('')
    + `</div><div class="oalt"><button data-ilk>${OGRETICI_METIN.yeniden}</button>`
    + `<button data-menusoz aria-pressed="${d.menuSoz}">🦉 ${K.menuSoz}: ${d.menuSoz ? K.acik : K.kapali}</button></div>`;
}

export interface OgrenActions {
  durum(): OgrenDurum;
  tur(id: TurId): void;
  ders(id: AkademiId): void;
  /** Ders bu çağda yok: nedeni okunur. */
  dersYok(): void;
  ilkAdimlar(): void;
  menuSoz(acik: boolean): void;
}

export class OgrenKart {
  readonly el = document.createElement('div');
  constructor(root: HTMLElement, private a: OgrenActions) {
    this.el.className = 'dcard lcard';
    this.el.hidden = true;
    root.append(this.el);
    this.el.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('button'), d = b?.dataset;
      if (!b || !d) return;
      if (b.classList.contains('x')) this.el.hidden = true;
      else if (d.turac) { this.el.hidden = true; a.tur(d.turac as TurId); }
      else if (d.dersac) {
        if (!dersAcik(d.dersac as AkademiId, a.durum())) { a.dersYok(); return; }
        this.el.hidden = true; a.ders(d.dersac as AkademiId);
      }
      else if ('ilk' in d) { this.el.hidden = true; a.ilkAdimlar(); }
      else if ('menusoz' in d) { a.menuSoz(!a.durum().menuSoz); this.ciz(); }
    });
  }

  ac(): void { this.ciz(); this.el.hidden = false; this.el.scrollTop = 0; }
  private ciz(): void { this.el.innerHTML = ogrenHtml(this.a.durum()); }
}
