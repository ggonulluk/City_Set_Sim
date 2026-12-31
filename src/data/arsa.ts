/**
 * Arsa satışı (SORULAR 315, docs/plan-arsa.md): yalnızca Usta Başkan, gerçek ekonomi ve 12+.
 * Satış hemen para getirir; kurulan yapının altyapı payı her ay ödenir. `acik: false`: satış ve geri alma yok, satılmış arsa kilitli kalır.
 */
export const ARSA = {
  acik: true,
  boy: [2, 3, 4],
  /** Açılış nüfusu; ayrıca belediye binası gerekir. */
  nufus: 1500,
  /** Bir yılda satılabilen ve aynı anda satılmış olabilen arsa. */
  yilda: 2, enCok: 4,
  fiyat: {
    kare: 120,
    /** Merkezde `merkez`, binaların onda dokuzunun bittiği yerde `kenar` katı. */
    merkez: 1.8, kenar: 0.6,
    konut: 1, dukkan: 1.3, sanayi: 0.8, plansiz: 0.8,
    sehir: { taban: 0.7, kisi: 3000, enAz: 0.8, enCok: 2 },
    /** Tam canlı ya da tam durgun dönemin etkisi: büyütülürse sat-geri al kârlı olur (ölçüm planda). */
    donem: 0.1,
  },
  /**
   * Kurulan yapının aylık altyapı payı (vergisi ayrıca gelir: boş iş çoksa çok, yoksa az), kare başına: rahat şehirde `rahat`, zorlanan şehirde `zor`;
   * kenarda yol ve boru uzadığı için `uzak` kadar fazla. Bedele bağlı değildir: ucuz arsanın yapısı da aynı suyu, okulu ister.
   * Zorlanma üç ölçünün ortalamasıdır: su ve elektrik kullanımı `dolu` aralığında, hizmet bekleyen bina payı `bekleyen`e kadar 0'dan 1'e çıkar.
   */
  yuk: { rahat: 22, zor: 60, uzak: 0.25, dolu: [0.6, 1], bekleyen: 0.6 },
  /** Alıcı bu kadar ayda kurar; bekleten çok verir ve `bekle` ay arası bir süre arsayı boş tutar. */
  insaat: 2, bekle: [6, 18],
  /**
   * Bekleten parasını bağladığı için az verir: kuranın verdiğinin `kat`ı; değerleneceğini umduğu canlı dönemde `donem` kadar çok, durgunda az.
   * Canlıda satıp durgunda geri almak kârlı olmasın: en yüksek satış katı < (1 − fiyat.donem) × (1 + geri.pay).
   */
  bekleten: { kat: 0.8, donem: 0.15 },
  /** Geri alma: bugünkü bedel + `pay` + yapının kare başına bedeli; satıştan `ay` ay sonra. `acik: false`: geri alma yok. */
  geri: { acik: true, pay: 0.3, kare: 250, ay: 12 },
  /** İki alıcı karşılaştırılırken bakılan süre (ay). */
  ufuk: 24,
  /** Kıyıya bu kadar yakın yer satılmaz (kıyı herkesindir). */
  kiyi: 2,
  /** Boş bekleyen arsaya `yaricap` kadar yakın yapıların vergisi `vergi` payı azalır, çiti ve temizliği kare başına `kare` tutar (merkezde pahalı, kenarda ucuz); yakın ev payı × kat = eksi refah, en çok enCok. */
  bos: { yaricap: 6, kat: 6, enCok: 3, vergi: 0.3, kare: 5 },
};

export const ARSA_METIN = {
  bos: { ad: 'Boş bekleyen arsa', ikon: '🚧', ogut: 'Satılan bir arsa boş duruyor, çevresindeki evler bundan hoşlanmıyor' },
};

/** Okunan cümleler (sayısız). */
export const ARSA_SOZ = {
  red: {
    kapali: 'Arsa satışı yalnızca gerçek ekonomide açılır',
    nufus: 'Arsa satışı şehrin bin beş yüz kişi olunca açılır',
    belediye: 'Arsa satmak için önce belediye binası kur',
    yil: 'Bu yıl satabileceğin arsaları sattın. Gelecek yıl yeniden satabilirsin',
    cok: 'Şehirde en çok dört satılmış arsa olur',
    yer: 'Burası dolu ya da yapıya uygun değil. Boş ve düz bir yer seç',
    yol: 'Arsanın her köşesi yola yakın olmalı',
    kiyi: 'Kıyı herkesindir, satılmaz',
    plan: 'Köy, doğa ve kırsal alanlar satılmaz',
  },
  sor: 'İki alıcı var. Biri hemen yapı kuracak, öteki arsayı boş bekletecek',
  kuran: 'Bu alıcı hemen kurar. Arsanın yolunu, suyunu ve hizmetini her ay sen karşılarsın',
  bekleten: 'Bu alıcı ne zaman kuracağını söylemez. Boş arsa çevresini mutsuz eder, sonra yapının gideri başlar',
  zor: ['Şehrin altyapısı rahat, bu yüzden pay düşük', 'Şehrin altyapısı doluyor, bu yüzden pay yükseliyor', 'Şehrin altyapısı dolu, bu yüzden pay çok yüksek'],
  kuruldu: ['', 'Sattığın arsaya site kuruldu, yeni komşular taşınıyor', 'Sattığın arsaya çarşı kuruldu', 'Sattığın arsaya atölyeler kuruldu'],
  satildi: 'Arsa satıldı. Artık orada değişiklik yapamazsın',
  geri: 'Arsayı bugünkü bedelinden fazlasına geri alırsın. Üstündeki yapı kalkar, yer yeniden şehrin olur',
  geriAlindi: 'Arsa yeniden şehrin. Artık üstüne istediğini kurabilirsin',
  kilitli: 'Bu arsa satıldı. Üstünde bir şey kuramaz ve yıkamazsın',
};

/** Yalnızca ekranda duran yazılar ve sayılar. */
export const ARSA_KART = {
  boy: (n: number) => `${n}×${n}`,
  baslik: '🏷️ Arsa sat',
  bolge: ['', 'konut', 'dükkân', 'atölye'],
  plansiz: 'plansız',
  yapi: ['', 'Site', 'Çarşı', 'Atölye'],
  alici: { kuran: ['', '🏢 Site yapmak isteyen', '🏬 Çarşı yapmak isteyen', '🏭 Atölye yapmak isteyen'], bekleten: '⏳ Bekletmek isteyen' },
  bugun: 'Bugün alırsın', ay: 'Her ay', bosken: 'Boşken her ay',
  incele: 'İncele',
  nasil: 'Bedel nasıl çıktı?',
  buyukluk: '📐 Büyüklük', kare: (k: number, b: number) => `${k} kare × ${b}`,
  konum: '📍 Merkeze uzaklık', konumAd: ['yakın', 'orta', 'uzak'],
  tur: '🗺️ Bölge', sehir: '👥 Şehrin büyüklüğü', donem: '📈 Dönem', donemAd: ['durgun', 'olağan', 'canlı'],
  bedel: 'Bugünkü bedel',
  hak: (kalan: number, yil: number, bos: number) => `Bu yıl ${yil} arsadan ${kalan} tanesini daha satabilirsin. Şehirde ${bos} satılmış arsa yeri kaldı.`,
  gelen: ['', '👥 Taşınacak kişi', '🛍️ Açılacak iş', '👷 Açılacak iş'],
  vergi: '🪙 Vergi ve bütçe etkisi', yuk: '🛠️ Yol, su ve hizmet payı', ayda: 'Kasaya aylık etkisi',
  cevre: '🏚️ Boşken gider', kurunca: '🏢 Yapı kurulunca', sure: (a: number, b: number) => `${a}-${b} ay sonra`,
  biter: (n: number) => `Aldığın para yaklaşık ${n} ayda gider olarak geri çıkar.`, bitmez: 'Bugünkü duruma göre bu arsa kasaya yük olmuyor.',
  uyari: '🔒 “Geri al” düğmesi satışı bozmaz; arsayı bir yıl sonra daha pahalıya geri alabilirsin. Sayılar bugünün durumudur; şehir değiştikçe değişir.',
  sat: (b: string) => `Sat · ${b} 🪙`, geri: 'Öteki alıcıya bak',
  satilmis: '🔒 Satılmış arsa',
  hal: (yapi: string, ay: number, kuruldu: boolean, bekleten: boolean) => `${kuruldu ? yapi : bekleten ? 'Boş bekliyor' : `${yapi} kuruluyor`} · ${ay ? `${ay} ay önce satıldı` : 'bu ay satıldı'}`,
  aldigin: 'Aldığın para', odedigin: 'Bugüne kadar ödediğin', buAy: 'Şimdiki aylık gider', hic: 'henüz yok',
  // Geri alma (4. adım)
  geriBas: '↩️ Arsayı geri al', geriIncele: '↩️ Geri almayı incele', geriErken: (n: number) => `↩️ ${n} ay sonra geri alabilirsin.`,
  geriArsa: '🏷️ Bugünkü arsa bedeli', geriPay: '➕ Geri alma payı', geriYapi: '🏗️ Üstündeki yapının bedeli', geriToplam: 'Ödeyeceğin',
  giden: ['', '👥 Taşınacak kişi', '🛍️ Kapanacak iş', '👷 Kapanacak iş'], geriAy: 'Kasaya aylık etkisi',
  geriDoner: (n: number) => `Ödediğin para yaklaşık ${n} ayda gider azalmasıyla geri döner.`, geriDonmez: 'Bugünkü duruma göre geri almak kasaya her ay para kazandırmıyor.',
  geriNot: 'Sayılar bugünün durumudur. Boşalan yere ne kuracağın da hesabı değiştirir.',
  geriAl: (b: string) => `Geri al · ${b} 🪙`, geriEksik: (b: string) => `Kasada ${b} 🪙 eksik`, geriVazgec: 'Vazgeç',
};

/** Satılan arsanın görünümü (3. adım). `acik: false`: çevre düzeni, levha ve ortak bina biçimi yok, yalnızca binalar. Zemin sırası: boş, site, çarşı, atölye, şantiye. */
export const ARSA_YAPI = { acik: true, zemin: ['#9c9460', '#b9b39d', '#cfc3ad', '#a7a8a5', '#a88560'], levha: { yazi: 'SATILDI', renk: '#24506a', uzak: 34 } };
