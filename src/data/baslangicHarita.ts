/**
 * Başlangıç ekranının haritası (SORULAR 223): düğmeler hazır bir harita resminin üstünde küçük şehirler gibi durur.
 * Resimleri `node scripts/baslangic-harita.mjs` bu dosyadaki yerlerden üretir; yer değişirse resim yeniden çizilir.
 */
export type HaritaDugme = 'devam' | 'yeni' | 'sehirlerim' | 'merkez' | 'ayarlar';
export type HaritaDuzen = 'genis' | 'dik' | 'yatay';
type Nokta = readonly [x: number, y: number];

export interface Duzen {
  /** Her şeyin sığdığı alan (tasarım pikseli); ekrana göre bir bütün olarak büyür, küçülür. */
  en: number; boy: number;
  /** Resim bu alandan geniştir: farklı en-boy oranında kenarda boşluk kalmasın. Ortaları aynıdır. */
  resim: string; resimEn: number; resimBoy: number;
  /** Şehrin resimdeki yeri (tasarım alanında). */
  sehir: Record<HaritaDugme, Nokta>;
  /** Düğmenin ortası. */
  dugme: Record<HaritaDugme, Nokta>;
  /** Yalnızca resim üretilirken: kameranın gördüğü yükseklik (alanın boyu için), sola ve aşağı kayma, şehirlerin yarıçapı. */
  cizim: { gorus: number; kay: number; buyuk: number; kucuk: number; asagi: number };
}

export const BAS_HARITA = {
  /** false: eski ortadaki kart geri gelir. */
  acik: true,
  /** Yatay telefon düzeni bundan kısa ekranlarda. */
  yatayBoy: 560,
  /** Tasarım pikseli en çok bu kadar büyür. */
  azami: 1.8,
  duzen: {
    genis: {
      en: 1200, boy: 790, resim: 'genis.webp', resimEn: 1780, resimBoy: 930,
      sehir: { devam: [600, 325], yeni: [215, 255], sehirlerim: [210, 535], merkez: [985, 255], ayarlar: [1070, 480] },
      dugme: { devam: [600, 464], yeni: [215, 362], sehirlerim: [210, 642], merkez: [985, 356], ayarlar: [1070, 587] },
      cizim: { gorus: 40, kay: 0, buyuk: 6, kucuk: 4, asagi: 0 },
    },
    dik: {
      en: 390, boy: 780, resim: 'dik.webp', resimEn: 800, resimBoy: 880,
      sehir: { devam: [195, 205], yeni: [95, 400], sehirlerim: [292, 400], merkez: [104, 555], ayarlar: [292, 555] },
      dugme: { devam: [195, 307], yeni: [95, 480], sehirlerim: [292, 480], merkez: [104, 632], ayarlar: [292, 634] },
      cizim: { gorus: 56, kay: 9, buyuk: 6, kucuk: 4, asagi: 7 },
    },
    yatay: {
      en: 760, boy: 350, resim: 'yatay.webp', resimEn: 1000, resimBoy: 440,
      sehir: { devam: [380, 148], yeni: [118, 72], sehirlerim: [118, 205], merkez: [642, 72], ayarlar: [642, 205] },
      dugme: { devam: [380, 236], yeni: [118, 130], sehirlerim: [118, 262], merkez: [642, 130], ayarlar: [642, 262] },
      cizim: { gorus: 30, kay: 0, buyuk: 5, kucuk: 3, asagi: 0 },
    },
  } satisfies Record<HaritaDuzen, Duzen>,
};
