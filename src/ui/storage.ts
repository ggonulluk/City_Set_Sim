import type { SaveData, SaveMeta } from '../sim/save';

/**
 * Kayıtlar tarayıcının kendi deposunda (localStorage) tutulur: hesap ve sunucu yok, çocuğun verisi cihazda kalır.
 * Özet ve veri ayrı anahtarlarda: liste açılırken büyük veriler okunmaz.
 */
export type SlotId = 'oto' | 'onceki' | '1' | '2' | '3';
/** 'onceki': otomatik kaydın üstüne başka bir şehir yazılmadan önce eskisinin yedeği (yalnızca açılır). */
export const SLOTS: SlotId[] = ['oto', 'onceki', '1', '2', '3'];

const KEY = 'minik-sehir';

export function readMeta(slot: SlotId): SaveMeta | null {
  try {
    const s = localStorage.getItem(`${KEY}:meta:${slot}`);
    return s ? (JSON.parse(s) as SaveMeta) : null;
  } catch { return null; }
}

export function readSave(slot: SlotId): SaveData | null {
  try {
    const s = localStorage.getItem(`${KEY}:data:${slot}`);
    return s ? (JSON.parse(s) as SaveData) : null;
  } catch { return null; }
}

/** İki özet aynı şehir mi (harita türü ve tohum). */
export function ayniSehir(a: Pick<SaveMeta, 'map' | 'seed'>, b: Pick<SaveMeta, 'map' | 'seed'>): boolean {
  return a.map === b.map && a.seed === b.seed;
}

/** Yazar; depo doluysa ya da kapalıysa (gizli sekme) false döner.
 *  Otomatik kayda başka bir şehir yazılacaksa, eski şehir önce 'onceki' yuvasına taşınır (kaybolmasın). */
export function writeSave(slot: SlotId, data: SaveData, meta: SaveMeta): boolean {
  try {
    if (slot === 'oto') {
      const eski = readMeta('oto'), eskiVeri = localStorage.getItem(`${KEY}:data:oto`);
      if (eski && eskiVeri && !ayniSehir(eski, meta)) {
        localStorage.setItem(`${KEY}:data:onceki`, eskiVeri);
        localStorage.setItem(`${KEY}:meta:onceki`, JSON.stringify(eski));
      }
    }
    if (!meta.thumb) meta.thumb = readMeta(slot)?.thumb; // görüntü alınamadıysa eskisi kalsın
    localStorage.setItem(`${KEY}:data:${slot}`, JSON.stringify(data));
    localStorage.setItem(`${KEY}:meta:${slot}`, JSON.stringify(meta));
    return true;
  } catch { return false; }
}

export function deleteSave(slot: SlotId): void {
  try {
    localStorage.removeItem(`${KEY}:data:${slot}`);
    localStorage.removeItem(`${KEY}:meta:${slot}`);
  } catch { /* yok say */ }
}
