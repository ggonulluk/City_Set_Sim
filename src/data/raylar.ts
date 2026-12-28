/**
 * Raylı sistemler (Ulaşım 2a): tren, tramvay, metro.
 * Hat: aynı türden bitişik ray kareleri. En az iki istasyonu olan hat çalışır.
 * Yakınında istasyon olan evler, hattın başka bir istasyonu iş ya da dükkân yakınındaysa arabayı daha az kullanır.
 */
export const Ray = { Yok: 0, Tren: 1, Tramvay: 2, Metro: 3 } as const;
export type RayTuru = 1 | 2 | 3;

export interface RayTanim {
  ad: string;
  ikon: string;
  /** Kare başına ray bedeli (suda köprü çarpanı uygulanır). */
  fiyat: number;
  /** İstasyon bedeli. */
  istasyon: number;
  /** Kare / saniye. */
  hiz: number;
  /** İstasyonun evleri ve iş yerlerini topladığı yarıçap (kare). */
  yakin: number;
  /** İstasyonda bekleme (saniye). */
  durak: number;
  /** Bir trende kaç vagon (lokomotif dahil). */
  vagon: number;
  /** Yakınında istasyon olan evin araba yolculuklarının bu payı raylıya geçer. */
  pay: number;
  /** Hattın her bu kadar karesine bir tren (en az 1). */
  trenBasina: number;
}

export const RAYLAR: Record<RayTuru, RayTanim> = {
  1: { ad: 'Tren', ikon: '🚆', fiyat: 20, istasyon: 300, hiz: 3.2, yakin: 4, durak: 2.5, vagon: 3, pay: 0.4, trenBasina: 16 },
  2: { ad: 'Tramvay', ikon: '🚋', fiyat: 15, istasyon: 100, hiz: 1.6, yakin: 3, durak: 1.5, vagon: 2, pay: 0.3, trenBasina: 10 },
  3: { ad: 'Metro', ikon: '🚇', fiyat: 40, istasyon: 400, hiz: 4, yakin: 4, durak: 2, vagon: 3, pay: 0.45, trenBasina: 14 },
};

export const RAY = {
  /** Bir hatta en çok kaç tren. */
  azamiTren: 3,
  /** Hemzemin geçit: tren bu kadar kare yaklaşınca bariyer iner, geçtikten bu kadar sonra kalkar. */
  bariyerOnce: 2.5,
  bariyerSonra: 0.8,
  /** Tren geçide bu kadar yaklaştığında geçitte araç varsa bekler. */
  guvenli: 0.7,
  /** Raylı yolculuk payı en çok (bütün şehir için). */
  azamiPay: 0.4,
  /**
   * Dönüş yayının yarıçapı (kare, Not 36). Dar: yalnızca dönen kare. Geniş: komşu düz karelere de yayılır; balast yine
   * ray karelerinin içinde kalır (1,22'den büyüğü yandaki kareye taşar). Yakın: iki dönüş arasında tek düz kare varsa.
   */
  darYay: 0.5,
  yakinYay: 1,
  genisYay: 1.2,
  /** Vagon arası (kare). */
  vagonBoy: 0.42,
  /** Yolcular (SORULAR 169, 3. adım): durakta en çok bekleyen, bir trene sığan; peronda ilk kişinin yeri (yol boyunca), kapının ortadan uzaklığı, peron yüksekliği. */
  bekleyen: { 1: 6, 2: 4, 3: 6 } as Record<RayTuru, number>,
  yolcu: 40,
  peronBas: -0.32,
  peronKapi: 0.28,
  peronY: 0.07,
} as const;

/**
 * Teleferik (Ulaşım 2b): iki istasyon arasında halat, her şeyin üstünden geçer.
 * İstasyonlar karda ve yamaçta da kurulur (taş temel). Yolu olmayan tepeye bağlantı taşır:
 * üst istasyonun yakınındaki hizmet binası (kayak merkezi, dağ restoranı) alt istasyonun yoluna bağlı sayılır.
 */
export const TELEFERIK = {
  /** Ray aracındaki düğme numarası (kilit de bununla). */
  mod: 5,
  /** Halatın kare başına bedeli ve istasyon bedeli. */
  fiyat: 15,
  istasyon: 250,
  /** Hat uzunluğu (kare). */
  enKisa: 3,
  enUzun: 24,
  /** Direk aralığı (kare). */
  direkAra: 5,
  /** Kabin hızı (kare / saniye) ve kabin aralığı (kare). */
  hiz: 0.9,
  kabinAra: 3.2,
  /** İstasyonun hizmet binasını bağladığı uzaklık (kare). */
  yakin: 3,
} as const;

/**
 * Kayak pisti (Not 35): kayak merkezinin yanından yokuş aşağı çizilir. Kayakçılar pisti izler.
 * Zorluk eğimden: kare başına en büyük iniş. Pist, kayak merkezinin turizmini artırır.
 */
export const PIST = {
  /** Ray aracındaki düğme numarası. */
  mod: 6,
  /** Kare başına bedel. */
  fiyat: 8,
  enKisa: 3,
  /** Pistin üst ucu kayak merkezine en çok bu kadar kare (her yönde). */
  yakin: 3,
  /** Baştan sona en az bu kadar inmeli; kare başına en çok bu kadar çıkabilir. */
  enAzInis: 0.5,
  enCokCikis: 0.25,
  /** Kare başına en büyük iniş sınırları: altı kolay, arası orta, üstü zor. */
  zorluk: [0.35, 0.7] as const,
  seviye: [
    { ad: 'Kolay', ikon: '🟢', renk: '#2fae5d' },
    { ad: 'Orta', ikon: '🔵', renk: '#2f6fe0' },
    { ad: 'Zor', ikon: '🔴', renk: '#e8412c' },
  ],
  /** Turizm çarpanı: pistsiz merkez az kazanır; toplam uzunluk ve çeşit arttıkça çok. */
  pistsiz: 0.6,
  tamUzunluk: 24,
  uzunlukKatki: 0.6,
  cesitKatki: 0.15,
} as const;

/**
 * Vapur (Not 64): iki iskele arası su üstünden hat. İskele suya değen kara karesine kurulur.
 * Hat su karelerinden en kısa yolu izler (`World.vapurYolu`); kayıtta yalnızca iki uç saklanır.
 */
export const VAPUR = {
  /** Ray aracındaki düğme numarası (kilit de bununla). */
  mod: 7,
  /** İskele bedeli ve hattın su karesi başına bedeli. */
  iskele: 300,
  fiyat: 6,
  /** Hat uzunluğu (su karesi). */
  enKisa: 2,
  enUzun: 90,
  /** Şamandıra aralığı (kare, görüntü). */
  samandira: 3,
  /** İskelenin yolcu topladığı alan (kare) ve evlerden vapura binenlerin payı (karşı iskelede iş varsa). */
  yakin: 4,
  pay: 0.3,
  /** Vapur hızı (kare / saniye), iskelede bekleme (sn), hat uzunluğuna göre vapur sayısı (kare başına), en çok. */
  hiz: 0.8,
  bekle: 3,
  hatBasina: 1 / 18,
  azami: 3,
  /** Fırtınada aynı iskelede bekleyen vapurlar yan yana durur: aradaki uzaklık (kare). */
  aborda: 0.42,
  /** Not 76: iskelenin bu kadar yakınındaki (kare, çapraz da) yol vapurla karşıya bağlanır; ana yol ağı karşıya geçer. */
  yolUzak: 2,
  /** Not 75: dokunulan kare iskele olamıyorsa bu kadar çevrede en yakın kıyı karesi aranır. */
  kiyiAra: 2,
  /**
   * Yolcular (SORULAR 233): iskelede en çok bekleyen, vapura sığan, bina ile iskele arası en çok (kare); sıranın yeri.
   * `acik: false` kapatır: yaya iskeleye yürür ve orada kaybolur (eski davranış).
   */
  yolcu: { acik: true, bekleyen: 6, sigan: 60, yakin: 7, siraBas: 0.55, siraAra: 0.11, uc: 1.12, en: 0.14 },
  /**
   * İskeleye yalnızca yakından değil, yürüyerek ulaşılan bütün karadan yolcu gelir (SORULAR 258): en çok `yol` kare yürüyüş.
   * Uzaktaki bina uzaklığının karesiyle seyrekleşir. `pay`: 4 karenin dışındaki evin vapur payı (yakındakine göre).
   * `ara`: gündüz bu kadar tikte bir her iskeleye bir yolcu çıkar (birkaç evlik yerde de vapur boş kalmasın). `acik: false` kapatır.
   */
  kara: { acik: true, yol: 100, pay: 0.5, ara: 150 },
  /**
   * Klasik İstanbul vapuru (SORULAR 245): bu haritalarda, 1950 ve günümüzde. İskeleden geri çıkar (`geri` kare) ve `donus`
   * kareye kadar burnunu yola çevirir; açıkta `yan` kare sağdan gider
   * (karşılaşan vapurlar çakışmasın); yalnızca görüntü, tarife değişmez. `acik: false` kapatır: her yerde sade iki başlı vapur.
   */
  klasik: { acik: true, haritalar: ['istanbul'] as string[], geri: 0.3, donus: 2.2, yan: 0.22 },
  /** İstanbul iskeleleri (SORULAR 271): hattın bir ucu çinili taş, öteki ucu ahşap; bütün çağlarda, yalnızca görüntü. `acik: false` kapatır: her yerde sade iskele. */
  salon: { acik: true, haritalar: ['istanbul'] as string[] },
};

/** Vapur aracının önizleme etiketi (Not 75; okunur, sayısız). */
export const VAPUR_METIN = {
  olmaz: 'İskeleleri suya değen boş kıyıya koy. İki iskele aynı suya bakmalı',
};
