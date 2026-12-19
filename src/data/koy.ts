import type { HizmetId } from './hizmetler';

/**
 * Köy ve tarım (Not 114). Köy = kırsal yoğunlukla çizilmiş bölge kareleri.
 * Tarım yapıları yalnızca köyün yanına kurulur; eski kayıtlarda dışarıda kalanlar yarı ürün verir.
 */
export const KOY = {
  /** Tarım yapısının köy sayılması için en yakın kırsal bölge karesine en çok bu kadar kare. */
  yaricap: 3,
  /** Köy dışında kalmış (eski kayıt) tarım yapısının ürün oranı. */
  disVerim: 0.5,
  /** Yeni köy için önerilecek yerde en az bu kadar boş kare (yarıçap 2 içinde). */
  yerBos: 10,
  tarim: ['tarla', 'ciftlik', 'bahce'] as HizmetId[],
  /** Not 116: köyün ortasında köy modelini ve adını alan hizmetler (kural ve kapsam aynı). */
  kirsalModel: ['itfaiye', 'polis', 'belediye', 'okul'] as HizmetId[],
  /**
   * Not 116: köydeki patika araç yolu da sayılır (hizmet binası bağlanır, görev aracı geçer).
   * Araç patikada sokağın bu katı hızla gider.
   */
  patikaHiz: 0.4,
};

/** Not 116: köydeki hizmet binasının adı (ikon aynı). Okunur: ad, kayda uygun. */
export const KOY_HIZMET_AD: Partial<Record<HizmetId, string>> = {
  itfaiye: 'Köy itfaiyesi',
  polis: 'Köy karakolu',
  belediye: 'Muhtarlık',
  okul: 'Köy okulu',
};

/** Okunan cümleler: sayı ve ad yok, hepsi kayda uygun. */
export const KOY_METIN = {
  red: 'Tarla, çiftlik ve meyve bahçesi köyde kurulur. Önce yakına kırsal bölge çiz.',
  disarida: 'Bu tarım yeri köyün dışında kaldı, yarısı kadar ürün veriyor. Yakınına kırsal bölge çiz, köye katılsın.',
  koyKur: 'Ekmek yetmiyor ve şehrinin köyü yok. Şehrin kenarına kırsal bölge çiz, köy kur. Sonra köye tarla kur.',
  koyBuyut: 'Köyün ekmeğe yetmiyor. Köyüne yeni tarla kur, yer kalmadıysa köyü büyüt.',
};
