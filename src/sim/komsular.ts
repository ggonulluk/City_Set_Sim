// İsimli komşular (Yaşayan şehir B): tanışma, sıralı rica, teşekkür ve hatıra.
// Saatte en çok bir komşu konuşur (haber balonu tikte yalnızca son haberi gösterir).
import { KOMSULAR, KOMSU_AYAR, type Komsu, type KomsuId, type KomsuKosul } from '../data/komsular';
import { hizmetVar, type HizmetId } from '../data/hizmetler';
import type { SusId } from '../data/suslar';
import type { Cag } from '../data/binalar';
import type { MapType } from '../data/haritalar';

export interface KomsuDurum {
  /** Sıradaki ricanın sırası (istekler.length = hepsi bitti) */
  adim: number;
  /** Rica bu tikten sonra söylenir */
  acik: number;
  /** Rica söylendi, yerine getirilmesi bekleniyor */
  duyuruldu: boolean;
}

export interface KomsuDunya {
  tick: number;
  population: number;
  cag: Cag;
  map: MapType;
  serviceCount(id: HizmetId): number;
  susSay(id: SusId): number;
}

export interface KomsuSoz { komsu: Komsu; tur: 'tanisma' | 'rica' | 'tesekkur'; metin: string }

export function kosulTamam(w: KomsuDunya, k: KomsuKosul): boolean {
  if ('nufus' in k) return w.population >= k.nufus;
  if ('hizmet' in k) return w.serviceCount(k.hizmet) >= k.adet;
  return w.susSay(k.sus) + (k.yaDa ? w.susSay(k.yaDa) : 0) >= k.adet;
}

/** Bu çağda ya da haritada kurulamayan hizmeti isteyen rica atlanır. */
function yapilabilir(w: KomsuDunya, k: KomsuKosul): boolean {
  return !('hizmet' in k) || hizmetVar(k.hizmet, w.cag, w.map);
}

/** Saatlik adım: durumu ilerletir, söylenecek tek sözü döndürür. */
export function komsuSaat(w: KomsuDunya, durum: Map<KomsuId, KomsuDurum>, tikSaat: number): KomsuSoz | null {
  for (const k of KOMSULAR) {
    const d = durum.get(k.id);
    if (!d) {
      if (!yapilabilir(w, k.gelis) || !kosulTamam(w, k.gelis)) continue;
      durum.set(k.id, { adim: 0, acik: w.tick + KOMSU_AYAR.bekle * tikSaat, duyuruldu: false });
      return { komsu: k, tur: 'tanisma', metin: k.tanisma };
    }
    // Bu çağda olmayan hizmeti isteyen rica atlanır; söylenmeden önce zaten karşılanmış rica sorulmaz (hatırası yine verilir)
    while (d.adim < k.istekler.length && (!yapilabilir(w, k.istekler[d.adim].kosul) || (!d.duyuruldu && kosulTamam(w, k.istekler[d.adim].kosul)))) { d.adim++; d.duyuruldu = false; }
    if (d.adim >= k.istekler.length) continue;
    const ist = k.istekler[d.adim];
    if (!d.duyuruldu) {
      if (w.tick < d.acik) continue;
      d.duyuruldu = true;
      return { komsu: k, tur: 'rica', metin: ist.rica };
    }
    if (kosulTamam(w, ist.kosul)) {
      d.adim++;
      d.duyuruldu = false;
      d.acik = w.tick + KOMSU_AYAR.bekle * tikSaat;
      return { komsu: k, tur: 'tesekkur', metin: ist.tesekkur };
    }
  }
  return null;
}

/** Albüm için: tanışılan komşular, açık ricası ve hatıraları. */
export interface KomsuKart { id: KomsuId; ad: string; ikon: string; sesi: 'rehber' | 'haber'; rica: string | null; bitti: boolean; yer: [number, number]; hatiralar: { ikon: string; kisa: string }[] }

export function komsuKartlari(durum: Map<KomsuId, KomsuDurum>, yerOf: (id: KomsuId) => [number, number] = () => [-1, -1]): KomsuKart[] {
  const out: KomsuKart[] = [];
  for (const k of KOMSULAR) {
    const d = durum.get(k.id);
    if (!d) continue;
    const bitti = d.adim >= k.istekler.length;
    out.push({
      id: k.id, ad: k.kisa, ikon: k.ikon, sesi: k.sesi, bitti, yer: yerOf(k.id),
      rica: !bitti && d.duyuruldu ? k.istekler[d.adim].rica : null,
      hatiralar: k.istekler.slice(0, d.adim).map((x) => x.hatira),
    });
  }
  return out;
}

/** Kayıt biçimi: [id, adim, acik, duyuruldu] */
export function komsuKayit(durum: Map<KomsuId, KomsuDurum>): [KomsuId, number, number, 0 | 1][] {
  return [...durum].map(([id, d]) => [id, d.adim, d.acik, d.duyuruldu ? 1 : 0]);
}

export function komsuYukle(v: unknown): Map<KomsuId, KomsuDurum> {
  const m = new Map<KomsuId, KomsuDurum>();
  if (!Array.isArray(v)) return m;
  for (const r of v) {
    if (!Array.isArray(r) || !KOMSULAR.some((k) => k.id === r[0])) continue;
    m.set(r[0] as KomsuId, { adim: Number(r[1]) || 0, acik: Number(r[2]) || 0, duyuruldu: !!r[3] });
  }
  return m;
}
