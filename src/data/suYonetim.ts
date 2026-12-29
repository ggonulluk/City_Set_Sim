import type { HizmetId } from './hizmetler';

/**
 * Su yönetimi (SORULAR 274, docs/plan-su.md): yalnızca Usta Başkan'da suyun gerçek hesabı.
 * Su birimi saatliktir; barajlar ve depolar birim-saat biriktirir. Tesislerin saatlik gücü `HIZMETLER[..].uretim.su`dan gelir.
 * `acik: false` yapınca her türde eski (kolay) su kuralı çalışır.
 */
export const SU_YONETIM = {
  acik: true,
  /** Yer altı suyu bu kadar kuleye yeter; sonrakiler aynı suyu paylaşır. */
  kuyu: 3,
  /** Derenin suyu ay ay (Mart .. Şubat) ve kurak yazda: arıtma bu oranda çalışır. */
  dere: [1, 1, 0.9, 0.6, 0.5, 0.6, 0.8, 1, 1, 1, 1, 1], dereKurak: 0.3,
  /** Baraj başına: ne kadar su tutar, yağmurlu ve karlı saatte ne kadar dolar. */
  baraj: { hacim: 480_000, yagmur: 24_000, kar: 9_000 },
  /**
   * Yağmur suyu deposu başına; `yagmur` çevresinde `cati.tam` çatı varken toplanan. Depo `cati.yaricap` kare içindeki
   * ev, dükkân ve fabrika çatılarından toplar, ortak çatılar bölüşülür; verdiği su da topladığıyla orantılıdır. `cati.acik: false`: her depo tam toplar.
   */
  depo: { hacim: 15_000, yagmur: 900, cati: { acik: true, yaricap: 4, tam: 20, az: 10 } },
  /** Saatlik buharlaşma: yaz aylarında ve öteki aylarda. */
  buhar: { yaz: 0.0008, oteki: 0.0002, yazAylar: [3, 4, 5] },
  /** Orman eşiği geçilince dolma bu oranla çarpılır (`SU.orman.esik`). */
  orman: 1.1,
  /** Bu doluluğun altında barajdan alınabilen su da azalır (kesinti). */
  kesinti: 0.1,
  /**
   * Kart ve tahmin (3. adım): kurak yılda yağışın ne kadarı gelir, eksik sayılmayan pay, gereken baraj için nüfus artışı payı,
   * en çok önerilen baraj, 1 birimin litre karşılığı (plan-su.md) ve litrenin yazıldığı en küçük nüfus.
   * `yolsuz`: yola bitişik olmayan baraj yeri bu kadar kare uzak sayılır. `haberSaat`: baraj haberi en erken bu kadar oyun saatinde bir (bir yıl). `acik: false`: eski su kartı, haber ve kısıntı yok.
   */
  tahmin: { acik: true, kurakYagis: 0.6, hosgoru: 0.02, pay: 0.2, enCok: 20, litre: 115, litreNufus: 100, yolsuz: 12, haberSaat: 288 },
  /** Su kısıntısı (oyuncu seçer): kullanım ne kadar azalır, refah kaç puan düşer. */
  kisinti: [{ azalt: 0, refah: 0 }, { azalt: 0.1, refah: 2 }, { azalt: 0.25, refah: 6 }] as const,
  /** Yeni kurulan baraj ve depo bu dolulukla başlar. */
  yeni: 0.5,
  /** Var olan şehirde yeni kural bu kadar oyun saati sonra başlar (bir yıl); `nufus`tan küçük şehirde hemen. */
  gecis: { saat: 288, nufus: 250 },
};

/** Suyu artırmak için önerilebilen yapılar. */
export type SuOneri = Extract<HizmetId, 'sukulesi' | 'aritma' | 'baraj' | 'yagmurdeposu'>;

export const SU_YONETIM_METIN = {
  haberGecis: '💧 Su yönetimi değişiyor! Bir yıl sonra yer altı suyu yalnızca üç su kulesine yetecek. Şimdiden baraj için yer ayır',
  haberBasladi: '💧 Yeni su yönetimi başladı! Barajlar kışın dolar, yazın şehre su verir',
  kuyuDolu: '💧 Yer altı suyu üç su kulesine yeter. Fazlası aynı suyu paylaşır, su artmaz',
  dereAz: '🚰 Yazın dere azaldı: arıtma tesisi daha az su veriyor',
  /** Refah kartı: dördüncü kule işe yaramadığı için kule önerilmez. */
  altyapi: 'Su kaynağı ve elektrik santrali ekle. Hangi su kaynağı gerekli, su kartında yazar',
  yetmiyor: 'Su yetmiyor, bazı binalar susuz kaldı',
  boru: 'Boru buraya geliyor ama şehrin suyu yetmiyor. Yeni bir su kaynağı kur.',
  oner: {
    sukulesi: 'Bir su kulesi kur',
    aritma: 'Arıtma tesisi kur: suyu dereden alır',
    baraj: 'Baraj kur: kışın dolar, yazın şehre su verir',
    yagmurdeposu: 'Evlerin arasına yağmur suyu deposu kur: çatılardan su toplar',
  } as Record<SuOneri, string>,
  /** Depo kurulunca (2. adım). */
  depo: {
    yok: '🌧️ Bu deponun yakınında çatı yok, su toplayamaz. Evlerin arasına taşı',
    az: '🌧️ Bu deponun yakınında az çatı var. Evlerin arasında daha çok su toplar',
    ortak: '🌧️ Buradaki çatıların suyunu başka bir depoyla paylaşıyor. Biraz uzağa kurarsan daha çok su toplar',
    iyi: '🌧️ Güzel yer! Bu depo parlayan çatılardan yağmur suyu toplar',
  },
  /** Kart ve tahmin (3. adım). */
  haberBaraj: '🏞️ Şehir büyüyor, su ihtiyacı artıyor! Yeni bir baraj için yer ayır',
  haberBarajYok: '🏞️ Şehir büyüyor ama yeni baraja yer kalmadı. Arıtma tesisi ve yağmur suyu deposu kur',
  gerekir: 'Bu şehre yeni bir baraj gerekiyor. Şehir büyümeden yer ayır',
  barajYeter: 'Barajlar kurak yılda da yeter',
  kaynakYeter: 'Su kaynakları kurak yılda da yeter',
  yerYok: 'Yeni baraja yer kalmadı. Arıtma tesisi ve yağmur suyu deposu kur',
  kilitli: 'Baraj, şehir biraz daha büyüyünce açılır',
  yer: '🏞️ Parlayan yere baraj ve gölü sığar. Orayı boş bırak, bölge boyama ve yol geçirme',
  kisintiSoz: ['💧 Su kısıntısı kalktı, musluklar rahat akıyor', '🚱 Hafif kısıntı başladı. Bahçeler daha az sulanıyor, aileler biraz üzgün', '🚱 Sıkı kısıntı başladı. Su bazı saatlerde akıyor, aileler epey üzgün'],
  /** Yalnızca kartta yazar. */
  gecisKart: (ay: number) => `📅 Yeni su yönetimi ${ay} ay sonra başlıyor: yer altı suyu üç su kulesine yetecek`,
};

/** Yalnızca ekranda yazar, okunmaz. */
export const SU_YONETIM_KART = {
  cati: (n: number, ortak: number) => n ? `🏠 ${n} çatıdan su toplar${ortak ? ` (${ortak} tanesi ortak)` : ''}` : '🏠 Yakında çatı yok, su toplayamaz',
  oran: (y: number) => ` · verimi %${y}`,
  baslik: '💧 Su yönetimi',
  tur: (ay: string) => `🧭 Usta Başkan · ${ay}`,
  istek: (n: string) => `Şehir <b>${n}</b> birim su kullanıyor`,
  litre: (n: number) => ` · kişi başı günde <b>≈${n} litre</b>`,
  nereden: 'Su nereden geliyor?',
  kule: (n: number) => `💧 Su kuleleri (${n})`,
  aritma: (n: number) => `🚰 Arıtma (${n})`,
  cekilen: '🏞️ Barajdan çekilen',
  barajlar: (b: number, d: number) => `Barajlarda ne kadar su var? <small>${[b ? `🏞️ ${b}` : '', d ? `🌧️ ${d}` : ''].filter(Boolean).join(' · ')}</small>`,
  dolu: (y: number) => `%${y} dolu`,
  yeter: (ay: number) => ay < 0 ? 'şu an <b>yetmiyor</b>' : ay >= 12 ? 'yağmur yağmasa da <b>bir yıl</b> yeter' : ay === 0 ? 'yağmur yağmazsa <b>bir aydan az</b> yeter' : `yağmur yağmazsa <b>yaklaşık ${ay} ay</b> yeter`,
  tahmin: 'Gelecek 12 ay (tahmin)',
  tahminNot: 'Yağış her yıl değişir, bu yüzden kesin değil.',
  olagan: 'olağan yıl', kurak: 'kurak yıl', kesinti: 'su kesintisi',
  nokta: (ay: string, o: number, k: number) => `${ay} başı: olağan yılda %${o}, kurak yılda %${k}`,
  gerek: (n: number, v: number) => `🏞️ Bu şehre en az <b>${n} baraj</b> gerekir, ${v ? `${v} tane var` : 'hiç yok'}.`,
  yerAyir: 'Şehir büyümeden yer ayır, sonra yer kalmaz.',
  yerDugme: '📍 Uygun yeri göster',
  kisinti: 'Su kısıntısı',
  kisintiAd: [['Yok', ''], ['Hafif', '−%10 su · 😐 −2'], ['Sıkı', '−%25 su · 😟 −6']],
  refahAd: 'Su kısıntısı', refahOgut: 'Musluklar az akıyor. Barajlar dolunca su kartından kısıntıyı kaldır',
};
