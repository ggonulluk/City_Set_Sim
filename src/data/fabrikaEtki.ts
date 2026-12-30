/**
 * Fabrikanın evlere etkisi (SORULAR 307): yakındaki evler gürültüyü duyar, biraz uzaktakilere dumanı gelir.
 * Aradaki ağaç havayı temizler (gürültüyü kesmez). Kapatmak için: acik = false, eski refah aynen döner.
 */
export const FABRIKA_ETKI = {
  acik: true,
  /** Bu kadar kare içindeki ev payı × kat = eksi puan, en çok enCok. */
  gurultu: { yaricap: 2, kat: 6, enCok: 3 },
  hava: { yaricap: 4, kat: 4, enCok: 3 },
};

/** Refah kartındaki satırlar; öğütler okunur. */
export const FABRIKA_ETKI_METIN = {
  gurultu: { ad: 'Fabrika gürültüsü', ikon: '🏭', ogut: 'Fabrikalar evlere çok yakın, gürültüsü duyuluyor. Aralarını aç' },
  hava: { ad: 'Kirli hava', ikon: '🌫️', ogut: 'Fabrikaların dumanı evlere geliyor. Araya ağaç dik ya da fabrikaları uzaklaştır' },
};
