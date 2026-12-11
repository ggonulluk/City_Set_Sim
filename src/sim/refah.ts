import type { Building, World } from './world';
import { HIZMETLER, type HizmetId } from '../data/hizmetler';
import { HIZMET_FIYAT, TURIZM } from '../data/ekonomi';
import { DOGA, REFAH, REFAH_PARCA, REFAH_SIRASI, type RefahParcaId } from '../data/refah';
import { SUS_SIRASI } from '../data/suslar';
import { clamp } from './math';

/**
 * Turizm (Not 29): şehir dışına yol varsa turizm geliri ve turist sayısı.
 * Aynı türün k. yapısı 1/k getirir; farklı türler geliri artırır (çeşit bonusu).
 */
export function turizm(w: World): { gelir: number; turist: number; turler: number; bagli: boolean } {
  const bagli = w.traffic.connected;
  const sayi = new Map<HizmetId, number>();
  let gelir = 0;
  for (const b of w.buildings.values()) {
    if (!b.service) continue;
    let t = HIZMET_FIYAT[b.service].turizm;
    if (!t || !w.serviceConnected(b)) continue;
    if (b.service === 'kayak') t *= w.pisteBonus(b); // Not 35: pistler kayak turizmini artırır
    const k = (sayi.get(b.service) ?? 0) + 1;
    sayi.set(b.service, k);
    gelir += t / k;
  }
  if (!bagli) return { gelir: 0, turist: 0, turler: sayi.size, bagli };
  gelir *= 1 + Math.min(TURIZM.enCokBonus, TURIZM.cesitBonus * Math.max(0, sayi.size - 1));
  gelir = Math.round(gelir);
  return { gelir, turist: Math.round(gelir / TURIZM.turistBasi), turler: sayi.size, bagli };
}

export interface RefahParca { id: RefahParcaId | 'gurultu' | 'mac'; ikon: string; ad: string; puan: number; enCok: number; ogut: string }

export interface Refah {
  /** 0-100 */
  deger: number;
  parcalar: RefahParca[];
  turist: number;
  disBagli: boolean;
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
  const parcalar: RefahParca[] = [
    part('mutluluk', mutluluk), part('hizmet', hizmet), part('doga', dogaOrani(w, homes).toplam), part('eglence', eglence), part('sofra', sofra),
    part('trafik', trafik), part('altyapi', altyapi), part('turizm', turizmOran),
  ];
  // Gürültü cezası: gürültülü yere yakın ev payı
  if (noisy.length && homes.length) {
    const R = REFAH.gurultuYaricap;
    let near = 0;
    for (const h of homes) if (noisy.some((n) => {
      const s = HIZMETLER[n.service!].boyut;
      return h.i >= n.i - R && h.i < n.i + s + R && h.j >= n.j - R && h.j < n.j + s + R;
    })) near++;
    const ceza = Math.round((near / homes.length) * REFAH.gurultuCeza * 3);
    if (ceza > 0) parcalar.push({ id: 'gurultu', ikon: '🔊', ad: 'Gürültü', puan: -Math.min(REFAH.gurultuCeza, ceza), enCok: REFAH.gurultuCeza, ogut: 'Konser salonu, stadyum, lunapark evlere çok yakın' });
  }
  // Maç günü: son maçta otoparka rahat park edildi mi
  const m = w.traffic.matchStats, tot = m.parked + m.circled;
  if (tot >= 5) {
    const v = Math.round((m.parked / tot - 0.5) * 2 * REFAH.mac);
    if (v) parcalar.push({ id: 'mac', ikon: '⚽', ad: 'Maç günü', puan: v, enCok: REFAH.mac, ogut: v > 0 ? 'Taraftarlar otoparka rahat park etti' : 'Arabalar park yeri aradı: stadyumun yanına otopark kur' });
  }
  const deger = homes.length ? clamp(Math.round(parcalar.reduce((a, p) => a + p.puan, 0)), 0, 100) : 0;
  return { deger, parcalar, turist: tz.turist, disBagli: tz.bagli };
}

/** Doğa puanının parçaları (Not 56), her biri 0..1. */
export interface Doga { yesil: number; ulasim: number; temiz: number; geri: number; toplam: number }

/**
 * Doğa (Not 56): evlerin ne kadarının yakınında yeşil var, yolculukların ne kadarı arabasız,
 * elektriğin ne kadarı temiz. Yeşil denetimi toplam tablosuyla (her ev için sabit süre).
 */
export function dogaOrani(w: World, homes?: Building[]): Doga {
  const N = w.size;
  const green = new Uint8Array(N * N);
  for (const tr of w.terrain.trees) green[Math.floor(tr.z) * N + Math.floor(tr.x)] = 1;
  const yesilSus = new Set(DOGA.yesilSus.map((id) => SUS_SIRASI.indexOf(id as never) + 1));
  for (let k = 0; k < N * N; k++) if (w.decor[k] && yesilSus.has(w.decor[k])) green[k] = 1;
  const evler: Building[] = homes ?? [];
  let temizUretim = 0, tumUretim = 0;
  const geriler: Building[] = [];
  for (const b of w.buildings.values()) {
    if (!homes && b.zone === 1 && !b.service) evler.push(b);
    if (!b.service) continue;
    const def = HIZMETLER[b.service];
    if (b.service === 'geridonusum') geriler.push(b);
    if (b.service === 'park') for (let dj = 0; dj < def.boyut; dj++) for (let di = 0; di < def.boyut; di++) if (w.inBounds(b.i + di, b.j + dj)) green[(b.j + dj) * N + b.i + di] = 1;
    const e = def.uretim?.elektrik ?? 0;
    if (e) { tumUretim += e; if (!DOGA.kirli.includes(b.service)) temizUretim += e; }
  }
  // Toplam tablosu: (N+1)² içinde [0,i)×[0,j) yeşil sayısı
  const W = N + 1, sum = new Int32Array(W * W);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) sum[(j + 1) * W + i + 1] = green[j * N + i] + sum[j * W + i + 1] + sum[(j + 1) * W + i] - sum[j * W + i];
  const R = DOGA.yaricap;
  let yesilEv = 0, geriEv = 0;
  const G = DOGA.geriYaricap;
  for (const h of evler) {
    if (geriler.some((g) => Math.abs(g.i + 0.5 - h.i) <= G && Math.abs(g.j + 0.5 - h.j) <= G)) geriEv++;
    const i0 = Math.max(0, h.i - R), j0 = Math.max(0, h.j - R), i1 = Math.min(N, h.i + R + 1), j1 = Math.min(N, h.j + R + 1);
    if (sum[j1 * W + i1] - sum[j0 * W + i1] - sum[j1 * W + i0] + sum[j0 * W + i0] > 0) yesilEv++;
  }
  const yesil = evler.length ? yesilEv / evler.length : 0;
  const geri = evler.length ? geriEv / evler.length : 0;
  const t = w.traffic;
  const ulasim = clamp((t.walkShare + t.bikeShare + t.railShare) / DOGA.ulasimTam, 0, 1);
  const temiz = tumUretim > 0 ? temizUretim / tumUretim : 0;
  const A = DOGA.agirlik;
  return { yesil, ulasim, temiz, geri, toplam: A.yesil * yesil + A.ulasim * ulasim + A.temiz * temiz + A.geri * geri };
}

/** Sıradaki parçalar (kartta gösterim sırası). */
export const PARCA_SIRASI = REFAH_SIRASI;
