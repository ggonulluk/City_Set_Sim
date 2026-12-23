/**
 * Organize sanayi (SORULAR 176): Sanayi diye planlanan, içinde yeterince yola bağlı fabrika olan bölge.
 * Plan dışındaki fabrikalar eskisi gibi çalışır, ceza yok.
 */
export const ORGANIZE = {
  /** Bölgenin organize sayılması için en az yola bağlı fabrika. */
  enAz: 5,
  /** İçindeki fabrikaların iş yeri vergisine ek (bütçeli oyun). */
  gelir: 0.2,
  /** İşçilerin bu kadarı otomobil yerine servisle gidip gelir. */
  servis: 0.6,
  /** Bir servis bu kadar otomobil yolculuğunun yerine geçer. */
  yolcu: 5,
  /** Bütün yolculukların yaklaşık bu kadarı işe gidiş dönüş (araç tavanı hesabı). */
  isPayi: 0.7,
};

/** Okunan cümleler (sayı yok). */
export const ORGANIZE_METIN = {
  oldu: 'Sanayi bölgen organize sanayi oldu! İşçiler servisle geliyor, yollarda otomobil azalıyor.',
  kazanc: 'Buradaki fabrikalar daha çok kazandırıyor.',
  soz: 'Burası organize sanayi. İşçiler servisle geliyor.',
  evliSoz: 'Sanayi bölgende evler çok. Fabrikaları evlerden ayrı bir yere topla.',
  eksikSoz: 'Organize sanayi olması için buraya daha çok fabrika boya, hepsi yola bağlı olsun.',
};

/** Yalnızca ekranda: Bölgelerim kartının satırı. */
export const ORGANIZE_KART = {
  sayi: (n: number) => `🏭 Yola bağlı fabrika ${n}/${ORGANIZE.enAz}`,
  evli: '🏠 Bölgede ev çok, fabrikalar ayrı olsun',
  oldu: '✅ Organize sanayi',
  servis: '🚐 İşçiler servisle geliyor',
  kazanc: (y: number) => `🪙 Fabrika geliri %${y} fazla`,
};
