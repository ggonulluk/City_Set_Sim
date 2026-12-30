import { Zone, type World } from './world';
import { BINALAR } from '../data/binalar';
import { HIZMETLER, YETERLI, type Kapsam } from '../data/hizmetler';
import { PLAN } from '../data/plan';
import type { CarsiDurum } from './carsi';
import type { OkulYoluDurum } from './okulYolu';
import type { EglenceDurum } from './eglenceSemti';
import type { KorulukDurum } from './koruluk';

export interface BolgeBilgi {
  ev: number;
  nufus: number;
  is: number;
  /** Evlerin yarısından çoğuna yetmeyen hizmetler (sıra PLAN.eksikKapsam). */
  eksik: Kapsam[];
  /** Sanayi planı: yola bağlı fabrika sayısı ve organize sanayi oldu mu (SORULAR 176). */
  organize?: { fabrika: number; oldu: boolean; evli: boolean };
  /** Merkez planı: çarşı koşulları; `kazanir`: ek geliri bu çarşı getiriyor. */
  carsi?: CarsiDurum & { kazanir: boolean };
  /** Okul mahallesi planı: yürünen okul koşulları. */
  okul?: OkulYoluDurum;
  /** Eğlence planı: yola bağlı ayrı türler. */
  eglence?: EglenceDurum;
  /** Doğa planı: koruluk koşulları. */
  doga?: KorulukDurum;
}

/** Bir plan bölgesinin kısa bilgisi (Not 112, 2. adım). Saf: yalnızca dünyayı okur; kart açıkken çağrılır. */
export function bolgeBilgi(w: World, no: number): BolgeBilgi {
  const N = w.size, kare = w.plan.kare;
  let nufus = 0, is = 0;
  const evler: [number, number][] = [];
  for (const b of w.buildings.values()) {
    if (kare[b.j * N + b.i] !== no) continue; // binanın köşe karesi bölgedeyse
    if (b.service) { is += w.hizmetIsi.get(b) ?? HIZMETLER[b.service].calisan; continue; }
    if (!b.zone) continue;
    const cap = BINALAR[b.zone as 1 | 2 | 3][b.level - 1].kapasite;
    if (b.zone === Zone.Residential) { nufus += cap; evler.push([b.i, b.j]); } else is += cap;
  }
  const eksik = evler.length
    ? PLAN.eksikKapsam.filter((k) => evler.filter(([i, j]) => w.coverageAt(i, j, k) >= YETERLI).length < evler.length * PLAN.eksikPay)
    : [];
  const o = w.organize, fabrika = o.sayi.get(no);
  const kr = w.koruluk.durum.get(no), eg = w.eglenceSemti.durum.get(no), ok = w.okulYolu.durum.get(no), c = w.carsi, cd = c.durum.get(no);
  return { ev: evler.length, nufus, is, eksik, ...(fabrika === undefined ? {} : { organize: { fabrika, oldu: o.bolgeler.has(no), evli: o.evli.has(no) } }), ...(cd ? { carsi: { ...cd, kazanir: c.kazanan === no } } : {}), ...(ok ? { okul: ok } : {}), ...(eg ? { eglence: eg } : {}), ...(kr ? { doga: kr } : {}) };
}
