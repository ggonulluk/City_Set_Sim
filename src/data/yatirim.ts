/**
 * Görev Modu yatırımları (SORULAR 229): karneden sonra şehre ikinci bir istasyon kurulur, ırmağa köprü yapılır ya da bir sokak genişletilir, sonraki vardiyada farkı görünür.
 * `acik: false` özelliği kaldırır, `kopru: false` yalnızca köprüyü, `genis: false` yalnızca geniş yolu. sokak: genişletilebilecek en kısa sokak (kare). fark: yolun işe yaradığı bina (en az bu kadar sn). enCok: oyun boyunca yatırım; hizli: “çabuk varılan” bina (sn);
 * iyi, orta: yerin kazancı, en iyi yerin kazancının en az bu payı; ara: küçük yaşta gösterilen üç yerin birbirine uzaklığı; seyrek: 9 yaş ve üstünde gösterilen yerlerin arası (kare; parmakla seçilebilsin).
 */
export const YATIRIM = { acik: true, kopru: true, genis: true, sokak: 8, fark: 1, enCok: 3, hizli: 10, iyi: 0.75, orta: 0.35, ara: 8, seyrek: 2.9 };

/** Okunan cümleler (sayı yok). */
export const YATIRIM_METIN = {
  sor: 'Şehre bir yatırım yapabilirsin. Hangi ekibe ikinci istasyon kuralım?',
  sorKopru: 'Şehre bir yatırım yapabilirsin. Bir ekibe ikinci istasyon kur ya da ırmağa yeni köprü yap.',
  sorYol: 'Şehre bir yatırım yapabilirsin. İkinci istasyon kur, köprü yap ya da bir sokağı genişlet.',
  yer: 'Mavi yerlerden birine dokun. Ekibin nereye çabuk vardığını göreceksin.',
  yerKucuk: 'Üç yerden birine dokun. Ekibin nereye çabuk vardığını göreceksin.',
  sonuc: {
    iyi: 'Burası çok iyi bir yer. Ekip birçok binaya daha çabuk varacak.',
    orta: 'Burası işe yarar. Daha iyisi de olabilir.',
    az: 'Burada çok az şey değişiyor. Başka bir yer de deneyebilirsin.',
  },
  kuruldu: 'Yeni istasyon kuruldu. Bakalım ekip ne kadar çabuk varacak.',
  kazanc: 'Yeni istasyon yolu kısalttı.',
  kopru: {
    yer: 'Köprü için işaretli yerlerden birine dokun. Yolu kısalan binaları göreceksin.',
    iyi: 'Bu köprü çok işe yarar. Ekipler birçok binaya daha çabuk varacak.',
    orta: 'Bu köprü işe yarar. Daha iyisi de olabilir.',
    az: 'Bu köprü az binaya yarıyor. Başka bir yer de deneyebilirsin.',
    kuruldu: 'Yeni köprü yapıldı. Bakalım ekipler ne kadar çabuk varacak.',
    kazanc: 'Yeni köprü yolu kısalttı.',
    ikisi: 'Yaptığın yatırımlar yolu kısalttı.',
  },
  genis: {
    yer: 'İşaretli sokaklardan birine dokun. Yolu kısalan binaları göreceksin.',
    iyi: 'Bu sokak genişlerse çok işe yarar. Ekipler birçok binaya daha çabuk varacak.',
    orta: 'Bu sokağı genişletmek işe yarar. Daha iyisi de olabilir.',
    az: 'Bu sokaktan ekipler az geçiyor. Başka bir sokak da deneyebilirsin.',
    kopru: 'Bu sokak yeni köprüye çıkıyor.',
    kuruldu: 'Sokak genişledi. Bakalım ekipler ne kadar çabuk varacak.',
    kazanc: 'Geniş yol ekibi hızlandırdı.',
  },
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
  kopru: '🌉 Yeni köprü', kopruYap: '🏗️ Yap', baskaYatirim: '↩️ Başka yatırım', kopruBina: 'Daha çabuk varılan bina', kopruNokta: 'Bir ekip daha çabuk varıyor',
  genis: '🛣️ Geniş yol',
  enCok: (ikon: string, ad: string, sn: number) => `En çok kısalan yol: ${ikon} ${ad}, ${Math.round(sn)} sn`,
  ikisi: '🏗️ Yatırımların', hepsi: (n: number) => `🏗️ Yatırımların bu vardiyada ${Math.round(n)} sn kazandırdı`, hepsiYok: '🏗️ Bu vardiyada yatırımların yolu kısaltmadı',
};
