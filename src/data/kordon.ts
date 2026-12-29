/**
 * Kıyı görünümü (SORULAR 280): plajın suya giren kumu çizilmez, kenarı yumuşar; kıyı taşı suyun yanında düz bir rıhtım olur.
 * `acik: false`: eski görünüm (kareler arazinin eğimini izler). Yükseklik kordonla aynı (KORDON.sudan).
 */
export const KIYI_CIZIM = { acik: true };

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
  /**
   * 3. adım: sahil yolu (`acik: false`: düğme gizlenir, çizilmiş yol kalır). Çizilen yol sıradan bir caddedir.
   * agirlik: suya uzaklığa göre bir karenin bedeli (kıyıya yapışmaz, arada kordona yer kalır), uzak: daha içerisi;
   * donus: bir dönüşün, yan: var olan yolla yan yana gitmenin bedeli (10 = bir kare); kopru: en çok bu kadar su karesi köprüyle geçilir.
   */
  sahil: { acik: true, tur: 13, yol: 2, yakala: 5, agirlik: [9, 2.5, 1.2, 1, 1.3, 2.5], uzak: 6, donus: 40, yan: 20, kopru: 4, kopruPay: 30 },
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
  sahil: (kare: number, kopru: number, fiyat: number | null) => `🛣️ ${kare} kare${kopru ? ` · ${kopru} köprü` : ''}${fiyat === null ? '' : ` · 🪙${fiyat.toLocaleString('tr-TR')}`}`,
  sahilKiyida: '🛣️ Kıyıya yakın sürükle',
  sahilYer: '🛣️ Burada yola yer yok, daha kısa çiz',
};
