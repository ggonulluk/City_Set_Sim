import { BILIYOR_MUSUN, DANISMAN as T, OGUT } from '../data/ogutler';
import { TOPLU, TOPLU_METIN as D } from '../data/topluTasima';
import { OTOBUSLERIM_KART } from '../data/otobuslerim';
import type { DurakAgi } from '../sim/traffic';
import type { Ogut } from '../sim/advisor';

export interface DanismanDurumu {
  score: number;
  cars: number;
  walk: number;
  transit: number;
  rail: number;
  /** rail içindeki vapur payı (Not 64). */
  vapur: number;
  ogutler: Ogut[];
  /** Durak ağı ölçüsü (SORULAR 148); küçük kasabada null. */
  durak: DurakAgi | null;
  /** 🚌 Otobüslerim düğmesi görünsün mü (SORULAR 233). */
  otobus: boolean;
  /** Arabasız gün: kalan oyun saati ya da yenisi için beklenecek saat (yoksa 0). */
  gun: { kalan: number; bekle: number };
}

/** Saf: ağın durumunu anlatan cümle (sayısız, okunur). */
export const durakSozu = (d: DurakAgi, suruyor = false): string => suruyor ? D.gunSuruyorSoz : !d.durak ? D.yok : d.oran < TOPLU.yeter ? D.az : D.yeterli;

/**
 * Trafik danışmanı paneli: üstteki 🚗 yüzüne dokununca açılır.
 * Sorunu, yerini (📍 Göster) ve birden çok çözüm yolunu gösterir.
 */
export class AdvisorPanel {
  private el: HTMLElement;
  private html = '';
  private fact = 0;
  private list: Ogut[] = [];

  private durak: DurakAgi | null = null;
  /** 📍: durak bekleyen mahalleyi göster (main bağlar). */
  onDurak: (i: number, j: number) => void = () => {};
  /** 🚋: arabasız günü başlat ya da neden olmadığını söyle (main bağlar). */
  onGun: () => void = () => {};
  /** 🚌 Otobüslerim'i aç (main bağlar). */
  onOtobus: () => void = () => {};
  private gun = { kalan: 0, bekle: 0 };
  private justOpened = false;

  constructor(root: HTMLElement, private onShow: (o: Ogut) => void, private onOpen: () => void, private onSpeak: (text: string, interrupt?: boolean) => void = () => {}) {
    this.el = document.createElement('div');
    this.el.className = 'advisor';
    this.el.hidden = true;
    root.appendChild(this.el);
    const face = root.querySelector<HTMLElement>('.tface')!;
    face.setAttribute('role', 'button');
    face.tabIndex = 0;
    face.addEventListener('click', () => this.toggle());
    this.el.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!b) return;
      if (b.dataset.x !== undefined) { this.el.hidden = true; return; }
      if (b.dataset.s !== undefined) { const o = this.list[Number(b.dataset.s)]; if (o) this.onSpeak(AdvisorPanel.speech(o), true); return; }
      if (b.dataset.ds !== undefined) { if (this.durak) this.onSpeak(durakSozu(this.durak, this.gun.kalan > 0), true); return; }
      if (b.dataset.otobus !== undefined) { this.onOtobus(); return; }
      if (b.dataset.gun !== undefined) { this.onGun(); return; }
      if (b.dataset.dg !== undefined) { const u = this.durak?.uzak; if (u) this.onDurak(u.i, u.j); return; }
      const o = this.list[Number(b.dataset.k)];
      if (o) this.onShow(o);
    });
  }

  get isOpen(): boolean {
    return !this.el.hidden;
  }

  toggle(): void {
    this.el.hidden = !this.el.hidden;
    if (!this.el.hidden) { this.fact = (this.fact + 1) % BILIYOR_MUSUN.length; this.html = ''; this.justOpened = true; this.onOpen(); }
  }

  /** Açıkken yarım saniyede bir çağrılır; yalnızca içerik değişince yeniden çizilir (düğme tıklaması kaybolmasın). */
  update(d: DanismanDurumu): void {
    if (this.el.hidden) return;
    this.list = d.ogutler;
    this.durak = d.durak;
    this.gun = d.gun;
    const face = d.cars < 5 || d.score > 0.75 ? 2 : d.score > 0.45 ? 1 : 0;
    const pct = (v: number) => `%${Math.round(v * 100)}`;
    const html = `
      <h4>${T.baslik}<button data-x class="x" aria-label="Kapat">✕</button></h4>
      <div class="flow"><b>${T.akis[face]}</b><span>🚶 ${T.yuruyen} ${pct(d.walk)}</span><span>🚌 ${T.otobusle} ${pct(d.transit)}</span>${d.rail - d.vapur > 0.005 ? `<span>🚆 ${T.raylıyla} ${pct(d.rail - d.vapur)}</span>` : ''}${d.vapur > 0.005 ? `<span>⛴️ ${T.vapurla} ${pct(d.vapur)}</span>` : ''}</div>
      ${d.ogutler.map((o, k) => {
        const m = OGUT[o.tur];
        return `<div class="tip ${o.tur}">
          <p><span>${m.ikon}</span>${m.sorun}<button data-s="${k}" class="say" aria-label="Dinle" title="Dinle">🔈</button></p>
          <ul>${m.cozumler.map((c) => `<li>${c}</li>`).join('')}</ul>
          ${o.i !== undefined ? `<button data-k="${k}">${T.goster}</button>` : ''}
        </div>`;
      }).join('')}
      ${d.durak ? AdvisorPanel.durakHtml(d.durak, d.gun, d.otobus) : ''}
      <div class="fact"><b>${T.biliyor}</b> ${BILIYOR_MUSUN[this.fact]}</div>`;
    if (html !== this.html) { this.html = html; this.el.innerHTML = html; }
    // Açılınca en önemli öğüdü oku (okumayı bilmeyen çocuk için)
    if (this.justOpened) { this.justOpened = false; if (d.ogutler[0]) this.onSpeak(AdvisorPanel.speech(d.ogutler[0]), true); }
  }

  private static durakHtml(d: DurakAgi, gun: DanismanDurumu['gun'], otobus: boolean): string {
    const yuzde = Math.round(d.oran * 100), yeter = d.durak > 0 && d.oran >= TOPLU.yeter;
    const kart = gun.kalan > 0 ? `<div class="gun acik">${D.gunSuruyor}<b>${gun.kalan} saat</b></div>`
      : gun.bekle > 0 ? `<div class="gun">${D.gunBekle}<b>${gun.bekle} saat</b></div>`
        : `<button data-gun class="gunb${yeter ? '' : ' kapali'}">${yeter ? D.gunDugme : D.gunOnce}</button>`;
    return `<div class="tip durak${yeter ? ' yeter' : ''}">
      <p><span>🚏</span>${D.baslik}<b>%${yuzde}</b><button data-ds class="say" aria-label="Dinle" title="Dinle">🔈</button></p>
      <div class="dbar"><i style="width:${yuzde}%"></i></div><small style="left:${TOPLU.yeter * 100}%">${D.yeter}</small>
      <div class="dsoz">${durakSozu(d, gun.kalan > 0).replace(/^\S+ /, '')}</div>
      ${kart}
      ${d.uzak ? `<button data-dg>${D.goster}</button>` : ''}
      ${otobus ? `<button data-otobus>🚌 ${OTOBUSLERIM_KART.baslik}</button>` : ''}
    </div>`;
  }

  /** Bir öğüdün sesli hali: sorun ve çözümler. */
  static speech(o: Ogut): string {
    const m = OGUT[o.tur];
    return `${m.sorun} ${m.cozumler.length > 1 ? T.dene : ''} ${m.cozumler.join(' ')}`;
  }
}
