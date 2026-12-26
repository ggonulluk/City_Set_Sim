/**
 * Görev Modu yatırımları (SORULAR 229): karneden sonra şehre ikinci bir istasyon kurulur, sonraki vardiyada farkı görünür.
 * `acik: false` özelliği kaldırır. enCok: oyun boyunca yatırım; hizli: “çabuk varılan” bina (sn);
 * iyi, orta: yerin kazancı, en iyi yerin kazancının en az bu payı; ara: küçük yaşta gösterilen üç yerin birbirine uzaklığı; seyrek: 9 yaş ve üstünde gösterilen yerlerin arası (kare; parmakla seçilebilsin).
 */
export const YATIRIM = { acik: true, enCok: 3, hizli: 10, iyi: 0.75, orta: 0.35, ara: 8, seyrek: 2.9 };

/** Okunan cümleler (sayı yok). */
export const YATIRIM_METIN = {
  sor: 'Şehre bir yatırım yapabilirsin. Hangi ekibe ikinci istasyon kuralım?',
  yer: 'Mavi yerlerden birine dokun. Ekibin nereye çabuk vardığını göreceksin.',
  yerKucuk: 'Üç yerden birine dokun. Ekibin nereye çabuk vardığını göreceksin.',
  sonuc: {
    iyi: 'Burası çok iyi bir yer. Ekip birçok binaya daha çabuk varacak.',
    orta: 'Burası işe yarar. Daha iyisi de olabilir.',
    az: 'Burada çok az şey değişiyor. Başka bir yer de deneyebilirsin.',
  },
  kuruldu: 'Yeni istasyon kuruldu. Bakalım ekip ne kadar çabuk varacak.',
  kazanc: 'Yeni istasyon yolu kısalttı.',
};

/** Yalnızca ekranda. */
export const YATIRIM_KART = {
  dugme: '🏗️ Yatırım yap', baslik: 'Şehre yatırım yap', karne: '↩️ Karne', baska: '↩️ Başka ekip', kur: '🏗️ Kur', satir: '🏢 Yeni istasyon',
  enUzun: (ikon: string, ad: string, sn: number) => `Bu vardiyada en uzun yol: ${ikon} ${ad}, ${Math.round(sn)} sn`,
  yer: (ad: string) => `${ad}: ikinci istasyon`, var: 'kuruldu', kalan: (n: number) => `Kalan yatırım: ${n}`,
  once: 'Önce', sonra: 'Sonra', hizli: (n: number) => `${n} saniyede varılan bina`, ortalama: 'Ortalama yol',
  cabuk: (n: number) => `${n} saniyede varıyor`, gec: 'Daha geç varıyor',
  vardiya: (n: number) => `🏢 Yeni istasyon bu vardiyada ${Math.round(n)} sn kazandırdı`, vardiyaYok: '🏢 Bu vardiyada yeni istasyondan ekip çıkmadı',
  enIyi: 'yatırımlı şehir',
};
