import { IPUCU_SINIR, KANAL_BILGI, KANALLAR, OKU_BILGI, OKU_TURLERI, SES_METIN as T, VARSAYILAN_SES, type Kanal, type OkuTur, type SesAyar } from '../data/ses';

const KEY = 'minik-sehir-ses';

/** Kayıtlı ses ayarı (yoksa varsayılan). Bozuk ya da eksik kayıt varsayılanla tamamlanır. */
export function loadSoundSettings(): SesAyar {
  const d: SesAyar = structuredClone(VARSAYILAN_SES);
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<SesAyar> | null;
    if (!s) return d;
    if (typeof s.ana === 'number') d.ana = s.ana;
    if (typeof s.acik === 'boolean') d.acik = s.acik;
    if (typeof s.hiz === 'number') d.hiz = s.hiz;
    if (typeof s.ipucuSay === 'number') d.ipucuSay = s.ipucuSay;
    for (const k of OKU_TURLERI) if (typeof s.oku?.[k] === 'boolean') d.oku[k] = s.oku[k];
    for (const k of KANALLAR) {
      const c = s.kanal?.[k];
      if (c && typeof c.ses === 'number') d.kanal[k].ses = c.ses;
      if (c && typeof c.acik === 'boolean') d.kanal[k].acik = c.acik;
    }
  } catch { /* varsayılan */ }
  return d;
}

/**
 * Binaya dokununca ne okunur (Not 83): ad 🏗️ Yapım ile, ipucu 💡 İpuçları ile ayrı ayrı.
 * `durum` (kargo deposu) ipucunun yerine geçer ve adla birlikte okunur.
 * ipucuOkundu: sayaç bu okumayla artmalı (ses gerçekten açıksa).
 */
export function secimOkunacak(a: SesAyar, ad: string, ipucu: string, durum?: string): { metin: string; ipucuOkundu: boolean } {
  const parca: string[] = [];
  let ipucuOkundu = false;
  if (a.oku.yapim) { parca.push(`${ad}.`); if (durum) parca.push(durum); }
  const sesVar = a.acik && a.ana > 0 && a.kanal.konusma.acik && a.kanal.konusma.ses > 0;
  if (!durum && a.oku.ipucu && a.ipucuSay < IPUCU_SINIR && sesVar) { parca.push(ipucu); ipucuOkundu = true; }
  return { metin: parca.join(' '), ipucuOkundu };
}

/** İpucu bir kez daha okundu: sayaç artar, sınıra varınca ipuçları kapanır. Kapandıysa true. */
export function ipucuSaydi(a: SesAyar): boolean {
  a.ipucuSay++;
  if (a.ipucuSay < IPUCU_SINIR) return false;
  a.oku.ipucu = false;
  return true;
}

/**
 * 🔊 düğmesi ve ses paneli: ana ses, her kanal için aç/kapa ve düzey.
 * Değişiklik hemen uygulanır ve cihazda saklanır.
 */
export class SoundPanel {
  private el: HTMLElement;
  private btn: HTMLButtonElement;

  /** speechNote: seslendirme çalışmıyorsa nedeni (yoksa null). */
  constructor(root: HTMLElement, private ayar: SesAyar, private onChange: (a: SesAyar, k?: Kanal) => void, private speechNote: () => string | null = () => null) {
    this.btn = document.createElement('button');
    this.btn.className = 'soundbtn';
    this.btn.setAttribute('aria-label', T.dugme);
    this.btn.title = T.dugme;
    root.querySelector('.controls')!.append(this.btn);
    this.el = document.createElement('div');
    this.el.className = 'soundpanel';
    this.el.hidden = true;
    root.appendChild(this.el);
    this.btn.addEventListener('click', () => { this.el.hidden = !this.el.hidden; if (!this.el.hidden) this.render(); });
    this.render();
    this.el.addEventListener('input', (e) => {
      const inp = e.target as HTMLInputElement;
      const v = Number(inp.value) / 100;
      const k = inp.dataset.k as Kanal | 'ana' | 'hiz';
      if (k === 'hiz') { this.ayar.hiz = Number(inp.value) / 100; this.commit('konusma'); return; }
      if (k === 'ana') this.ayar.ana = v; else this.ayar.kanal[k].ses = v;
      this.commit(k === 'ana' ? undefined : k);
    });
    this.el.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!b) return;
      if (b.dataset.t === 'hepsi') this.ayar.acik = !this.ayar.acik;
      else if (b.dataset.t === 'kapat') { this.el.hidden = true; return; }
      else if (b.dataset.oku) {
        const k = b.dataset.oku as OkuTur;
        this.ayar.oku[k] = !this.ayar.oku[k];
        if (k === 'ipucu' && this.ayar.oku.ipucu) this.ayar.ipucuSay = 0; // yeniden açıldı: baştan okur
        this.render(); this.commit(); return;
      }
      else if (b.dataset.t) { const c = this.ayar.kanal[b.dataset.t as Kanal]; c.acik = !c.acik; }
      this.render();
      this.commit(b.dataset.t && b.dataset.t !== 'hepsi' ? (b.dataset.t as Kanal) : undefined);
    });
  }
  /** Ayar oyun içinde değişti (ipucu sayacı): sakla, panel açıksa yenile. */
  kaydet(): void { if (!this.el.hidden) this.render(); this.commit(); }

  /** Ayarlar panelinden açılır (Not 60). */
  open(): void { this.el.hidden = false; this.render(); }


  private commit(k?: Kanal): void {
    try { localStorage.setItem(KEY, JSON.stringify(this.ayar)); } catch { /* depo dolu: yine de uygula */ }
    this.syncButton();
    this.onChange(this.ayar, k);
  }

  private syncButton(): void {
    this.btn.textContent = this.ayar.acik && this.ayar.ana > 0 ? '🔊' : '🔇';
  }

  private speechExtra(on: boolean): string {
    const note = this.speechNote();
    return `<div class="srow sub ${on ? '' : 'off'}"><span>${T.yavas}</span>
      <input type="range" min="60" max="130" step="5" data-k="hiz" value="${Math.round(this.ayar.hiz * 100)}" ${on ? '' : 'disabled'} aria-label="${T.hiz}"><span>${T.hizli}</span></div>
      <div class="soku ${on ? '' : 'off'}"><b>${T.okuBaslik}</b><div>${OKU_TURLERI.map((k) => {
        const i = OKU_BILGI[k], a = this.ayar.oku[k];
        return `<button data-oku="${k}" class="${a ? 'on' : ''}" aria-pressed="${a}" title="${i.aciklama}" ${on ? '' : 'disabled'}>${a ? '✅' : '⬜'} ${i.ikon} ${i.ad}</button>`;
      }).join('')}</div><small>${T.okuNot}</small></div>
      ${note ? `<p class="snote">${note}</p>` : ''}`;
  }

  private render(): void {
    const a = this.ayar;
    const pct = (v: number) => Math.round(v * 100);
    this.el.innerHTML = `
      <h4>${T.baslik}<button data-t="kapat" class="x" aria-label="Kapat">✕</button></h4>
      <div class="srow main">
        <span>${T.ana}</span>
        <input type="range" min="0" max="100" step="5" data-k="ana" value="${pct(a.ana)}" ${a.acik ? '' : 'disabled'} aria-label="${T.ana}">
      </div>
      ${KANALLAR.map((k) => {
        const c = a.kanal[k], info = KANAL_BILGI[k];
        return `<div class="srow ${c.acik && a.acik ? '' : 'off'}">
          <button data-t="${k}" class="tog ${c.acik ? 'on' : ''}" aria-pressed="${c.acik}" title="${info.aciklama}">${info.ikon}</button>
          <label><b>${info.ad}</b><small>${info.aciklama}</small>
          <input type="range" min="0" max="100" step="5" data-k="${k}" value="${pct(c.ses)}" ${c.acik && a.acik ? '' : 'disabled'} aria-label="${info.ad}"></label>
        </div>${k === 'konusma' ? this.speechExtra(c.acik && a.acik) : ''}`;
      }).join('')}
      <button data-t="hepsi" class="all">${a.acik ? T.kapat : T.ac}</button>`;
    this.syncButton();
  }
}
