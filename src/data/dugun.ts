/**
 * Düğün konvoyu (SORULAR 208, 3. adım): süslü arabalar gerçek yollarda bir tur atar. Trafiğe uyar, yol kapatmaz.
 */
export const DUGUN = {
  /** Aylar (AYLAR sırası: 0 Mart): ilkbahar ve yaz. */
  aylar: [0, 1, 2, 3, 4, 5],
  /** Çıkış saatleri [ilk, son). */
  saat: [11, 17],
  /**
   * Bayramda (SORULAR 264): kent meydanında bando çalacaksa düğün konserden sonraya kalır (konvoy 3-5 saat sürer),
   * bando yoksa her zamanki saatte çıkar. `null`: bayram olan ayda düğün yok (eski kural).
   */
  bayramSaat: [16, 19] as [number, number] | null,
  /** Ayda en çok bir kez; ayların bu kadarında çıkar. */
  sans: 0.6,
  araba: 4,
  /** Şehirde en az bu kadar ev. */
  enAzEv: 12,
  /** Tur uzunluğu (kare), uğranan yerlerin eve uzaklığı ve denenecek tur sayısı. */
  tur: [18, 60],
  uzak: [6, 16],
  dene: 14,
  /** Konvoy hızı (otomobile göre) ve arkadaki kalınca öndekinin yavaşlaması: [kare aralık, çarpan]. */
  hiz: 0.85,
  yetis: 1.1,
  bekle: [[2.2, 0.3], [1.1, 0.6]] as [number, number][],
  /** Sıradaki araba, öndeki bu kadar ilerleyince çıkar; bu saniyede çıkamayan arkada kalır. */
  aralik: 0.55,
  cikis: 25,
};

export const DUGUN_METIN = {
  ikon: '💐',
  haber: '💐 Bugün düğün var! Süslü arabalar şehirde tur atıyor. Konvoyu izlemek ister misin?',
  gunluk: 'Düğün konvoyu şehirde tur attı',
};
