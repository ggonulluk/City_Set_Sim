import type { HizmetId } from './hizmetler';

/**
 * Eğlence semti (docs/plan-bolge-etki.md 2. bölüm, 3. adım): Eğlence diye planlanan bölgede yola bağlı, ayrı türden
 * yeterince eğlence yeri varsa turizmde fazladan birkaç çeşit sayılır (ikinci semt eklemez) ve öğleden sonra gezmeye gelen çoğalır.
 */
export const EGLENCE_SEMTI = {
  /** Yola bağlı en az ayrı tür. */
  enAz: 3,
  /** Turizm çeşidine eklenen (TURIZM.cesitBonus ve tavanı geçerli). */
  cesit: 3,
  /** Gezi saatlerinde (GEZI.saat) yayaların ve otomobillerin ayrıca bu payı semte gider. Araç sayısı artmaz, yolculuğun yeri değişir. */
  yaya: 0.15,
  araba: 0.1,
  /** Kartta örnek gösterilenler (kurulu ya da kilitli olan atlanır). */
  ornek: ['dondurma', 'lokanta', 'sinema', 'basketbol', 'tenis', 'havuz', 'konser', 'avm', 'lunapark'] as readonly HizmetId[],
};

/** Okunan cümleler (sayı yok). */
export const EGLENCE_SEMTI_METIN = {
  oldu: 'Eğlence bölgen eğlence semti oldu! Farklı yerler bir arada olunca daha çok ziyaretçi gelir.',
  soz: 'Burası eğlence semti. Farklı yerler bir arada olunca daha çok ziyaretçi gelir.',
  yolSoz: 'Turistler de gelebilsin diye şehir dışına giden bir yol yap.',
  eksikSoz: 'Eğlence semti olması için buraya farklı eğlence yerleri kur, hepsi yola bağlı olsun.',
};

/** Yalnızca ekranda: Bölgelerim kartının satırları. */
export const EGLENCE_SEMTI_KART = {
  sayi: (n: number, ikon: string) => `🎡 Farklı eğlence yeri ${n}/${EGLENCE_SEMTI.enAz} ${ikon}`,
  ornek: (ikon: string) => `💡 Şunlar olabilir: ${ikon}`,
  oldu: (ikon: string) => `✅ Eğlence semti ${ikon}`,
  ziyaret: '🚶 Öğleden sonra daha çok ziyaretçi',
  turist: '📷 Şehre daha çok turist geliyor',
  /** Çeşit bonusu tavanda: semt turist eklemez. */
  tavan: '📷 Turist için çeşit zaten bol, fazlası eklenmez',
  /** Türlerin hiçbiri turizm getirmiyor (dondurmacı, spor sahası). */
  turistYok: '📷 Turist için sinema ya da müze gibi yerler de kur',
  yolYok: '🛣️ Turist için şehir dışına yol gerek',
};
