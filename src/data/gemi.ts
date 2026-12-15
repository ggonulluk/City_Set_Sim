/**
 * Ticaret gemileri ve liman (Not 74).
 * Haritanın bir kenarından ötekine geniş su yolu varsa (Boğaz, deniz) ara ara ticaret gemisi geçer;
 * her geçiş bütçeye para katar. ⚓ Liman kurulursa gemiler limana uğrar: daha çok para, dükkânlara mal.
 */
export const GEMI = {
  /** Gemi yolu en az bu kadar kare uzun olmalı (köşeyi kesen kısa yol sayılmaz). */
  enKisa: 16,
  /** Geniş su: karenin çevresinde (bu yarıçapta) hep su olmalı. */
  genislik: 1,
  /** İki gemi arası (oyun saati); ilk gemi şehir kurulunca bu kadar saat sonra. */
  aralikSaat: 8,
  /** Gemi hızı (kare / oyun saati) ve limanda bekleme (saat). */
  hiz: 6,
  bekle: 3,
  /** Geçiş başına gelir: limana uğramayan ve uğrayan gemi. */
  gecis: 60,
  liman: 160,
  /** Limana gemi uğradıktan sonra dükkânlara giden mal (ham.mal'a eklenir) ve süresi (saat). */
  limanMal: 40,
  malSaat: 24,
  /** Aynı anda en çok gemi. */
  azami: 3,
};

/** Sabit cümleler (sayı yok): seslendirme kaydına uygun. */
export const GEMI_METIN = {
  haberIlk: '🚢 Bir ticaret gemisi şehrin önünden geçti ve şehre para bıraktı',
  haberIlkLiman: '⚓ İlk gemi limana yanaştı! Dükkânlara mal getirdi, şehre daha çok para bıraktı',
  limanYer: 'Liman, gemilerin geçtiği geniş suyun kıyısına kurulur',
  gemiYok: 'Bu haritada gemi geçecek geniş su yok',
  butce: 'Gemiler',
};
