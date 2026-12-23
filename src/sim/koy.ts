import { KOY, KOY_IHTIYAC, type KoyIhtiyacId } from '../data/koy';
import { YETERLI, type HizmetId, type Kapsam } from '../data/hizmetler';
import { BINALAR } from '../data/binalar';
import type { Building, World } from './world';

/** Bir köy: aralarında en çok KOY.yaricap kare olan kırsal bölge kareleri (SORULAR 167, muhtarlık kartı). */
export interface Koy {
  kareler: number[];
  /** Köy karelerinin ortasına en yakın kare. */
  merkez: [number, number];
}

/** 'yolsuz': köyde var ama yola bağlı değil. 'kilitli': şehir henüz küçük. */
export type KoyDurum = 'var' | 'yolsuz' | 'kilitli' | 'yok';
export interface KoyIhtiyac {
  id: KoyIhtiyacId;
  durum: KoyDurum;
  /** Köyün kendi binası (yoksa null; şehirdeki bina yetişiyorsa durum yine 'var'). */
  bina: Building | null;
}
export interface KoyBilgi {
  koy: Koy;
  kisi: number;
  /** Köydeki tarım yapıları (olmayan yazılmaz). */
  tarim: { id: HizmetId; adet: number }[];
  /** Ambarın doluluğu; köyde ambar yoksa null. */
  ambar: 0 | 1 | 2 | null;
  ihtiyac: KoyIhtiyac[];
  tamam: boolean;
}

/** Köyün karesi: kırsal bölge ya da kırsal alana kurulmuş hizmet binasının altı (bina kurulunca bölge silinir, köy bölünmesin). */
const koyunKaresi = (w: World, k: number): boolean => w.koyKaresi(k) || (w.density[k] === 2 && !!w.buildingAt(k % w.size, Math.floor(k / w.size))?.service);

/** Haritadaki bütün köyler. */
export function koyler(w: World): Koy[] {
  const n = w.size, r = KOY.yaricap, gorulen = new Uint8Array(n * n), out: Koy[] = [];
  for (let s = 0; s < n * n; s++) {
    if (gorulen[s] || !w.koyKaresi(s)) continue;
    const kareler = [s];
    gorulen[s] = 1;
    for (let q = 0; q < kareler.length; q++) {
      const i = kareler[q] % n, j = Math.floor(kareler[q] / n);
      for (let y = Math.max(0, j - r); y <= Math.min(n - 1, j + r); y++) for (let x = Math.max(0, i - r); x <= Math.min(n - 1, i + r); x++) {
        const k = y * n + x;
        if (!gorulen[k] && koyunKaresi(w, k)) { gorulen[k] = 1; kareler.push(k); }
      }
    }
    const cx = kareler.reduce((t, k) => t + (k % n), 0) / kareler.length, cz = kareler.reduce((t, k) => t + Math.floor(k / n), 0) / kareler.length;
    const uz = (k: number) => Math.hypot(k % n - cx, Math.floor(k / n) - cz);
    const m = kareler.reduce((en, k) => (uz(k) < uz(en) ? k : en));
    out.push({ kareler, merkez: [m % n, Math.floor(m / n)] });
  }
  return out;
}

/** Binaya en yakın köy (KOY.yaricap içinde); yoksa null. */
export function koyOf(w: World, b: Building): Koy | null {
  const n = w.size, W = b.w ?? 1, D = b.d ?? W;
  let en: Koy | null = null, enAz = KOY.yaricap + 1;
  for (const koy of koyler(w)) for (const k of koy.kareler) {
    const i = k % n, j = Math.floor(k / n);
    const u = Math.max(b.i - i, i - (b.i + W - 1), b.j - j, j - (b.j + D - 1), 0);
    if (u < enAz) { enAz = u; en = koy; }
  }
  return en;
}

/** Köy ve çevresi (KOY.yaricap): buraya değen yapı köyündür (tarım kuralıyla aynı). */
function cevre(w: World, koy: Koy): Uint8Array {
  const n = w.size, r = KOY.yaricap, m = new Uint8Array(n * n);
  for (const k of koy.kareler) {
    const i = k % n, j = Math.floor(k / n);
    for (let y = Math.max(0, j - r); y <= Math.min(n - 1, j + r); y++) for (let x = Math.max(0, i - r); x <= Math.min(n - 1, i + r); x++) m[y * n + x] = 1;
  }
  return m;
}
function deger(w: World, m: Uint8Array, i: number, j: number, W: number, D: number): boolean {
  for (let y = j; y < j + D; y++) for (let x = i; x < i + W; x++) if (w.inBounds(x, y) && m[w.idx(x, y)]) return true;
  return false;
}

/** Şehirdeki bina köyün bütün evlerine yetişiyorsa ikincisi istenmez (ev kartıyla çelişmesin). */
const KAPSAM_OF: Partial<Record<KoyIhtiyacId, Kapsam>> = { okul: 'egitim', itfaiye: 'yangin', polis: 'guvenlik' };

/** Muhtarlığın köyü; köyde değilse null. Saf: yalnızca okur. */
export function koyBilgi(w: World, muhtar: Building): KoyBilgi | null {
  const koy = koyOf(w, muhtar);
  if (!koy) return null;
  const n = w.size, m = cevre(w, koy), evler: Building[] = [], icinde = new Map<HizmetId, Building[]>();
  for (const k of koy.kareler) {
    const b = w.buildingAt(k % n, Math.floor(k / n));
    if (b?.zone === 1) evler.push(b);
  }
  for (const b of w.buildings.values()) {
    if (!b.service || !deger(w, m, b.i, b.j, b.w ?? 1, b.d ?? b.w ?? 1)) continue;
    if (KOY.kirsalModel.includes(b.service) && !w.koyHizmeti(b)) continue; // yandaki şehrin okulu köyün değil
    const l = icinde.get(b.service);
    if (l) l.push(b); else icinde.set(b.service, [b]);
  }
  const ihtiyac = KOY_IHTIYAC.map((id): KoyIhtiyac => {
    const l = icinde.get(id) ?? [], kap = KAPSAM_OF[id], bagli = l.find((b) => w.serviceConnected(b));
    const yetisir = !!kap && evler.length > 0 && evler.every((e) => w.coverageAt(e.i, e.j, kap) >= YETERLI);
    const durum: KoyDurum = bagli || yetisir ? 'var' : l.length ? 'yolsuz' : w.isUnlocked('hizmet', id) ? 'yok' : 'kilitli';
    return { id, durum, bina: bagli ?? l[0] ?? null };
  });
  return {
    koy,
    kisi: evler.reduce((t, b) => t + BINALAR[1][b.level - 1].kapasite, 0),
    tarim: KOY.tarim.flatMap((id) => { const adet = icinde.get(id)?.length ?? 0; return adet ? [{ id, adet }] : []; }),
    ambar: icinde.has('ambar') ? w.ambarDurum() : null,
    ihtiyac,
    tamam: ihtiyac.every((x) => x.durum === 'var'),
  };
}

/**
 * Bu yapının köyde kurulabileceği kareler: oraya dokununca kurulur ve köyün sayılır.
 * Önce yola bağlanacak yerler (kurulan bina çalışsın), onların içinde köy bölgesini yemeyenler: bina kurulan kare bölgeden
 * çıkar, köyün ortasına kurulan her yapı köyü küçültürdü.
 */
export function koyYerleri(w: World, koy: Koy, id: KoyIhtiyacId): number[] {
  const n = w.size, m = cevre(w, koy), aday: { k: number; bagli: boolean; yer: number }[] = [];
  for (let k = 0; k < n * n; k++) {
    if (!m[k]) continue;
    const y = w.hizmetYeri(k % n, Math.floor(k / n), id);
    if (y.why || (KOY.kirsalModel.includes(id) && !w.kirsalda(y.i, y.j, y.w, y.d))) continue;
    let yer = 0;
    for (let b = y.j; b < y.j + y.d; b++) for (let a = y.i; a < y.i + y.w; a++) if (w.koyKaresi(w.idx(a, b))) yer++;
    aday.push({ k, yer, bagli: w.serviceConnected({ id: -1, i: y.i, j: y.j, w: y.w, d: y.d, zone: 0, level: 1, service: id, facing: 0, variant: 0, bornTick: 0 }) });
  }
  const b = aday.some((x) => x.bagli) ? aday.filter((x) => x.bagli) : aday, enAz = Math.min(...b.map((x) => x.yer));
  return b.filter((x) => x.yer === enAz).map((x) => x.k);
}

/** Kareler içinde verilen noktaya en yakın olan (kamera oraya gider). */
export function enYakinKare(kareler: number[], n: number, [i, j]: [number, number]): [number, number] | null {
  if (!kareler.length) return null;
  const uz = (k: number) => Math.hypot(k % n - i, Math.floor(k / n) - j);
  const k = kareler.reduce((en, x) => (uz(x) < uz(en) ? x : en));
  return [k % n, Math.floor(k / n)];
}

export interface TamamKoyler {
  /** Köyü tamam olan muhtarlıklar (bina anahtarı). */
  muhtar: Set<number>;
  /** O köylerin tarım yapıları (bina anahtarı): KOY.tamamVerim kadar ürün verir. */
  tarim: Set<number>;
}

/** Tamamlanmış köyler (SORULAR 167, 2. adım). Muhtarlığı olmayan köyde oyun sessiz kalır, ödül de yok. */
export function tamamKoyler(w: World): TamamKoyler {
  const o: TamamKoyler = { muhtar: new Set(), tarim: new Set() };
  for (const [key, b] of w.buildings) {
    if (b.service !== 'belediye' || !w.koyHizmeti(b)) continue;
    const g = koyBilgi(w, b);
    if (!g?.tamam) continue;
    o.muhtar.add(key);
    const m = cevre(w, g.koy);
    for (const [k, t] of w.buildings) if (t.service && KOY.tarim.includes(t.service) && deger(w, m, t.i, t.j, t.w ?? 1, t.d ?? t.w ?? 1)) o.tarim.add(k);
  }
  return o;
}
