/**
 * Göçmen leylekler (SORULAR 190). Oyun takvimine bağlıdır (bir oyun günü bir ay, AYLAR sırası: 0 Mart).
 * Sürü şehrin üstüne süzülerek gelir, ısınan havada döne döne yükselir, sonra yoluna devam eder.
 */
export const GOC = {
  /** Ay → yön: 1 güneye (Ağustos, Eylül), -1 kuzeye, yani eve dönüş (Mart, Nisan). */
  aylar: { 5: 1, 6: 1, 0: -1, 1: -1 } as Record<number, 1 | -1>,
  /** Sürünün harita kenarında göründüğü saat (gündüz: ısınan hava gerekir). */
  basla: 9,
  sayi: 26,
  /** Süzülme hızı (kare / oyun saati; 30 = gerçek saniyede 2 kare). */
  hiz: 30,
  /** Döne döne yükselme süresi (oyun saati) ve bu sürede atılan tur. */
  yuksel: 2.5,
  tur: 3.5,
  /** Yerden yükseklik (kare): dönmeye başlarken ve bitirince. */
  alt: 4.5,
  ust: 8,
  /** Harita dışında başlama ve bitme payı (kare). */
  disari: 12,
};

export const GOC_METIN = {
  ikon: '🐦',
  haberGit: '🐦 Leylekler sürü hâlinde güneye, sıcak ülkelere göç ediyor. Baharda geri gelecekler!',
  haberDon: '🐦 Leylekler geri döndü! Uzun bir yoldan geldiler, bahar başladı.',
  gunlukGit: 'Leylekler güneye göç etti',
  gunlukDon: 'Leylekler geri döndü',
  dokun: '🐦 Leylekler ısınan havanın içinde döne döne yükselir. Sonra kanat çırpmadan, süzülerek uzaklara gider.',
};
