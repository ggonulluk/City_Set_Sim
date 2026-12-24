import type { OyunTuru } from './oyunTuru';

/**
 * İlk oturum öğreticisi (Not 60 5. adım; SORULAR 156 1. adım). Her adım çocuk o şeyi gerçekten yapınca biter.
 * Metinler okunur (seslendirme listesine girer). Yön söylenmez ("soldaki", "üstteki"): düzen telefonda
 * değişir; hep "parlayan" düğme denir. Fare ile dokunmatik yalnızca hareket farklıysa ayrı cümledir.
 */
export type OgreticiId = 'gez' | 'yakin' | 'ulasim' | 'yol' | 'ev' | 'gorev' | 'tur';

export interface OgreticiAdim {
  id: OgreticiId;
  fare: string;
  dokun?: string;
  /** Kendiliğinden bitmez: Tamam düğmesi. */
  tamam?: boolean;
}

export const OGRETICI: OgreticiAdim[] = [
  { id: 'gez',
    fare: 'Merhaba! Ben rehberin. Haritayı farenle tutup sürükle, şehrini gez.',
    dokun: 'Merhaba! Ben rehberin. Haritayı parmağınla sürükle, şehrini gez.' },
  { id: 'yakin',
    fare: 'Fare tekerleğini çevir, şehrine yakınlaş ve uzaklaş.',
    dokun: 'İki parmağını açıp kapat, şehrine yakınlaş ve uzaklaş.' },
  { id: 'ulasim', fare: 'Önce yol yapalım. Parlayan düğmeye bas.' },
  { id: 'yol',
    fare: 'Haritaya tıkla ve sürükle: yol çizilir. Bırakınca yol yapılır.',
    dokun: 'Parmağını haritada sürükle: yol çizilir. Bırakınca yol yapılır.' },
  { id: 'ev', fare: 'Şimdi evlere yer açalım. Parlayan düğmeye bas, sonra yolun yanını boya.' },
  { id: 'gorev', tamam: true, fare: 'Evler kendiliğinden gelir. Parlayan kart senin görevin. Şehrine ne gerektiğini orada görürsün.' },
];

/** Son adım: seçilen oyun türü (Sim + Serbest'in türü yoktur, adım atlanır). */
export const OGRETICI_TUR: Record<OyunTuru, string> = {
  serbest: 'Bu oyunda para yok, dilediğin her şeyi kur. İyi eğlenceler!',
  baskan: 'Sen şehir başkanısın. Parlayan yerde paran yazar. Şehrin büyüdükçe kazanırsın. İyi eğlenceler!',
  usta: 'Sen usta başkansın. Paranı, malını ve ham maddeni sen düşünürsün. İyi eğlenceler!',
};

/** O tür için bütün adımlar. */
export const ogreticiAdimlari = (tur: OyunTuru | null): OgreticiAdim[] =>
  tur ? [...OGRETICI, { id: 'tur', tamam: true, fare: OGRETICI_TUR[tur] }] : OGRETICI;

/** Adım bitti mi: ölçümler adımın başındaki değerlerle karşılaştırılır. */
export const OGRETICI_ESIK = {
  /** Kamera en az kaç kare kaydı. */
  gez: 3,
  /** Görüş yüksekliği en az ne kadar değişti (oran). */
  yakin: 0.2,
  /** En az kaç yeni yol karesi. */
  yol: 4,
  /** En az kaç yeni ev karesi. */
  ev: 4,
};

export const OGRETICI_METIN = {
  gec: 'Geç',
  tamam: 'Tamam',
  dinle: 'Dinle',
  yeniden: '🎓 Öğreticiyi yeniden oyna',
  yenidenAciklama: 'İlk adımları yeniden gösterir: gezmek, yol, ev.',
};
