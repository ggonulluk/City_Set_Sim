import type { World } from './world';
import { dogaOrani, erisimOrani } from './refah';
import { ROZET_ESIK as E, ROZET_SIRASI, type RozetId } from '../data/rozetler';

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
      case 'temizEnerji': return n >= E.temizEnerji.nufus && w.supply.elektrik.uretim > 0 && d.temiz >= 1;
    }
  });
}
