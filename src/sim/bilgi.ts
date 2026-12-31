import { BILGI, type BilgiNot } from '../data/bilgi';
import { BINALAR } from '../data/binalar';
import type { CeteleTur } from '../data/cetele';
import { HIZMET_FIYAT, TURIZM, kilitNufus } from '../data/ekonomi';
import { HIZMETLER, hizmetVar, ihtiyaclar, type HizmetId, type Ihtiyac } from '../data/hizmetler';
import { HIZMET_GRUPLARI } from '../data/menu';
import { cetele } from './cetele';
import { turizm } from './refah';
import type { Building, World } from './world';

export interface OgeBilgi {
  tur: CeteleTur;
  adet: number;
  /** Serbest oyunda para satırlarının hepsi null. Bölgede fiyat ve bakım 0. */
  fiyat: number | null;
  bakim: number | null;
  /** Şehirdekilerin aylık toplam etkisi (gelir − gider); bölgede ya da hiç yoksa null. */
  simdi: number | null;
  /** Bir tane daha olsaydı aylık fark; yere bağlıysa ya da kurulamıyorsa null. */
  birDaha: number | null;
  /** Bölgede üç boyun ayrı ayrı farkı. */
  boylar: number[] | null;
  /** İlk yapının turizm geliri (şehir dışına bağlıyken, artışlar olmadan). */
  turizm: number;
  /** Gerçek ekonomide bir tane daha kurulunca artan yenileme payı (aylık, yaklaşık); yoksa 0. */
  yenileme: number;
  not: BilgiNot | null;
  /** Açılacağı nüfus; açıksa null. */
  kilit: number | null;
}

/**
 * "Şehir böyle olsaydı": aynı dünyanın yalnızca bina listesi değişik görünümü. Önbellekler görünüme yazılır, şehir değişmez.
 * Gemi yolu kendi içinde önbellek tuttuğu için bugünkü hâliyle okunur (liman zaten yere bağlı sayılır).
 */
export function gorunum(w: World, binalar: Map<number, Building>, yeni?: Building): World {
  const g = Object.create(w) as World & { gemi: unknown };
  const koy = (ad: string, value: unknown) => Object.defineProperty(g, ad, { value, writable: true, configurable: true });
  const gemi = w.mode === 'serbest' ? 0 : w.gemi.gunluk(w);
  koy('buildings', binalar); koy('gemi', { gunluk: () => gemi });
  if (yeni) koy('serviceConnected', (b: Building) => b === yeni || w.serviceConnected(b));
  return g;
}
export const net = (w: World, ek?: number[]) => { const b = w.budgetPerDay(ek); return b.gelir - b.gider; };

/** Kartta gösterilecek türler (bu çağda ve haritada kurulabilenler, şehirde zaten olanlar). */
export function bilgiTurleri(w: World): CeteleTur[] {
  const var_ = cetele(w);
  return ['z1', 'z2', 'z3', ...HIZMET_GRUPLARI.flatMap((g) => g.idler).filter((id) => var_.has(id) || hizmetVar(id, w.cag, w.map))] as CeteleTur[];
}

/** SORULAR 319: her ögenin fiyatı, bakımı, şehirdeki ve bir tane daha kurulursa olacak aylık etkisi. Saf: şehri değiştirmez. */
export function ogeBilgileri(w: World, turler = bilgiTurleri(w)): OgeBilgi[] {
  const paraVar = w.mode !== 'serbest', say = cetele(w);
  void w.refah;
  const b0 = w.budgetPerDay(), n0 = b0.gelir - b0.gider, tz = turizm(w);
  return turler.map((tur): OgeBilgi => {
    const adet = say.get(tur) ?? 0, z = tur === 'z1' ? 1 : tur === 'z2' ? 2 : tur === 'z3' ? 3 : 0;
    const bos: OgeBilgi = { tur, adet, fiyat: null, bakim: null, simdi: null, birDaha: null, boylar: null, turizm: 0, yenileme: 0, not: null, kilit: null };
    if (z) {
      if (!paraVar) return bos;
      const boylar = BINALAR[z as 1 | 2 | 3].map((s) => { const ek = [0, 0, 0]; ek[z - 1] = s.kapasite; return net(w, ek) - n0; });
      return { ...bos, fiyat: 0, bakim: 0, boylar, birDaha: boylar[0], not: b0.doluluk < 1 ? 'calisanAz' : 'issiz' };
    }
    const id = tur as HizmetId, F = HIZMET_FIYAT[id], tek = !!HIZMETLER[id].tek && adet > 0, yer = BILGI.yereBagli.includes(id);
    const kilit = w.isUnlocked('hizmet', id) ? null : kilitNufus('hizmet', id);
    if (!paraVar) return { ...bos, kilit, not: tek ? 'tek' : null };
    let simdi: number | null = null, birDaha: number | null = null, yenileme = 0;
    if (adet) simdi = n0 - net(gorunum(w, new Map([...w.buildings].filter(([, b]) => b.service !== id))));
    if (!tek && !yer) {
      const yeni = { i: -999, j: -999, zone: 0, level: 1, facing: 0, id: Number.MAX_SAFE_INTEGER, service: id } as unknown as Building;
      const s = gorunum(w, new Map(w.buildings).set(-1, yeni), yeni).budgetPerDay();
      birDaha = s.gelir - s.gider - n0; yenileme = s.yenileme - b0.yenileme;
    }
    const t = (F.turizm ?? 0) * TURIZM.gelirCarpan;
    const not: BilgiNot | null = tek ? 'tek' : yer ? 'yer' : t && !tz.bagli ? 'yolYok' : t && tz.sinir ? 'dolu' : t && adet ? 'azalan' : birDaha !== null && birDaha < 0 ? 'gerekli' : null;
    return { tur, adet, fiyat: F.fiyat, bakim: F.bakim, simdi, birDaha, boylar: null, turizm: t, yenileme, not, kilit };
  });
}

/** Bölgenin 2. ve 3. boya çıkmak için istedikleri (bu oyunda geçerli olanlar). */
export const bolgeIster = (w: World, z: 1 | 2 | 3): Ihtiyac[][] => ([2, 3] as const).map((s) => ihtiyaclar(z, s).filter((x) => w.needApplies(x)));

/** Küçük kasabada bakımın belediyeden karşılanan payı (0..1). */
export const bakimIndirimi = (w: World): number => (w.mode === 'serbest' ? 0 : w.budgetPerDay().indirimOran);
