import { ARSA, ARSA_KART as K, ARSA_SOZ as M } from '../data/arsa';
import { T } from '../data/metinler';
import { BINALAR } from '../data/binalar';
import { arsaFiyat, arsaSecenekler, arsaYuku, bosKaybi, zorlanma, type Arsa, type ArsaFiyat, type ArsaRed, type ArsaSecenek } from '../sim/arsa';
import type { World } from '../sim/world';

export interface ArsaYer { i: number; j: number; n: number }
export interface ArsaKartVeri extends ArsaYer { fiyat: ArsaFiyat; kisi: number; alici: [ArsaSecenek, ArsaSecenek]; /** 0 rahat, 1 doluyor, 2 dolu. */ zor: 0 | 1 | 2; kisiKat: number; hak: number; bosYer: number }
export interface SatilmisVeri { arsa: Arsa; ay: number; gider: number }

const f = (x: number) => Math.round(x).toLocaleString('tr-TR');
const isaret = (x: number) => (Math.round(x) > 0 ? '+' : Math.round(x) < 0 ? '−' : '') + f(Math.abs(x));
const kat = (x: number) => `× ${x.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}`;
const satir = (a: string, b: string) => `<div class="fsatir"><span>${a}</span><b>${b}</b></div>`;
const x = `<button class="x" aria-label="${T.secim.kapat}">✖</button>`;

export function arsaVeri(w: World, y: ArsaYer): ArsaKartVeri {
  const fiyat = arsaFiyat(w, y.i, y.j, y.n), z = zorlanma(w);
  return { ...y, fiyat, kisi: y.n * y.n * BINALAR[fiyat.bolge][2].kapasite, alici: arsaSecenekler(w, y.i, y.j, y.n), zor: z < 1 / 3 ? 0 : z < 2 / 3 ? 1 : 2, kisiKat: w.population,
    hak: ARSA.yilda - (w.arsaYil === w.year ? w.arsaSay : 0), bosYer: ARSA.enCok - w.arsalar.length };
}
export const satilmisVeri = (w: World, a: Arsa): SatilmisVeri =>
  ({ arsa: a, ay: w.day - a.gun, gider: a.kuruldu ? arsaYuku(w, a) : a.bekleten ? bosKaybi(w, a, w.budgetPerDay().birim) : 0 });

/** Arsa neden satılamaz (okunan cümle). */
export const arsaRedSoz = (r: ArsaRed): string => M.red[r];

const kutu = (s: ArsaSecenek) => `<div class="akutu"><div class="al"><small>${K.bugun}</small><b>+${f(s.bedel)}</b></div><div class="${s.aylik < 0 ? 've' : 'al'}"><small>${s.bekleten ? K.bosken : K.ay}</small><b>${isaret(s.aylik)}</b></div></div>`;
const ad = (v: ArsaKartVeri, s: ArsaSecenek) => (s.bekleten ? K.alici.bekleten : K.alici.kuran[v.fiyat.bolge]);

/** Saf: iki alıcı yan yana. Hangisinin iyi olduğu söylenmez: 24 aylık hesap uzun vadeyi tutmuyor (ölçüm planda). */
export function arsaHtml(v: ArsaKartVeri): string {
  const F = v.fiyat, A = ARSA.fiyat, uzak = (A.merkez - F.konum) / (A.merkez - A.kenar);
  return `${x}<h4>${K.baslik} · ${K.boy(v.n)}</h4>`
    + v.alici.map((s) => `<div class="alici"><b>${ad(v, s)}</b>${kutu(s)}<button class="ogit" data-alici="${s.bekleten ? 1 : 0}">${K.incele}</button></div>`).join('')
    + `<details><summary>${K.nasil}</summary>${satir(K.buyukluk, K.kare(v.n * v.n, A.kare))}${satir(K.konum, `${K.konumAd[uzak < 1 / 3 ? 0 : uzak < 2 / 3 ? 1 : 2]}, ${kat(F.konum)}`)}`
    + satir(K.tur, `${F.plansiz ? K.plansiz : K.bolge[F.bolge]}, ${kat(F.bolgeKat)}`) + satir(K.sehir, `${f(v.kisiKat)}, ${kat(F.sehir)}`)
    + satir(K.donem, `${K.donemAd[F.donem < 0.97 ? 0 : F.donem > 1.03 ? 2 : 1]}, ${kat(F.donem)}`) + satir(K.bedel, `${f(F.bedel)} 🪙`) + '</details>'
    + `<p class="anot">${K.hak(v.hak, ARSA.yilda, v.bosYer)}</p>`;
}
/** Saf: seçilen alıcının ayrıntısı ve satış düğmesi. */
export function aliciHtml(v: ArsaKartVeri, bekleten: boolean): string {
  const kur = v.alici[0], s = v.alici[+bekleten], ayOnce = bekleten ? (ARSA.bekle[0] + ARSA.bekle[1]) / 2 : ARSA.insaat;
  // Bekleyen ayların gideri düşülünce kalan parayı yapının gideri kaç ayda bitirir
  const kalan = s.bedel + (bekleten ? s.aylik * ayOnce : 0), ay = kur.aylik < 0 ? (kalan > 0 ? ayOnce + Math.ceil(kalan / -kur.aylik) : Math.ceil(s.bedel / -s.aylik)) : 0;
  const kurulu = satir(K.gelen[v.fiyat.bolge], `+${f(v.kisi)}`) + satir(K.vergi, isaret(kur.aylik + kur.yuk)) + satir(K.yuk, isaret(-kur.yuk));
  return `${x}<h4>${ad(v, s)}</h4>${kutu(s)}`
    + (bekleten ? satir(K.cevre, isaret(s.aylik)) + satir(K.kurunca, K.sure(ARSA.bekle[0], ARSA.bekle[1])) : '') + kurulu + satir(K.ayda, `${isaret(kur.aylik)} 🪙`)
    + `<p class="knot fazla">${bekleten ? M.bekleten : M.kuran}. ${M.zor[v.zor]}.</p><p class="anot">${ay ? K.biter(ay) : K.bitmez} ${K.uyari}</p>`
    + `<button class="ogit asat" data-sat="${+bekleten}">${K.sat(f(s.bedel))}</button><button class="ogit" data-geri="1">${K.geri}</button>`;
}
export function satilmisHtml(v: SatilmisVeri): string {
  const a = v.arsa;
  return `${x}<h4>${K.satilmis}</h4><p class="anot">${K.hal(K.yapi[a.bolge], v.ay, a.kuruldu, a.bekleten)}</p>${satir(K.aldigin, `${f(a.bedel)} 🪙`)}${satir(K.odedigin, `${f(a.odenen)} 🪙`)}`
    + satir(K.buAy, v.gider ? `${isaret(-v.gider)} 🪙` : K.hic) + `<p class="knot fazla">${M.kilitli}.</p>`;
}

/** Arsa satışı kartı (SORULAR 315, 2. adım): yer seçilince iki alıcı, satılmış arsaya dokununca durumu. */
export class ArsaKart {
  readonly el = document.createElement('div');
  onSoz: (s: string) => void = () => {};
  onSat: (y: ArsaYer, bekleten: boolean) => void = () => {};
  private yer: ArsaYer | null = null;
  private no = 0;
  private alici: 0 | 1 | null = null;
  private html = '';
  constructor(root: HTMLElement, private dunya: () => World) {
    this.el.className = 'dcard dkart firkart arsakart';
    this.el.hidden = true;
    root.append(this.el);
    this.el.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('button');
      if (!b) return;
      if (b.classList.contains('x')) this.kapat();
      else if (b.dataset.alici) { this.alici = Number(b.dataset.alici) as 0 | 1; this.guncelle(); this.el.scrollTop = 0; this.onSoz(this.alici ? M.bekleten : M.kuran); }
      else if (b.dataset.geri) { this.alici = null; this.guncelle(); this.el.scrollTop = 0; }
      else if (b.dataset.sat && this.yer) this.onSat(this.yer, b.dataset.sat === '1');
    });
  }
  get acik(): boolean { return !this.el.hidden; }
  /** Kart açıkken haritada parlayacak yer. */
  get secili(): ArsaYer | null { return this.acik ? this.yer ?? this.dunya().arsalar.find((a) => a.no === this.no) ?? null : null; }
  ac(y: ArsaYer): void { this.yer = y; this.no = 0; this.alici = null; this.goster(); this.onSoz(M.sor); }
  satilmis(a: Arsa): void { this.yer = null; this.no = a.no; this.goster(); this.onSoz(M.kilitli); }
  private goster(): void { this.html = ''; this.el.hidden = false; this.el.scrollTop = 0; this.guncelle(); }
  /** Sayılar şehirle değişir; yer artık satılamıyorsa kart kapanır. */
  guncelle(): void {
    if (!this.acik) return;
    const w = this.dunya(), a = this.no ? w.arsalar.find((q) => q.no === this.no) : undefined;
    if (this.yer ? w.arsaNeden(this.yer.i, this.yer.j, this.yer.n) : !a) { this.kapat(); return; }
    const v = this.yer ? arsaVeri(w, this.yer) : null, h = v ? (this.alici === null ? arsaHtml(v) : aliciHtml(v, this.alici === 1)) : satilmisHtml(satilmisVeri(w, a!));
    if (h === this.html) return;
    const acik = this.el.querySelector('details')?.open ?? false;
    this.el.innerHTML = this.html = h;
    const d = this.el.querySelector('details'); if (d) d.open = acik;
  }
  kapat(): void { this.el.hidden = true; this.yer = null; this.no = 0; this.alici = null; }
}
