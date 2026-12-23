import { BINALAR } from '../data/binalar';
import { BINA_KART, type BinaDurum } from '../data/binaKart';
import { IHTIYACLAR, type Ihtiyac } from '../data/hizmetler';
import type { Building, World } from './world';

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
  /** Oyuncunun verdiği renk (BINA_RENK sırası, 1'den); 0 kendi rengi (Not 18). */
  renk: number;
}

/** Not 119: ev, dükkân ya da fabrikanın kartı; başka yapıda null. Saf: yalnızca okur. */
export function binaBilgi(w: World, b: Building | undefined): BinaBilgi | null {
  if (!b || b.service || !b.zone) return null;
  const k = w.idx(b.i, b.j), z = b.zone as 1 | 2 | 3, koy = w.density[k] === 2, tavan = w.levelCap(k);
  const buyur = b.level < tavan;
  const gerek = buyur ? IHTIYACLAR[z][(b.level + 1) as 2 | 3].filter((ne) => w.needApplies(ne)).map((ne) => ({ ne, tamam: w.needMet(b, ne) })) : [];
  return {
    ikon: koy ? BINA_KART.koyIsaret : BINA_KART.isaret[z],
    ad: koy ? BINA_KART.koyAd[z] : BINA_KART.ad[z][b.level - 1],
    bolge: z, seviye: b.level, kisi: BINALAR[z][b.level - 1].kapasite,
    sonra: buyur ? BINALAR[z][b.level].kapasite : null,
    gerek,
    durum: buyur ? (gerek.every((g) => g.tamam) ? 'hazir' : 'eksik') : koy ? 'koy' : tavan === 2 ? 'kasaba' : 'enBuyuk',
    renk: b.renk ?? 0,
  };
}
