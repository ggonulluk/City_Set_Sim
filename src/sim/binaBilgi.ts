import { BINALAR } from '../data/binalar';
import { BINA_CALISAN_AZ, BINA_KART, type BinaDurum, type KazancNeden } from '../data/binaKart';
import { CARSI } from '../data/carsi';
import { EKONOMI } from '../data/ekonomi';
import { ORGANIZE } from '../data/organize';
import { ihtiyaclar, type Ihtiyac } from '../data/hizmetler';
import type { Building, World } from './world';

/** SORULAR 199: dükkân ya da fabrikanın kasaya bugünkü katkısı (günlük). Bütün binalarınki bütçe kartındaki vergiyle tutar. */
export interface BinaKazanc {
  isyeri: number; calisan: number; alisveris: number; toplam: number;
  /** Dolu iş sayısı. */
  dolu: number;
  neden: KazancNeden | null;
}

/** Saf; evde, hizmette ve serbest oyunda null. */
export function binaKazanc(w: World, b: Building): BinaKazanc | null {
  if (b.service || (b.zone !== 2 && b.zone !== 3) || w.mode !== 'simulasyon') return null;
  const k = w.idx(b.i, b.j), g = w.budgetPerDay(), V = EKONOMI.vergi, carpan = EKONOMI.vergiKademe[w.tax].carpan;
  const kap = BINALAR[b.zone][b.level - 1].kapasite, fabrika = b.zone === 3, kapali = w.events.kapali.has(k);
  const ek = fabrika ? (w.organize.fabrikalar.has(k) ? ORGANIZE.gelir : 0) : w.carsi.dukkanlar.includes(k) ? CARSI.gelir : 0;
  const isyeri = kapali ? 0 : kap * (1 + ek) * (fabrika ? V.sanayi * (1 - g.kayip) : V.ticaret) * g.doluluk * carpan * g.eko.isyeri * (fabrika ? g.eko.fabrika : 1) * (1 - w.tesvikIndirim(k, b.zone));
  const calisan = kap * g.doluluk * V.calisan * carpan * g.eko.calisan, alisveris = fabrika ? 0 : kap * g.isAlisveris;
  return {
    isyeri, calisan, alisveris, toplam: isyeri + calisan + alisveris, dolu: Math.round(kap * g.doluluk),
    neden: kapali ? 'kapali' : g.doluluk < BINA_CALISAN_AZ ? 'calisanAz' : fabrika && g.kayip > 0 ? 'depo' : null,
  };
}

export interface BinaBilgi {
  ikon: string;
  ad: string;
  bolge: 1 | 2 | 3;
  seviye: 1 | 2 | 3;
  /** Oturan ya da çalışan kişi (binanın kapasitesi; nüfus ve iş hesabı da bunu kullanır). */
  kisi: number;
  /** Bir üst seviyedeki kişi; büyümeyecekse null. */
  sonra: number | null;
  /** Büyümek için gerekenler ve tamam olup olmadıkları. */
  gerek: { ne: Ihtiyac; tamam: boolean }[];
  durum: BinaDurum;
  kazanc: BinaKazanc | null;
  /** Oyuncunun verdiği renk (BINA_RENK sırası, 1'den); 0 kendi rengi (Not 18). */
  renk: number;
}

/** Not 119: ev, dükkân ya da fabrikanın kartı; başka yapıda null. Saf: yalnızca okur. */
export function binaBilgi(w: World, b: Building | undefined): BinaBilgi | null {
  if (!b || b.service || !b.zone) return null;
  const k = w.idx(b.i, b.j), z = b.zone as 1 | 2 | 3, koy = w.density[k] === 2, tavan = w.levelCap(k);
  const buyur = b.level < tavan;
  const gerek = buyur ? ihtiyaclar(z, (b.level + 1) as 2 | 3).filter((ne) => w.needApplies(ne)).map((ne) => ({ ne, tamam: w.needMet(b, ne) })) : [];
  return {
    ikon: koy ? BINA_KART.koyIsaret : BINA_KART.isaret[z],
    ad: koy ? BINA_KART.koyAd[z] : BINA_KART.ad[z][b.level - 1],
    bolge: z, seviye: b.level, kisi: BINALAR[z][b.level - 1].kapasite,
    sonra: buyur ? BINALAR[z][b.level].kapasite : null,
    gerek,
    durum: buyur ? (gerek.every((g) => g.tamam) ? 'hazir' : 'eksik') : koy ? 'koy' : tavan === 2 ? 'kasaba' : 'enBuyuk',
    kazanc: binaKazanc(w, b),
    renk: b.renk ?? 0,
  };
}
