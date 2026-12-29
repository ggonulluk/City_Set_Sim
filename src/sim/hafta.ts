/** Ebeveyn özetinin hesabı (SORULAR 212), saf: tarih dışarıdan verilir, depo ui/haftaDepo.ts'te. */
import { HAFTA, HAFTA_METIN, hizmetAdi, hizmetKonusu, ISLER, KANITLAR, KAVRAMLAR, KONULAR, SOFRA, type IsId, type KavramId, type KonuId } from '../data/hafta';
import { HIZMETLER, type HizmetId } from '../data/hizmetler';
import type { World } from './world';

/** Anahtar bir iş (ISLER) ya da hizmet kimliği. */
export type Sayac = Record<string, number>;
export interface GunKayit { sn: number; k: Sayac }
/** 'YYYY-AA-GG' (yerel tarih) → o gün. */
export type HaftaKayit = Record<string, GunKayit>;

const dolu = (a: Uint8Array): number => { let n = 0; for (let k = 0; k < a.length; k++) if (a[k]) n++; return n; };

/** Şehirde şu an neden kaç tane var. */
export function sayim(w: World): Sayac {
  const s: Sayac = {
    yol: dolu(w.roads), kavsak: dolu(w.junctions), ray: dolu(w.rails), patika: dolu(w.paths), durak: dolu(w.otobus), gecit: dolu(w.crossings), yayaUst: dolu(w.yayaUst), asansor: w.yayaUst.reduce((n, x) => n + (x === 2 ? 1 : 0), 0),
    konut: 0, ticaret: 0, sanayi: 0, agac: w.terrain.trees.length, sus: dolu(w.decor) + dolu(w.ek), arazi: w.version.terrain,
  };
  const bolge = [null, 'konut', 'ticaret', 'sanayi'] as const;
  for (let k = 0; k < w.zones.length; k++) { const b = bolge[w.zones[k]]; if (b) s[b]++; }
  for (const b of w.buildings.values()) if (b.service) s[b.service] = (s[b.service] ?? 0) + 1;
  return s;
}

/** Bir adımda kurulanlar: yalnızca artanlar. Yıkmak ve taşımak sayılmaz. */
export function kurulan(once: Sayac, sonra: Sayac): Sayac {
  const f: Sayac = {};
  for (const [id, n] of Object.entries(sonra)) {
    const d = n - (once[id] ?? 0);
    if (d > 0) f[id] = (ISLER as Record<string, { kez?: boolean }>)[id]?.kez ? 1 : d;
  }
  if (Object.keys(f).length > 1) delete f.arazi; // yol ve bina altındaki toprağı kendi düzeltir: şekillendirmek sayılmaz
  return f;
}

/** Şehirde bugüne kadar yaşananlar (KANITLAR anahtarlarıyla). İki bakış arasındaki artış o gün olmuştur. */
export function yasananlar(w: World): Sayac {
  const s: Sayac = {
    suKampanya: w.kampanyaBitis, arabasizGun: w.gunBitis, oylama: w.oylamaYapildi, komsu: w.iyiKomsu, gonullu: w.gonullu, yavru: w.hayvanDostu,
  };
  for (const id of w.rozetler) s[`rozet:${id}`] = 1;
  for (const id of w.akademi) s[`ders:${id}`] = 1;
  return s;
}
export function yeniYasanan(once: Sayac, sonra: Sayac): Sayac {
  const f: Sayac = {};
  for (const [id, n] of Object.entries(sonra)) if (n > (once[id] ?? 0) && id in KANITLAR) f[id] = 1;
  return f;
}

const iki = (n: number): string => String(n).padStart(2, '0');
export const gunAnahtari = (t: Date): string => `${t.getFullYear()}-${iki(t.getMonth() + 1)}-${iki(t.getDate())}`;
const gunSonra = (t: Date, n: number): Date => new Date(t.getFullYear(), t.getMonth(), t.getDate() + n);
/** Haftanın pazartesisi; geri: kaç hafta önce. */
export const pazartesi = (t: Date, geri = 0): Date => gunSonra(t, -((t.getDay() + 6) % 7) - geri * 7);

/** Birikeni ekle (geri alınan iş eksi gelir), eski günleri at. */
export function ekle(kayit: HaftaKayit, fark: HaftaKayit, simdi: Date): HaftaKayit {
  const y: HaftaKayit = {}, ilk = gunAnahtari(pazartesi(simdi, HAFTA.hafta - 1)), son = gunAnahtari(simdi);
  for (const g of new Set([...Object.keys(kayit), ...Object.keys(fark)])) {
    if (g < ilk || g > son) continue;
    const a = kayit[g], b = fark[g], k: Sayac = {};
    for (const id of new Set([...Object.keys(a?.k ?? {}), ...Object.keys(b?.k ?? {})])) {
      const n = (a?.k[id] ?? 0) + (b?.k[id] ?? 0);
      if (n > 0) k[id] = n;
    }
    const sn = Math.round((a?.sn ?? 0) + (b?.sn ?? 0));
    if (sn > 0 || Object.keys(k).length) y[g] = { sn, k };
  }
  return y;
}

/** Depodan okunanı temizle: bozuk ya da bilinmeyen satır atılır. */
export function kayitYukle(v: unknown): HaftaKayit {
  const y: HaftaKayit = {};
  if (!v || typeof v !== 'object') return y;
  for (const [g, d] of Object.entries(v as Record<string, Partial<GunKayit> | null>)) {
    if (!/^\d{4}-\d\d-\d\d$/.test(g) || !d || typeof d !== 'object') continue;
    const k: Sayac = {};
    for (const [id, n] of Object.entries(d.k ?? {})) if ((id in ISLER || id in HIZMETLER || id in KANITLAR) && typeof n === 'number' && n > 0) k[id] = Math.floor(n);
    y[g] = { sn: typeof d.sn === 'number' && d.sn > 0 ? d.sn : 0, k };
  }
  return y;
}

export interface HaftaOzet {
  bas: Date;
  son: Date;
  /** Pazartesiden pazara dakika. */
  dakika: number[];
  gun: number;
  toplamDk: number;
  konular: { id: KonuId; satir: string }[];
  /** Karşılaştığı konular: yalnızca oyunun bildiği olaylardan. */
  kavramlar: { id: KavramId; satir: string }[];
  sorular: string[];
  /** Daha eski bir haftada kayıt var mı? */
  onceki: boolean;
}

export function haftaOzeti(kayit: HaftaKayit, simdi: Date, geri: number): HaftaOzet {
  const bas = pazartesi(simdi, geri), t: Sayac = {}, sn: number[] = [];
  for (let n = 0; n < 7; n++) {
    const g = kayit[gunAnahtari(gunSonra(bas, n))];
    sn.push(g?.sn ?? 0);
    for (const [id, m] of Object.entries(g?.k ?? {})) t[id] = (t[id] ?? 0) + m;
  }
  const M = HAFTA_METIN, grup = new Map<KonuId, string[]>();
  for (const [id, n] of Object.entries(t).sort((a, b) => b[1] - a[1])) {
    const is = (ISLER as Record<string, { konu: KonuId; ad: string; kez?: boolean }>)[id as IsId];
    if (!is && !(id in HIZMETLER)) continue; // yaşanan olay: aşağıda
    const konu = is?.konu ?? hizmetKonusu(id as HizmetId);
    const s = is?.kez ? M.kez(n, is.ad) : M.adet(n, is?.ad ?? hizmetAdi(id as HizmetId));
    grup.set(konu, [...(grup.get(konu) ?? []), s]);
  }
  const konular = (Object.keys(KONULAR) as KonuId[]).filter((k) => grup.has(k)).map((id) => {
    const l = grup.get(id)!, fazla = l.length - HAFTA.enCok;
    return { id, satir: (fazla > 1 ? [...l.slice(0, HAFTA.enCok), M.daha(fazla)] : l).join(', ') };
  });
  // Kayıt sırası gün sırasıdır; aynı konunun en çok iki kanıtı yazılır
  const kanit = Object.keys(KANITLAR).filter((id) => t[id] > 0);
  const kavramlar = (Object.keys(KAVRAMLAR) as KavramId[]).map((id) => ({ id, l: kanit.filter((x) => KANITLAR[x].konu === id) })).filter((x) => x.l.length);
  // Sorular her gün kayar: aynı hafta içinde bakan büyük başka soru da görür
  const kay = Math.floor(gunSonra(simdi, 0).getTime() / 864e5), n = kavramlar.length;
  const secilen = kavramlar.map((_, k) => kavramlar[(k + kay) % n]).slice(0, SOFRA.enCok).map((x) => KANITLAR[x.l[kay % x.l.length]].soru);
  const ilk = gunAnahtari(bas), dakika = sn.map((s) => Math.round(s / 60));
  return {
    bas, son: gunSonra(bas, 6), dakika,
    // Şöyle bir açılan gün sayılmaz; hepsi öyleyse bir gün denir
    gun: dakika.filter((d) => d > 0).length || Number(sn.some((s) => s > 0) || Object.keys(t).length > 0),
    toplamDk: Math.round(sn.reduce((a, b) => a + b, 0) / 60), konular,
    kavramlar: kavramlar.map((x) => ({ id: x.id, satir: x.l.slice(0, 2).map((k) => KANITLAR[k].metin).join(' · ') })),
    sorular: secilen.length ? secilen : SOFRA.genel,
    onceki: Object.keys(kayit).some((g) => g < ilk),
  };
}
