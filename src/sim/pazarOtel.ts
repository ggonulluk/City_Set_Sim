import { HIZMET_FIYAT } from '../data/ekonomi';
import { HIZMETLER, TAZE, type HizmetId } from '../data/hizmetler';
import { BINALAR } from '../data/binalar';
import { OTEL, PAZAR } from '../data/pazarOtel';
import type { Building, World } from './world';

export type OtelDurum = 'dolu' | 'yolYok' | 'yerYok' | 'cok';

/** Turistin görmeye geldiği yer mi (otogar gibi yalnızca ulaşım sağlayanlar değil). */
export const gezilecek = (id: HizmetId): boolean =>
  !!HIZMETLER[id].turistik || (!!HIZMETLER[id].eglence && (HIZMET_FIYAT[id].turizm ?? 0) >= OTEL.cekim);

/** Yola bağlı otellerin durumu, kuruluş sırasıyla: her dolu otele ayrı türde bir gezilecek yer gerekir. Saf. */
export function oteller(w: World): Map<Building, OtelDurum> {
  const otel: Building[] = [], yer = new Set<HizmetId>();
  for (const b of w.buildings.values()) {
    if (!b.service || (b.service !== 'otel' && !gezilecek(b.service)) || !w.serviceConnected(b)) continue;
    if (b.service === 'otel') otel.push(b); else yer.add(b.service);
  }
  const bagli = w.traffic.connected || w.havalimanlari().length > 0 || w.railNet.disBagli;
  return new Map(otel.sort((a, b) => a.id - b.id).map((b, k) =>
    [b, !bagli ? 'yolYok' : k >= OTEL.enCok ? 'cok' : k >= yer.size ? 'yerYok' : 'dolu'] as const));
}

/** Pazarın müşteri payı (0..1): çevresindeki evlerde oturanlar. */
export function pazarMusteri(w: World, b: Building): number {
  const R = PAZAR.yaricap, x = b.i + (b.w ?? 1) / 2, z = b.j + (b.d ?? 1) / 2;
  let kisi = 0;
  for (let j = Math.max(0, Math.floor(z - R)); j < Math.min(w.size, z + R); j++)
    for (let i = Math.max(0, Math.floor(x - R)); i < Math.min(w.size, x + R); i++) {
      if (Math.hypot(i + 0.5 - x, j + 0.5 - z) > R) continue;
      const e = w.buildings.get(w.idx(i, j));
      if (e && e.zone === 1 && !e.service) kisi += BINALAR[1][e.level - 1].kapasite;
    }
  return Math.min(1, kisi / PAZAR.musteri);
}

/** Şehirde üretilen taze ürün türü sayısı (süt, meyve, balık). */
export const pazarUrun = (w: World): number => TAZE.turler.filter((t) => w.taze[t] > 0).length;

/** Semt pazarlarının günlük geliri; k. pazar 1/k getirir (yan yana pazar aynı müşteriyi paylaşır). */
export function pazarGelir(w: World): number {
  let top = 0, k = 0;
  const tezgah = PAZAR.gelir + PAZAR.urun * pazarUrun(w);
  const pay: number[] = [];
  for (const b of w.buildings.values()) if (b.service === 'pazar' && w.serviceConnected(b)) pay.push(pazarMusteri(w, b));
  for (const p of pay.sort((a, b) => b - a)) top += (p * tezgah) / ++k;
  return Math.round(top);
}
