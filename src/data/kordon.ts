/**
 * Kordon (SORULAR 267, docs/plan-kordon.md): kıyı boyunca tek sürüklemeyle yürüyüş yolu.
 * `acik: false`: iki düğme de gizlenir; kurulmuş kordon şehirde kalır.
 */
export const KORDON = {
  acik: true,
  /** Parmak kıyıdan en çok bu kadar kare uzakta olabilir. */
  yakala: 3,
  /** Kıyıyı izleyen hat, iki ucun kuş uçuşu uzaklığının en çok bu katı + pay (kare) uzar. */
  dolanma: 4, dolanmaPay: 10,
  /** Hat boyunca kaç karede bir fener ve bank (Yeşil: ikisi, Sade: yalnızca fener). */
  ara: 4,
  /** Arka sırada kaç karede bir süs ağacı (ötekiler çiçek). */
  agac: 3,
  /** Görüntü: şeridin yarı eni, kenar taşının eni, yumuşatma adımı ve bir karenin orta noktasının en çok kayması. */
  yari: 0.66, kenar: 0.1, yumusat: 9, kayma: 0.4,
  /** Su yüzeyinden en az yükseklik ve araziden pay. */
  sudan: 0.17, pay: 0.045,
  /**
   * 2. adım: insanlar kordonda ve kıyı taşında yürür (`acik: false`: eskisi gibi yürünmez).
   * gezi: gezi saatlerinde (GEZI.saat) yayaların bu payı su kenarına yürür ya da oradan döner; uzak: en çok bu kadar kareden gelinir;
   * tur: gelen kişi kordon boyunca bu kadar kez daha başka bir yere yürür (kıyı boş görünmesin, yola yeni geçiş eklenmesin).
   */
  yuru: { acik: true, gezi: 0.15, uzak: 16, tur: 5 },
};

/** Okunan cümleler (sayı yok). */
export const KORDON_METIN = {
  soz: 'İnsanlar burada suyun kenarında yürüyüşe çıkar.',
  evYok: 'Yakında ev olunca insanlar buraya yürüyüşe gelir.',
  yolYok: 'İnsanlar yürüyüşe gelsin diye yoldan buraya bir patika çiz.',
};

/** Kurma etiketi (yalnızca ekranda). */
export const KORDON_ETIKET = {
  olcu: (kare: number, fiyat: number | null) => `🌊 ${kare} kare${fiyat === null ? '' : ` · 🪙${fiyat.toLocaleString('tr-TR')}`}`,
  kiyida: '🌊 Suyun kenarında sürükle',
  kopuk: '🌊 Kıyı burada kesiliyor, daha kısa çiz',
};
