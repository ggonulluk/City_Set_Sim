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
  secildi: {
    gercek: 'Gerçek ekonomi seçildi. İyi aylar da zor aylar da olacak.',
    basit: 'Basit ekonomi seçildi. Durgun dönem ve yenileme payı yok.',
  },
  basitte: 'Şimdi basit ekonomi var. Hazır olunca gerçek ekonomiyi deneyebilirsin.',
};

/** Yalnızca ekranda duran etiketler (okunmaz). */
export const EKONOMI_USTA_KART = {
  dugme: '📈 Ekonomi', baslik: '📈 Ekonomi', geri: '‹ Bütçe',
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
    ['🎮 Oyunda ve gerçekte', 'Gerçekte vergilerin çoğunu belediye değil devlet toplar. Oyunda işi kolaylaştırdık.'],
  ] as [string, string][],
  sec: 'Hangi ekonomi?',
  gercek: '📈 Gerçek', basit: '🌱 Basit',
  secAlt: 'İstediğin an değiştirebilirsin.',
};
