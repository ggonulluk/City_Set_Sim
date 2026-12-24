import { AKADEMI, AKADEMI_METIN, type AkademiId, type DersAdim, type DersHedef } from '../data/akademi';

/** Dersin şehirden baktığı ölçümler (pahalı olanlar işlev: yalnızca gerektiğinde sayılır). */
export interface DersDurum {
  /** Işık, göbek, katlı ya da rampa olan kavşak sayısı. */
  duzenli: () => number;
  /** Şehirde en az bir kavşak (üç ve daha çok kollu yol karesi) var mı. */
  kavsakVar: () => boolean;
  /** Çalışan ambar sayısı. */
  ambar: () => number;
  /** Köy var ve ambar kilidi açık. */
  koyHazir: () => boolean;
  /** Ağaçlı kare sayısı. */
  agac: () => number;
  /** Ağaç dikecek geniş bir çayır var mı. */
  cayirVar: () => boolean;
  /** Yağmur suyu deposu sayısı ve kurulabiliyor mu. */
  sudepo: () => number;
  sudepoHazir: () => boolean;
  /** Işıklı kavşak sayısı ve ışıksız kavşak var mı. */
  isik: () => number;
  isiksizVar: () => boolean;
}

/** Saf: dene adımının ölçtüğü sayı. */
export function dersOlcu(a: DersAdim, d: DersDurum): number {
  return d[a.olcu ?? 'duzenli']();
}

/** Saf: dene adımı şehirde yapılabilir mi; yapılamıyorsa okunacak açıklama. */
export function dersEngel(a: DersAdim, d: DersDurum): string | null {
  if (a.tur !== 'dene') return null;
  if (a.kosul === 'kavsak' && !d.kavsakVar()) return AKADEMI_METIN.kavsakYok;
  if (a.kosul === 'koy' && !d.koyHazir()) return AKADEMI_METIN.koyYok;
  if (a.kosul === 'cayir' && !d.cayirVar()) return AKADEMI_METIN.cayirYok;
  if (a.kosul === 'sudepo' && !d.sudepoHazir()) return AKADEMI_METIN.sudepoYok;
  if (a.kosul === 'isiksiz' && !d.isiksizVar()) return AKADEMI_METIN.isiksizYok;
  return null;
}

/** Saf: dene adımı, başındaki ölçüme göre bitti mi (test edilir). */
export function dersAdimBitti(a: DersAdim, d: DersDurum, bas: number): boolean {
  if (a.tur !== 'dene') return false;
  return dersOlcu(a, d) >= bas + (a.artis ?? 1);
}

/**
 * Akademi dersi oynatıcısı (Not 94): öğretici balonuyla aynı yerde, anlatım adımları İleri ile,
 * son adım gerçek şehirde denenir. Ders bitince `onBitti` (main: dersi kaydeder, kilitleri açar).
 * "Sonra" dersi kapatır; yeniden açılınca baştan başlar (kısa ders).
 */
export class Ders {
  private el: HTMLElement;
  private id: AkademiId | null = null;
  private adim = -1;
  /** Son ekran: ders bitti, Tamam bekleniyor. */
  private sonEkran = false;
  private bas = 0;
  private bekle = 0;
  private sonDurum: DersDurum | null = null;
  onSpeak: (text: string) => void = () => {};
  onStep: () => void = () => {};
  /** Adımın haritada gösterdiği yer (main: kamera ve halka). null: önceki adımın halkası silinir. */
  onGoster: (h: DersHedef | null, dene: boolean) => void = () => {};
  onBitti: (id: AkademiId) => void = () => {};

  constructor(root: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'ogretici ders';
    this.el.hidden = true;
    root.append(this.el);
    this.el.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('button');
      if (!b || !this.id) return;
      const ne = b.dataset.ders;
      if (ne === 'dinle') this.onSpeak(this.metin());
      else if (ne === 'sonra') this.kapat();
      else if (ne === 'tamam' && this.sonEkran) this.kapat();
      else if (ne === 'tamam') this.bitir(); // dene adımı yapılamıyor (kavşak ya da köy yok): denemeden bitir
      else if (ne === 'ileri' && this.sonDurum) { this.onStep(); this.git(this.adim + 1, this.sonDurum); }
    });
  }

  get aktif(): boolean { return this.id !== null; }

  private metin(): string {
    const ak = AKADEMI[this.id!];
    return this.sonEkran ? ak.bitti : ak.adimlar[this.adim].metin;
  }

  baslat(id: AkademiId, d: DersDurum): void {
    this.id = id;
    this.sonEkran = false;
    this.git(0, d);
  }

  private git(n: number, d: DersDurum): void {
    const ak = AKADEMI[this.id!];
    this.adim = n;
    this.sonDurum = d;
    const a = ak.adimlar[n];
    this.bas = a.tur === 'dene' ? dersOlcu(a, d) : 0;
    this.bekle = 0.5;
    const engel = dersEngel(a, d);
    this.ciz(engel ? `${a.metin} ${engel}` : a.metin,
      (a.tur === 'anlat' ? `<button data-ders="sonra">${AKADEMI_METIN.sonra}</button><button data-ders="ileri" class="go">${AKADEMI_METIN.ileri}</button>`
        : `<button data-ders="sonra">${AKADEMI_METIN.sonra}</button>` + (engel ? `<button data-ders="tamam" class="go">${AKADEMI_METIN.tamam}</button>` : '')));
    this.el.classList.toggle('dene', a.tur === 'dene'); // telefonda üste çıkar: araç menüsünü örtmesin
    this.onGoster(engel ? null : a.hedef ?? null, a.tur === 'dene');
    this.onSpeak(a.metin);
    if (engel) this.onSpeak(engel);
  }

  private ciz(metin: string, dugmeler: string): void {
    const ak = AKADEMI[this.id!];
    const n = ak.adimlar.length;
    const noktalar = ak.adimlar.map((_, k) => `<i class="${this.sonEkran || k < this.adim ? 'tam' : k === this.adim ? 'simdi' : ''}"></i>`).join('');
    this.el.innerHTML = `<span class="ogr-yuz">${ak.ikon}</span><div class="ogr-govde"><h4>${ak.ad}</h4><p>${metin}</p><div class="ogr-alt"><span class="ogr-nokta" data-n="${n}">${noktalar}</span>`
      + `<button data-ders="dinle" aria-label="${AKADEMI_METIN.dinle}">🔈</button>${dugmeler}</div></div>`;
    this.el.hidden = false;
  }

  /** Her karede: dene adımı yapıldıysa dersi bitir. */
  update(dt: number, d: DersDurum): void {
    if (!this.id || this.sonEkran) return;
    this.sonDurum = d;
    if (this.bekle > 0) { this.bekle -= dt; return; }
    this.bekle = 0.4; // ölçüm her karede değil
    const a = AKADEMI[this.id].adimlar[this.adim];
    if (dersAdimBitti(a, d, this.bas)) this.bitir();
  }

  private bitir(): void {
    const id = this.id!;
    this.onGoster(null, false);
    this.onBitti(id);
    this.sonEkran = true;
    this.ciz(AKADEMI[id].bitti, `<button data-ders="tamam" class="go">${AKADEMI_METIN.tamam}</button>`);
    this.onSpeak(AKADEMI[id].bitti);
  }

  kapat(): void {
    if (this.id) this.onGoster(null, false);
    this.id = null;
    this.adim = -1;
    this.sonEkran = false;
    this.el.hidden = true;
  }
}
