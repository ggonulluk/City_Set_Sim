/**
 * Kargo yönetimi (Not 37, basit hali): her kargo deposunun kamyonet sayısını çocuk seçer (➖ ➕).
 * Dükkânlar ve büyük evler her gün paket ister; yakındaki depo kamyonet sayısı kadar dağıtır.
 * Yetmezse ya da depo uzaksa binanın üstünde 🚚 "paket bekliyor" simgesi çıkar.
 * Sim yardımında 3. seviye dükkân paket ister (zincir halkası); bütçeli oyunda kamyonetin bakımı, teslimatın geliri var.
 */
export const KARGO = {
  /** Depo bu kadar kare içindeki binalara dağıtır. */
  yaricap: 14,
  /** Bir kamyonetin günde dağıttığı paket. */
  kamyonetBasi: 30,
  /** Yeni depodaki kamyonet sayısı. */
  baslangic: 2,
  enAz: 1,
  enCok: 6,
  /** Günlük paket isteği: bölge → seviye 1..3. */
  istek: { konut: [0, 1, 2], ticaret: [2, 4, 8] } as const,
  /** Bütçeli oyun: kamyonet başına günlük bakım, teslim edilen paket başına gelir. */
  kamyonetBakim: 40,
  paketGelir: 2,
  /** Haritadaki kamyon sıklığı kamyonet sayısıyla artar (başlangıç sayısına göre). */
};

export const KARGO_METIN = {
  kamyonet: 'Kamyonet',
  azalt: 'Kamyonet azalt',
  artir: 'Kamyonet ekle',
  durum: (teslim: number, istek: number) => `Bugün ${teslim} / ${istek} paket dağıtılıyor`,
  yetiyor: 'Kamyonetler yetiyor 👍',
  yetmiyor: (n: number) => `${n} bina paket bekliyor 🚚 Kamyonet ekle`,
  uzak: (n: number) => `${n} bina depoya uzak: yakınına yeni kargo deposu kur`,
  bekliyor: 'Paket bekliyor',
  bakim: (n: number) => `Kamyonet bakımı: günde 🪙 ${n}`,
  /** Okunan hâl (Not 133): sayısız, kayda uygun cümleler. */
  sozBekleyen: 'Paket bekleyen binalar var. Kamyonet ekle.',
  sozUzak: 'Bazı binalar depoya uzak: yakınına yeni kargo deposu kur.',
};
