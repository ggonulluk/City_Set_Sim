import { HAVA } from '../data/hava';
import { HIZMETLER } from '../data/hizmetler';
import { SU } from '../data/su';
import { SU_YONETIM, type SuOneri } from '../data/suYonetim';
import { depoToplama } from './depoCati';
import { suDegisim, suHesap, suKapasite, type SuTesis } from './suYonetim';
import { TICKS_PER_HOUR, type World } from './world';

/** olagan: her ayın ortalama yağışı; kurak: yağış az, Temmuz yağmursuz; yagissiz: hiç yağmasa. */
export type SuSenaryo = 'olagan' | 'kurak' | 'yagissiz';

/** Tahminin başladığı an. `tesis.depo` çatı payıyla. */
export interface SuAn {
  tesis: SuTesis; kapasite: number; toplama: number; orman: boolean;
  /** İçinde bulunulan ay, saat ve o ayın kurak olup olmadığı (sonraki yıllar bilinmez). */
  ay: number; saat: number; kurakAy: boolean;
  /** Şu andan `s` saat sonraki kullanım. */
  istek: (s: number) => number;
}

/** Suyu saat saat ilerletir: her ayın başındaki doluluk ve suyun ilk yetmediği saat (-1: hep yetti). Zar yok, yağışın ortalaması kullanılır. */
export function suYurut(a: SuAn, doluluk: number, saat: number, sen: SuSenaryo): { yol: number[]; eksik: number } {
  const yol = [doluluk], T = SU_YONETIM.tahmin;
  let d = doluluk, eksik = -1;
  for (let s = 0; s < saat; s++) {
    const m = a.saat + s, gun = Math.floor(m / 24), ay = (a.ay + gun) % 12;
    const kurakAy = ay === SU.kurak.ay && (gun === 0 ? a.kurakAy : sen !== 'olagan'), istek = a.istek(s);
    const h = suHesap(a.tesis, a.kapasite, d, istek, ay, kurakAy && m % 24 >= SU.kurak.basSaat);
    if (eksik < 0 && h.uretim < istek * (1 - T.hosgoru)) eksik = s;
    const o = HAVA.ay[ay], pay = kurakAy || sen === 'yagissiz' ? 0 : o.yagis * (sen === 'kurak' ? T.kurakYagis : 1);
    const t = { baraj: a.tesis.baraj, toplama: a.toplama }, f = (tur: 'acik' | 'yagmur' | 'kar') => suDegisim(t, h, d, tur, a.orman, ay);
    const kuru = f('acik');
    d = Math.min(1, Math.max(0, kuru + d + (pay ? pay * ((1 - o.kar) * f('yagmur') + o.kar * f('kar') - kuru) : 0)));
    if ((s + 1) % 24 === 0) yol.push(d);
  }
  return { yol, eksik };
}

/** Kurak yılda bile suyu yetiren en az baraj sayısı: olağan bir yıl, ardından kurak yıl. */
export function barajGerek(a: SuAn): number {
  const T = SU_YONETIM.tahmin;
  for (let n = 0; n < T.enCok; n++) {
    const b: SuAn = { ...a, tesis: { ...a.tesis, baraj: n }, kapasite: a.kapasite + (n - a.tesis.baraj) * SU_YONETIM.baraj.hacim, kurakAy: false };
    const ilk = suYurut(b, SU_YONETIM.yeni, 288, 'olagan');
    if (suYurut(b, ilk.yol[12], 288, 'kurak').eksik < 0) return n;
  }
  return T.enCok;
}

/** 💧 kartının Usta Başkan'daki içeriği. */
export interface SuKarti {
  istek: number; /** Kişi başı günlük litre; küçük şehirde yok. */ litre?: number;
  tesis: SuTesis; kule: number; aritma: number; cekilen: number;
  doluluk: number; /** Yağmur yağmazsa kaç ay yeter; 12 = bir yıl ya da daha uzun, -1 = şu an yetmiyor. */ yeter: number;
  ay: number; olagan: number[]; kurak: number[];
  gerek: number; /** Baraj gerekmiyor ama su kulesi eksik. */ kuleEksik: boolean; oner: SuOneri; barajAcik: boolean; yer: boolean;
  kisinti: 0 | 1 | 2;
}

function suAni(w: World, calisan: boolean, istek: (s: number) => number): SuAn {
  const tesis = w.suTesis(calisan);
  return {
    tesis: { ...tesis, depo: depoToplama(w, calisan) }, kapasite: suKapasite(w.suTesis()), toplama: depoToplama(w),
    orman: w.ormanPayi >= SU.orman.esik, ay: w.ay, saat: Math.floor(w.hour), kurakAy: w.ay === SU.kurak.ay && w.kurakYil, istek,
  };
}

/** Şehre gereken baraj: arıza, sızıntı, kampanya ve kısıntı sayılmaz (geçici), nüfus artışı için pay eklenir. Ucuz olan üç kule kurulmuş sayılır; `gercek`: bugünkü kulelerle. */
export function sehirBarajGerek(w: World, gercek = false): number {
  const istek = w.suIstek * (1 + SU_YONETIM.tahmin.pay);
  const a = suAni(w, false, () => istek);
  return barajGerek({ ...a, tesis: { ...a.tesis, kule: gercek ? a.tesis.kule : Math.max(a.tesis.kule, SU_YONETIM.kuyu) }, ay: 0, saat: 0 });
}

/** Yeni baraj için yer: kıyıda, bölge boyanmamış, şehrin ortasına yakın; yola bitişik olan öne geçer (yol sonradan da çekilebilir). */
export function barajYeri(w: World): [number, number] | null {
  let x = 0, y = 0, n = 0;
  for (const b of w.buildings.values()) { x += b.i; y += b.j; n++; }
  const N = w.size, S = HIZMETLER.baraj.boyut, cx = n ? x / n : N / 2, cy = n ? y / n : N / 2;
  const yolda = (i: number, j: number) => { for (let k = 0; k < S; k++) for (const [a, b] of [[i + k, j - 1], [i + k, j + S], [i - 1, j + k], [i + S, j + k]]) if (w.inBounds(a, b) && w.isRoad(a, b)) return true; return false; };
  const bolgeli = (i: number, j: number) => { for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) if (w.zones[w.idx(i + a, j + b)]) return true; return false; };
  let en: [number, number] | null = null, puan = Infinity;
  // Yakından uzağa: göl hesabı pahalı, uygun yer bulununca daha uzağa bakılmaz
  const aday: [number, number, number][] = [];
  for (let j = 0; j + S <= N; j++) for (let i = 0; i + S <= N; i++) if (!bolgeli(i, j)) aday.push([Math.hypot(i - cx, j - cy), i, j]);
  for (const [u, i, j] of aday.sort((a, b) => a[0] - b[0])) {
    if (u >= puan) break;
    if (!w.canService(i, j, 'baraj')) continue;
    const p = u + (yolda(i, j) ? 0 : SU_YONETIM.tahmin.yolsuz);
    if (p < puan) { puan = p; en = [i, j]; }
  }
  return en;
}

/** Barajın kaplayacağı kareler: duvar, gölü ve küçük deresi (hepsi boş kalmalı). */
export function barajAlani(w: World, i: number, j: number): number[] {
  const S = HIZMETLER.baraj.boyut, g = w.golPlani(i, j), l = new Set<number>([...(g?.g ?? []), ...(g?.s.map(([k]) => k) ?? [])]);
  for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) l.add(w.idx(i + a, j + b));
  return [...l];
}

export function suKarti(w: World): SuKarti {
  const istek = w.supply.su.tuketim, bitis = Math.max(0, (w.kampanyaBitis - w.tick) / TICKS_PER_HOUR), T = SU.kampanya.tasarruf;
  // Kampanya bitince kullanım eski hâline döner; kısıntı oyuncu kaldırana kadar sürer
  const a = suAni(w, true, (s) => (w.kampanya && s >= bitis ? istek / (1 - T) : istek));
  const h = suHesap(a.tesis, a.kapasite, w.baraj, istek, w.ay, w.kurak), kuru = suYurut(a, w.baraj, 288, 'yagissiz').eksik;
  const gerek = sehirBarajGerek(w), baraj = w.suTesis().baraj;
  return {
    istek, ...(w.population >= SU_YONETIM.tahmin.litreNufus ? { litre: Math.round((istek * SU_YONETIM.tahmin.litre) / w.population) } : {}),
    tesis: w.suTesis(), kule: h.kule, aritma: h.aritma, cekilen: h.cekilen,
    doluluk: w.baraj, yeter: kuru < 0 ? 12 : kuru === 0 ? -1 : Math.floor(kuru / 24),
    ay: w.ay, olagan: suYurut(a, w.baraj, 288, 'olagan').yol, kurak: suYurut(a, w.baraj, 288, 'kurak').yol,
    gerek, kuleEksik: gerek <= baraj && sehirBarajGerek(w, true) > baraj, oner: w.suOner(), barajAcik: w.isUnlocked('hizmet', 'baraj'), yer: gerek > baraj && !!barajYeri(w), kisinti: w.suKisinti,
  };
}
