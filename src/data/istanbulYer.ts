import { ISTANBUL_VERI } from './istanbul';
import { SEHIR_VERI, type GercekVeri } from './sehirler';

/** Haritanın gerçek yükseklik verisi (yoksa null). */
export const gercekVeri = (map: string): GercekVeri | null => (map === 'istanbul' ? ISTANBUL_VERI : SEHIR_VERI[map] ?? null);

/** Gerçek haritada coğrafi nokta → kare koordinatı (kesirli; x doğuya, z güneye). */
export function sehirKare(map: string, lon: number, lat: number, size: number): [number, number] {
  const [b, d, g, k] = (gercekVeri(map) ?? ISTANBUL_VERI).alan;
  return [(lon - b) / (d - b) * size, (k - lat) / (k - g) * size];
}

/**
 * İstanbul haritasında coğrafi nokta → kare koordinatı (kesirli; x doğuya, z güneye).
 * Harita alanı `ISTANBUL_VERI.alan`dan: alan değişince yerler kendiliğinden kayar.
 */
export function istanbulKare(lon: number, lat: number, size: number): [number, number] {
  return sehirKare('istanbul', lon, lat, size);
}

/** Tanınır yerler (test ve ikonik yapılar için): [boylam, enlem]. */
export const ISTANBUL_YER = {
  ayasofya: [28.9802, 41.0086],
  sultanahmet: [28.9768, 41.0054],
  suleymaniye: [28.9640, 41.0162],
  galata: [28.9741, 41.0256],
  kizkulesi: [29.0041, 41.0211],
  topkapi: [28.9834, 41.0115],
  dolmabahce: [29.0005, 41.0392],
  beylerbeyi: [29.0398, 41.0424],
  haydarpasa: [29.0187, 40.9962],
  bogazKuzey: [29.11, 41.20],
  karadeniz: [29.20, 41.25],
  marmara: [28.90, 40.92],
  avrupa: [28.90, 41.12],
  asya: [29.15, 41.05],
  halic: [28.955, 41.03],
  kucukcekmece: [28.77, 41.00],
} as const;

/** İzmir'de tanınır yerler (harita testleri): [boylam, enlem]. */
export const IZMIR_YER = {
  // İkonik yapıların gerçek yerleri. Saat Kulesi: Wikidata; Kadifekale: Wikipedia; Asansör: Karataş, yaklaşık (kaynakta koordinat yok)
  saatKulesi: [27.1287, 38.4189],
  asansor: [27.117, 38.4095],
  kadifekale: [27.1458, 38.4139],
  konak: [27.1287, 38.4189],
  karsiyaka: [27.115, 38.46],
  bornova: [27.215, 38.462],
  balcova: [27.05, 38.388],
  korfez: [27.08, 38.425],
  disKorfez: [26.85, 38.45],
  yamanlar: [27.20, 38.535],
  catalkaya: [26.99, 38.34],
} as const;

/** Ankara'da tanınır yerler (harita testleri): [boylam, enlem]. */
export const ANKARA_YER = {
  anitkabir: [32.8370, 39.9252],
  kale: [32.8650, 39.9417],
  meclis: [32.8540, 39.9420],
  kizilay: [32.854, 39.921],
  ulus: [32.854, 39.942],
  akkopru: [32.835, 39.95],
  mogan: [32.793, 39.775],
  eymir: [32.824, 39.826],
  elmadag: [32.985, 39.80],
} as const;
