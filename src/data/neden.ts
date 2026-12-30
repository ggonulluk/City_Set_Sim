// Yaşayan şehir E: neden-sonuç oku ve kumbara. Okunan cümlelerde sayı yok (kayda uygun).
import type { HizmetId, Kapsam } from './hizmetler';

/** Halka hesabında kullanılan temel hizmet: ihtiyaç açıklamasında önerilen yapı. */
export const NEDEN_TEMEL: Record<Kapsam, HizmetId> = {
  egitim: 'okul', saglik: 'saglikOcagi', hastane: 'hastane', guvenlik: 'polis', yangin: 'itfaiye', mutluluk: 'park',
  // Cümle üç yapı sayar (SORULAR 217); halka en kısa menzilliye göre: içine hangisi kurulsa yetişir
  ekonomi: 'postane', gida: 'market', yakit: 'benzinci', tamir: 'tamirci',
};

export const NEDEN_AYAR = {
  /** Ok ve halka bu kadar saniye görünür */
  sure: 9,
  /** Akademinin dene adımında halka: çocuk yapıyı bulup kurana kadar kalsın */
  deneSure: 180,
  /** Kaynak bu kadar kareden uzaksa ok çizilmez (ekrana sığmaz, anlamı kalmaz) */
  enUzak: 40,
};

export const NEDEN_METIN = {
  uzak: 'Turuncu ok en yakın yapıyı gösteriyor. Oradan buraya yetişemiyor.',
  halka: 'Yeşil halkanın içine kurarsan yetişir.',
  ucak: 'Turuncu ok sesin geldiği havalimanını gösteriyor.',
  paket: 'Turuncu ok kargo deposunu gösteriyor.',
};

/** Yalnızca ekranda (okunmaz): halka deponun menzili sanılıyordu (SORULAR 298). */
export const NEDEN_KART = { halka: '🟢 Halka bu binanın çevresi: yapıyı içine kur.' };

export const KUMBARA_METIN = {
  gelen: 'Gelen',
  giden: 'Giden',
  doluyor: 'Kumbaran doluyor. Gelen para gidenden çok.',
  bosaliyor: 'Kumbaran boşalıyor. Giden para gelenden çok. Vergiyi biraz artır ya da yeni yapıları yavaş kur.',
  dengede: 'Kumbaran dengede. Gelen ve giden para neredeyse eşit.',
};
