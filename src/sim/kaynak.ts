import { GEMI } from '../data/gemi';
import { EKONOMI_USTA_METIN } from '../data/ekonomiUsta';
import { HIZMET_FIYAT } from '../data/ekonomi';
import type { Eylem } from '../data/eylem';
import { HIZMETLER, type HizmetId } from '../data/hizmetler';
import { KAYNAK, KAYNAK_METIN } from '../data/kaynak';
import { KOY_METIN } from '../data/koy';
import { FIRTINA_METIN } from '../data/firtina';
import { ELEKTRIK_METIN, ELEKTRIK_MEVSIM } from '../data/elektrik';
import { elektrikOner, elektrikYil } from './elektrik';
import { TICKS_PER_HOUR, type World } from './world';

export type KaynakId = 'su' | 'elektrik' | 'ekmek' | 'hammadde' | 'mal';

/** Kaynak kartının içeriği (SORULAR 170). */
export interface KaynakBilgi {
  id: KaynakId;
  uretim: number;
  istenen: number;
  durum: 'az' | 'yeter' | 'fazla';
  /** Okunan ve kartta yazan sabit cümle; su kartının cümleleri SU_METIN'de olduğu için boş. */
  soz: string;
  /** Arcade yardımda "kur" düğmesi. */
  eylem?: Eylem;
  /** Boşa çalışan yapılar; `bakim` ayda ödenen (serbest oyunda 0). */
  bosa?: { id: HizmetId; adet: number; bakim: number };
  /** Yalnızca mal: şehir dışına satılan ve depoda bekleyen. */
  satis?: { dis: number; depo: number; bekle?: number };
  /** Yalnızca elektrik, gerçek ekonomide (SORULAR 293): on iki ayın üretimi; `kalanAy` doluysa daha başlamadı. */
  yil?: { aylar: number[]; enAzAy: number; ay: number; kalanAy?: number };
  /** Dışarıdan alınan (SORULAR 255). */
  ithal?: number;
  /** Depoda bekleyen mal yüzünden ayda eksilen vergi. */
  kayip?: number;
}

/** Saf: mal nereye gider. Önce dükkânlar, sonra nüfus kadarı (ve gemi uğradıysa `gemi`) şehir dışına; kalanı depoda bekler. */
export function malSatis(mal: number, dukkan: number, nufus: number, gemi = 0): { dis: number; depo: number } {
  const artan = Math.max(0, mal - dukkan), dis = Math.min(artan, nufus * KAYNAK.disSatis + gemi);
  return { dis, depo: artan - dis };
}

/** Şehrin malı şu an nereye gidiyor. */
export const sehirSatis = (w: World): { dis: number; depo: number } =>
  malSatis(w.ham.mal, w.ham.dukkan, w.population, w.gemi.malSaat > 0 ? GEMI.limanMal * KAYNAK.gemiSatis : 0);

/** Saf: depoda bekleyen mal yüzünden fabrikaların iş yeri vergisi ne kadar azalır (0..kayipEnCok). */
export const depoKaybi = (depo: number, mal: number): number => (mal > 0 ? Math.min(KAYNAK.kayipEnCok, (depo / mal) * KAYNAK.kayip) : 0);

/** Saf: en küçükten başlayarak kaç yapı kaldırılsa üretim yine `gerek`in altına düşmez (en az biri kalır). */
export function bosaCalisan(uretimler: number[], gerek: number): number {
  const s = [...uretimler].sort((a, b) => a - b);
  let kalan = s.reduce((t, x) => t + x, 0), n = 0;
  while (n < s.length - 1 && kalan - s[n] >= gerek) kalan -= s[n++];
  return n;
}

/** Çalışan zincir yapılarının üretimi (yola bağlı, arızalı değil; dünyanın updateStats kuralı). */
function calisanlar(w: World, al: (id: HizmetId) => number, verim: (b: Parameters<World['quarryYield']>[0]) => number = () => 1): { id: HizmetId; uretim: number }[] {
  const l: { id: HizmetId; uretim: number }[] = [];
  for (const [k, b] of w.buildings) {
    const u = b.service ? al(b.service) : 0;
    if (u && w.serviceConnected(b) && !w.events?.broken(k)) l.push({ id: b.service!, uretim: u * verim(b) });
  }
  return l;
}

function bosaBilgi(w: World, l: { id: HizmetId; uretim: number }[], gerek: number): KaynakBilgi['bosa'] {
  const n = bosaCalisan(l.map((x) => x.uretim), gerek);
  if (!n) return undefined;
  const giden = [...l].sort((a, b) => a.uretim - b.uretim).slice(0, n);
  const oran = w.mode === 'serbest' ? 0 : 1 - w.budgetPerDay().indirimOran;
  return { id: giden[0].id, adet: n, bakim: Math.round(giden.reduce((t, x) => t + HIZMET_FIYAT[x.id].bakim, 0) * oran) };
}

export function kaynakBilgi(w: World, id: KaynakId): KaynakBilgi {
  const M = KAYNAK_METIN, bakimli = (soz: string, b: KaynakBilgi['bosa']) => (b?.bakim ? `${soz} ${M.bakim}` : soz);
  if (id === 'su' || id === 'elektrik') {
    const { uretim, tuketim } = w.supply[id], az = uretim < tuketim;
    if (id === 'elektrik' && w.elektrikFirtina) return { id, uretim, istenen: tuketim, durum: 'az', soz: FIRTINA_METIN.gul.elektrik };
    if (id === 'elektrik' && ELEKTRIK_MEVSIM.acik && w.ekoUsta && w.elkGecis !== null) {
      const y = elektrikYil(w), oner = elektrikOner(w), sonra = !az && w.elektrikUsta && y.enAz < tuketim, E = ELEKTRIK_METIN;
      return {
        id, uretim, istenen: tuketim, durum: az ? 'az' : 'yeter', yil: { aylar: y.aylar, enAzAy: y.enAzAy, ay: w.ay, ...(w.elektrikUsta ? {} : { kalanAy: Math.ceil((w.elkGecis - w.tick) / (24 * TICKS_PER_HOUR)) }) },
        soz: sonra ? (ELEKTRIK_MEVSIM.gunes[y.enAzAy] > 1 ? (oner === 'gunes' ? E.yazAz : E.yedekAz) : oner === 'ruzgar' ? E.kisAz : E.yedekAz) : az ? M.elektrikAz : (w.elektrikUsta ? y.enAz : uretim) >= tuketim * KAYNAK.yedek ? M.elektrikYedek : M.elektrikYeter,
        ...(az || sonra ? { eylem: { arac: 'hizmet', hizmet: oner } as Eylem } : {}),
      };
    }
    return {
      id, uretim, istenen: tuketim, durum: az ? 'az' : 'yeter',
      soz: id === 'su' ? '' : az ? M.elektrikAz : uretim >= tuketim * KAYNAK.yedek ? M.elektrikYedek : M.elektrikYeter,
      ...(az ? { eylem: { arac: 'hizmet', hizmet: id === 'su' ? (w.suUsta ? w.suOner() : 'sukulesi') : 'ruzgar' } as Eylem } : {}),
    };
  }
  if (id === 'ekmek') {
    const g = w.gida, temel = { id, uretim: g.ekmek, istenen: g.ihtiyac };
    if (g.ithal > 0) return { ...temel, ithal: g.ithal, durum: 'yeter', soz: EKONOMI_USTA_METIN.ticaret.ekmekGeliyor };
    if (g.ekmek < g.ihtiyac) {
      const s = w.ekmekSoz(), yer = w.koyYeri() ?? undefined;
      const eylem: Eylem | undefined = s === 'ekmekKis' ? undefined : s === 'ekmekKoyYok' ? { arac: 'konut', yog: 2 } : s === 'ekmekFirin' ? { arac: 'hizmet', hizmet: 'firin' }
        : { arac: 'hizmet', hizmet: s === 'ekmekKisAmbar' ? 'ambar' : 'tarla', yer };
      return { ...temel, durum: 'az', soz: KOY_METIN[s], eylem };
    }
    // Yalnızca fırın sayılır: fazla buğday kışa saklanır ya da kışın azalan ürünü karşılar
    const bosa = bosaBilgi(w, calisanlar(w, (h) => HIZMETLER[h].zincir?.ekmek ?? 0), g.ihtiyac * KAYNAK.pay);
    return bosa ? { ...temel, durum: 'fazla', soz: bakimli(M.ekmekFazla, bosa), bosa } : { ...temel, durum: 'yeter', soz: KOY_METIN.ekmekYetiyor };
  }
  const h = w.ham;
  if (id === 'hammadde') {
    const temel = { id, uretim: h.hammadde, istenen: h.fabrika };
    if (h.hammadde < h.fabrika) return { ...temel, durum: 'az', soz: M.hammaddeAz, eylem: { arac: 'hizmet', hizmet: 'tasocagi' } };
    if (!h.fabrika) return { ...temel, durum: 'fazla', soz: M.hammaddeFabrikaYok, eylem: { arac: 'sanayi' } };
    const bosa = bosaBilgi(w, calisanlar(w, (x) => HIZMETLER[x].zincir?.hammadde ?? 0, (b) => w.quarryYield(b)), h.fabrika * KAYNAK.pay);
    return bosa ? { ...temel, durum: 'fazla', soz: bakimli(M.hammaddeFazla, bosa), bosa } : { ...temel, durum: 'yeter', soz: M.hammaddeYeter };
  }
  const temel = { id, uretim: h.mal, istenen: h.dukkan }, satis = sehirSatis(w);
  if (h.ithal > 0) return { ...temel, uretim: h.mal + h.ithal, ithal: h.ithal, durum: 'yeter', soz: EKONOMI_USTA_METIN.ticaret.malGeliyor };
  if (h.mal < h.dukkan || !h.mal) {
    const s = w.goodsNext();
    return { ...temel, durum: 'az', soz: s === 'sanayi' ? M.malFabrika : M.malOcak, eylem: s === 'sanayi' ? { arac: 'sanayi' } : { arac: 'hizmet', hizmet: s } };
  }
  if (satis.depo > 0) {
    const kayip = Math.round(w.budgetPerDay().depo);
    return { ...temel, satis, durum: 'fazla', soz: kayip ? `${M.malDepo} ${M.depoVergi}` : M.malDepo, ...(kayip ? { kayip } : {}) };
  }
  if (satis.dis > 0 && w.disSevk === 0) return { ...temel, satis: { dis: 0, depo: 0, bekle: satis.dis }, durum: 'yeter', soz: EKONOMI_USTA_METIN.ticaret.malBekliyor };
  return { ...temel, satis, durum: 'yeter', soz: satis.dis > 0 ? M.malDis : M.malYeter };
}

/** Eksik ekmeği şehirde üretmenin bedeli: kurulacak tarla ve fırınlar, aylık bakımı (yenileme payı içinde). */
export function ekmekUretim(w: World): { kur: number; ay: number } | undefined {
  const g = w.gida, eksik = g.ihtiyac - (g.ekmek - g.ithal);
  if (eksik < 1) return undefined;
  let firin = 0;
  for (const x of calisanlar(w, (h) => HIZMETLER[h].zincir?.ekmek ?? 0)) firin += x.uretim;
  const T = Math.ceil(Math.max(0, g.ihtiyac - g.bugday) / (HIZMETLER.tarla.zincir!.bugday! * w.kisCarpan)), F = Math.ceil(Math.max(0, g.ihtiyac - firin) / HIZMETLER.firin.zincir!.ekmek!);
  const b = w.budgetPerDay(), oran = b.bakim > 0 ? (b.bakim - b.indirim + b.yenileme) / b.bakim : 1;
  return { kur: T * HIZMET_FIYAT.tarla.fiyat + F * HIZMET_FIYAT.firin.fiyat, ay: (T * HIZMET_FIYAT.tarla.bakim + F * HIZMET_FIYAT.firin.bakim) * oran };
}
