import type { Mod } from './ekonomi';
import type { Yardim } from './eylem';
import { YAS_BASLANGIC, type Yas } from './yas';

/**
 * Oyun türü (SORULAR 200): çocuğa tek soru. Yeni kural değildir; para (Mod) ve yardım (Yardim)
 * ayarlarının üç hazır birleşimi. Dördüncüsü (Sim + Serbest) yalnızca Ayarlar'dan yapılır.
 */
export type OyunTuru = 'serbest' | 'baskan' | 'usta';
export const OYUN_TURLERI: readonly OyunTuru[] = ['serbest', 'baskan', 'usta'];

export const OYUN_TURU: Record<OyunTuru, { mod: Mod; yardim: Yardim }> = {
  serbest: { mod: 'serbest', yardim: 'arcade' },
  baskan: { mod: 'simulasyon', yardim: 'arcade' },
  usta: { mod: 'simulasyon', yardim: 'sim' },
};

/** `ad` ve `aciklama` karta dokununca okunur (kayda uygun sabit cümleler); gerisi yalnızca ekranda. */
export const TUR_METIN = {
  soru: 'Nasıl oynamak istersin?',
  onerilen: 'Sana önerilen',
  ol: (t: OyunTuru): string => `${TUR_METIN.ikon[t]} ${TUR_METIN.ad[t]} ol`,
  ikon: { serbest: '🎨', baskan: '🪙', usta: '🧭' } as Record<OyunTuru, string>,
  ad: { serbest: 'Serbest Kur', baskan: 'Şehir Başkanı', usta: 'Usta Başkan' } as Record<OyunTuru, string>,
  aciklama: {
    serbest: 'Para yok, her şeyi dilediğince kur',
    baskan: 'Paranı iyi kullan, şehrin büyüdükçe kazan',
    usta: 'Yol gösteren yok, malı ve ham maddeyi de sen düşün',
  } as Record<OyunTuru, string>,
};

/** Okunan hâl: ad ayrı cümledir. */
export const turSozu = (t: OyunTuru): string => `${TUR_METIN.ad[t]}. ${TUR_METIN.aciklama[t]}.`;

/** İki ayarın karşılığı olan tür; Sim + Serbest'in karşılığı yoktur (null). */
export function turOf(mod: Mod, yardim: Yardim): OyunTuru | null {
  return OYUN_TURLERI.find((t) => OYUN_TURU[t].mod === mod && OYUN_TURU[t].yardim === yardim) ?? null;
}

/** Yaşın önerdiği tür. */
export const yasTuru = (y: Yas): OyunTuru => turOf(YAS_BASLANGIC[y].mod, YAS_BASLANGIC[y].yardim)!;
