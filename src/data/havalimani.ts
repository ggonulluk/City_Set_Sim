/**
 * ✈️ Havalimanı (Not 77). Uzun bir yapı (3 × 8 kare: terminal + pist), düz yer ister: kurarken altını düzler.
 * Uçuşlar bütçeye para katar, şehre turist getirir (şehir dışına yol olmasa da). Uçak sesi yakın evleri biraz üzer.
 * 1900'de aynı yapı zeplin iskelesidir.
 */
export const HAVALIMANI = {
  /** Uzun kenar (kare); kısa kenar hizmetin `boyut` alanı. */
  uzun: 8,
  /** Günde kaç uçuş ve her uçuşun geliri (bütçeli modda, yola bağlıysa). */
  gunlukUcus: 4,
  ucusGelir: 70,
  /** Turizm geliri çarpanı (havalimanı varsa) ve dış bağlantı sayılır. */
  turizm: 1.3,
  /** Uçak sesi: pistin bu kadar kare yakınındaki evlerin mutluluğu bu kadar azalır (hafif). */
  sesYaricap: 4,
  sesEksi: 0.25,
  /** Görüntü: bir uçuş döngüsü (oyun saati; iniş + bekleme + kalkış). */
  dongu: 6,
};

/** Sabit cümleler (sayı yok): seslendirme kaydına uygun. */
export const HAVALIMANI_METIN = {
  haberIlk: '✈️ İlk uçak indi! Şehre uzaklardan turistler geliyor',
  haberIlkZeplin: '🎈 İlk zeplin iskeleye bağlandı! Şehre uzaklardan konuklar geldi',
  butce: 'Uçuşlar',
};
