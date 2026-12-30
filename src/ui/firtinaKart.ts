import { FIRTINA, FIRTINA_KART as K, FIRTINA_METIN as M } from '../data/firtina';
import { hizmetAd } from '../data/hizmetler';
import { T } from '../data/metinler';
import { firtinaBilgi, type FirtinaBilgi } from '../sim/firtina';
import { havaTahmini, type TahminDilim } from '../sim/uzay';
import { ONLEMLER, type FirtinaSonuc, type SuOnlem } from '../sim/suBasan';
import type { World } from '../sim/world';
import { tahminHtml } from './uzayKart';

export interface FirtinaKartVeri extends FirtinaBilgi { tahmin: TahminDilim[]; /** Çağda teknoloji merkezi yok. */ eski: boolean;
  /** Vapuru olan şehirde seferler: işliyor, oyuncu durdurdu ya da fırtınada bekliyor. */
  vapur?: 'acik' | 'durdu' | 'bekliyor';
  /** Rüzgâr gülleri; `ad`: çağdaki adı. */
  gul?: { hepsi: number; durdu: number; yetisir: number; istek: boolean; yetmez: boolean; ad: string };
  /** Bilinen su basan yollar; `suda`: su geldi. */
  su?: { no: number; kare: number; kapali: boolean; onlem: SuOnlem; kum?: { hal: 'yok' | 'gec' | 'dizili'; saat: number; fiyat: number } }[]; suda?: boolean }

/** Kartın verisi; bilinen fırtına yoksa null. Tahmin yalnızca şehrin görebildiği kadar ileri gider. */
export function firtinaVeri(w: World): FirtinaKartVeri | null {
  const b = firtinaBilgi(w), su = b ? w.suBilinen : [];
  return b && { ...b, tahmin: havaTahmini(w, FIRTINA.onceden[b.kaynak]), eski: w.cag !== 'gunumuz', ...(w.firtinaVapur ? { vapur: b.hal === 'suruyor' ? 'bekliyor' as const : w.vapurDur === b.bas ? 'durdu' as const : 'acik' as const } : {}),
    ...(b && w.gulBilgi() ? { gul: { ...w.gulBilgi()!, ad: hizmetAd('ruzgar', w.cag) } } : {}),
    ...(su.length ? { su: su.map((y) => ({ no: y.no, kare: y.kareler.length, kapali: w.suKapali.has(y.no), onlem: w.suOnlem(y), ...(w.kumBilgi(y) ? { kum: w.kumBilgi(y)! } : {}) })), suda: !!w.suda } : {}) };
}

/** Kartın cümlesi (okunan da budur). */
export const firtinaCumle = (v: Pick<FirtinaKartVeri, 'hal' | 'kar' | 'kaynak' | 'eski'>): string =>
  v.hal === 'suruyor' ? (v.kar ? M.basladiKar : M.basladi) : M.ogut[v.eski ? 'eski' : v.kaynak];

/** Vapur satırının cümlesi; vapuru olmayan şehirde yok. */
export const vapurCumle = (v: Pick<FirtinaKartVeri, 'vapur'>): string => v.vapur ? M.vapur[v.vapur === 'acik' ? 'sor' : v.vapur] : '';

const vapurHtml = (v: FirtinaKartVeri): string => !v.vapur ? '' : `<div class="fvapur"><span>${vapurCumle(v)}</span>${v.vapur === 'bekliyor' ? '' : `<button class="ogit" data-vapur="${v.vapur === 'acik' ? 1 : 0}">${v.vapur === 'acik' ? K.durdur : K.baslat}</button>`}</div>`;

const gulHtml = (v: FirtinaKartVeri): string => {
  const g = v.gul, G = K.gul;
  if (!g || (v.hal === 'geliyor' && !g.istek && !g.yetisir)) return '';
  const durum = g.istek ? ` · ${G.hal(g.durdu, g.hepsi)}` : '';
  return `<div class="fvapur"><b>${G.baslik(g.ad)}${durum}</b>` + (v.hal === 'suruyor' ? '' : `<br><span>${g.istek ? M.gul.durdu : M.gul.sor}</span>${!g.istek && g.yetmez ? `<br><small>${G.yetmez}</small>` : ''}<button class="ogit" data-gul="${g.istek ? 0 : 1}">${g.istek ? G.vazgec : G.durdur(g.yetisir, g.hepsi)}</button>`) + '</div>';
};
const onlemHtml = (o: SuOnlem): string => !FIRTINA.onlem.acik ? '' : `<small class="r${o.risk}">${K.risk[o.risk]} ${ONLEMLER.map((x) => `<i class="${o[x] ? 'var' : ''}" title="${K.onlemAd[x]}">${K.onlem[x]}${o[x] ? '✅' : ''}</i>`).join('')}</small>`;
const onlemDugme = `<button class="ogit" data-onlem="1">${K.kur}</button>`;
/** Kapatılmamış, önlemi de yetmeyen yer var mı. */
const suAcik = (v: Pick<FirtinaKartVeri, 'su'>): boolean => !!v.su?.some((y) => !y.kapali && y.onlem.risk > 0 && y.kum?.hal !== 'dizili');
const kumHtml = (y: NonNullable<FirtinaKartVeri['su']>[number]): string => !y.kum || y.kum.hal === 'dizili' ? '' : y.kum.hal === 'yok' ? `<button class="ogit fkum" data-kum="${y.no}">${K.kum(y.kum.fiyat)}</button>` : `<small class="fkumgec">${K.kumGec}</small>`;
const suHtml = (v: FirtinaKartVeri): string => !v.su ? '' : `<div class="fvapur fsu"><b>${K.suBaslik[v.suda ? 'suda' : 'once']}</b>`
  + v.su.map((y, n) => `<div><button class="fgit" data-sugit="${y.no}" aria-label="${K.git}">📍</button><span>${K.suYer(n + 1, y.kare)}${onlemHtml(y.onlem)}</span>${y.kum?.hal === 'dizili' ? `<em>${K.kumHal(y.kum.saat)}</em>` : y.onlem.risk ? `<button class="ogit" data-su="${y.no}" data-on="${y.kapali ? 0 : 1}">${y.kapali ? K.ac : K.kapat}</button>` : `<em>${K.korunur}</em>`}</div>${kumHtml(y)}`).join('')
  + (suAcik(v) ? `<span>${M.su.sor}</span>` : v.su.every((y) => !y.onlem.risk) ? `<span>${M.onlem.korur}</span>` : '')
  + (FIRTINA.onlem.acik && v.su.some((y) => y.onlem.risk) ? onlemDugme : '') + '</div>';

/** Sonuç kartının cümlesi (okunan da budur). */
export function sonucCumle(s: FirtinaSonuc): string {
  if (s.kalan) return s.kapatilan === s.yer ? M.sonuc.gec : M.sonuc.kalan;
  if (s.gul?.ariza) return s.gul.bagli ? M.gul.gec : M.gul.kirildi;
  if (s.yer > s.kapatilan) return M.sonuc.sans;
  return s.vapur === 'kaptan' ? M.vapur.islak : s.kum ? M.kum.korudu : s.korunan ? M.onlem.korudu : s.gul && !s.vapur && !s.yer ? M.gul.korudu : M.sonuc.iyi;
}
/** Saf: biten fırtınanın özeti. */
export function sonucHtml(s: FirtinaSonuc): string {
  const R = K.sonuc, satir = (a: string, b: string) => `<div class="fsatir"><span>${a}</span><b>${b}</b></div>`;
  return `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${R.baslik}</h4>${s.vapur ? satir(R.vapur, R[s.vapur]) : ''}`
    + (s.korunan > (s.kum ?? 0) ? satir(R.korunan, `${s.korunan - (s.kum ?? 0)} / ${s.korunan + s.yer}`) : '') + (s.kum ? satir(R.kum, `${s.kum} / ${s.korunan + s.yer}`) : '')
    + (s.yer ? satir(R.yol, `${s.kapatilan} / ${s.yer}`) + satir(R.araba, s.kalan ? String(s.kalan) : R.yok) + (s.gider ? satir(R.gider, `−${s.gider.toLocaleString('tr-TR')}`) : '') : '')
    + (s.gul ? (s.gul.bagli ? satir(R.gul, String(s.gul.bagli)) : '') + satir(R.ariza, s.gul.ariza ? String(s.gul.ariza) : R.yok) + (s.gul.onarim ? satir(R.onarim, `−${s.gul.onarim.toLocaleString('tr-TR')}`) : '') : '')
    + `<p class="knot">${sonucCumle(s)}</p>${s.yer && FIRTINA.onlem.acik ? onlemDugme : ''}`;
}

/** Saf: kartın içi (test edilir). */
export const firtinaHtml = (v: FirtinaKartVeri): string =>
  `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${v.kar ? K.ikonKar : K.ikon} ${(v.kar ? K.baslikKar : K.baslik)[v.hal]}</h4>`
  + tahminHtml(v.tahmin) + `<div class="fsev ${v.seviye}">${K.seviye[v.seviye]}</div>${vapurHtml(v)}${gulHtml(v)}${suHtml(v)}<p class="knot">${firtinaCumle(v)}</p>`;

/** SORULAR 262: üst şeritteki uyarı düğmesi ve kartı. Kart kendiliğinden açılmaz, oyunu bölmez. */
export class FirtinaKart {
  readonly el = document.createElement('div');
  /** Oyuncu kartı açtı: cümle okunur (main bağlar). */
  onAc: (cumle: string) => void = () => {};
  /** Seferleri durdur (true) ya da başlat (main bağlar). */
  onVapur: (durdur: boolean) => void = () => {};
  /** Yolu kapat (true) ya da aç; yola git (main bağlar). */
  onSu: (no: number, kapat: boolean) => void = () => {};
  /** Rüzgâr güllerini durdur (true) ya da vazgeç. */
  onGul: (durdur: boolean) => void = () => {};
  /** Kum torbası ekibini çağır. */
  onKum: (no: number) => void = () => {};
  onSuGit: (no: number) => void = () => {};
  /** Önlem al: eksik önlemin aracına götür. */
  onOnlem: () => void = () => {};
  private sonuc: FirtinaSonuc | null = null;
  private html = '';
  private veri: FirtinaKartVeri | null = null;
  /** Kartı açılmış fırtına: düğme artık zıplamaz. */
  private goruldu = '';
  constructor(root: HTMLElement, private dugme: HTMLButtonElement) {
    this.el.className = 'dcard dkart firkart';
    this.el.hidden = true;
    root.append(this.el);
    this.el.addEventListener('click', (e) => { const b = e.target as HTMLElement, v = b.closest<HTMLElement>('[data-vapur]'), s = b.closest<HTMLElement>('[data-su]'), g = b.closest<HTMLElement>('[data-sugit]'); const q = b.closest<HTMLElement>('[data-kum]'), r = b.closest<HTMLElement>('[data-gul]'); if (b.closest('.x')) this.kapat(); else if (r) this.onGul(r.dataset.gul === '1'); else if (q) this.onKum(+q.dataset.kum!); else if (b.closest('[data-onlem]')) this.onOnlem(); else if (s) this.onSu(+s.dataset.su!, s.dataset.on === '1'); else if (g) this.onSuGit(+g.dataset.sugit!); else if (v) this.onVapur(v.dataset.vapur === '1'); });
    dugme.addEventListener('click', () => {
      if (this.acik) { this.kapat(); return; }
      this.ac();
    });
  }
  ac(): void {
    const v = this.veri, s = this.sonuc;
    if (!v && !s) return;
    this.goruldu = this.iz();
    this.el.hidden = false;
    this.guncelle(v, s);
    this.onAc(!v ? sonucCumle(s!) : v.vapur === 'acik' ? vapurCumle(v) : suAcik(v) ? M.su.sor : v.su && v.hal === 'geliyor' ? (v.su.every((y) => !y.onlem.risk) ? M.onlem.korur : firtinaCumle(v)) : firtinaCumle(v));
  }
  private iz(): string { return this.veri ? `${this.veri.bas}` : this.sonuc ? `s${this.sonuc.bas}` : ''; }
  get acik(): boolean { return !this.el.hidden; }
  /** `s`: biten fırtınanın özeti; yeni bir fırtına biliniyorsa o gösterilir. */
  guncelle(v: FirtinaKartVeri | null, s: FirtinaSonuc | null = null): void {
    this.veri = v; this.sonuc = s;
    this.dugme.hidden = !v && !s;
    if (!v && !s) { this.kapat(); return; }
    const ikon = !v ? K.sonuc.ikon : v.kar ? K.ikonKar : K.ikon;
    if (this.dugme.textContent !== ikon) { this.dugme.textContent = ikon; this.dugme.setAttribute('aria-label', v ? K.dugme : K.sonuc.dugme); }
    this.dugme.classList.toggle('sari', !v || v.seviye === 'sari');
    this.dugme.classList.toggle('yeni', this.goruldu !== this.iz());
    if (!this.acik) return;
    const h = v ? firtinaHtml(v) : sonucHtml(s!);
    if (h !== this.html) this.el.innerHTML = this.html = h;
  }
  kapat(): void { this.el.hidden = true; }
}
