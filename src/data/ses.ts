/** Ses kanalları: oyuncu her birinin düzeyini ayrı ayarlar ya da kapatır. */
export type Kanal = 'arayuz' | 'olay' | 'sehir' | 'muzik';
export const KANALLAR: Kanal[] = ['muzik', 'sehir', 'olay', 'arayuz'];

export const KANAL_BILGI: Record<Kanal, { ikon: string; ad: string; aciklama: string }> = {
  muzik: { ikon: '🎵', ad: 'Müzik', aciklama: 'Gündüz neşeli, gece sakin' },
  sehir: { ikon: '🐦', ad: 'Şehir sesleri', aciklama: 'Kuşlar, cırcır böcekleri, trafik uğultusu' },
  olay: { ikon: '🚒', ad: 'Olaylar ve görevler', aciklama: 'Siren, uyarı, görev ve kutlama' },
  arayuz: { ikon: '🖱️', ad: 'Düğmeler ve kurma', aciklama: 'Tıklama, yol, bina, yıkım' },
};

export interface SesAyar {
  /** Ana ses 0..1. */
  ana: number;
  /** Tümü açık mı (hızlı sessize alma). */
  acik: boolean;
  kanal: Record<Kanal, { ses: number; acik: boolean }>;
}

export const VARSAYILAN_SES: SesAyar = {
  ana: 0.8,
  acik: true,
  kanal: {
    muzik: { ses: 0.35, acik: true },
    sehir: { ses: 0.5, acik: true },
    olay: { ses: 0.7, acik: true },
    arayuz: { ses: 0.6, acik: true },
  },
};

export const SES_METIN = {
  baslik: '🔊 Sesler',
  ana: 'Ana ses',
  kapat: '🔇 Tümünü kapat',
  ac: '🔊 Sesleri aç',
  dugme: 'Sesler',
};
