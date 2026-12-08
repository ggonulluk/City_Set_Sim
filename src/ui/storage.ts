import type { SaveData, SaveMeta } from '../sim/save';

/**
 * Kayıtlar tarayıcının kendi deposunda (localStorage) tutulur: hesap ve sunucu yok, çocuğun verisi cihazda kalır.
 * Özet ve veri ayrı anahtarlarda: liste açılırken büyük veriler okunmaz.
 */
export type SlotId = 'oto' | '1' | '2' | '3';
export const SLOTS: SlotId[] = ['oto', '1', '2', '3'];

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

/** Yazar; depo doluysa ya da kapalıysa (gizli sekme) false döner. */
export function writeSave(slot: SlotId, data: SaveData, meta: SaveMeta): boolean {
  try {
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
