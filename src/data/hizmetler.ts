/**
 * Hizmet binaları. Her biri çevresindeki karelere bir "hizmet" (kapsama) sağlar.
 * Evler, dükkânlar ve fabrikalar seviye atlamak için bazı hizmetlere ihtiyaç duyar (IHTIYACLAR).
 * Çalışanlar sayı olarak tutulur ("hesapta herkes, ekranda örnek").
 */
export type Kapsam = 'egitim' | 'saglik' | 'guvenlik' | 'yangin' | 'mutluluk' | 'ekonomi';
export const KAPSAMLAR: Kapsam[] = ['egitim', 'saglik', 'guvenlik', 'yangin', 'mutluluk', 'ekonomi'];

export const KAPSAM_BILGI: Record<Kapsam, { ad: string; ikon: string; renk: string }> = {
  egitim: { ad: 'Eğitim', ikon: '🏫', renk: '#f2c230' },
  saglik: { ad: 'Sağlık', ikon: '🏥', renk: '#ef5b5b' },
  guvenlik: { ad: 'Güvenlik', ikon: '👮', renk: '#3f7fe0' },
  yangin: { ad: 'İtfaiye', ikon: '🚒', renk: '#ff8a3d' },
  mutluluk: { ad: 'Mutluluk', ikon: '🌳', renk: '#4cc38a' },
  ekonomi: { ad: 'Ekonomi', ikon: '🏦', renk: '#9b6ae2' },
};

export type HizmetId = 'park' | 'okul' | 'lise' | 'universite' | 'hastane' | 'itfaiye' | 'polis' | 'belediye' | 'banka' | 'cami' | 'kilise';

export interface HizmetTanimi {
  ad: string;
  ikon: string;
  /** Kare cinsinden kenar (kare bina). */
  boyut: 1 | 2 | 3;
  /** Sağladığı hizmetler: tür → [yarıçap (kare), güç 0..1]. */
  kapsam: Partial<Record<Kapsam, [number, number]>>;
  calisan: number;
  meslek: string;
  ipucu: string;
}

export const HIZMETLER: Record<HizmetId, HizmetTanimi> = {
  park: { ad: 'Park', ikon: '🌳', boyut: 1, kapsam: { mutluluk: [5, 0.7] }, calisan: 2, meslek: 'Bahçıvan', ipucu: 'Park: çevresindeki evleri mutlu eder' },
  okul: { ad: 'İlkokul', ikon: '🏫', boyut: 2, kapsam: { egitim: [10, 0.8] }, calisan: 10, meslek: 'Öğretmen', ipucu: 'İlkokul: evlerin büyümesi için eğitim gerekir' },
  lise: { ad: 'Lise', ikon: '🎒', boyut: 2, kapsam: { egitim: [14, 1] }, calisan: 14, meslek: 'Öğretmen', ipucu: 'Lise: daha geniş alana eğitim verir' },
  universite: { ad: 'Üniversite', ikon: '🎓', boyut: 3, kapsam: { egitim: [24, 1], ekonomi: [12, 0.6] }, calisan: 40, meslek: 'Akademisyen', ipucu: 'Üniversite: bütün şehre eğitim, çevresine iş' },
  hastane: { ad: 'Hastane', ikon: '🏥', boyut: 2, kapsam: { saglik: [14, 1] }, calisan: 30, meslek: 'Sağlıkçı', ipucu: 'Hastane: hastalara bakar, evler büyür' },
  itfaiye: { ad: 'İtfaiye', ikon: '🚒', boyut: 2, kapsam: { yangin: [12, 1] }, calisan: 12, meslek: 'İtfaiyeci', ipucu: 'İtfaiye: yangınları söndürür' },
  polis: { ad: 'Karakol', ikon: '👮', boyut: 2, kapsam: { guvenlik: [12, 1] }, calisan: 12, meslek: 'Polis', ipucu: 'Karakol: mahalleyi güvende tutar' },
  belediye: { ad: 'Belediye', ikon: '🏛️', boyut: 2, kapsam: { mutluluk: [16, 0.5], ekonomi: [10, 0.4] }, calisan: 20, meslek: 'Memur', ipucu: 'Belediye: şehrin yönetimi, çevresini canlandırır' },
  banka: { ad: 'Banka', ikon: '🏦', boyut: 1, kapsam: { ekonomi: [8, 1] }, calisan: 8, meslek: 'Bankacı', ipucu: 'Banka: dükkânların büyümesine yardım eder' },
  cami: { ad: 'Cami', ikon: '🕌', boyut: 2, kapsam: { mutluluk: [9, 0.8] }, calisan: 3, meslek: 'Din görevlisi', ipucu: 'Cami: mahalleye huzur verir' },
  kilise: { ad: 'Kilise', ikon: '⛪', boyut: 2, kapsam: { mutluluk: [9, 0.8] }, calisan: 3, meslek: 'Din görevlisi', ipucu: 'Kilise: mahalleye huzur verir' },
};

export const HIZMET_SIRASI: HizmetId[] = ['park', 'okul', 'lise', 'universite', 'hastane', 'itfaiye', 'polis', 'belediye', 'banka', 'cami', 'kilise'];

/** Bu kapsam değerinin altı "yok" sayılır. */
export const YETERLI = 0.25;

/**
 * Seviye atlamak için gereken hizmetler: [bölge][hedef seviye].
 * 1. seviye her zaman çıkar (çocuk hemen bir şey görsün); büyümek için hizmet gerekir.
 */
export const IHTIYACLAR: Record<1 | 2 | 3, Record<2 | 3, Kapsam[]>> = {
  1: { 2: ['egitim', 'saglik'], 3: ['egitim', 'saglik', 'guvenlik', 'yangin', 'mutluluk'] },
  2: { 2: ['guvenlik'], 3: ['guvenlik', 'yangin', 'ekonomi'] },
  3: { 2: ['yangin'], 3: ['yangin', 'guvenlik'] },
};
