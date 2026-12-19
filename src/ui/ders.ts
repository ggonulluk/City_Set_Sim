import { AKADEMI, AKADEMI_METIN, type AkademiId, type DersAdim, type DersHedef } from '../data/akademi';

/** Dersin şehirden baktığı ölçümler (pahalı olanlar işlev: yalnızca gerektiğinde sayılır). */
export interface DersDurum {
  /** Işık, göbek, katlı ya da rampa olan kavşak sayısı. */
  duzenli: () => number;
  /** Şehirde en az bir kavşak (üç ve daha çok kollu yol karesi) var mı. */
  kavsakVar: () => boolean;
}

/** Saf: dene adımı, başındaki ölçüme göre bitti mi (test edilir). */
export function dersAdimBitti(a: DersAdim, d: DersDurum, bas: { duzenli: number }): boolean {
  if (a.tur !== 'dene') return false;
  return d.duzenli() > bas.duzenli;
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
  private bas = { duzenli: 0 };
  private bekle = 0;
  private sonDurum: DersDurum | null = null;
  onSpeak: (text: string) => void = () => {};
  onStep: () => void = () => {};
  /** Adımın haritada gösterdiği yer (main: kamera ve halka). */
  onGoster: (h: DersHedef) => void = () => {};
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
      else if (ne === 'tamam') this.bitir(); // şehirde kavşak yok: denemeden bitir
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
    this.bas = { duzenli: a.tur === 'dene' ? d.duzenli() : 0 };
    this.bekle = 0.5;
    const kavsakYok = a.tur === 'dene' && !d.kavsakVar();
    this.ciz(kavsakYok ? `${a.metin} ${AKADEMI_METIN.kavsakYok}` : a.metin,
      (a.tur === 'anlat' ? `<button data-ders="sonra">${AKADEMI_METIN.sonra}</button><button data-ders="ileri" class="go">${AKADEMI_METIN.ileri}</button>`
        : `<button data-ders="sonra">${AKADEMI_METIN.sonra}</button>` + (kavsakYok ? `<button data-ders="tamam" class="go">${AKADEMI_METIN.tamam}</button>` : '')));
    if (a.hedef) this.onGoster(a.hedef);
    this.onSpeak(a.metin);
    if (kavsakYok) this.onSpeak(AKADEMI_METIN.kavsakYok);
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
    this.onBitti(id);
    this.sonEkran = true;
    this.ciz(AKADEMI[id].bitti, `<button data-ders="tamam" class="go">${AKADEMI_METIN.tamam}</button>`);
    this.onSpeak(AKADEMI[id].bitti);
  }

  kapat(): void {
    this.id = null;
    this.adim = -1;
    this.sonEkran = false;
    this.el.hidden = true;
  }
}
