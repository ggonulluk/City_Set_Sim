import { FIRTINA_METIN } from './firtina';

/**
 * Gerçek durak talebi (SORULAR 233): durakta bekleyen sayısı yakın evlerden, iş yerlerinden ve saatten gelir.
 * Sahnede en çok `figur` kişi durur, kart gerçek sayıyı yazar. Trafik payını değiştirmez.
 * `acik: false` kapatır: kart yok, dokununca eski balon, durakta sabit 4-6 kişi.
 */
export const DURAK_TALEP = {
  acik: true,
  /** Bir durakta en çok görünen kişi. */
  figur: 8,
  /** Araca sığan kişi (0 otobüs, 1 tren, 2 tramvay, 3 metro, 4 vapur). */
  sigan: [40, 200, 80, 200, 120] as readonly number[],
  /** Bekleyen, bir araca sığanın bu kadarını geçince durak kalabalık. */
  kalabalik: 0.5,
  /** Araç gelmezse bekleyenler ortalama bu kadar saniyede vazgeçer. */
  sabir: 240,
  /** Hizmet binasının iş yeri ağırlığı (dükkân ve fabrikada çalışan sayısı). */
  hizmet: 10,
  /** Akış bu kadar tikte bir yeniden hesaplanır (yarım oyun saati). */
  yenile: 75,
};

export type DurakHal = 'yolcuYok' | 'gece' | 'sakin' | 'kalabalik' | 'firtina';

/** Durak kartında okunan cümleler. */
export const DURAK_KART_METIN: Record<DurakHal, string> = {
  yolcuYok: 'Bu durağa henüz yolcu gelmiyor. Yanında evler, hattın öbür durağında dükkânlar olsun.',
  gece: 'Otobüsler gece dinleniyor. Sabah yine gelecek.',
  sakin: 'Bu durakta her şey yolunda. Bekleyenler araca sığıyor.',
  kalabalik: 'Bu durakta çok kişi bekliyor. Araç gelince sıra kısalacak.',
  firtina: FIRTINA_METIN.vapur.bekliyor,
};

/** Yalnızca ekranda. */
export const DURAK_KART = {
  bekleyen: 'Şimdi bekleyen',
  binen: 'Bugün binen',
  evler: 'Yolcu gelen evler',
  kisi: (n: number) => `${n.toLocaleString('tr-TR')} kişi`,
  yuz: { yolcuYok: '🏠', gece: '🌙', sakin: '🙂', kalabalik: '😣', firtina: '⛈️' } as Record<DurakHal, string>,
};
