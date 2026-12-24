/**
 * Yürünen okul (docs/plan-bolge-etki.md 2. bölüm, 2. adım): Okul mahallesi diye planlanan bölgede okul ve
 * ona yürüme mesafesinde yeterince ev varsa o okulun çocukları servise binmez, yürür. Fabrika varsa olmaz; ceza yok.
 */
export const OKUL_YOLU = {
  /** Bölgede okula yürünebilen en az ev. */
  enAz: 8,
  /** Yürünen okul varken okul saatinde yola çıkan yayaların çocuk payı (yoksa GEZI.okul). */
  yaya: 0.55,
};

/** Okunan cümleler (sayı yok). */
export const OKUL_YOLU_METIN = {
  oldu: 'Yaşasın, çocuklar artık okula yürüyor! Evler okula yakın olunca servise gerek kalmaz.',
  soz: 'Burada çocuklar okula yürüyor. Okul yakın olunca servise gerek kalmaz.',
  fabrikaSoz: 'Okul mahallesinde fabrika var. Çocuklar rahat yürüsün diye fabrikaları başka yere taşı.',
  okulSoz: 'Bu mahallenin okulu yok. Buraya bir okul ya da lise kur, yola bağlı olsun.',
  evSoz: 'Çocuklar yürüyebilsin diye okulun yakınına daha çok ev boya.',
};

/** Yalnızca ekranda: Bölgelerim kartının satırları. */
export const OKUL_YOLU_KART = {
  okulVar: '✅ Okul var',
  okulYok: '🏫 Okul ya da lise yok (yola bağlı olmalı)',
  sayi: (n: number) => `${n >= OKUL_YOLU.enAz ? '✅' : '🏠'} Okula yürünen ev ${n}/${OKUL_YOLU.enAz}`,
  fabrika: '🏭 Bölgede fabrika var, başka yere taşı',
  oldu: '✅ Yürünen okul',
  etki: '🎒 Çocuklar yürüyor, servise gerek yok',
};
