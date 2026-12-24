/**
 * Koruluk (docs/plan-bolge-etki.md 2. bölüm, 4. adım): Doğa diye planlanan, ağacı bol ve park dışında binası olmayan
 * bölge. Orman havası (SU.orman.hava) biraz daha uzağa ulaşır, şehirliler yürüyüşe gelir. Para getirmez, ceza yok.
 */
export const KORULUK = {
  /** En az ağaçlı kare. */
  enAz: 25,
  /** Temiz hava bu kadar kare daha uzağa ulaşır; mutluluk eki aynı kalır, üst üste binmez. */
  menzil: 1,
  /** Gezi saatlerinde (GEZI.saat) yayaların bu payı koruluğa yürür ya da oradan döner. */
  yaya: 0.15,
  /** Yürüyüşe en çok bu kadar kare uzaktaki evden gelinir (şehir içi yürüyüşten uzun). */
  uzak: 16,
};

/** Okunan cümleler (sayı yok). */
export const KORULUK_METIN = {
  oldu: 'Doğa bölgen koruluk oldu! Temiz havası daha uzağa ulaşıyor.',
  soz: 'Burası koruluk. Temiz havası çevresindeki evlere iyi gelir.',
  yolSoz: 'Şehirliler yürüyüşe gelsin diye buraya evlerden bir patika çiz.',
  binaSoz: 'Doğa bölgesinde bina var. Koruluk olması için burada yalnızca ağaç ve park olsun.',
  agacSoz: 'Koruluk olması için buraya daha çok ağaç dik.',
};

/** Yalnızca ekranda: Bölgelerim kartının satırları. */
export const KORULUK_KART = {
  sayi: (n: number) => `${n >= KORULUK.enAz ? '✅' : '🌳'} Ağaçlı kare ${n}/${KORULUK.enAz}`,
  bina: (n: number) => `🏠 Park dışında ${n} bina var, başka yere taşı`,
  oldu: '✅ Koruluk',
  hava: '🍃 Temiz hava daha uzağa ulaşıyor',
  yuruyus: '🚶 Şehirliler yürüyüşe geliyor',
  yolYok: '🚶 Yürüyüş için evlerden buraya patika çiz',
};
