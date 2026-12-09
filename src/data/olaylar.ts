import { AracTuru } from './araclar';
import type { HizmetId, Kapsam } from './hizmetler';

/**
 * Şehir olayları. Çocuk dostu: kimse zarar görmez, dil yapıcıdır.
 * Doğru hizmet binası varsa ekip aracı trafikte olay yerine gider; yoksa olay kendiliğinden ama yavaş geçer.
 * Kapsamı iyi olan mahallede olay daha seyrek çıkar.
 */
export type OlayTuru = 'yangin' | 'hastalik' | 'kedi' | 'ariza' | 'hasar';

export interface OlayTanimi {
  ad: string;
  ikon: string;
  /** Sıklığı azaltan kapsam (yoksa kapsamdan etkilenmez). */
  kapsam?: Kapsam;
  /** Olayın çıktığı bina: bölge binası ya da altyapı tesisi (su, elektrik). */
  hedef?: 'bolge' | 'altyapi';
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
  /** Olay çıkınca haber (Not 28): ne oldu, ekip yolda mı. */
  basladi: string;
  yolda: string;
  /** Simgenin altındaki küçük işaret: ekip yoldaysa araç. */
  aracIkon: string;
}

export const OLAYLAR: Record<OlayTuru, OlayTanimi> = {
  yangin: {
    ad: 'Yangın', ikon: '🔥', kapsam: 'yangin', hizmet: 'itfaiye', arac: AracTuru.Itfaiye, sure: 12, kendiliginden: 90, agirlik: 1,
    cozuldu: 'İtfaiye yangını söndürdü! Herkes güvende 👏', yardimYok: 'Yakında itfaiye yok. Bir itfaiye kurarsan hemen gelirler 🚒',
    basladi: 'Bir evde yangın çıktı! 🔥', yolda: 'İtfaiye yolda 🚒', aracIkon: '🚒',
  },
  hastalik: {
    ad: 'Hasta komşu', ikon: '🤒', kapsam: 'saglik', hizmet: 'hastane', arac: AracTuru.Ambulans, sure: 8, kendiliginden: 70, agirlik: 1.2, bolgeler: [1],
    cozuldu: 'Ambulans geldi, komşumuz iyileşiyor 💚', yardimYok: 'Hastane yok. Hastane kurarsan ambulans gelir 🚑',
    basladi: 'Bir komşumuz hastalandı 🤒', yolda: 'Ambulans yolda 🚑', aracIkon: '🚑',
  },
  kedi: {
    ad: 'Kayıp kedi', ikon: '🐱', kapsam: 'guvenlik', hizmet: 'polis', arac: AracTuru.Polis, sure: 8, kendiliginden: 60, agirlik: 0.8,
    cozuldu: 'Polis kayıp kediyi buldu, sahibine kavuştu 🐈', yardimYok: 'Karakol yok. Karakol kurarsan polis kediyi arar 👮',
    basladi: 'Bir kedi kayboldu! 🐱', yolda: 'Polis kediyi arıyor 🚓', aracIkon: '🚓',
  },
  ariza: {
    ad: 'Arıza', ikon: '🔧', hedef: 'altyapi', hizmet: 'belediye', arac: AracTuru.Tamir, sure: 10, kendiliginden: 80, agirlik: 0.5,
    cozuldu: 'Tamir ekibi arızayı giderdi, tesis yine çalışıyor 🛠️', yardimYok: 'Belediye yok. Belediye kurarsan tamir ekibi gelir 🛠️',
    basladi: 'Bir tesiste arıza var, çalışmıyor 🔧', yolda: 'Tamir ekibi yolda 🛠️', aracIkon: '🛠️',
  },
  hasar: {
    ad: 'Hasar kontrolü', ikon: '⚠️', hizmet: 'belediye', arac: AracTuru.Tamir, sure: 6, kendiliginden: 50, agirlik: 0,
    cozuldu: 'Ekip binayı kontrol etti: sapasağlam! 👷', yardimYok: 'Belediye yok. Belediye kurarsan ekip binaları kontrol eder 👷',
    basladi: 'Bir bina kontrol bekliyor ⚠️', yolda: 'Ekip yolda 👷', aracIkon: '🛠️',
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
  /** Olay haberi en sık bu kadar saniyede bir (her türün ilki hep söylenir). */
  haberAra: 90,
};

/** Hafif deprem: seyrek, kimse zarar görmez; birkaç bina kontrol edilir. */
export const DEPREM = {
  /** Ortalama kaç oyun gününde bir (yeterince büyük şehirde). */
  gun: 4,
  /** Bu kadar binadan küçük şehirde deprem olmaz. */
  enAzBina: 40,
  /** Kontrol edilecek bina sayısı. */
  kontrol: 4,
  /** Ekran sarsıntısı süresi (sn). */
  sarsinti: 2.5,
  haber: 'Hafif bir sarsıntı oldu. Herkes iyi! Ekipler binaları kontrol ediyor 👷',
};

/** Maç akşamı haberleri (Not 24). */
export const MAC_HABER = {
  basOtopark: 'Bu akşam maç var! Taraftarlar stadyumun otoparkına park ediyor ⚽',
  basYok: 'Bu akşam maç var! Stadyumun yanında otopark yok, arabalar yer arayacak ⚽',
  bit: 'Maç bitti! Herkes evine dönüyor 🏁',
  bitPark: (n: number) => `Maç bitti! Otoparktaki ${n} araba sırayla eve dönüyor 🏁`,
  bitDolasti: (n: number) => `Maç bitti! ${n} araba park yeri bulamadı, stadyumun çevresinde dolaştı. Yanına otopark kur 🅿️`,
  /** Bu kadardan az dolaşan araba varsa uyarı yok. */
  azDolasan: 5,
};
