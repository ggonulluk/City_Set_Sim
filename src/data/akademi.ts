/**
 * Akademiler (Not 94). Her akademi kısa bir ders: birkaç anlatım cümlesi (haritada gösterimle),
 * sonunda gerçek şehirde küçük bir "dene" adımı. Ders bitince gelişmiş öğeler açılır.
 * Cümleler okunur (seslendirme listesine girer): sayı yok, kodda birleştirilmez.
 */
export type AkademiId = 'trafik';

/** anlat: İleri düğmesiyle geçilir. dene: çocuk şehirde istenen şeyi yapınca biter. */
export type DersTur = 'anlat' | 'dene';
/** Haritada ne gösterilir: en kalabalık kavşak ya da şehirdeki hazır kavşak. */
export type DersHedef = 'kavsak' | 'parca';

export interface DersAdim {
  tur: DersTur;
  metin: string;
  hedef?: DersHedef;
}

export interface Akademi {
  ad: string;
  ikon: string;
  adimlar: DersAdim[];
  /** Ders bitince söylenir (açılan öğeler). */
  bitti: string;
}

export const AKADEMI: Record<AkademiId, Akademi> = {
  trafik: {
    ad: 'Ulaşım Akademisi',
    ikon: '🎓',
    adimlar: [
      { tur: 'anlat', metin: 'Ulaşım Akademisine hoş geldin! Gelişmiş yolları kurmadan önce kavşakları öğrenelim.' },
      { tur: 'anlat', hedef: 'kavsak', metin: 'Kavşak, yolların buluştuğu yerdir. Şehrinin en kalabalık kavşağı işte burada.' },
      { tur: 'anlat', hedef: 'kavsak', metin: 'Sola dönen araba, karşıdan gelenlerin geçmesini bekler. Arkasındakiler de bekler, kuyruk böyle oluşur.' },
      { tur: 'anlat', metin: 'Işık sırayı düzenler: yönler sırayla geçer. Göbekte herkes aynı yöne döner, kimse uzun süre durmaz.' },
      { tur: 'anlat', metin: 'Köprülü kavşakta düz gidenler üstten geçer, birbirini hiç beklemez. Dönmek isteyenler yandaki bağlantı yolunu kullanır.' },
      { tur: 'anlat', hedef: 'parca', metin: 'Yonca kavşakta köşelerde küçük halkalar vardır. Araçlar halkadan dolaşıp durmadan öbür yola katılır.' },
      { tur: 'anlat', metin: 'Tek yönlü yolda herkes aynı yöne gider. Katılım rampasında yan yoldaki araç, ana yolda boşluk görünce katılır.' },
      { tur: 'dene', hedef: 'kavsak', metin: 'Şimdi sen dene: Kavşak aracıyla bir kavşağa ışık, göbek ya da rampa koy.' },
    ],
    bitti: 'Tebrikler, dersi bitirdin! Hazır kavşaklar açıldı: elmas, yarım yonca ve yonca. Yol aracındaki parçalarda bulabilirsin.',
  },
};

export const AKADEMI_METIN = {
  ileri: 'İleri',
  sonra: 'Sonra',
  tamam: 'Tamam',
  dinle: 'Dinle',
  /** Şehirde hiç kavşak yokken dene adımı: denemeden bitirilebilir. */
  kavsakYok: 'Şehrinde henüz kavşak yok. Yolları birleştirince kavşak olur; şimdilik Tamam diyebilirsin.',
  /** Yol aracındaki parça satırındaki düğme. */
  dugme: 'Akademi',
  gunluk: 'Ulaşım Akademisi dersini bitirdin',
};
