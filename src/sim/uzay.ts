import { dilimHava, firtinaDilimi } from './firtina';
import { ASAMALAR, FIRLATMA, UYDU_RENK, UZAY, UZAY_METIN, type AsamaId, type RampaEngel, type UzayEngel } from '../data/uzay';
import { HAVA, type HavaTur } from '../data/hava';
import { SU } from '../data/su';
import type { Hava } from './hava';
import type { Building, World } from './world';

/** Uydu yapımı (SORULAR 207). Merkez yıkılsa da silinmez: yeniden kurulunca kaldığı yerden sürer. */
export interface Uzay {
  /** Biten aşama sayısı; ASAMALAR.length: uydu hazır. */
  asama: number;
  /** Süren aşamada geçen pay (0..1); null: aşama başlatılmadı. */
  pay: number | null;
  /** UYDU_RENK sırası. */
  renk: number;
  /** Bekleyen haber: 0 yok, n: n. aşama bitti. */
  haber: number;
  /** Uydu gönderildi. */
  gokte: boolean;
  /** Kurak yaz uyarısı verilen gün (ayda bir gün: aynı ayda ikinci kez söylenmez). */
  kurakGun: number;
}
export const yeniUzay = (): Uzay => ({ asama: 0, pay: null, renk: 0, haber: 0, gokte: false, kurakGun: 0 });

export interface TahminDilim { /** 0-3: UZAY_KART.dilim */ sira: number; /** AYLAR sırası */ ay: number; tur: HavaTur; yeniAy: boolean; /** Bu dilimde fırtına var (SORULAR 262). */ firtina: boolean }

/**
 * Hava tahmini: şimdiki dilim ve sıradaki `n` dilim. Hava tohumdan hesaplandığı için tahmin her zaman tutar;
 * kural world.hava ile aynı olmalı (kurak yaz yağmuru siler). Saf.
 */
export function havaTahmini(w: World, n = 4): TahminDilim[] {
  const D = 24 / HAVA.dilim, ilk = (w.day - 1) * D + Math.floor(w.hour / HAVA.dilim);
  return Array.from({ length: n + 1 }, (_, k) => {
    const dilim = ilk + k, gun = Math.floor(dilim / D) + 1;
    return { sira: dilim % D, ...dilimHava(w, dilim), yeniAy: gun !== w.day, firtina: firtinaDilimi(w, dilim) };
  });
}
/** Kurak ay bir sonraki aysa: kurak geçecek mi. Başka ayda null. */
export const kurakTahmini = (w: World): boolean | null => (w.uzay.gokte && w.ay === SU.kurak.ay - 1 ? w.kurakYilGun(w.day + 1) : null);

export interface UzayBilgi extends Uzay {
  /** Sıradaki ya da süren aşama; null: uydu hazır. */
  simdi: AsamaId | null;
  engel: UzayEngel | null;
  bedel: number;
  /** Uydu hazır ama rampa yok. */
  rampaGerek: boolean;
  /** Uydu gökteyken: şimdi ve sıradaki dört dilim (hava olayları kapalıysa boş). */
  tahmin: TahminDilim[];
  /** Haziranda: gelecek ay kurak mı; başka ayda null. */
  kurak: boolean | null;
  /** Kartta yazan ve okunan cümle. */
  metin: string;
}

export const merkezOf = (w: World): Building | undefined => [...w.buildings.values()].find((b) => b.service === 'teknoloji');
export const universiteVar = (w: World): boolean => [...w.buildings.values()].some((b) => b.service === 'universite' && w.serviceConnected(b));
export const rampaOlan = (w: World): Building | undefined => [...w.buildings.values()].find((b) => b.service === 'firlatma');
const uyduHazir = (w: World): boolean => w.uzay.asama >= ASAMALAR.length;
const sure = (w: World): number => (w.events.yas === 'kucuk' ? UZAY.saatKucuk : UZAY.saat);

export function uzayEngel(w: World, b: Building): UzayEngel | null {
  if (!w.serviceConnected(b)) return 'yol';
  if (!universiteVar(w)) return 'universite';
  const x = b.i + (b.w ?? 1) / 2, z = b.j + (b.d ?? b.w ?? 1) / 2;
  if (!w.hasSupply(b, 'elektrik') || w.events.karanlik.some(([a, c, r]) => Math.hypot(a - x, c - z) <= r)) return 'elektrik';
  return null;
}

const hazirSoz = (w: World): string => (w.uzay.gokte ? UZAY_METIN.gokte : rampaOlan(w) ? UZAY_METIN.rampada : UZAY_METIN.hazir);

/** Seçili bina teknoloji merkeziyse kartı. Saf. */
export function uzayBilgi(w: World, b: Building | undefined, havaKapali = false): UzayBilgi | null {
  if (b?.service !== 'teknoloji') return null;
  const tahmin = w.uzay.gokte && !havaKapali ? havaTahmini(w) : [];
  const u = w.uzay, simdi = ASAMALAR[u.asama] ?? null, engel = simdi ? uzayEngel(w, b) : null;
  return {
    ...u, simdi, engel, bedel: w.mode === 'serbest' ? 0 : UZAY.bedel, rampaGerek: !simdi && !u.gokte && !rampaOlan(w), tahmin, kurak: kurakTahmini(w),
    metin: u.gokte ? (tahmin.length ? UZAY_METIN.tahmin[tahmin[1].tur] : UZAY_METIN.havaKapali) : !simdi ? hazirSoz(w) : engel ? UZAY_METIN.engel[engel] : u.pay === null ? UZAY_METIN.sirada[simdi] : UZAY_METIN.suruyor[simdi],
  };
}

/** Sıradaki aşamayı başlat. 'yok': başlatılacak bir şey yok. */
export function uzayBasla(w: World): 'basladi' | 'para' | 'yok' | UzayEngel {
  const b = merkezOf(w), u = w.uzay;
  if (!b || u.pay !== null || u.asama >= ASAMALAR.length) return 'yok';
  const engel = uzayEngel(w, b);
  if (engel) return engel;
  if (!w.pay(UZAY.bedel, 'uydu')) { w.refused = null; return 'para'; }
  u.pay = 0;
  return 'basladi';
}

export function uzayRenk(w: World, no: number): boolean {
  if (!UYDU_RENK[no] || w.uzay.renk === no || w.uzay.gokte) return false;
  w.uzay.renk = no;
  return true;
}

/** Saatte bir. Bu saat biten aşama (yoksa null). */
export function uzaySaat(w: World): AsamaId | null {
  const u = w.uzay;
  if (u.pay === null) return null;
  const b = merkezOf(w);
  if (!b || uzayEngel(w, b)) return null; // bekler, geri gitmez
  u.pay += 1 / sure(w);
  if (u.pay < 1 - 1e-6) return null;
  u.pay = null;
  u.haber = ++u.asama;
  return ASAMALAR[u.asama - 1];
}

export const uzayHaberi = (w: World): string => {
  const n = w.uzay.haber;
  return n >= ASAMALAR.length ? `${UZAY_METIN.bitti.deneme} ${hazirSoz(w)}` : UZAY_METIN.bitti[ASAMALAR[n - 1]];
};

/** Roket rampada görünüyor mu: uydu bitti, daha gönderilmedi. */
export const roketRampada = (w: World): boolean => uyduHazir(w) && !w.uzay.gokte && !!rampaOlan(w);

export interface RampaBilgi {
  rampa: true;
  uydu: boolean; yol: boolean; gok: boolean;
  gokte: boolean; merkez: boolean; asama: number; renk: number;
  engel: RampaEngel | null;
  metin: string;
}

/** Fırlatma rampasının kartı. hava: ekranda görünen hava (oyuncu havayı kapattıysa açık; o zaman yağış bekletmez). Saf. */
export function rampaBilgi(w: World, b: Building | undefined, hava: Pick<Hava, 'yagmur' | 'kar'>): RampaBilgi | null {
  if (b?.service !== 'firlatma') return null;
  const u = w.uzay, uydu = uyduHazir(w), yol = w.serviceConnected(b), gece = w.hour < FIRLATMA.saatBas || w.hour >= FIRLATMA.saatSon, yagis = hava.yagmur > 0.05 || hava.kar > 0.05;
  const engel: RampaEngel | null = u.gokte ? null : !uydu ? 'uydu' : !yol ? 'yol' : gece ? 'gece' : yagis ? 'yagis' : null;
  return { rampa: true, uydu, yol, gok: !gece && !yagis, gokte: u.gokte, merkez: !!merkezOf(w), asama: u.asama, renk: u.renk, engel, metin: u.gokte ? (merkezOf(w) ? UZAY_METIN.gorevde : UZAY_METIN.gokte) : engel ? UZAY_METIN.rampa[engel] : UZAY_METIN.hazirMisin };
}

/** Uyduyu gönder. Durum hemen değişir: kalkışın ortasında oyun kapansa da emek kaybolmaz. */
export function uzayFirlat(w: World, hava: Pick<Hava, 'yagmur' | 'kar'>): boolean {
  const g = rampaBilgi(w, rampaOlan(w), hava);
  if (!g || g.engel || g.gokte) return false;
  w.uzay.gokte = true;
  w.uzay.haber = 0;
  return true;
}

export type UzayKayit = [asama: number, pay: number, renk: number, haber: number, gokte?: 1, kurakGun?: number];
/** Hiç başlanmadıysa kayda yazılmaz. */
export const uzayKayit = (u: Uzay): UzayKayit | null => (u.asama || u.pay !== null || u.renk ? [u.asama, u.pay ?? -1, u.renk, u.haber, ...(u.gokte ? [1 as const, u.kurakGun] : [])] as UzayKayit : null);
export function uzayYukle(v: unknown): Uzay {
  const u = yeniUzay();
  if (!Array.isArray(v)) return u;
  const say = (x: unknown, enCok: number) => Math.min(enCok, Math.max(0, Number(x) | 0));
  u.asama = say(v[0], ASAMALAR.length);
  u.pay = u.asama < ASAMALAR.length && Number(v[1]) >= 0 ? Math.min(1, Number(v[1])) : null;
  u.renk = say(v[2], UYDU_RENK.length - 1);
  u.haber = say(v[3], u.asama);
  u.gokte = u.asama >= ASAMALAR.length && v[4] === 1;
  u.kurakGun = Math.max(0, Number(v[5]) | 0);
  return u;
}
