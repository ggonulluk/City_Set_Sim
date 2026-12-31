/** Arsa satışı (SORULAR 315): fiyat, uygunluk, kayıt. Durum World'de (`arsalar`, `arsaKare`). */
import { ARSA } from '../data/arsa';
import { BINALAR } from '../data/binalar';
import type { Building, World } from './world';

export type ArsaBolge = 1 | 2 | 3;
export interface Arsa {
  no: number; i: number; j: number; n: number;
  /** Kurulacak yapının türü: 1 site, 2 çarşı, 3 atölye. */
  bolge: ArsaBolge;
  bekleten: boolean;
  /** Satıldığı ay, satış bedeli, yapının biteceği ay. */
  gun: number; bedel: number; bitis: number;
  kuruldu: boolean;
  /** Bugüne kadar ödenen altyapı payı. */
  odenen: number;
}
export type ArsaRed = 'kapali' | 'nufus' | 'belediye' | 'yil' | 'cok' | 'yer' | 'yol' | 'kiyi' | 'plan';
export interface ArsaFiyat { bolge: ArsaBolge; plansiz: boolean; konum: number; bolgeKat: number; sehir: number; donem: number; bedel: number }

export const arsaKareleri = (a: { i: number; j: number; n: number }): [number, number][] => Array.from({ length: a.n * a.n }, (_, x) => [a.i + (x % a.n), a.j + Math.floor(x / a.n)]);

/** Şehrin merkezi (belediye, yoksa binaların ortası) ve binaların onda dokuzunu içine alan uzaklık. */
export function sehirMerkezi(w: World): { x: number; y: number; r: number } {
  const L: Building[] = [...w.buildings.values()];
  if (!L.length) return { x: w.size / 2, y: w.size / 2, r: 1 };
  const bel = L.find((b) => b.service === 'belediye'), orta = (f: (b: Building) => number) => L.reduce((t, b) => t + f(b), 0) / L.length;
  const x = bel ? bel.i + (bel.w ?? 1) / 2 : orta((b) => b.i), y = bel ? bel.j + (bel.d ?? bel.w ?? 1) / 2 : orta((b) => b.j);
  const u = L.map((b) => Math.hypot(b.i - x, b.j - y)).sort((a, b) => a - b);
  return { x, y, r: Math.max(1, u[Math.floor(u.length * 0.9)]) };
}

/** Karelerin çoğunun türü: önce boya, sonra plan. Plansızda konut. */
function arsaBolgesi(w: World, k: number[]): { bolge: ArsaBolge; plansiz: boolean } {
  const say = [0, 0, 0, 0];
  for (const x of k) {
    const p = w.plan.kare[x] ? w.plan.bolge(w.plan.kare[x]) : null;
    say[w.zones[x] || (p ? (p.sanayi ? 3 : p.merkez ? 2 : 1) : 0)]++;
  }
  const en = say.indexOf(Math.max(...say));
  return { bolge: (en || 1) as ArsaBolge, plansiz: !en };
}

export function arsaFiyat(w: World, i: number, j: number, n: number, bolge?: ArsaBolge): ArsaFiyat {
  const F = ARSA.fiyat, m = sehirMerkezi(w), k = arsaKareleri({ i, j, n }).map(([x, y]) => w.idx(x, y));
  const b = bolge ? { bolge, plansiz: false } : arsaBolgesi(w, k);
  const konum = F.merkez - (F.merkez - F.kenar) * Math.min(1, Math.hypot(i + n / 2 - m.x, j + n / 2 - m.y) / m.r);
  const bolgeKat = b.plansiz ? F.plansiz : [F.konut, F.dukkan, F.sanayi][b.bolge - 1];
  const sehir = Math.min(F.sehir.enCok, Math.max(F.sehir.enAz, F.sehir.taban + w.population / F.sehir.kisi)), donem = 1 + F.donem * w.ekoHava;
  return { ...b, konum, bolgeKat, sehir, donem, bedel: Math.round((n * n * F.kare * konum * bolgeKat * sehir * donem) / 10) * 10 };
}

/** Yerin kendisi satılabilir mi (şehrin koşulları World.arsaNeden'de). */
export function arsaYerRed(w: World, i: number, j: number, n: number): ArsaRed | null {
  if (!ARSA.boy.includes(n)) return 'yer';
  let yol = true;
  for (const [x, y] of arsaKareleri({ i, j, n })) {
    if (!w.inBounds(x, y)) return 'yer';
    const k = w.idx(x, y), p = w.plan.kare[k] ? w.plan.bolge(w.plan.kare[k]) : null;
    if (w.satildi(x, y) || !w.arsaBos(x, y)) return 'yer';
    if (p?.koy || p?.doga || (w.zones[k] && w.density[k] === 2)) return 'plan';
    if (w.nearWaterArea(x, y, 1, ARSA.kiyi)) return 'kiyi';
    if (w.roadFacing(x, y) < 0) yol = false;
  }
  return yol ? null : 'yol';
}

/** Şehrin altyapısı ne kadar zorlanıyor (0 rahat .. 1 dolu): su, elektrik ve hizmetin ortalaması. */
export function zorlanma(w: World): number {
  const Y = ARSA.yuk, ol = (x: number) => Math.min(1, Math.max(0, x)), [a, b] = Y.dolu;
  const kul = (k: 'su' | 'elektrik') => { const s = w.supply[k]; return ol(((s.tuketim > 0 ? (s.uretim > 0 ? s.tuketim / s.uretim : 9) : 0) - a) / (b - a)); };
  let n = 0, bek = 0;
  for (const [k, x] of w.buildings) if (!x.service && x.zone) { n++; if (w.blocked.has(k)) bek++; }
  return (kul('su') + kul('elektrik') + (n ? ol(bek / n / Y.bekleyen) : 0)) / 3;
}
/** Kurulu yapının bugünkü aylık yükü. */
export function arsaYuku(w: World, a: { i: number; j: number; n: number }, m = sehirMerkezi(w), z = zorlanma(w)): number {
  const Y = ARSA.yuk;
  return a.n * a.n * (Y.rahat + (Y.zor - Y.rahat) * z) * (1 + Y.uzak * Math.min(1, Math.hypot(a.i + a.n / 2 - m.x, a.j + a.n / 2 - m.y) / m.r));
}

/** Boş duran arsanın gideri: çevredeki yapılardan eksilen vergi, çit ve temizlik (ay). `birim`: tür başına kişi/iş başına vergi. */
export function bosKaybi(w: World, a: { i: number; j: number; n: number }, birim: number[]): number {
  const R = ARSA.bos.yaricap;
  let t = 0;
  for (const b of w.buildings.values()) {
    if (b.service || !b.zone || b.i < a.i - R || b.i >= a.i + a.n + R || b.j < a.j - R || b.j >= a.j + a.n + R) continue;
    t += BINALAR[b.zone][b.level - 1].kapasite * birim[b.zone - 1];
  }
  return t * ARSA.bos.vergi + a.n * a.n * ARSA.bos.kare;
}

export interface ArsaSecenek { bekleten: boolean; bedel: number; /** Kasaya aylık etkisi (eksi = gider); bekletende boş durduğu sürece. */ aylik: number; /** Bunun altyapı payı (artı sayı; bekletende 0). */ yuk: number; /** `ARSA.ufuk` ay sonunda kalan. */ kalan: number }
/** İki alıcının bugünkü duruma göre karşılaştırması: kart ve ölçüm bunu kullanır. Bekletenin ne zaman kuracağı bilinmez, ortalaması alınır. */
export function arsaSecenekler(w: World, i: number, j: number, n: number): [ArsaSecenek, ArsaSecenek] {
  const once = w.budgetPerDay(), { bolge } = arsaFiyat(w, i, j, n), cap = n * n * BINALAR[bolge][2].kapasite, ek = [0, 0, 0], U = ARSA.ufuk;
  ek[bolge - 1] = cap;
  // Yapı gelince bütçe ne kadar değişir (boş iş varsa çok, yoksa az) eksi altyapı payı
  const sonra = w.budgetPerDay(ek), yuk = arsaYuku(w, { i, j, n }), kurulu = sonra.gelir - sonra.gider - once.gelir + once.gider - yuk;
  const bos = -bosKaybi(w, { i, j, n }, once.birim), orta = (ARSA.bekle[0] + ARSA.bekle[1]) / 2, kur = w.arsaTeklif(i, j, n, false), bek = w.arsaTeklif(i, j, n, true);
  return [
    { bekleten: false, bedel: kur, aylik: kurulu, yuk, kalan: kur + kurulu * (U - ARSA.insaat) },
    { bekleten: true, bedel: bek, aylik: bos, yuk: 0, kalan: bek + bos * orta + kurulu * (U - orta) },
  ];
}

export interface GeriBilgi { arsa: number; pay: number; yapi: number; toplam: number; /** Taşınacak kişi ya da kapanacak iş. */ kisi: number; /** Geri alınca kasanın aylık değişimi (artı = gider azalır). */ aylik: number; /** Bunun biten altyapı payı (yapı yoksa 0). */ yuk: number; neden: 'erken' | 'para' | null; /** Geri alınabilmesine kalan ay. */ kalan: number }
/** Geri alma kartının sayıları; geri alma kapalıysa null. */
export function geriBilgi(w: World, a: Arsa): GeriBilgi | null {
  const neden = w.arsaGeriNeden(a);
  if (neden === 'kapali') return null;
  const once = w.budgetPerDay(), kisi = a.kuruldu ? arsaKareleri(a).reduce((t, [i, j]) => { const b = w.buildingAt(i, j); return t + (b?.zone ? BINALAR[b.zone][b.level - 1].kapasite : 0); }, 0) : 0;
  const yuk = kisi ? arsaYuku(w, a) : 0;
  let aylik = a.bekleten && !a.kuruldu ? bosKaybi(w, a, once.birim) : 0;
  if (kisi) { const ek = [0, 0, 0]; ek[a.bolge - 1] = -kisi; const s = w.budgetPerDay(ek); aylik = s.gelir - s.gider - once.gelir + once.gider + yuk; }
  return { ...w.arsaGeriBedel(a), kisi, aylik, yuk, neden, kalan: Math.max(0, a.gun + ARSA.geri.ay - w.day) };
}

/** Evlerin ne kadarı boş bekleyen arsaya yakın (0..1). */
export function bosArsaPayi(w: World, homes: { i: number; j: number }[]): number {
  const L = w.arsalar.filter((a) => a.bekleten && !a.kuruldu), R = ARSA.bos.yaricap;
  if (!L.length || !homes.length) return 0;
  return homes.filter((h) => L.some((a) => h.i >= a.i - R && h.i < a.i + a.n + R && h.j >= a.j - R && h.j < a.j + a.n + R)).length / homes.length;
}

/** Kayıt: [satış yılı, o yılki satış, son numara, ...arsalar]. */
export type ArsaKayit = [number, number, number, ...number[][]];
export const arsaKayit = (yil: number, say: number, son: number, l: Arsa[]): ArsaKayit | null =>
  son ? [yil, say, son, ...l.map((a) => [a.no, a.i, a.j, a.n, a.bolge, a.bekleten ? 1 : 0, a.gun, a.bedel, a.bitis, a.kuruldu ? 1 : 0, Math.round(a.odenen)])] : null;

/** Kayıttan: bozuk, taşan ya da üst üste binen arsa atlanır. */
export function arsaYukle(d: unknown, size: number): { yil: number; say: number; son: number; l: Arsa[] } {
  const bos = { yil: 0, say: 0, son: 0, l: [] as Arsa[] };
  if (!Array.isArray(d) || !d.slice(0, 3).every((x) => Number.isInteger(x) && x >= 0)) return bos;
  const dolu = new Set<number>(), l: Arsa[] = [];
  for (const a of d.slice(3, 3 + ARSA.enCok * 2)) {
    if (!Array.isArray(a) || a.length < 11 || !a.every((x) => Number.isFinite(x) && x >= 0) || !a.slice(0, 5).every(Number.isInteger)) continue;
    const [no, i, j, n, bolge, bek, gun, bedel, bitis, kur, odenen] = a as number[];
    if (!no || l.some((x) => x.no === no) || !ARSA.boy.includes(n) || i + n > size || j + n > size || ![1, 2, 3].includes(bolge)) continue;
    const k = arsaKareleri({ i, j, n }).map(([x, y]) => y * size + x);
    if (k.some((x) => dolu.has(x))) continue;
    k.forEach((x) => dolu.add(x));
    l.push({ no, i, j, n, bolge: bolge as ArsaBolge, bekleten: bek === 1, gun, bedel, bitis, kuruldu: kur === 1, odenen });
  }
  return { yil: d[0], say: d[1], son: Math.max(d[2], ...l.map((a) => a.no)), l };
}
