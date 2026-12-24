import { EGLENCE_SEMTI } from '../data/eglenceSemti';
import { HIZMETLER, type HizmetId } from '../data/hizmetler';
import type { Building, World } from './world';

export interface EglenceDurum { turler: HizmetId[]; oldu: boolean }

export interface EglenceSemti {
  /** Eğlence planı numarası → içindeki yola bağlı ayrı türler. */
  durum: Map<number, EglenceDurum>;
  /** Eğlence semtlerindeki ziyaret yerleri. */
  yerler: Building[];
}

/** Saf: planı ve binaları okur (World sürümlere göre önbelleğe alır). */
export function eglenceSemtiHesap(w: World): EglenceSemti {
  const e: EglenceSemti = { durum: new Map(), yerler: [] };
  for (const no of w.plan.numaralar) if (w.plan.eglenceBolgesi(no)) e.durum.set(no, { turler: [], oldu: false });
  if (!e.durum.size) return e;
  const yer: [number, Building][] = [];
  for (const [k, b] of w.buildings) {
    const no = w.plan.kare[k], d = e.durum.get(no);
    if (!d || !b.service || !HIZMETLER[b.service].eglence || !w.serviceConnected(b)) continue;
    if (!d.turler.includes(b.service)) d.turler.push(b.service);
    yer.push([no, b]);
  }
  for (const d of e.durum.values()) d.oldu = d.turler.length >= EGLENCE_SEMTI.enAz;
  e.yerler = yer.filter(([no]) => e.durum.get(no)!.oldu).map(([, b]) => b);
  return e;
}
