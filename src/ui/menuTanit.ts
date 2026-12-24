import { MENU_TANIT, MENU_TANIT_KART, type TanitGrup } from '../data/menuTanit';
import type { GrupId } from '../data/menu';
import { OGRETICI_METIN } from '../data/ogretici';

/** Cihaza yazılır, şehre değil: geri al ve kayıt dosyası etkilenmez. */
export interface TanitDurum { goruldu: string[]; kapali: boolean }

/** Saf: bu menünün cümlesi şimdi çıksın mı. */
export function tanitCikar(d: TanitDurum, g: GrupId, mesgul: boolean): g is TanitGrup {
  return g !== 'gez' && !mesgul && !d.kapali && !d.goruldu.includes(g);
}

const KEY = 'minik-sehir:menu-tanit';

function yukle(): TanitDurum | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return v && Array.isArray(v.goruldu) ? { goruldu: v.goruldu, kapali: !!v.kapali } : null;
  } catch { return null; }
}

/** Menü ilk açılış cümlesi: öğretici balonunun yerinde küçük kart. Kurmayı durdurmaz. */
export class MenuTanit {
  private el = document.createElement('div');
  private grup: TanitGrup | null = null;
  private durum: TanitDurum;
  onSpeak: (text: string) => void = () => {};

  /** eskiOyuncu: ilk kez bakılıyorsa ve oyuncu oyunu zaten biliyorsa cümleler kapalı başlar. */
  constructor(root: HTMLElement, eskiOyuncu: () => boolean) {
    const k = yukle();
    this.durum = k ?? { goruldu: [], kapali: eskiOyuncu() };
    if (!k) this.kaydet();
    this.el.className = 'ogretici menut';
    this.el.hidden = true;
    root.append(this.el);
    this.el.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('button');
      if (!b || !this.grup) return;
      if (b.dataset.mt === 'dinle') { this.onSpeak(MENU_TANIT[this.grup]); return; }
      if (b.dataset.mt === 'kapat') { this.durum.kapali = true; this.kaydet(); }
      this.kapat();
    });
  }

  get acik(): TanitGrup | null { return this.grup; }

  /** Çocuk menüyü açtı. mesgul: ilk adımlar ya da ders sürüyor (o zaman görüldü sayılmaz, sonra çıkar). */
  menuAcildi(g: GrupId, mesgul: boolean): void {
    this.kapat();
    if (!tanitCikar(this.durum, g, mesgul)) return;
    this.durum.goruldu.push(g);
    this.kaydet();
    this.grup = g;
    this.el.innerHTML = `<span class="ogr-yuz">🦉</span><div class="ogr-govde"><p>${MENU_TANIT[g]}</p><div class="ogr-alt">`
      + `<button data-mt="dinle" aria-label="${OGRETICI_METIN.dinle}">🔈</button><button data-mt="kapat">${MENU_TANIT_KART.birDaha}</button>`
      + `<button data-mt="tamam" class="go">${OGRETICI_METIN.tamam}</button></div></div>`;
    this.el.hidden = false;
    this.onSpeak(MENU_TANIT[g]);
  }

  kapat(): void {
    if (!this.grup) return;
    this.grup = null;
    this.el.hidden = true;
  }

  /** Her karede: menü kapandıysa ya da başka menüye geçildiyse kart da kapanır. */
  update(acikMenu: GrupId | null): void {
    if (this.grup && acikMenu !== this.grup) this.kapat();
  }

  get soz(): boolean { return !this.durum.kapali; }

  /** Kurma turunda anlatılan menü ilk açılışta yeniden anlatılmaz. */
  anlatildi(g: TanitGrup): void {
    if (this.durum.goruldu.includes(g)) return;
    this.durum.goruldu.push(g);
    this.kaydet();
  }

  /** 🎓 Öğren kartındaki anahtar: açınca cümleler baştan çıkar. */
  ayarla(acik: boolean): void {
    if (acik) { this.sifirla(); return; }
    this.durum.kapali = true;
    this.kaydet();
    this.kapat();
  }

  /** Cümleler baştan çıkar. */
  sifirla(): void {
    this.durum = { goruldu: [], kapali: false };
    this.kaydet();
  }

  private kaydet(): void {
    try { localStorage.setItem(KEY, JSON.stringify(this.durum)); } catch { /* depo kapalı */ }
  }
}
