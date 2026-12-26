import { isikli, type World } from './world';
import { dogaOrani, erisimOrani } from './refah';
import { kupaSayisi } from './takim';
import { ornekMahalle } from './mahalle';
import { ROZET_ESIK as E, ROZET_KADEME, ROZET_SIRASI, type RozetId } from '../data/rozetler';
import type { HizmetId } from '../data/hizmetler';

/** Not 84: Sporcu Şehir rozeti için üç spor alanı (1900'de basketbol ve havuz yok: rozet o çağda kazanılmaz). */
const SPOR: HizmetId[] = ['basketbol', 'tenis', 'havuz'];

/** Rozetin şu an tutan en yüksek katı (0 = hiç tutmuyor). Not 96. */
export function rozetKati(w: World, id: RozetId, on?: OnBilgi): number {
  const o = on ?? onBilgi(w);
  for (let k = ROZET_KADEME; k >= 1; k--) if (tutar(w, id, k - 1, o)) return k;
  return 0;
}

interface OnBilgi { d: ReturnType<typeof dogaOrani>; n: number; pay: number; kural?: { gecit: number; isik: number }; erisim?: number; ornek?: number }
function onBilgi(w: World): OnBilgi {
  const t = w.traffic;
  return { d: dogaOrani(w), n: w.population, pay: t.walkShare + t.bikeShare + t.railShare };
}

function tutar(w: World, id: RozetId, k: number, o: OnBilgi): boolean {
  const { d, n, pay } = o, t = w.traffic;
  switch (id) {
    case 'filiz': { const e = E.filiz[k]; return n >= e.nufus && d.toplam >= e.doga; }
    case 'yesilSehir': { const e = E.yesilSehir[k]; return n >= e.nufus && d.toplam >= e.doga; }
    case 'suDostu': return w.suDostu >= E.suDostu[k].sayi;
    case 'pedal': { const e = E.pedal[k]; return n >= e.nufus && pay >= e.pay; }
    case 'geriDonusum': { const e = E.geriDonusum[k]; return n >= e.nufus && d.geri >= e.pay; }
    case 'yolcuDostu': return w.yolcuDostu >= E.yolcuDostu[k].sayi;
    case 'merakli': return w.akademi.size >= E.merakli[k].sayi;
    case 'uzay': return w.uzay.gokte && n >= E.uzay[k].nufus;
    case 'sampiyon': return kupaSayisi(w) >= E.sampiyon[k].sayi;
    case 'hayvanDostu': return w.hayvanDostu >= E.hayvanDostu[k].sayi;
    case 'iyiKomsu': return w.iyiKomsu >= E.iyiKomsu[k].sayi;
    case 'herkesIcin': { const e = E.herkesIcin[k]; return n >= e.nufus && (o.erisim ??= erisimOrani(w)) >= e.pay; }
    case 'gonullu': return w.gonullu >= E.gonullu[k].sayi;
    case 'mahalleSesi': return w.oylamaYapildi >= E.mahalleSesi[k].sayi;
    case 'trafikKurali': {
      const e = E.trafikKurali[k];
      if (n < e.nufus || t.score < e.skor) return false;
      const r = (o.kural ??= trafikKurallari(w));
      return r.gecit >= e.gecit && r.isik >= e.isik;
    }
    case 'sporcu': {
      const say = new Map<HizmetId, number>();
      for (const b of w.buildings.values()) if (b.service && SPOR.includes(b.service) && w.serviceConnected(b)) say.set(b.service, (say.get(b.service) ?? 0) + 1);
      return SPOR.every((s) => (say.get(s) ?? 0) >= E.sporcu[k].sayi);
    }
    case 'ornekMahalle': return (o.ornek ??= ornekMahalle(w)) >= E.ornekMahalle[k].sayi;
    case 'ormanDostu': { const e = E.ormanDostu[k]; return n >= e.nufus && w.ormanPayi >= e.pay; }
    case 'temizEnerji': return n >= E.temizEnerji[k].nufus && w.supply.elektrik.uretim > 0 && d.temiz >= 1;
  }
}

/** Henüz kazanılmamış rozetlerden koşulu tutanlar (Not 56). */
export function yeniRozetler(w: World, kazanilan: ReadonlySet<string>): RozetId[] {
  const bekleyen = ROZET_SIRASI.filter((id) => !kazanilan.has(id));
  if (!bekleyen.length) return [];
  const o = onBilgi(w);
  return bekleyen.filter((id) => tutar(w, id, 0, o));
}

/** Kazanılmış rozetlerden katı artanlar (Not 96): [rozet, yeni kat]. Kat hiç düşmez. */
export function katArtanlar(w: World, katlar: ReadonlyMap<RozetId, number>): [RozetId, number][] {
  const o = onBilgi(w), out: [RozetId, number][] = [];
  for (const [id, k] of katlar) {
    if (k >= ROZET_KADEME) continue;
    const yeni = rozetKati(w, id, o);
    if (yeni > k) out.push([id, yeni]);
  }
  return out;
}

/** Yaya geçidi ve ışıklı kavşak sayısı (Kurallara Uyan Şehir rozeti). */
export function trafikKurallari(w: World): { gecit: number; isik: number } {
  let gecit = 0, isik = 0;
  const N = w.size;
  for (let k = 0; k < w.crossings.length; k++) {
    if (w.crossings[k] || w.yayaUst[k] === 2) gecit++; // asansörlü üst geçit de sayılır (SORULAR 230)
    if (isikli(w.junctions[k]) && w.isJunction(k % N, Math.floor(k / N))) isik++;
  }
  return { gecit, isik };
}
