import { T } from '../data/metinler';
import { YASLAR, YAS_KAPILI, YAS_METIN, type Yas } from '../data/yas';
import { MERKEZ_KART } from '../data/merkez';
import { TUR_METIN, yasTuru, type OyunTuru } from '../data/oyunTuru';
import { turKartlari } from './turKart';
import { ebeveynSorusu } from './ayarlar';

/** Başlangıç ekranındaki "Devam et" kartının bilgisi (son şehir). */
export interface DevamBilgi {
  ad?: string;
  nufus: number;
  gun: number;
  thumb?: string;
}

export interface BaslangicActions {
  devam(): void;
  /** Şehrim panelini ilgili bölümüyle aç. */
  yeni(): void;
  sehirlerim(): void;
  ayarlar(): void;
  /** Görev Merkezi (SORULAR 160): hazır şehirde oynanır, bu şehre dokunmaz. */
  merkez(): void;
  /** Yaş aralığı (SORULAR 164): seçilmediyse null. */
  yas(): Yas | null;
  setYas(y: Yas): void;
  /** Oyun türü (SORULAR 200): boş şehrin şimdiki türü ve seçim. */
  tur(): OyunTuru | null;
  setTur(t: OyunTuru): void;
}

const B = T.baslangic;
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * Başlangıç ekranı (Not 60, 2. adım, taslak A): son şehir arkada görünür, ortada kart.
 * Büyük ▶ Devam et (son şehrin resmi, adı, nüfusu) ve altta Yeni şehir / Şehirlerim / Ayarlar.
 * Şehrim paneli bu ekranın üstünde açılır; şehir seçilince ya da Devam et'e basınca kapanır.
 */
export class Baslangic {
  private el: HTMLElement;
  private bilgi: DevamBilgi | null = null;
  private kapi: { a: number; b: number; cevap: number; yas: Yas; yanlis?: boolean } | null = null;

  constructor(root: HTMLElement, private a: BaslangicActions) {
    this.el = document.createElement('div');
    this.el.className = 'baslangic';
    this.el.hidden = true;
    root.appendChild(this.el);
    this.el.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-b], button[data-yas], button[data-tur]');
      if (!b) return;
      if (b.dataset.b === 'yasSor') { this.soru(); return; }
      if (b.dataset.b === 'kart') { this.kart(); return; }
      if (b.dataset.b === 'kapi') { this.kapiDene(); return; }
      if (b.dataset.yas) { this.yasSec(b.dataset.yas as Yas); return; }
      if (b.dataset.tur) { this.a.setTur(b.dataset.tur as OyunTuru); this.kart(); return; }
      const k = b.dataset.b as 'devam' | 'yeni' | 'sehirlerim' | 'ayarlar' | 'merkez';
      this.a[k]();
    });
  }

  get isOpen(): boolean { return !this.el.hidden; }

  /** Açık ve arkadaki şehir boş: oyun türü hâlâ seçilebilir. */
  get yeniSehir(): boolean { return this.isOpen && !this.bilgi; }

  /** devam: son şehrin bilgisi; yeni kurulmuş boş şehirde "Başla" yazar. */
  open(devam: DevamBilgi | null): void {
    this.bilgi = devam;
    // İlk açılışta (kayıt da yaş da yok) önce sorulur; kayıtlı oyuncuda kartın altındaki düğmeyle
    if (!devam && !this.a.yas()) this.soru(); else this.kart();
    this.el.hidden = false;
  }

  /** Ayarlardan yaş değişince karttaki satır yenilensin. */
  tazele(): void { if (this.isOpen && !this.el.querySelector('.byas')) this.kart(); }

  private yasSec(y: Yas): void {
    if (YAS_KAPILI.includes(y) && this.a.yas() !== y) { this.kapi = { ...ebeveynSorusu(Date.now()), yas: y }; this.soru(); return; }
    this.a.setYas(y);
    this.kart();
  }

  private kapiDene(): void {
    const k = this.kapi;
    if (!k) return;
    if (Number(this.el.querySelector<HTMLInputElement>('.bkapi input')?.value.trim()) === k.cevap) { this.a.setYas(k.yas); this.kart(); return; }
    this.kapi = { ...ebeveynSorusu(Date.now() + 7), yas: k.yas, yanlis: true };
    this.soru();
  }

  /** "Kim oynuyor?": üç büyük kart. */
  private soru(): void {
    const Y = YAS_METIN, su = this.a.yas(), k = this.kapi, M = T.menu;
    const kapi = k ? `<div class="bkapi"><p>${k.yanlis ? `${M.kapiYanlis} ` : ''}${M.kapiSoru(k.a, k.b)}</p><input type="text" inputmode="numeric" maxlength="4" aria-label="cevap"><button data-b="kapi">${M.kapiTamam}</button></div>` : '';
    const geri = su || this.bilgi ? `<button class="bgeri" data-b="kart">${Y.geri}</button>` : '';
    this.el.innerHTML = `<div class="bkart byas" role="dialog" aria-label="${Y.soru}">
      <h1><span>👋</span> ${Y.soru}</h1><p class="bsub">${Y.soruAlt}</p>
      ${YASLAR.map((y) => `<button data-yas="${y}" class="${su === y ? 'active' : ''}"><i>${Y.ikon[y]}</i><div><b>${Y.ad[y]}${YAS_KAPILI.includes(y) && su !== y ? ' 🔒' : ''}</b><small>${Y.kart[y]}</small></div></button>${k?.yas === y ? kapi : ''}`).join('')}
      <p class="bnot">${Y.sonra}</p>${geri}</div>`;
    const giris = this.el.querySelector<HTMLInputElement>('.bkapi input');
    giris?.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') this.kapiDene(); });
    giris?.focus();
  }

  private kart(): void {
    const devam = this.bilgi, yas = this.a.yas();
    this.kapi = null;
    const resim = devam?.thumb ? `<img src="${devam.thumb}" alt="">` : `<span class="bres">🏗️</span>`;
    const alt = devam ? `${devam.ad ? `${esc(devam.ad)} · ` : ''}👥 ${devam.nufus.toLocaleString('tr-TR')} · ${B.gun} ${devam.gun}` : '';
    const orta = devam
      ? `<button class="bdevam" data-b="devam">${resim}<div><b>▶ ${B.devam}</b><small>${alt}</small></div></button>`
      : `${turKartlari(this.a.tur(), yas && yasTuru(yas))}<button class="bdevam bbasla" data-b="devam"><b>▶ ${B.basla}</b></button>`;
    this.el.innerHTML = `<div class="bkart${devam ? '' : ' btur'}" role="dialog" aria-label="${B.baslik}">
      <h1><img class="blogo" src="./simge/simge-192.png" alt=""> ${B.baslik}</h1><p class="bsub">${devam ? B.alt : TUR_METIN.soru}</p>
      ${orta}
      <button class="bmerkez" data-b="merkez"><span>🚨</span><div><b>${MERKEZ_KART.giris}</b><small>${MERKEZ_KART.girisAlt}</small></div></button>
      <div class="bsira">
        <button data-b="yeni"><span>🏙️</span>${B.yeni}</button>
        <button data-b="sehirlerim"><span>📂</span>${B.sehirlerim}</button>
        <button data-b="ayarlar"><span>⚙️</span>${B.ayarlar}</button>
      </div><button class="byasdug" data-b="yasSor">${yas ? `${YAS_METIN.ikon[yas]} ${YAS_METIN.ad[yas]}` : YAS_METIN.sec}</button></div>`;
  }

  close(): void { this.el.hidden = true; }
}
