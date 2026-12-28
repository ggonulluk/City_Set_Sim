import type { HizmetId } from './hizmetler';

/**
 * Ramazan mahyaları (SORULAR 251, 3. adım). `acik: false` hepsini (ışık, haber) kapatır.
 * Yalnızca görüntü ve haber: hiçbir kuralı değiştirmez, kayda yazılmaz.
 */
export const MAHYA = {
  acik: true,
  /** Yanma ve sönme saati (gece boyu), yumuşak geçiş (oyun saati). */
  yak: 19.5, son: 5, gecis: 0.25,
  /** Bu kadar ışıklı saat kalınca ELVEDA yazar. */
  elveda: 2,
  /** Latin harfli yazıların ilk Ramazanı: harf devrimi Kasım 1928, sonraki Ramazan Şubat 1929. Öncesinde resim. */
  harfYil: 1929,
  /** Ramazan başı: bu gün + k × ay yılı (gerçek takvimle en çok 1 gün fark). */
  basi: [2025, 2, 1] as [yil: number, ay0: number, gun: number], ayYili: 354.36707, gun: 29.53,
  /** Lamba yarıçapı, ip lambalarının oranı, en büyük lamba aralığı (yazı, resim), ipin sarkması (kare). */
  lamba: 0.0135, ip: 0.6, aralik: 0.036, resimAralik: 0.048, sark: 0.05,
  renk: { gunumuz: '#ffe2a0', eski: '#ffb861' },
};

/** İp iki minareye bağlanır (model uzayı: yarı aralık x, derinlik z, yükseklik y); harfler ipten aşağı sarkar. */
export const MAHYA_CAMI: Partial<Record<HizmetId, { x: number; z: number; y: number }>> = {
  sultanahmet: { x: 0.72, z: 0.88, y: 1.44 },
  suleymaniye: { x: 0.62, z: 0.26, y: 1.74 },
  ayasofya: { x: 0.8, z: 0.78, y: 1.7 },
};

/** Yazılar yalnızca ışıkla görünür (okunmaz); sonuncusu Ramazan’ın son gecesinde. */
export const MAHYA_YAZI = ['SEVGİ', 'BARIŞ', 'PAYLAŞ', 'ELVEDA'];

/** Lamba harfleri: 5 sütun; ilk iki satır İ’nin noktası, son iki satır Ş’nin çengeli. */
export const MAHYA_HARF: Record<string, string[]> = {
  A: ['', '', '.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['', '', '####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  D: ['', '', '####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['', '', '#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  G: ['', '', '.####', '#....', '#....', '#.###', '#...#', '#...#', '.####'],
  I: ['', '', '.#.', '.#.', '.#.', '.#.', '.#.', '.#.', '.#.'],
  İ: ['.#.', '', '.#.', '.#.', '.#.', '.#.', '.#.', '.#.', '.#.'],
  L: ['', '', '#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  P: ['', '', '####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  R: ['', '', '####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['', '', '.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  Ş: ['', '', '.####', '#....', '#....', '.###.', '....#', '....#', '####.', '..#..', '.##..'],
  V: ['', '', '#...#', '#...#', '#...#', '#...#', '.#.#.', '.#.#.', '..#..'],
  Y: ['', '', '#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
};

/** Harf devriminden önce: hilal, yelkenli, lale. */
export const MAHYA_RESIM: string[][] = [
  ['...####..', '..##.....', '.##......', '##.......', '##.......', '##.......', '.##.....#', '..##..##.', '...####..'],
  ['.....#.....', '....##.....', '...#.#.....', '..#..#.....', '.#...#.....', '######.....', '.....#.....', '###########', '.#.......#.', '..#######..'],
  ['#..#..#', '##.#.##', '#.#.#.#', '#.....#', '.#...#.', '..###..', '...#...', '#..#..#', '.#.#.#.', '..###..'],
];

export const MAHYA_METIN = {
  ikon: '🌙',
  haber: '🌙 Ramazan geldi. Caminin minareleri arasında ışıklar yanıyor. Bu ışıklı süslere mahya denir.',
  gunluk: 'Ramazan mahyaları yandı',
};
