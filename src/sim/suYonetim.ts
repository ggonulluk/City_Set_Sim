import { HIZMETLER } from '../data/hizmetler';
import type { HavaTur } from '../data/hava';
import { SU } from '../data/su';
import { SU_YONETIM, type SuOneri } from '../data/suYonetim';

/** Su tesisi sayıları. */
export interface SuTesis { kule: number; aritma: number; baraj: number; depo: number }

/** Bir saatin su hesabı (birim/saat; `kapasite` birim-saat). */
export interface SuHesap {
  /** Kuyulardan ve dereden gelen su: önce bu kullanılır. */
  kule: number; aritma: number;
  /** Baraj ve depoların şu an verebileceği en çok su ve gerçekte çekilen. */
  tepe: number; cekilen: number;
  /** Baraj ve depoların toplam hacmi. */
  kapasite: number;
  /** Şehre ulaşabilen su (göstergedeki üretim). */
  uretim: number;
}

const guc = (id: SuOneri) => HIZMETLER[id].uretim!.su!;

/** Baraj ve depoların toplam hacmi. */
export function suKapasite(t: Pick<SuTesis, 'baraj' | 'depo'>): number {
  return t.baraj * SU_YONETIM.baraj.hacim + t.depo * SU_YONETIM.depo.hacim;
}

/** Derenin suyu 0..1. */
export function dereOrani(ay: number, kurak: boolean): number {
  return kurak ? SU_YONETIM.dereKurak : SU_YONETIM.dere[((ay % 12) + 12) % 12];
}

/** `calisan`: arızasız tesisler (`depo` burada çatı payıyla, sim/depoCati.ts); `kapasite`: bütün baraj ve depoların hacmi (arızalı baraj da su tutar). */
export function suHesap(calisan: SuTesis, kapasite: number, doluluk: number, tuketim: number, ay: number, kurak: boolean): SuHesap {
  const Y = SU_YONETIM;
  const kule = Math.min(calisan.kule, Y.kuyu) * guc('sukulesi') * (kurak ? SU.kurak.uretim : 1);
  const aritma = calisan.aritma * guc('aritma') * dereOrani(ay, kurak);
  const tepe = Math.min((calisan.baraj * guc('baraj') + calisan.depo * guc('yagmurdeposu')) * Math.min(1, doluluk / Y.kesinti), doluluk * kapasite);
  return { kule, aritma, tepe, kapasite, cekilen: Math.min(tepe, Math.max(0, tuketim - kule - aritma)), uretim: kule + aritma + tepe };
}

/** Bir saatte doluluğun değişimi (`toplama`: depoların çatı payı, sim/depoCati.ts): yağış doldurur; buharlaşma ve şehrin çektiği su azaltır. */
export function suDegisim(tesis: Pick<SuTesis, 'baraj'> & { toplama: number }, h: Pick<SuHesap, 'cekilen' | 'kapasite'>, doluluk: number, hava: HavaTur, orman: boolean, ay: number): number {
  if (!h.kapasite) return 0;
  const Y = SU_YONETIM;
  const gelen = (hava === 'yagmur' ? tesis.baraj * Y.baraj.yagmur + tesis.toplama * Y.depo.yagmur : hava === 'kar' ? tesis.baraj * Y.baraj.kar : 0) * (orman ? Y.orman : 1);
  return (gelen - h.cekilen) / h.kapasite - doluluk * (Y.buhar.yazAylar.includes(ay) ? Y.buhar.yaz : Y.buhar.oteki);
}

/** Su yetmezse ya da az kalırsa hangi yapı işe yarar (kilidi açık olanlardan). */
export function suOneri(t: SuTesis, acik: (id: SuOneri) => boolean): SuOneri {
  if (t.kule < SU_YONETIM.kuyu) return 'sukulesi';
  if (!t.aritma && acik('aritma')) return 'aritma';
  return acik('baraj') ? 'baraj' : 'yagmurdeposu';
}
