import { EKRAN_KAYBI, EKRAN_METIN } from '../data/ekran';

export type EkranDurumu = 'tamam' | 'bekle' | 'yeniden';

/** Saf: kayıp anı (sn, yoksa null) ve şimdiki zamana göre ne gösterileceği. */
export function ekranDurumu(kayipAn: number | null, simdi: number, bekle = EKRAN_KAYBI.bekle): EkranDurumu {
  if (kayipAn === null) return 'tamam';
  return simdi - kayipAn >= bekle ? 'yeniden' : 'bekle';
}

export interface EkranKaybiActions {
  /** Bağlam gitti: şehri hemen kaydet. */
  kaydet(): void;
  /** Bağlam geri geldi (Three.js yeniden yükledi): kalite ölçümünü sıfırla vb. */
  geldi(): void;
  /** Çocuk "Yeniden aç"a bastı: sayfayı kayıttan yeniden aç. */
  yenile(): void;
  /** Metni oku (rehber). */
  oku(text: string): void;
}

/**
 * Ekran kaybı katmanı: bağlam gidince "dinleniyor", `bekle` saniye içinde geri gelmezse
 * kaydedildi + 🔄 Yeniden aç düğmesi. Geri gelirse kendiliğinden kapanır.
 */
export class EkranKaybi {
  private el: HTMLElement;
  private kayipAn: number | null = null;
  private zaman = 0;
  private durum: EkranDurumu = 'tamam';

  constructor(root: HTMLElement, canvas: HTMLCanvasElement, private a: EkranKaybiActions) {
    this.el = document.createElement('div');
    this.el.className = 'ekrankaybi';
    this.el.hidden = true;
    root.appendChild(this.el);
    this.el.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('button')) this.a.yenile(); });
    canvas.addEventListener('webglcontextlost', () => {
      this.kayipAn = performance.now() / 1000;
      try { this.a.kaydet(); } catch { /* kayıt olmasa da düğme çıksın */ }
      this.guncelle();
      clearInterval(this.zaman);
      this.zaman = window.setInterval(() => this.guncelle(), 500);
    });
    canvas.addEventListener('webglcontextrestored', () => {
      this.kayipAn = null;
      clearInterval(this.zaman);
      this.guncelle();
      this.a.geldi();
    });
  }

  private guncelle(): void {
    const d = ekranDurumu(this.kayipAn, performance.now() / 1000);
    if (d === this.durum) return;
    this.durum = d;
    this.el.hidden = d === 'tamam';
    if (d === 'bekle') this.el.innerHTML = `<div class="ekart"><p>${EKRAN_METIN.dinleniyor}</p></div>`;
    else if (d === 'yeniden') {
      this.el.innerHTML = `<div class="ekart"><p>${EKRAN_METIN.yeniden}</p><button type="button">${EKRAN_METIN.dugme}</button></div>`;
      this.a.oku(EKRAN_METIN.yeniden);
    }
  }
}
