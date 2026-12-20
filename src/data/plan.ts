/**
 * Bölge planı (Not 112): çocuğun kendi planı. Haritada alan boyar, ad ve renk verir.
 * Oyunun kuralını değiştirmez; yalnızca ad, renk ve görünüm (plan: docs/plan-bolge.md).
 */

export type PlanHazirId = 'merkez' | 'okul' | 'sanayi' | 'eglence' | 'koy' | 'doga';

export const PLAN = {
  /** En çok kaç bölge (8 renk). */
  enCok: 8,
  /** Serbest adın en çok uzunluğu. */
  adUzunluk: 18,
  renkler: ['#4a90e2', '#f5a623', '#8c78c8', '#e65a8c', '#3fb27f', '#e0533d', '#56c2e6', '#b5894f'],
  /** Alanın saydamlığı ve kenar çizgisinin kalınlığı (kare payı). */
  saydam: 0.32,
  kenar: 0.12,
};

/** Hazır adlar: oyun ne için planlandığını bilir (3. adımda uyum ipucu). Adlar okunur. */
export const PLAN_HAZIR: { id: PlanHazirId; ikon: string; ad: string; renk: number }[] = [
  { id: 'merkez', ikon: '🏙️', ad: 'Merkez', renk: 1 },
  { id: 'okul', ikon: '🏫', ad: 'Okul mahallesi', renk: 0 },
  { id: 'sanayi', ikon: '🏭', ad: 'Sanayi', renk: 2 },
  { id: 'eglence', ikon: '🎡', ad: 'Eğlence', renk: 3 },
  { id: 'koy', ikon: '🌾', ad: 'Köy', renk: 4 },
  { id: 'doga', ikon: '🌳', ad: 'Doğa', renk: 6 },
];

export const PLAN_METIN = {
  yeniBaslik: '✏️ Yeni bölge: adını seç',
  yeni: 'Yeni bölge',
  silgi: 'Silgi',
  kendi: 'Kendi adım',
  kendiYer: 'Bölgenin adı',
  tamam: 'Tamam',
  vazgec: 'Vazgeç',
  renk: 'Renk',
  silgiIpucu: 'Plandan silmek istediğin yeri sürükle. Binalara dokunmaz',
  dolu: 'Bölge yerin doldu. Yeni bölge için önce birini sil.',
  /** Okunan hâller (sabit; çocuğun yazdığı ad okunmaz, kaydı olamaz). */
  oldu: 'Bölgen hazır! Büyütmek için yanına boya.',
};
