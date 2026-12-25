import { T } from '../data/metinler';
import { YASLAR, YAS_KAPILI, YAS_METIN, type Yas } from '../data/yas';
import { MERKEZ_KART } from '../data/merkez';
import { TUR_METIN, yasTuru, type OyunTuru } from '../data/oyunTuru';
import { turKartlari } from './turKart';
import { ebeveynSorusu } from './ayarlar';
import { BAS_HARITA } from '../data/baslangicHarita';
import { dugmeYeri, haritaYerlesim, resimBoyu } from './baslangicHarita';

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
 * Başlangıç ekranı (SORULAR 223): düğmeler hazır bir harita resminde küçük şehirler gibi dağılır, yaş altta hep seçilebilir.
 * `BAS_HARITA.acik` kapalıysa eski hâli (Not 60): son şehir arkada, ortada kart.
 * Şehrim paneli bu ekranın üstünde açılır; şehir seçilince ya da Devam et'e basınca kapanır.
 */
export class Baslangic {
  private el: HTMLElement;
  private bilgi: DevamBilgi | null = null;
  private kapi: { a: number; b: number; cevap: number; yas: Yas; yanlis?: boolean } | null = null;
  /** Yeni oyuncu “Başla”ya bastı ama yaşı yoktu: yaştan sonra oyun türü kartı açılır. */
  private basliyor = false;

  constructor(root: HTMLElement, private a: BaslangicActions) {
    this.el = document.createElement('div');
    this.el.className = 'baslangic';
    this.el.hidden = true;
    root.appendChild(this.el);
    this.el.classList.toggle('haritali', BAS_HARITA.acik);
    window.addEventListener('resize', () => this.yerlestir());
    this.el.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-b], button[data-yas], button[data-tur]');
      if (!b) return;
      if (b.dataset.b === 'yasSor') { this.soru(); return; }
      if (b.dataset.b === 'kart') { this.basliyor = false; this.ana(); return; }
      if (b.dataset.b === 'basla') { this.basliyor = true; if (this.a.yas()) this.kart(); else this.soru(); return; }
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
    this.basliyor = false;
    this.el.hidden = false;
    // Eski kartta ilk açılışta (kayıt da yaş da yok) önce yaş sorulur; haritada yaş zaten altta durur
    if (!BAS_HARITA.acik && !devam && !this.a.yas()) this.soru(); else this.ana();
  }

  /** Ayarlardan yaş değişince karttaki satır yenilensin. */
  tazele(): void { if (this.isOpen && !this.el.querySelector('.byas')) this.sonra(); }

  private yasSec(y: Yas): void {
    if (YAS_KAPILI.includes(y) && this.a.yas() !== y) { this.kapi = { ...ebeveynSorusu(Date.now()), yas: y }; this.soru(); return; }
    this.a.setYas(y);
    this.sonra();
  }

  private kapiDene(): void {
    const k = this.kapi;
    if (!k) return;
    if (Number(this.el.querySelector<HTMLInputElement>('.bkapi input')?.value.trim()) === k.cevap) { this.a.setYas(k.yas); this.sonra(); return; }
    this.kapi = { ...ebeveynSorusu(Date.now() + 7), yas: k.yas, yanlis: true };
    this.soru();
  }

  /** Yaş seçildikten sonra: oyuna başlanıyorsa tür kartı, değilse ana ekran. */
  private sonra(): void { if (this.basliyor) this.kart(); else this.ana(); }
  private ana(): void { if (BAS_HARITA.acik) this.harita(); else this.kart(); }

  /** Harita ekranı. Yerler tasarım pikselindedir; `--u` bir pikselin ekrandaki boyu. */
  private harita(): void {
    const d = this.bilgi, yas = this.a.yas(), Y = YAS_METIN;
    this.kapi = null;
    const { ad } = haritaYerlesim(innerWidth, innerHeight), yer = (id: Parameters<typeof dugmeYeri>[1]) => `style="${dugmeYeri(ad, id)}"`;
    const alt = d ? `${d.ad ? `<span class="hsad">${esc(d.ad)}</span> · ` : ''}👥 ${d.nufus.toLocaleString('tr-TR')} · ${B.gun} ${d.gun}` : '';
    const devam = d
      ? `<button class="hdug bdevam" data-b="devam" ${yer('devam')}>${d.thumb ? `<img src="${d.thumb}" alt="">` : '<span class="bres">🏗️</span>'}<div><b>▶ ${B.devam}</b><small>${alt}</small></div></button>`
      : `<button class="hdug bdevam bbasla" data-b="basla" ${yer('devam')}><b>▶ ${B.basla}</b></button>`;
    const kucuk = ([['yeni', '🏙️', B.yeni], ['sehirlerim', '📂', B.sehirlerim], ['ayarlar', '⚙️', B.ayarlar]] as const)
      .map(([id, ikon, yazi]) => `<button class="hdug hkucuk" data-b="${id}" ${yer(id)}><span>${ikon}</span>${yazi}</button>`).join('');
    this.el.innerHTML = `<div class="bharita ${ad}" data-duzen="${ad}" role="dialog" aria-label="${B.baslik}">
      <div class="hbas"><img src="./simge/simge-192.png" alt=""><div><h1>${B.baslik}</h1><p>${B.alt}</p></div></div>
      ${devam}${kucuk}
      <button class="hdug bmerkez" data-b="merkez" ${yer('merkez')}><span>🚨</span><div><b>${MERKEZ_KART.giris}</b><small>${MERKEZ_KART.girisAlt}</small></div></button>
      <div class="hyas${yas ? '' : ' secilmedi'}"><em>${Y.haritaSoru}</em>${YASLAR.map((y) => `<button data-yas="${y}" class="${yas === y ? 'active' : ''}" aria-pressed="${yas === y}">${ad === 'genis' ? `${Y.ikon[y]} ${Y.ad[y]}` : Y.kisa[y]}</button>`).join('')}</div></div>`;
    this.yerlestir();
  }

  /** Ekran boyu değişince (döndürme, pencere): ölçü yenilenir, düzen değiştiyse baştan çizilir. */
  private yerlestir(): void {
    if (!BAS_HARITA.acik || this.el.hidden) return;
    const h = this.el.querySelector<HTMLElement>('.bharita');
    const { ad, duzen, u } = haritaYerlesim(innerWidth, innerHeight);
    if (h && h.dataset.duzen !== ad) { this.harita(); return; }
    // Resim kapsayıcıda durur: yaş ve oyun türü kartlarının arkasında da görünür
    const [en, boy] = resimBoyu(innerWidth, innerHeight), s = this.el.style;
    s.setProperty('--u', `${u}px`);
    s.backgroundImage = `url(./harita/${duzen.resim})`;
    s.backgroundSize = `${en}px ${boy}px`;
  }

  /** "Kim oynuyor?": üç büyük kart. */
  private soru(): void {
    const Y = YAS_METIN, su = this.a.yas(), k = this.kapi, M = T.menu;
    const kapi = k ? `<div class="bkapi"><p>${k.yanlis ? `${M.kapiYanlis} ` : ''}${M.kapiSoru(k.a, k.b)}</p><input type="text" inputmode="numeric" maxlength="4" aria-label="cevap"><button data-b="kapi">${M.kapiTamam}</button></div>` : '';
    const geri = su || this.bilgi || BAS_HARITA.acik ? `<button class="bgeri" data-b="kart">${Y.geri}</button>` : '';
    this.el.innerHTML = `<div class="bkart byas" role="dialog" aria-label="${Y.soru}">
      <h1><span>👋</span> ${Y.soru}</h1><p class="bsub">${Y.soruAlt}</p>
      ${YASLAR.map((y) => `<button data-yas="${y}" class="${su === y ? 'active' : ''}"><i>${Y.ikon[y]}</i><div><b>${Y.ad[y]}${YAS_KAPILI.includes(y) && su !== y ? ' 🔒' : ''}</b><small>${Y.kart[y]}</small></div></button>${k?.yas === y ? kapi : ''}`).join('')}
      <p class="bnot">${Y.sonra}</p>${geri}</div>`;
    const giris = this.el.querySelector<HTMLInputElement>('.bkapi input');
    giris?.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') this.kapiDene(); });
    giris?.focus();
  }

  /** Ortadaki kart: harita açıkken yalnızca yeni oyuncunun oyun türü seçimi, kapalıyken ekranın tamamı. */
  private kart(): void {
    const devam = this.bilgi, yas = this.a.yas();
    this.kapi = null;
    const resim = devam?.thumb ? `<img src="${devam.thumb}" alt="">` : `<span class="bres">🏗️</span>`;
    const alt = devam ? `${devam.ad ? `${esc(devam.ad)} · ` : ''}👥 ${devam.nufus.toLocaleString('tr-TR')} · ${B.gun} ${devam.gun}` : '';
    const orta = devam
      ? `<button class="bdevam" data-b="devam">${resim}<div><b>▶ ${B.devam}</b><small>${alt}</small></div></button>`
      : `${turKartlari(this.a.tur(), yas && yasTuru(yas))}<button class="bdevam bbasla" data-b="devam"><b>▶ ${B.basla}</b></button>`;
    const altlar = BAS_HARITA.acik ? `<button class="bgeri" data-b="kart">${YAS_METIN.geri}</button></div>` : `
      <button class="bmerkez" data-b="merkez"><span>🚨</span><div><b>${MERKEZ_KART.giris}</b><small>${MERKEZ_KART.girisAlt}</small></div></button>
      <div class="bsira">
        <button data-b="yeni"><span>🏙️</span>${B.yeni}</button>
        <button data-b="sehirlerim"><span>📂</span>${B.sehirlerim}</button>
        <button data-b="ayarlar"><span>⚙️</span>${B.ayarlar}</button>
      </div><button class="byasdug" data-b="yasSor">${yas ? `${YAS_METIN.ikon[yas]} ${YAS_METIN.ad[yas]}` : YAS_METIN.sec}</button></div>`;
    this.el.innerHTML = `<div class="bkart${devam ? '' : ' btur'}" role="dialog" aria-label="${B.baslik}">
      <h1><img class="blogo" src="./simge/simge-192.png" alt=""> ${B.baslik}</h1><p class="bsub">${devam ? B.alt : TUR_METIN.soru}</p>
      ${orta}${altlar}`;
  }

  close(): void { this.el.hidden = true; }
}
