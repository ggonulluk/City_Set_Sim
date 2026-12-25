import { BAS_HARITA, type Duzen, type HaritaDuzen, type HaritaDugme } from '../data/baslangicHarita';

/** Ekrana uygun düzen ve bir tasarım pikselinin ekrandaki boyu: güvenli alan hep sığar. */
export function haritaYerlesim(w: number, h: number): { ad: HaritaDuzen; duzen: Duzen; u: number } {
  const ad: HaritaDuzen = w < h ? 'dik' : h < BAS_HARITA.yatayBoy ? 'yatay' : 'genis';
  const duzen: Duzen = BAS_HARITA.duzen[ad];
  return { ad, duzen, u: Math.min(BAS_HARITA.azami, w / duzen.en, h / duzen.boy) };
}

/** Resmin ekrandaki boyu: olağandışı oranlarda da kenar boş kalmasın diye gerekirse büyür. */
export function resimBoyu(w: number, h: number): [number, number] {
  const { duzen: d, u } = haritaYerlesim(w, h), k = Math.max(u, w / d.resimEn, h / d.resimBoy);
  return [d.resimEn * k, d.resimBoy * k];
}

/** Düğmenin yeri (ekranın ortasına göre) ve üstündeki şehrin dokunulabilir alanı. */
export function dugmeYeri(ad: HaritaDuzen, id: HaritaDugme): string {
  const d: Duzen = BAS_HARITA.duzen[ad], [x, y] = d.dugme[id], [sx, sy] = d.sehir[id];
  return `--x:${x - d.en / 2};--y:${y - d.boy / 2};--sx:${sx - x};--sy:${sy - y};z-index:${y}`;
}
