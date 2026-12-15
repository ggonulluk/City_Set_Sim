/**
 * Su bilinci (Not 56): kurak yaz ve su tasarrufu kampanyası.
 * Kurak yaz: bazı yılların yaz günü (tohumdan) sabahtan sonra yağmur yağmaz, su üretimi azalır.
 * Kampanya: oyuncu 💧 kartından başlatır; bir süre su tüketimi azalır, sonra bir süre beklenir.
 */
export const SU = {
  kurak: {
    /** Yazların ne kadarı kurak geçer. */
    olasilik: 0.5,
    /** Kurak geçebilen ay (Not 70: AYLAR'da 4 = Temmuz; yılda bir gün, eski dengeyle aynı). */
    ay: 4,
    /** Kurak yaz günü bu saatten sonra başlar (sabah serinliği). */
    basSaat: 9,
    /** Kuraklıkta su üretiminin çarpanı. */
    uretim: 0.8,
  },
  kampanya: {
    /** Kampanya kaç oyun saati sürer. */
    saat: 12,
    /** Kampanyada su tüketimi bu oranda azalır. */
    tasarruf: 0.2,
    /** Bitince yenisi için kaç oyun saati beklenir. */
    ara: 12,
  },
  /**
   * Baraj ve yağmur suyu deposu (Not 57): şehrin ortak su birikintisi (0..1). Yağmurla dolar, kurakta ve
   * her gün kullanılınca boşalır; kampanya boşalmayı yavaşlatır. Tesislerin üretimi dolulukla çarpılır.
   */
  baraj: {
    /** Yeni şehirde doluluk. */
    baslangic: 0.8,
    /** Saatlik değişim: yağmurda, karda, kuraklıkta, normal havada. */
    yagmur: 0.06, kar: 0.02, kurak: -0.05, normal: -0.008,
    /** Kampanyada boşalma bu oranla çarpılır. */
    kampanya: 0.5,
    /** Üretim çarpanı: taban + (1 - taban) × doluluk. */
    taban: 0.3,
    /** Bu dolulukta uyarı haberi. */
    uyari: 0.3,
    en: 0.05,
  },
  /** Boru sızıntısı (Not 56): her sızıntı su tüketimini bu oranda artırır (su boşa akar). */
  sizinti: 0.06,
};

export const SU_METIN = {
  baslik: '💧 Su',
  uretim: (n: string) => `Üretilen: ${n}`,
  tuketim: (n: string) => `Kullanılan: ${n}`,
  yetiyor: 'Su herkese yetiyor 👍',
  yetmiyor: 'Su yetmiyor: su kulesi kur ya da su tasarrufu yap',
  kurak: '☀️ Kurak yaz! Yağmur yağmıyor, göl ve kuyularda su azaldı.',
  kurakYok: '🌦️ Hava normal, kuyular dolu.',
  kampanyaDugme: '🚿 Su tasarrufu kampanyası başlat',
  kampanyaAciklama: 'Herkes dişini fırçalarken musluğu kapatsın, kısa duş alsın!',
  kampanyaSuruyor: (saat: number) => `🚿 Kampanya sürüyor: herkes su tasarrufu yapıyor (${saat} saat kaldı)`,
  kampanyaBekle: (saat: number) => `Yeni kampanya için ${saat} saat bekle`,
  haberKurak: '☀️ Kurak yaz başladı! Su azaldı. 💧 Su göstergesine dokun, su tasarrufu kampanyası başlat',
  haberKurakBitti: '🌦️ Kurak yaz bitti, kuyular yeniden doluyor',
  haberKampanya: '🚿 Su tasarrufu kampanyası başladı! Musluklar kapalı, duşlar kısa. Teşekkürler!',
  baraj: (yuzde: number) => `🏞️ Baraj ve depolar: %${yuzde} dolu`,
  barajBos: 'Barajda su azaldı: yağmur bekle ya da su tasarrufu yap',
  haberBaraj: '🏞️ Barajda su azaldı! Su tasarrufu kampanyası barajı korur',
  sizinti: (n: number) => `🔧 ${n} boru sızdırıyor: su boşa akıyor, tamir ekibi gönder`,
  haberKampanyaBitti: '💧 Su tasarrufu kampanyası bitti. Herkes çok güzel su biriktirdi 👏',
};
