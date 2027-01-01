import type { SaveData, SaveMeta } from '../sim/save';

/**
 * Kayıtlar tarayıcının kendi deposunda (localStorage) tutulur: hesap ve sunucu yok, çocuğun verisi cihazda kalır.
 * Özet ve veri ayrı anahtarlarda: liste açılırken büyük veriler okunmaz.
 */
export type SlotId = 'oto' | 'onceki' | 'ayrilan' | '1' | '2' | '3';
/** 'onceki': otomatik kaydın üstüne başka bir şehir yazılmadan önce eskisinin yedeği (yalnızca açılır). */
export const SLOTS: SlotId[] = ['oto', 'onceki', 'ayrilan', '1', '2', '3'];
/** 'ayrilan': açılamayan ya da oyunu durduran otomatik kayıt (SORULAR 322); üstüne elle kaydedilmez, açılır ya da silinir. */
export const yedekMi = (s: SlotId): boolean => s === 'onceki' || s === 'ayrilan';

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

/** Kayıt neden yapılamadı (SORULAR 326): depo dolu ya da kapalı (gizli sekme, çerez engeli). */
export type KayitNeden = 'dolu' | 'kapali';
let neden: KayitNeden = 'dolu';
/** Son başarısız `writeSave`in nedeni. */
export const kayitNedeni = (): KayitNeden => neden;
/** Kota hatası da olsa içi bomboş depo dolmuş değildir: eski Safari gizli sekmede kotayı sıfır yapar. */
function nedenBul(e: unknown): KayitNeden {
  const ad = (e as { name?: string } | null)?.name ?? '';
  try { return /quota/i.test(ad) && localStorage.length > 0 ? 'dolu' : 'kapali'; } catch { return 'kapali'; }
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
  } catch (e) { neden = nedenBul(e); return false; }
}

/** Yuvada okunamasa da bir kayıt var mı. */
export function kayitVar(slot: SlotId): boolean {
  try { return !!localStorage.getItem(`${KEY}:data:${slot}`); } catch { return false; }
}

export function deleteSave(slot: SlotId): void {
  try {
    localStorage.removeItem(`${KEY}:data:${slot}`);
    localStorage.removeItem(`${KEY}:meta:${slot}`);
  } catch { /* yok say */ }
}

/**
 * Otomatik kaydı kenara koy: veri silinmez, oyun onsuz açılır. Sağlam 'onceki' yedeğine dokunmaz.
 * Kenarda daha büyük bir şehir zaten duruyorsa o kalır, bu boş bir yuvaya geçer (boş yuva yoksa yerinde kalır).
 */
export function otoAyir(): boolean {
  let veri: string | null = null, ozet: string | null = null;
  try {
    veri = localStorage.getItem(`${KEY}:data:oto`); ozet = localStorage.getItem(`${KEY}:meta:oto`);
    if (!veri) return false;
    let yer: SlotId | undefined = 'ayrilan';
    if ((readMeta('ayrilan')?.population ?? -1) > (readMeta('oto')?.population ?? 0)) yer = (['1', '2', '3'] as const).find((s) => !kayitVar(s));
    if (!yer) return true;
    deleteSave('oto'); // önce yer aç: depo doluyken iki kopya sığmaz
    localStorage.setItem(`${KEY}:data:${yer}`, veri);
    if (ozet) localStorage.setItem(`${KEY}:meta:${yer}`, ozet);
    return true;
  } catch {
    try { if (veri) localStorage.setItem(`${KEY}:data:oto`, veri); if (ozet) localStorage.setItem(`${KEY}:meta:oto`, ozet); } catch { /* depo kapalı */ }
    return false;
  }
}
