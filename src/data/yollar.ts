/** Yol türleri. Denge değerleri burada. */
export const RoadType = { None: 0, Sokak: 1, Cadde: 2, Bulvar: 3, Otoyol: 8 } as const;
export type RoadType = (typeof RoadType)[keyof typeof RoadType];

export interface YolTanimi {
  ad: string;
  /** Serbest akışta hız (kare / saniye). */
  hiz: number;
  /** Bir karede rahatça bulunabilecek araç sayısı (iki yön toplamı). */
  kapasite: number;
  /** Her yöndeki şerit sayısı. */
  serit: 1 | 2;
  /** Şerit merkezlerinin yol ortasına uzaklıkları (sağ taraf). */
  seritOfset: number[];
}

export const YOLLAR: Record<number, YolTanimi> = {
  1: { ad: 'Sokak', hiz: 1.2, kapasite: 3, serit: 1, seritOfset: [0.2] },
  2: { ad: 'Cadde', hiz: 2.0, kapasite: 4, serit: 1, seritOfset: [0.2] },
  3: { ad: 'Bulvar', hiz: 2.4, kapasite: 8, serit: 2, seritOfset: [0.16, 0.32] },
  // Otoyol (Not 103, 3. parça): en hızlı; yanına bina bağlanmaz, yaya hiç geçemez, yalnızca kavşakta bağlanır
  8: { ad: 'Otoyol', hiz: 3.2, kapasite: 10, serit: 2, seritOfset: [0.16, 0.32] },
};

export const TRAFIK = {
  /** Aynı şeritte iki araç arası en kısa mesafe (kare). */
  aracArasi: 0.34,
  /** Saniyede kişi başına yeni yolculuk olasılığı. */
  yolculukOrani: 0.01,
  /** Çıkışı dolu kavşağa girilmez (SORULAR 152); çıkış şeridi akıyorsa bu kadar (kare) fazlasına izin var. */
  akanPay: 0.2,
  /** Bu kadar bekleyen araç yolculuktan vazgeçer (gecikmeye sayılır; kilit kalıcı olmasın), saniye. */
  vazgec: 75,
  /** Arabasız yolculuk payı sokaktaki araç tavanını da düşürür; tavanın en az bu kadarı kalır. */
  tavanEnAz: 0.5,
  /** Yaya hızı (kare / saniye). */
  yayaHizi: 0.35,
  yayaOfset: 0.43,
};

/**
 * Yürüme: dükkân ya da iş yeri yakın olan evlerden bazı yolculuklar yürüyerek yapılır (araba çıkmaz).
 * Evin yakınında patika varsa yürüyen daha da artar. Pay ev kapasitesine göre ağırlıklıdır.
 */
/** Bisiklet (Not 41): yol kenarında şerit ya da bisiklet patikası. */
export const BISIKLET = {
  /** Bisiklet yolu evin bu kadar yakınında olmalı (kare, her eksende). */
  yakin: 3,
  /** Gidilecek yer bu kadar uzakta olabilir (yürümekten uzak). */
  menzil: 14,
  /** Bisiklet yolu olan evlerde arabasız yolculuk payı. */
  pay: 0.1,
  /** Haritada en çok kaç bisikletli (yalnızca görüntü). */
  enCok: 36,
};

export const YURUME = {
  /** Ev ile gidilecek yer arası en fazla (kare, her eksende). */
  yakin: 6,
  /** Patika evin bu kadar yakınında olmalı (kare). */
  patikaYakin: 3,
  /** Yakın gidecek yeri olan evlerde arabasız yolculuk payı. */
  pay: 0.12,
  /** Bir de patika varsa ek pay. */
  patikaPay: 0.1,
  /** Not 122: yürüme mesafesinde durak varsa yayaların bu kadarı durağa yürür. */
  durakPay: 0.3,
};

/** Kavşak ayarları. */
export const KAVSAK = {
  /** Işık döngüsü (saniye): yarısı bir yöne, yarısı öbürüne yeşil. */
  isikDongu: 8,
  /** Her yarı döngünün sonunda herkese kırmızı (saniye): kavşak boşalsın. */
  tumKirmizi: 0.6,
  /** Kavşak içinde hız çarpanı. */
  hizYolVer: 0.6,
  hizIsik: 1,
  hizGobek: 0.8,
  /** Not 90b: katılım rampasında ana yol yavaşlamaz. */
  hizRampa: 1,
  /** Rampada yan yol, ana yoldan gelen araç kavşağa bu kadar yakınsa (kare payı) bekler. */
  rampaBosluk: 0.5,
  /** Göbekte aynı anda bulunabilecek araç sayısı. */
  gobekKapasite: 3,
  /** Aracın göbekte döndüğü yarıçap (kare): ada 0,14, araç yarı eni 0,07. Dış şeritte şerit kayması kadar. */
  gobekYaricap: 0.27,
  /** Yaya yeşili (saniye): araçlara kırmızı. Yalnızca bekleyen yaya varsa yanar (düğmeli ışık). */
  yayaYesil: 4,
  /** Yaya yeşilin ilk bu kadar saniyesinde karşıya geçmeye başlar (sonra bir sonrakini bekler). */
  yayaBaslama: 1.5,
  /**
   * Akıllı ışık (Not 94): kamera yaklaşan araçları sayar. Yeşil en az `enAz` saniye yanar; o yön boşalınca ve
   * öbür yönde bekleyen varsa hemen değişir, boşalmazsa en çok `enCok` saniye sürer. Bekleyen yoksa yeşil kalır.
   */
  akilli: { enAz: 2, enCok: 6 },
};

/** Katlı kavşak (Ulaşım 2c): üstten geçen yönün köprü yüksekliği ve rampa boyu (kare). */
export const KATLI = {
  yukseklik: 0.42,
  /** Kavşak içinde hız çarpanı: kimse beklemez, rampada hafif yavaşlar. */
  hiz: 0.95,
};

/** Not 111: yeni katlı kavşakta köprüden dönülmez. Okunan metin: sayısız. */
export const KATLI_METIN = {
  uyari: 'Köprünün üstünden dönülemez. Araçlar dönebilsin diye yanına bir bağlantı yolu yap.',
};

/** Not 107: hazır kavşak parçaları. Okunan metin: sayısız. */
export const KAVSAK_PARCA_METIN = {
  kilit: 'Gelişmiş yollar için önce Ulaşım Akademisi derslerini bitir.',
  yer: 'Bu kavşak buraya sığmıyor. Daha geniş, boş bir yer seç.',
};

/** Yaya geçişleri. */
/**
 * Banket (Not 103): bu yol türlerinin iki yanında alçak beton banket var; yayalar yalnızca yaya geçidinden
 * ve kavşaktan karşıya geçer (yolun ortasından geçemez). Sokak ve caddede yok: mahallede yürümek kolay kalsın.
 */
/**
 * Şehirlerarası yol aydınlatması (Not 103, 2. parça): harita kenarından gelen yol, yerleşime (bölge) varana
 * kadar kendiliğinden lambalıdır. Yalnızca görüntü.
 */
export const YOL_ISIK = {
  /** Bölgeye bu kadar yakın kare şehir içi sayılır (kare, her eksende). */
  sehirYakin: 2,
  /** Lamba kaç karede bir. */
  aralik: 2,
};

export const BANKET = { turler: [3, 8] as number[] };

/** Otoyol (Not 103, 3. parça): yanındaki bina buna bağlanmaz; yaya kavşakta bile karşıya geçemez. */
export const OTOYOL = { tur: 8, enHizli: 3.2 };

export const GECIS = {
  /** Bu kadar yakında (kare) yaya geçidi varsa başka yerden karşıya geçilmez (çok pahalı). */
  gecitYakin: 5,
  /** Geçitten geçmenin, işaretsiz geçmenin ve geçit yakınında işaretsiz geçmenin rota maliyeti. */
  gecit: 0.3,
  isaretsiz: 2,
  yasak: 12,
  isikli: 1.5,
  /** Boşluk beklerken en fazla (saniye); sonra yine de geçer (araçlar zaten içeri girmez). */
  azamiBekleme: 6,
};

/** Doluluk (0..∞) → hız çarpanı. Yarıya kadar serbest, sonra yavaşlar. */
export function speedFactor(load: number): number {
  return load < 0.5 ? 1 : Math.max(0.2, 1 - (load - 0.5) * 0.9);
}

/**
 * Not 118: yokuş. Eğim = iki yol karesinin orta yüksekliği farkı (kare başına).
 * Eşiğin altı düz sayılır. Yukarı hız 1 / (1 + yukari × (eğim − eşik) × ağırlık), aşağı daha az.
 */
export const YOKUS = {
  esik: 0.06,
  yukari: 2.2,
  asagi: 0.6,
  /** Kamyon, tır, otobüs, servis, çöp, mikser yokuşta bu kat daha çok yavaşlar. */
  agir: 1.8,
  agirAraclar: [2, 3, 7, 9, 10, 11, 12] as readonly number[],
  /** Trafik haritasında bu eğimden dik yol en az sarı görünür; danışman bu eğimde ve bu dolulukta öğüt verir. */
  dik: 0.25,
  danismanDoluluk: 0.35,
};

/** Not 90: tek yönlü yol (Yol aracında tür 10; ücretsiz, yalnızca yön). */
export const TEK_YON = { tur: 10 };
export const TEK_YON_METIN = {
  /** Okunan: sayısız (kayda uygun). */
  uyari: 'Dikkat: bazı binalara artık araba ulaşamıyor. Yönü çevir ya da ters yönde bir yol daha yap.',
  olmaz: 'Tek yön düz yola konur, kavşağa konmaz',
};
