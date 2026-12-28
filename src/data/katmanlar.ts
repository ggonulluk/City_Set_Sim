/**
 * Bir karede üst üste duran şeyler (Not 25): Yık en üsttekini kaldırır.
 * Sıra yukarıdan aşağıya: önce süs ve bina, en son yol ve raylar.
 */
export type Katman = 'metroDurak' | 'teleferik' | 'iskele' | 'pist' | 'tunel' | 'ustgecit' | 'sus' | 'hizmet' | 'bina' | 'gise' | 'yayaUst' | 'otobusDurak' | 'lamba' | 'gecit' | 'bisiklet' | 'set' | 'zemin' | 'bolge' | 'agac' | 'tramvay' | 'yol' | 'patika' | 'tren' | 'metro';

export const KATMAN_SIRA: Katman[] = ['metroDurak', 'teleferik', 'iskele', 'pist', 'tunel', 'ustgecit', 'sus', 'hizmet', 'bina', 'gise', 'yayaUst', 'otobusDurak', 'lamba', 'gecit', 'bisiklet', 'set', 'zemin', 'bolge', 'agac', 'tramvay', 'yol', 'patika', 'tren', 'metro'];

/** Süs, hizmet ve zemin kendi adını taşır; buradakiler geri kalanlar. */
export const KATMAN_AD: Record<Katman, { ikon: string; ad: string }> = {
  metroDurak: { ikon: '🚇', ad: 'Metro istasyonu' },
  teleferik: { ikon: '🚡', ad: 'Teleferik' },
  iskele: { ikon: '⛴️', ad: 'Vapur iskelesi' },
  pist: { ikon: '⛷️', ad: 'Kayak pisti' },
  tunel: { ikon: '⛰️', ad: 'Tünel' },
  ustgecit: { ikon: '🌉', ad: 'Üst geçit' },
  bisiklet: { ikon: '🚲', ad: 'Bisiklet yolu' },
  sus: { ikon: '🌷', ad: 'Süs' },
  hizmet: { ikon: '🏛️', ad: 'Hizmet binası' },
  bina: { ikon: '🏠', ad: 'Bina' },
  gise: { ikon: '🎫', ad: 'Gişe' },
  yayaUst: { ikon: '🚶', ad: 'Yaya üst geçidi' },
  otobusDurak: { ikon: '🚏', ad: 'Otobüs durağı' },
  lamba: { ikon: '💡', ad: 'Yol lambası' },
  gecit: { ikon: '🚸', ad: 'Yaya geçidi' },
  set: { ikon: '🧱', ad: 'Kıyı seti' },
  zemin: { ikon: '🟫', ad: 'Zemin' },
  bolge: { ikon: '🟩', ad: 'Bölge' },
  agac: { ikon: '🌲', ad: 'Ağaç' },
  tramvay: { ikon: '🚋', ad: 'Tramvay rayı' },
  yol: { ikon: '🛣️', ad: 'Yol' },
  patika: { ikon: '🚶', ad: 'Patika' },
  tren: { ikon: '🚆', ad: 'Tren rayı' },
  metro: { ikon: '🚇', ad: 'Metro hattı' },
};

/** Bölgedeki bina adı (bölge türüne göre). */
export const BINA_AD: Record<1 | 2 | 3, { ikon: string; ad: string }> = {
  1: { ikon: '🏠', ad: 'Ev' },
  2: { ikon: '🏪', ad: 'Dükkân' },
  3: { ikon: '🏭', ad: 'Fabrika' },
};

/** Yık aracının iki biçimi: yalnızca en üstteki ya da karedeki her şey. */
export const YIK_MODLARI = [
  { ikon: '🎯', ad: 'Üstteki', ipucu: 'Yalnızca en üstteki şey kalkar (bank kalkar, patika kalır). Ağaçları da keser. Silinecek şey kırmızı parlar' },
  { ikon: '💥', ad: 'Hepsi', ipucu: 'Seçilen karelerdeki her şey kalkar' },
] as const;
