/** Semt pazarı ve otel (SORULAR 193). */
export const PAZAR = {
  /** Tezgâhların kurulu olduğu saatler (görüntü ve müşteri); kapsam bütün gün aynı kalır ki simgeler yanıp sönmesin. */
  saat: [8, 18] as [number, number],
  /** Günlük tezgâh geliri ve şehirde üretilen her taze ürün türünün (süt, meyve, balık) eki. */
  gelir: 45,
  urun: 20,
  /** Bu uzaklıktaki evlerde bu kadar kişi oturuyorsa pazar tam kazanır; azsa payı kadar. */
  yaricap: 7,
  musteri: 60,
};

export const OTEL = {
  /** Dolu otel başına turizm artışı. */
  artis: 0.25,
  /** Bir otelin odaları: en çok bu kadar ek turist (büyük şehirde tek otel bütçeyi bozmasın). */
  oda: 75,
  /** En çok bu kadar otel dolar. Her dolu otele ayrı türde bir gezilecek yer gerekir. */
  enCok: 3,
  /** Turistik olmayan eğlence yeri (lunapark, AVM) turizm değeri bu kadarsa gezilecek yer sayılır. */
  cekim: 200,
  /** Turist arabalarının bu kadarı otelden çıkıp gezmeye gider. */
  yolculuk: 0.35,
};

/** Okunan cümleler (sayı yok). */
export const PAZAR_METIN = {
  acik: 'Pazar kuruldu! Taze sebze ve meyve burada.',
  kapali: 'Pazar toplandı. Tezgâhlar sabah yeniden kurulacak.',
  musteriYok: 'Pazarın yakınında ev yok, müşteri gelmiyor. Pazarı evlerin yanına kur.',
  urun: 'Çiftlik, meyve bahçesi ya da balıkçı kurarsan tezgâhlar çeşitlenir, pazar daha çok kazandırır.',
};
export const OTEL_METIN = {
  dolu: 'Otelin odaları dolu. Turistler burada kalıp şehrini geziyor.',
  yolYok: 'Otel boş. Turistler gelemiyor: şehir dışına giden bir yol yap.',
  yerYok: 'Otel boş. Turist otele değil, şehri görmeye gelir. Önce müze, anıt ya da saat kulesi gibi yeni bir yer kur.',
  cok: 'Bu otel boş. Şehirde yeterince otel var.',
};
