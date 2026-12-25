import { SURUS_KART as K } from '../data/surus';
import { T } from '../data/metinler';

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export interface SurusOk { kare: number; x: number; y: number; aci: number; tus: number; secili: boolean; geri: boolean }
export interface SurusIgne { ikon: string; ad: string; x: number; y: number; gezildi: boolean; no: number }
export interface SurusKartDurum { yerler: { ikon: string; ad: string; gezildi: boolean }[]; metin: string; bitti: boolean; serbest: boolean }
export interface SurusActions { sec(kare: number): void; geri(): void; igne(no: number): void; birak(): void; don(): void; tekrar(): void; oku(t: string): void }

/** Sürüş kartı, haritadaki yön okları, gezilecek yerlerin iğneleri ve bisikletlinin işareti. */
export class SurusKart {
  readonly el = document.createElement('div');
  private kat = document.createElement('div');
  private oklar: HTMLButtonElement[] = [];
  private igneler: HTMLButtonElement[] = [];
  private isaret = document.createElement('div');
  private anahtar = '';
  private metin = '';
  /** Fareyle oynanıyorsa oklarda hangi tuş olduğu da yazar. */
  readonly klavye = matchMedia('(pointer: fine)').matches;

  constructor(private root: HTMLElement, a: SurusActions) {
    this.el.className = 'tkcard srcard'; this.kat.className = 'srkat';
    for (let n = 0; n < 4; n++) {
      const b = document.createElement('button');
      b.className = 'srok'; b.hidden = true;
      b.innerHTML = '<svg viewBox="0 0 64 48"><path d="M4 15H36V4L60 24 36 44V33H4Z"/></svg><i></i>';
      b.addEventListener('click', () => (b.dataset.geri ? a.geri() : a.sec(Number(b.dataset.kare))));
      this.oklar.push(b);
    }
    for (let n = 0; n < 3; n++) {
      const b = document.createElement('button');
      b.className = 'srigne'; b.hidden = true;
      b.addEventListener('click', () => a.igne(n));
      this.igneler.push(b);
    }
    this.isaret.className = 'srisaret'; this.isaret.innerHTML = '<span>🚲</span>';
    this.kat.append(...this.igneler, ...this.oklar, this.isaret);
    this.kat.hidden = this.el.hidden = true;
    root.prepend(this.kat); // kartların altında
    root.append(this.el);
    this.el.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('button');
      if (!b) { a.oku(this.metin); return; }
      if ('birak' in b.dataset) a.birak(); else if ('don' in b.dataset) a.don(); else if ('tekrar' in b.dataset) a.tekrar();
    });
  }

  goster(d: SurusKartDurum | null): void {
    this.root.classList.toggle('suruste', !!d);
    this.kat.hidden = this.el.hidden = !d;
    if (!d) { this.anahtar = ''; return; }
    const anahtar = JSON.stringify(d);
    if (anahtar === this.anahtar) return;
    this.anahtar = anahtar; this.metin = d.metin;
    this.el.innerHTML = `<div class="tkh"><span class="tki">🚲</span><b>${K.baslik}</b><span class="sryer">${d.yerler.map((y) => `<i class="${y.gezildi ? 'tam' : ''}" title="${esc(y.ad)}">${y.gezildi ? '✅' : y.ikon}</i>`).join('')}</span>`
      + `<button data-birak class="x">${d.bitti ? K.tamam : K.birak}</button></div><p>${esc(d.metin)}</p>`
      + (d.bitti ? `<button class="srbuyuk" data-tekrar>🚲 ${K.tekrar}</button>` : d.serbest ? `<button class="srbuyuk" data-don>🚲 ${K.don}</button>` : `<small>${this.klavye ? K.klavye : K.dokunma}</small>`);
    this.el.setAttribute('aria-label', T.secim.kapat && K.baslik);
  }

  /** Her karede: ekran pikselleri. */
  konumla(oklar: SurusOk[], igneler: SurusIgne[], ben: [number, number]): void {
    this.oklar.forEach((b, n) => {
      const o = oklar[n];
      b.hidden = !o;
      if (!o) return;
      b.dataset.kare = String(o.kare);
      if (o.geri) b.dataset.geri = '1'; else delete b.dataset.geri;
      b.className = `srok${o.secili ? ' secili' : ''}${o.geri ? ' geri' : ''}`;
      b.setAttribute('aria-label', o.geri ? K.geri : K.ok);
      b.style.transform = `translate(${Math.round(o.x)}px, ${Math.round(o.y)}px)`;
      (b.firstChild as SVGElement).style.transform = `rotate(${Math.round(o.aci)}deg)`;
      b.lastChild!.textContent = this.klavye ? '↑→↓←'[o.tus] : '';
    });
    // Aynı köşede toplanan iğneler üst üste binmesin
    const acik = igneler.filter((g) => !g.gezildi);
    acik.forEach((g, n) => { for (const o of acik.slice(0, n)) if (Math.hypot(g.x - o.x, g.y - o.y) < 56) g.x = o.x + (o.x > innerWidth / 2 ? -58 : 58); });
    this.igneler.forEach((b, n) => {
      const g = igneler[n];
      b.hidden = !g || g.gezildi;
      if (!g || g.gezildi) return;
      if (b.textContent !== g.ikon) { b.textContent = g.ikon; b.setAttribute('aria-label', g.ad); }
      b.style.transform = `translate(${Math.round(g.x)}px, ${Math.round(g.y)}px)`;
    });
    this.isaret.style.transform = `translate(${Math.round(ben[0])}px, ${Math.round(ben[1])}px)`;
  }
}
