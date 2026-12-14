import { T } from '../data/metinler';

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

  constructor(root: HTMLElement, private a: BaslangicActions) {
    this.el = document.createElement('div');
    this.el.className = 'baslangic';
    this.el.hidden = true;
    root.appendChild(this.el);
    this.el.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-b]');
      if (!b) return;
      const k = b.dataset.b as 'devam' | 'yeni' | 'sehirlerim' | 'ayarlar';
      this.a[k]();
    });
  }

  get isOpen(): boolean { return !this.el.hidden; }

  /** devam: son şehrin bilgisi; yeni kurulmuş boş şehirde "Başla" yazar. */
  open(devam: DevamBilgi | null): void {
    const resim = devam?.thumb ? `<img src="${devam.thumb}" alt="">` : `<span class="bres">🏗️</span>`;
    const alt = devam
      ? `${devam.ad ? `${esc(devam.ad)} · ` : ''}👥 ${devam.nufus.toLocaleString('tr-TR')} · ${B.gun} ${devam.gun}`
      : B.yeniBekliyor;
    this.el.innerHTML = `<div class="bkart" role="dialog" aria-label="${B.baslik}">
      <h1><span>🏡</span> ${B.baslik}</h1><p class="bsub">${B.alt}</p>
      <button class="bdevam" data-b="devam">${resim}<div><b>▶ ${devam ? B.devam : B.basla}</b><small>${alt}</small></div></button>
      <div class="bsira">
        <button data-b="yeni"><span>🏙️</span>${B.yeni}</button>
        <button data-b="sehirlerim"><span>📂</span>${B.sehirlerim}</button>
        <button data-b="ayarlar"><span>⚙️</span>${B.ayarlar}</button>
      </div></div>`;
    this.el.hidden = false;
  }

  close(): void { this.el.hidden = true; }
}
