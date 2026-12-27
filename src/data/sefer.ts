/**
 * Tren seferleri (SORULAR 241): gar ilk çıkış ve son varış yeridir, duraklar uğrak yeridir.
 * Harita kenarına uzanan ray şehir dışına bağlanır: tren oradan gelir, oraya gider.
 * `acik: false` kapatır: trenler eskisi gibi en uzak iki istasyon arasında gidip gelir.
 */
export const SEFER = {
  acik: true,
  /** Garda bekleme (sn; durakta `RAYLAR[1].durak` = 2,5). */
  garBekle: 6,
  /** Aynı yöne iki kalkış arası, eşit aralığın en az bu kadarıdır. */
  aralikPay: 0.8,
  /** Garı ve dış bağlantısı olmayan hat, tramvay ve metro da aralık tutar (SORULAR 243); false eski düzeni getirir. */
  aralikHep: true,
  /** Harita dışına çıkan tren bu kadar saniye sonra döner. */
  disarida: 12,
  /** Dışarıdan gelen trendeki konuk (figür) sayısı. */
  konuk: 5,
  /** Dışarıya bağlı istasyonda, başka durağa da gidebilecek yolcuların bu kadarı şehir dışına gider. */
  disPay: 0.2,
  /** Demiryoluyla dışarı bağlı şehre gelen turist çarpanı. */
  turizm: 1.1,
};

export const SEFER_METIN = {
  /** Haber: ray ilk kez harita kenarına bağlandı. */
  baglandi: 'Demiryolu başka şehirlere bağlandı! Trenler artık uzaktan da gelecek.',
};
