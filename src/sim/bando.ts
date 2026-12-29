import { citVar } from './kordon';
import { BANDO, BANDO_DIZI } from '../data/bando';
import { SUS_SIRASI } from '../data/suslar';
import { duranlar, kentMeydani, type DuranKisi, type Meydan } from './kentMeydani';
import type { World } from './world';

/** Bugün bandonun çalacağı meydan (bayram ve kent meydanı varsa; birden çoksa en büyüğü). */
export function bandoMeydani(w: World): Meydan | null {
  return BANDO.acik && !w.merkez && w.takvimOlay?.bando ? kentMeydani(w) : null;
}

/** O saatte müzik çalıyor mu. */
export const bandoCalar = (saat: number): boolean => BANDO.saat.some(([a, b]) => saat >= a && saat < b);

/** Gelen pay (0..1): birer birer gelir, birer birer ayrılırlar. */
export const bandoPay = (saat: number): number => Math.max(0, Math.min(1, (saat - BANDO.gel) / BANDO.giris, (BANDO.git - saat) / BANDO.giris));

/** O saatteki izleyici sayısı: konser başlayınca toplanır, arada azalır. */
export function izleyiciSayisi(saat: number): number {
  if (!bandoPay(saat)) return 0;
  const g = Math.max(...BANDO.saat.map(([a, b]) => Math.max(0, Math.min(1, (saat - a) / 0.3 + 1, (b - saat) / 0.3 + 1))));
  return Math.round(BANDO.izleyici * bandoPay(saat) * (BANDO.ara + (1 - BANDO.ara) * g));
}

/** Müziğin duyulma payı: kameranın meydana uzaklığı (kare) ve yakınlığı (0 uzak .. 1 yakın). */
export function bandoGucu(uzaklik: number, yakinlik: number): number {
  const d = Math.max(0, Math.min(1, (BANDO.uzak - uzaklik) / (BANDO.uzak - BANDO.yakin)));
  return d * d * (0.15 + 0.85 * Math.max(0, Math.min(1, yakinlik)));
}

export interface BandoYeri { x: number; z: number; yon: number; kisi: { x: number; z: number }[] }
const CESME = SUS_SIRASI.indexOf('cesme') + 1, CAY = SUS_SIRASI.indexOf('cayBahcesi') + 1;
/** Meydanın ortasından ilk açılıştaki kameraya doğru (çeyrek kare): ortadaki çeşme bandoyu örtmesin. */
const ON = 3;
const BOYLU = new Set(SUS_SIRASI.map((s, k) => (s === 'susAgaci' || s === 'cesme' || s === 'cayBahcesi' || s === 'toplanma' ? k + 1 : 0)).filter(Boolean));

/**
 * Bandonun yeri: taşların üstünde, süslerden uzak. Önce dizilişin en rahat sığdığı yer ve yön aranır; süslerle dolu
 * meydanda süse denk gelen kişi en yakın boş noktaya kayar. Rastgelelik yok.
 */
export function bandoYeri(w: World, m: Meydan): BandoYeri {
  const tas = new Set(m.kareler), [ox, oz] = m.orta;
  /** Noktanın en yakın engele payı (eksi: engelin içinde ya da taşın dışında). */
  const bos = (x: number, z: number): number => {
    const i = Math.floor(x), j = Math.floor(z);
    if (!w.inBounds(i, j) || !tas.has(w.idx(i, j)) || w.paths[w.idx(i, j)]) return -1;
    let p = 0.12;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      if (!w.inBounds(i + a, j + b)) continue;
      const k = w.idx(i + a, j + b);
      if (w.decor[k]) p = Math.min(p, Math.hypot(x - (i + a + 0.5), z - (j + b + 0.5)) - (w.decor[k] === CAY ? 0.58 : w.decor[k] === CESME ? 0.38 : citVar(w, k) ? 0.6 : 0.22));
    }
    return p;
  };
  /** İlk açılıştaki kameraya göre önünde (güneydoğuda) boylu bir süs var mı: 1 örtülü, 0 açık. */
  const ortulu = (x: number, z: number): number => {
    for (const t of [0.3, 0.6, 0.9]) {
      const i = Math.floor(x + t), j = Math.floor(z + t);
      if (w.inBounds(i, j) && BOYLU.has(w.decor[w.idx(i, j)]) && Math.hypot(x + t - i - 0.5, z + t - j - 0.5) < 0.42) return 1;
    }
    return 0;
  };
  const yer = (x: number, z: number, yon: number) => { const s = Math.sin(yon), c = Math.cos(yon); return BANDO_DIZI.map(([, on, yan]) => ({ x: x + on * s + yan * c, z: z + on * c - yan * s })); };
  let en = -Infinity, sec: BandoYeri = { x: ox, z: oz, yon: 0, kisi: yer(ox, oz, 0) };
  for (let b = -6; b <= 6; b++) for (let a = -6; a <= 6; a++) for (let y = 0; y < 4; y++) {
    const x = ox + a * 0.25, z = oz + b * 0.25, yon = y * Math.PI / 2, kisi = yer(x, z, yon);
    const puan = kisi.reduce((t, k) => t + Math.min(0, bos(k.x, k.z) - 0.04) * 10 - ortulu(k.x, k.z) * 0.25, 0) - Math.hypot(a - ON, b - ON) * 0.02 - (y === 0 ? 0 : 0.01);
    if (puan > en) { en = puan; sec = { x, z, yon, kisi }; }
  }
  const kondu: { x: number; z: number }[] = [];
  sec.kisi = sec.kisi.map((k) => {
    let iyi = k, u = Infinity;
    const uy = (x: number, z: number) => bos(x, z) >= 0.02 && kondu.every((q) => Math.hypot(q.x - x, q.z - z) > 0.13);
    if (uy(k.x, k.z)) u = 0;
    else for (let b = -16; b <= 16; b++) for (let a = -16; a <= 16; a++) {
      const d = Math.hypot(a, b);
      if (d < u && uy(k.x + a * 0.07, k.z + b * 0.07)) { u = d; iyi = { x: k.x + a * 0.07, z: k.z + b * 0.07 }; }
    }
    kondu.push(iyi);
    return iyi;
  });
  return sec;
}

/** İzleyiciler: meydanda, bandodan uzakta ve şefin önünü kapatmadan; hepsi bandoya bakar. */
export function izleyiciler(w: World, m: Meydan, b: BandoYeri): DuranKisi[] {
  const s = Math.sin(b.yon), c = Math.cos(b.yon);
  return duranlar(w, m, 400).filter((k) => {
    const dx = k.x - b.x, dz = k.z - b.z, on = dx * s + dz * c, yan = Math.abs(dx * c - dz * s);
    return b.kisi.every((q) => Math.hypot(q.x - k.x, q.z - k.z) > 0.24) && !(on > 0 && on < 0.75 && yan < 0.3);
  }).slice(0, BANDO.izleyici).map((k) => ({ ...k, yon: Math.atan2(b.x - k.x, b.z - k.z) }));
}
