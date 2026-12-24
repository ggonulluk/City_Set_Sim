import type { HizmetId } from './hizmetler';

/**
 * Şehrin takımları (SORULAR 203, docs/plan-takim.md). 1. adım: tesis, sporcu ve okul tamamsa
 * çocuklar çalışır, süre dolunca şehrin takımı kurulur. Spor başına bir takım.
 */
export type SporId = 'futbol' | 'basketbol' | 'tenis' | 'yuzme';
export type TakimEngel = 'yol' | 'kis' | 'sporcu' | 'okul' | 'lise';

export interface Spor {
  tesis: HizmetId;
  ikon: string;
  /** Tesisin çevresi (kare) ve orada oturması gereken kişi. */
  yaricap: number;
  kisi: number;
  /** Bu okullardan biri şehirde olmalı (yoksa her okul olur). */
  okul?: HizmetId[];
  /** Kaç ay çalışınca kurulur (havuz yılda beş ay açık: tek yaza sığsın). */
  ay: number;
}

export const SPORLAR: Record<SporId, Spor> = {
  futbol: { tesis: 'stadyum', ikon: '⚽', yaricap: 16, kisi: 600, okul: ['lise', 'universite'], ay: 6 },
  basketbol: { tesis: 'basketbol', ikon: '🏀', yaricap: 8, kisi: 100, ay: 6 },
  tenis: { tesis: 'tenis', ikon: '🎾', yaricap: 8, kisi: 100, ay: 6 },
  yuzme: { tesis: 'havuz', ikon: '🏊', yaricap: 10, kisi: 100, ay: 4 },
};
export const SPOR_SIRASI = Object.keys(SPORLAR) as SporId[];
/** Çevredeki insanların en az bu kadarının yakınında okul olmalı. */
export const TAKIM_OKUL_PAYI = 0.5;

/** Hazır takım adları (okunur). Kayda sırası yazılır: yeni ad sona eklenir. */
export const TAKIM_ADLARI = ['Yıldızlar', 'Leylekler', 'Çınarlar', 'Şimşekler', 'Yunuslar', 'Rüzgârlar', 'Sincaplar', 'Yakamozlar'];

/** Okunan cümleler. Takım adı kendi cümlesidir ("Leylekler."). */
export const TAKIM_METIN = {
  kuruldu: {
    futbol: 'Şehrin futbol takımı kuruldu! Takımın adı:',
    basketbol: 'Şehrin basketbol takımı kuruldu! Takımın adı:',
    tenis: 'Şehrin tenis takımı kuruldu! Takımın adı:',
    yuzme: 'Şehrin yüzme takımı kuruldu! Takımın adı:',
  } as Record<SporId, string>,
  var: 'Şehrin takımı burada çalışıyor. Takımın adı:',
  calisiyor: 'Çocuklar burada çalışıyor. Çalıştıkça şehrin takımı olacaklar.',
  engel: {
    yol: 'Burada takım kurulabilir. Önce buraya bir yol yap.',
    kis: 'Havuz kışın kapalı. Yüzücüler yazın yeniden çalışacak.',
    sporcu: 'Takım için sporcu gerekiyor. Yakına daha çok ev kur.',
    okul: 'Sporcular önce okula gider. Yakına bir okul kur.',
    lise: 'Futbolcular liseye gider. Şehre bir lise kur.',
  } as Record<TakimEngel, string>,
  adSec: 'Takımın adı ne olsun?',
};

/** Yalnızca ekranda. */
export const TAKIM_KART = {
  ad: { futbol: 'Futbol takımı', basketbol: 'Basketbol takımı', tenis: 'Tenis takımı', yuzme: 'Yüzme takımı' } as Record<SporId, string>,
  tesis: 'Tesis',
  sporcu: (n: number, g: number) => `${Math.min(n, g)}/${g}`,
  okul: 'Okul',
  lise: 'Lise',
  calisma: (n: number, g: number) => `📅 ${n}/${g} ay çalıştılar`,
  adDegis: 'Adını değiştir',
  gunluk: (ad: string) => `${ad} takımı kuruldu`,
};
