import type { HizmetId } from './hizmetler';
import type { ToolId } from '../ui/tools';

/** Sol menü (Not 27): araçlar gruplanır, gruba dokununca yanında çekmece açılır. */
export type GrupId = 'gez' | 'ulasim' | 'bolge' | 'hizmet' | 'peyzaj' | 'duzen';

export const GRUPLAR: { id: GrupId; ikon: string; ad: string; araclar: ToolId[] }[] = [
  { id: 'gez', ikon: '✋', ad: 'Gez', araclar: ['gez'] },
  { id: 'ulasim', ikon: '🛣️', ad: 'Ulaşım', araclar: ['yol', 'patika', 'kavsak', 'ray'] },
  { id: 'bolge', ikon: '🏘️', ad: 'Bölgeler', araclar: ['konut', 'ticaret', 'sanayi', 'arsa'] },
  { id: 'hizmet', ikon: '🏛️', ad: 'Hizmetler', araclar: ['hizmet'] },
  { id: 'peyzaj', ikon: '🌷', ad: 'Peyzaj', araclar: ['sus', 'arazi'] },
  { id: 'duzen', ikon: '🛠️', ad: 'Düzenle', araclar: ['tasi', 'yik', 'plan'] },
];

/**
 * Not 88 2. adım (2026-12-19, deneme): telefonda sol şerit yerine alt çubuk + tek sıra öğe şeridi.
 * Kullanıcı beğenmezse false yap: eski telefon düzenine (sol şerit + çekmece) döner. Tablet/PC etkilenmez.
 */
export const ALT_CUBUK = true;
/** Alt çubuktaki kurma etiketi (yalnızca ekranda ve erişilebilirlik adı; okunmaz). */
export const ETIKET_METIN = { degistir: 'Seçimi değiştir', birak: 'Kurmayı bırak, Gez’e dön' };
/** Alt çubukta araç seçilince ipucu bu kadar görünür, sonra yalnızca etiket kalır (ms). */
export const ETIKET_IPUCU_SURE = 4000;
/** Alt çubukta açılan görev kartı bu kadar sonra rozete döner (ms). */
export const GOREV_KAPAN = 10000;

export const grupOf = (t: ToolId): GrupId => GRUPLAR.find((g) => g.araclar.includes(t))!.id;

/** Hizmet çekmecesindeki başlıklar; sıra HIZMET_SIRASI'ndan bağımsız, her hizmet bir kez. */
/** kisa: telefonda grup sekmesinde görünen kısa ad (Not 88). */
export const HIZMET_GRUPLARI: { ad: string; kisa: string; idler: HizmetId[] }[] = [
  { ad: '💧 Su ve elektrik', kisa: 'Su ve elektrik', idler: ['sukulesi', 'aritma', 'yagmurdeposu', 'baraj', 'ruzgar', 'gunes', 'santral'] },
  { ad: '🎒 Eğitim ve sağlık', kisa: 'Okul ve sağlık', idler: ['okul', 'lise', 'universite', 'saglikOcagi', 'hastane'] },
  { ad: '🔬 Bilim', kisa: 'Bilim', idler: ['teknoloji', 'firlatma'] },
  { ad: '👮 Güvenlik ve yönetim', kisa: 'Güvenlik', idler: ['polis', 'itfaiye', 'belediye', 'banka', 'postane', 'kargo', 'otogar', 'trenGari', 'liman', 'havalimani'] },
  { ad: '🍞 Gıda', kisa: 'Gıda', idler: ['tarla', 'ambar', 'firin', 'market', 'ciftlik', 'bahce', 'balikci'] },
  { ad: '🏭 Ham madde ve servis', kisa: 'Ham madde', idler: ['tasocagi', 'maden', 'benzinci', 'tamirci'] },
  { ad: '🌳 Mahalle', kisa: 'Mahalle', idler: ['park', 'cami', 'kilise', 'dondurma', 'lokanta', 'geridonusum', 'barinak', 'kutuphane', 'pazar'] },
  { ad: '🎡 Eğlence', kisa: 'Eğlence', idler: ['sinema', 'avm', 'konser', 'lunapark'] },
  { ad: '🏅 Spor', kisa: 'Spor', idler: ['basketbol', 'tenis', 'havuz', 'stadyum'] },
  { ad: '📷 Turistik yerler', kisa: 'Gezi', idler: ['heykel', 'anit', 'saat', 'muze', 'buyukAnit', 'otel'] },
  { ad: '⛰️ Dağ', kisa: 'Dağ', idler: ['kayak', 'restoran'] },
  { ad: '🌉 İstanbul', kisa: 'İstanbul', idler: ['ayasofya', 'sultanahmet', 'suleymaniye', 'galata', 'kizkulesi', 'topkapi', 'dolmabahce', 'beylerbeyi', 'haydarpasa'] },
  { ad: '⛵ İzmir', kisa: 'İzmir', idler: ['izmirSaat', 'asansor', 'kadifekale'] },
  { ad: '🏛️ Ankara', kisa: 'Ankara', idler: ['anitkabir', 'ankaraKalesi', 'birinciMeclis'] },
];
