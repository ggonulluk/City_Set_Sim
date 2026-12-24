import { OGREN_KART, TURLAR, type TurDurak, type TurId } from '../data/ogren';
import { AKADEMI_METIN } from '../data/akademi';
import { gorunenHedef, karttanKacin } from './parlat';

const KEY = 'minik-sehir:turlar';

/** Bu cihazda bitirilen turlar (✓). */
export function bitenTurlar(): string[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}

/** 🎓 Öğren kartındaki kısa tur: her durakta bir yer parlar, İleri ile geçilir. Oyun durmaz. */
export class Tur {
  private el = document.createElement('div');
  private id: TurId | null = null;
  private durak = 0;
  private hedef: HTMLElement | null = null;
  private saat = 0;
  onSpeak: (text: string) => void = () => {};
  onStep: () => void = () => {};
  /** Durak değişti (null: tur bitti). Telefonda gizli duran yeri main açar. */
  onDurak: (d: TurDurak | null) => void = () => {};

  constructor(private root: HTMLElement) {
    this.el.className = 'ogretici tur';
    this.el.hidden = true;
    root.append(this.el);
    this.el.addEventListener('click', (e) => {
      const ne = (e.target as HTMLElement).closest('button')?.dataset.tur;
      if (!ne || !this.id) return;
      if (ne === 'dinle') this.onSpeak(this.simdi.metin);
      else if (ne === 'kapat') this.kapat();
      else if (this.durak + 1 < TURLAR[this.id].duraklar.length) { this.onStep(); this.git(this.durak + 1); }
      else { this.bitti(this.id); this.onStep(); this.kapat(); }
    });
  }

  get aktif(): boolean { return this.id !== null; }
  private get simdi(): TurDurak { return TURLAR[this.id!].duraklar[this.durak]; }

  baslat(id: TurId): void { this.id = id; this.git(0); }

  private git(n: number): void {
    const t = TURLAR[this.id!], son = n === t.duraklar.length - 1;
    this.durak = n;
    this.el.style.top = this.el.style.bottom = '';
    const noktalar = t.duraklar.map((_, k) => `<i class="${k < n ? 'tam' : k === n ? 'simdi' : ''}"></i>`).join('');
    this.el.innerHTML = `<span class="ogr-yuz">🦉</span><div class="ogr-govde"><p>${this.simdi.metin}</p><div class="ogr-alt"><span class="ogr-nokta">${noktalar}</span>`
      + `<button data-tur="dinle" aria-label="${AKADEMI_METIN.dinle}">🔈</button>${son ? '' : `<button data-tur="kapat">${OGREN_KART.bitir}</button>`}`
      + `<button data-tur="ileri" class="go">${son ? AKADEMI_METIN.tamam : AKADEMI_METIN.ileri}</button></div></div>`;
    this.el.hidden = false;
    this.onDurak(this.simdi);
    this.parlat();
    this.onSpeak(this.simdi.metin);
  }

  private parlat(): void {
    const h = this.simdi.hedef ? gorunenHedef(this.root, [this.simdi.hedef]) : null;
    if (h !== this.hedef) {
      this.hedef?.classList.remove('ogr-hedef');
      this.hedef = h;
      h?.classList.add('ogr-hedef');
    }
    if (h) karttanKacin(this.el, h);
  }

  update(dt: number): void {
    if (!this.id || (this.saat -= dt) > 0) return;
    this.saat = 0.2;
    this.parlat();
  }

  private bitti(id: TurId): void {
    try { localStorage.setItem(KEY, JSON.stringify([...new Set([...bitenTurlar(), id])])); } catch { /* depo kapalı */ }
  }

  kapat(): void {
    if (!this.id) return;
    this.id = null;
    this.hedef?.classList.remove('ogr-hedef');
    this.hedef = null;
    this.el.hidden = true;
    this.onDurak(null);
  }
}
