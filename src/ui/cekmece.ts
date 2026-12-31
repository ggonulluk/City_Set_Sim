/**
 * Not 126: sol menü çekmecesi son seçimden sonra kapanır (her cihazda), çocuk hemen kurmaya geçer.
 * Son seçim: alt seçici kalemi (yol türü, hizmet, fırça, süs...) ya da alt seçicisi olmayan araç.
 * Kapanmayanlar: kilitli öğe, alt seçicisi olan araç (seçenekler görünsün), boyut düğmeleri (ek ayar).
 */
export const SON_SECIM = ['road', 'parca', 'junction', 'rail', 'service', 'decor', 'yik', 'tbrush', 'yog', 'akademi', 'kopru', 'planno', 'plansil', 'planyeni', 'arsaboy'] as const;

/** Saf: dokunulan düğmenin data-* adları, kilitli mi, (araçsa) alt seçicisi görünüyor mu. */
export function cekmeceKapanir(veri: string[], kilitli: boolean, altSecici: boolean): boolean {
  if (kilitli) return false;
  if (veri.some((v) => (SON_SECIM as readonly string[]).includes(v))) return true;
  if (veri.includes('tool')) return !altSecici;
  return false;
}

/** Telefon grup sekmeleri (Not 88): hizmetin grubu; yoksa -1. */
export function hizmetGrubu(gruplar: readonly { idler: readonly string[] }[], id: string): number {
  return gruplar.findIndex((g) => g.idler.includes(id));
}

/** Seçili grup görünmüyorsa (çağda/haritada boş) ilk görünen gruba düş. */
export function gorunurGrup(sec: number, gorunur: readonly boolean[]): number {
  if (gorunur[sec]) return sec;
  const i = gorunur.indexOf(true);
  return i < 0 ? 0 : i;
}

/** Kurma etiketi (Not 88): ipucundan yalnızca fiyat parçası ("🪙500" ya da "🪙20 / kare"); yoksa boş. */
export function fiyatParcasi(ipucu: string): string {
  return ipucu.split(' · ').find((p) => p.trimStart().startsWith('🪙'))?.trim() ?? '';
}
