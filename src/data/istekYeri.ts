/**
 * "Ne istiyorlar?" kartında 📍 Nereye? (SORULAR 277, 2. adım). İstek bütün şehir içindir (insan şehre taşınır);
 * bu düğme o bölge için uygun yerleri gösterir. Hiçbir kuralı değiştirmez, yalnızca öğüt.
 */
export type IstekBolge = 'r' | 'c' | 'i';
/** dolacak: boyanmış boş yer var; iyi / olur: boş yer var; yok: yol kenarında boş yer yok. */
export type IstekDurumu = 'dolacak' | 'iyi' | 'olur' | 'yok';

export const ISTEK_YERI = {
  /** false: düğme çıkmaz. */
  acik: true,
  /** En çok kaç ayrı yer parlar (düğmeye yeniden basınca sıradakine gidilir). */
  yer: 3,
  /** Bir yerin yarıçapı (kare) ve en az (yan yana) kare sayısı. */
  yaricap: 3,
  enAz: 4,
  /** Yakınlık (kare): ev ile iş, dükkân ile ev, fabrika gürültüsü. */
  is: 8,
  musteri: 4,
  gurultu: 2,
  /** Ağaçlı karenin puanı bununla çarpılır. */
  agac: 0.2,
  /** Parlama süresi (sn); bölge aracı eldeyken sönmez. */
  sure: 14,
};

/** Yalnızca ekranda. */
export const ISTEK_YERI_KART = { dugme: '📍 Nereye?' };

/** Okunur. */
export const ISTEK_YERI_METIN: Record<IstekBolge, Record<Exclude<IstekDurumu, 'yok'>, string>> & { yok: string } = {
  r: {
    dolacak: 'Parlayan yerler ev için ayrılmış ve boş. Yeni evler buraya gelecek',
    iyi: 'Parlayan yerler ev için güzel. İş yakın, okul ya da sağlık yakın, fabrika uzak',
    olur: 'Parlayan yerlere ev olur. Ama yakınında eksikler var, sonra iş, okul ve sağlık da getir',
  },
  c: {
    dolacak: 'Parlayan yerler dükkân için ayrılmış ve boş. Yeni dükkânlar buraya gelecek',
    iyi: 'Parlayan yerler dükkân için güzel. Evler yakın, müşteri yürüyerek gelir',
    olur: 'Parlayan yerlere dükkân olur. Ama evler uzak, müşteri arabayla gelir',
  },
  i: {
    dolacak: 'Parlayan yerler fabrika için ayrılmış ve boş. Yeni fabrikalar buraya gelecek',
    iyi: 'Parlayan yerler fabrika için güzel. Evlerden uzak, gürültüsü kimseyi rahatsız etmez',
    olur: 'Parlayan yerlere fabrika olur. Ama evlere yakın, gürültüsü duyulur',
  },
  yok: 'Yol kenarında boş yer kalmadı. Önce yeni bir yol çiz, sonra yanını boya',
};
