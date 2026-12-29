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
    /**
     * Kolay modlarda boşalma, şehrin kullandığı suyun kurulu su gücüne oranıyla çarpılır (SORULAR 274, 4. adım):
     * küçük şehirde en az `en`, çok kullananda en çok `cok` kat. `acik: false`: her şehirde aynı hız.
     */
    kullanim: { acik: true, en: 0.5, cok: 1.25 },
    /** Kampanyada boşalma bu oranla çarpılır. */
    kampanya: 0.5,
    /** Üretim çarpanı: taban + (1 - taban) × doluluk. */
    taban: 0.3,
    /** Bu dolulukta uyarı haberi. */
    uyari: 0.3,
    en: 0.05,
  },
  /**
   * Yağmuru tutan yapılar (Not 108): yağmurda dolma, yapı başına artar (çok depo = hızlı dolar).
   * Baraj büyük havzadır, depodan çok katkı yapar. Toplam ek sınırlı.
   */
  depo: { yagmurEk: 0.01, barajEk: 0.03, enCokEk: 0.06 },
  /**
   * Orman (Not 117): kara karelerinin ağaçlı payı. Eşiği geçen orman yağmuru toprakta tutar (dolma +),
   * kurak yazda boşalmayı yavaşlatır. Pay çok azsa kurak yazda bir öğüt verilir.
   */
  orman: {
    esik: 0.15, yagmurEk: 0.02, kurakCarpan: 0.75, az: 0.05,
    /** Ormanın havası: `yaricap` kare içinde en az `enAz` ağaçlı kare olan yerde mutluluk biraz artar (park yerine geçmez). */
    hava: { yaricap: 4, enAz: 12, mutluluk: 0.08 },
    /** Dikmeye uygun yer: (2R+1)² pencerede en az `enAz` boş çayır, şehre `yakin` kare. */
    yer: { R: 3, enAz: 30, yakin: 10 },
  },
  /** Boru sızıntısı (Not 56): her sızıntı su tüketimini bu oranda artırır (su boşa akar). */
  sizinti: 0.06,
  /** Su ekibi (Not 94, su dersi): sızıntının boşa akıttığı su bu oranla çarpılır. */
  ekip: 0.5,
};

export const SU_METIN = {
  baslik: '💧 Su',
  yetiyor: 'Su herkese yetiyor 👍',
  yetmiyor: 'Su yetmiyor: su kulesi kur ya da su tasarrufu yap',
  kurak: '☀️ Kurak yaz! Yağmur yağmıyor, göl ve kuyularda su azaldı.',
  kurakYok: '🌦️ Hava normal, kuyular dolu.',
  kampanyaDugme: '🚿 Su tasarrufu kampanyası başlat',
  kampanyaAciklama: 'Herkes dişini fırçalarken musluğu kapatsın, kısa duş alsın!',
  kampanyaSuruyor: (saat: number) => `🚿 Kampanya sürüyor: herkes su tasarrufu yapıyor (${saat} saat kaldı)`,
  /** Not 135: okunan hâl (sayısız). */
  kampanyaSuruyorSoz: '🚿 Kampanya sürüyor: herkes su tasarrufu yapıyor',
  kampanyaBekle: (saat: number) => `Yeni kampanya için ${saat} saat bekle`,
  haberKurak: '☀️ Kurak yaz başladı! Su azaldı. 💧 Su göstergesine dokun, su tasarrufu kampanyası başlat',
  haberKurakBitti: '🌦️ Kurak yaz bitti, kuyular yeniden doluyor',
  haberKampanya: '🚿 Su tasarrufu kampanyası başladı! Musluklar kapalı, duşlar kısa. Teşekkürler!',
  baraj: (yuzde: number) => `🏞️ Baraj ve depolar: %${yuzde} dolu`,
  barajBos: 'Barajda su azaldı: yağmur bekle ya da su tasarrufu yap',
  /** Baraj gölü olan şehirde (SORULAR 269). */
  haberGolAz: '🏞️ Baraj gölü çekildi, kumlu dibi göründü! Su tasarrufu kampanyası gölü korur',
  haberGolDolu: '🏞️ Baraj gölü doldu! Su kıyıya kadar geldi',
  haberBaraj: '🏞️ Barajda su azaldı! Su tasarrufu kampanyası barajı korur',
  sizinti: (n: number) => `🔧 ${n} boru sızdırıyor: su boşa akıyor, tamir ekibi gönder`,
  ekip: '🎓 Su ekibin iş başında: sızan boru daha az su kaçırır',
  depo: (n: number) => `🌧️ Yağmuru tutan yapı: ${n} · yağmurda baraj daha hızlı dolar`,
  orman: (yuzde: number) => `🌲 Orman: %${yuzde} · yağmuru toprakta tutar, barajı korur`,
  ormanAz: (yuzde: number) => `🌲 Orman az (%${yuzde}): ağaç dikersen baraj daha iyi dolar`,
  azaltanBaslik: '🔻 Suyu ne azaltıyor?',
  azaltan: {
    kurak: '☀️ Kurak yaz: yağmur yok, su kaynakları az üretiyor',
    baraj: '🏞️ Baraj boşalıyor: her gün kullandıkça azalır',
    kullanim: '🏙️ Şehir çok su kullanıyor: baraj daha hızlı boşalıyor',
    sizinti: '🔧 Sızdıran borular: su boşa akıyor',
    nufus: '👪 Şehir büyüdü: daha çok kişi su kullanıyor',
  },
  oneri: {
    kaynak: '💡 Su kulesi ya da arıtma tesisi kur',
    dinlendir: '💡 Bir su kaynağı daha kur: baraj daha yavaş boşalır',
    tamir: '💡 Sızan boruya dokun, tamir ekibi gönder',
    depo: '💡 Yağmur suyu deposu kur: yağmurda barajı hızlı doldurur',
    orman: '💡 Şehrin dışına, dağ eteğine orman dik: yağmuru tutar',
    kampanya: '💡 Su tasarrufu kampanyası başlat: barajı korur',
  },
  haberOrman: '🌲 Şehrinde orman çok az. Orman yağmuru toprakta tutar, kurak yazda barajı korur. ⛰️ Arazi aracındaki orman fırçasıyla şehrin dışına ağaç dikebilirsin',
  haberKampanyaBitti: '💧 Su tasarrufu kampanyası bitti. Herkes çok güzel su biriktirdi 👏',
};
