/**
 * Su bilinci (Not 56): kurak yaz ve su tasarrufu kampanyası.
 * Kurak yaz: bazı yılların yaz günü (tohumdan) sabahtan sonra yağmur yağmaz, su üretimi azalır.
 * Kampanya: oyuncu 💧 kartından başlatır; bir süre su tüketimi azalır, sonra bir süre beklenir.
 */
export const SU = {
  kurak: {
    /** Yazların ne kadarı kurak geçer. */
    olasilik: 0.5,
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
  haberKampanyaBitti: '💧 Su tasarrufu kampanyası bitti. Herkes çok güzel su biriktirdi 👏',
};
