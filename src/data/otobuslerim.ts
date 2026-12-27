/**
 * 🚌 Otobüslerim (SORULAR 233, `docs/plan-toplu-tasima-2.md`): şehrin otobüs sayısını oyuncu seçebilir.
 * Varsayılan "Kendiliğinden": sayı, pay ve bütçe eskisi gibi. `acik: false` kapatır: düğme yok, seçilmiş sayı işlemez.
 */
export const OTOBUSLERIM = {
  acik: true,
  enAz: 1,
  /** Yalnızca "Ben yöneteyim"de, bütçeli oyunda: otobüs başına günlük gider; her belediyenin ilk otobüsleri bedava. */
  gider: 40,
  bedava: 2,
  /** Bir otobüsün bir turda taşıdığı kişi (inip binenlerle koltuk sayısından çok; altı şehirde ölçüldü). */
  turKisi: 70,
  /** Karşılanan istek eğrisinin keskinliği: yolcular kümelenince otobüs tam dolmadan da yetişemez. */
  keskin: 4,
  /** Karşılanan pay bunu geçince otobüsler yetiyor. */
  yeter: 0.95,
  /** Pay bu kadar tikte bir yenilenir (yarım oyun saati). */
  yenile: 75,
};

export type OtobusHal = 'yok' | 'kendi' | 'az' | 'sinir' | 'kalabalik' | 'yeter' | 'fazla';

/** Okunan cümleler. */
export const OTOBUSLERIM_METIN = {
  hal: {
    yok: 'Otobüs hattı henüz yok. Bir belediye kur ve iki durağı yolla birbirine bağla.',
    kendi: 'Otobüsleri belediye ayarlıyor. İstersen sen de yönetebilirsin.',
    az: 'Otobüs az geliyor. Bir otobüs daha ekle, daha çok kişi binsin.',
    sinir: 'Belediyenin bütün otobüsleri yolda. Daha çok otobüs için bir belediye daha kur.',
    kalabalik: 'Otobüsler yetiyor ama bir durakta çok kişi bekliyor. Bir otobüs daha sırayı kısaltır.',
    yeter: 'Otobüsler yolculara yetiyor.',
    fazla: 'Otobüs yolculardan çok. Birini azaltabilirsin.',
  } as Record<OtobusHal, string>,
  /** Durak kartı: kalabalık ve otobüs eklenebiliyor. */
  durak: 'Bu durakta çok kişi bekliyor. Otobüslerim düğmesine dokun ve bir otobüs daha ekle.',
};

/** Yalnızca ekranda. */
export const OTOBUSLERIM_KART = {
  baslik: 'Otobüslerim',
  kendi: '✨ Kendiliğinden',
  ben: '✋ Ben yöneteyim',
  sayi: 'Çalışan otobüs',
  ekle: 'Otobüs ekle',
  azalt: 'Otobüs azalt',
  sinir: (belediye: number, enCok: number, oneri: number) => `${belediye} belediye en çok ${enCok} otobüs çalıştırır · Önerilen ${oneri}`,
  karsilanan: 'Yolcu isteği karşılandı',
  araba: 'Günde yola çıkmayan araba',
  gider: 'Günlük gider',
  enKalabalik: 'En kalabalık durak',
  goster: '📍 Göster',
  yuz: { yok: '🚏', kendi: '✨', az: '😣', sinir: '😣', kalabalik: '😐', yeter: '🙂', fazla: '🚌' } as Record<OtobusHal, string>,
};
