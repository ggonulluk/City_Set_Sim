import { HIZMETLER, hizmetAd, hizmetIkon, hizmetVar, type HizmetId, type Kapsam } from '../data/hizmetler';
import { HIZMET_FIYAT } from '../data/ekonomi';
import { KARGO } from '../data/kargo';
import { OYLAMA, OYLAMA_KART, OYLAMA_METIN, VERGI_OZEL, VERGI_SIRASI, type VergiKalem } from '../data/vatandas';
import { mahalleAdi, mahalleKareleri, mahalleler } from './mahalle';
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
  /** SORULAR 277: oy veren mahalle (yoksa bütün şehir: eski kayıt ya da kural kapalı). `no`: bir sonraki oylama başka mahallede olsun diye. */
  mahalle?: { ad: string; no: number; ev: number; kare: number[] };
  /** Şehirdeki kazanan türden bina sayısı: başka yere kurulunca bir kez hatırlatılır. */
  toplam?: number;
}

/** Kazananın kurulabileceği kareler: mahalle ve çevresindeki birkaç kare (haritadaki çerçeve). */
export function oylamaAlani(w: World, kare: number[]): Set<number> {
  const N = w.size, r = OYLAMA.mahalle.pay, out = new Set<number>();
  for (const k of kare) {
    const i = k % N, j = Math.floor(k / N);
    for (let y = Math.max(0, j - r); y <= Math.min(N - 1, j + r); y++) for (let x = Math.max(0, i - r); x <= Math.min(N - 1, i + r); x++) out.add(y * N + x);
  }
  return out;
}

/** Bu mahalle için sayılan (çerçevenin içindeki) bina sayısı. */
function alandaki(w: World, id: HizmetId, kare: number[]): number {
  const alan = oylamaAlani(w, kare);
  let n = 0;
  for (const b of w.buildings.values()) {
    if (b.service !== id) continue;
    const [en, boy] = [b.w ?? 1, b.d ?? 1];
    let var_ = false;
    for (let y = 0; y < boy && !var_; y++) for (let x = 0; x < en && !var_; x++) var_ = alan.has((b.j + y) * w.size + b.i + x);
    if (var_) n++;
  }
  return n;
}

/** Çerçevenin içinde bu yapı için dokunulacak en iyi kare: mahallenin ortasına yakın, bölge boyanmamış yer önce. */
export function oylamaYeri(w: World, kare: number[], id: HizmetId): [number, number] | null {
  const N = w.size;
  let x = 0, y = 0, ev = 0;
  for (const k of kare) if (w.zones[k] === Zone.Residential) { x += k % N; y += Math.floor(k / N); ev++; }
  if (!ev) for (const k of kare) { x += k % N; y += Math.floor(k / N); ev++; }
  x /= ev; y /= ev;
  const puan = (k: number) => Math.hypot((k % N) - x, Math.floor(k / N) - y) + (w.zones[k] ? 4 : 0);
  for (const k of [...oylamaAlani(w, kare)].map((k) => [k, puan(k)] as const).sort((a, b) => a[1] - b[1])) {
    const i = k[0] % N, j = Math.floor(k[0] / N);
    if (!w.hizmetYeri(i, j, id).why) return [i, j];
  }
  return null;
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
export function oylamaSecenekleri(w: World, kare?: number[]): HizmetId[] {
  const aday = OYLAMA.havuz.filter((id) => hizmetVar(id, w.cag) && w.isUnlocked('hizmet', id));
  const gun = Math.floor(w.tick / gunTik());
  return aday
    .map((id, k) => ({ id, r: hash2(w.seed, gun * 31 + k, 0x0a) }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.id)
    // Mahallede kurulacak yeri olmayan yapı oylanmaz: söz tutulabilsin
    .reduce<HizmetId[]>((l, id) => (l.length < OYLAMA.secenek && (!kare || oylamaYeri(w, kare, id)) ? [...l, id] : l), []);
}

/** Oylamanın mahallesi (SORULAR 277): tohum ve günle seçilir, son oy veren mahalle sona kalır. */
function mahalleSec(w: World): { m: NonNullable<Oylama['mahalle']>; yer: [number, number]; secenek: HizmetId[] } | null {
  const hepsi = mahalleler(w), gun = Math.floor(w.tick / gunTik());
  const no = (m: (typeof hepsi)[number]) => (m.plan ? -m.plan : m.mj * w.size + m.mi + 1);
  const sira = hepsi.map((m) => ({ m, r: hash2(w.seed + gun, no(m), 0x277) + (no(m) === w.sonOyMahalle ? 2 : 0) })).sort((a, b) => a.r - b.r);
  for (const { m } of sira) {
    const kare = mahalleKareleri(w, m, hepsi), secenek = oylamaSecenekleri(w, kare);
    if (secenek.length >= 2) return { m: { ad: mahalleAdi(w, m, hepsi), no: no(m), ev: m.ev, kare }, yer: [m.i, m.j], secenek };
  }
  return null;
}

/** Oylamayı başlat: her ev ihtiyacına ve biraz da zevkine göre oy verir. */
export function oylamaBaslat(w: World): Oylama | null {
  const sec = OYLAMA.mahalle.acik ? mahalleSec(w) : null;
  if (OYLAMA.mahalle.acik && !sec) return null; // evleri kümelenmemiş ya da hiç boş yer yok: yarın yeniden bakılır
  const secenek = sec?.secenek ?? oylamaSecenekleri(w), icinde = sec && new Set(sec.m.kare);
  if (secenek.length < 2) return null;
  const oy = secenek.map(() => 0);
  const yer = secenek.map(() => [0, 0, 0]);
  for (const b of w.buildings.values()) {
    if (b.zone !== Zone.Residential || (icinde && !icinde.has(w.idx(b.i, b.j)))) continue;
    let best = 0, bv = -1;
    secenek.forEach((id, k) => {
      const v = istek(w, b.i, b.j, id) * (1 - OYLAMA.zevk) + hash2(b.i * 7 + k, b.j, w.seed + b.id) * OYLAMA.zevk;
      if (v > bv) { bv = v; best = k; }
    });
    oy[best]++;
    yer[best][0] += b.i; yer[best][1] += b.j; yer[best][2]++;
  }
  if (!oy.some((x) => x)) return null;
  return { secenek, oy, bas: w.tick, bit: w.tick + OYLAMA.sureSaat * TICKS_PER_HOUR, ...(sec ? { mahalle: sec.m, yer: sec.yer } : { yerler: yer }) };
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
    if (yeni.mahalle) { w.sonOyMahalle = yeni.mahalle.no; w.events.news.push({ text: OYLAMA_KART.basladi(yeni.mahalle.ad), soz: OYLAMA_METIN.basladi, i: yeni.yer![0], j: yeni.yer![1] }); }
    else w.events.news.push({ text: OYLAMA_METIN.basladi, i: -1, j: -1 });
    return;
  }
  if (o.kazanan === undefined) {
    if (w.tick < o.bit) return;
    const oy = gorunenOy({ ...o, kazanan: 0 }, w.tick);
    const k = oy.indexOf(Math.max(...oy));
    const yer = o.yerler?.[k];
    o.kazanan = k;
    o.sonTik = w.tick + OYLAMA.kurGun * gunTik();
    o.onceki = o.mahalle ? alandaki(w, o.secenek[k], o.mahalle.kare) : w.serviceCount(o.secenek[k]);
    if (o.mahalle) { o.toplam = w.serviceCount(o.secenek[k]); o.yer = oylamaYeri(w, o.mahalle.kare, o.secenek[k]) ?? o.yer; }
    if (yer && yer[2]) o.yer = [Math.round(yer[0] / yer[2]), Math.round(yer[1] / yer[2])];
    delete o.yerler;
    const [ikon, a] = ad(o.secenek[k]);
    const cerceve = o.mahalle ? ` ${OYLAMA_METIN.cerceve}` : '';
    w.events.news.push({ text: `${o.mahalle ? `${o.mahalle.ad}: ` : ''}${OYLAMA_METIN.sonuc(ikon, a)}${cerceve && `.${cerceve}`}`, ...(o.mahalle ? { soz: `${OYLAMA_METIN.sonuc(ikon, a)}.${cerceve}` } : {}), i: o.yer?.[0] ?? -1, j: o.yer?.[1] ?? -1 });
    return;
  }
  const id = o.secenek[o.kazanan];
  if ((o.mahalle ? alandaki(w, id, o.mahalle.kare) : w.serviceCount(id)) > (o.onceki ?? 0)) {
    const [ikon, a] = ad(id);
    w.oylamaYapildi++;
    w.events.news.push({ text: OYLAMA_METIN.yapildi(ikon, a), i: -1, j: -1 });
    w.oylama = null;
    w.sonrakiOylama = w.tick + OYLAMA.araGun * gunTik();
  } else if (w.tick >= (o.sonTik ?? 0)) {
    w.events.news.push({ text: OYLAMA_METIN.gecti, i: -1, j: -1 });
    w.oylama = null;
    w.sonrakiOylama = w.tick + OYLAMA.araGun * gunTik();
  } else if (o.mahalle && w.serviceCount(id) > (o.toplam ?? 0)) {
    o.toplam = w.serviceCount(id);
    w.events.news.push({ text: OYLAMA_METIN.uzak, i: o.yer?.[0] ?? -1, j: o.yer?.[1] ?? -1 });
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
