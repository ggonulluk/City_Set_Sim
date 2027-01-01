import { HATA_KART, HATA_KORUMA, HATA_METIN } from '../data/ekran';

/**
 * Oyun döngüsünün koruması (SORULAR 322): bir karede hata olursa oyun sürmeyi dener; hata üst üste gelirse
 * döngü durur ve çocuğa "Yeniden aç" kartı çıkar. Hatalı durumda kayıt yapılmaz: son sağlam kayıt ezilmesin.
 */
export class HataSayaci {
  private puan = 0;
  bitti = false;
  /** Son kare hatasız mı (kayıt yalnızca o zaman yapılır). */
  get saglam(): boolean { return this.puan === 0; }
  /** Karenin sonucu; oyun bu karede durduysa true. */
  sonuc(hata: boolean): boolean {
    this.puan = hata ? this.puan + 1 : Math.max(0, this.puan - 1);
    if (this.bitti || this.puan < HATA_KORUMA.sinir) return false;
    return (this.bitti = true);
  }
}

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const AN = 'minik-sehir:hata-an';
/** Az önce de durmuş muydu (yeniden açmak işe yaramadı)? Şimdiki anı da yazar. */
export function yineMi(simdi: number, depo?: Pick<Storage, 'getItem' | 'setItem'>): boolean {
  try {
    const d = depo ?? sessionStorage, once = Number(d.getItem(AN)) || 0;
    d.setItem(AN, String(simdi));
    return once > 0 && simdi - once < HATA_KORUMA.yine * 1000;
  } catch { return false; }
}

/** `orta`: cümlenin altına hazır HTML. Ekranın ortasında tek cümle ve bir iki büyük düğme; düğmeye basınca kapanır. */
export function uyariKarti(root: HTMLElement, soz: string, dugmeler: [string, () => void][], alt = '', orta = ''): void {
  const el = document.createElement('div');
  el.className = 'ekrankaybi hatakart';
  el.innerHTML = `<div class="ekart" role="alertdialog"><p>${esc(soz)}</p>${orta}${dugmeler.map(([ad], k) => `<button type="button" data-hata="${k}"${k ? ' class="ikinci"' : ''}>${ad}</button>`).join('')}${alt ? `<small>${esc(alt)}</small>` : ''}</div>`;
  el.addEventListener('click', (o) => {
    const k = (o.target as HTMLElement).closest<HTMLElement>('[data-hata]')?.dataset.hata;
    if (k !== undefined) { el.remove(); dugmeler[Number(k)][1](); }
  });
  root.appendChild(el);
}

export interface HataKorumaActions {
  durdu(soz: string): void;
  /** Son kayıttan yeniden aç. */
  yenile(): void;
  /** Şehri kenara koyup yeni şehirle aç. */
  yeni(): void;
  /** Çocuğun kendi şehri mi oynanıyor (deneme şehrinde ve Görev Modu'nda kayıt suçlu değildir). */
  kendiSehri(): boolean;
}

export class HataKoruma {
  readonly sayac = new HataSayaci();
  constructor(private root: HTMLElement, private a: HataKorumaActions) {}

  sar(kare: (now: number) => void): (now: number) => void {
    return (now) => {
      if (!HATA_KORUMA.acik) { kare(now); return; }
      if (this.sayac.bitti) return;
      try { kare(now); this.sayac.sonuc(false); } catch (e) {
        if (this.sayac.saglam) console.error(e); // her karede değil, dizinin başında
        if (this.sayac.sonuc(true)) this.goster(e);
      }
    };
  }

  private goster(e: unknown): void {
    const yine = yineMi(Date.now()) && this.a.kendiSehri(), soz = yine ? HATA_METIN.yine : HATA_METIN.durdu;
    const dug: [string, () => void][] = [[HATA_KART.yenile, () => this.a.yenile()]];
    if (yine) dug.push([HATA_KART.yeni, () => this.a.yeni()]);
    uyariKarti(this.root, soz, dug, `${HATA_KART.ayrinti} ${String((e as Error)?.message ?? e).slice(0, 120)}`);
    try { this.a.durdu(soz); } catch { /* ses de bozulmuş olabilir: kart yeter */ }
  }
}
