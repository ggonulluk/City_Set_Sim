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
  // SORULAR 326: kaydın neden yapılamadığı açıkça söylenir
  dolu: '💾 Şehrin kaydedilemedi, tarayıcıda yer kalmadı. Şehrini dosyaya kaydet',
  kapali: '💾 Şehrin kaydedilemedi, tarayıcı burada kayda izin vermiyor. Şehrini dosyaya kaydet',
  hata: '🧩 Oyunda az önce bir sorun oldu. Eski kaydın bozulmasın diye kaydetmedim. Biraz sonra yeniden dene',
  yine: '🧩 Oyun yine takıldı. İstersen bu şehri saklayıp yeni bir şehirle açabilirsin',
};
/** Yalnızca ekranda. */
export const HATA_KART = { yenile: '🔄 Yeniden aç', yeni: '🏙️ Yeni şehirle aç', ayrinti: 'Büyükler için:', onceki: '↩️ Önceki şehri aç', tamam: 'Tamam', dosya: '💾 Dosyaya kaydet', sonra: 'Sonra',
  doluAlt: 'Yer açmak istersen kullanmadığın bir kaydı ya da birkaç fotoğrafı sil.', kapaliAlt: 'Gizli sekmede ya da çerezler kapalıyken oyun kayıt yapamaz.' };

/** SORULAR 326: şehri dosyada saklamayı öğret. Nüfus `nufus`u geçince, son dosyadan ve son hatırlatmadan `gun` gerçek gün sonra; çocuk `sessiz` sn dokunmamışken. acik: false → hatırlatma çıkmaz. */
export const DOSYA_OGRET = { acik: true, nufus: 150, gun: 3, sessiz: 6 };
/** Okunan cümle. */
export const DOSYA_METIN = { hatirla: '💾 Şehrin büyüyor! Dosyaya kaydet, sonra dosyadan açıp kaldığın yerden oyna' };
/** Yalnızca ekranda. */
export const DOSYA_KART = {
  adimlar: [['💾', 'Dosyaya kaydet'], ['📄', 'Dosya sende durur'], ['📂', 'Dosyadan aç, oyna']],
  aciklama: 'İstediğin kadar şehir saklayabilirsin. Yuvalar tarayıcıya bağlı: tarayıcı silerse gider, dosya gitmez. Başka cihazda da açılır.',
  nerede: 'İndirilenler ya da Dosyalar klasöründe. Oynamak için: 📂 Dosyadan aç',
  buyuk: 'Dosyayı bulmak için bir büyüğünden yardım iste.',
};
