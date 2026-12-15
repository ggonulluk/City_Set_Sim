import { Junction, type World } from './world';
import { dogaOrani, erisimOrani } from './refah';
import { ROZET_ESIK as E, ROZET_SIRASI, type RozetId } from '../data/rozetler';
import type { HizmetId } from '../data/hizmetler';

/** Not 84: Sporcu Şehir rozeti için üç spor alanı (1900'de basketbol ve havuz yok: rozet o çağda kazanılmaz). */
const SPOR: HizmetId[] = ['basketbol', 'tenis', 'havuz'];

/** Henüz kazanılmamış rozetlerden koşulu tutanlar (Not 56). */
export function yeniRozetler(w: World, kazanilan: ReadonlySet<string>): RozetId[] {
  const bekleyen = ROZET_SIRASI.filter((id) => !kazanilan.has(id));
  if (!bekleyen.length) return [];
  const d = dogaOrani(w), n = w.population, t = w.traffic;
  const pay = t.walkShare + t.bikeShare + t.railShare;
  return bekleyen.filter((id) => {
    switch (id) {
      case 'filiz': return n >= E.filiz.nufus && d.toplam >= E.filiz.doga;
      case 'yesilSehir': return n >= E.yesilSehir.nufus && d.toplam >= E.yesilSehir.doga;
      case 'suDostu': return w.suDostu > 0;
      case 'pedal': return n >= E.pedal.nufus && pay >= E.pedal.pay;
      case 'geriDonusum': return n >= E.geriDonusum.nufus && d.geri >= E.geriDonusum.pay;
      case 'hayvanDostu': return w.hayvanDostu >= E.hayvanDostu.sayi;
      case 'iyiKomsu': return w.iyiKomsu >= E.iyiKomsu.sayi;
      case 'herkesIcin': return n >= E.herkesIcin.nufus && erisimOrani(w) >= E.herkesIcin.pay;
      case 'gonullu': return w.gonullu >= E.gonullu.sayi;
      case 'mahalleSesi': return w.oylamaYapildi >= E.mahalleSesi.sayi;
      case 'trafikKurali': return n >= E.trafikKurali.nufus && t.score >= E.trafikKurali.skor && trafikKurallari(w).gecit >= E.trafikKurali.gecit && trafikKurallari(w).isik >= E.trafikKurali.isik;
      case 'sporcu': return SPOR.every((id) => [...w.buildings.values()].some((b) => b.service === id && w.serviceConnected(b)));
      case 'temizEnerji': return n >= E.temizEnerji.nufus && w.supply.elektrik.uretim > 0 && d.temiz >= 1;
    }
  });
}

/** Yaya geçidi ve ışıklı kavşak sayısı (Kurallara Uyan Şehir rozeti). */
export function trafikKurallari(w: World): { gecit: number; isik: number } {
  let gecit = 0, isik = 0;
  const N = w.size;
  for (let k = 0; k < w.crossings.length; k++) {
    if (w.crossings[k]) gecit++;
    if (w.junctions[k] === Junction.Light && w.isJunction(k % N, Math.floor(k / N))) isik++;
  }
  return { gecit, isik };
}
