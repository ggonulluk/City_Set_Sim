import type { HizmetId } from './hizmetler';

/**
 * Çarşı (Not 193 devamı, docs/plan-bolge-etki.md 2. bölüm): Merkez diye planlanan, içinde yeterince yola bağlı
 * dükkân ve bir buluşma yeri olan, fabrikasız bölge. Koşul tutmazsa ceza yok.
 */
export const CARSI = {
  /** Yola bağlı en az dükkân. */
  enAz: 6,
  /** Dükkânların iş yeri vergisine ek (bütçeli oyun). Yalnızca bir çarşı kazandırır: işi en çok olan. */
  gelir: 0.25,
  /** Biri yeter, yola bağlı olmalı. */
  bulusma: ['pazar', 'belediye', 'banka', 'avm', 'otel'] as readonly HizmetId[],
};

/** Okunan cümleler (sayı yok). */
export const CARSI_METIN = {
  oldu: 'Merkez bölgen çarşı oldu! Yan yana dükkânlar birbirine müşteri getirir.',
  kazanc: 'Buradaki dükkânlar daha çok kazandırıyor.',
  soz: 'Burası çarşı. Yan yana dükkânlar birbirine müşteri getirir.',
  fabrikaSoz: 'Merkezde fabrika var. Çarşı olması için fabrikaları başka yere taşı.',
  dukkanSoz: 'Çarşı olması için buraya daha çok dükkân boya, hepsi yola bağlı olsun.',
  bulusmaSoz: 'Çarşının bir buluşma yeri olsun. Buraya semt pazarı, belediye, banka, alışveriş merkezi ya da otel kur.',
};

/** Yalnızca ekranda: Bölgelerim kartının satırları. */
export const CARSI_KART = {
  sayi: (n: number) => `${n >= CARSI.enAz ? '✅' : '🏪'} Yola bağlı dükkân ${n}/${CARSI.enAz}`,
  bulusmaVar: '✅ Buluşma yeri var',
  bulusmaYok: '🧺 Buluşma yeri yok: pazar, belediye, banka, AVM ya da otel',
  fabrika: '🏭 Bölgede fabrika var, başka yere taşı',
  oldu: '✅ Çarşı',
  kazanc: (y: number) => `🪙 Dükkân geliri %${y} fazla`,
  ikinci: '🪙 Ek kazancı daha büyük olan çarşın getiriyor',
};
