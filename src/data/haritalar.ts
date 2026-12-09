/**
 * Harita türleri. Arazi üreticisi bu ayarlarla farklı coğrafyalar çıkarır.
 * Sayılar oyun dengesi içindir: değiştirince tests/terrain.test.ts oynanabilirliği denetler.
 */
/** 'ozel': çocuğun harita atölyesinde çizdiği harita (tohumdan üretilmez, kayıtta tam saklanır). */
export type MapType = 'vadi' | 'ova' | 'ada' | 'dag' | 'ozel';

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
}

export const HARITALAR: Record<MapType, MapSettings> = {
  vadi: { ad: 'Nehir vadisi', ikon: '🏞️', aciklama: 'Dağ, göl ve nehir. Dengeli bir başlangıç.', dagYaricap: 0.42, dagYukseklik: 1, gol: 1, ada: false, orman: 0.18 },
  ova: { ad: 'Geniş ova', ikon: '🌾', aciklama: 'Düz ve geniş. Kurmaya en çok yer burada.', dagYaricap: 0.3, dagYukseklik: 0.35, gol: 0.7, ada: false, orman: 0.3 },
  ada: { ad: 'Ada', ikon: '🏝️', aciklama: 'Her yer deniz. Yerini iyi kullan!', dagYaricap: 0.3, dagYukseklik: 0.7, gol: 0.4, ada: true, orman: 0.15 },
  dag: { ad: 'Dağ köyü', ikon: '⛰️', aciklama: 'Yüksek dağlar ve ormanlar. Yollar zorlu.', dagYaricap: 0.6, dagYukseklik: 1.25, gol: 0.8, ada: false, orman: 0.05 },
  ozel: { ad: 'Kendi haritam', ikon: '✏️', aciklama: 'Dağları, gölleri, ormanları sen çiz!', dagYaricap: 0, dagYukseklik: 0, gol: 0, ada: false, orman: 1 },
};

/** Yeni şehir kartlarında gösterilen, tohumdan üretilen harita türleri. */
export const HARITA_TURLERI: MapType[] = (Object.keys(HARITALAR) as MapType[]).filter((t) => t !== 'ozel');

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
