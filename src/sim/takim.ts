import { BINALAR } from '../data/binalar';
import { YETERLI } from '../data/hizmetler';
import { SPORLAR, SPOR_SIRASI, TAKIM_ADLARI, TAKIM_OKUL_PAYI, type SporId, type TakimEngel } from '../data/takim';
import type { Building, World } from './world';

export interface Takim {
  /** Şartlar tamken geçen saat (şart bozulursa durur, silinmez). */
  saat: number;
  /** Takım adı: TAKIM_ADLARI sırası, 1'den. 0: takım daha kurulmadı. */
  ad: number;
  /** Kuruldu haberi bekliyor. */
  haber: boolean;
}

export interface TakimSart {
  /** Tesisin çevresinde oturan kişi. */
  kisi: number;
  tesis: boolean;
  sporcu: boolean;
  okul: boolean;
  /** İlk eksik; null: hepsi tamam, çocuklar çalışıyor. */
  engel: TakimEngel | null;
}

export interface TakimBilgi extends TakimSart {
  spor: SporId;
  ad: string | null;
  adNo: number;
  gereken: number;
  /** Çalışılan ve gereken ay. */
  ay: number;
  hedef: number;
  /** 0..1 */
  ilerleme: number;
  /** Öteki takımların kullandığı ad sıraları. */
  dolu: number[];
}

/** Bir oyun günü (bir ay) kaç saat. */
const GUN_SAAT = 24;

export const sporOf = (b: Building | undefined): SporId | null => SPOR_SIRASI.find((s) => SPORLAR[s].tesis === b?.service) ?? null;

/** Bu tesiste takım kurmanın şartları. Saf: yalnızca okur. */
export function takimSart(w: World, b: Building, spor: SporId): TakimSart {
  const S = SPORLAR[spor], R = S.yaricap, x = b.i + (b.w ?? 1) / 2, z = b.j + (b.d ?? b.w ?? 1) / 2;
  let kisi = 0, okullu = 0;
  for (let j = Math.max(0, Math.floor(z - R)); j < Math.min(w.size, z + R); j++)
    for (let i = Math.max(0, Math.floor(x - R)); i < Math.min(w.size, x + R); i++) {
      if (Math.hypot(i + 0.5 - x, j + 0.5 - z) > R) continue;
      const e = w.buildings.get(w.idx(i, j));
      if (!e || e.zone !== 1 || e.service) continue;
      const n = BINALAR[1][e.level - 1].kapasite;
      kisi += n;
      if (w.coverageAt(i, j, 'egitim') >= YETERLI) okullu += n;
    }
  const bagli = w.serviceConnected(b), kis = spor === 'yuzme' && !w.yazAcik;
  const lise = !S.okul || [...w.buildings.values()].some((o) => o.service && S.okul!.includes(o.service) && w.serviceConnected(o));
  const sporcu = kisi >= S.kisi, okul = lise && kisi > 0 && okullu >= kisi * TAKIM_OKUL_PAYI;
  return {
    kisi, tesis: bagli && !kis, sporcu, okul,
    engel: !bagli ? 'yol' : !sporcu ? 'sporcu' : !lise ? 'lise' : !okul ? 'okul' : kis ? 'kis' : null,
  };
}

/** Tesis kartının takım bölümü; spor tesisi değilse null. */
export function takimBilgi(w: World, b: Building | undefined): TakimBilgi | null {
  const spor = sporOf(b);
  if (!b || !spor) return null;
  const t = w.takimlar.get(spor), S = SPORLAR[spor], saat = t?.saat ?? 0;
  return {
    ...takimSart(w, b, spor), spor, adNo: t?.ad ?? 0, ad: t?.ad ? TAKIM_ADLARI[t.ad - 1] : null, gereken: S.kisi,
    ay: Math.min(S.ay, Math.floor(saat / GUN_SAAT)), hedef: S.ay, ilerleme: Math.min(1, saat / (S.ay * GUN_SAAT)),
    dolu: [...w.takimlar].filter(([s, o]) => s !== spor && o.ad).map(([, o]) => o.ad),
  };
}

/** Boş ilk ad: şehrin tohumundan başlar; rastgele sayı harcamaz. */
function bosAd(w: World, spor: SporId): number {
  const n = TAKIM_ADLARI.length, dolu = new Set([...w.takimlar.values()].map((t) => t.ad));
  for (let k = 0; k < n; k++) {
    const no = ((Math.abs(w.seed) + SPOR_SIRASI.indexOf(spor) * 3 + k) % n) + 1;
    if (!dolu.has(no)) return no;
  }
  return 1;
}

/** Saatte bir: şartı tamam sporlarda çalışma ilerler. Dönen: bu saat kurulan takımlar. */
export function takimSaat(w: World): SporId[] {
  const kurulan: SporId[] = [], tesisler = new Map<SporId, Building[]>();
  for (const b of w.buildings.values()) {
    const s = sporOf(b);
    if (s && !w.takimlar.get(s)?.ad) tesisler.set(s, [...(tesisler.get(s) ?? []), b]);
  }
  for (const [s, l] of tesisler) {
    if (!l.some((b) => takimSart(w, b, s).engel === null)) continue;
    const t = w.takimlar.get(s) ?? { saat: 0, ad: 0, haber: false };
    w.takimlar.set(s, t);
    if (++t.saat < SPORLAR[s].ay * GUN_SAAT) continue;
    t.ad = bosAd(w, s); t.haber = true;
    kurulan.push(s);
  }
  return kurulan;
}

/** Takımın adını listeden değiştir; başka takımınkiyse olmaz. */
export function takimAdi(w: World, spor: SporId, no: number): boolean {
  const t = w.takimlar.get(spor);
  if (!t?.ad || t.ad === no || !TAKIM_ADLARI[no - 1] || [...w.takimlar.values()].some((o) => o.ad === no)) return false;
  t.ad = no;
  return true;
}

export const takimKayit = (m: Map<SporId, Takim>): [string, number, number, number][] => [...m].map(([s, t]) => [s, t.saat, t.ad, t.haber ? 1 : 0]);

export function takimYukle(v: unknown): Map<SporId, Takim> {
  const m = new Map<SporId, Takim>();
  if (!Array.isArray(v)) return m;
  for (const r of v) {
    if (!Array.isArray(r) || !SPOR_SIRASI.includes(r[0])) continue;
    const ad = Number(r[2]) || 0;
    m.set(r[0], { saat: Math.max(0, Number(r[1]) || 0), ad: TAKIM_ADLARI[ad - 1] ? ad : 0, haber: !!r[3] });
  }
  return m;
}
