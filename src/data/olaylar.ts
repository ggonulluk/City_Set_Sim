import { AracTuru } from './araclar';
import type { HizmetId, Kapsam } from './hizmetler';

/**
 * Şehir olayları. Çocuk dostu: kimse zarar görmez, dil yapıcıdır.
 * Doğru hizmet binası varsa ekip aracı trafikte olay yerine gider; yoksa olay kendiliğinden ama yavaş geçer.
 * Kapsamı iyi olan mahallede olay daha seyrek çıkar.
 */
export type OlayTuru = 'yangin' | 'hastalik' | 'kedi';

export interface OlayTanimi {
  ad: string;
  ikon: string;
  /** Sıklığı azaltan kapsam. */
  kapsam: Kapsam;
  /** Ekibi gönderen bina ve araç. */
  hizmet: HizmetId;
  arac: AracTuru;
  /** Ekip vardıktan sonra iş süresi (sn). */
  sure: number;
  /** Ekip gelmezse kendiliğinden geçme süresi (sn). */
  kendiliginden: number;
  /** Göreli sıklık. */
  agirlik: number;
  /** Bölge türü sınırı (yoksa hepsi). */
  bolgeler?: (1 | 2 | 3)[];
  cozuldu: string;
  yardimYok: string;
}

export const OLAYLAR: Record<OlayTuru, OlayTanimi> = {
  yangin: {
    ad: 'Yangın', ikon: '🔥', kapsam: 'yangin', hizmet: 'itfaiye', arac: AracTuru.Itfaiye, sure: 12, kendiliginden: 90, agirlik: 1,
    cozuldu: 'İtfaiye yangını söndürdü! Herkes güvende 👏', yardimYok: 'Yakında itfaiye yok. Bir itfaiye kurarsan hemen gelirler 🚒',
  },
  hastalik: {
    ad: 'Hasta komşu', ikon: '🤒', kapsam: 'saglik', hizmet: 'hastane', arac: AracTuru.Ambulans, sure: 8, kendiliginden: 70, agirlik: 1.2, bolgeler: [1],
    cozuldu: 'Ambulans geldi, komşumuz iyileşiyor 💚', yardimYok: 'Hastane yok. Hastane kurarsan ambulans gelir 🚑',
  },
  kedi: {
    ad: 'Kayıp kedi', ikon: '🐱', kapsam: 'guvenlik', hizmet: 'polis', arac: AracTuru.Polis, sure: 8, kendiliginden: 60, agirlik: 0.8,
    cozuldu: 'Polis kayıp kediyi buldu, sahibine kavuştu 🐈', yardimYok: 'Karakol yok. Karakol kurarsan polis kediyi arar 👮',
  },
};
export const OLAY_TURLERI = Object.keys(OLAYLAR) as OlayTuru[];

export const OLAY = {
  /** Saniyede bina başına olay olasılığı (kapsam yokken). */
  oran: 0.00004,
  /** Kapsam tam iken sıklık bu kadara düşer. */
  kapsamEtkisi: 0.25,
  /** Aynı anda en fazla olay: taban + bina sayısı / bolen. */
  azamiTaban: 2,
  azamiBolen: 200,
  azamiTavan: 8,
  /** Çocuk olaya dokunursa kalan süre bu oranla kısalır. */
  yardimCarpani: 0.5,
};
