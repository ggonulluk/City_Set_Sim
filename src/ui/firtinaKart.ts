import { FIRTINA, FIRTINA_KART as K, FIRTINA_METIN as M } from '../data/firtina';
import { T } from '../data/metinler';
import { firtinaBilgi, type FirtinaBilgi } from '../sim/firtina';
import { havaTahmini, type TahminDilim } from '../sim/uzay';
import type { World } from '../sim/world';
import { tahminHtml } from './uzayKart';

export interface FirtinaKartVeri extends FirtinaBilgi { tahmin: TahminDilim[]; /** Çağda teknoloji merkezi yok. */ eski: boolean;
  /** Vapuru olan şehirde seferler: işliyor, oyuncu durdurdu ya da fırtınada bekliyor. */
  vapur?: 'acik' | 'durdu' | 'bekliyor' }

/** Kartın verisi; bilinen fırtına yoksa null. Tahmin yalnızca şehrin görebildiği kadar ileri gider. */
export function firtinaVeri(w: World): FirtinaKartVeri | null {
  const b = firtinaBilgi(w);
  return b && { ...b, tahmin: havaTahmini(w, FIRTINA.onceden[b.kaynak]), eski: w.cag !== 'gunumuz', ...(w.firtinaVapur ? { vapur: b.hal === 'suruyor' ? 'bekliyor' as const : w.vapurDur === b.bas ? 'durdu' as const : 'acik' as const } : {}) };
}

/** Kartın cümlesi (okunan da budur). */
export const firtinaCumle = (v: Pick<FirtinaKartVeri, 'hal' | 'kar' | 'kaynak' | 'eski'>): string =>
  v.hal === 'suruyor' ? (v.kar ? M.basladiKar : M.basladi) : M.ogut[v.eski ? 'eski' : v.kaynak];

/** Vapur satırının cümlesi; vapuru olmayan şehirde yok. */
export const vapurCumle = (v: Pick<FirtinaKartVeri, 'vapur'>): string => v.vapur ? M.vapur[v.vapur === 'acik' ? 'sor' : v.vapur] : '';

const vapurHtml = (v: FirtinaKartVeri): string => !v.vapur ? '' : `<div class="fvapur"><span>${vapurCumle(v)}</span>${v.vapur === 'bekliyor' ? '' : `<button class="ogit" data-vapur="${v.vapur === 'acik' ? 1 : 0}">${v.vapur === 'acik' ? K.durdur : K.baslat}</button>`}</div>`;

/** Saf: kartın içi (test edilir). */
export const firtinaHtml = (v: FirtinaKartVeri): string =>
  `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${v.kar ? K.ikonKar : K.ikon} ${(v.kar ? K.baslikKar : K.baslik)[v.hal]}</h4>`
  + tahminHtml(v.tahmin) + `<div class="fsev ${v.seviye}">${K.seviye[v.seviye]}</div>${vapurHtml(v)}<p class="knot">${firtinaCumle(v)}</p>`;

/** SORULAR 262: üst şeritteki uyarı düğmesi ve kartı. Kart kendiliğinden açılmaz, oyunu bölmez. */
export class FirtinaKart {
  readonly el = document.createElement('div');
  /** Oyuncu kartı açtı: cümle okunur (main bağlar). */
  onAc: (cumle: string) => void = () => {};
  /** Seferleri durdur (true) ya da başlat (main bağlar). */
  onVapur: (durdur: boolean) => void = () => {};
  private html = '';
  private veri: FirtinaKartVeri | null = null;
  /** Kartı açılmış fırtına: düğme artık zıplamaz. */
  private goruldu = -1;
  constructor(root: HTMLElement, private dugme: HTMLButtonElement) {
    this.el.className = 'dcard dkart firkart';
    this.el.hidden = true;
    root.append(this.el);
    this.el.addEventListener('click', (e) => { const b = e.target as HTMLElement, v = b.closest<HTMLElement>('[data-vapur]'); if (b.closest('.x')) this.kapat(); else if (v) this.onVapur(v.dataset.vapur === '1'); });
    dugme.addEventListener('click', () => {
      if (this.acik) { this.kapat(); return; }
      if (!this.veri) return;
      this.goruldu = this.veri.bas;
      this.el.hidden = false;
      this.guncelle(this.veri);
      this.onAc(this.veri.vapur === 'acik' ? vapurCumle(this.veri) : firtinaCumle(this.veri));
    });
  }
  get acik(): boolean { return !this.el.hidden; }
  guncelle(v: FirtinaKartVeri | null): void {
    this.veri = v;
    this.dugme.hidden = !v;
    if (!v) { this.kapat(); return; }
    const ikon = v.kar ? K.ikonKar : K.ikon;
    if (this.dugme.textContent !== ikon) this.dugme.textContent = ikon;
    this.dugme.classList.toggle('sari', v.seviye === 'sari');
    this.dugme.classList.toggle('yeni', this.goruldu !== v.bas);
    if (!this.acik) return;
    const h = firtinaHtml(v);
    if (h !== this.html) this.el.innerHTML = this.html = h;
  }
  kapat(): void { this.el.hidden = true; }
}
