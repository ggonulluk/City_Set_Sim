import { SU_YONETIM, SU_YONETIM_KART, SU_YONETIM_METIN } from '../data/suYonetim';
import { DESTEK, EKONOMI_USTA_KART, EKONOMI_USTA_METIN } from '../data/ekonomiUsta';
import { issizCeza } from './ekonomiUsta';
import { SEFER } from '../data/sefer';
import { FIRTINA, FIRTINA_KART, FIRTINA_METIN } from '../data/firtina';
import { TAKIM_KART, TAKIM_NESE } from '../data/takim';
import type { Building, World } from './world';
import { HIZMETLER, gercekYerde, IKONIK, type HizmetId } from '../data/hizmetler';
import { HIZMET_FIYAT, TURIZM } from '../data/ekonomi';
import { HAVALIMANI } from '../data/havalimani';
import { FABRIKA_ETKI, FABRIKA_ETKI_METIN } from '../data/fabrikaEtki';
import { etkiPuan, fabrikaEtki } from './fabrikaEtki';
import { ARSA, ARSA_METIN } from '../data/arsa';
import { bosArsaPayi } from './arsa';
import { REFAH_GURULTU_BUYUK, DOGA, ERISIM, ERISIM_METIN, ERISIM_OGE, REFAH, REFAH_METIN, REFAH_PARCA, REFAH_SIRASI, type ErisimOge, type RefahParcaId } from '../data/refah';
import { HAZIRLIK, HAZIRLIK_KART, HAZIRLIK_METIN, SUS_SIRASI } from '../data/suslar';
import { hazirlikPay } from './toplanma';
import { clamp } from './math';
import { OTEL } from '../data/pazarOtel';
import { AGIRLAMA, AGIRLAMA_OGUT } from '../data/cekim';
import { kaynakOrani, turistYeri } from './cekim';
import { oteller } from './pazarOtel';
import { EGLENCE_SEMTI } from '../data/eglenceSemti';

/**
 * Turizm (Not 29): şehir dışına yol varsa turizm geliri ve turist sayısı.
 * Aynı türün k. yapısı 1/k getirir; farklı türler geliri artırır (çeşit bonusu).
 */
export function turizm(w: World): { gelir: number; turist: number; turler: number; bagli: boolean; tavan: boolean; sinir: boolean } {
  // Not 77: havalimanı da dış bağlantıdır (turist uçakla gelir) ve turizmi artırır
  const ucak = w.havalimanlari().length > 0;
  const bagli = w.traffic.connected || ucak || w.railNet.disBagli; // SORULAR 241: tren de turist getirir
  const sayi = new Map<HizmetId, number>();
  let gelir = 0;
  for (const b of w.buildings.values()) {
    if (!b.service) continue;
    let t = HIZMET_FIYAT[b.service].turizm;
    if (!t || !w.serviceConnected(b)) continue;
    if (b.service === 'kayak') t *= w.pisteBonus(b); // Not 35: pistler kayak turizmini artırır
    if (gercekYerde(b.service, b.i, b.j, w.size)) t *= IKONIK.turizm; // Not 63: gerçek yerindeki ikonik yapı
    const k = (sayi.get(b.service) ?? 0) + 1;
    sayi.set(b.service, k);
    gelir += t / k;
  }
  // Eğlence semti (bölge planı) fazladan çeşit sayılır; tavan aynı
  const cesit = TURIZM.cesitBonus * Math.max(0, sayi.size - 1), tavan = cesit >= TURIZM.enCokBonus - 1e-9;
  if (!bagli) return { gelir: 0, turist: 0, turler: sayi.size, bagli, tavan, sinir: false };
  gelir *= 1 + Math.min(TURIZM.enCokBonus, cesit + (w.eglenceSemti.yerler.length ? EGLENCE_SEMTI.cesit * TURIZM.cesitBonus : 0));
  if (ucak) gelir *= HAVALIMANI.turizm;
  if (w.railNet.disBagli) gelir *= SEFER.turizm;
  // SORULAR 193: dolu oteller gezilecek yerlerin etkisini büyütür, tek başına turist getirmez
  if (gelir) gelir += Math.min(gelir * OTEL.artis, OTEL.oda * TURIZM.turistBasi) * [...oteller(w).values()].filter((d) => d === 'dolu').length;
  // SORULAR 289: gerçek ekonomide şehir ancak ağırlayabildiği kadar turist çeker
  const g = AGIRLAMA.acik ? w.ekoGuc : 0, yer = turistYeri(w.population, kaynakOrani(w)) * TURIZM.turistBasi, sinir = g > 0 && gelir > yer;
  if (sinir) gelir -= g * (gelir - yer);
  return { gelir: Math.round(gelir * TURIZM.gelirCarpan), turist: Math.round(gelir / TURIZM.turistBasi), turler: sayi.size, bagli, tavan, sinir };
}

export interface RefahParca { id: RefahParcaId | 'gurultu' | 'mac' | 'takim' | 'vergi' | 'firtina' | 'kisinti' | 'hazirlik' | 'issizlik' | 'fabGurultu' | 'fabHava' | 'bosArsa'; ikon: string; ad: string; puan: number; enCok: number; ogut: string; /** Öğüdü satırın altında da yazılır. */ altYazi?: boolean }

export interface Refah {
  /** 0-100 */
  deger: number;
  parcalar: RefahParca[];
  turist: number;
  disBagli: boolean;
  /** Herkes için şehir (Not 56): bank, gölge ve yaya geçidi üçü de yakın evlerin payı. */
  erisim: number;
  /** Not 95: kısmi puan (her öğe üçte bir) ve en çok komşusu eksik olan ev. */
  erisimKismi: number;
  erisimHedef: ErisimHedef | null;
}

/** Refahı hesapla (pahalı değil ama her tikte değil: World önbelleğe alır). */
export function hesaplaRefah(w: World): Refah {
  const homes: Building[] = [];
  const fun = new Set<HizmetId>();
  const noisy: Building[] = [];
  for (const b of w.buildings.values()) {
    if (b.zone === 1) homes.push(b);
    if (!b.service || !w.serviceConnected(b)) continue;
    const def = HIZMETLER[b.service];
    if (def.eglence || def.turistik) fun.add(b.service);
    if (def.gurultu) noisy.push(b);
  }
  const P = REFAH_PARCA;
  const part = (id: RefahParcaId, oran: number): RefahParca => ({ id, ...P[id], puan: Math.round(clamp(oran, 0, 1) * P[id].enCok) });

  // Mutluluk: evlerin ortalama mutluluk kapsamı
  let mut = 0;
  for (const h of homes) mut += w.coverageAt(h.i, h.j, 'mutluluk');
  const mutluluk = homes.length ? mut / homes.length / REFAH.mutlulukTam : 0;
  // Hizmet: hizmet bekleyen (büyüyemeyen) ev payı
  let bekleyen = 0;
  for (const h of homes) if (w.blocked.has(w.idx(h.i, h.j))) bekleyen++;
  const hizmet = homes.length ? 1 - bekleyen / homes.length : 0;
  // Eğlence çeşidi: nüfusa göre gereken farklı tür
  const gerek = Math.min(REFAH.enCokTur, 1 + Math.floor(w.population / REFAH.turBasinaNufus));
  const eglence = fun.size / gerek;
  const trafik = w.traffic.cars.length < 5 ? 1 : w.traffic.score;
  const sup = (k: 'su' | 'elektrik') => { const s = w.supply[k]; return s.tuketim <= 0 ? 1 : s.uretim / s.tuketim; };
  const altyapi = Math.min(sup('su'), sup('elektrik'));
  const tz = turizm(w);
  const turizmOran = tz.turist / Math.max(REFAH.turistEnAz, w.population * REFAH.turistPay);
  // Sofra (Not 8): nüfusa yeten taze gıda türü sayısı / 3
  const t = w.taze;
  const sofra = t.ihtiyac <= 0 ? 0 : (['sut', 'meyve', 'balik'] as const).filter((k) => t[k] >= t.ihtiyac).length / 3;
  const ed = erisimDetay(w, homes);
  const parcalar: RefahParca[] = [
    part('mutluluk', mutluluk), part('hizmet', hizmet), part('doga', dogaOrani(w, homes).toplam), part('erisim', ed.kismi), part('eglence', eglence), part('sofra', sofra),
    part('trafik', trafik), part('altyapi', altyapi), part('turizm', turizmOran),
  ];
  if (tz.sinir) for (const p of parcalar) if (p.id === 'turizm') p.ogut = AGIRLAMA_OGUT;
  if (w.suUsta && w.serviceCount('sukulesi') >= SU_YONETIM.kuyu) for (const p of parcalar) if (p.id === 'altyapi') p.ogut = SU_YONETIM_METIN.altyapi; // SORULAR 274
  // Gürültü cezası: gürültülü yere yakın ev payı
  if (noisy.length && homes.length) {
    let near = 0;
    for (const h of homes) if (noisy.some((n) => {
      const g = HIZMETLER[n.service!].gurultu, R = typeof g === 'number' ? g : REFAH.gurultuYaricap;
      const s = n.w ?? 1, t = n.d ?? s;
      return h.i >= n.i - R && h.i < n.i + s + R && h.j >= n.j - R && h.j < n.j + t + R;
    })) near++;
    // Yakındaki gürültü yalnızca havalimanı ya da rampaysa öğüt onları söyler
    const buyuk = !noisy.some((n) => typeof HIZMETLER[n.service!].gurultu !== 'number' && homes.some((h) => { const R = REFAH.gurultuYaricap, s = n.w ?? 1; return h.i >= n.i - R && h.i < n.i + s + R && h.j >= n.j - R && h.j < n.j + (n.d ?? s) + R; }));
    const ceza = Math.round((near / homes.length) * REFAH.gurultuCeza * 3);
    if (ceza > 0) parcalar.push({ id: 'gurultu', ikon: '🔊', ad: 'Gürültü', puan: -Math.min(REFAH.gurultuCeza, ceza), enCok: REFAH.gurultuCeza, ogut: buyuk ? REFAH_GURULTU_BUYUK : 'Konser salonu, stadyum, lunapark evlere çok yakın' });
  }
  // SORULAR 307: evlere yakın fabrikanın gürültüsü ve dumanı
  if (FABRIKA_ETKI.acik) {
    const e = fabrikaEtki(w, homes), M = FABRIKA_ETKI_METIN;
    for (const [id, k] of [['fabGurultu', 'gurultu'], ['fabHava', 'hava']] as const) {
      const p = etkiPuan(e[k], FABRIKA_ETKI[k]);
      if (p) parcalar.push({ id, ...M[k], puan: -p, enCok: FABRIKA_ETKI[k].enCok, altYazi: true });
    }
  }
  // SORULAR 315: alıcısının boş tuttuğu arsa
  if (w.arsalar.length) {
    const p = Math.min(ARSA.bos.enCok, Math.round(bosArsaPayi(w, homes) * ARSA.bos.kat));
    if (p) parcalar.push({ id: 'bosArsa', ...ARSA_METIN.bos, puan: -p, enCok: ARSA.bos.enCok, altYazi: true });
  }
  // Maç günü: son maçta otoparka rahat park edildi mi
  const m = w.traffic.matchStats, tot = m.parked + m.circled;
  if (tot >= 5) {
    const v = Math.round((m.parked / tot - 0.5) * 2 * REFAH.mac);
    if (v) parcalar.push({ id: 'mac', ikon: '⚽', ad: 'Maç günü', puan: v, enCok: REFAH.mac, ogut: v > 0 ? 'Taraftarlar otoparka rahat park etti' : 'Arabalar park yeri aradı: stadyumun yanına otopark kur' });
  }
  // SORULAR 203: takım kazandı, bir ay sevinç
  if (w.takimNese > w.tick) parcalar.push({ id: 'takim', ikon: '🏆', ad: TAKIM_KART.nese.ad, puan: TAKIM_NESE.puan, enCok: TAKIM_NESE.puan, ogut: TAKIM_KART.nese.ogut });
  // SORULAR 262: vapurlar önceden durdurulmadı, iskeledekiler ıslandı
  if (w.islakBitis > w.tick) parcalar.push({ id: 'firtina', ikon: FIRTINA_KART.islakIkon, ad: FIRTINA_KART.islakAd, puan: -FIRTINA.vapur.islak, enCok: FIRTINA.vapur.islak, ogut: FIRTINA_METIN.vapur.islak });
  // SORULAR 270: toplanma alanına yürüyebilen ev payı; sarsıntıda alan yoksa bir gün eksi
  if (HAZIRLIK.acik && homes.length) {
    const pay = hazirlikPay(w), eksik = w.hazirlikBitis > w.tick;
    const v = Math.round(pay * HAZIRLIK.puan) - (eksik ? Math.round((1 - pay) * HAZIRLIK.ceza) : 0);
    if (v || eksik) parcalar.push({ id: 'hazirlik', ikon: HAZIRLIK_KART.ikon, ad: HAZIRLIK_KART.ad, puan: v, enCok: v < 0 ? HAZIRLIK.ceza : HAZIRLIK.puan, ogut: pay > 0.99 ? HAZIRLIK_METIN.iyi : HAZIRLIK_METIN.kotu });
  }
  // SORULAR 274: su kısıntısı (yalnızca Usta Başkan)
  if (w.suKisinti) { const p = SU_YONETIM.kisinti[w.suKisinti].refah; parcalar.push({ id: 'kisinti', ikon: '🚱', ad: SU_YONETIM_KART.refahAd, puan: -p, enCok: p, ogut: SU_YONETIM_KART.refahOgut }); }
  // SORULAR 255: işsizlik (yalnızca gerçek ekonomi); sosyal yardım azaltır
  if (w.destekVar && w.population > 0) { const p = issizCeza(w.issiz / w.population, w.destek.yardim); if (p) parcalar.push({ id: 'issizlik', ikon: '💼', ad: EKONOMI_USTA_KART.destek.refahAd, puan: -p, enCok: DESTEK.refah.enCok, ogut: EKONOMI_USTA_METIN.destek.refah }); }
  // Not 149: vergi kademesi ailelerin refahını da etkiler (yalnızca bütçeli oyunda)
  const vr = w.mode === 'simulasyon' ? REFAH.vergi[w.tax] ?? 0 : 0;
  if (vr) {
    const M = REFAH_METIN.vergi;
    parcalar.push({ id: 'vergi', ikon: M.ikon, ad: M.ad, puan: vr, enCok: Math.abs(vr), ogut: vr > 0 ? M.iyi : M.kotu });
  }
  const deger = homes.length ? clamp(Math.round(parcalar.reduce((a, p) => a + p.puan, 0)), 0, 100) : 0;
  return { deger, parcalar, turist: tz.turist, disBagli: tz.bagli, erisim: ed.tam, erisimKismi: ed.kismi, erisimHedef: ed.hedef };
}

/** Doğa puanının parçaları (Not 56), her biri 0..1. */
export interface Doga { yesil: number; ulasim: number; temiz: number; geri: number; toplam: number }

/**
 * Toplam tablosu (integral image): "bu karenin R kare çevresinde işaretli kare var mı?" sorusunu
 * her ev için sabit sürede yanıtlar.
 */
export function yakinlik(N: number, grid: Uint8Array): (i: number, j: number, R: number) => boolean {
  const W = N + 1, sum = new Int32Array(W * W);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) sum[(j + 1) * W + i + 1] = (grid[j * N + i] ? 1 : 0) + sum[j * W + i + 1] + sum[(j + 1) * W + i] - sum[j * W + i];
  return (i, j, R) => {
    const i0 = Math.max(0, i - R), j0 = Math.max(0, j - R), i1 = Math.min(N, i + R + 1), j1 = Math.min(N, j + R + 1);
    return i1 > i0 && j1 > j0 && sum[j1 * W + i1] - sum[j0 * W + i1] - sum[j1 * W + i0] + sum[j0 * W + i0] > 0;
  };
}

/** Yeşil kareler: ağaç, park, ağaç/çiçek/çalı süsü (doğa puanı ve gölge). */
export function yesilIzgara(w: World): Uint8Array {
  const N = w.size;
  const green = new Uint8Array(N * N);
  for (const tr of w.terrain.trees) green[Math.floor(tr.z) * N + Math.floor(tr.x)] = 1;
  const yesilSus = new Set(DOGA.yesilSus.map((id) => SUS_SIRASI.indexOf(id as never) + 1));
  for (let k = 0; k < N * N; k++) if (w.decor[k] && yesilSus.has(w.decor[k])) green[k] = 1;
  for (const b of w.buildings.values()) {
    if (b.service !== 'park') continue;
    const n = HIZMETLER.park.boyut;
    for (let dj = 0; dj < n; dj++) for (let di = 0; di < n; di++) if (w.inBounds(b.i + di, b.j + dj)) green[(b.j + dj) * N + b.i + di] = 1;
  }
  return green;
}

export const evlerOf = (w: World) => [...w.buildings.values()].filter((b) => b.zone === 1 && !b.service);

/**
 * Doğa (Not 56): evlerin ne kadarının yakınında yeşil var, yolculukların ne kadarı arabasız,
 * elektriğin ne kadarı temiz, atığın ne kadarı geri dönüşüyor.
 */
export function dogaOrani(w: World, homes?: Building[]): Doga {
  const evler = homes ?? evlerOf(w);
  const yakin = yakinlik(w.size, yesilIzgara(w));
  let temizUretim = 0, tumUretim = 0;
  const geriler: Building[] = [];
  for (const b of w.buildings.values()) {
    if (!b.service) continue;
    if (b.service === 'geridonusum') geriler.push(b);
    const e = HIZMETLER[b.service].uretim?.elektrik ?? 0;
    if (e) { tumUretim += e; if (!DOGA.kirli.includes(b.service)) temizUretim += e; }
  }
  let yesilEv = 0, geriEv = 0;
  const G = DOGA.geriYaricap;
  for (const h of evler) {
    if (geriler.some((g) => Math.abs(g.i + 0.5 - h.i) <= G && Math.abs(g.j + 0.5 - h.j) <= G)) geriEv++;
    if (yakin(h.i, h.j, DOGA.yaricap)) yesilEv++;
  }
  const yesil = evler.length ? yesilEv / evler.length : 0;
  const geri = evler.length ? geriEv / evler.length : 0;
  const t = w.traffic;
  const ulasim = clamp((t.walkShare + t.bikeShare + t.railShare) / DOGA.ulasimTam, 0, 1);
  const temiz = tumUretim > 0 ? temizUretim / tumUretim : 0;
  const A = DOGA.agirlik;
  return { yesil, ulasim, temiz, geri, toplam: A.yesil * yesil + A.ulasim * ulasim + A.temiz * temiz + A.geri * geri };
}

/**
 * Herkes için şehir (Not 56, erişilebilirlik): yakınında dinlenecek bank, gölge yapan yeşil ve
 * rampalı yaya geçidi olan evlerin payı (0..1). Yaşlılar, bebek arabası ve tekerlekli sandalye için.
 */
export function erisimOrani(w: World, homes?: Building[]): number {
  return erisimDetay(w, homes).tam;
}

/** `konur`: eksiklerden, yakınında boş yeri olanlar (Not 113). */
export interface ErisimHedef { i: number; j: number; eksik: ErisimOge[]; konur: ErisimOge[] }
export interface ErisimDetay {
  /** Üçü de yakın evlerin payı. */
  tam: number;
  /** Evlerin ortalama kısmi puanı: her öğe üçte bir (Not 95). */
  kismi: number;
  /** Gösterilecek eksik ev: çevresinde en çok eksik ev olan (bir öğe koymak çok evi düzeltir). */
  hedef: ErisimHedef | null;
}

/** Toplam tablosuyla "bu karenin R çevresinde kaç işaretli kare var?" */
function sayac(N: number, grid: Uint8Array): (i: number, j: number, R: number) => number {
  const W = N + 1, sum = new Int32Array(W * W);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) sum[(j + 1) * W + i + 1] = grid[j * N + i] + sum[j * W + i + 1] + sum[(j + 1) * W + i] - sum[j * W + i];
  return (i, j, R) => {
    const i0 = Math.max(0, i - R), j0 = Math.max(0, j - R), i1 = Math.min(N, i + R + 1), j1 = Math.min(N, j + R + 1);
    return i1 > i0 && j1 > j0 ? sum[j1 * W + i1] - sum[j0 * W + i1] - sum[j1 * W + i0] + sum[j0 * W + i0] : 0;
  };
}

/** Herkesin geçebildiği yerler: yaya geçidi ve asansörlü yaya üst geçidi (merdivenlisi sayılmaz, SORULAR 230). */
const gecitIzgara = (w: World): Uint8Array => (w.yayaUst.includes(2) ? w.crossings.map((x, k) => (x || w.yayaUst[k] === 2 ? 1 : 0)) : w.crossings);

/** Her evin eksikleri, kısmi puan ve gösterilecek ev (Not 95). */
export function erisimDetay(w: World, homes?: Building[]): ErisimDetay {
  const evler = homes ?? evlerOf(w);
  if (!evler.length) return { tam: 0, kismi: 0, hedef: null };
  const N = w.size, bankK = SUS_SIRASI.indexOf('bank') + 1;
  const bank = new Uint8Array(N * N);
  for (let k = 0; k < N * N; k++) if (w.decor[k] === bankK || w.ek[k] === bankK) bank[k] = 1;
  const yak: Record<ErisimOge, (i: number, j: number) => boolean> = {
    bank: ((f) => (i: number, j: number) => f(i, j, ERISIM.bank))(yakinlik(N, bank)),
    golge: ((f) => (i: number, j: number) => f(i, j, ERISIM.golge))(yakinlik(N, yesilIzgara(w))),
    gecit: ((f) => (i: number, j: number) => f(i, j, ERISIM.gecit))(yakinlik(N, gecitIzgara(w))),
  };
  let tam = 0, puan = 0;
  const eksikler: { h: Building; eksik: ErisimOge[] }[] = [];
  const eksikIzgara = new Uint8Array(N * N);
  for (const h of evler) {
    const eksik = ERISIM_OGE.filter((o) => !yak[o](h.i, h.j));
    puan += (3 - eksik.length) / 3;
    if (!eksik.length) { tam++; continue; }
    eksikler.push({ h, eksik });
    eksikIzgara[h.j * N + h.i] = 1;
  }
  let hedef: ErisimHedef | null = null;
  if (eksikler.length) {
    const say = sayac(N, eksikIzgara), R = ERISIM_METIN.pencere;
    // çok komşusu eksik olan önce; eşitse eksiği az olan (çabuk tamamlanır), sonra konuma göre (kararlı)
    const sirali = eksikler.map((e, n) => ({ ...e, n, v: say(e.h.i, e.h.j, R) * 4 + (3 - e.eksik.length) })).sort((a, b) => b.v - a.v || a.n - b.n);
    // Not 113: eksiklerin hepsine yakınında boş yer olan ilk ev; yoksa en çok eksiğine yer olan
    for (const { h, eksik } of sirali.slice(0, ERISIM_METIN.aday)) {
      const alan = erisimAlani(w, h.i, h.j, eksik), konur = eksik.filter((o) => alan.some((a) => a.oge === o));
      if (!hedef || konur.length / eksik.length > hedef.konur.length / hedef.eksik.length) hedef = { i: h.i, j: h.j, eksik, konur };
      if (konur.length === eksik.length) break;
    }
  }
  return { tam: tam / evler.length, kismi: puan / evler.length, hedef };
}

/** Not 113: eksik öğenin konacağı kareler; `oge` o karede kurulacak şey. */
export interface ErisimAlan { kare: number; oge: ErisimOge }
export const ERISIM_SUS = { bank: 'bank', golge: 'susAgaci', gecit: 'gecit' } as const;

/** Bir evin eksikleri (yalnızca o ev için; alan boyaması sürerken her değişiklikte sorulur). */
export function evEksik(w: World, i: number, j: number): ErisimOge[] {
  const N = w.size, bankK = SUS_SIRASI.indexOf('bank') + 1, yesil = yesilIzgara(w);
  const var_: Record<ErisimOge, (k: number) => boolean> = { bank: (k) => w.decor[k] === bankK || w.ek[k] === bankK, golge: (k) => !!yesil[k], gecit: (k) => !!w.crossings[k] || w.yayaUst[k] === 2 };
  return ERISIM_OGE.filter((o) => !cevre(N, i, j, ERISIM[o]).some(var_[o]));
}

function cevre(N: number, i: number, j: number, R: number): number[] {
  const out: number[] = [];
  for (let b = Math.max(0, j - R); b <= Math.min(N - 1, j + R); b++) for (let a = Math.max(0, i - R); a <= Math.min(N - 1, i + R); a++) out.push(b * N + a);
  return out;
}

/**
 * Not 113: eksik öğelerin gerçekten konabileceği ve evi tamamlayacağı kareler.
 * Bank ile ağaç aynı boş kareye sığar gibi görünür ama her kareye tek süs konur: ağaç yeri dar (2 kare) olduğundan
 * yakın kareler ağaca, uzak kareler banka ayrılır; ağaca ayrılınca banka yer kalmıyorsa kareler sırayla paylaşılır.
 */
export function erisimAlani(w: World, i: number, j: number, eksik: ErisimOge[]): ErisimAlan[] {
  const N = w.size, konur = (o: ErisimOge) => (eksik.includes(o) ? cevre(N, i, j, ERISIM[o]).filter((k) => w.canDecor(k % N, Math.floor(k / N), ERISIM_SUS[o])) : []);
  const gecit = konur('gecit'), bank = konur('bank'), agac = new Set(konur('golge'));
  const uzakBank = bank.filter((k) => !agac.has(k)), ortak = bank.filter((k) => agac.has(k));
  if (!uzakBank.length && ortak.length > 1) ortak.forEach((k, n) => { if (n % 2) { agac.delete(k); uzakBank.push(k); } });
  return [
    ...uzakBank.map((kare) => ({ kare, oge: 'bank' as const })),
    ...[...agac].map((kare) => ({ kare, oge: 'golge' as const })),
    ...gecit.map((kare) => ({ kare, oge: 'gecit' as const })),
  ];
}

/** Sıradaki parçalar (kartta gösterim sırası). */
export const PARCA_SIRASI = REFAH_SIRASI;
