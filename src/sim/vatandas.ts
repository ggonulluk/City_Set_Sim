import { HIZMETLER, hizmetAd, hizmetIkon, hizmetVar, type HizmetId, type Kapsam } from '../data/hizmetler';
import { HIZMET_FIYAT } from '../data/ekonomi';
import { KARGO } from '../data/kargo';
import { OYLAMA, OYLAMA_METIN, VERGI_OZEL, VERGI_SIRASI, type VergiKalem } from '../data/vatandas';
import { hash2 } from './rng';
import { TICKS_PER_HOUR, Zone, type World } from './world';

/** Bir gün (tik). İşlev: world.ts ile döngüsel içe aktarmada modül yüklenirken sabit henüz yok. */
const gunTik = () => 24 * TICKS_PER_HOUR;

/** Süren ya da sonucu bekleyen mahalle oylaması (Not 56). Kayıtta `oylama`. */
export interface Oylama {
  secenek: HizmetId[];
  /** Evlerin oyları (başta hesaplanır, süre boyunca yavaş yavaş görünür). */
  oy: number[];
  bas: number;
  bit: number;
  /** Çocuğun oyu (seçenek sırası). */
  cocuk?: number;
  kazanan?: number;
  /** Kazanan bu tike kadar kurulmalı. */
  sonTik?: number;
  /** Oylama başında kazanan türden kaç bina vardı (yenisi kurulunca yapıldı). */
  onceki?: number;
  /** Oyların ortası: kamera ve kurulacak yer önerisi. */
  yer?: [number, number];
  /** Seçenek başına oy veren evlerin koordinat toplamı [Σi, Σj, n] (sonuçta `yer` olur). */
  yerler?: number[][];
}

/** Bir ev bu yapıyı ne kadar istiyor (0..1): yakınında yoksa çok. */
function istek(w: World, i: number, j: number, id: HizmetId): number {
  const k = Object.keys(HIZMETLER[id].kapsam)[0] as Kapsam | undefined;
  if (k) return 1 - w.coverageAt(i, j, k);
  let best = Infinity;
  for (const b of w.buildings.values()) if (b.service === id) best = Math.min(best, Math.abs(b.i - i) + Math.abs(b.j - j));
  return Math.min(1, best / OYLAMA.yakin);
}

/** Oylanabilecekler: çağda var ve açık. Tohum ve günle 3 tane. */
export function oylamaSecenekleri(w: World): HizmetId[] {
  const aday = OYLAMA.havuz.filter((id) => hizmetVar(id, w.cag) && w.isUnlocked('hizmet', id));
  const gun = Math.floor(w.tick / gunTik());
  return aday
    .map((id, k) => ({ id, r: hash2(w.seed, gun * 31 + k, 0x0a) }))
    .sort((a, b) => a.r - b.r)
    .slice(0, OYLAMA.secenek)
    .map((x) => x.id);
}

/** Oylamayı başlat: her ev ihtiyacına ve biraz da zevkine göre oy verir. */
export function oylamaBaslat(w: World): Oylama | null {
  const secenek = oylamaSecenekleri(w);
  if (secenek.length < 2) return null;
  const oy = secenek.map(() => 0);
  const yer = secenek.map(() => [0, 0, 0]);
  for (const b of w.buildings.values()) {
    if (b.zone !== Zone.Residential) continue;
    let best = 0, bv = -1;
    secenek.forEach((id, k) => {
      const v = istek(w, b.i, b.j, id) * (1 - OYLAMA.zevk) + hash2(b.i * 7 + k, b.j, w.seed + b.id) * OYLAMA.zevk;
      if (v > bv) { bv = v; best = k; }
    });
    oy[best]++;
    yer[best][0] += b.i; yer[best][1] += b.j; yer[best][2]++;
  }
  if (!oy.some((x) => x)) return null;
  return { secenek, oy, bas: w.tick, bit: w.tick + OYLAMA.sureSaat * TICKS_PER_HOUR, yerler: yer };
}

/** Şu an görünen oylar: süre ilerledikçe ev oyları gelir; çocuğun oyu hemen. */
export function gorunenOy(o: Oylama, tick: number): number[] {
  const p = o.kazanan !== undefined ? 1 : Math.max(0, Math.min(1, (tick - o.bas) / Math.max(1, o.bit - o.bas)));
  return o.oy.map((n, k) => Math.round(n * p) + (o.cocuk === k ? 1 : 0));
}

/** Çocuk oy verir (bir kez, oylama sürerken). */
export function oyVer(w: World, k: number): boolean {
  const o = w.oylama;
  if (!o || o.kazanan !== undefined || o.cocuk !== undefined || k < 0 || k >= o.secenek.length) return false;
  o.cocuk = k;
  return true;
}

/** Saatte bir: oylama başlat, bitir, kazanan kuruldu mu bak. */
export function oylamaSaat(w: World): void {
  const o = w.oylama;
  const ad = (id: HizmetId) => [hizmetIkon(id, w.cag), hizmetAd(id, w.cag)] as const;
  if (!o) {
    if (w.population < OYLAMA.nufus || w.tick < w.sonrakiOylama || Math.floor(w.hour) !== OYLAMA.basSaat) return;
    const yeni = oylamaBaslat(w);
    if (!yeni) return;
    w.oylama = yeni;
    w.events.news.push({ text: OYLAMA_METIN.basladi, i: -1, j: -1 });
    return;
  }
  if (o.kazanan === undefined) {
    if (w.tick < o.bit) return;
    const oy = gorunenOy({ ...o, kazanan: 0 }, w.tick);
    const k = oy.indexOf(Math.max(...oy));
    const yer = o.yerler?.[k];
    o.kazanan = k;
    o.sonTik = w.tick + OYLAMA.kurGun * gunTik();
    o.onceki = w.serviceCount(o.secenek[k]);
    if (yer && yer[2]) o.yer = [Math.round(yer[0] / yer[2]), Math.round(yer[1] / yer[2])];
    delete o.yerler;
    const [ikon, a] = ad(o.secenek[k]);
    w.events.news.push({ text: OYLAMA_METIN.sonuc(ikon, a, oy[k]), i: o.yer?.[0] ?? -1, j: o.yer?.[1] ?? -1 });
    return;
  }
  const id = o.secenek[o.kazanan];
  if (w.serviceCount(id) > (o.onceki ?? 0)) {
    const [ikon, a] = ad(id);
    w.oylamaYapildi++;
    w.events.news.push({ text: OYLAMA_METIN.yapildi(ikon, a), i: -1, j: -1 });
    w.oylama = null;
    w.sonrakiOylama = w.tick + OYLAMA.araGun * gunTik();
  } else if (w.tick >= (o.sonTik ?? 0)) {
    w.events.news.push({ text: OYLAMA_METIN.gecti, i: -1, j: -1 });
    w.oylama = null;
    w.sonrakiOylama = w.tick + OYLAMA.araGun * gunTik();
  }
}

/** Vergim nereye gidiyor: günlük giderin kalemlere dağılımı, büyükten küçüğe. */
export function vergiNereye(w: World): { kalem: VergiKalem; tutar: number; pay: number }[] {
  const t = new Map<VergiKalem, number>();
  const ekle = (k: VergiKalem, n: number) => t.set(k, (t.get(k) ?? 0) + n);
  for (const [k, b] of w.buildings) if (b.service) ekle(kalemOf(b.service), HIZMET_FIYAT[b.service].bakim + (b.service === 'kargo' ? w.kamyonetOf(k) * KARGO.kamyonetBakim : 0));
  ekle('yol', w.budgetPerDay().yol);
  const top = [...t.values()].reduce((a, b) => a + b, 0);
  if (top <= 0) return [];
  return VERGI_SIRASI.filter((k) => (t.get(k) ?? 0) > 0)
    .map((kalem) => ({ kalem, tutar: t.get(kalem)!, pay: t.get(kalem)! / top }))
    .sort((a, b) => b.tutar - a.tutar);
}

/** Hizmet binası hangi vergi kalemine girer. */
export function kalemOf(id: HizmetId): VergiKalem {
  const oz = VERGI_OZEL[id];
  if (oz) return oz;
  const h = HIZMETLER[id];
  if (h.uretim) return 'altyapi';
  const k = Object.keys(h.kapsam)[0] as Kapsam | undefined;
  if (k === 'egitim') return 'egitim';
  if (k === 'saglik') return 'saglik';
  if (k === 'guvenlik' || k === 'yangin') return 'guvenlik';
  if (k === 'mutluluk' || h.eglence || h.turistik) return 'park';
  return 'is';
}
