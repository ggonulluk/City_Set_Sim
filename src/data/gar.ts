import type { HizmetId } from './hizmetler';

/**
 * Gar (SORULAR 236, 239): tren istasyonunun yanındaki gar binası istasyonun yolcu alanını büyütür.
 * `acik: false` kapatır: tren garı kurulamaz, istasyonlar eskisi gibi çalışır, Haydarpaşa yalnızca turistik yapı olur.
 */
export const GAR = {
  acik: true,
  /** Garlı istasyonun yolcu topladığı uzaklık (kare; garsız istasyonda `RAYLAR[1].yakin` = 4). */
  yakin: 7,
  /** Garlı peronda en az bu kadar yer (garsız istasyonda `RAY.bekleyen[1]` = 6). */
  bekleyen: 12,
};

/** Gar binaları: `sirt` arkası raya döner (ray uzun kenar boyunca), `on` ray önüne dik gelir. */
export const GAR_TUR: Partial<Record<HizmetId, 'sirt' | 'on'>> = { trenGari: 'sirt', haydarpasa: 'on' };

/** Gara dokununca söylenir (sayısız: kayda uygun). */
export const GAR_METIN = {
  calisiyor: 'Trenler bu garda duruyor. Uzaktaki evlerden bile yolcu geliyor.',
  yolsuz: 'Gara yol ya da patika bağla ki yolcular gelebilsin.',
  raysiz: 'Buraya henüz tren gelmiyor. Rayı garın önüne kadar uzat, istasyon kendiliğinden açılır.',
  donmez: 'Garın arkası raya bakmalı. Yolcular trene oradan biner.',
  tekDurak: 'Gar hazır ama tren tek başına duramaz. Rayın öbür ucuna bir istasyon kur ya da rayı haritanın kenarına uzat.',
};
