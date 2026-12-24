import type { GrupId } from './menu';

/**
 * Menü ilk kez açılınca rehberin bir kez söylediği cümle (SORULAR 156, tanıtım 2. adım; `docs/plan-tanitim.md`).
 * Okunur. Yön söylenmez: düzen telefonda değişir.
 */
export type TanitGrup = Exclude<GrupId, 'gez'>;

export const MENU_TANIT: Record<TanitGrup, string> = {
  ulasim: 'Burası Ulaşım. Yol, patika, kavşak ve ray burada. Şehrin yollarla büyür.',
  bolge: 'Burası Bölgeler. Ev, dükkân ve fabrika için yer boyarsın. Binalar kendiliğinden gelir.',
  hizmet: 'Burası Hizmetler. Okul, hastane, su ve elektrik burada. Evlerde çıkan simgeler sana ne gerektiğini söyler.',
  peyzaj: 'Burası Peyzaj. Ağaç, çiçek ve bank koyarsın. Araziye de şekil verirsin.',
  duzen: 'Burası Düzenle. Yanlış yere kurduğunu taşır ya da yıkarsın. Şehrinin planını da burada çizersin.',
};

/** Yalnızca ekranda. */
export const MENU_TANIT_KART = { birDaha: 'Bir daha gösterme' };
