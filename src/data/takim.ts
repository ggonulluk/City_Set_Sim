import { MAC } from './araclar';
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
  /** Maç: iki ayda bir; `sira` 0 çift, 1 tek aylar (aynı ay en çok iki maç). `saat`: sonucun belli olduğu saat (futbolda maç akşamının bitişi). */
  mac: { sira: 0 | 1; saat: number; beraber?: true; bilet: number; odul: number };
}

export const SPORLAR: Record<SporId, Spor> = {
  futbol: { tesis: 'stadyum', ikon: '⚽', yaricap: 16, kisi: 600, okul: ['lise', 'universite'], ay: 6, mac: { sira: 0, saat: MAC.bit, beraber: true, bilet: 300, odul: 400 } },
  basketbol: { tesis: 'basketbol', ikon: '🏀', yaricap: 8, kisi: 100, ay: 6, mac: { sira: 1, saat: 19, bilet: 40, odul: 60 } },
  tenis: { tesis: 'tenis', ikon: '🎾', yaricap: 8, kisi: 100, ay: 6, mac: { sira: 0, saat: 17, bilet: 40, odul: 60 } },
  yuzme: { tesis: 'havuz', ikon: '🏊', yaricap: 10, kisi: 100, ay: 4, mac: { sira: 1, saat: 16, bilet: 40, odul: 60 } },
};
export const SPOR_SIRASI = Object.keys(SPORLAR) as SporId[];
/** Çevredeki insanların en az bu kadarının yakınında okul olmalı. */
export const TAKIM_OKUL_PAYI = 0.5;

/** Takımın gücü: 1 ⭐ + sağlanan her madde bir ⭐ (en çok 5). Öğüt bu sırayla ilk eksiği söyler. */
export type GucId = 'saglik' | 'tesis2' | 'refah' | 'emek';
export const GUC_SIRASI: GucId[] = ['saglik', 'tesis2', 'refah', 'emek'];
export const TAKIM_GUC = {
  /** Çevredekilerin bu payı sağlık hizmeti alıyor. */
  saglik: 0.5,
  refah: 60,
  /** Kurulma süresinin bu katı kadar çalışmış (kurulduktan sonra da çalışırlar). */
  emek: 3,
};
/** Maçın şansı: güç farkının her yıldızı kazanma olasılığını `fark` kadar değiştirir. Rakip 1..rakip ⭐. */
export const TAKIM_MAC = { fark: 0.2, enAz: 0.08, enCok: 0.92, beraber: 0.4, rakip: 4, son: 3, ogut: 3 };
/** Kazandı, berabere, kaybetti (kayda harf yazılır). */
export type MacSonuc = 'g' | 'b' | 'k';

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
  kazandi: {
    futbol: 'Futbol takımımız maçı kazandı! Kazanan takım:',
    basketbol: 'Basketbol takımımız maçı kazandı! Kazanan takım:',
    tenis: 'Tenis takımımız maçı kazandı! Kazanan takım:',
    yuzme: 'Yüzme takımımız yarışı kazandı! Kazanan takım:',
  } as Record<SporId, string>,
  berabere: 'Maç berabere bitti. İki takım da çok iyi oynadı.',
  kaybetti: 'Takımımız bugün kazanamadı ama güzel oynadı. Bir dahaki sefere hazırlanıyorlar.',
  /** Güçlenmek için ilk eksik (kartta ve üç yenilgiden sonra). */
  guc: {
    saglik: 'Sağlıklı sporcu daha güçlü olur. Yakına bir hastane kur.',
    tesis2: 'Aynı spordan bir tesis daha kurarsan takım güçlenir.',
    refah: 'Mutlu şehrin takımı da güçlü olur. Şehrin refahını artır.',
    emek: 'Takım daha yeni. Çalıştıkça güçlenecek.',
  } as Record<GucId, string>,
  tamGuc: 'Takımın çok güçlü. Böyle devam!',
};

/** Yalnızca ekranda. */
export const TAKIM_KART = {
  ad: { futbol: 'Futbol takımı', basketbol: 'Basketbol takımı', tenis: 'Tenis takımı', yuzme: 'Yüzme takımı' } as Record<SporId, string>,
  tesis: 'Tesis',
  sporcu: (n: number, g: number) => `${Math.min(n, g)}/${g}`,
  okul: 'Okul',
  lise: 'Lise',
  calisma: (n: number, g: number) => `📅 ${n}/${g} ay çalıştılar`,
  guc: { saglik: ['🏥', 'Sağlık'], tesis2: ['➕', 'İkinci tesis'], refah: ['😊', 'Refah'], emek: ['📅', 'Emek'] } as Record<GucId, [string, string]>,
  yildiz: (n: number) => `${n}/5 ⭐`,
  sonuc: { g: '🏆', b: '🤝', k: '💪' } as Record<MacSonuc, string>,
  son: 'Son maçlar',
  macYok: 'Henüz maç yapmadı',
  siradaki: (buAy: boolean) => `Sıradaki maç: ${buAy ? 'bu ay' : 'gelecek ay'}`,
  macGunluk: { g: 'maçı kazandı', b: 'berabere kaldı', k: 'güzel oynadı, kazanamadı' } as Record<MacSonuc, string>,
  adDegis: 'Adını değiştir',
  gunluk: (ad: string) => `${ad} takımı kuruldu`,
};
