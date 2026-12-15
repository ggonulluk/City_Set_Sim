import { OGRETICI, OGRETICI_ESIK, OGRETICI_METIN, type OgreticiAdim, type OgreticiId } from '../data/ogretici';

/** Öğreticinin her karede baktığı ölçümler. */
export interface OgreticiDurum {
  x: number;
  z: number;
  viewH: number;
  tool: string;
  yol: number;
  /** Ev bölgesi kare sayısı (yalnızca 'ev' adımında sorulur: pahalı). */
  konut: () => number;
}

/** Saf: adım, başındaki ölçüme göre bitti mi (test edilir). */
export function adimBitti(id: OgreticiId, d: OgreticiDurum, bas: { x: number; z: number; viewH: number; yol: number; konut: number }): boolean {
  const E = OGRETICI_ESIK;
  switch (id) {
    case 'gez': return Math.hypot(d.x - bas.x, d.z - bas.z) >= E.gez;
    case 'yakin': return Math.abs(d.viewH - bas.viewH) / bas.viewH >= E.yakin;
    case 'gorev': return d.tool === 'yol';
    case 'yol': return d.yol - bas.yol >= E.yol;
    case 'ev': return d.konut() - bas.konut >= E.ev;
    case 'talep': return false;
  }
}

const KEY = 'minik-sehir:ogretici';

/** Öğretici bir kez bitince (ya da geçilince) yeni şehirde yeniden açılmaz; Ayarlar'dan yeniden oynanır. */
export function ogreticiBitti(): boolean {
  try { return localStorage.getItem(KEY) === 'bitti'; } catch { return true; }
}

function bitirKaydet(): void {
  try { localStorage.setItem(KEY, 'bitti'); } catch { /* depo kapalı */ }
}

/**
 * İlk oturum öğreticisi (Not 60 5. adım): altta rehber balonu, hedef düğme parlar,
 * haritada yapılacak işlerde el işareti. Oyun durmaz; görev kartı da çalışmaya devam eder.
 */
export class Ogretici {
  private el: HTMLElement;
  private el2: HTMLElement;
  private adim = -1;
  private bas = { x: 0, z: 0, viewH: 1, yol: 0, konut: 0 };
  private hedef: HTMLElement | null = null;
  private bekle = 0;
  /** Adım metnini okut (main: seslendirme). */
  onSpeak: (text: string) => void = () => {};
  /** Adım geçince küçük ses. */
  onStep: () => void = () => {};

  constructor(private root: HTMLElement, private dokunmatik = matchMedia('(pointer: coarse)').matches) {
    this.el = document.createElement('div');
    this.el.className = 'ogretici';
    this.el.hidden = true;
    this.el2 = document.createElement('div');
    this.el2.className = 'ogr-el';
    this.el2.hidden = true;
    this.el2.textContent = '👆';
    root.append(this.el, this.el2);
    this.el.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('button');
      if (!b) return;
      if (b.dataset.ogr === 'gec' || b.dataset.ogr === 'tamam') this.bitir();
      else if (b.dataset.ogr === 'dinle') this.onSpeak(this.metin(OGRETICI[this.adim]));
    });
  }

  get aktif(): boolean { return this.adim >= 0; }
  get adimId(): OgreticiId | null { return this.adim >= 0 ? OGRETICI[this.adim].id : null; }

  private metin(a: OgreticiAdim): string { return this.dokunmatik ? a.dokun : a.fare; }

  baslat(d: OgreticiDurum): void {
    this.git(0, d);
  }

  private git(n: number, d: OgreticiDurum): void {
    this.hedef?.classList.remove('ogr-hedef');
    this.hedef = null;
    this.adim = n;
    const a = OGRETICI[n];
    this.bas = { x: d.x, z: d.z, viewH: d.viewH, yol: d.yol, konut: a.id === 'ev' ? d.konut() : 0 };
    this.bekle = 0.6; // adım değişince hemen bitmesin (aynı sürükleme iki adımı geçmesin)
    const noktalar = OGRETICI.map((_, k) => `<i class="${k < n ? 'tam' : k === n ? 'simdi' : ''}"></i>`).join('');
    this.el.innerHTML = `<span class="ogr-yuz">🦉</span><div class="ogr-govde"><p>${this.metin(a)}</p><div class="ogr-alt"><span class="ogr-nokta">${noktalar}</span>`
      + `<button data-ogr="dinle" aria-label="${OGRETICI_METIN.dinle}">🔈</button>`
      + (a.tamam ? `<button data-ogr="tamam" class="go">${OGRETICI_METIN.tamam}</button>` : `<button data-ogr="gec">${OGRETICI_METIN.gec}</button>`)
      + '</div></div>';
    this.el.hidden = false;
    this.el2.hidden = !a.el;
    if (a.hedef) {
      this.hedef = this.root.querySelector<HTMLElement>(a.hedef);
      this.hedef?.classList.add('ogr-hedef');
    }
    this.onSpeak(this.metin(a));
  }

  /** Her karede: adım bittiyse sonrakine geç. */
  update(dt: number, d: OgreticiDurum): void {
    if (this.adim < 0) return;
    if (this.bekle > 0) { this.bekle -= dt; return; }
    const a = OGRETICI[this.adim];
    // Hedef düğme sonradan görünebilir (görev kartı geç açılır): yeniden bul
    if (a.hedef && !this.hedef?.isConnected) { this.hedef = this.root.querySelector<HTMLElement>(a.hedef); this.hedef?.classList.add('ogr-hedef'); }
    if (!adimBitti(a.id, d, this.bas)) return;
    this.onStep();
    if (this.adim + 1 < OGRETICI.length) this.git(this.adim + 1, d);
    else this.bitir();
  }

  bitir(): void {
    this.hedef?.classList.remove('ogr-hedef');
    this.hedef = null;
    this.adim = -1;
    this.el.hidden = true;
    this.el2.hidden = true;
    bitirKaydet();
  }
}
