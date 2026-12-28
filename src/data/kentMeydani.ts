import type { HizmetId } from './hizmetler';

/**
 * Kent meydanı (SORULAR 252; takvim ve meydan planı, 4. adım). Yeni bina değildir: yan yana meydan taşı,
 * bir simge (çeşme, heykel, anıt, saat kulesi) ve yol bağlantısı birlikte kent meydanı sayılır.
 * `acik: false`: görev gelmez, haber ve tanıtım yok, 10 Kasım'da toplanan olmaz.
 */
export const KENT_MEYDANI = {
  acik: true,
  /** Taşların içinde en az bu kenarda dolu bir kare olmalı. */
  kenar: 3,
  /** Meydanın yanında ya da üstünde simge sayılan yapılar (süslerden yalnızca çeşme). */
  simge: ['heykel', 'anit', 'buyukAnit', 'saat'] as readonly HizmetId[],
  /** İstek görevinin geldiği en küçük nüfus. */
  nufus: 300,
  /** 10 Kasım'da meydanda sessizce duranlar: en çok kişi, toplanma ve dağılma saatleri (birer birer). */
  anma: { kisi: 24, gel: [8.4, 8.95], git: [9.35, 9.9] },
};

/** Okunur (sabit cümleler). */
export const KENT_MEYDANI_METIN = {
  haber: '⛲ Şehrinin artık bir kent meydanı var! Burası herkesin buluşma yeri.',
  tanitim: '⛲ Kent meydanı: İnsanlar burada buluşur, oturur, çocuklar koşar.',
  simge: 'Meydana bir çeşme, heykel, anıt ya da saat kulesi koy',
  yol: 'Meydanı bir yola ya da patikaya bağla',
};
