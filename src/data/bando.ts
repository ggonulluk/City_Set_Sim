/**
 * Belediye bandosu (SORULAR 252; takvim ve meydan planı, 5. adım). Bayramda kent meydanında kodla üretilen özgün
 * marşı çalar. Yalnızca görüntü ve ses: yaya sayısına, trafiğe ve kayda girmez.
 * `acik: false`: bando, izleyici, müzik ve haber yok; bayram eskisi gibi sürer.
 */
export const BANDO = {
  acik: true,
  /** Çaldığı saatler. */
  saat: [[10, 12], [14, 16]] as [number, number][],
  /** Bando meydana bu saatte gelir, bu saatte ayrılır (birer birer, `giris` saat sürer); arada yerinde dinlenir. */
  gel: 9.5, git: 16.5, giris: 0.4,
  /** En çok izleyici. Çalarken hepsi, arada `ara` payı durur. */
  izleyici: 24, ara: 0.35,
  /** Meydanın ortasından bu kadar kare uzağa dek tam, `uzak`tan sonra hiç duyulmaz. */
  yakin: 4, uzak: 16,
  /** Seslendirme sürerken müziğin payı. */
  kisik: 0.3,
};

export type Calgi = 'sef' | 'trampet' | 'davul' | 'boru' | 'zil';
/** Diziliş: [çalgı, öne, yana] (kare). Önde şef, sonra trampetler, davullar, en arkada borular. */
export const BANDO_DIZI: [Calgi, number, number][] = [
  ['sef', 0.42, 0],
  ['trampet', 0.17, -0.2], ['trampet', 0.17, 0], ['trampet', 0.17, 0.2],
  ['davul', -0.03, -0.22], ['zil', -0.03, 0], ['davul', -0.03, 0.22],
  ['boru', -0.23, -0.2], ['boru', -0.23, 0], ['boru', -0.23, 0.2],
];

/** Okunur (sabit cümleler). */
export const BANDO_METIN = {
  ikon: '🎺',
  haber: '🎺 Belediye bandosu kent meydanında çalıyor! Yaklaş, marşı dinle.',
  tanitim: '🎺 Belediye bandosu: Trampetler, davullar, borular ve ziller birlikte çalıyor.',
  gunluk: 'Bando kent meydanında çaldı',
};

/**
 * Özgün marş (bu oyun için yazıldı; bilinen bir marş değildir). 2/4, Do majör; bir dizi öğesi yarım vuruş (sekizlik).
 * MIDI nota; 0: önceki nota uzar, -1: sus. Her satır iki ölçü.
 */
export const MARS = {
  /** Bir sekizliğin süresi (sn): dakikada 112 vuruş. */
  adim: 60 / 112 / 2,
  ezgi: [
    72, 0, 76, 79, 81, 0, 79, 0,
    77, 76, 74, 77, 76, 0, 67, 0,
    72, 0, 76, 79, 81, 0, 83, 84,
    79, 77, 74, 71, 72, 0, 0, -1,
    81, 0, 81, 83, 84, 0, 81, 0,
    79, 0, 76, 79, 74, 0, 0, -1,
    77, 0, 77, 81, 79, 0, 76, 0,
    74, 76, 77, 71, 72, 0, 72, -1,
  ],
  /** Ölçü başına akor kökü (MIDI) ve türü (0 majör, 1 minör). */
  akor: [[48, 0], [53, 0], [55, 0], [48, 0], [48, 0], [53, 0], [55, 0], [48, 0], [57, 1], [57, 1], [48, 0], [55, 0], [53, 0], [48, 0], [55, 0], [48, 0]] as [number, 0 | 1][],
  /** Ezgi bitince yalnızca davulların çaldığı ölçü. */
  davulOlcu: 2,
};
