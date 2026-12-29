/**
 * Gerçek ekonomi (SORULAR 255, docs/plan-ekonomi.md): yalnızca Usta Başkan'da. 1. adım: dalga, devlet payı, yenileme payı.
 * Oyuncu her an basit ekonomiye dönebilir. `acik: false` yapınca her türde eski ekonomi çalışır.
 */
export const EKONOMI_USTA = {
  acik: true,
  /** Dönemlerin uzunluğu (ay, en az ve en çok); yeni döneme `yumusak` ayda geçilir. Aynı türün art arda gelme payı `ayni`. */
  dalga: { ilk: [6, 9], olagan: [5, 9], uc: [4, 7], yumusak: 3, ayni: 0.25 } as { ilk: [number, number]; olagan: [number, number]; uc: [number, number]; yumusak: number; ayni: number },
  /** Tam canlı ya da tam durgun ayda gelirlerin ve talebin değişimi. */
  etki: { calisan: 0.1, isyeri: 0.12, alisveris: 0.18, turizm: 0.2, devlet: 0.05, talep: 0.15 },
  /** Şehrin kendi vergilerinden bu pay düşer, yerine kişi başına `kisi` devlet payı gelir (%80 nüfusa, %20 gelişmişliğe göre). */
  devlet: { pay: 0.35, kisi: 1.1, gelismislik: 0.2 },
  /** Yapıların ve yolların eskimesi: bakımın bu katı. `bas` nüfusuna kadar yok, `son` nüfusunda tam. */
  yenileme: { oran: 0.7, bas: 400, son: 3000 },
  /** Var olan şehirde bu kadar oyun saatinde yavaş yavaş gelir (bir yıl); `nufus`tan küçük şehirde hemen. */
  gecis: { saat: 288, nufus: 250 },
  /** Zor aylar için iyi olan yedek (aylık gider). */
  yedekAy: 2,
  /** Bir takvim yılında hediye gelen destek; sonrası küçük kredi. */
  hediyeDestek: 1,
  /**
   * Başarı hibesi: her ay `saat`te dört koşula bakılır; son `ay` ayın `gerek`i iyiyse aylık gelirin `pay`ı kadar (en çok `enCok`) gelir, sayaç baştan başlar.
   * `acik: false`: hibe ve kart bölümü yok.
   */
  hibe: { acik: true, ay: 24, gerek: 22, refah: 60, trafik: 0.45, pay: 0.5, enCok: 10_000, saat: 18 },
};

/**
 * Dış ticaret (SORULAR 255, 2. adım). `acik: false`: fiyat hep olağan, seçenek ve sekme yok.
 * Fiyat olağanın katıdır (`enAz`..`enCok`); her ay eski fiyatın `suren` payı kalır, `oynak` kadar yeni haber eklenir.
 */
export const TICARET = {
  acik: true,
  fiyat: { suren: 0.8, oynak: 0.135, enAz: 0.7, enCok: 1.3 },
  /** Fiyat değişince fabrikaların kazancı (ve vergisi) bunun kadar katıyla değişir. */
  kazanc: 1.5,
  /** Taşıma masrafı: en ucuz bağlantı geçerli. Satışta kara yolu olağan sayılır, trenle ve gemiyle fark kâr kalır. */
  tasima: { yol: 0.12, tren: 0.07, gemi: 0.04 },
  /** Bekletilen mal: kişi başına yer, satışa çıkınca kaç ayda biter, ayda ne kadarı fire olur. */
  stok: { kisi: 3, satisAy: 2, fire: 0.02 },
  /** Dışarıdan almanın olağan fiyatı (birim, ay). */
  alis: { ekmek: 0.26, mal: 0.35 },
  /** Fiyatın yüksek ve düşük sayıldığı yer. */
  yuksek: 1.12, dusuk: 0.88,
  /** Dışarıdan alırken gelen kamyonların payı. */
  gelenKamyon: 0.2,
};
/** Durgunluğun şehirdeki izleri: dükkânların `pay`ında kiralık levhası, alışverişe gidenlerin `az` kadarı evde kalır. `acik: false` = iz yok. */
export const DURGUN_IZ = { acik: true, pay: 0.14, az: 0.35, bas: 0.3, enCok: 80, uzak: 34 };
/**
 * Birikim ve kredi (SORULAR 255, 3. adım). `acik: false`: sekme yok, bütçe kartındaki eski kredi çalışır, hesaptaki para kasaya döner.
 * Faiz ay sonunda, hesapta bütün ay duran paraya gelir (vadeli hesap). Kasa boşalırsa eksik önce buradan tamamlanır, `tampon` kadar da kasada kalır.
 */
export const BIRIKIM = {
  acik: true,
  faiz: 0.003, adim: [1000, 5000], ornekAy: 36, tampon: 500, haberAra: 3,
  kredi: {
    tutar: [3000, 10_000, 30_000], vade: [12, 24, 36],
    /** Aylık oran: `bas` + borcun yıllık gelire payı × `yuk`, bu yıl destek alındıysa + `destek`; en çok `enCok`. */
    bas: 0.008, yuk: 0.02, destek: 0.002, enCok: 0.02,
    /** Taksit aylık gelirin bu payını, faiziyle borç yıllık gelirin bu katını geçemez. */
    taksitPay: 0.15, sinir: 1,
  },
};
export type BirikimOgut = 'borcVeBirikim' | 'borc' | 'biriktir' | 'buyuyor' | 'yedek';
export type UstaKrediRed = 'var' | 'belediye' | 'eksi' | 'agir' | 'sinir';
export type TicaretMal = 'mal' | 'ekmek';
export type TicaretOgut = 'sat' | 'beklet' | 'doldu' | 'bekliyor' | 'olagan' | 'yok';
export type HibeKosul = 'refah' | 'kaynak' | 'trafik' | 'kasa';
export type EkoDurum = 'canli' | 'toparlaniyor' | 'olagan' | 'yavasliyor' | 'durgun';
export type EkoOgut = 'gecici' | 'yedekAz' | 'yavasliyor' | 'canli' | 'iyi';

/** Okunan sabit cümleler. */
export const EKONOMI_USTA_METIN = {
  haberGecis: '📈 Gerçek ekonomi başlıyor! Bir yıl içinde yavaş yavaş gelecek. İstersen bütçe kartından basit ekonomiyi seçebilirsin',
  haberYavas: '⛅ İşler yakında yavaşlayabilir. Kasanda biraz yedek para bulunsun',
  haberDurgun: '🌧️ Durgun dönem başladı: insanlar daha az alışveriş yapıyor, vergiler azalıyor. Bu geçici',
  haberCanli: '☀️ Canlı dönem başladı: işler artıyor, vergiler çoğalıyor',
  haberBitti: '🌤️ Durgun dönem bitti, işler toparlanıyor',
  haberHibe: '🏅 Şehrin iki yıldır çok iyi yönetiliyor! Devletten başarı hibesi geldi',
  haberZor: '🌱 İşler karıştıysa sorun değil. Bütçe kartından basit ekonomiye dönebilirsin',
  durum: {
    canli: 'İşler canlı.', toparlaniyor: 'İşler toparlanıyor.', olagan: 'İşler olağan.', yavasliyor: 'İşler yavaşlıyor.', durgun: 'İşler durgun.',
  } as Record<EkoDurum, string>,
  ogut: {
    gecici: 'Durgun dönem geçicidir. Yedek paranı kullan, büyük yapıları biraz beklet.',
    yedekAz: 'Yedek paran az. İki aylık gider kadar biriktirirsen zor aylarda rahat edersin.',
    yavasliyor: 'Yeni bir şey kurmadan önce yedek paranı düşün.',
    canli: 'İyi günlerde kenara para koymak, zor ayları kolaylaştırır.',
    iyi: 'Yedek paran zor aylara yeter. Şehrini büyütebilirsin.',
  } as Record<EkoOgut, string>,
  ticaret: {
    haberYuksek: '📦 Fabrika malının fiyatı yükseldi! Başka şehirler daha çok para veriyor',
    haberDusuk: '📦 Fabrika malının fiyatı düştü. Dışarıya satıştan daha az para geliyor',
    haberDoldu: '🏚️ Depo doldu! Artan mal yine satılıyor',
    ogut: {
      sat: 'Fiyat yüksek. Bekleyen malı satmak için iyi bir zaman.',
      beklet: 'Fiyat düşük. Kasan rahatsa malı bekletebilirsin.',
      doldu: 'Depo doldu. Yeni gelen mal hemen satılıyor.',
      bekliyor: 'Mal bekliyor. Fiyat yükselebilir de, düşebilir de.',
      olagan: 'Fiyat olağan. Satış sürüyor.',
      yok: 'Dışarıya satacak malın yok. Fabrikalar dükkânların ihtiyacından çok üretirse artanı satılır.',
    } as Record<TicaretOgut, string>,
    satiliyor: 'Mal satışa çıktı.',
    bekletiliyor: 'Mal depoda bekleyecek. Bu arada satıştan vergi gelmez.',
    aliniyor: { ekmek: 'Eksik ekmek dışarıdan geliyor. Her ay parasını ödeyeceksin.', mal: 'Eksik mal dışarıdan geliyor. Her ay parasını ödeyeceksin.' } as Record<TicaretMal, string>,
    alinmiyor: 'Artık dışarıdan alınmıyor.',
    yolYok: 'Önce şehri dışarıya bağlayan bir yol yap.',
    firsat: 'Kendin üretirsen tarla için yer gerekir. O yere başka ne yapabilirdin?',
    ekmekGeliyor: 'Eksik ekmek başka şehirlerden geliyor.',
    malGeliyor: 'Eksik mal başka şehirlerden geliyor.',
    malBekliyor: 'Artan mal depoda bekliyor. Ekonomi kartından satışa çıkarabilirsin.',
  },
  birikim: {
    ogut: {
      borcVeBirikim: 'Hem borcun hem birikimin var. Borcun faizi daha yüksek. Önce borcu azaltmak işine gelebilir.',
      borc: 'Kredin sürüyor. Erken bitirirsen kalan faizi ödemezsin.',
      biriktir: 'Kasanda bol para var. Bir kısmını biriktirirsen her ay faiz kazanırsın.',
      buyuyor: 'Birikimin büyüyor. Kazandığın faiz de faiz kazanır.',
      yedek: 'Önce kasanda iki aylık gider kadar para bulunsun. Artanı biriktirebilirsin.',
    } as Record<BirikimOgut, string>,
    yatti: 'Para birikim hesabına geçti. Bütün ay durursa faiz kazanır.',
    cekildi: 'Para kasana döndü.',
    kasaAz: 'Kasanda bu kadar para yok.',
    hesapBos: 'Birikim hesabında para yok.',
    haberEksik: '🐷 Kasan boşaldı. Eksik para birikim hesabından geldi',
    haberErken: '🏦 Kredini erken bitirdin. Kalan faizi ödemene gerek kalmadı 👏',
    vade: 'Vade uzarsa taksit azalır, ama toplam faiz artar.',
    red: {
      var: 'Önce bu krediyi bitir, sonra yenisini alabilirsin.',
      belediye: 'Kredi için önce bir belediye binası kur.',
      eksi: 'Şehir her ay para kaybediyor. Kredi bunu düzeltmez, önce nedenini çözelim.',
      agir: 'Bu taksit ağır gelir. Daha küçük bir tutar ya da daha uzun bir vade seç.',
      sinir: 'Borcun bir yıllık gelirini geçemez. Daha küçük bir tutar seç.',
    } as Record<UstaKrediRed, string>,
  },
  secildi: {
    gercek: 'Gerçek ekonomi seçildi. İyi aylar da zor aylar da olacak.',
    basit: 'Basit ekonomi seçildi. Durgun dönem ve yenileme payı yok.',
  },
  basitte: 'Şimdi basit ekonomi var. Hazır olunca gerçek ekonomiyi deneyebilirsin.',
};

/** Yalnızca ekranda duran etiketler (okunmaz). */
export const EKONOMI_USTA_KART = {
  dugme: '📈 Ekonomi', baslik: '📈 Ekonomi', geri: '‹ Bütçe',
  sekme: { durum: 'Durum', ticaret: 'Ticaret', birikim: 'Birikim' },
  birikim: {
    hesap: '🐷 Birikim hesabı', hesapta: 'Hesapta', faiz: (y: string) => `Ayda %${y} faiz`,
    ornek: (ay: number, n: string) => `Hiç dokunmazsan ${ay} ay sonra ${n} 🪙 olur.`, kural: 'Faiz ay sonunda, bütün ay duran paraya gelir.',
    yatir: (n: string) => `${n} yatır`, cek: (n: string) => `${n} çek`, hepsi: 'Hepsini çek',
    kredi: '🏦 Kredi', tutar: 'Ne kadar?', vade: 'Kaç ayda ödersin?', ay: (n: number) => `${n} ay`,
    oran: 'Aylık faiz', taksit: 'Aylık taksit', toplam: 'Toplam ödeme', bunun: 'Bunun faizi', al: 'Krediyi al',
    kaldi: (b: number, k: number) => `${b} taksit bitti, ${k} kaldı`, ode: (n: string) => `Kalanı şimdi öde (${n} 🪙)`,
    oranNeden: 'Borcun gelirine göre büyükse oran yükselir. Bu yıl destek aldıysan da biraz artar.',
  },
  ticaret: {
    mal: '📦 Fabrika malı', ekmek: '🍞 Ekmek', dukkan: '🏪 Dükkânların malı',
    disari: '🚚 Dışarıya satılan', bekleyen: '🏚️ Bekleyen', vergi: 'Satıştan gelen vergi',
    fiyat: 'Dünya fiyatı. Olağan fiyat 100.',
    sat: 'Hemen sat', beklet: 'Depoda beklet',
    fire: 'Bekleyen maldan her ay azıcık fire olur.',
    eksik: 'Eksik', yeter: 'Yetiyor, almaya gerek yok.',
    al: 'Dışarıdan al', alma: 'Alma', alirsan: '🚚 Dışarıdan alırsan', ayda: (n: string) => `ayda −${n} 🪙`,
    uretirsen: '🌾 Kendin üretirsen', uret: (kur: string, ay: string) => `${kur} 🪙, sonra ayda −${ay}`,
    tasima: { yok: '', yol: '🚚 Mallar kara yoluyla taşınıyor. Tren ya da gemi daha ucuz.', tren: '🚂 Mallar trenle taşınıyor, masraf az.', gemi: '🚢 Mallar gemiyle taşınıyor, masraf en az.' },
  },
  hava: 'Ekonominin havası',
  ikon: { canli: '☀️', toparlaniyor: '🌤️', olagan: '⛅', yavasliyor: '🌥️', durgun: '🌧️' } as Record<EkoDurum, string>,
  grafik: 'Çizgi yükselince işler canlı, inince durgundur.',
  buAy: 'bu ay',
  gelir: 'Paramız nereden geliyor?',
  parca: { vergi: 'Vergiler', devlet: 'Devlet payı', oteki: 'Turizm, öteki' },
  yedek: 'Zor aylara hazır mıyız?',
  yedekSatir: '🪙 Yedek para',
  yedekAy: (n: number) => (n >= 24 ? '24 aydan çok' : `${n.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} aylık gider`),
  gecis: (yuzde: number) => `Gerçek ekonomi yavaş yavaş geliyor: %${yuzde}`,
  hibe: '🏅 Başarı hibesi',
  hibeAlt: (gerek: number, ay: number) => `${ay} ayın en az ${gerek} ayı iyi geçerse devletten ödül gelir.`,
  hibeSay: 'İyi geçen ay',
  hibeKosul: { refah: 'Refah en az 60', kaynak: 'Su ve elektrik yetiyor', trafik: 'Trafik çok sıkışık değil', kasa: 'Kasa boşalmadı' } as Record<HibeKosul, string>,
  nedir: 'Bunlar nedir?',
  terim: [
    ['🏛️ Devlet payı', 'Devletin topladığı vergiden şehre ayrılan para. Çoğu nüfusa göre verilir.'],
    ['🔧 Yenileme payı', 'Eskiyen yolları ve yapıları onarmak için ayrılan para. Şehir büyüdükçe artar.'],
    ['📦 Dünya fiyatı', 'Bir malı isteyen çoksa fiyatı yükselir, satan çoksa düşer. Tek şehir bunu değiştiremez.'],
    ['💰 Faiz', 'Parayı kullanmanın bedeli. Borç alırsan ödersin, biriktirirsen kazanırsın.'],
    ['📅 Vade', 'Borcun kaç ayda ödeneceği.'],
    ['🎮 Oyunda ve gerçekte', 'Gerçekte vergilerin çoğunu belediye değil devlet toplar. Oyunda işi kolaylaştırdık.'],
  ] as [string, string][],
  sec: 'Hangi ekonomi?',
  gercek: '📈 Gerçek', basit: '🌱 Basit',
  secAlt: 'İstediğin an değiştirebilirsin.',
};
