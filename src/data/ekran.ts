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
