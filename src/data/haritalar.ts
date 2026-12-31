/**
 * Harita türleri. Arazi üreticisi bu ayarlarla farklı coğrafyalar çıkarır.
 * Sayılar oyun dengesi içindir: değiştirince tests/terrain.test.ts oynanabilirliği denetler.
 */
/** 'ozel': çocuğun harita atölyesinde çizdiği harita (tohumdan üretilmez, kayıtta tam saklanır). */
export type MapType = 'vadi' | 'ova' | 'ada' | 'dag' | 'istanbul' | 'izmir' | 'ankara' | 'ozel';

export interface MapSettings {
  ad: string;
  ikon: string;
  aciklama: string;
  /** Dağın kapladığı alan (harita boyuna oran). 0 = dağ yok. */
  dagYaricap: number;
  /** Dağ yüksekliği çarpanı. */
  dagYukseklik: number;
  /** Göl büyüklüğü çarpanı. 0 = göl yok. */
  gol: number;
  /** Kenarlar denize iner. */
  ada: boolean;
  /** Orman eşiği: küçüldükçe orman artar. */
  orman: number;
  /** Dağ eteği ormanının eşiği (yoksa -0,25: sık orman). Bozkırda büyük: seyrek koruluk. */
  dagOrman?: number;
  /** Gerçek şehir haritası (Not 44): yükseklikler veriden gelir, tohum yalnızca ağaçları değiştirir. */
  gercek?: boolean;
  /** Varsa orman eşiği kuzeyden (bu değer) güneye (`orman`) değişir: İstanbul'da kuzey ormanları. */
  ormanKuzey?: number;
  /** Türkiye şehirleri kartının içinde gösterilir (SORULAR 254). */
  turkiye?: boolean;
  /** Normal boyda kurulacak yer dar: yalnızca büyük harita. */
  yalnizBuyuk?: boolean;
  /** Denizsiz şehir: çaydan yük gemisi geçmez, liman kurulmaz; ince çay normal boyda da kopmadan çizilir. */
  denizsiz?: boolean;
  /** Deniz tek kenara açılıyor (SORULAR 317): gemi körfeze girer, içeride döner, aynı kenardan çıkar. */
  korfez?: boolean;
}

/** Türkiye şehir haritaları (SORULAR 254). `acik: false`: yeni şehirler listeden çıkar, İstanbul eski yerinde durur (kayıtlı şehirler yine açılır). */
export const SEHIRLER = { acik: true, /** İstanbul dışındaki şehirlerin ikonik yapıları. */ yapilar: true };

export const HARITALAR: Record<MapType, MapSettings> = {
  vadi: { ad: 'Nehir vadisi', ikon: '🏞️', aciklama: 'Dağ, göl ve nehir. Dengeli bir başlangıç.', dagYaricap: 0.42, dagYukseklik: 1, gol: 1, ada: false, orman: 0.18 },
  ova: { ad: 'Geniş ova', ikon: '🌾', aciklama: 'Düz ve geniş. Kurmaya en çok yer burada.', dagYaricap: 0.3, dagYukseklik: 0.35, gol: 0.7, ada: false, orman: 0.3 },
  ada: { ad: 'Ada', ikon: '🏝️', aciklama: 'Her yer deniz. Yerini iyi kullan!', dagYaricap: 0.3, dagYukseklik: 0.7, gol: 0.4, ada: true, orman: 0.15 },
  dag: { ad: 'Dağ köyü', ikon: '⛰️', aciklama: 'Yüksek dağlar ve ormanlar. Yollar zorlu.', dagYaricap: 0.6, dagYukseklik: 1.25, gol: 0.8, ada: false, orman: 0.05 },
  istanbul: { ad: 'İstanbul', ikon: '🌉', aciklama: 'Gerçek İstanbul: Boğaz, Haliç, tarihî yarımada, Üsküdar.', dagYaricap: 0, dagYukseklik: 0, gol: 0, ada: false, orman: 0.35, gercek: true, ormanKuzey: -0.3, turkiye: true },
  izmir: { korfez: true, ad: 'İzmir', ikon: '⛵', aciklama: 'Gerçek İzmir: körfez, Konak, Karşıyaka ve çevresindeki dağlar.', dagYaricap: 0, dagYukseklik: 0, gol: 0, ada: false, orman: 0.25, gercek: true, turkiye: true, yalnizBuyuk: true },
  ankara: { ad: 'Ankara', ikon: '🏛️', aciklama: 'Gerçek Ankara: denizsiz bozkır. Ankara Çayı, Mogan ve Eymir gölleri, Elmadağ.', dagYaricap: 0, dagYukseklik: 0, gol: 0, ada: false, orman: 0.45, dagOrman: 0.22, gercek: true, turkiye: true, denizsiz: true },
  ozel: { ad: 'Kendi haritam', ikon: '✏️', aciklama: 'Dağları, gölleri, ormanları sen çiz!', dagYaricap: 0, dagYukseklik: 0, gol: 0, ada: false, orman: 1 },
};

/**
 * Gerçek haritaların veri kaynağı (atıf). Yeni şehir kartında küçük yazıyla görünür;
 * ayrıntısı public/KAYNAKLAR.md'de. Veri üreticisi: scripts/istanbul-harita.py.
 */
export const HARITA_KAYNAK: Partial<Record<MapType, { kisa: string; uzun: string }>> = {
  istanbul: {
    kisa: 'Gerçek veri: NASA, Copernicus, USGS, NOAA',
    uzun: 'İstanbul haritasının yükseklikleri AWS Terrain Tiles (Mapzen) verisinden: SRTM (NASA), EU-DEM (Copernicus, Avrupa Birliği), GMTED2010 (USGS), ETOPO1 (NOAA). Oyun için ölçek küçültüldü; Boğaz, Haliç ve tepeler abartıldı, Terkos Gölü elle eklendi.',
  },
  izmir: {
    kisa: 'Gerçek veri: NASA, Copernicus, USGS, NOAA',
    uzun: 'İzmir haritasının yükseklikleri de aynı kaynaklardan (AWS Terrain Tiles). Oyun için ölçek küçültüldü, tepeler abartıldı, Gediz deltasındaki küçük su parçaları sadeleştirildi.',
  },
  ankara: {
    kisa: 'Gerçek veri: NASA, Copernicus, USGS, NOAA',
    uzun: 'Ankara haritasının yükseklikleri de aynı kaynaklardan (AWS Terrain Tiles). Oyun için ölçek küçültüldü, tepeler abartıldı, Ankara Çayı ve göller genişletildi.',
  },
};

/** Yeni şehir kartlarında gösterilen, tohumdan üretilen harita türleri. */
export const HARITA_TURLERI: MapType[] = (Object.keys(HARITALAR) as MapType[]).filter((t) => t !== 'ozel' && (SEHIRLER.acik || t === 'istanbul' || !HARITALAR[t].turkiye));

/** Harita büyüklüğü (kare): büyük harita 4 kat alan (performans 2. adımından sonra). */
export const HARITA_BOYU = { normal: 64, buyuk: 128 } as const;
export type HaritaBoyu = keyof typeof HARITA_BOYU;
/** Büyük haritada aynı anda yoldaki araç ve yaya üst sınırı (normalde 300 / 200). */
export const BUYUK_TRAFIK = { arac: 600, yaya: 400 };

/** Harita atölyesi ayarları. */
export const ATOLYE = {
  /** Boş haritanın yüksekliği (su seviyesinin biraz üstü, düz çayır). */
  taban: 1.5,
  /** Fırça adımı başına yükseklik değişimi. */
  adim: 0.35,
  enAlcak: -0.8,
  enYuksek: 7.5,
  /** Fırça yarıçapları (kare). */
  boyutlar: [1.5, 3, 5],
  /** Geri al için saklanan adım sayısı. */
  geriAl: 20,
};

/** Yeni şehrin boyu: seçilen boy, dar şehirde hep büyük. */
export const haritaBoyu = (t: MapType, boy: HaritaBoyu): number => (HARITALAR[t].yalnizBuyuk ? HARITA_BOYU.buyuk : HARITA_BOYU[boy]);
