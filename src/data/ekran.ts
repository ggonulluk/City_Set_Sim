/**
 * Ekran kaybı (webglcontextlost): tarayıcı çizim bağlamını geri alınca (ör. iPad bellek darlığı, sekme uzun süre arkada).
 * Three.js bağlam geri gelirse her şeyi kendisi yeniden yükler; gelmezse tuval boş kalır.
 * Bu yüzden `bekle` saniye sonra çocuğa yeniden açma düğmesi gösterilir (şehir önce kaydedilir).
 */
export const EKRAN_KAYBI = { bekle: 4 };

/** Sabit cümleler (sayı yok): seslendirmede kayda uygun. */
export const EKRAN_METIN = {
  dinleniyor: '🖥️ Ekran biraz dinleniyor, bekle',
  yeniden: '💾 Şehrin kaydedildi. Ekranı yeniden açmak için düğmeye bas',
  dugme: '🔄 Yeniden aç',
};

/** SORULAR 322: oyun döngüsü üst üste `sinir` karede hata verirse durur; `yine` sn içinde ikinci kez durursa yeni şehirle açma da sunulur. acik: false → eski hâl. */
export const HATA_KORUMA = { acik: true, sinir: 30, yine: 180 };
/** Okunan cümleler. */
export const HATA_METIN = {
  durdu: '🧩 Oyun takıldı. Düğmeye bas, şehrin son kaydedildiği yerden açılsın',
  acilmadi: '🧩 Son şehrin açılamadı. Silinmedi, Şehirlerim bölümünde saklı duruyor',
  kaydedilmiyor: '💾 Şehrin kaydedilemiyor, cihazda yer kalmamış olabilir. Şehrini dosya olarak sakla',
  yine: '🧩 Oyun yine takıldı. İstersen bu şehri saklayıp yeni bir şehirle açabilirsin',
};
/** Yalnızca ekranda. */
export const HATA_KART = { yenile: '🔄 Yeniden aç', yeni: '🏙️ Yeni şehirle aç', ayrinti: 'Büyükler için:', onceki: '↩️ Önceki şehri aç', tamam: 'Tamam', dosya: '💾 Dosyaya kaydet' };
