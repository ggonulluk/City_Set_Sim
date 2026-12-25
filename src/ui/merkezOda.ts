import { MERKEZ_KART as K, MERKEZ_ODA } from '../data/merkez';
import type { Cagri, GorevMerkezi } from '../sim/merkez';

/** Küçük pencerede gösterilecek çağrı: çalışan ekip (önce bakılan çağrınınki), yoksa yoldaki ekip. */
export function pencereCagri(g: Pick<GorevMerkezi, 'cagri' | 'cagrilar'>): Cagri | null {
  for (const evre of ['is', 'yolda'] as const) {
    if (g.cagri?.evre === evre) return g.cagri;
    const c = g.cagrilar.find((x) => x.evre === evre);
    if (c) return c;
  }
  return null;
}

/**
 * Pencere oyunu yavaşlatmasın (SORULAR 219): önce penceresiz kare hızı ölçülür, yeterliyse açılır;
 * açıkken hız düşerse bir daha açılmamak üzere kapanır. Böylece her cihaz kendi ölçümüyle karar verir.
 */
export class PencereOlcum {
  durum: 'olcum' | 'acik' | 'kapali' = 'olcum';
  /** Son ölçülen kare hızı (hata ayıklama satırı). */
  fps = 0;
  private t = 0;
  private n = 0;
  private bekle: number = MERKEZ_ODA.isin;
  private deneme = 0;

  /** Her karede gerçek süreyle; `cizildi`: pencerede canlı görüntü var. Durum değiştiyse true. */
  adim(sn: number, cizildi: boolean): boolean {
    if (this.durum === 'kapali' || (this.durum === 'acik' && !cizildi)) return false;
    if (sn > 0.5) { this.t = this.n = 0; return false; } // sekme arkadaydı
    if (this.bekle > 0) { this.bekle -= sn; return false; }
    this.t += sn; this.n++;
    if (this.t < MERKEZ_ODA.olcum) return false;
    this.fps = this.n / this.t; this.t = this.n = 0;
    if (this.durum === 'olcum') {
      if (this.fps >= MERKEZ_ODA.acFps) this.durum = 'acik';
      else if (++this.deneme >= MERKEZ_ODA.deneme) this.durum = 'kapali';
      else return false;
      this.bekle = MERKEZ_ODA.isin; // ilk canlı görüntünün hazırlığı sayılmasın
      return true;
    }
    if (this.fps >= MERKEZ_ODA.kapaFps) return false;
    this.durum = 'kapali';
    return true;
  }
}

/** Kontrol odası: ekranı çevreleyen koyu çerçeve, üst şerit ve bilgisayarda küçük canlı pencere. */
export class MerkezOda {
  readonly el = document.createElement('div');
  readonly pencere = document.createElement('button');
  readonly tuval = document.createElement('canvas');
  private yazi = '';
  private etiket = '';

  constructor(kok: HTMLElement, buyut: () => void) {
    this.el.className = 'moda'; this.el.hidden = true;
    this.el.innerHTML = `<div class="moust"><b>${K.baslik}</b><span></span><i>⭐ 0</i></div>`;
    this.pencere.className = 'mpencere'; this.pencere.hidden = true;
    this.pencere.innerHTML = '<b></b><em></em>';
    this.pencere.prepend(this.tuval);
    this.pencere.addEventListener('click', buyut);
    kok.append(this.el, this.pencere);
  }

  guncelle(g: GorevMerkezi): void {
    const no = g.cagrilar.map((c) => c.no), s = g.karne ? '' : no.length ? K.sayac(Math.min(...no), g.toplam, no.length) : K.sayac(g.sonuclar.length + 1, g.toplam, g.siradakiDalga);
    const y = g.sonuclar.reduce((a, r) => a + r.yildiz, 0), yazi = `${s}|${y}`;
    if (yazi === this.yazi) return;
    this.yazi = yazi;
    this.el.querySelector('span')!.textContent = s;
    this.el.querySelector('i')!.textContent = `⭐ ${y}`;
  }

  /** Pencerenin yazısı; `ad` boşsa görüntü yok, bekleme ekranı durur. */
  goster(ad: string, buyur: boolean): void {
    const e = `${ad}|${buyur}`;
    if (e === this.etiket) return;
    this.etiket = e;
    this.pencere.classList.toggle('bos', !ad);
    this.pencere.disabled = !ad;
    this.pencere.querySelector('b')!.textContent = ad || K.pencereBos;
    this.pencere.querySelector('em')!.textContent = buyur ? K.buyut : '';
    this.pencere.setAttribute('aria-label', ad ? `${K.canli}: ${ad}` : K.pencereBos);
  }
}
