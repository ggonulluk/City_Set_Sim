/** Elektrik mevsimi (SORULAR 293): saf hesaplar, ayarlar data/elektrik.ts. */
import { ELEKTRIK_MEVSIM } from '../data/elektrik';
import { hizmetVar, HIZMETLER, type HizmetId } from '../data/hizmetler';
import type { World } from './world';

/** Yapının o ayki elektrik payı; mevsimden etkilenmeyenlerde 1. */
export const elektrikPayi = (id: HizmetId, ay: number): number => (id === 'gunes' || id === 'ruzgar' ? ELEKTRIK_MEVSIM[id][ay] ?? 1 : 1);

export interface ElektrikYil { aylar: number[]; enAz: number; enAzAy: number }
/** Bugünkü yapılarla on iki ayın üretimi; `ek` kurulursa ne olur diye de bakılır. */
export function elektrikYil(w: World, ek?: { id: HizmetId; guc: number }): ElektrikYil {
  const guc = { gunes: 0, ruzgar: 0, oteki: 0 };
  const koy = (id: HizmetId, g: number) => { guc[id === 'gunes' || id === 'ruzgar' ? id : 'oteki'] += g; };
  for (const [k, b] of w.buildings) if (b.service && !w.events?.broken(k)) koy(b.service, HIZMETLER[b.service].uretim?.elektrik ?? 0);
  if (ek) koy(ek.id, ek.guc);
  const aylar = ELEKTRIK_MEVSIM.gunes.map((g, a) => g * guc.gunes + ELEKTRIK_MEVSIM.ruzgar[a] * guc.ruzgar + guc.oteki), enAz = Math.min(...aylar);
  return { aylar, enAz, enAzAy: aylar.indexOf(enAz) };
}
/** En zor ayı en çok düzelten kaynak; güneş paneli daha açılmadıysa ya da o çağda yoksa rüzgâr gülü. */
export function elektrikOner(w: World): 'gunes' | 'ruzgar' {
  if (!w.elektrikUsta || !w.isUnlocked('hizmet', 'gunes') || !hizmetVar('gunes', w.cag, w.map)) return 'ruzgar';
  const guc = HIZMETLER.gunes.uretim!.elektrik!;
  return elektrikYil(w, { id: 'gunes', guc }).enAz >= elektrikYil(w, { id: 'ruzgar', guc }).enAz ? 'gunes' : 'ruzgar';
}
