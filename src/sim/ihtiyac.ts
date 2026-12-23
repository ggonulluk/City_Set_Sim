import type { BosNeden } from '../data/bosBolge';
import { YETERLI, type Ihtiyac } from '../data/hizmetler';
import { ARAC_ISTER, type World } from './world';

/** Not 71: dokunulan karedeki binanın derdi (simgesiyle aynı sırayla). */
export type IhtiyacDurum = { tur: 'ihtiyac'; ne: Exclude<Ihtiyac, 'paket'> | 'yol' | 'patika' | 'ucak' | 'ekmek' | 'paketUzak' | 'paketAz' | 'paketDolu' } | { tur: 'bos'; neden: BosNeden };

/**
 * Karede ne eksik: yola bağlı olmayan hizmet binası (🛣️), büyümeyi bekleten ihtiyaç,
 * paket bekleyen bina (🚚), boş kalan bölge karesi. Yoksa null. Saf: yalnızca okur.
 */
export function ihtiyacAt(w: World, i: number, j: number): IhtiyacDurum | null {
  if (!w.inBounds(i, j)) return null;
  const b = w.buildingAt(i, j);
  if (!b) {
    const neden = w.bosNeden(i, j);
    return neden ? { tur: 'bos', neden } : null;
  }
  if (b.service) return w.serviceConnected(b) ? null : { tur: 'ihtiyac', ne: ARAC_ISTER.has(b.service) ? 'yol' : 'patika' };
  const key = w.idx(b.i, b.j);
  const ne = w.blocked.get(key) ?? (w.kargo.depolar.size && w.paketBekleyen.has(key) ? 'paket' : null);
  // Market yetişiyor ama ekmek yetmiyor: yeni market işe yaramaz, neden `ekmekSoz`da (SORULAR 180)
  if (ne === 'gida' && w.coverageAt(b.i, b.j, 'gida') >= YETERLI) return { tur: 'ihtiyac', ne: 'ekmek' };
  if (ne === 'mutluluk' && w.ucakSesiVar(b.i, b.j)) return { tur: 'ihtiyac', ne: 'ucak' }; // Not 77
  if (ne === 'paket') return { tur: 'ihtiyac', ne: w.paketNeden(key) }; // SORULAR 189
  return ne ? { tur: 'ihtiyac', ne } : null;
}
