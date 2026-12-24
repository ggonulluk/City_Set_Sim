import type { HizmetId } from './hizmetler';

/** Binalarım çetelesi (SORULAR 195): parlatılan bina türü. Bölge binası `z1`..`z3`, gerisi hizmet. Kayda yazılmaz. */
export type CeteleTur = 'z1' | 'z2' | 'z3' | HizmetId;
export const CETELE_BOLGE = ['z1', 'z2', 'z3'] as const;

/** Yalnızca ekranda (okunan: yapının kendi adı, zaten kayıtlı). */
export const CETELE_METIN = {
  dugme: 'Binalarım',
  baslik: '🔎 Binalarım',
  ipucu: 'Birine dokun, şehirde parlasın',
  bos: 'Henüz bina yok',
  sondur: 'Söndür',
  /** Hiçbiri ekranda değilse en yakınına bu yükseklikten bakılır. */
  kamera: 26,
};
