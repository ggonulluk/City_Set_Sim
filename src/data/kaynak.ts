import type { KaynakId } from '../sim/kaynak';

/** Kaynak kartı (SORULAR 170, docs/plan-kaynak-kart.md). */
export const KAYNAK = {
  /** Üretim istenenin bu katıysa elektrik için "yedeğin var" denir. */
  yedek: 1.2,
  /** Fazla sayılan yapı kaldırılsa bile üretim istenenin en az bu katı kalmalı (büyüyen şehre pay). */
  pay: 1.25,
  /** Şehir dışına satılabilen mal: kişi başına. */
  disSatis: 1,
};

/** Okunan cümleler: sayı ve ad yok. Ekmeğin öteki cümleleri KOY_METIN'de (ekmek*). */
export const KAYNAK_METIN = {
  elektrikAz: 'Elektrik yetmiyor, bazı evler bekliyor. Yeni bir elektrik kaynağı kur.',
  elektrikYeter: 'Elektrik herkese yetiyor. Şehir büyüyünce yenisi gerekebilir.',
  elektrikYedek: 'Elektrik yetiyor, yedeğin de var. Yedek elektrik iyi bir alışkanlıktır.',
  ekmekFazla: 'Ekmek bol. Fırınların bir bölümü boşa çalışıyor.',
  hammaddeAz: 'Fabrikaların ham maddesi yetmiyor. Yeni bir taş ocağı kur.',
  hammaddeYeter: 'Ham madde fabrikalara yetiyor.',
  hammaddeFazla: 'Ham madde bol. Ocakların bir bölümü boşa çalışıyor.',
  hammaddeFabrikaYok: 'Ham madde var ama kullanacak fabrika yok. Sanayi bölgesi boya.',
  malOcak: 'Dükkânlara mal yetmiyor. Önce ham madde gerekli, taş ocağı kur.',
  malFabrika: 'Dükkânlara mal yetmiyor. Yeni fabrikalar için sanayi bölgesi boya.',
  malYeter: 'Mal dükkânlara yetiyor.',
  malDis: 'Dükkânlar doldu. Artan mal başka şehirlere satılıyor.',
  malDepo: 'Çok mal var, hepsi satılmıyor. Yeni evler ve dükkânlar bu malı alır.',
  /** Bütçeli oyunda fazla yapı varsa eklenir. */
  bakim: 'Bakım parası yine de ödeniyor.',
};
export type KaynakSoz = keyof typeof KAYNAK_METIN;

/** Kartın ekran yazıları (okunmaz). */
export const KAYNAK_KART = {
  baslik: { su: '💧 Su', elektrik: '⚡ Elektrik', ekmek: '🍞 Ekmek', hammadde: '🪨 Ham madde', mal: '📦 Mal' } as Record<KaynakId, string>,
  uretilen: 'Üretilen',
  istenen: { su: 'İstenen', elektrik: 'İstenen', ekmek: 'İstenen', hammadde: 'Fabrikaların istediği', mal: '🏪 Dükkânların istediği' } as Record<KaynakId, string>,
  dis: '🚚 Şehir dışına satılan',
  depo: '🏚️ Depoda bekleyen',
  durum: { az: '❗ Üretim ihtiyacı var', yeter: '✅ Yetiyor', fazla: '📈 Fazla üretim' },
  bosa: (ikon: string, adet: number, bakim: number) => `${ikon} ${adet} yapı boşa çalışıyor${bakim ? ` · ayda −${bakim} 🪙` : ''}`,
  kur: (ikon: string, ad: string) => `${ikon} ${ad} kur`,
  koy: '🏡 Köy kur',
};
