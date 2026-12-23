/**
 * Oyun saati. Bir oyun günü gerçek zamanda GUN.saniye sürer.
 * Saat tikten hesaplanır: ayrıca kaydedilmesi gerekmez.
 */
/**
 * Takvim (Not 54): her çağ kendi başlangıç yılından akar; bir yıl YIL.gun oyun günü (4 gün = 24 dk,
 * ileride mevsimler bir gün sürer). Yıl bir sonraki çağın başlangıcını geçmez; çağ atlayınca yıl o çağdan başlar.
 */
/** Şehir adının en çok uzunluğu. */
export const SEHIR_ADI_UZUNLUK = 18;

/**
 * Takvim (Not 70): bir oyun günü bir ay, yıl 12 gün. Şehir Mart'ta (ilkbahar) başlar; mevsim 3 ay sürer.
 * Önceden yıl 4 gündü ve her mevsim 1 gün sürüyordu: bir gün kar, ertesi gün bahar.
 */
export const YIL = {
  gun: 12,
  baslangic: { '1900': 1900, '1950': 1950, gunumuz: 2025, gelecek: 2080 } as Record<string, number>,
};

/** Aylar, şehrin başladığı aydan sırayla (Not 70). Takvim yılı Ocak'ta artar. */
export const AYLAR = ['Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık', 'Ocak', 'Şubat'] as const;
/** Yaz tatili (AYLAR sırası): okul kapalı; servis, okula yürüyen çocuk ve bahçe sesi yok. */
export const OKUL_TATIL: readonly number[] = [4, 5];
/** Ocak, AYLAR içinde kaçıncı (takvim yılının başı). */
export const OCAK = 10;

/** Mevsimler (Not 54): her biri 3 ay (AYLAR sırasıyla: Mart-Mayıs ilkbahar ...). */
export const MEVSIM = [
  { ad: 'İlkbahar', ikon: '🌸' }, { ad: 'Yaz', ikon: '🌞' }, { ad: 'Sonbahar', ikon: '🍂' }, { ad: 'Kış', ikon: '❄️' },
] as const;

export const GUN = {
  /** Bir oyun günü kaç gerçek saniye (6 dk: bir oyun saati 15 sn). */
  saniye: 360,
  /** Yeni şehir sabah bu saatte başlar. */
  baslangicSaat: 7,
};

/**
 * Saate göre hareketlilik çarpanı (0-23). Sabah ve akşam işe gidiş-dönüşte zirve, gece sakin.
 * Ortalama ~0.85: gün boyu toplam trafik eskisine yakın, ama zirvelerde sıkışma görünür.
 */
export const ETKINLIK = [
  0.1, 0.08, 0.06, 0.06, 0.1, 0.25, // 00-05
  0.6, 1.6, 2.0, 1.1, 0.7, 0.7, // 06-11
  1.0, 0.9, 0.7, 0.8, 1.1, 1.9, // 12-17
  1.8, 1.1, 0.8, 0.5, 0.3, 0.15, // 18-23
];

/** Gün içi dilimler: yolculuğun amacını belirler. */
export function dilim(hour: number): 'sabah' | 'oglen' | 'aksam' | 'gece' {
  if (hour >= 5 && hour < 11) return 'sabah';
  if (hour >= 11 && hour < 15.5) return 'oglen';
  if (hour >= 15.5 && hour < 21) return 'aksam';
  return 'gece';
}

/** Saatler arası yumuşak geçişli hareketlilik. */
export function etkinlik(hour: number): number {
  const h0 = Math.floor(hour) % 24, f = hour - Math.floor(hour);
  return ETKINLIK[h0] * (1 - f) + ETKINLIK[(h0 + 1) % 24] * f;
}
