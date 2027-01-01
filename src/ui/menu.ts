import { KASABA, KASABA_KART } from '../data/kasaba';
import { TUR_METIN, yasTuru, type OyunTuru } from '../data/oyunTuru';
import { turKartlari } from './turKart';
import { ebeveynSorusu, HAVA_SECIM, loadGelistirici, loadMola, saveGelistirici, saveMola, type HavaAyar } from './ayarlar';
import { EKRAN_MOLA, MOLA_METIN, type MolaSure } from '../data/mola';
import { HAKKINDA } from '../data/hakkinda';
import { HAFTA_METIN } from '../data/hafta';
import { haftaOzeti, type HaftaKayit } from '../sim/hafta';
import { haftaHtml } from './haftaKart';
import { T } from '../data/metinler';
import { OGREN_KART } from '../data/ogren';
import { HARITA_BOYU, HARITA_KAYNAK, HARITALAR, HARITA_TURLERI, haritaBoyu, SEHIRLER, type HaritaBoyu, type MapType } from '../data/haritalar';
import { readMeta, SLOTS, yedekMi, type SlotId } from './storage';
import { dosyaAdimlari, type Koruma } from './dosya';
import { DOSYA_KART } from '../data/ekran';
import { YASLAR, YAS_KAPILI, YAS_METIN, type Yas } from '../data/yas';
import { YONET, YONET_KART } from '../data/merkez';
import { GOLGE_METIN, GRAFIK_METIN, HAVA_METIN, YARDIM_METIN, type Yardim } from '../data/eylem';
import { GRAFIK_SECIM, type Grafik } from '../render/quality';
import { CAG_SECIM, type Cag } from '../data/binalar';

export interface MenuActions {
  save(slot: SlotId): void;
  load(slot: SlotId): boolean;
  remove(slot: SlotId): void;
  newMap(type: MapType | 'demo', tur: OyunTuru, cag: Cag, size: number, hizli: boolean): void;
  /** Şimdiki şehir bir yuvaya kaydedilmemiş değişiklik içeriyor mu? */
  dirty(): boolean;
  /** Yardım düzeyi (Not 30): arcade / sim. */
  yardim(): Yardim;
  setYardim(y: Yardim): void;
  yas(): Yas | null;
  setYas(y: Yas): void;
  /** Seçilen oyun türü kartını seslendir. */
  turOku(t: OyunTuru): void;
  /** Grafik ayarı: yalnızca görüntü. */
  grafik(): Grafik;
  golge(): boolean;
  setGolge(on: boolean): void;
  /** Kendi şehrinde ekipleri çocuk yönetsin mi. */
  yonet(): boolean;
  setYonet(on: boolean): void;
  hava(): HavaAyar;
  setHava(v: HavaAyar): void;
  setGrafik(g: Grafik): void;
  /** Not 49: şimdiki şehri dosya olarak indir. */
  dosyaKaydet(): void;
  /** Not 49: dosya seçtir; okununca `menu.dosyaGeldi` çağrılır. */
  dosyaSec(): void;
  /** Okunmuş kaydı aç (false: açılamadı). */
  dosyaAc(kayit: unknown): boolean;
  /** Ses panelini aç (Ayarlar'dan). */
  sesAc(): void;
  /** Öğreticiyi yeniden oynat (Not 60 5. adım). */
  ogren(): void;
  /** Not 97: ekran molası süresi değişti. */
  setMola(v: MolaSure): void;
  /** SORULAR 212: ebeveyn özetinin kaydı. */
  hafta(): HaftaKayit;
  haftaSil(): void;
  /** SORULAR 226: oyundan başlangıç ekranına dönülebilir mi, ve dön. */
  anaVar(): boolean;
  anaEkran(): void;
}

const M = T.menu;

/** "Şehrim" paneli: kayıt yuvaları ve yeni harita seçimi. Büyük kartlar, az yazı. */
/** Oyuncunun yazdığı metni HTML'e güvenli koy. */
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export class Menu {
  private el: HTMLElement;
  private body: HTMLElement;
  private toastTimer = 0;
  /** Yeni şehrin modu (menüde seçilir). */
  tur: OyunTuru = 'baskan';
  /** Yeni şehrin çağı (Not 2, 40). */
  cag: Cag = 'gunumuz';
  boyu: HaritaBoyu = 'normal';
  /** Kasaba dönemi olmadan başla (SORULAR 294). */
  hizli = false;
  /** Kayıtların korunma durumu (açılışta sorulur). */
  koruma: Koruma = 'bilinmiyor';
  /** Seçilmiş, onay bekleyen şehir dosyası. */
  private bekleyenDosya: unknown = null;
  /** Açık ebeveyn sorusu (Not 60 4. adım). */
  private kapi: { a: number; b: number; cevap: number } | null = null;
  /** Ebeveyn sorusu ne için açıldı: deneme şehri ya da ekran molası (Not 97). */
  private kapiNe: 'demo' | 'mola' | 'yas' | 'hafta' = 'demo';
  /** Ebeveyn sorusu çözülünce seçilecek yaş (SORULAR 164). */
  private bekleyenYas: Yas | null = null;
  /** Bu açılışta ebeveyn sorusu çözüldü: mola süresi değiştirilebilir. */
  private molaAcik = false;
  /** Not 60: aynı panel iki görünüm: şehirler (kayıt, dosya, yeni şehir) ya da ayarlar. */
  gorunum: 'sehir' | 'ayar' | 'hafta' = 'sehir';
  /** Özet sayfası: kaç hafta geride, silme onayı açık mı. */
  private haftaGeri = 0;
  private haftaSilSor = false;

  constructor(root: HTMLElement, private a: MenuActions) {
    this.el = document.createElement('div');
    this.el.className = 'menu';
    this.el.hidden = true;
    this.el.innerHTML = `<div class="panel" role="dialog" aria-label="${M.baslik}">
      <header><h2></h2><button class="mana" hidden>${M.anaEkran}</button><button class="close" aria-label="${M.kapat}">✕</button></header>
      <div class="body"></div><div class="toast" hidden></div></div>`;
    root.appendChild(this.el);
    this.body = this.el.querySelector('.body')!;
    this.el.querySelector('.close')!.addEventListener('click', () => this.close());
    this.el.querySelector('.mana')!.addEventListener('click', () => { this.close(); this.a.anaEkran(); });
    this.el.addEventListener('pointerdown', (e) => { if (e.target === this.el) this.close(); });
    this.body.addEventListener('click', (e) => this.onClick(e));
  }

  get isOpen(): boolean { return !this.el.hidden; }

  /** bolum: açılınca o bölüme kaydır (başlangıç ekranından: yeni şehir, kayıtlar, ayarlar). */
  open(bolum?: 'yeni' | 'kayit' | 'ayar'): void {
    this.gorunum = bolum === 'ayar' ? 'ayar' : 'sehir';
    this.baslikYaz();
    this.render();
    this.el.hidden = false;
    const hedef = bolum && this.body.querySelector<HTMLElement>(`[data-bolum="${bolum}"]`);
    if (hedef) hedef.scrollIntoView({ block: 'start' });
    else this.el.querySelector('.panel')!.scrollTop = 0;
  }

  private baslikYaz(): void {
    const baslik = this.gorunum === 'hafta' ? HAFTA_METIN.baslik : this.gorunum === 'ayar' ? `⚙️ ${M.ayarBaslik}` : `📁 ${M.baslik}`;
    this.el.querySelector('h2')!.textContent = baslik;
    this.el.querySelector<HTMLElement>('.mana')!.hidden = this.gorunum === 'hafta' || !this.a.anaVar();
    this.el.querySelector('.panel')!.setAttribute('aria-label', baslik);
  }
  /** Ayarlar ile ebeveyn özeti arasında geç. */
  private gec(g: 'ayar' | 'hafta'): void {
    this.gorunum = g; this.haftaGeri = 0; this.haftaSilSor = false;
    this.baslikYaz(); this.render();
    if (g === 'ayar') this.body.querySelector('[data-bolum="ebeveyn"]')?.scrollIntoView({ block: 'start' });
    else this.el.querySelector('.panel')!.scrollTop = 0;
  }

  close(): void { this.el.hidden = true; this.molaAcik = false; this.kapi = null; }

  toast(text: string, ms = 1800): void {
    const t = this.el.querySelector<HTMLElement>('.toast')!;
    t.textContent = text;
    t.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => { t.hidden = true; }, ms);
  }

  /** Kayıt bittikten sonra kartları tazele (görüntü yeni). */
  refresh(): void { if (this.isOpen) this.render(); }

  /** Dosyadan okunan kayıt (Not 49): kaydedilmemiş değişiklik varsa önce sorar. */
  dosyaGeldi(kayit: unknown): void {
    if (this.a.dirty()) {
      // Onay kutusu menünün altında kalıyordu (görünmeyince "hiçbir şey olmadı" sanılıyor): görünür yere kaydır
      this.bekleyenDosya = kayit; this.render();
      this.el.querySelector('.dosya .confirm')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    this.dosyaYukle(kayit);
  }

  private dosyaYukle(kayit: unknown): void {
    this.bekleyenDosya = null;
    if (this.a.dosyaAc(kayit)) this.close(); else { this.render(); this.toast(M.acilamadi); }
  }

  /** Türkiye şehirleri kartı açık mı. */
  private sehirAcik = false;
  private boyOf(t: string): number { return t === 'demo' ? HARITA_BOYU[this.boyu] : haritaBoyu(t as MapType, this.boyu); }

  private render(confirm: MapType | 'demo' | null = null, askDelete: SlotId | null = null): void {
    if (this.gorunum === 'hafta') { this.body.innerHTML = haftaHtml(haftaOzeti(this.a.hafta(), new Date(), this.haftaGeri), this.haftaGeri, this.haftaSilSor, M.evet, M.vazgec); return; }
    const date = (ms: number) => new Date(ms).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    const slots = SLOTS.filter((id) => !yedekMi(id) || readMeta(id)).map((id) => {
      const m = readMeta(id);
      const name = id === 'oto' ? M.oto : id === 'onceki' ? M.onceki : id === 'ayrilan' ? M.ayrilan : `${M.yuva} ${id}`;
      const thumb = m?.thumb ? `<img src="${m.thumb}" alt="">` : `<div class="noimg">${m ? HARITALAR[m.map].ikon : '＋'}</div>`;
      const info = m ? `<b>${name}${m.ad ? ` · ${esc(m.ad)}` : ''}</b><small>${HARITALAR[m.map].ikon} 👥 ${m.population.toLocaleString('tr-TR')}</small><small>${date(m.savedAt)}</small>` : `<b>${name}</b><small>${M.bos}</small>`;
      const buttons = askDelete === id
        ? `<button data-del-yes="${id}" class="warn">${M.evet}</button><button data-cancel>${M.vazgec}</button>`
        : [id !== 'oto' && !yedekMi(id) ? `<button data-save="${id}">${M.kaydet}</button>` : '',
           m ? `<button data-load="${id}" class="go">${M.ac}</button>` : '',
           m && id !== 'oto' && id !== 'onceki' ? `<button data-del="${id}" class="icon" aria-label="sil">${M.sil}</button>` : ''].join('');
      return `<div class="slot${m ? '' : ' empty'}">${thumb}<div class="info">${info}${askDelete === id ? `<small>${M.silSor}</small>` : ''}</div><div class="btns">${buttons}</div></div>`;
    }).join('');
    const TR = M.turkiye, sehirKarti = SEHIRLER.acik;
    const mapKart = (t: MapType) => {
      const h = HARITALAR[t];
      const k = HARITA_KAYNAK[t];
      return `<button class="map${k ? ' gercek' : ''}" data-map="${t}"><span>${h.ikon}</span><b>${h.ad}</b><small>${h.aciklama}</small>${h.yalnizBuyuk ? `<small>🌍 ${TR.buyuk}</small>` : ''}${k ? `<small class="kaynak">🌍 ${k.kisa}</small>` : ''}</button>`;
    };
    // SORULAR 254: gerçek şehirler tek kartın içinde
    const maps = sehirKarti && this.sehirAcik ? `<button class="map geri" data-turkiye="0"><span>${TR.ikon}</span><b>${TR.geri}</b></button>${HARITA_TURLERI.filter((t) => HARITALAR[t].turkiye).map(mapKart).join('')}`
      : HARITA_TURLERI.filter((t) => !sehirKarti || !HARITALAR[t].turkiye).map(mapKart).join('') + (sehirKarti ? `<button class="map gercek" data-turkiye="1"><span>${TR.ikon}</span><b>${TR.ad}</b><small>${TR.aciklama}</small></button>` : '') + `<button class="map atolye" data-map="ozel"><span>${HARITALAR.ozel.ikon}</span><b>${HARITALAR.ozel.ad}</b><small>${HARITALAR.ozel.aciklama}</small></button>`
      + (loadGelistirici() ? `<button class="map demo" data-map="demo"><span>🧪</span><b>${M.demo}</b><small>${M.demoAciklama}</small></button>` : '');
    // Gerçek harita verisinin atfı (lisans gereği görünür olmalı)
    const kaynaklar = Object.entries(HARITA_KAYNAK).map(([t, k]) => `<p class="kaynak">🌍 ${HARITALAR[t as MapType].ikon} ${k.uzun}</p>`).join('');
    const onceDosya = `<button data-dosya-kaydet class="go">${M.dosyaKaydet}</button>`;
    const warn = confirm ? `<div class="confirm"><p>⚠️ ${M.uyari}</p>${onceDosya}<button data-map-yes="${confirm}" class="warn">${confirm === 'demo' ? '🧪' : HARITALAR[confirm].ikon} ${M.yineDe}</button><button data-cancel>${M.vazgec}</button></div>` : '';
    const yasi = this.a.yas(), turler = `<h4 class="tsoru">${TUR_METIN.soru}</h4>${turKartlari(this.tur, yasi && yasTuru(yasi))}`;
    const sizes = `<div class="modes">${(Object.keys(HARITA_BOYU) as HaritaBoyu[]).map((b) => `<button data-boyu="${b}" class="${this.boyu === b ? 'active' : ''}">${M.boyu[b]}</button>`).join('')}<small>${M.boyuAciklama[this.boyu]}</small></div>`;
    const KK = KASABA_KART, bs = this.hizli ? 'hizli' : 'yavas';
    const hiz = KASABA.acik && this.tur !== 'serbest' && yasi !== 'kucuk' && yasi ? `<div class="modes">${(['yavas', 'hizli'] as const).map((k) => `<button data-hiz="${k}" class="${bs === k ? 'active' : ''}">${KK.secim[k]}</button>`).join('')}<small>${KK.aciklama[bs]}</small></div>` : '';
    const eras = `<div class="modes">${CAG_SECIM.map((c) => `<button data-cag="${c}" class="${this.cag === c ? 'active' : ''}">${M.cag[c]}</button>`).join('')}<small>${M.cagAciklama[this.cag]}</small></div>`;
    const Y = YARDIM_METIN, yd = this.a.yardim();
    const help = `<h3>${Y.baslik}</h3><div class="modes">${(['arcade', 'sim'] as Yardim[]).map((y) => `<button data-yardim="${y}" class="${yd === y ? 'active' : ''}">${Y.ad[y]}</button>`).join('')}<small>${Y.aciklama[yd]}</small></div>`
      + `<div class="modes"><button data-ogren>${OGREN_KART.dugme}</button><small>${OGREN_KART.aciklama}</small></div>`;
    const YM = YAS_METIN, ys = this.a.yas();
    const yas = `<h3 data-bolum="ayar">${YM.baslik}</h3><div class="modes">${YASLAR.map((y) => `<button data-yas="${y}" class="${ys === y ? 'active' : ''}">${YM.kisa[y]}</button>`).join('')}<small>${ys ? YM.aciklama[ys] : YM.secilmedi}</small></div>`;
    const G = GRAFIK_METIN, gr = this.a.grafik();
    const gfx = `<h3>${G.baslik}</h3><div class="modes">${GRAFIK_SECIM.map((g) => `<button data-grafik="${g}" class="${gr === g ? 'active' : ''}">${G.ad[g]}</button>`).join('')}<small>${G.aciklama[gr]}</small></div>`;
    const S = GOLGE_METIN, sg = this.a.golge() ? 'acik' : 'kapali';
    const E = YONET_KART, yn = this.a.yonet() ? 'acik' : 'kapali';
    const ekip = YONET.acik ? `<h3>${E.baslik}</h3><div class="modes">${(['acik', 'kapali'] as const).map((k) => `<button data-yonet="${k}" class="${yn === k ? 'active' : ''}">${E.ad[k]}</button>`).join('')}<small>${E.aciklama[yn]}</small></div>` : '';
    const H = HAVA_METIN, hv = this.a.hava();
    const weather = `<h3>${H.baslik}</h3><div class="modes">${HAVA_SECIM.map((k) => `<button data-hava="${k}" class="${hv === k ? 'active' : ''}">${H.ad[k]}</button>`).join('')}<small>${H.aciklama[hv]}</small></div>`;
    const shadow = `<h3>${S.baslik}</h3><div class="modes">${(['acik', 'kapali'] as const).map((k) => `<button data-golge="${k}" class="${sg === k ? 'active' : ''}">${S.ad[k]}</button>`).join('')}<small>${S.aciklama[sg]}</small></div>`;
    const dosyaOnay = this.bekleyenDosya ? `<div class="confirm"><p>⚠️ ${M.dosyaUyari}</p>${onceDosya}<button data-dosya-yes class="warn">${M.dosyaYineDe}</button><button data-dosya-no>${M.vazgec}</button></div>` : '';
    // Simge büyük dursun diye metnin başından ayrılır ("💾 Dosyaya kaydet")
    const dosyaDug = (ne: string, ad: string, alt: string) => { const k = ad.indexOf(' '); return `<button ${ne}><span>${ad.slice(0, k)}</span><div><b>${ad.slice(k + 1)}</b><small>${alt}</small></div></button>`; };
    const dosya = `<div class="dosya"><div class="dosyadug">${dosyaDug('data-dosya-kaydet', M.dosyaKaydet, M.dosyaAlt.kaydet)}${dosyaDug('data-dosya-ac', M.dosyaAc, M.dosyaAlt.ac)}</div>${dosyaAdimlari()}<small>${DOSYA_KART.aciklama}</small>${dosyaOnay}<p class="koruma ${this.koruma}">${M.koruma[this.koruma]}</p></div>`;
    const ses = `<h3>${M.sesBaslik}</h3><div class="modes"><button data-ses-ac>${M.sesler}</button><small>${M.seslerAciklama}</small></div>`;
    const kapi = this.kapi
      ? `<div class="confirm kapi"><p>${M.kapiSoru(this.kapi.a, this.kapi.b)}</p><input type="text" inputmode="numeric" maxlength="4" data-kapi-giris aria-label="cevap"><button data-kapi-tamam class="go">${M.kapiTamam}</button><button data-cancel>${M.vazgec}</button></div>` : '';
    const ebeveyn = `<h3 data-bolum="ebeveyn">${M.ebeveynBaslik}</h3><div class="modes"><button data-hafta>${HAFTA_METIN.baslik}</button><small>${HAFTA_METIN.dugmeAciklama}</small></div>${this.kapiNe === 'hafta' ? kapi : ''}<div class="modes">${loadGelistirici() ? `<button data-demo-gizle>${M.demoGizle}</button>` : `<button data-demo-goster>${M.demoGoster}</button>`}<small>${M.demoAyarAciklama}</small></div>${this.kapiNe === 'demo' ? kapi : ''}`;
    const ML = MOLA_METIN, md = loadMola();
    const mola = `<h3>${ML.ayarBaslik}</h3><div class="modes">${EKRAN_MOLA.secim.map((v) => `<button data-mola="${v}" class="${md === v ? 'active' : ''}"${this.molaAcik ? '' : ' disabled'}>${ML.ad[v]}</button>`).join('')}`
      + `${this.molaAcik ? '' : `<button data-mola-kilit>${ML.kilitli}</button>`}<small>${ML.aciklama}</small></div>`;
    const H2 = HAKKINDA;
    const hakkinda = `<h3>${H2.baslik}</h3><div class="hakkinda"><p><b>${H2.oyun}</b> · ${H2.surum(__SURUM__)}</p><p>${H2.hazirlayan}</p><p>${H2.teknoloji}</p><p>${H2.seslendirme}</p><p>${H2.kaynaklar} <a href="KAYNAKLAR.md" target="_blank" rel="noopener">${H2.kaynakBag}</a></p><p>🔒 ${H2.gizlilik}</p></div>`;
    if (this.gorunum === 'ayar') {
      this.body.innerHTML = `${yas}${this.kapiNe === 'yas' ? kapi : ''}${help}${ekip}${gfx}${shadow}${weather}${ses}${ebeveyn}${mola}${this.kapiNe === 'mola' ? kapi : ''}${hakkinda}`;
      const giris = this.body.querySelector<HTMLInputElement>('[data-kapi-giris]');
      giris?.addEventListener('keydown', (e) => {
        e.stopPropagation(); // oyun kısayolları yazarken çalışmasın
        if (e.key === 'Enter') this.kapiDene();
      });
      giris?.focus();
      return;
    }
    this.body.innerHTML = `<h3 data-bolum="kayit">${M.dosya}</h3>${dosya}<h3>${M.kayitlar}</h3><div class="slots">${slots}</div><h3 data-bolum="yeni">${M.yeni}</h3>${turler}${hiz}${eras}${sizes}${warn}<div class="maps">${maps}</div>${kaynaklar}`;
  }

  /** Ebeveyn sorusunun cevabı: doğruysa deneme şehri açılır. */
  private kapiDene(): void {
    const v = Number(this.body.querySelector<HTMLInputElement>('[data-kapi-giris]')?.value.trim());
    if (this.kapi && v === this.kapi.cevap) {
      if (this.kapiNe === 'mola') this.molaAcik = true;
      else if (this.kapiNe === 'yas') { if (this.bekleyenYas) this.a.setYas(this.bekleyenYas); }
      else if (this.kapiNe === 'demo') saveGelistirici(true);
      this.kapi = null;
      if (this.kapiNe === 'hafta') this.gec('hafta'); else this.render();
    }
    else { this.kapi = ebeveynSorusu(Date.now() + 7); this.render(); this.toast(M.kapiYanlis); }
  }

  private onClick(e: Event): void {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.save) { this.a.save(d.save as SlotId); }
    else if (d.load) { if (this.a.load(d.load as SlotId)) this.close(); else this.toast(M.acilamadi); }
    else if (d.del) this.render(null, d.del as SlotId);
    else if (d.delYes) { this.a.remove(d.delYes as SlotId); this.render(); }
    else if (d.map) {
      if (this.a.dirty()) this.render(d.map as MapType | 'demo');
      else { this.a.newMap(d.map as MapType | 'demo', this.tur, this.cag, this.boyOf(d.map), this.hizli); this.close(); }
    } else if (d.mapYes) { this.a.newMap(d.mapYes as MapType | 'demo', this.tur, this.cag, this.boyOf(d.mapYes), this.hizli); this.close(); }
    else if (d.turkiye) { this.sehirAcik = d.turkiye === '1'; this.render(); this.body.querySelector('.maps')?.scrollIntoView({ block: 'nearest' }); }
    else if (d.tur) { this.tur = d.tur as OyunTuru; this.a.turOku(this.tur); this.render(); }
    else if (d.cag) { this.cag = d.cag as Cag; this.render(); }
    else if (d.hiz) { this.hizli = d.hiz === 'hizli'; this.render(); }
    else if (d.boyu) { this.boyu = d.boyu as HaritaBoyu; this.render(); }
    else if (d.yardim) { this.a.setYardim(d.yardim as Yardim); this.render(); }
    else if (d.yas) {
      const y = d.yas as Yas;
      this.kapi = null;
      if (YAS_KAPILI.includes(y) && this.a.yas() !== y) { this.bekleyenYas = y; this.kapiNe = 'yas'; this.kapi = ebeveynSorusu(Date.now() + 5); }
      else this.a.setYas(y);
      this.render();
    }
    else if (d.hava) { this.a.setHava(d.hava as HavaAyar); this.render(); }
    else if (d.yonet) { this.a.setYonet(d.yonet === 'acik'); this.render(); }
    else if (d.golge) { this.a.setGolge(d.golge === 'acik'); this.render(); }
    else if (d.grafik) { this.a.setGrafik(d.grafik as Grafik); this.render(); }
    else if ('dosyaKaydet' in d) this.a.dosyaKaydet();
    else if ('dosyaAc' in d) this.a.dosyaSec();
    else if ('dosyaYes' in d) this.dosyaYukle(this.bekleyenDosya);
    else if ('dosyaNo' in d) { this.bekleyenDosya = null; this.render(); }
    else if ('sesAc' in d) { this.close(); this.a.sesAc(); }
    else if ('ogren' in d) { this.close(); this.a.ogren(); }
    else if ('demoGoster' in d) { this.kapiNe = 'demo'; this.kapi = ebeveynSorusu(Date.now()); this.render(); }
    else if ('hafta' in d) { this.kapiNe = 'hafta'; this.kapi = ebeveynSorusu(Date.now() + 9); this.render(); }
    else if (d.haftaGeri !== undefined) { this.haftaGeri = Math.max(0, Number(d.haftaGeri)); this.haftaSilSor = false; this.render(); }
    else if ('haftaKapat' in d) this.gec('ayar');
    else if ('haftaSil' in d) { this.haftaSilSor = true; this.render(); this.body.querySelector('.confirm')?.scrollIntoView({ block: 'nearest' }); }
    else if ('haftaSilYok' in d) { this.haftaSilSor = false; this.render(); }
    else if ('haftaSilEvet' in d) { this.a.haftaSil(); this.gec('hafta'); this.toast(HAFTA_METIN.silindi); }
    else if ('molaKilit' in d) { this.kapiNe = 'mola'; this.kapi = ebeveynSorusu(Date.now() + 3); this.render(); }
    else if (d.mola !== undefined && this.molaAcik) { const v = Number(d.mola) as MolaSure; saveMola(v); this.a.setMola(v); this.render(); }
    else if ('demoGizle' in d) { saveGelistirici(false); this.render(); }
    else if ('kapiTamam' in d) this.kapiDene();
    else if ('cancel' in d) { this.kapi = null; this.render(); }
  }
}
