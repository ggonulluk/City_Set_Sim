/** Belediye kredisi (SORULAR 150), saf kurallar. */
import { KREDI, type KrediId, type KrediRed } from '../data/kredi';

export interface Kredi {
  /** 'usta': gerçek ekonomide tutarı ve vadesi seçilen kredi (SORULAR 255); koşulları kendi içinde durur. */
  tur: KrediId | 'usta';
  kosul?: { tutar: number; ay: number; oran: number; taksit: number };
  /** Ödenecek taksit sayısı. */
  kalan: number;
  /** Sıradaki taksite kalan oyun saati (bir ay = 24 saat). */
  saat: number;
}

const AY_SAAT = 24;

/** Kredi verilmiyorsa nedeni; verilebiliyorsa null. net: aylık kazanç. */
export function krediRed(id: KrediId, d: { kredi: Kredi | null; belediye: boolean; nufus: number; net: number }): KrediRed | null {
  const t = KREDI.tur[id];
  if (d.kredi) return 'var';
  if (!d.belediye) return 'belediye';
  if (d.nufus < t.nufus) return 'nufus';
  if (d.net <= 0) return 'eksi';
  return t.taksit > d.net * KREDI.enCokPay ? 'agir' : null;
}

export const krediAc = (tur: KrediId): Kredi => ({ tur, kalan: KREDI.tur[tur].ay, saat: AY_SAAT });

export interface KrediBilgi { ikon: string; ad: string; tutar: number; taksit: number; ay: number }
export const krediBilgi = (k: Kredi): KrediBilgi => (k.tur === 'usta' ? { ikon: '🏦', ad: 'Kredi', ...k.kosul! } : KREDI.tur[k.tur]);

/** Erken ödemede verilecek ana para (kalan teşekkür payı silinir). */
export function kalanAna(k: Kredi): number {
  const b = krediBilgi(k);
  if (k.kosul) return Math.min(b.tutar, Math.round(b.taksit * (1 - (1 + k.kosul.oran) ** -k.kalan) / k.kosul.oran));
  return Math.round((b.tutar * k.kalan) / b.ay);
}

/** Bir oyun saati: taksit günü geldiyse öder ya da erteler. k yerinde değişir; ode: kasadan çıkacak para. */
export function krediSaat(k: Kredi, para: number): { ode: number; olay: 'odendi' | 'bitti' | 'ertelendi' | null } {
  if (--k.saat > 0) return { ode: 0, olay: null };
  k.saat = AY_SAAT;
  const { taksit } = krediBilgi(k);
  if (para < taksit) return { ode: 0, olay: 'ertelendi' };
  k.kalan--;
  return { ode: taksit, olay: k.kalan > 0 ? 'odendi' : 'bitti' };
}

export type DestekTur = 'hediye' | 'sonHediye' | 'kredi' | 'kapat';
/**
 * Kasa eksiye düşünce destek ne olur? Arcade yardımda hep hediye. Sim yardımda yılın ilk hediyeDestek kadarı hediye,
 * sonrakiler küçük kredi; kredi zaten sürüyorsa yalnızca küçük destek gelir (aynı anda tek kredi, borç büyümez).
 * verilen: bu yıl daha önce verilen hediye sayısı.
 */
export function destekTuru(sim: boolean, verilen: number, kredi: Kredi | null, hak = KREDI.hediyeDestek): DestekTur {
  if (!sim) return 'hediye';
  if (kredi) return 'kapat';
  const kalan = hak - verilen;
  return kalan > 1 ? 'hediye' : kalan === 1 ? 'sonHediye' : 'kredi';
}

/** Kayıttan: bozuk değerler kredisiz sayılır. */
export function krediYukle(s: unknown): Kredi | null {
  if (!Array.isArray(s)) return null;
  if (s[0] === 'usta') {
    const [kalan, saat, tutar, ay, oran, taksit] = s.slice(1).map(Number);
    if (![kalan, tutar, ay, oran, taksit].every((x) => Number.isFinite(x) && x > 0) || kalan > ay) return null;
    return { tur: 'usta', kalan: Math.ceil(kalan), saat: saat > 0 && saat <= AY_SAAT ? Math.floor(saat) : AY_SAAT, kosul: { tutar, ay, oran, taksit } };
  }
  if (!(s[0] in KREDI.tur)) return null;
  const tur = s[0] as KrediId, kalan = Math.floor(Number(s[1])), saat = Math.floor(Number(s[2]));
  if (!(kalan > 0)) return null;
  return { tur, kalan: Math.min(kalan, KREDI.tur[tur].ay), saat: saat > 0 && saat <= AY_SAAT ? saat : AY_SAAT };
}
