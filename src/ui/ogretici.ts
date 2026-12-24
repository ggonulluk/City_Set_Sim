import { OGRETICI, OGRETICI_ESIK, OGRETICI_METIN, ogreticiAdimlari, type OgreticiAdim, type OgreticiId } from '../data/ogretici';
import type { OyunTuru } from '../data/oyunTuru';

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
    case 'ulasim': return d.tool === 'yol';
    case 'yol': return d.yol - bas.yol >= E.yol;
    case 'ev': return d.konut() - bas.konut >= E.ev;
    case 'gorev': case 'tur': return false; // Tamam düğmesi
  }
}

/**
 * Saf: adımda parlayacak düğmeler (görünen ilki parlar). Boşsa iş haritadadır (👆).
 * Menü yanlış araçla açıldıysa (son kullanılan gelir) çekmecedeki doğru araç parlar.
 */
export function adimHedef(id: OgreticiId, tool: string): string[] {
  switch (id) {
    case 'ulasim': return ['patika', 'kavsak', 'ray'].includes(tool) ? ['.drawer [data-tool="yol"]', '[data-grup="ulasim"]'] : ['[data-grup="ulasim"]'];
    case 'ev': return tool === 'konut' ? [] : ['ticaret', 'sanayi'].includes(tool) ? ['.drawer [data-tool="konut"]', '[data-grup="bolge"]'] : ['[data-grup="bolge"]'];
    case 'gorev': return ['.mission'];
    case 'tur': return ['.money'];
    default: return [];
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
  private adimlar: OgreticiAdim[] = OGRETICI;
  private bas = { x: 0, z: 0, viewH: 1, yol: 0, konut: 0 };
  private hedef: HTMLElement | null = null;
  private bekle = 0;
  /** Hedefe yeniden bakma sayacı (sn): her karede düzen ölçülmesin. */
  private bakSaat = 0;
  private haritada = false;
  private durum: OgreticiDurum | null = null;
  /** Adım metnini okut (main: seslendirme). */
  onSpeak: (text: string) => void = () => {};
  /** Araç hazır, sıra haritada: telefonda çekmece kapanır ki harita görünsün. */
  onHarita: () => void = () => {};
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
      if (b.dataset.ogr === 'gec') this.bitir();
      else if (b.dataset.ogr === 'tamam') this.ileri();
      else if (b.dataset.ogr === 'dinle') this.onSpeak(this.metin(this.adimlar[this.adim]));
    });
  }

  get aktif(): boolean { return this.adim >= 0; }
  get adimId(): OgreticiId | null { return this.adim >= 0 ? this.adimlar[this.adim].id : null; }

  private metin(a: OgreticiAdim): string { return this.dokunmatik ? a.dokun ?? a.fare : a.fare; }

  baslat(d: OgreticiDurum, tur: OyunTuru | null = null): void {
    this.adimlar = ogreticiAdimlari(tur);
    this.git(0, d);
  }

  private git(n: number, d: OgreticiDurum): void {
    this.adim = n;
    const a = this.adimlar[n];
    this.durum = d;
    this.el.style.top = this.el.style.bottom = '';
    this.bas = { x: d.x, z: d.z, viewH: d.viewH, yol: d.yol, konut: a.id === 'ev' ? d.konut() : 0 };
    this.bekle = 0.6; // adım değişince hemen bitmesin (aynı sürükleme iki adımı geçmesin)
    const noktalar = this.adimlar.map((_, k) => `<i class="${k < n ? 'tam' : k === n ? 'simdi' : ''}"></i>`).join('');
    this.el.innerHTML = `<span class="ogr-yuz">🦉</span><div class="ogr-govde"><p>${this.metin(a)}</p><div class="ogr-alt"><span class="ogr-nokta">${noktalar}</span>`
      + `<button data-ogr="dinle" aria-label="${OGRETICI_METIN.dinle}">🔈</button>`
      + (a.tamam ? `<button data-ogr="tamam" class="go">${OGRETICI_METIN.tamam}</button>` : `<button data-ogr="gec">${OGRETICI_METIN.gec}</button>`)
      + '</div></div>';
    this.el.hidden = false;
    this.parlat(d.tool);
    this.onSpeak(this.metin(a));
  }

  /** Hedef düğmeyi parlat (araç değişince ya da görev kartı geç açılınca hedef değişebilir). */
  private parlat(tool: string): void {
    const id = this.adimlar[this.adim].id, sec = adimHedef(id, tool);
    let h: HTMLElement | null = null;
    for (const s of sec) { const x = this.root.querySelector<HTMLElement>(s); if (x && x.getClientRects().length) { h = x; break; } }
    const harita = id === 'yol' || (id === 'ev' && !sec.length);
    if (harita && !this.haritada) this.onHarita();
    this.haritada = harita;
    this.el2.hidden = !(id === 'gez' || harita);
    if (h !== this.hedef) {
      this.hedef?.classList.remove('ogr-hedef');
      this.hedef = h;
      h?.classList.add('ogr-hedef');
    }
    if (h) this.kacin(h);
  }

  /** Rehber kartı parlayan yeri örtüyorsa hemen altına (ekranın alt yarısındaysa üstüne) geçer. */
  private kacin(h: HTMLElement): void {
    const a = h.getBoundingClientRect(), b = this.el.getBoundingClientRect();
    if (a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom) return;
    if (a.top + a.bottom < innerHeight) { this.el.style.top = `${Math.round(a.bottom + 10)}px`; this.el.style.bottom = 'auto'; }
    else { this.el.style.bottom = `${Math.round(innerHeight - a.top + 10)}px`; this.el.style.top = 'auto'; }
  }

  /** Her karede: adım bittiyse sonrakine geç. */
  update(dt: number, d: OgreticiDurum): void {
    if (this.adim < 0) return;
    this.durum = d;
    if ((this.bakSaat -= dt) <= 0) { this.bakSaat = 0.2; this.parlat(d.tool); }
    if (this.bekle > 0) { this.bekle -= dt; return; }
    if (adimBitti(this.adimlar[this.adim].id, d, this.bas)) this.ileri();
  }

  private ileri(): void {
    this.onStep();
    if (this.adim + 1 < this.adimlar.length && this.durum) this.git(this.adim + 1, this.durum);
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
