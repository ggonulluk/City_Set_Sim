import { BINALAR } from '../data/binalar';
import { cagaGore, SAGLIK_OCAGI, saglikYapisi, YETERLI, type HizmetId } from '../data/hizmetler';
import { OCAK } from '../data/zaman';
import { GUC_SIRASI, SPORLAR, SPOR_SIRASI, TAKIM_ADLARI, TAKIM_DESTEK, TAKIM_GUC, TAKIM_KUPA, TAKIM_MAC, TAKIM_METIN, TAKIM_OKUL_PAYI, type GucId, type MacSonuc, type SporId, type TakimEngel } from '../data/takim';
import { MAC } from '../data/araclar';
import { Rng } from './rng';
import type { Building, World } from './world';

export interface Takim {
  /** Şartlar tamken geçen saat (şart bozulursa durur, silinmez). */
  saat: number;
  /** Takım adı: TAKIM_ADLARI sırası, 1'den. 0: takım daha kurulmadı. */
  ad: number;
  /** Bekleyen haber: 0 yok, 1 takım kuruldu, 2 maç sonucu, 3 yıl sonu kupası. */
  haber: number;
  /** Son maçlar (en yenisi sonda) ve üst üste yenilgi. */
  son?: MacSonuc[];
  kayip?: number;
  /** Bu yılın galibiyetleri, toplam kupa. */
  yil?: number;
  kupa?: number;
  /** Şehir sonraki maçta destekliyor. */
  destek?: boolean;
}

export interface TakimSart {
  /** Tesisin çevresinde oturan kişi. */
  kisi: number;
  tesis: boolean;
  sporcu: boolean;
  okul: boolean;
  /** Çevredekilerin yarısı sağlık hizmeti alıyor (takımın gücü). */
  saglik: boolean;
  /** İlk eksik; null: hepsi tamam, çocuklar çalışıyor. */
  engel: TakimEngel | null;
}

export interface TakimBilgi extends TakimSart {
  spor: SporId;
  ad: string | null;
  adNo: number;
  gereken: number;
  /** Çalışılan ve gereken ay. */
  ay: number;
  hedef: number;
  /** 0..1 */
  ilerleme: number;
  /** Kurulmuş takımın gücü (1-5) ve eksikleri. */
  yildiz: number;
  eksik: GucId[];
  /** Güç öğüdü (okunur). */
  ogut: string;
  son: MacSonuc[];
  yil: number;
  kupa: number;
  destek: boolean;
  /** Sıradaki maç bu ay mı; null: maç yapamıyor. */
  macBuAy: boolean | null;
  /** Maç için yolda ya da tesiste olan taraftarlar. */
  taraftar: number;
  /** Öteki takımların kullandığı ad sıraları. */
  dolu: number[];
}

/** Bir oyun günü (bir ay) kaç saat. */
const GUN_SAAT = 24;

export const sporOf = (b: Building | undefined): SporId | null => SPOR_SIRASI.find((s) => SPORLAR[s].tesis === b?.service) ?? null;

/** Bu tesiste takım kurmanın şartları. Saf: yalnızca okur. */
export function takimSart(w: World, b: Building, spor: SporId): TakimSart {
  const S = SPORLAR[spor], R = S.yaricap, x = b.i + (b.w ?? 1) / 2, z = b.j + (b.d ?? b.w ?? 1) / 2;
  let kisi = 0, okullu = 0, saglikli = 0;
  for (let j = Math.max(0, Math.floor(z - R)); j < Math.min(w.size, z + R); j++)
    for (let i = Math.max(0, Math.floor(x - R)); i < Math.min(w.size, x + R); i++) {
      if (Math.hypot(i + 0.5 - x, j + 0.5 - z) > R) continue;
      const e = w.buildings.get(w.idx(i, j));
      if (!e || e.zone !== 1 || e.service) continue;
      const n = BINALAR[1][e.level - 1].kapasite;
      kisi += n;
      if (w.coverageAt(i, j, 'egitim') >= YETERLI) okullu += n;
      if (w.coverageAt(i, j, 'saglik') >= YETERLI) saglikli += n;
    }
  const bagli = w.serviceConnected(b), kis = spor === 'yuzme' && !w.yazAcik;
  const lise = !S.okul || [...w.buildings.values()].some((o) => o.service && S.okul!.includes(o.service) && w.serviceConnected(o));
  const sporcu = kisi >= S.kisi, okul = lise && kisi > 0 && okullu >= kisi * TAKIM_OKUL_PAYI;
  return {
    kisi, tesis: bagli && !kis, sporcu, okul, saglik: kisi > 0 && saglikli >= kisi * TAKIM_GUC.saglik,
    engel: !bagli ? 'yol' : !sporcu ? 'sporcu' : !lise ? 'lise' : !okul ? 'okul' : kis ? 'kis' : null,
  };
}

const saatOf = (w: World): number => Math.round(w.hour) % 24;
/** Takımın çalışan (yola bağlı, açık) tesisleri. */
const tesisler = (w: World, spor: SporId): Building[] =>
  spor === 'yuzme' && !w.yazAcik ? [] : [...w.buildings.values()].filter((b) => b.service === SPORLAR[spor].tesis && w.serviceConnected(b));

/** Güç: 1 ⭐ + sağlanan her madde (bkz. TAKIM_GUC). */
export function takimGuc(w: World, spor: SporId, sart: TakimSart): { yildiz: number; eksik: GucId[] } {
  const var_: Record<GucId, boolean> = {
    saglik: sart.saglik,
    tesis2: tesisler(w, spor).length >= 2,
    refah: w.refah.deger >= TAKIM_GUC.refah,
    emek: (w.takimlar.get(spor)?.saat ?? 0) >= SPORLAR[spor].ay * GUN_SAAT * TAKIM_GUC.emek,
  };
  const eksik = GUC_SIRASI.filter((g) => !var_[g]);
  return { yildiz: 5 - eksik.length, eksik };
}

/** Saf: iki sayı (0..1) ve takımın gücüyle maçın sonucu. */
export function macSonucu(yildiz: number, spor: SporId, rakipZar: number, zar: number): MacSonuc {
  const M = TAKIM_MAC, rakip = 1 + Math.floor(rakipZar * M.rakip);
  const p = Math.min(M.enCok, Math.max(M.enAz, 0.5 + M.fark * (yildiz - rakip)));
  return zar < p ? 'g' : SPORLAR[spor].mac.beraber && zar < p + (1 - p) * M.beraber ? 'b' : 'k';
}

export interface OynananMac { spor: SporId; sonuc: MacSonuc; para: number; tesis: Building }

/** Maçın oynandığı yer: takımın en güçlü olduğu tesis. */
export function macTesisi(w: World, s: SporId): { tesis: Building; yildiz: number } | null {
  let out: { tesis: Building; yildiz: number } | null = null;
  for (const b of tesisler(w, s)) { const yildiz = takimGuc(w, s, takimSart(w, b, s)).yildiz; if (!out || yildiz > out.yildiz) out = { tesis: b, yildiz }; }
  return out;
}

/** Saatte bir: bu saatte biten maçlar. Zar şehrin tohumundan ve günden gelir; dünyanın rastgele dizisi harcanmaz. */
export function macSaat(w: World): OynananMac[] {
  const out: OynananMac[] = [], h = saatOf(w);
  for (const s of SPOR_SIRASI) {
    const t = w.takimlar.get(s), m = SPORLAR[s].mac;
    if (!t?.ad || m.saat !== h || w.day <= 0 || w.day % MAC.gun !== m.sira) continue;
    const yer = macTesisi(w, s);
    if (!yer) continue;
    const tesis = yer.tesis;
    let yildiz = yer.yildiz;
    if (t.destek) { yildiz = Math.min(5, yildiz + TAKIM_DESTEK.yildiz); t.destek = false; }
    const r = new Rng(w.seed ^ Math.imul(w.day * 4 + SPOR_SIRASI.indexOf(s) + 1, 0x9e3779b1));
    const sonuc = macSonucu(yildiz, s, r.next(), r.next());
    t.son = [...(t.son ?? []), sonuc].slice(-TAKIM_MAC.son);
    if (sonuc === 'g') t.yil = (t.yil ?? 0) + 1;
    t.kayip = sonuc === 'k' ? (t.kayip ?? 0) + 1 : 0;
    out.push({ spor: s, sonuc, para: m.bilet + (sonuc === 'g' ? m.odul : 0), tesis });
  }
  return out;
}

/** Ocak öğlesi: geçen yıl yeterince kazanan takımlar kupa alır, sayaç yeni yıla sıfırlanır. */
export function kupaSaat(w: World): SporId[] {
  if (w.ay !== OCAK || saatOf(w) !== TAKIM_KUPA.saat) return [];
  const out: SporId[] = [];
  for (const [s, t] of w.takimlar) {
    if (t.ad && (t.yil ?? 0) >= SPORLAR[s].mac.kupa) { t.kupa = (t.kupa ?? 0) + 1; t.haber = 3; out.push(s); }
    if (t.yil) t.yil = 0;
  }
  return out;
}

export const kupaSayisi = (w: World): number => [...w.takimlar.values()].reduce((n, t) => n + (t.kupa ?? 0), 0);

/** 📣 Takımı destekle: sonraki maçta bir ⭐ fazla. Aynı anda tek takım (maç yapamayan takımın desteği sayılmaz). */
export function takimDestekle(w: World, spor: SporId): keyof typeof TAKIM_METIN.destek {
  const t = w.takimlar.get(spor);
  if (!t?.ad || t.destek) return 'var';
  const baska = [...w.takimlar].filter(([s, o]) => s !== spor && o.destek);
  if (baska.some(([s]) => tesisler(w, s).length)) return 'baska';
  if (!w.pay(TAKIM_DESTEK.bedel, 'takimDestek')) { w.refused = null; return 'para'; } // yanıtı kart verir; sonraki kurma işine “para yok” kalmasın
  for (const [, o] of baska) o.destek = false;
  t.destek = true;
  return 'verildi';
}

/** Maç sonucu haber olsun mu: ilk maç, galibiyet, her üçüncü üst üste yenilgi; aynı ay iki maç varsa sırayla biri. */
export function macHaberi(w: World, m: OynananMac): boolean {
  const t = w.takimlar.get(m.spor)!;
  if (!(t.son!.length === 1 || m.sonuc === 'g' || (t.kayip! > 0 && t.kayip! % TAKIM_MAC.ogut === 0))) return false;
  const ayni = SPOR_SIRASI.filter((s) => w.takimlar.get(s)?.ad && SPORLAR[s].mac.sira === SPORLAR[m.spor].mac.sira && tesisler(w, s).length);
  return ayni[Math.floor(w.day / MAC.gun) % ayni.length] === m.spor;
}

/** Bekleyen haberin metni (okunur; takım adı kendi cümlesidir). */
export function takimHaberi(w: World, spor: SporId): string {
  const t = w.takimlar.get(spor)!, M = TAKIM_METIN, ad = `${TAKIM_ADLARI[t.ad - 1]}.`, son = t.son?.[t.son.length - 1];
  if (t.haber === 3) {
    const l = [...w.takimlar.values()].filter((x) => x.haber === 3).map((x) => `${TAKIM_ADLARI[x.ad - 1]}.`);
    return `${l.length > 1 ? M.kupalar : M.kupa} ${l.join(' ')}`;
  }
  if (t.haber === 1 || !son) return `${M.kuruldu[spor]} ${ad}`;
  if (son === 'g') return `${M.kazandi[spor]} ${ad}`;
  if (son === 'b') return `${ad} ${M.berabere}`;
  const b = t.kayip && t.kayip % TAKIM_MAC.ogut === 0 ? w.buildings.values() : [];
  for (const x of b) if (sporOf(x) === spor) return `${ad} ${M.kaybetti} ${takimBilgi(w, x)!.ogut}`;
  return `${ad} ${M.kaybetti}`;
}

/** Takımların aylık ortalama geliri (tahmin: son maçların ortalaması; para maç bitince gelir). */
export function takimGelir(w: World): number {
  let n = 0;
  for (const [s, t] of w.takimlar) {
    if (!t.ad || !t.son?.length || !tesisler(w, s).length) continue;
    const m = SPORLAR[s].mac;
    n += (m.bilet + (m.odul * t.son.filter((x) => x === 'g').length) / t.son.length) / MAC.gun;
  }
  return n;
}

/** Tesis kartının takım bölümü; spor tesisi değilse null. */
export function takimBilgi(w: World, b: Building | undefined): TakimBilgi | null {
  const spor = sporOf(b);
  if (!b || !spor) return null;
  const t = w.takimlar.get(spor), S = SPORLAR[spor], saat = t?.saat ?? 0;
  const sart = takimSart(w, b, spor), guc = takimGuc(w, spor, sart), ilk = guc.eksik[0];
  return {
    ...sart, ...guc, taraftar: w.traffic.taraftar.sayi(b), son: t?.son ?? [], yil: t?.yil ?? 0, kupa: t?.kupa ?? 0, destek: !!t?.destek, macBuAy: sart.tesis ? w.day % MAC.gun === S.mac.sira && saatOf(w) < S.mac.saat : null,
    ogut: !sart.tesis || (ilk === 'emek' && sart.engel) ? TAKIM_METIN.engel[sart.engel ?? 'yol'] : ilk === 'saglik' ? (SAGLIK_OCAGI.acik ? cagaGore(TAKIM_METIN.guc.saglik, w.cag) : TAKIM_METIN.gucHastane) : ilk ? TAKIM_METIN.guc[ilk] : TAKIM_METIN.tamGuc,
    spor, adNo: t?.ad ?? 0, ad: t?.ad ? TAKIM_ADLARI[t.ad - 1] : null, gereken: S.kisi,
    ay: Math.min(S.ay, Math.floor(saat / GUN_SAAT)), hedef: S.ay, ilerleme: Math.min(1, saat / (S.ay * GUN_SAAT)),
    dolu: [...w.takimlar].filter(([s, o]) => s !== spor && o.ad).map(([, o]) => o.ad),
  };
}

/** Boş ilk ad: şehrin tohumundan başlar; rastgele sayı harcamaz. */
function bosAd(w: World, spor: SporId): number {
  const n = TAKIM_ADLARI.length, dolu = new Set([...w.takimlar.values()].map((t) => t.ad));
  for (let k = 0; k < n; k++) {
    const no = ((Math.abs(w.seed) + SPOR_SIRASI.indexOf(spor) * 3 + k) % n) + 1;
    if (!dolu.has(no)) return no;
  }
  return 1;
}

/** Saatte bir: şartı tamam sporlarda çalışma ilerler (kurulduktan sonra da, güç için). Dönen: bu saat kurulan takımlar. */
export function takimSaat(w: World): SporId[] {
  const kurulan: SporId[] = [], hepsi = new Map<SporId, Building[]>();
  for (const b of w.buildings.values()) {
    const s = sporOf(b);
    if (s && !((w.takimlar.get(s)?.saat ?? 0) >= SPORLAR[s].ay * GUN_SAAT * TAKIM_GUC.emek)) hepsi.set(s, [...(hepsi.get(s) ?? []), b]);
  }
  for (const [s, l] of hepsi) {
    if (!l.some((b) => takimSart(w, b, s).engel === null)) continue;
    const t = w.takimlar.get(s) ?? { saat: 0, ad: 0, haber: 0 };
    w.takimlar.set(s, t);
    if (++t.saat < SPORLAR[s].ay * GUN_SAAT || t.ad) continue;
    t.ad = bosAd(w, s); t.haber = 1;
    kurulan.push(s);
  }
  return kurulan;
}

/** Takımın adını listeden değiştir; başka takımınkiyse olmaz. */
export function takimAdi(w: World, spor: SporId, no: number): boolean {
  const t = w.takimlar.get(spor);
  if (!t?.ad || t.ad === no || !TAKIM_ADLARI[no - 1] || [...w.takimlar.values()].some((o) => o.ad === no)) return false;
  t.ad = no;
  return true;
}

/** Kayıt satırı: [spor, çalışılan saat, ad sırası, bekleyen haber, son maçlar (harf), üst üste yenilgi, yılın galibiyeti, kupa, destek]. */
export type TakimKayit = [string, number, number, number, string?, number?, number?, number?, number?];
export const takimKayit = (m: Map<SporId, Takim>): TakimKayit[] =>
  [...m].map(([s, t]) => [s, t.saat, t.ad, t.haber, ...(t.son?.length || t.destek ? [(t.son ?? []).join(''), t.kayip ?? 0, t.yil ?? 0, t.kupa ?? 0, t.destek ? 1 : 0] : [])] as TakimKayit);

export function takimYukle(v: unknown): Map<SporId, Takim> {
  const m = new Map<SporId, Takim>();
  if (!Array.isArray(v)) return m;
  const say = (x: unknown) => Math.max(0, Number(x) | 0);
  for (const r of v) {
    if (!Array.isArray(r) || !SPOR_SIRASI.includes(r[0])) continue;
    const ad = Number(r[2]) || 0;
    m.set(r[0], { saat: Math.max(0, Number(r[1]) || 0), ad: TAKIM_ADLARI[ad - 1] ? ad : 0, haber: Math.min(3, Math.max(0, Number(r[3]) | 0)),
      ...(typeof r[4] === 'string' ? { son: [...r[4]].filter((x): x is MacSonuc => 'gbk'.includes(x)).slice(-TAKIM_MAC.son), kayip: say(r[5]), yil: say(r[6]), kupa: say(r[7]), destek: !!r[8] } : {}) });
  }
  return m;
}

/** Kurulmuş takımın öğüdü bir hizmet kurmaksa o hizmet (kartın 👉 düğmesi). */
export const gucAraci = (g: TakimBilgi): HizmetId | null =>
  !g.tesis ? null : g.eksik[0] === 'saglik' ? saglikYapisi() : g.eksik[0] === 'tesis2' ? SPORLAR[g.spor].tesis : null;

export interface TakimKartBilgi { spor: SporId; ad: string; yildiz: number; kupa: number; yer: [number, number] | null }
/** Albümdeki Takımlarım: kurulmuş takımlar, en güçlü tesisleriyle. */
export function takimListesi(w: World): TakimKartBilgi[] {
  const out: TakimKartBilgi[] = [];
  for (const s of SPOR_SIRASI) {
    const t = w.takimlar.get(s);
    if (!t?.ad) continue;
    let en: TakimBilgi | null = null, yer: [number, number] | null = null;
    for (const b of w.buildings.values()) {
      if (sporOf(b) !== s) continue;
      const g = takimBilgi(w, b)!;
      if (!en || g.yildiz > en.yildiz) { en = g; yer = [b.i, b.j]; }
    }
    out.push({ spor: s, ad: TAKIM_ADLARI[t.ad - 1], yildiz: en?.yildiz ?? 0, kupa: t.kupa ?? 0, yer });
  }
  return out;
}
