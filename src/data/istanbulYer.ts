import { ISTANBUL_VERI } from './istanbul';

/**
 * İstanbul haritasında coğrafi nokta → kare koordinatı (kesirli; x doğuya, z güneye).
 * Harita alanı `ISTANBUL_VERI.alan`dan: alan değişince yerler kendiliğinden kayar.
 */
export function istanbulKare(lon: number, lat: number, size: number): [number, number] {
  const [b, d, g, k] = ISTANBUL_VERI.alan;
  return [(lon - b) / (d - b) * size, (k - lat) / (k - g) * size];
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
