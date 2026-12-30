/**
 * 12+ fırtına (SORULAR 262, docs/plan-hava.md). 1. adım: tahmin, uyarı kartı, görüntü ve ses; hiçbir kuralı değiştirmez.
 * Fırtına yeni bir zar değildir: en az `dilim` hava dilimi süren yağıştır (hava tohumdan geldiği için tahmin hep tutar).
 * `acik: false` hepsini kapatır.
 */
export const FIRTINA = {
  acik: true,
  /** En az, en çok kaç hava dilimi (6 oyun saati) sürer; yılda en çok kaç tane (en uzunları). */
  dilim: 2, enUzun: 3, yilda: 2,
  /** Bu nüfustan (rekor) ve bu kadar günden (bir yıl) sonra. */
  nufus: 500, gun: 12,
  /** Kaç dilim önce haber gelir: hiçbir şey yokken, teknoloji merkeziyle, uyduyla. */
  onceden: { yok: 1, merkez: 2, uydu: 4 },
  /** Görüntü ve ses bu kadar oyun saatinde güçlenir, son bu kadar saatte diner. */
  baslar: 1.5, diner: 1,
  /**
   * Fırtınada vapurlar iskelede bekler (2. adım). Oyuncu önceden durdurmadıysa kaptan fırtına başlayınca durdurur, iskeledekiler
   * ıslanır: şehrin refahı `saat` oyun saati boyunca `islak` puan düşer. `acik: false` kapatır: vapurlar fırtınada da işler.
   */
  vapur: { acik: true, islak: 2, saat: 24 },
  /**
   * Su basan yollar (3. adım): sudan en çok `yukseklik` yüksek ve `uzak` kare içindeki yolun, `ornek` yolculuktan en az
   * `enAzYol` tanesinin geçtiği en işlek `yer` düz parçası (`enAz`-`enCok` kare, birbirinden `ara` kare uzak; en çok `deneme` aday denenir).
   * Fırtınadan `sonra` saat geçince su basar, araçlar `yavas` gider; kapalı yola yalnızca oradaki binalara gidenler girer
   * (rota maliyeti kare başına `kapali` saniye). Açık bırakılan yerde saatte bir, en çok `kalan` araba suda kalır; toplam gider
   * günlük gelirin en çok `gider` kadarı. Kar fırtınasında ve bayram saatlerine değen fırtınada su basmaz. `acik: false` kapatır.
   */
  su: { acik: true, yukseklik: 0.4, uzak: 2, enAz: 3, enCok: 5, yer: 2, ara: 6, ornek: 90, enAzYol: 2, deneme: 16, sonra: 1.5, yavas: 0.4, kapali: 40, yaya: 6, kalan: 3, gider: 0.05, sonucSaat: 12 },
  /**
   * Önlemler (4. adım): `depoUzak` kare içinde yağmur suyu deposu, `agacUzak` kare içinde `agac` ağaçlı kare, kıyısının `set` payında kıyı seti.
   * Her biri riski bir basamak düşürür (çok, orta, az). Orta: su `gec` kat geç gelir, en çok `ortaKalan` araba suda kalır. Az: su basmaz.
   * `acik: false` kapatır: risk hep çok, kıyı seti düğmesi ve görevi yok; kurulmuş setler şehirde kalır.
   */
  /**
   * Kum torbası (SORULAR 295): fırtınadan önce çağrılan tek ekip bir yolu `saat` oyun saatinde çevirir, yolları sırayla yapar.
   * Fırtına başlamadan yetişmeyecekse çağrılamaz; dizilen yolu o fırtınada su basmaz ve yol açık kalır, fırtına geçince kalkar.
   */
  kum: { acik: true, saat: 4, fiyat: 15 },
  /**
   * Rüzgâr gülü (SORULAR 295): önceden durdurulmayan her `pay` gülden biri fırtınada arızalanır, fırtınadan sonra `tamir` saat daha üretmez,
   * onarımı `onarim` tutar (toplam en çok günlük gelirin `gider` kadarı). Ekip bir gülü `saat` saatte durdurur ve işi fırtınaya en yakın
   * ana bırakır; durdurulan gül fırtına geçene kadar üretmez. Bayrama değen (sarı) fırtınada yoktur. `acik: false` kapatır.
   */
  gul: { acik: true, saat: 2, pay: 3, tamir: 24, onarim: 150, gider: 0.05 },
  onlem: { acik: true, depoUzak: 8, agacUzak: 4, agac: 10, set: 0.8, gec: 2, ortaKalan: 1 },
};

export type FirtinaKaynak = keyof typeof FIRTINA.onceden;

/** Okunan cümleler. */
export const FIRTINA_METIN = {
  geliyor: {
    yok: 'Fırtına yaklaşıyor. Gökyüzü kararıyor, rüzgâr güçleniyor.',
    merkez: 'Teknoloji merkezi haber verdi. Fırtına geliyor.',
    uydu: 'Uydumuz gördü. Fırtına geliyor, hazırlanmak için vaktimiz var.',
  } as Record<FirtinaKaynak, string>,
  geliyorKar: {
    yok: 'Kar fırtınası yaklaşıyor. Hava soğuyor, rüzgâr güçleniyor.',
    merkez: 'Teknoloji merkezi haber verdi. Kar fırtınası geliyor.',
    uydu: 'Uydumuz gördü. Kar fırtınası geliyor, hazırlanmak için vaktimiz var.',
  } as Record<FirtinaKaynak, string>,
  basladi: 'Fırtına başladı. En güvenlisi fırtına geçene kadar içeride kalmak.',
  basladiKar: 'Kar fırtınası başladı. En güvenlisi fırtına geçene kadar içeride kalmak.',
  bitti: 'Fırtına geçti. Herkes iyi.',
  /** Vapuru olan şehirde başlangıç haberi: bu cümle ve `vapur.onceden` ya da `vapur.kaptan`. */
  oldu: 'Fırtına başladı.',
  olduKar: 'Kar fırtınası başladı.',
  vapur: {
    onceden: 'Vapurları önceden durdurdun, iskelede kimse ıslanmadı.',
    kaptan: 'Kaptanlar vapurları durdurdu, iskelede bekleyenler ıslandı.',
    acildi: 'Vapur seferleri yeniden başladı.',
    /** Kartta ve düğmede. */
    sor: 'Vapurlar fırtınada denizde kalmasın. Seferleri önceden durdurursan iskelede kimse ıslanmaz.',
    durdu: 'Seferleri durdurdun. Yoldaki vapur iskeleye yanaşacak, fırtına geçince seferler kendiliğinden başlayacak.',
    vazgecti: 'Vapur seferleri sürüyor. Fırtına gelmeden durdurmayı unutma.',
    bekliyor: 'Vapurlar iskelede bekliyor. Fırtına geçince seferler başlayacak.',
    islak: 'İskelede bekleyenler fırtınada ıslandı. Bir dahakine vapurları önceden durduralım.',
  },
  /** Su basan yollar. "Suyla kaplı yola arabayla girilmez": AFAD, Sel sayfası (2026-12-28). */
  su: {
    sor: 'Kıyıdaki yolu su basabilir. Yolu kapatırsan arabalar suya girmez, başka yoldan gider.',
    kapatti: 'Yolu kapattın. Yolculuk biraz uzayabilir ama arabalar suya girmez.',
    acti: 'Yolu açtın. Su basarsa yolu yeniden kapatabilirsin.',
    basti: 'Kıyıdaki yolu su bastı. Suyla kaplı yola arabayla girilmez.',
    bastiKapali: 'Kıyıdaki yolu su bastı. Yolu kapattığın için arabalar başka yoldan gidiyor.',
    cekici: 'Suda kalan arabaları belediyenin çekicisi aldı.',
  },
  /** Rüzgâr gülü ya da yel değirmeni: ikisine de uyan söz "kanatlar". */
  gul: {
    sor: 'Sert rüzgâr kanatları zorlar. Önceden durdurursan arızalanmazlar ama o sırada elektrik üretmezler.',
    durdu: 'Ekip, fırtına gelmeden kanatları sırayla durduracak.',
    vazgecti: 'Kanatlar dönmeye devam ediyor. Fırtınada bazıları arızalanabilir.',
    korudu: 'Kanatları önceden durdurdun, hiçbiri arızalanmadı.',
    kirildi: 'Bazı kanatlar fırtınada arızalandı, ekip onarıyor. Bir dahakine önceden durduralım.',
    gec: 'Ekip hepsine yetişemedi, bazı kanatlar arızalandı. Daha erken başlarsak hepsi yetişir.',
    elektrik: 'Elektrik şimdi az, çünkü fırtına yüzünden bazı kanatlar duruyor. Yeniden dönünce elektrik geri gelecek.',
  },
  /** Kum torbası. */
  kum: {
    basladi: 'Ekip kum torbalarını diziyor. Yol açık kalacak, su yola giremeyecek.',
    sirada: 'Ekip önce öteki yolu bitirecek, sonra buraya gelecek.',
    korudu: 'Kum torbaları işe yaradı. Yol açık kaldı, su yola giremedi.',
    para: 'Kum torbası için paran yetmiyor. Yolu kapatmak bedava.',
  },
  /** Önlemler. */
  onlem: {
    korur: 'Önlemlerin kıyıdaki yolu koruyor. Bu fırtınada yolu su basmaz.',
    korudu: 'Önlemlerin işe yaradı. Kıyıdaki yolu su basmadı.',
    kur: 'Parlayan kıyıya set çiz. Ağaçlar da suyu tutar. İkisi bir arada yolu korur.',
  },
  /** Sonuç kartı. */
  sonuc: {
    iyi: 'Hazırlıkların işe yaradı. Şehir fırtınayı güvenle atlattı.',
    kalan: 'Birkaç araba suda kaldı, herkes iyi. Bir dahakine yolu önceden kapatalım.',
    gec: 'Yolu kapattın ama birkaç araba önceden suda kalmıştı. Bir dahakine daha erken kapatalım.',
    sans: 'Yol açıktı ama bu kez araba suda kalmadı. Yolu kapatmak daha güvenli.',
  },
  /** Kartta: bir dahakine nasıl daha erken haber alınır. */
  ogut: {
    yok: 'Teknoloji merkezi kurarsan fırtınayı daha erken öğreniriz.',
    merkez: 'Uydumuz gökyüzünde olursa fırtınayı çok daha erken öğreniriz.',
    uydu: 'Uydumuz sayesinde fırtınayı erkenden öğrendik.',
    eski: 'Barometre düşünce fırtınanın yaklaştığını anlarız.',
  },
};

export type FirtinaSeviye = 'sari' | 'turuncu';

/** Yalnızca ekranda. */
export const FIRTINA_KART = {
  ikon: '⛈️', ikonKar: '🌬️',
  baslik: { geliyor: 'Fırtına bekleniyor', suruyor: 'Fırtına sürüyor' },
  baslikKar: { geliyor: 'Kar fırtınası bekleniyor', suruyor: 'Kar fırtınası sürüyor' },
  seviye: { sari: 'Sarı uyarı: dikkatli ol', turuncu: 'Turuncu uyarı: tehlikeli hava' } as Record<FirtinaSeviye, string>,
  dugme: 'Fırtına uyarısı',
  ad: 'fırtına',
  gunluk: 'Şehrimizden bir fırtına geçti',
  durdur: '⛴️ Seferleri durdur',
  baslat: '⛴️ Seferleri başlat',
  suBaslik: { once: '🌊 Su basabilecek yollar', suda: '🌊 Su basan yollar' },
  suYer: (n: number, kare: number) => `${n}. yol · ${kare} kare`,
  risk: ['Risk: az', 'Risk: orta', 'Risk: çok'],
  onlem: { depo: '🌧️', agac: '🌳', set: '🧱' }, onlemAd: { depo: 'Yağmur suyu toplama', agac: 'Ağaçlar', set: 'Kıyı seti' },
  gul: { baslik: (ad: string) => `🌬️ ${ad}`, durdur: (n: number, hepsi: number) => (n < hepsi ? `✋ Durdur (${n} / ${hepsi} yetişir)` : '✋ Durdur'), vazgec: 'Vazgeç', hal: (n: number, hepsi: number) => `${n} / ${hepsi} durdu`,
    yetmez: '⚡ Dururlarsa elektrik yetmeyebilir', secimDurdu: '✋ Fırtına için durduruldu', secimAriza: (y: number) => (y > 0 ? `👷 Ekip onarıyor · %${y}` : '👷 Ekip fırtınanın geçmesini bekliyor'), ikon: '🔧' },
  korunur: 'Korunuyor', kum: (f: number) => `👷 Kum torbası · ${f} 🪙`, kumHal: (saat: number) => (saat > 0 ? `👷 ${saat} saat sonra hazır` : '👷 Hazır'), kumGec: '👷 Kum torbasına vakit yetmez', kur: '🧱 Önlem al',
  kapat: '🚧 Kapat', ac: 'Yolu aç', git: 'Göster',
  sonuc: { ikon: '📋', baslik: '📋 Fırtına geçti', dugme: 'Fırtınanın sonucu',
    vapur: '⛴️ Vapurlar', onceden: 'Önceden durdu ✅', kaptan: 'Yolcular ıslandı',
    yol: '🚧 Kapatılan yol', araba: '🚗 Suda kalan araba', yok: 'Yok ✅', korunan: '🧱 Korunan yol', kum: '👷 Kum torbalı yol', gul: '✋ Durdurulan kanat', ariza: '🔧 Arızalanan kanat', onarim: '🪙 Onarım gideri', gider: '🪙 Çekici gideri' },
  islakAd: 'Fırtınada ıslananlar', islakIkon: '☔',
};
