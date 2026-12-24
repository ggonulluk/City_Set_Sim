import type { CeteleTur } from '../data/cetele';
import type { HizmetId } from '../data/hizmetler';
import type { Building, World } from './world';

/** Şehirdeki binaların türe göre sayısı (SORULAR 195). Saf. */
export function cetele(w: World): Map<CeteleTur, number> {
  const m = new Map<CeteleTur, number>();
  for (const b of w.buildings.values()) {
    const t = turOf(b);
    if (t) m.set(t, (m.get(t) ?? 0) + 1);
  }
  return m;
}

const turOf = (b: Building): CeteleTur | null => (b.service as HizmetId | undefined) ?? (b.zone ? (`z${b.zone}` as CeteleTur) : null);

/** Bu türden binaların kapladığı kareler (parlatmak için). */
export function ceteleKare(w: World, tur: CeteleTur): [number, number][] {
  const out: [number, number][] = [];
  for (const b of w.buildings.values()) {
    if (turOf(b) !== tur) continue;
    const n = b.w ?? 1, m = b.d ?? n;
    for (let dj = 0; dj < m; dj++) for (let di = 0; di < n; di++) out.push([b.i + di, b.j + dj]);
  }
  return out;
}
