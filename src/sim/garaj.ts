import { AracTuru } from '../data/araclar';
import { OLAYLAR } from '../data/olaylar';
import type { Building, World } from './world';

/**
 * İstasyondan çıkmış ve henüz dönmemiş araç sayısı (SORULAR 313): giden, olay yerinde çalışan ve dönen. Yalnızca okur.
 * Yoldaki araç, rotasının ucu istasyonun önündeki kare olduğu için tanınır.
 */
export function disaridaki(w: World, b: Building, tur: AracTuru): number {
  const kapi = w.roadAccess(b), key = w.idx(b.i, b.j);
  if (kapi < 0) return 0;
  let n = 0;
  for (const c of w.traffic.cars) if (c.kind === tur && c.amac === 'gorev' && (c.path[0] === kapi || c.path[c.path.length - 1] === kapi)) n++;
  if (w.merkez) { for (const c of w.merkez.cagrilar) if (c.evre !== 'bitti' && OLAYLAR[c.olay.tur].arac === tur && c.merkezi === kapi) n += c.varan; return n; }
  for (const e of w.events.list) if (e.durum === 'mudahale' && e.istasyon === key && OLAYLAR[e.tur].arac === tur) n++;
  for (const s of w.events.sahne.list) if (s.evre === 'bitti' && s.donus === kapi && OLAYLAR[s.olay.tur].arac === tur) n++;
  return n;
}
