import { EKONOMI } from '../data/ekonomi';
import { BUTCE_NEDEN, type ButceNedenId } from '../data/butceRapor';

/** Günlük bütçe tahmini (`World.budgetPerDay`). `bakim` indirimsiz; `gider` = bakim − indirim + yol. */
export interface ButceGun {
  gelir: number; gider: number;
  /** Üç kalemin toplamı. */
  vergi: number; calisan: number; isyeri: number; alisveris: number;
  /** Depoda bekleyen mal yüzünden eksilen iş yeri vergisi (SORULAR 170); `isyeri` bu düşülmüş hâlidir. */
  depo: number;
  turizm: number; bakim: number; indirim: number; indirimOran: number; yol: number;
  /** Oyuncunun yönettiği otobüslerin gideri (SORULAR 233). */
  otobus: number;
  kargo: number; gemi: number; ucus: number; pazar: number; takim: number; gise: number; giseKademe: number;
  /** SORULAR 199: işlerin dolu oranı, depoda kalan malın payı, bir dükkân işine düşen alışveriş vergisi (bina kartı bunları kullanır). */
  doluluk: number; kayip: number; isAlisveris: number;
  /** SORULAR 255: devlet payı, yenileme payı ve üç vergi kaleminin çarpanları (basit ekonomide 0, 0, 1). */
  devlet: number; yenileme: number; eko: { calisan: number; isyeri: number; alisveris: number; fabrika: number; bekleyen: number };
  /** Dış ticaret: dışarı satılan malın vergisi (bekletilenin satışı içinde) ve dışarıdan alınanın parası. */
  disSatis: number; stokSatis: number; ithalat: number;
  /** Sosyal yardım gideri ve alışverişten vergi olarak dönen kısmı (alisveris içinde). */
  yardim: number; yardimDonus: number;
  /** Teşvik: dükkânların ve fabrikaların iş yeri vergisi (fabrikada dışarı satış içinde) ve bunlardan vazgeçilen. */
  sektor: Record<2 | 3, number>; tesvik: number;
  /** Satılan arsaların altyapı payı (SORULAR 315). */
  arsa: number;
  /** Kişi ya da iş başına aylık vergi: ev, dükkân, fabrika. */
  birim: number[];
  /** Net eksiyse en büyük neden. */
  neden: ButceNedenId | null;
}

/** Not 144: vergi üç kalem; hepsi kademe çarpanıyla. */
export interface VergiKalem { calisan: number; isyeri: number; alisveris: number; toplam: number; calisanSay: number; depo: number; doluluk: number; fabrika: number }

/**
 * Saf: nüfus, dükkân işi, fabrika işi, hizmet işi → üç kalem (günlük). `kapaliC/I`: olay yüzünden kapalı yerlerin işi
 * (SORULAR 164): yalnızca iş yeri vergisi eksilir; çalışanlar başka yere kaymaz, işsiz de sayılmaz.
 * `kayip`: depoda bekleyen mal yüzünden fabrika payından düşen oran (SORULAR 170).
 * `ekI`: organize sanayinin ek kazancı, fabrika işi cinsinden (SORULAR 176); yeni iş sayılmaz.
 * `ekC`: çarşının ek kazancı, dükkân işi cinsinden; o da yeni iş sayılmaz.
 */
export function vergiKalemleri(pop: number, jobsC: number, jobsI: number, jobsS: number, carpan: number, kapaliC = 0, kapaliI = 0, ekI = 0, kayip = 0, ekC = 0): VergiKalem {
  const V = EKONOMI.vergi;
  const jobs = jobsC + jobsI + jobsS;
  const calisanSay = Math.min(pop, jobs);
  const doluluk = jobs > 0 ? calisanSay / jobs : 0;
  const calisan = (calisanSay * V.calisan + (pop - calisanSay) * V.issiz) * carpan;
  const fabrika = (jobsI - kapaliI + ekI) * V.sanayi * doluluk * carpan, depo = fabrika * kayip;
  const isyeri = (jobsC - kapaliC + ekC) * V.ticaret * doluluk * carpan + fabrika - depo;
  const alisveris = Math.min(pop, jobsC * V.musteri) * V.alisveris * carpan;
  return { calisan, isyeri, alisveris, toplam: calisan + isyeri + alisveris, calisanSay, depo, doluluk, fabrika: fabrika - depo };
}

/** Saf: küçük kasaba indirimi oranı (0..oran): bakımın bu payını belediye karşılar. */
export function kasabaIndirimi(pop: number): number {
  const I = EKONOMI.indirim;
  if (pop <= I.nufus) return I.oran;
  if (pop >= I.bitis) return 0;
  return I.oran * (1 - (pop - I.nufus) / (I.bitis - I.nufus));
}

/** Saf: bütçe eksideyse en büyük neden (Not 144); artıdaysa null. */
export function butceNedeni(net: number, pop: number, jobsC: number, jobsI: number, jobsS: number): ButceNedenId | null {
  if (net >= 0) return null;
  const N = BUTCE_NEDEN, jobs = jobsC + jobsI + jobsS;
  if (pop > 0 && jobs < pop * N.isAz) return 'isBekliyor';
  if (jobsC + jobsI > 0 && pop < (jobsC + jobsI) * N.calisanAz) return 'calisanBekliyor';
  if (pop >= N.dukkanNufus && jobsC * EKONOMI.vergi.musteri < pop * N.dukkanAz) return 'dukkanYok';
  return 'bakimBuyuk';
}
