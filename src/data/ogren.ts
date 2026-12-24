import type { AkademiId } from './akademi';
import { MENU_TANIT, type TanitGrup } from './menuTanit';

/**
 * 🎓 Öğren kartı (SORULAR 156 + 138, tanıtım 3. adım): kısa turlar ve bütün akademi dersleri tek yerde.
 * Tur durakları okunur; yön söylenmez, anlatılan düğme parlar.
 */
export type TurId = 'gosterge' | 'kurma' | 'sehir' | 'ayar';
export const TUR_SIRASI: readonly TurId[] = ['gosterge', 'kurma', 'sehir', 'ayar'];

export interface TurDurak {
  metin: string;
  /** Parlayan yer (görünmüyorsa parlama olmaz). */
  hedef?: string;
  /** Telefonda gizli duran yer önce açılır: göstergeler (📊) ya da düğme şeridi (⋯). */
  hazir?: 'gosterge' | 'dugme';
  /** Bu durak menü cümlesinin aynısı: menü ilk açılışta yeniden anlatmaz. */
  menu?: TanitGrup;
}

const menuDuragi = (g: TanitGrup): TurDurak => ({ metin: MENU_TANIT[g], hedef: `.rail [data-grup="${g}"]`, menu: g });

export const TUR_METIN_DURAK = {
  para: 'Burada şehrinin parası yazar. Serbest Kur oynuyorsan para gerekmez.',
  su: 'Suyun yetip yetmediğini buradan izlersin. Çubuk kırmızıysa su az demektir.',
  mutlu: 'Bu yüz şehrinin mutluluğunu gösterir. Dokun, neyin eksik olduğunu öğren.',
  talep: 'Bu çubuklar şehrinin ne istediğini gösterir: ev, dükkân ya da fabrika.',
  gez: 'Bu düğme seçiliyken şehirdeki her şeye dokunabilirsin.',
  bina: 'Bir eve dokun. İçinde kaç kişi yaşıyor, neye ihtiyaçları var, görürsün.',
  arac: 'Bir arabaya ya da yürüyen birine dokun. Nereye gittiğini birlikte izleriz.',
  simge: 'Evin tepesinde bir simge varsa bir şey eksiktir. Dokun, nedenini söyleyeyim.',
  geri: 'Yanlış bir şey mi yaptın? Bu düğmeyle geri alırsın.',
  sehrim: 'Burası Şehrim. Şehrini saklar, yeni bir şehir açarsın.',
  ayarlar: 'Burası Ayarlar. Sesi, görüntüyü ve yaşını buradan değiştirirsin.',
  saat: 'Saate dokunursan şehrinin günlüğü açılır. Neler olduğunu orada okursun.',
};

const D = TUR_METIN_DURAK;
export const TURLAR: Record<TurId, { ikon: string; ad: string; duraklar: TurDurak[] }> = {
  gosterge: { ikon: '📊', ad: 'Göstergeler', duraklar: [
    { metin: D.para, hedef: '.stats .money' },
    { metin: D.su, hedef: '.stats [data-k="su"]', hazir: 'gosterge' },
    { metin: D.mutlu, hedef: '.stats .refah', hazir: 'gosterge' },
    { metin: D.talep, hedef: '.stats .demand', hazir: 'gosterge' },
  ] },
  kurma: { ikon: '🛠️', ad: 'Kurma menüleri', duraklar: (['ulasim', 'bolge', 'hizmet', 'peyzaj', 'duzen'] as const).map(menuDuragi) },
  sehir: { ikon: '👆', ad: 'Şehre dokunmak', duraklar: [
    { metin: D.gez, hedef: '.rail [data-grup="gez"]' }, { metin: D.bina }, { metin: D.arac }, { metin: D.simge },
  ] },
  ayar: { ikon: '⚙️', ad: 'Şehrim ve ayarlar', duraklar: [
    { metin: D.saat, hedef: '.stats .clock' },
    { metin: D.geri, hedef: '.controls .cundo', hazir: 'dugme' },
    { metin: D.sehrim, hedef: '.controls .menubtn', hazir: 'dugme' },
    { metin: D.ayarlar, hedef: '.controls .ayarbtn', hazir: 'dugme' },
  ] },
};

export const DERS_SIRASI: readonly AkademiId[] = ['trafik', 'sinyal', 'tarim', 'su', 'orman'];

/** Okunur. */
export const OGREN_METIN = {
  soru: 'Ne öğrenmek istersin? Bir tur ya da bir ders seç.',
  cagYok: 'Bu dersi günümüz şehrinde öğrenebilirsin. O zamanlar akıllı ışık yoktu.',
  atolye: 'Önce haritanı bitir, sonra birlikte öğreniriz.',
};

/** Yalnızca ekranda. */
export const OGREN_KART = {
  dugme: '🎓 Öğren',
  aciklama: 'Kısa turlar ve bütün dersler.',
  turlar: 'Kısa turlar',
  dersler: 'Dersler',
  cagNot: 'Günümüz şehrinde',
  menuSoz: 'Menü açıklamaları',
  acik: 'Açık',
  kapali: 'Kapalı',
  bitir: 'Bitir',
};
