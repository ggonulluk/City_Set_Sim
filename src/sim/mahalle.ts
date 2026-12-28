import type { Building, World } from './world';
import { YETERLI } from '../data/hizmetler';
import { MAHALLE as M, MAHALLE_METIN, MAHALLE_SIRASI, type MahalleOlcut } from '../data/mahalle';
import { DOGA } from '../data/refah';
import { evlerOf, yakinlik, yesilIzgara } from './refah';

export interface Mahalle {
  /** Mahalle sütun ve satırı (kenar karelik ızgarada). */
  mi: number; mj: number;
  /** Ortadaki ev (kamera için). */
  i: number; j: number;
  ev: number;
  /** Ölçüt başına tutan ev payı (0..1). */
  pay: Record<MahalleOlcut, number>;
  gecen: MahalleOlcut[];
  yildiz: number;
  /** Not 112: oyuncunun plan bölgesi (numara); yoksa 8×8 parça. */
  plan?: number;
}

/** Evi yeterli olan mahallelerin puanı (Not 104). Saf: yalnızca dünyayı okur. */
export function mahalleler(w: World): Mahalle[] {
  const N = w.size, K = M.kenar;
  const is = new Uint8Array(N * N), fab = new Uint8Array(N * N);
  for (const b of w.buildings.values()) {
    if (b.service) continue;
    if (b.zone === 2 || b.zone === 3) is[b.j * N + b.i] = 1;
    if (b.zone === 3) fab[b.j * N + b.i] = 1;
  }
  const isYakin = yakinlik(N, is), fabYakin = yakinlik(N, fab), yesil = yakinlik(N, yesilIzgara(w));
  const gruplar = new Map<number, Building[]>();
  const MW = Math.ceil(N / K);
  // Not 112: evi yeterli plan bölgesi kendi mahallesidir (anahtar eksi numara); kalan evler 8×8 parçalarda
  const evler = evlerOf(w), plan = w.plan.kare, planEv = new Map<number, number>();
  for (const h of evler) { const no = plan[h.j * N + h.i]; if (no) planEv.set(no, (planEv.get(no) ?? 0) + 1); }
  for (const h of evler) {
    const no = plan[h.j * N + h.i];
    const k = no && planEv.get(no)! >= M.enAzEv ? -no : Math.floor(h.j / K) * MW + Math.floor(h.i / K);
    let g = gruplar.get(k);
    if (!g) gruplar.set(k, (g = []));
    g.push(h);
  }
  const out: Mahalle[] = [];
  for (const [k, evler] of gruplar) {
    if (evler.length < M.enAzEv) continue;
    const say: Record<MahalleOlcut, number> = { karisim: 0, hizmet: 0, yesil: 0, sessiz: 0 };
    for (const h of evler) {
      if (isYakin(h.i, h.j, M.isYaricap)) say.karisim++;
      if (w.coverageAt(h.i, h.j, 'egitim') >= YETERLI && w.coverageAt(h.i, h.j, 'saglik') >= YETERLI) say.hizmet++;
      if (yesil(h.i, h.j, DOGA.yaricap)) say.yesil++;
      if (!fabYakin(h.i, h.j, M.fabrikaYaricap)) say.sessiz++;
    }
    const pay = Object.fromEntries(MAHALLE_SIRASI.map((o) => [o, say[o] / evler.length])) as Record<MahalleOlcut, number>;
    const gecen = MAHALLE_SIRASI.filter((o) => pay[o] >= (o === 'sessiz' ? M.sessizPay : M.pay));
    const orta = evler.reduce((a, b) => a + b.i, 0) / evler.length, ortj = evler.reduce((a, b) => a + b.j, 0) / evler.length;
    const merkez = evler.reduce((a, b) => (Math.hypot(b.i - orta, b.j - ortj) < Math.hypot(a.i - orta, a.j - ortj) ? b : a));
    const yer = k < 0 ? { mi: -1, mj: -1, plan: -k } : { mi: k % MW, mj: Math.floor(k / MW) };
    out.push({ ...yer, i: merkez.i, j: merkez.j, ev: evler.length, pay, gecen, yildiz: M.yildiz[gecen.length] });
  }
  // Önce plan bölgeleri (numara sırası), sonra kuzeybatıdan güneydoğuya parçalar: numaralar kararlı kalsın
  return out.sort((a, b) => (a.plan ?? 99) - (b.plan ?? 99) || a.mj - b.mj || a.mi - b.mi);
}

/** Haritadaki yıldız etiketinin boyu (piksel): tam (üç yıldız + eksik simge) ve kısa (yalnızca kazanılan yıldızlar). */
export const ETIKET = { tam: 104, kisa: 62, boy: 30 };

/**
 * Hangi etiketler, hangi boyda (Not 104). Hepsi sığıyorsa tam; sığmıyorsa kısa boy ve hâlâ üst üste binenlerden
 * çok evli olan kalır (yakınlaşınca ötekiler de görünür). Saf.
 */
export function etiketSec<T extends { x: number; y: number; ev: number }>(l: T[]): { kisa: boolean; list: T[] } {
  const bin = (a: T, b: T, en: number) => Math.abs(a.x - b.x) < en && Math.abs(a.y - b.y) < ETIKET.boy;
  if (!l.some((a, n) => l.some((b, m) => m > n && bin(a, b, ETIKET.tam)))) return { kisa: false, list: l };
  const list: T[] = [];
  for (const a of [...l].sort((p, q) => q.ev - p.ev)) if (!list.some((b) => bin(a, b, ETIKET.kisa))) list.push(a);
  return { kisa: true, list };
}

/** Mahallenin kareleri: plan bölgesi ya da 8×8 parçanın, başka bir plan mahallesine ait olmayan kareleri. */
export function mahalleKareleri(w: World, m: Mahalle, hepsi: Mahalle[]): number[] {
  if (m.plan) return w.plan.kareleri(m.plan);
  const N = w.size, planli = new Set(hepsi.map((x) => x.plan)), out: number[] = [];
  for (let j = m.mj * M.kenar; j < Math.min(N, (m.mj + 1) * M.kenar); j++) for (let i = m.mi * M.kenar; i < Math.min(N, (m.mi + 1) * M.kenar); i++) {
    const no = w.plan.kare[j * N + i];
    if (!no || !planli.has(no)) out.push(j * N + i);
  }
  return out;
}

/** Mahallenin adı: plan bölgesinin adı ya da albümdeki sırası. */
export function mahalleAdi(w: World, m: Mahalle, hepsi: Mahalle[]): string {
  const b = m.plan ? w.plan.bolge(m.plan) : null;
  return b ? b.ad : MAHALLE_METIN.ad(hepsi.filter((x) => !x.plan).indexOf(m) + 1);
}

/** Üç yıldızlı (örnek) mahalle sayısı. */
export const ornekMahalle = (w: World): number => mahalleler(w).filter((m) => m.yildiz === 3).length;
