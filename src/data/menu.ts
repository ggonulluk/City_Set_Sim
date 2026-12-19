import type { HizmetId } from './hizmetler';
import type { ToolId } from '../ui/tools';

/** Sol menü (Not 27): araçlar gruplanır, gruba dokununca yanında çekmece açılır. */
export type GrupId = 'gez' | 'ulasim' | 'bolge' | 'hizmet' | 'peyzaj' | 'duzen';

export const GRUPLAR: { id: GrupId; ikon: string; ad: string; araclar: ToolId[] }[] = [
  { id: 'gez', ikon: '✋', ad: 'Gez', araclar: ['gez'] },
  { id: 'ulasim', ikon: '🛣️', ad: 'Ulaşım', araclar: ['yol', 'patika', 'kavsak', 'ray'] },
  { id: 'bolge', ikon: '🏘️', ad: 'Bölgeler', araclar: ['konut', 'ticaret', 'sanayi'] },
  { id: 'hizmet', ikon: '🏛️', ad: 'Hizmetler', araclar: ['hizmet'] },
  { id: 'peyzaj', ikon: '🌷', ad: 'Peyzaj', araclar: ['sus', 'arazi'] },
  { id: 'duzen', ikon: '🛠️', ad: 'Düzenle', araclar: ['tasi', 'yik'] },
];

/**
 * Not 88 2. adım (2026-12-19, deneme): telefonda sol şerit yerine alt çubuk + tek sıra öğe şeridi.
 * Kullanıcı beğenmezse false yap: eski telefon düzenine (sol şerit + çekmece) döner. Tablet/PC etkilenmez.
 */
export const ALT_CUBUK = true;

export const grupOf = (t: ToolId): GrupId => GRUPLAR.find((g) => g.araclar.includes(t))!.id;

/** Hizmet çekmecesindeki başlıklar; sıra HIZMET_SIRASI'ndan bağımsız, her hizmet bir kez. */
export const HIZMET_GRUPLARI: { ad: string; idler: HizmetId[] }[] = [
  { ad: '💧 Su ve elektrik', idler: ['sukulesi', 'aritma', 'yagmurdeposu', 'baraj', 'ruzgar', 'gunes', 'santral'] },
  { ad: '🎒 Eğitim ve sağlık', idler: ['okul', 'lise', 'universite', 'hastane'] },
  { ad: '👮 Güvenlik ve yönetim', idler: ['polis', 'itfaiye', 'belediye', 'banka', 'postane', 'kargo', 'otogar', 'liman', 'havalimani'] },
  { ad: '🍞 Gıda', idler: ['tarla', 'firin', 'market', 'ciftlik', 'bahce', 'balikci'] },
  { ad: '🏭 Ham madde ve servis', idler: ['tasocagi', 'maden', 'benzinci', 'tamirci'] },
  { ad: '🌳 Mahalle', idler: ['park', 'cami', 'kilise', 'dondurma', 'lokanta', 'geridonusum', 'barinak', 'kutuphane'] },
  { ad: '🎡 Eğlence', idler: ['sinema', 'avm', 'konser', 'lunapark'] },
  { ad: '🏅 Spor', idler: ['basketbol', 'tenis', 'havuz', 'stadyum'] },
  { ad: '📷 Turistik yerler', idler: ['heykel', 'anit', 'saat', 'muze', 'buyukAnit'] },
  { ad: '⛰️ Dağ', idler: ['kayak', 'restoran'] },
  { ad: '🌉 İstanbul', idler: ['ayasofya', 'sultanahmet', 'suleymaniye', 'galata', 'kizkulesi', 'topkapi', 'dolmabahce', 'beylerbeyi'] },
];
